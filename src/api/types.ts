
export type TaskType = 'intellectual' | 'physical' | 'creative' | 'routine'
export type SlotType = TaskType | 'rest'
export type Chronotype = 'lark' | 'owl' | 'pigeon'
export type Cycle = 'physical' | 'emotional' | 'intellectual'
export type TaskStatus = 'not_done' | 'on_repeat' | 'done'
export type SlotStatus = 'planned' | 'done' | 'missed'

export interface User {
  id: number
  name: string
  email: string
  birth_date: string        // YYYY-MM-DD
  chronotype: Chronotype
}

export interface LoginResponse {
  access_token: string
  token_type: 'bearer'
}

export interface RegisterResponse extends LoginResponse {
  user: User
}

export interface RegisterPayload {
  name: string
  email: string
  password: string          // >= 8
  birth_date: string        // YYYY-MM-DD
  chronotype: Chronotype
}

export interface UpdateUserPayload {
  name?: string
  birth_date?: string
  chronotype?: Chronotype
}

export interface Task {
  id: number
  title: string
  description: string | null
  type: TaskType
  duration_minutes: number  // 5..480
  priority: number          // 1..5, дефолт 3
  due_datetime: string | null  // ISO 8601 без TZ
  recurrence_days: number[] | null  // 0=Пн .. 6=Вс
  status: TaskStatus
}

export interface CreateTaskPayload {
  title: string
  type: TaskType
  duration_minutes: number
  priority?: number
  description?: string
  due_datetime?: string
  recurrence_days?: number[]
}

export type UpdateTaskPayload = Partial<CreateTaskPayload> & {
  status?: Extract<TaskStatus, 'done' | 'not_done'>
}

// ---------- Биоритмы ----------
export interface BiorhythmValues {
  physical: number
  emotional: number
  intellectual: number
}

export interface BiorhythmNote {
  window: string
  text: string
}

export interface BiorhythmDay {
  date: string              // YYYY-MM-DD
  values: BiorhythmValues   // -100..100, 1 знак
  is_critical: boolean
  critical_cycles: Cycle[]
  status: string            // текст статуса дня
  notes: BiorhythmNote[]
}

export interface ForecastPoint {
  date: string
  values: BiorhythmValues
  is_critical: boolean
  critical_cycles: Cycle[]
}


export interface Slot {
  id: number
  task_id: number | null
  title: string
  type: SlotType
  start_time: string        
  end_time: string          
  status: SlotStatus
  is_fixed: boolean
  reason: string | null
  warning: string | null
}

export interface UnplacedTask {
  id: number
  title: string
}

export interface Plan {
  date: string
  biorhythms: BiorhythmValues
  is_critical: boolean
  critical_cycles: Cycle[]
  status: string
  slots: Slot[]
  unplaced: UnplacedTask[]
}

export interface MoveSlotPayload {
  start_time: string        // HH:MM
  end_time?: string
}

export interface SetSlotStatusPayload {
  status: Extract<SlotStatus, 'done' | 'missed'>
}

export interface CreateSystemSlotPayload {
  date: string
  start_time: string
  end_time: string
  title: string
  type?: 'rest'
}


export interface ValidationErrorItem {
  loc: (string | number)[]
  msg: string
  type: string
}

// FastAPI: {detail} либо строка, либо список (422)
export interface ApiErrorBody {
  detail: string | ValidationErrorItem[]
}

export const PLANNING = {
  dayStart: '08:00',
  dayEnd: '22:00',
  stepMinutes: 30,
} as const
