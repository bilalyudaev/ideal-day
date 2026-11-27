import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { z } from 'zod'

export const categories = { body: 'Тело', mood: 'Настроение', mind: 'Ум', routine: 'Рутина' } as const
export const chronotypes = ['Жаворонок', 'Голубь', 'Сова'] as const

export const taskSchema = z.object({
  title: z.string().trim().min(1, 'Введите название'),
  category: z.enum(['body', 'mood', 'mind', 'routine']),
  due: z.string(),
  duration: z.number().int().min(5, 'Минимум 5 минут').max(480, 'Максимум 480 минут'),
})
export type TaskInput = z.infer<typeof taskSchema>
export type Task = TaskInput & { id: string; done: boolean; start?: string }

export const profileSchema = z.object({
  birthDate: z.string().min(1, 'Укажите дату рождения'),
  chronotype: z.enum(chronotypes),
})
export type ProfileInput = z.infer<typeof profileSchema>

type Preferences = {
  theme: 'light' | 'dark'
  profile: ProfileInput
  identity: { firstName: string; lastName: string; email: string }
  toggleTheme: () => void
  saveProfile: (profile: ProfileInput) => void
  saveIdentity: (identity: Preferences['identity']) => void
}

export const usePreferences = create<Preferences>()(persist((set) => ({
  theme: 'light',
  profile: { birthDate: '', chronotype: 'Жаворонок' },
  identity: { firstName: 'Алексей', lastName: 'К.', email: 'alex@example.com' },
  toggleTheme: () => set(({ theme }) => ({ theme: theme === 'dark' ? 'light' : 'dark' })),
  saveProfile: (profile) => set({ profile }),
  saveIdentity: (identity) => set({ identity }),
}), { name: 'ideal-day-preferences-v1' }))

const initialTasks: Task[] = [
  { id: 'mail', start: '09:00', title: 'Почта и планирование', category: 'routine', duration: 30, due: '', done: true },
  { id: 'analysis', start: '10:00', title: 'Аналитическая задача', category: 'mind', duration: 120, due: '', done: false },
  { id: 'lunch', start: '12:00', title: 'Обед и отдых', category: 'routine', duration: 60, due: '', done: false },
  { id: 'report', start: '13:00', title: 'Отчёт по практике', category: 'mind', duration: 90, due: '', done: false },
  { id: 'walk', start: '15:00', title: 'Прогулка или тренировка', category: 'body', duration: 60, due: '', done: false },
  { id: 'messages', start: '16:00', title: 'Рутина и сообщения', category: 'routine', duration: 120, due: '', done: false },
]

const storageKey = 'ideal-day-tasks-v1'
const taskKey = ['tasks'] as const
const demoTasks = {
  async list(): Promise<Task[]> {
    const saved = localStorage.getItem(storageKey)
    return saved ? JSON.parse(saved) : initialTasks
  },
  async change(update: (tasks: Task[]) => Task[]): Promise<Task[]> {
    const next = update(await this.list())
    localStorage.setItem(storageKey, JSON.stringify(next))
    return next
  },
}

export function useTasks() {
  return useQuery({ queryKey: taskKey, queryFn: demoTasks.list })
}

export function useTaskMutation() {
  const client = useQueryClient()
  return useMutation({
    scope: { id: 'demo-tasks' },
    mutationFn: (change: (tasks: Task[]) => Task[]) => demoTasks.change(change),
    onSuccess: (tasks) => client.setQueryData(taskKey, tasks),
  })
}
