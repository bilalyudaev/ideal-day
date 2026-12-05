
import { useState } from 'react'
import { useForecast } from './api/biorhythms'
import { getTodayStr } from './api/schedule'
import { cycleColorVar, cycleLabels } from './api/labels'

export function Forecast() {
  const today = getTodayStr()
  const [days, setDays] = useState(7)

  const { data: forecast, isLoading, isError } = useForecast(today, days)

  if (isLoading) return <main className="main"><p>Загрузка прогноза...</p></main>
  if (isError || !forecast) return <main className="main"><p>Ошибка загрузки прогноза.</p></main>

  const chartWidth = 900
  const chartHeight = 240
  const paddingX = 40
  const paddingY = 20
  
  // Функция для преобразования значения -100..100 в координату Y
  const getY = (val: number) => {
    // 100 => 20 (верх), -100 => 220 (низ)
    return paddingY + ((100 - val) / 200) * (chartHeight - paddingY * 2)
  }

  // Функция для преобразования индекса дня в координату X
  const getX = (index: number) => {
    if (forecast.length <= 1) return paddingX
    const step = (chartWidth - paddingX * 2) / (forecast.length - 1)
    return paddingX + index * step
  }

  // Генерируем строки координат для полилиний
  const generatePoints = (cycle: 'physical' | 'emotional' | 'intellectual') => {
    return forecast.map((p, i) => `${getX(i)},${getY(p.values[cycle])}`).join(' ')
  }

  // Ближайший критический день
  const nextCritical = forecast.find(p => p.is_critical)

  return (
    <main className="main">
      <div className="page-head">
        <div>
          <h1>Прогноз биоритмов</h1>
          <div className="sub">Ближайшие {days} дней</div>
        </div>
        <div className="segments">
          <button className={days === 1 ? 'active' : ''} onClick={() => setDays(1)}>День</button>
          <button className={days === 7 ? 'active' : ''} onClick={() => setDays(7)}>Неделя</button>
          <button className={days === 30 ? 'active' : ''} onClick={() => setDays(30)}>Месяц</button>
        </div>
      </div>

      {nextCritical ? (
        <div className="card" style={{ marginBottom: '20px', background: 'var(--crt)', borderColor: 'var(--cr)' }}>
          <h2 style={{ color: 'var(--cr)' }}>Ближайший критический день: {nextCritical.date}</h2>
          <div className="sm mt">В этот день пересекают ноль циклы: {nextCritical.critical_cycles.map(c=>cycleLabels[c]).join(', ')}</div>
        </div>
      ) : (
        <div className="card" style={{ marginBottom: '20px' }}>
          <h2>Критических дней в этом периоде нет</h2>
          <div className="sm mt">Отличное время для сложных задач!</div>
        </div>
      )}

      {/* График */}
      <div className="card" style={{ marginBottom: '20px', overflowX: 'auto' }}>
        <div className="section-head" style={{ marginBottom: '16px' }}>
          <h2>Три цикла</h2>
          <div style={{ display: 'flex', gap: '16px' }}>
            <span style={{ color: cycleColorVar.physical }}>● Тело</span>
            <span style={{ color: cycleColorVar.emotional }}>■ Настроение</span>
            <span style={{ color: cycleColorVar.intellectual }}>▲ Ум</span>
          </div>
        </div>

        <svg width={chartWidth} height={chartHeight} style={{ display: 'block', minWidth: '100%' }}>
          {/* Сетка */}
          <line x1={paddingX} y1={getY(100)} x2={chartWidth - paddingX} y2={getY(100)} stroke="var(--ln)" strokeDasharray="4 4" />
          <line x1={paddingX} y1={getY(0)} x2={chartWidth - paddingX} y2={getY(0)} stroke="var(--ln)" />
          <line x1={paddingX} y1={getY(-100)} x2={chartWidth - paddingX} y2={getY(-100)} stroke="var(--ln)" strokeDasharray="4 4" />
          
          <text x="0" y={getY(100) + 4} fontSize="12" fill="var(--i2)">+100</text>
          <text x="0" y={getY(0) + 4} fontSize="12" fill="var(--i2)">0</text>
          <text x="0" y={getY(-100) + 4} fontSize="12" fill="var(--i2)">-100</text>

          {/* Линии графиков */}
          <polyline points={generatePoints('physical')} fill="none" stroke={cycleColorVar.physical} strokeWidth="3" strokeLinejoin="round" />
          <polyline points={generatePoints('emotional')} fill="none" stroke={cycleColorVar.emotional} strokeWidth="3" strokeLinejoin="round" strokeDasharray="8 4" />
          <polyline points={generatePoints('intellectual')} fill="none" stroke={cycleColorVar.intellectual} strokeWidth="3" strokeLinejoin="round" />
        </svg>
      </div>

      {/* Карточки по дням */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: '12px' }}>
        {forecast.map((point) => (
          <div key={point.date} className="card" style={{ padding: '16px', borderColor: point.is_critical ? 'var(--cr)' : 'var(--ln)' }}>
            <div className="sm mt">{point.date}</div>
            <div style={{ marginTop: '10px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: cycleColorVar.physical }}>
                <span>Тело</span> <b>{point.values.physical}%</b>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: cycleColorVar.emotional }}>
                <span>Настр.</span> <b>{point.values.emotional}%</b>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: cycleColorVar.intellectual }}>
                <span>Ум</span> <b>{point.values.intellectual}%</b>
              </div>
            </div>
            {point.is_critical && <div className="sm" style={{ color: 'var(--cr)', marginTop: '10px', fontWeight: 600 }}>◆ Критический</div>}
          </div>
        ))}
      </div>
    </main>
  )
}
