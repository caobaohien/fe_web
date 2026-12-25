import { create } from 'zustand'

type ToastType = 'info' | 'success' | 'error'

interface UiState {
  sidebarOpen: boolean
  toggleSidebar: () => void
  toast: { message: string; type: ToastType } | null
  showToast: (message: string, type?: ToastType) => void
  hideToast: () => void
}

export const useUiStore = create<UiState>((set) => ({
  sidebarOpen: true,
  toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
  toast: null,
  showToast: (message, type = 'info') => set({ toast: { message, type } }),
  hideToast: () => set({ toast: null }),
}))
