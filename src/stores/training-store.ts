import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { TrainingMode, TrainingStats } from '../types';

interface TrainingState {
  mode: TrainingMode;
  showCount: boolean;
  showCountValues: boolean;

  // Test mode
  userCountInput: number | null;
  countHistory: { actual: number; userInput: number; correct: boolean }[];

  // Stats
  stats: TrainingStats;

  // Speed drill
  drillSpeed: number; // ms per card
  drillLength: number; // number of cards

  // Actions
  setMode: (mode: TrainingMode) => void;
  toggleShowCount: () => void;
  toggleShowCountValues: () => void;
  submitUserCount: (userCount: number, actualCount: number) => void;
  resetStats: () => void;
  setDrillSpeed: (speed: number) => void;
  setDrillLength: (length: number) => void;
}

export const useTrainingStore = create<TrainingState>()(
  persist(
    (set, get) => ({
      mode: 'practice',
      showCount: true,
      showCountValues: true,
      userCountInput: null,
      countHistory: [],
      stats: {
        roundsPlayed: 0,
        correctCounts: 0,
        incorrectCounts: 0,
        accuracy: 0,
      },
      drillSpeed: 1000,
      drillLength: 20,

      setMode: (mode) => {
        set({
          mode,
          showCount: mode === 'practice',
          showCountValues: mode === 'practice',
        });
      },

      toggleShowCount: () => {
        set((state) => ({ showCount: !state.showCount }));
      },

      toggleShowCountValues: () => {
        set((state) => ({ showCountValues: !state.showCountValues }));
      },

      submitUserCount: (userCount, actualCount) => {
        const correct = userCount === actualCount;
        const newHistory = [
          ...get().countHistory,
          { actual: actualCount, userInput: userCount, correct },
        ];

        const correctCounts = newHistory.filter((h) => h.correct).length;
        const total = newHistory.length;

        set({
          userCountInput: userCount,
          countHistory: newHistory,
          stats: {
            roundsPlayed: total,
            correctCounts,
            incorrectCounts: total - correctCounts,
            accuracy: total > 0 ? Math.round((correctCounts / total) * 100) : 0,
          },
        });
      },

      resetStats: () => {
        set({
          countHistory: [],
          stats: {
            roundsPlayed: 0,
            correctCounts: 0,
            incorrectCounts: 0,
            accuracy: 0,
          },
        });
      },

      setDrillSpeed: (speed) => {
        set({ drillSpeed: speed });
      },

      setDrillLength: (length) => {
        set({ drillLength: length });
      },
    }),
    {
      name: 'blackjack-training',
      partialize: (state) => ({
        mode: state.mode,
        drillSpeed: state.drillSpeed,
        drillLength: state.drillLength,
      }),
    }
  )
);
