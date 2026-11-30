import { z } from 'zod'
import { PLANNING } from './types'

// ---------- Примитивы ----------
const timeHHMM = z
  .string()
  .regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Время в формате ЧЧ:ММ')

const isoNoTz = z
  .string()
  .regex(
    /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?$/,
    'Дата в формате ГГГГ-ММ-ДДTЧЧ:ММ (без часового пояса)',
  )

const dateYMD = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Дата в формате ГГГГ-ММ-ДД')

// ---------- Перечисления ----------
export const taskTypeEnum = z.enum(['intellectual', 'physical', 'creative', 'routine'])
export const slotTypeEnum = z.enum(['intellectual', 'physical', 'creative', 'routine', 'rest'])
export const chronotypeEnum = z.enum(['lark', 'owl', 'pigeon'])

// ---------- Email / пароль ----------
const email = z.string().email('Введите корректный email')
const password = z.string().min(8, 'Пароль должен быть не короче 8 символов')

// ---------- Авторизация ----------
export const loginSchema = z.object({
  email,
  password: z.string().min(1, 'Введите пароль'),
})
export type LoginForm = z.infer<typeof loginSchema>

export const registerSchema = z.object({
  name: z.string().trim().min(1, 'Введите имя').max(100, 'Слишком длинное имя'),
  email,
  password,
  birth_date: dateYMD,
  chronotype: chronotypeEnum,
})
export type RegisterForm = z.infer<typeof registerSchema>

// ---------- Профиль ----------
export const updateProfileSchema = z.object({
  name: z.string().trim().min(1, 'Введите имя').max(100, 'Слишком длинное имя').optional(),
  birth_date: dateYMD.optional(),
  chronotype: chronotypeEnum.optional(),
})
export type UpdateProfileForm = z.infer<typeof updateProfileSchema>

// ---------- Задача ----------
export const createTaskSchema = z.object({
  title: z.string().trim().min(1, 'Введите название').max(255, 'Слишком длинное название'),
  type: taskTypeEnum,
  duration_minutes: z
    .number({ invalid_type_error: 'Укажите длительность' })
    .int('Целое число минут')
    .min(5, 'Минимум 5 минут')
    .max(480, 'Максимум 480 минут'),
  priority: z
    .number()
    .int()
    .min(1, 'Приоритет от 1 до 5')
    .max(5, 'Приоритет от 1 до 5')
    .default(3),
  description: z.string().max(2000, 'Слишком длинное описание').optional(),
  due_datetime: isoNoTz.optional().or(z.literal('')),
  recurrence_days: z
    .array(z.number().int().min(0).max(6))
    .max(7)
    .optional(),
})
export type CreateTaskForm = z.infer<typeof createTaskSchema>

export const updateTaskSchema = createTaskSchema.partial().extend({
  status: z.enum(['done', 'not_done']).optional(),
})
export type UpdateTaskForm = z.infer<typeof updateTaskSchema>

// ---------- Слоты ----------
export const moveSlotSchema = z
  .object({
    start_time: timeHHMM,
    end_time: timeHHMM.optional(),
  })
  .superRefine((val, ctx) => {
    const toMin = (t: string) => {
      const [h, m] = t.split(':').map(Number)
      return h * 60 + m
    }
    const start = toMin(val.start_time)
    const dayStart = toMin(PLANNING.dayStart)
    const dayEnd = toMin(PLANNING.dayEnd)
    const step = PLANNING.stepMinutes

    if (start < dayStart || start >= dayEnd) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['start_time'],
        message: `Время должно быть в окне ${PLANNING.dayStart}–${PLANNING.dayEnd}`,
      })
    }
    if (start % step !== 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['start_time'],
        message: `Время должно быть кратно ${step} минутам`,
      })
    }
    if (val.end_time) {
      const end = toMin(val.end_time)
      if (end <= start) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['end_time'],
          message: 'Конец должен быть позже начала',
        })
      }
      if (end > dayEnd) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['end_time'],
          message: `Конец должен быть не позже ${PLANNING.dayEnd}`,
        })
      }
    }
  })
export type MoveSlotForm = z.infer<typeof moveSlotSchema>

export const setSlotStatusSchema = z.object({
  status: z.enum(['done', 'missed']),
})
export type SetSlotStatusForm = z.infer<typeof setSlotStatusSchema>

export const createSystemSlotSchema = z
  .object({
    date: dateYMD,
    start_time: timeHHMM,
    end_time: timeHHMM,
    title: z.string().trim().min(1, 'Введите название').max(100),
    type: z.literal('rest').default('rest'),
  })
  .refine((v) => {
    const toMin = (t: string) => {
      const [h, m] = t.split(':').map(Number)
      return h * 60 + m
    }
    return toMin(v.end_time) > toMin(v.start_time)
  }, { path: ['end_time'], message: 'Конец должен быть позже начала' })
export type CreateSystemSlotForm = z.infer<typeof createSystemSlotSchema>
