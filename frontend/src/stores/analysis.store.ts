import { create } from 'zustand';
import type { AnalysisResult, ChatMessage } from '@/types';

interface AnalysisStore {
  currentAnalysis: AnalysisResult | null;
  isLoading: boolean;
  error: string | null;
  chatMessages: ChatMessage[];
  userLevel: 'beginner' | 'intermediate' | 'advanced';
  setAnalysis: (analysis: AnalysisResult) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  addChatMessage: (message: ChatMessage) => void;
  setUserLevel: (level: 'beginner' | 'intermediate' | 'advanced') => void;
  reset: () => void;
}

export const useAnalysisStore = create<AnalysisStore>((set) => ({
  currentAnalysis: null,
  isLoading: false,
  error: null,
  chatMessages: [],
  userLevel: 'beginner',
  setAnalysis: (analysis) => set({ currentAnalysis: analysis, error: null }),
  setLoading: (isLoading) => set({ isLoading }),
  setError: (error) => set({ error }),
  addChatMessage: (message) =>
    set((state) => ({ chatMessages: [...state.chatMessages, message] })),
  setUserLevel: (userLevel) => set({ userLevel }),
  reset: () =>
    set({ currentAnalysis: null, isLoading: false, error: null, chatMessages: [] }),
}));
