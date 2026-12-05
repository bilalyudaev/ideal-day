import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { createTaskSchema, type CreateTaskForm } from '../api/schemas'
import { taskTypeLabels } from '../api/labels'
import { useCreateTask } from '../api/tasks'

type Props = {
  isOpen: boolean
  onClose: () => void
  onCreated?: () => void
}

// Иконки для типов задач (упрощенные SVG)
const typeIcons = {
  intellectual: <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor"><path d="M7 1.5 13 12.5H1z" strokeLinejoin="round"/></svg>,
  physical: <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor"><circle cx="7" cy="7" r="6"/></svg>,
  creative: <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor"><rect x="1.5" y="1.5" width="11" height="11" rx="2.5"/></svg>,
  routine: null
}

export function TaskModal({ isOpen, onClose, onCreated }: Props) {
  const createTask = useCreateTask()

  const { register, handleSubmit, reset, watch, setValue, formState: { errors } } = useForm<CreateTaskForm>({
    resolver: zodResolver(createTaskSchema),
    defaultValues: { type: 'intellectual', duration_minutes: 60, priority: 3 }
  })

  const currentType = watch('type')
  const currentDuration = watch('duration_minutes')

  if (!isOpen) return null

  const onSubmit = (data: CreateTaskForm) => {
    createTask.mutate({ ...data, due_datetime: data.due_datetime || undefined }, {
      onSuccess: () => {
        onClose()
        reset()
        onCreated?.()
      }
    })
  }

  return (
    <div className="ov" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div className="card" style={{ width: '680px', padding: '32px', background: 'var(--s)', zIndex: 10 }}>
        <h1 style={{ fontSize: '24px', marginBottom: '20px' }}>Новая задача</h1>
        <form onSubmit={handleSubmit(onSubmit)} className="stack" style={{ gap: '18px' }}>
          
          <div>
            <label className="lbl">Название</label>
            <input className="in" {...register('title')} placeholder="Подготовить презентацию для защиты" />
            {errors.title && <p style={{ color: 'red', fontSize: '12px' }}>{errors.title.message}</p>}
          </div>

          <div>
            <label className="lbl">Тип задачи</label>
            <div style={{ display: 'flex', gap: '10px' }}>
              {(Object.keys(taskTypeLabels) as Array<keyof typeof taskTypeLabels>).map((t) => (
                <div 
                  key={t}
                  className={`chip ${currentType === t ? 'on' : ''}`}
                  style={{ height: '44px', borderRadius: '12px', flex: 1, justifyContent: 'center', cursor: 'pointer', background: currentType === t ? 'var(--mt)' : 'var(--s)', color: currentType === t ? 'var(--ink)' : 'var(--i2)', borderColor: currentType === t ? 'var(--m)' : 'var(--ln)' }}
                  onClick={() => setValue('type', t)}
                >
                  {typeIcons[t as keyof typeof typeIcons]}
                  {taskTypeLabels[t]}
                </div>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', gap: '16px' }}>
            <div style={{ flex: 1 }}>
              <label className="lbl">Длительность</label>
              <div style={{ display: 'flex', gap: '8px', height: '48px', alignItems: 'center' }}>
                {[30, 60, 120, 180].map((mins) => (
                  <span 
                    key={mins} 
                    className={`chip ${currentDuration === mins ? 'on' : ''}`}
                    style={{ cursor: 'pointer', height: '36px' }}
                    onClick={() => setValue('duration_minutes', mins)}
                  >
                    {mins < 60 ? `${mins} мин` : `${mins / 60} ч`}
                  </span>
                ))}
              </div>
            </div>
            
            <div style={{ flex: 1 }}>
              <label className="lbl">Приоритет</label>
              <input type="number" className="in" style={{ height: '48px' }} {...register('priority', { valueAsNumber: true })} />
            </div>
          </div>

          <label className="field">Срок<input type="datetime-local" {...register('due_datetime')}/></label>
          <label className="field">Описание<input {...register('description')}/></label>
          {Object.values(errors).map((e,i)=><p className="error" key={i}>{e.message}</p>)}
          {createTask.error&&<p role="alert" className="error">{createTask.error.message}</p>}
          {/* Информационный баннер как в дизайне */}
          <div className="bn" style={{ background: 'var(--mt)', borderColor: 'var(--m)', padding: '16px' }}>
            <svg width="18" height="18" viewBox="0 0 14 14" style={{ fill: 'var(--m)', stroke: 'var(--m)', strokeWidth: 1, flex: 'none' }}><path d="M7 1.5 13 12.5H1z" strokeLinejoin="round"/></svg>
            <div>
              <b>Система подберет время автоматически</b>
              <div className="sm mt">Учитываем ваши биоритмы и хронотип при генерации плана.</div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '10px' }}>
            <button type="button" className="btn" onClick={onClose}>Отмена</button>
            <button type="submit" className="btn p" disabled={createTask.isPending}>
              {createTask.isPending ? 'Сохранение...' : 'Добавить в план'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
