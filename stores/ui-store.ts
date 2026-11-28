import { create } from 'zustand'

type UiState = {
  addSmsOpen: boolean
  /** Bumped when the active tab is tapped again → the screen scrolls to top. */
  scrollTopTick: number
  scrollToTop: () => void
  setAddSmsOpen: (open: boolean) => void
}

export const useUiStore = create<UiState>((set) => ({
  addSmsOpen: false,
  scrollTopTick: 0,
  scrollToTop: () => set((s) => ({ scrollTopTick: s.scrollTopTick + 1 })),
  setAddSmsOpen: (addSmsOpen) => set({ addSmsOpen })
}))
