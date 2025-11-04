import Anthropic from '@anthropic-ai/sdk';
import OpenAI from 'openai';
import { TOOLS, type Tool, type ToolCall, type ToolResult } from './tools';

export type LLMProvider = 'anthropic' | 'openai';

export interface Message {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

export interface LLMRequest {
  system: string;
  messages: Message[];
  tools?: Tool[];
  temperature?: number;
  maxTokens?: number;
}

export interface LLMResponse {
  content: string;
  toolCalls?: ToolCall[];
  usage?: {
    inputTokens: number;
    outputTokens: number;
  };
}

// Redact PII from logs
function redactPII(obj: any): any {
  if (typeof obj !== 'object' || obj === null) return obj;
  
  const redacted = { ...obj };
  const piiFields = ['email', 'phone', 'accessToken', 'refreshToken', 'password'];
  
  for (const key in redacted) {
    if (piiFields.includes(key)) {
      redacted[key] = '[REDACTED]';
    } else if (typeof redacted[key] === 'object') {
      redacted[key] = redactPII(redacted[key]);
    }
  }
  
  return redacted;
}

// Log tool calls in development
function logToolCalls(toolCalls: ToolCall[]) {
  if (process.env.NODE_ENV === 'development') {
    console.log('[LLM] Tool calls:', redactPII(toolCalls));
  }
}

// Anthropic implementation
async function callAnthropic(request: LLMRequest): Promise<LLMResponse> {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    throw new Error('ANTHROPIC_API_KEY not configured');
  }

  const client = new Anthropic({ apiKey });

  // Convert tools to Anthropic format
  const tools = request.tools?.map(tool => ({
    name: tool.name,
    description: tool.description,
    input_schema: tool.parameters
  }));

  // Convert messages (Anthropic doesn't use system role in messages)
  const messages = request.messages.map(msg => ({
    role: msg.role === 'system' ? 'user' : msg.role,
    content: msg.content
  }));

  const response = await client.messages.create({
    model: 'claude-3-5-sonnet-20241022',
    max_tokens: request.maxTokens || 2000,
    temperature: request.temperature || 0.7,
    system: request.system,
    messages: messages as any,
    tools: tools as any
  });

  // Extract tool calls
  const toolCalls: ToolCall[] = [];
  let textContent = '';

  for (const block of response.content) {
    if (block.type === 'text') {
      textContent += block.text;
    } else if (block.type === 'tool_use') {
      toolCalls.push({
        id: block.id,
        name: block.name,
        parameters: block.input as Record<string, any>
      });
    }
  }

  if (toolCalls.length > 0) {
    logToolCalls(toolCalls);
  }

  return {
    content: textContent,
    toolCalls: toolCalls.length > 0 ? toolCalls : undefined,
    usage: {
      inputTokens: response.usage.input_tokens,
      outputTokens: response.usage.output_tokens
    }
  };
}

// OpenAI implementation
async function callOpenAI(request: LLMRequest): Promise<LLMResponse> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    throw new Error('OPENAI_API_KEY not configured');
  }

  const client = new OpenAI({ apiKey });

  // Convert tools to OpenAI format
  const tools = request.tools?.map(tool => ({
    type: 'function' as const,
    function: {
      name: tool.name,
      description: tool.description,
      parameters: tool.parameters
    }
  }));

  // Add system message at the start
  const messages = [
    { role: 'system' as const, content: request.system },
    ...request.messages.map(msg => ({
      role: msg.role as 'user' | 'assistant',
      content: msg.content
    }))
  ];

  const response = await client.chat.completions.create({
    model: 'gpt-4o',
    messages,
    tools,
    temperature: request.temperature || 0.7,
    max_tokens: request.maxTokens || 2000
  });

  const choice = response.choices[0];
  const message = choice.message;

  // Extract tool calls
  const toolCalls: ToolCall[] = [];
  if (message.tool_calls) {
    for (const tc of message.tool_calls) {
      toolCalls.push({
        id: tc.id,
        name: tc.function.name,
        parameters: JSON.parse(tc.function.arguments)
      });
    }
  }

  if (toolCalls.length > 0) {
    logToolCalls(toolCalls);
  }

  return {
    content: message.content || '',
    toolCalls: toolCalls.length > 0 ? toolCalls : undefined,
    usage: {
      inputTokens: response.usage?.prompt_tokens || 0,
      outputTokens: response.usage?.completion_tokens || 0
    }
  };
}

// Main entry point - provider-agnostic
export async function callLLM(request: LLMRequest): Promise<LLMResponse> {
  const provider = (process.env.LLM_PROVIDER || 'anthropic') as LLMProvider;

  if (process.env.NODE_ENV === 'development') {
    console.log(`[LLM] Using provider: ${provider}`);
  }

  switch (provider) {
    case 'anthropic':
      return callAnthropic(request);
    case 'openai':
      return callOpenAI(request);
    default:
      throw new Error(`Unknown LLM provider: ${provider}`);
  }
}

// Helper to include default tools
export function withDefaultTools(request: Partial<LLMRequest>): LLMRequest {
  return {
    system: request.system || '',
    messages: request.messages || [],
    tools: TOOLS,
    temperature: request.temperature,
    maxTokens: request.maxTokens
  };
}
