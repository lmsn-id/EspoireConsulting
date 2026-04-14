import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

interface Answer {
  questionId: number;
  answer: "yes" | "no" | null;
}

interface MinatBakatStore {
  testStarted: boolean;
  testCompleted: boolean;
  timeLeft: number | null;
  showWarning: boolean;
  warningMessage: string;
  timerStartedAt: number | null;
  totalTestTime: number | null;
  isFullscreen: boolean;
  answers: Answer[];

  startTest: (minutes?: number) => void;
  completeTest: () => void;
  setTimeLeft: (time: number) => void;
  setShowWarning: (show: boolean, message?: string) => void;
  setIsFullscreen: (isFullscreen: boolean) => void;
  setAnswer: (questionId: number, answer: "yes" | "no") => void;
  restoreTimer: () => boolean;

  clearStorage: () => void;
}

const initialState = {
  testStarted: false,
  testCompleted: false,
  timeLeft: null,
  showWarning: false,
  warningMessage: "",
  timerStartedAt: null,
  totalTestTime: null,
  isFullscreen: false,
  answers: [],
};

export const useMinatBakatStore = create<MinatBakatStore>()(
  persist(
    (set) => ({
      ...initialState,

      startTest: (minutes) => {
        const now = Date.now();
        set({
          testStarted: true,
          timerStartedAt: now,
          totalTestTime: minutes ? minutes * 60 : null,
          timeLeft: minutes ? minutes * 60 : null,
          showWarning: false,
        });
      },

      completeTest: () => {
        set({
          testCompleted: true,
          testStarted: false,
          timeLeft: null,
          timerStartedAt: null,
          totalTestTime: null,
        });
      },

      setTimeLeft: (time) => set({ timeLeft: time }),

      setShowWarning: (show, message = "") =>
        set({ showWarning: show, warningMessage: message }),

      setIsFullscreen: (isFullscreen) => set({ isFullscreen }),

      setAnswer: (questionId, answer) => {
        set((state) => {
          const existingIndex = state.answers.findIndex(
            (a) => a.questionId === questionId,
          );

          let newAnswers;
          if (existingIndex >= 0) {
            newAnswers = [...state.answers];
            newAnswers[existingIndex] = { questionId, answer };
          } else {
            newAnswers = [...state.answers, { questionId, answer }];
          }

          return { answers: newAnswers };
        });
      },

      restoreTimer: () => {
        try {
          const saved = localStorage.getItem("minatbakat_timer");
          if (!saved) return false;

          const { startTime, totalMinutes } = JSON.parse(saved);

          if (startTime && totalMinutes) {
            const now = Date.now();
            const elapsedSeconds = Math.floor((now - startTime) / 1000);
            const newRemaining = Math.max(
              0,
              totalMinutes * 60 - elapsedSeconds,
            );

            set({
              testStarted: true,
              timerStartedAt: startTime,
              totalTestTime: totalMinutes * 60,
              timeLeft: newRemaining,
            });

            return true;
          }
          return false;
        } catch (e) {
          console.error("Failed to restore timer:", e);
          return false;
        }
      },

      // ✅ FIX UTAMA
      clearStorage: () => {
        if (typeof window !== "undefined") {
          useMinatBakatStore.persist.clearStorage();
          console.log("Zustand persist storage cleared");
        }
      },
    }),
    {
      name: "minatbakat-storage",
      storage: createJSONStorage(() => localStorage),

      // ✅ STOP persist setelah selesai
      partialize: (state) => {
        if (state.testCompleted) return {};
        return {
          answers: state.answers,
          testCompleted: state.testCompleted,
        };
      },
    },
  ),
);
