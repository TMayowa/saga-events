import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { callLLM, withDefaultTools } from '@/lib/llm/provider';
import { SAGA_SYSTEM_PROMPT } from '@/lib/llm/systemPrompt';
import { executeToolCalls } from '@/lib/llm/toolExecutor';
import { prisma } from '@/lib/db';
import { trackQuery } from '@/lib/analytics/tracker';
import { headers } from 'next/headers';

// Rate limiting: max 30 queries per minute per user
const rateLimitMap = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(userId: string): boolean {
  const now = Date.now();
  const limit = rateLimitMap.get(userId);

  if (!limit || now > limit.resetAt) {
    rateLimitMap.set(userId, { count: 1, resetAt: now + 60000 });
    return true;
  }

  if (limit.count >= 30) {
    return false;
  }

  limit.count++;
  return true;
}

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Rate limiting
    if (!checkRateLimit(session.user.id)) {
      return NextResponse.json(
        { error: 'Too many requests. Please try again in a minute.' },
        { status: 429 }
      );
    }

    const body = await req.json();
    const { text, conversationHistory = [] } = body;

    if (!text || typeof text !== 'string') {
      return NextResponse.json(
        { error: 'Missing or invalid text field' },
        { status: 400 }
      );
    }

    // Track query analytics
    await trackQuery({
      userId: session.user.id,
      sessionId: (await headers()).get('x-session-id') || undefined,
      query: text,
    });

    // Get user preferences and calendar status to enhance system prompt
    const preference = await prisma.userPreference.findUnique({
      where: { userId: session.user.id }
    });

    const calendarAccounts = await prisma.calendarAccount.findMany({
      where: { userId: session.user.id }
    });

    let enhancedSystemPrompt = SAGA_SYSTEM_PROMPT;
    enhancedSystemPrompt += `\n\n**User Context:**\n`;

    // Calendar status
    if (calendarAccounts.length > 0) {
      const account = calendarAccounts[0];
      const scopes = JSON.parse(account.scopes || '[]');
      const canRead = scopes.includes('https://www.googleapis.com/auth/calendar.readonly');
      const canWrite = scopes.includes('https://www.googleapis.com/auth/calendar.events');
      
      enhancedSystemPrompt += `- ✅ Calendar connected (${account.email})\n`;
      if (canRead) {
        enhancedSystemPrompt += `- ✅ Can check availability\n`;
      }
      if (canWrite) {
        enhancedSystemPrompt += `- ✅ Can create calendar holds - use create_hold when user wants to add events\n`;
      } else {
        enhancedSystemPrompt += `- ⚠️ Cannot create holds - ask user to enable in Settings\n`;
      }
    } else {
      enhancedSystemPrompt += `- ⚠️ Calendar NOT connected - suggest connecting in Settings for calendar features\n`;
    }

    // Preferences
    if (preference) {
      const interests = JSON.parse(preference.interests || '[]');

      if (interests.length > 0) {
        enhancedSystemPrompt += `- Interests: ${interests.join(', ')}\n`;
      }
      if (preference.budgetMax) {
        enhancedSystemPrompt += `- Budget: up to ${preference.budgetMax} NOK\n`;
      }
      if (preference.indoorOnly) {
        enhancedSystemPrompt += `- Prefers indoor events\n`;
      }
    }

    // Build messages array
    const messages = [
      ...conversationHistory.map((msg: any) => ({
        role: msg.role,
        content: msg.content
      })),
      {
        role: 'user' as const,
        content: text
      }
    ];

    // Call LLM with tools
    const llmResponse = await callLLM(
      withDefaultTools({
        system: enhancedSystemPrompt,
        messages,
        temperature: 0.7,
        maxTokens: 2000
      })
    );

    // If LLM wants to use tools, execute them
    if (llmResponse.toolCalls && llmResponse.toolCalls.length > 0) {
      const toolResults = await executeToolCalls(
        session.user.id,
        llmResponse.toolCalls
      );

      // Format tool results as context for next LLM call
      const toolResultsText = toolResults.map(tr => {
        if (tr.error) {
          return `Tool ${tr.id} error: ${tr.error}`;
        }
        return `Tool ${tr.id} result: ${JSON.stringify(tr.result, null, 2)}`;
      }).join('\n\n');

      // Call LLM again with tool results
      const followUpMessages = [
        ...messages,
        {
          role: 'assistant' as const,
          content: llmResponse.content || 'Let me check that for you...'
        },
        {
          role: 'user' as const,
          content: `Tool results:\n${toolResultsText}\n\nIMPORTANT: Now provide your COMPLETE, FINAL response to the user. Analyze the tool results and give specific event recommendations with details, times, prices, and reasoning. DO NOT say "I'll continue" or ask to continue - give the full answer now in one message. Be specific about event names, venues, times, and why you're recommending them based on the user's preferences and the tool results.`
        }
      ];

      const finalResponse = await callLLM({
        system: enhancedSystemPrompt,
        messages: followUpMessages,
        temperature: 0.7,
        maxTokens: 2000
      });

      return NextResponse.json({
        message: finalResponse.content,
        toolsUsed: llmResponse.toolCalls.map(tc => tc.name),
        conversationHistory: [
          ...conversationHistory,
          { role: 'user', content: text },
          { role: 'assistant', content: finalResponse.content }
        ]
      });
    }

    // No tools used, return direct response
    return NextResponse.json({
      message: llmResponse.content,
      conversationHistory: [
        ...conversationHistory,
        { role: 'user', content: text },
        { role: 'assistant', content: llmResponse.content }
      ]
    });
  } catch (error: any) {
    console.error('Assistant query error:', error);

    // Check for specific LLM provider errors
    if (error.message?.includes('API key')) {
      return NextResponse.json(
        { error: 'LLM provider not configured. Please add API keys to environment.' },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { error: error.message || 'Failed to process query' },
      { status: 500 }
    );
  }
}
