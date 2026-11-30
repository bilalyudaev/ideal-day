// src/Tasks.tsx
import { useState } from 'react'
import { useTasks } from './api/tasks'
import { taskTypeLabels, taskStatusLabels } from './api/labels'
import type { TaskType, TaskStatus } from './api/types'
import { TaskModal } from './components/TaskModal'

export function TaskList() {
  const [filter, setFilter] = useState<string | undefined>(undefined)
  const [isModalOpen, setIsModalOpen] = useState(false)
  
  const { data: tasks, isLoading, isError } = useTasks(filter)

  if (isLoading) return <main className="main"><p>Загрузка задач...</p></main>
  if (isError) return <main className="main"><p style={{color: 'red'}}>Ошибка загрузки задач.</p></main>

  return (
    <main className="main">
      <div className="page-head">
        <div>
          <h1>Задачи</h1>
          <div className="sub">Всего: {tasks?.length || 0}</div>
        </div>
        <button className="button primary" onClick={() => setIsModalOpen(true)}>
          + Добавить задачу
        </button>
      </div>

      {/* Фильтры */}
      <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
        <button className={`button ${!filter ? 'active' : ''}`} onClick={() => setFilter(undefined)}>Все</button>
        <button className={`button ${filter === 'not_done' ? 'active' : ''}`} onClick={() => setFilter('not_done')}>Не выполненные</button>
        <button className={`button ${filter === 'done' ? 'active' : ''}`} onClick={() => setFilter('done')}>Выполненные</button>
      </div>

      {/* Список задач */}
      <div className="card">
        {tasks?.map(task => (
          <div key={task.id} style={{ borderBottom: '1px solid var(--ln)', padding: '12px 0' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <strong>{task.title}</strong>
              <span className="chip">{taskTypeLabels[task.type as TaskType]}</span>
            </div>
            <div className="sub" style={{ fontSize: '13px', marginTop: '4px' }}>
              {task.duration_minutes} мин · Статус: {taskStatusLabels[task.status as TaskStatus]}
            </div>
          </div>
        ))}
        {tasks?.length === 0 && <p className="sub">Задач пока нет.</p>}
      </div>

      <TaskModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </main>
  )
}
