import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link, useNavigate } from 'react-router-dom'
import { z } from 'zod'
import { login } from './api/auth'
import { ApiError } from './api/client'
import { chronotypes, profileSchema, usePreferences, type ProfileInput } from './model'
import { Brand, Field } from './ui'

type Mode = 'login' | 'register' | 'reset' | 'new-password'
const email = z.string().email('Введите корректный email')
const password = z.string().min(8, 'Минимум 8 символов')
const schemas = {
  login: z.object({ email, password: z.string().min(1, 'Введите пароль'), confirm: z.string().optional() }),
  register: z.object({ email, password, confirm: z.string().optional() }),
  reset: z.object({ email, password: z.string().optional(), confirm: z.string().optional() }),
  'new-password': z.object({ email: z.string().optional(), password, confirm: z.string() })
    .refine((data) => data.password === data.confirm, { path: ['confirm'], message: 'Пароли не совпадают' }),
}
const copy = {
  login: ['Вход', 'Войдите, чтобы открыть свой план дня', 'Войти'],
  register: ['Создайте аккаунт', 'Подберите время для важных задач', 'Продолжить'],
  reset: ['Сброс пароля', 'Укажите email вашего аккаунта', 'Отправить ссылку'],
  'new-password': ['Новый пароль', 'Придумайте пароль для своего аккаунта', 'Сохранить пароль'],
}
type AuthValues = { email?: string; password?: string; confirm?: string }

function AuthLayout({ children, register }: { children: React.ReactNode; register?: boolean }) {
  return <div className="app">
    <header className="header"><Brand /><Link className="button header-end" to={register ? '/register' : '/login'}>{register ? 'Создать аккаунт' : 'Войти'}</Link></header>
    <main className="auth-layout">
      <div className="auth-panel">{children}</div>
      <div className="auth-visual">
        <svg viewBox="0 0 720 310" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 190Q80 40 180 160T365 150T535 150T720 150" stroke="var(--mind)" />
          <path d="M0 130Q130 230 231 125T440 145T720 107" stroke="var(--mood)" />
          <path d="M0 238Q103 270 235 183T442 195T720 171" stroke="var(--body-color)" />
        </svg>
        <aside className="card auth-callout"><small>Ваш ритм дня</small><h2>Лучшее время для сложных задач — утро</h2></aside>
        <div className="card auth-legend"><span className="body">● Тело</span><span className="mood">■ Настроение</span><span className="mind">▲ Ум</span></div>
      </div>
    </main>
    <footer className="footer"><span>© 2026 Идеальный день</span><Link to="/method">О методике</Link></footer>
  </div>
}

export function Auth({ mode }: { mode: Mode }) {
  const navigate = useNavigate()
  const [notice, setNotice] = useState('')
  const [title, description, action] = copy[mode]
  const { register, handleSubmit, formState: { errors } } = useForm<AuthValues>({ resolver: zodResolver(schemas[mode]) })
  const hasSocial = mode === 'login' || mode === 'register'

  const submit = handleSubmit(async (values) => {
    setNotice('')
    if (mode !== 'login') {
      setNotice('Деморежим: этот сценарий подключим позже.')
      return
    }
    try {
      await login(values.email!, values.password!)
      navigate('/today', { replace: true })
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.status === 401) setNotice('Неверные email или пароль')
        else setNotice(err.message)
      } else {
        setNotice('Не удалось войти. Попробуйте позже.')
      }
    }
  })

  return <AuthLayout register={mode === 'login'}>
    <form className="form auth-form" onSubmit={submit} noValidate>
      <div><h1>{title}</h1><p className="muted">{description}</p></div>
      {mode !== 'new-password' && <Field title="Email" error={errors.email?.message}>
        <input type="email" placeholder="name@example.com" autoComplete="email" {...register('email')} />
      </Field>}
      {mode !== 'reset' && <Field title={mode === 'new-password' ? 'Новый пароль' : 'Пароль'} error={errors.password?.message}>
        <input type="password" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} {...register('password')} />
      </Field>}
      {mode === 'new-password' && <Field title="Повторите пароль" error={errors.confirm?.message}>
        <input type="password" autoComplete="new-password" {...register('confirm')} />
      </Field>}
      {mode === 'login' && <Link className="text-link" to="/reset-password">Забыли пароль?</Link>}
      <button className="button primary">{action}</button>
      {hasSocial && <div className="social">{['Google', 'ВКонтакте', 'Яндекс'].map((provider) =>
        <button type="button" key={provider} className="button" onClick={() => setNotice(`Вход через ${provider} пока не подключён.`)}>{provider}</button>,
      )}</div>}
      <p className="muted small">Деморежим. Используйте тестовые данные.</p>
      {notice && <p role="status">{notice} {mode === 'reset' && <Link className="text-link" to="/new-password">Открыть экран нового пароля</Link>}</p>}
    </form>
  </AuthLayout>
}

export function Onboarding() {
  const navigate = useNavigate()
  const { profile, saveProfile } = usePreferences()
  const { register, handleSubmit, formState: { errors } } = useForm<ProfileInput>({ resolver: zodResolver(profileSchema), defaultValues: profile })
  return <AuthLayout>
    <form className="form auth-form" noValidate onSubmit={handleSubmit((values) => { saveProfile(values); navigate('/today') })}>
      <div><h1>Расскажите о себе</h1><p className="muted">Данные для настройки вашего плана</p></div>
      <Field title="Дата рождения" error={errors.birthDate?.message}><input type="date" {...register('birthDate')} /></Field>
      <Field title="Хронотип"><select {...register('chronotype')}>{chronotypes.map((value) => <option key={value}>{value}</option>)}</select></Field>
      <button className="button primary">Рассчитать мой день</button>
      <p className="small muted">Будет показан пример расчёта.</p>
    </form>
  </AuthLayout>
}
