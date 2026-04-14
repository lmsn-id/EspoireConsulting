import { create } from "zustand";
import { subscribeWithSelector } from "zustand/middleware";

type SidebarStore = {
  isOpen: boolean;
  isCollapsed: boolean;
  isMobile: boolean;
  toggleMobile: () => void;
  toggleDesktop: () => void;
  closeMobile: () => void;
  checkScreenSize: () => void;
};

export const useSidebarStore = create<SidebarStore>()(
  subscribeWithSelector((set, get) => ({
    isOpen: true,
    isCollapsed: true,
    isMobile: typeof window !== "undefined" && window.innerWidth < 768,

    toggleMobile: () => set((state) => ({ isOpen: !state.isOpen })),

    toggleDesktop: () =>
      set((state) => {
        if (state.isMobile) return { isOpen: !state.isOpen };
        return { isCollapsed: !state.isCollapsed };
      }),

    closeMobile: () => set({ isOpen: false }),

    checkScreenSize: () => {
      if (typeof window === "undefined") return;
      const isMobile = window.innerWidth < 768;

      set({
        isMobile,
        isOpen: isMobile ? true : get().isOpen,
        isCollapsed: isMobile ? false : get().isCollapsed,
      });
    },
  })),
);

if (typeof window !== "undefined") {
  window.addEventListener("resize", () => {
    useSidebarStore.getState().checkScreenSize();
  });

  useSidebarStore.getState().checkScreenSize();
}

export const FormatDate = (dateString: string): string => {
  if (!dateString) return "-";
  const [year, month, day] = dateString.split("-");
  return `${day}-${month}-${year}`;
};

export function slugify(str: string): string {
  return str.trim().toLowerCase().replace(/\s+/g, "-");
}
