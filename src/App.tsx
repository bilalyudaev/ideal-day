import { useQueryClient } from '@tanstack/react-query'
import { chronotypeLabels } from './api/labels'
import { useEffect } from 'react'
import { Link, NavLink, Navigate, Outlet, Route, Routes } from 'react-router-dom'
import { Auth, Onboarding } from './Auth'
import { Forecast } from './Forecast'
import { usePreferences } from './model'
import { Profile } from './Profile'
import { RequireAuth } from './RequireAuth'
import { getMe, logout } from './api/auth'
import { useAuthStore } from './store/auth'
import { Today } from './Today'
import { TaskList } from './Tasks'
import { Brand, Icon } from './ui'

const navigation = [
  { path: 'today', label: 'Сегодня' },
  { path: 'forecast', label: 'Прогноз' },
  { path: 'tasks', label: 'Задачи' },
  { path: 'profile', label: 'Профиль' },
] as const

function Shell() {
  const { theme, toggleTheme } = usePreferences()
  const user = useAuthStore(s => s.user)!
  return <div className="app">
    <header className="header"><Brand />
      <nav aria-label="Основная навигация">{navigation.map(({ path, label }) => <NavLink key={path} to={`/${path}`}><Icon name={path} />{label}</NavLink>)}</nav>
      <div className="header-end header-actions">
        <span className="chip chronotype">{chronotypeLabels[user.chronotype]}</span>
        
        {/* Колокольчик */}
        <button className="icon-button" aria-label="Уведомления" disabled title="Сервер уведомлений не реализован" style={{ position: 'relative' }}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M6 16v-5a6 6 0 0 1 12 0v5l1.5 2h-15zM10 21h4"/>
          </svg>
          <span style={{ position: 'absolute', right: '8px', top: '8px', width: '8px', height: '8px', borderRadius: '50%', background: 'var(--cr)', border: '2px solid var(--s)' }}></span>
        </button>

        <button className="icon-button" aria-label="Тёмная тема" aria-pressed={theme === 'dark'} onClick={toggleTheme}><Icon name="moon" /></button>
        <Link className="account" to="/profile"><span className="avatar">{user.name[0]}</span><strong>{user.name}</strong></Link>
        <button className="button" onClick={() => logout()}>Выйти</button>
      </div>
    </header>
    <Outlet />
    <footer className="footer">
      <span>© 2026 Идеальный день</span><Link to="/method">О методике</Link>

      <span className="footer-note">Расчёты по теории биоритмов — подсказка для планирования</span>
    </footer>
  </div>
}

function Method() {
  return <main className="main"><h1>О методике</h1>
    <div className="method-grid">
      <section className="card stack"><h2 className="body">● Тело</h2><p>Показатель для планирования физической нагрузки.</p></section>
      <section className="card stack"><h2 className="mood">■ Настроение</h2><p>Показатель для распределения задач, связанных с общением.</p></section>
      <section className="card stack"><h2 className="mind">▲ Ум</h2><p>Показатель для задач, требующих внимания и концентрации.</p></section>
    </div>
    <section className="card stack"><h2>Как мы используем циклы</h2><p>План и прогноз показывают, как могут выглядеть подсказки по распределению задач.</p><h2>Важно знать</h2><p>Теория биоритмов не имеет надёжного научного подтверждения. Подсказки не являются медицинскими рекомендациями.</p></section>
  </main>
}

export function App() {
  const theme = usePreferences((state) => state.theme)
  const qc = useQueryClient()
  useEffect(() => useAuthStore.subscribe((next, prev) => { if (next.token !== prev.token) { void qc.cancelQueries(); qc.clear() } }), [qc])

  useEffect(() => {
    const { token, user, setAuth, clear } = useAuthStore.getState()
    if (token && !user) {
      getMe()
        .then((u) => setAuth(token, u))
        .catch(() => clear())
    }
  }, [])

  useEffect(() => { document.documentElement.dataset.theme = theme }, [theme])

  return <Routes>
    <Route path="/login" element={<Auth key="login" mode="login" />} />
    <Route path="/register" element={<Auth key="register" mode="register" />} />
    <Route path="/reset-password" element={<Auth key="reset" mode="reset" />} />
    <Route path="/new-password" element={<Auth key="new-password" mode="new-password" />} />
    <Route path="/method" element={<><header className="header"><Brand /><Link to="/login">Войти</Link></header><Method /></>} />
    <Route path="/onboarding" element={<Onboarding />} />
    <Route element={<RequireAuth />}>
      <Route element={<Shell />}>
        <Route index element={<Navigate to="/today" replace />} />
        <Route path="/today" element={<Today />} />
        <Route path="/forecast" element={<Forecast />} />
        <Route path="/tasks" element={<TaskList />} />
        <Route path="/profile" element={<Profile />} />

        <Route path="*" element={<main className="main"><h1>Страница не найдена</h1><Link className="text-link" to="/today">Открыть план дня</Link></main>} />
      </Route>
    </Route>
  </Routes>
}
