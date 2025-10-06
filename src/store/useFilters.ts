import { create } from 'zustand';

export type Filters = { 
  q: string; 
  category: string | null; 
  freeOnly: boolean; 
  city: string 
};

export const useFilters = create<{ 
  filters: Filters; 
  set: (p: Partial<Filters>) => void 
}>((set) => ({
  filters: { 
    q: '', 
    category: null, 
    freeOnly: false, 
    city: process.env.NEXT_PUBLIC_DEFAULT_CITY || 'Oslo' 
  },
  set: (p) => set((s) => ({ filters: { ...s.filters, ...p } }))
}));
