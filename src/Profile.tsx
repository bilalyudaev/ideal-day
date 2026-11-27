import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { chronotypes, profileSchema, usePreferences, type ProfileInput } from './model'
import { Field } from './ui'

const identitySchema = z.object({
  firstName: z.string().trim().min(1, 'Укажите имя'),
  lastName: z.string().trim(),
  email: z.string().email('Укажите корректный email'),
})
type Identity = z.infer<typeof identitySchema>

export function Profile() {
  const preferences = usePreferences()
  const [notice, setNotice] = useState('')
  const basic = useForm<Identity>({ resolver: zodResolver(identitySchema), defaultValues: preferences.identity })
  const rhythm = useForm<ProfileInput>({ resolver: zodResolver(profileSchema), defaultValues: preferences.profile })
  return <main className="main">
    <h1>Настройки</h1>
    {notice && <p role="status">{notice}</p>}
    <div className="settings-grid">
      <form className="card form" noValidate onSubmit={basic.handleSubmit((values) => {
        preferences.saveIdentity(values)
        setNotice('Профиль сохранён в этом браузере.')
      })}>
        <h2>Профиль</h2>
        <div className="avatar">{preferences.identity.firstName[0]}</div>
        <div className="form-columns">
          <Field title="Имя" error={basic.formState.errors.firstName?.message}><input {...basic.register('firstName')} /></Field>
          <Field title="Фамилия"><input {...basic.register('lastName')} /></Field>
        </div>
        <Field title="Email" error={basic.formState.errors.email?.message}><input type="email" {...basic.register('email')} /></Field>
        <div className="actions"><button type="button" className="button" onClick={() => basic.reset(preferences.identity)}>Отмена</button><button className="button primary">Сохранить изменения</button></div>
      </form>
      <form className="card form" noValidate onSubmit={rhythm.handleSubmit((values) => {
        preferences.saveProfile(values)
        setNotice('Данные сохранены. На экранах расчёта пока показан пример.')
      })}>
        <h2>Данные для расчёта</h2>
        <Field title="Дата рождения" error={rhythm.formState.errors.birthDate?.message}><input type="date" {...rhythm.register('birthDate')} /></Field>
        <Field title="Хронотип"><select {...rhythm.register('chronotype')}>{chronotypes.map((value) => <option key={value}>{value}</option>)}</select></Field>
        <button className="button primary">Сохранить данные</button>
      </form>
      <section className="card stack"><h2>Оформление</h2><div className="section-head"><p>Тёмная тема</p><button type="button" className="switch" role="switch" aria-label="Тёмная тема" aria-checked={preferences.theme === 'dark'} onClick={preferences.toggleTheme} /></div></section>
      <section className="card stack"><h2>Аккаунт</h2><p className="muted">Демонстрационный профиль</p><Link className="button" to="/login">К экрану входа</Link></section>
    </div>
  </main>
}
