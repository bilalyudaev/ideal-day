import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link, useSearchParams } from 'react-router-dom'
import { categories, taskSchema, useTaskMutation, useTasks, type TaskInput } from './model'
import { Field, Modal } from './ui'

export function AddTask() {
  const [params, setParams] = useSearchParams()
  const open = params.get('dialog') === 'new-task'
  const close = () => setParams((previous) => {
    const next = new URLSearchParams(previous)
    next.delete('dialog')
    return next
  }, { replace: true })
  return <>
    <button className="button primary" onClick={() => setParams((previous) => {
      const next = new URLSearchParams(previous)
      next.set('dialog', 'new-task')
      return next
    })}>+ Добавить задачу</button>
    {open && <TaskForm close={close} />}
  </>
}

function TaskForm({ close }: { close: () => void }) {
  const mutation = useTaskMutation()
  const { register, handleSubmit, formState: { errors } } = useForm<TaskInput>({
    resolver: zodResolver(taskSchema),
    defaultValues: { title: '', category: 'mind', due: '', duration: 30 },
  })
  return <Modal title="Новая задача" close={close}>
    <form className="form" noValidate onSubmit={handleSubmit((input) => {
      mutation.mutate((tasks) => [...tasks, { ...input, id: crypto.randomUUID(), done: false }], { onSuccess: close })
    })}>
      <Field title="Название" error={errors.title?.message}><input autoFocus placeholder="Например, подготовить презентацию" {...register('title')} /></Field>
      <Field title="Тип задачи"><select {...register('category')}>{Object.entries(categories).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select></Field>
      <div className="form-columns">
        <Field title="Срок"><input type="date" {...register('due')} /></Field>
        <Field title="Длительность, мин" error={errors.duration?.message}><input type="number" min="5" max="480" {...register('duration', { valueAsNumber: true })} /></Field>
      </div>
      <p className="muted small">В деморежиме задача появится без назначенного времени.</p>
      {mutation.isError && <p className="error" role="alert">Не удалось сохранить задачу.</p>}
      <div className="actions"><button className="button" type="button" onClick={close}>Отмена</button><button className="button primary" disabled={mutation.isPending}>Добавить в план</button></div>
    </form>
  </Modal>
}

export function TaskList() {
  const query = useTasks()
  const mutation = useTaskMutation()
  const [filter, setFilter] = useState('all')
  const tasks = query.data?.filter((task) => filter === 'all' || task.done === (filter === 'done')) ?? []
  return <main className="main">
    <div className="page-head"><h1>Задачи</h1><AddTask /></div>
    <section className="card stack">
      <div className="segments">{[['all', 'Все'], ['open', 'Активные'], ['done', 'Выполненные']].map(([key, label]) =>
        <button key={key} className={filter === key ? 'active' : ''} aria-pressed={filter === key} onClick={() => setFilter(key)}>{label}</button>,
      )}</div>
      {query.isPending && <p role="status">Загрузка задач…</p>}
      {query.isError && <p role="alert">Не удалось загрузить задачи. <button className="text-link" onClick={() => query.refetch()}>Повторить</button></p>}
      {mutation.isError && <p className="error" role="alert">Не удалось обновить задачу.</p>}
      {query.isSuccess && tasks.length === 0 && <p className="muted">Здесь пока нет задач.</p>}
      {tasks.map((task) => <div className="task-row" key={task.id}>
        <label><input type="checkbox" checked={task.done} disabled={mutation.isPending} aria-label={task.title}
          onChange={(event) => {
            const done = event.currentTarget.checked
            mutation.mutate((items) => items.map((item) => item.id === task.id ? { ...item, done } : item))
          }} /> <strong>{task.title}</strong></label>
        <span className={task.category}>{categories[task.category]}</span>
        <span className="muted">{task.duration} мин</span>
        {task.due && <time dateTime={task.due}>{task.due.split('-').reverse().join('.')}</time>}
      </div>)}
    </section>
    <Link className="text-link" to="/today">К плану дня</Link>
  </main>
}
