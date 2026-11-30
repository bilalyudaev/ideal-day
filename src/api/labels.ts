
import type { Chronotype, Cycle, SlotStatus, TaskStatus, TaskType } from './types'

export const taskTypeLabels: Record<TaskType, string> = {
  intellectual: 'Интеллектуальная',
  physical: 'Физическая',
  creative: 'Творческая',
  routine: 'Рутинная',
}

export const chronotypeLabels: Record<Chronotype, string> = {
  lark: 'Жаворонок',
  owl: 'Сова',
  pigeon: 'Голубь',
}

export const cycleLabels: Record<Cycle, string> = {
  physical: 'Тело',
  emotional: 'Настроение',
  intellectual: 'Ум',
}

export const taskStatusLabels: Record<TaskStatus, string> = {
  not_done: 'Не выполнена',
  on_repeat: 'Повторяется',
  done: 'Выполнена',
}

export const slotStatusLabels: Record<SlotStatus, string> = {
  planned: 'Запланировано',
  done: 'Выполнено',
  missed: 'Пропущено',
}


export const cycleColorVar: Record<Cycle, string> = {
  physical: 'var(--body-color)',
  emotional: 'var(--mood)',
  intellectual: 'var(--mind)',
}