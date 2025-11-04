'use client';
import { useState, useRef, useEffect } from 'react';
import { Mic, Send, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface PromptBarProps {
  onSubmit: (text: string) => void;
  isLoading?: boolean;
}

const QUICK_CHIPS = [
  'Tonight',
  'Tomorrow',
  'This weekend',
  'Indoors',
  'Under 250 NOK'
];

export default function PromptBar({ onSubmit, isLoading }: PromptBarProps) {
  const [text, setText] = useState('');
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    // Initialize Web Speech API
    if (typeof window !== 'undefined' && 'webkitSpeechRecognition' in window) {
      const SpeechRecognition = (window as any).webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = false;
      recognitionRef.current.lang = 'en-US';

      recognitionRef.current.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setText(transcript);
        setIsListening(false);
      };

      recognitionRef.current.onerror = () => {
        setIsListening(false);
      };

      recognitionRef.current.onend = () => {
        setIsListening(false);
      };
    }
  }, []);

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (text.trim() && !isLoading) {
      onSubmit(text.trim());
      setText('');
    }
  };

  const handleChipClick = (chip: string) => {
    const prompts: Record<string, string> = {
      'Tonight': 'Find me events tonight',
      'Tomorrow': 'What events are happening tomorrow?',
      'This weekend': 'Plan my weekend',
      'Indoors': 'Show me indoor events',
      'Under 250 NOK': 'Find events under 250 NOK'
    };
    
    const prompt = prompts[chip] || chip;
    setText(prompt);
  };

  const toggleListening = () => {
    if (!recognitionRef.current) {
      alert('Speech recognition not supported in this browser');
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      recognitionRef.current.start();
      setIsListening(true);
    }
  };

  return (
    <div className="space-y-4">
      {/* Quick chips */}
      <div className="flex flex-wrap gap-2">
        {QUICK_CHIPS.map((chip) => (
          <button
            key={chip}
            onClick={() => handleChipClick(chip)}
            disabled={isLoading}
            className="px-4 py-2 text-sm rounded-full bg-white/5 hover:bg-white/10 border border-white/10 transition-colors disabled:opacity-50"
          >
            {chip}
          </button>
        ))}
      </div>

      {/* Input bar */}
      <form onSubmit={handleSubmit} className="relative">
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="What do you want to do tonight or this weekend?"
          disabled={isLoading}
          className={cn(
            "w-full px-6 py-4 pr-24 rounded-2xl bg-white/5 border border-white/10",
            "focus:outline-none focus:ring-2 focus:ring-blue-500",
            "placeholder:text-white/40 text-white",
            "disabled:opacity-50"
          )}
        />

        <div className="absolute right-2 top-1/2 -translate-y-1/2 flex gap-2">
          {/* Mic button */}
          <Button
            type="button"
            size="icon"
            variant="ghost"
            onClick={toggleListening}
            disabled={isLoading}
            className={cn(
              "rounded-full",
              isListening && "bg-red-500 hover:bg-red-600"
            )}
          >
            {isListening ? (
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-white animate-pulse" />
              </div>
            ) : (
              <Mic className="h-4 w-4" />
            )}
          </Button>

          {/* Send button */}
          <Button
            type="submit"
            size="icon"
            disabled={!text.trim() || isLoading}
            className="rounded-full"
          >
            {isLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}
