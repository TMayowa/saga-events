'use client';
import { useEffect, useRef } from 'react';
import { usePlanner } from '@/store/usePlanner';
import PromptBar from '@/components/Planner/PromptBar';
import { Sparkles, AlertCircle } from 'lucide-react';
import { format } from 'date-fns';
import Link from 'next/link';

export default function AIHomePage() {
  const { messages, isLoading, error, sendQuery } = usePlanner();
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-gray-900 to-black text-white">
      {/* Header */}
      <header className="border-b border-white/10 bg-black/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-blue-400" />
            <h1 className="text-xl font-semibold">Saga AI</h1>
          </div>
          <nav className="flex gap-4 text-sm">
            <Link href="/explore" className="hover:text-blue-400 transition-colors">
              Explore
            </Link>
            <Link href="/map" className="hover:text-blue-400 transition-colors">
              Map
            </Link>
            <Link href="/profile" className="hover:text-blue-400 transition-colors">
              Profile
            </Link>
          </nav>
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 overflow-hidden flex flex-col">
        <div className="flex-1 overflow-y-auto flex items-center">
          <div className="max-w-4xl mx-auto px-4 py-8 w-full">
            {messages.length === 0 ? (
              // Hero section
              <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-6">
                <div className="text-center space-y-4">
                  <h2 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                    What do you want to do<br />
                    tonight or this weekend?
                  </h2>
                  <p className="text-lg text-white/60">
                    I'll find the perfect events for you based on your interests, schedule, and the weather
                  </p>
                </div>

                <div className="flex flex-wrap gap-3 justify-center max-w-2xl">
                  <div className="px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-sm">
                    🎵 Live music tonight
                  </div>
                  <div className="px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-sm">
                    🌧️ Indoor events this weekend
                  </div>
                  <div className="px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-sm">
                    💰 Free events in Oslo
                  </div>
                  <div className="px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-sm">
                    🎨 Art exhibitions
                  </div>
                </div>
              </div>
            ) : (
              // Chat messages
              <div className="space-y-6">
                {messages.map((message, index) => (
                  <div
                    key={index}
                    className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[80%] rounded-2xl px-6 py-4 ${
                        message.role === 'user'
                          ? 'bg-blue-600'
                          : 'bg-white/5 border border-white/10'
                      }`}
                    >
                      {message.role === 'assistant' && (
                        <div className="flex items-center gap-2 mb-2 text-sm text-white/60">
                          <Sparkles className="h-4 w-4" />
                          <span>Saga</span>
                        </div>
                      )}
                      <p className="whitespace-pre-wrap">{message.content}</p>
                      <p className="text-xs text-white/40 mt-2">
                        {format(message.timestamp, 'HH:mm')}
                      </p>
                    </div>
                  </div>
                ))}

                {isLoading && (
                  <div className="flex justify-start">
                    <div className="max-w-[80%] rounded-2xl px-6 py-4 bg-white/5 border border-white/10">
                      <div className="flex items-center gap-2 text-sm text-white/60">
                        <Sparkles className="h-4 w-4 animate-pulse" />
                        <span>Thinking...</span>
                      </div>
                    </div>
                  </div>
                )}

                <div ref={messagesEndRef} />
              </div>
            )}

            {/* Error message */}
            {error && (
              <div className="max-w-4xl mx-auto mt-4 p-4 rounded-lg bg-red-500/10 border border-red-500/20 flex items-start gap-3">
                <AlertCircle className="h-5 w-5 text-red-400 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-red-400 font-medium">Something went wrong</p>
                  <p className="text-red-300/80 text-sm mt-1">{error}</p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Prompt bar - fixed at bottom */}
        <div className="border-t border-white/10 bg-black/50 backdrop-blur-sm">
          <div className="max-w-4xl mx-auto px-4 py-6">
            <PromptBar onSubmit={sendQuery} isLoading={isLoading} />
          </div>
        </div>
      </main>
    </div>
  );
}
