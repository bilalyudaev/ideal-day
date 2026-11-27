import { useSearchParams } from 'react-router-dom'
import { useTasks } from './model'
import { AddTask } from './Tasks'
import { Modal } from './ui'

const energy = [
  { key: 'body', symbol: '●', label: 'Тело', value: 62, trend: 'растёт', bars: [2, 5, 11, 20, 29, 35, 37, 35, 29] },
  { key: 'mood', symbol: '■', label: 'Настроение', value: 35, trend: 'снижается', bars: [16, 18, 20, 20, 18, 16, 13, 10, 8] },
  { key: 'mind', symbol: '▲', label: 'Ум', value: 88, trend: 'растёт', bars: [35, 41, 41, 35, 25, 14, 5, 2, 5] },
]

export function Today() {
  const [params, setParams] = useSearchParams()
  const critical = params.get('state') === 'critical'
  const explanation = params.get('dialog') === 'why'
  const softened = params.get('mode') === 'soft'
  const query = useTasks()
  const tasks = query.data ?? []
  const planned = tasks.filter((task) => task.start)
  const unplanned = tasks.filter((task) => !task.start)
  const analysis = planned.find((task) => task.id === 'analysis')

  function update(key: string, value?: string) {
    setParams((previous) => {
      const next = new URLSearchParams(previous)
      if (value) next.set(key, value)
      else next.delete(key)
      return next
    })
  }

  return <main className="main">
    <div className="page-head">
      <div><p className="muted">Понедельник, 26 октября</p><h1>{critical ? 'Сегодня без перегрузки' : 'Лучшее время для сложных задач — с 10 до 12'}</h1></div>
      <AddTask />
    </div>
    {critical && <section className="banner">
      <div><h2>Критический день для «Ум»</h2><p>{softened ? 'Мягкий режим выбран для этого просмотра.' : 'Снизьте нагрузку и оставьте время на перерывы.'}</p></div>
      <div className="actions">
        <button className="button primary" disabled={softened} onClick={() => update('mode', 'soft')}>Принять мягкий режим</button>
        <button className="button" onClick={() => {
          const next = new URLSearchParams(params)
          next.delete('state')
          next.delete('mode')
          setParams(next)
        }}>Оставить как есть</button>
      </div>
    </section>}
    <div className="dashboard">
      <section className="card plan">
        <div className="section-head plan-head">
          <div><h2>План дня</h2><p className="small muted">Выполнено {planned.filter((task) => task.done).length} из {planned.length}</p></div>
          <div className="legend">{energy.map(({ key, symbol, label }) => <span key={key}><b className={key}>{symbol}</b> {label}</span>)}</div>
        </div>
        {query.isPending && <p role="status">Загрузка плана…</p>}
        {query.isError && <p role="alert">Не удалось загрузить план. <button className="text-link" onClick={() => query.refetch()}>Повторить</button></p>}
        {query.isSuccess && <div className="timeline">
          {Array.from({ length: 10 }, (_, index) => <div className="hour" key={index} style={{ top: index * 52 }}>
            <time>{index + 9}:00</time>
            {index < 9 && <span className="hour-energy" aria-hidden="true">{energy.map(({ key, bars }) => <i key={key} className={key} style={{ width: bars[index] }} />)}</span>}
          </div>)}
          {planned.map((task) => {
            const [hour, minute] = (task.start ?? '09:00').split(':').map(Number)
            return <article key={task.id} className={`timeline-task ${task.category}`} style={{
              top: (hour - 9 + minute / 60) * 52 + 2,
              height: task.duration / 60 * 52 - 4,
            }}>
              <div><strong>{task.title}</strong><span className="muted small task-duration">{task.duration} мин</span></div>
              {task.id === 'analysis' && <button className="chip" onClick={() => update('dialog', 'why')}>Почему здесь?</button>}
            </article>
          })}
          <div className="now-marker"><time>9:40</time></div>
        </div>}
        {unplanned.length > 0 && <div className="stack unplanned"><h2>Без назначенного времени</h2>{unplanned.map((task) => <p key={task.id}>{task.title} <span className="muted">· {task.duration} мин</span></p>)}</div>}
      </section>
      <aside className="stack">
        <section className="card stack">
          <h2>Энергия сейчас</h2>
          {energy.map(({ key, symbol, label, value, trend }) => {
            const level = critical && key === 'mind' ? 12 : value
            return <div key={key}>
              <div className="energy-row"><b className={key}>{symbol}</b><span>{label}</span><div className="meter" role="meter" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={level}><i className={key} style={{ width: `${level}%` }} /></div><strong>{level}%</strong></div>
              <p className="muted small trend">{critical && key === 'mind' ? 'на спаде' : trend}</p>
            </div>
          })}
        </section>
        <section className="card"><h2>Совет на день</h2><p className="muted">{critical ? 'Оставьте больше времени на рутину и отдых.' : 'Сложные задачи лучше сделать до обеда. После 16:00 оставьте время на письма и рутину.'}</p></section>
      </aside>
    </div>
    {explanation && <Modal title="Почему задача здесь?" close={() => update('dialog')}>
      <div className="stack"><h3>{analysis?.title ?? 'Аналитическая задача'}</h3><p>В примере задача на концентрацию стоит в 10:00, в период высокого значения цикла «Ум».</p>
        <div className="actions"><button className="button primary" onClick={() => update('dialog')}>Оставить в 10:00</button></div>
        <p className="small muted">Перенос времени появится после согласования правил планирования.</p>
      </div>
    </Modal>}
  </main>
}
