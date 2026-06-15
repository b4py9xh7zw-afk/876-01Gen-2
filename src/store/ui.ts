import { create } from 'zustand'

export type ToastType = 'success' | 'error' | 'info' | 'warning'

export interface ToastMessage {
  id: number
  type: ToastType
  message: string
  duration: number
}

interface UIState {
  sidebarCollapsed: boolean
  isLoading: boolean
  toasts: ToastMessage[]

  toggleSidebar: () => void
  setSidebarCollapsed: (collapsed: boolean) => void

  setLoading: (loading: boolean) => void

  showToast: (type: ToastType, message: string, duration?: number) => void
  hideToast: (id: number) => void
  showSuccess: (message: string, duration?: number) => void
  showError: (message: string, duration?: number) => void
  showInfo: (message: string, duration?: number) => void
  showWarning: (message: string, duration?: number) => void
}

let toastIdCounter = 0

export const useUIStore = create<UIState>((set, get) => ({
  sidebarCollapsed: false,
  isLoading: false,
  toasts: [],

  toggleSidebar: () => {
    set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed }))
  },

  setSidebarCollapsed: (collapsed) => {
    set({ sidebarCollapsed: collapsed })
  },

  setLoading: (loading) => {
    set({ isLoading: loading })
  },

  showToast: (type, message, duration = 3000) => {
    const id = ++toastIdCounter
    const toast: ToastMessage = { id, type, message, duration }

    set((state) => ({
      toasts: [...state.toasts, toast],
    }))

    if (duration > 0) {
      setTimeout(() => {
        get().hideToast(id)
      }, duration)
    }
  },

  hideToast: (id) => {
    set((state) => ({
      toasts: state.toasts.filter((t) => t.id !== id),
    }))
  },

  showSuccess: (message, duration) => {
    get().showToast('success', message, duration)
  },

  showError: (message, duration) => {
    get().showToast('error', message, duration)
  },

  showInfo: (message, duration) => {
    get().showToast('info', message, duration)
  },

  showWarning: (message, duration) => {
    get().showToast('warning', message, duration)
  },
}))
