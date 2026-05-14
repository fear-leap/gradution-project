import { post } from '../utils/request'
import type { LoginResponse } from '../types/index'

export function login(data: { username: string; password: string }): Promise<LoginResponse> {
  return post<LoginResponse>('/api/auth/login', data)
}

export function logout(): Promise<void> {
  return post<void>('/api/auth/logout')
}
