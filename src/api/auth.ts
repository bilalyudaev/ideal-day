import { api } from './client'
import type {
  LoginResponse,
  RegisterPayload,
  RegisterResponse,
  User,
} from './types'
import { useAuthStore } from '../store/auth'

export async function login(email: string, password: string): Promise<User> {
  const body = new URLSearchParams({ username: email, password })
  const res = await api.post<LoginResponse>('/auth/login', body)
  // Сохраняем токен сразу, чтобы следующий запрос ушёл с Bearer
  useAuthStore.getState().setAuth(res.access_token, null)
  const user = await getMe().catch(error => { useAuthStore.getState().clear(); throw error })
  useAuthStore.getState().setAuth(res.access_token, user)
  return user
}

export async function register(payload: RegisterPayload): Promise<User> {
  const res = await api.post<RegisterResponse>('/auth/register', payload)
  useAuthStore.getState().setAuth(res.access_token, res.user)
  return res.user
}

export async function getMe(): Promise<User> {
  return api.get<User>('/users/me')
}

/** Логаут — только на клиенте (refresh-токена нет, серверного logout нет). */
export function logout(): void {
  useAuthStore.getState().clear()
}