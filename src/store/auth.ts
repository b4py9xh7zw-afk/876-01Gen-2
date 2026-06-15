import { create } from 'zustand'
import type { User, UserRole } from '../../shared/types'
import { authApi } from '../api/auth'

interface AuthState {
  user: User | null
  token: string | null
  isLoggedIn: boolean
  login: (username: string, password: string, role: UserRole) => Promise<boolean>
  logout: () => void
  checkAuth: () => void
}

function loadUserFromStorage(): User | null {
  const userStr = localStorage.getItem('user')
  if (userStr) {
    try {
      return JSON.parse(userStr) as User
    } catch {
      return null
    }
  }
  return null
}

function loadTokenFromStorage(): string | null {
  return localStorage.getItem('token')
}

export const useAuthStore = create<AuthState>((set) => ({
  user: loadUserFromStorage(),
  token: loadTokenFromStorage(),
  isLoggedIn: Boolean(loadTokenFromStorage()),

  login: async (username: string, password: string, role: UserRole) => {
    const response = await authApi.login(username, password, role)

    if (response.success && response.data) {
      const { token, user } = response.data
      localStorage.setItem('token', token)
      localStorage.setItem('user', JSON.stringify(user))
      set({ user, token, isLoggedIn: true })
      return true
    }

    return false
  },

  logout: () => {
    authApi.logout()
    set({ user: null, token: null, isLoggedIn: false })
  },

  checkAuth: () => {
    const token = loadTokenFromStorage()
    const user = loadUserFromStorage()
    set({
      token,
      user,
      isLoggedIn: Boolean(token),
    })
  },
}))
