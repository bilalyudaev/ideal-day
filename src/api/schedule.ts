import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from './client'
import type { Plan } from './types'

// Хелпер для получения сегодняшней даты в формате YYYY-MM-DD
export const getTodayStr = () => new Date().toLocaleDateString('sv-SE')

export function useSchedule(date: string) {
  return useQuery({
    queryKey: ['schedule', date],
    queryFn: () => api.get<Plan>(`/schedule?date=${date}`),
  })
}

export function useGenerateSchedule() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (date: string) =>
      api.post<Plan>('/schedule/generate', { date }),
    onSuccess: (data) => {
      queryClient.setQueryData(['schedule', data.date], data)
    },
  })
}

export function useUpdateSlot() {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: ({ id, ...payload }: { id: number; status?: 'done' | 'missed'; start_time?: string }) =>
      api.patch<Plan>(`/schedule/slots/${id}`, payload),
    onSuccess: (updatedPlan) => {
      queryClient.setQueryData(['schedule', updatedPlan.date], updatedPlan)
      queryClient.invalidateQueries({ queryKey: ['tasks'] })
    },
  })
}
