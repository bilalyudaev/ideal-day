import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'

const dayNames = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс']
const cycles = [
  { label: 'Тело', key: 'body', points: '30,179 95,160 160,118 225,84 290,76 355,95 420,144 485,187 550,205 615,184 680,145 745,100 810,86 875,107' },
  { label: 'Настроение', key: 'mood', points: '30,127 95,155 160,180 225,189 290,177 355,150 420,113 485,95 550,88 615,100 680,125 745,153 810,178 875,183' },
  { label: 'Ум', key: 'mind', points: '30,100 95,79 160,69 225,82 290,107 355,145 420,190 485,206 550,195 615,156 680,118 745,89 810,73 875,80' },
]

export function Forecast() {
  const [params, setParams] = useSearchParams()
  const month = params.get('view') === 'month'
  const [selectedDay, selectDay] = useState(29)
  return <main className="main">
    <div className="page-head">
      <h1>{month ? 'Октябрь 2026' : '26 октября — 1 ноября'}</h1>
      <div className="segments">
        <button className={month ? '' : 'active'} aria-pressed={!month} onClick={() => setParams({})}>Неделя</button>
        <button className={month ? 'active' : ''} aria-pressed={month} onClick={() => setParams({ view: 'month' })}>Месяц</button>
      </div>
    </div>
    {month ? <div className="dashboard">
      <section className="card stack"><h2>«Ум» в октябре</h2><div className="calendar">
        {dayNames.map((name) => <span className="muted" key={name}>{name}</span>)}
        {Array.from({ length: 3 }, (_, index) => <span key={`blank-${index}`} />)}
        {Array.from({ length: 31 }, (_, index) => {
          const day = index + 1
          return <button key={day} aria-pressed={day === selectedDay} className={day === 29 ? 'critical-day' : ''} onClick={() => selectDay(day)}>{day}</button>
        })}
      </div></section>
      <aside className="stack">
        <section className="card stack"><h2>{selectedDay} октября</h2><p>{selectedDay === 29 ? 'Критический день для «Ум»' : 'День выбран в демонстрационном календаре.'}</p></section>
        <section className="card stack"><h2>Ближайший критический день</h2><p>29 октября · Ум</p><Link className="button" to="/today?state=critical">План мягкого режима</Link></section>
      </aside>
    </div> : <section className="card stack">
      <div className="section-head"><h2>Три цикла на неделю</h2><div className="legend">{cycles.map(({ key, label }) => <span key={key} className={key}>{label}</span>)}</div></div>
      <svg className="forecast-chart" viewBox="0 0 906 260" role="img" aria-label="Демонстрационный недельный график трёх циклов">
        {[55, 100, 145, 190, 235].map((y) => <line key={y} x1="30" x2="875" y1={y} y2={y} stroke="var(--line)" />)}
        {cycles.map(({ key, points }) => <polyline key={key} className={key} points={points} fill="none" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" />)}
      </svg>
      <div className="week-labels">{dayNames.map((name, index) => <span key={name}>{name} {index === 6 ? 1 : index + 26}</span>)}</div>
    </section>}
  </main>
}
