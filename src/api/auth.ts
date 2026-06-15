import { api } from './index'
import type { LoginRequest, LoginResponse, ApiResponse } from '../../shared/types'

export const authApi = {
  login(username: string, password: string, role: LoginRequest['role']): Promise<ApiResponse<LoginResponse>> {
    return api.post<LoginResponse>('/auth/login', { username, password, role })
  },

  logout(): void {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
  },
}
