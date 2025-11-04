import { create } from 'zustand';

interface Message {
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

interface Suggestion {
  eventId: string;
  title: string;
  start: string;
  end: string;
  venue: string;
  city: string;
  price: number;
  isFree: boolean;
  fitScore: number;
  reasons: string[];
  imageUrl: string;
  outdoor: boolean;
}

interface PlannerState {
  messages: Message[];
  suggestions: Suggestion[];
  isLoading: boolean;
  error: string | null;

  // Actions
  addMessage: (role: 'user' | 'assistant', content: string) => void;
  setSuggestions: (suggestions: Suggestion[]) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  clearMessages: () => void;
  sendQuery: (text: string) => Promise<void>;
}

export const usePlanner = create<PlannerState>((set, get) => ({
  messages: [],
  suggestions: [],
  isLoading: false,
  error: null,

  addMessage: (role, content) => {
    set((state) => ({
      messages: [
        ...state.messages,
        { role, content, timestamp: new Date() }
      ]
    }));
  },

  setSuggestions: (suggestions) => {
    set({ suggestions });
  },

  setLoading: (loading) => {
    set({ isLoading: loading });
  },

  setError: (error) => {
    set({ error });
  },

  clearMessages: () => {
    set({ messages: [], suggestions: [], error: null });
  },

  sendQuery: async (text: string) => {
    const { addMessage, setLoading, setError, messages } = get();

    // Add user message
    addMessage('user', text);
    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/assistant/query', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text,
          conversationHistory: messages.map(m => ({
            role: m.role,
            content: m.content
          }))
        })
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to get response');
      }

      const data = await response.json();

      // Add assistant message
      addMessage('assistant', data.message);

      // If there are suggestions in the response, extract them
      // (This is a simple heuristic - the LLM will mention event titles)
      // For now, we'll leave suggestions empty and let the user click CTAs
      
    } catch (error: any) {
      console.error('Query error:', error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  }
}));
