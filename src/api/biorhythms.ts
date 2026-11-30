
import { useQuery } from '@tanstack/react-query'
import { api } from './client'
import type { ForecastPoint } from './types'

export function useForecast(startDate: string, days: number) {
  return useQuery({
    queryKey: ['forecast', startDate, days],
    queryFn: () => api.get<ForecastPoint[]>(`/biorhythms/forecast?start_date=${startDate}&days=${days}`),
  })
}
