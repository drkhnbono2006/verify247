import { api } from './api'

export interface User {
  id: string
  email: string
}

export interface AuthResponse {
  token: string
  user: User
}

export async function login(email: string, password: string): Promise<AuthResponse> {
  return api.post('/api/auth/login', { email, password })
}

export async function register(email: string, password: string): Promise<AuthResponse> {
  return api.post('/api/auth/register', { email, password })
}
