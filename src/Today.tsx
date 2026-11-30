import { useEffect } from 'react'
// Вот здесь был пропущен useUpdateSlot:
import { useSchedule, useGenerateSchedule, getTodayStr, useUpdateSlot } from './api/schedule'
import { cycleLabels, cycleColorVar } from './api/labels'
import { useState } from 'react'
import { TaskModal } from './components/TaskModal'

export function Today() {
  const today = getTodayStr()
  const updateSlot = useUpdateSlot()

  const { data: plan, isLoading, isError } = useSchedule(today)
  
  const generateMutation = useGenerateSchedule()
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false)

  // Пересчитываем план при открытии страницы
  useEffect(() => {
    if (!isLoading && !isError && !generateMutation.isPending) {
      generateMutation.mutate(today)
    }
  }, [today]) // eslint-disable-line react-hooks/exhaustive-deps

  if (isLoading || generateMutation.isPending) {
    return <main className="main"><p>Загрузка плана дня...</p></main>
  }

  if (isError || !plan) {
    return <main className="main"><p>Ошибка загрузки плана. Попробуйте обновить страницу.</p></main>
  }

  return (
    <main className="main">
      <div className="page-head">
        <div>
          <div className="sub">{plan.date}</div>
          <h1>{plan.status}</h1>
        </div>
        <button className="button primary" onClick={() => setIsTaskModalOpen(true)}>
          + Добавить задачу
        </button>
      </div>

      {/* Баннер критического дня */}
      {plan.is_critical && (
        <div className="card" style={{ 
          background: 'var(--crt)', borderColor: 'var(--cr)',
          display: 'flex', gap: '16px', alignItems: 'center', marginBottom: '20px' 
        }}>
          <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: 'var(--s)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <span style={{ color: 'var(--cr)', fontSize: '20px' }}>◆</span>
          </div>
          <div style={{ flex: 1 }}>
            <h2 style={{ color: 'var(--cr)', fontSize: '16px' }}>Критический день</h2>
            <div className="sm" style={{ marginTop: '4px' }}>Сегодня биоритмы пересекают ноль. Сложные задачи лучше перенести.</div>
          </div>
        </div>
      )}

      {/* Две колонки: слева план, справа энергия */}
      <div className="cols">
        
        {/* ЛЕВАЯ КОЛОНКА - План дня */}
        <div className="card" style={{ flex: 1 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
            <h2>План дня</h2>
          </div>
          
          <div className="stack">
            {plan.slots.map((slot) => (
              <div key={slot.id} style={{ 
                borderLeft: `4px solid ${slot.type === 'rest' ? 'var(--i2)' : cycleColorVar[slot.type as keyof typeof cycleColorVar]}`,
                padding: '12px 14px', 
                background: slot.status === 'done' ? 'var(--et)' : 'var(--bg)', 
                color: 'var(--ink)',
                border: '1px solid var(--ln)', borderLeftWidth: '4px', borderRadius: '12px',
                opacity: slot.status === 'done' ? 0.7 : 1
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                  <strong style={{ textDecoration: slot.status === 'done' ? 'line-through' : 'none', fontSize: '15px' }}>
                    {slot.title}
                  </strong>
                  
                  <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                    {editSlotId === slot.id ? (
                      <div style={{ display: 'flex', gap: '6px' }}>
                        <input type="time" step="1800" value={newTime} onChange={(e) => setNewTime(e.target.value)} className="in" style={{ width: '100px', height: '30px', padding: '0 8px' }} />
                        <button className="button primary" style={{ height: '30px', padding: '0 10px', fontSize: '12px' }} onClick={() => {
                          updateSlot.mutate({ id: slot.id, start_time: newTime }, {
                            onSuccess: () => setEditSlotId(null),
                            onError: (err: any) => alert(err.status === 409 ? 'Время занято!' : 'Ошибка')
                          })
                        }}>ОК</button>
                        <button className="button" style={{ height: '30px', padding: '0 10px', fontSize: '12px' }} onClick={() => setEditSlotId(null)}>Отмена</button>
                      </div>
                    ) : (
                      <>
                        <span style={{ fontWeight: 600, cursor: 'pointer', borderBottom: '1px dashed var(--i2)' }} onClick={() => { setEditSlotId(slot.id); setNewTime(slot.start_time) }}>
                          {slot.start_time} – {slot.end_time}
                        </span>
                        {slot.status === 'planned' && (
                          <button className="button" style={{ height: '28px', padding: '0 10px', fontSize: '12px' }} onClick={() => updateSlot.mutate({ id: slot.id, status: 'done' })}>
                            Выполнено
                          </button>
                        )}
                      </>
                    )}
                  </div>
                </div>
                {slot.reason && <div className="sm mt">{slot.reason}</div>}
                {slot.warning && <div style={{ color: 'var(--body-color, #ff4d4f)', fontSize: '13px', marginTop: '6px' }}>⚠ {slot.warning}</div>}
              </div>
            ))}
            {plan.slots.length === 0 && <p className="sub">На сегодня задач нет.</p>}
          </div>
        </div>

        {/* ПРАВАЯ КОЛОНКА - Энергия и Совет */}
        <div style={{ width: '340px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          <div className="card">
            <h2 style={{ marginBottom: '16px' }}>Энергия сейчас</h2>
            {Object.entries(plan.biorhythms).map(([key, val]) => (
              <div key={key} style={{ marginBottom: '16px' }}>
                <div className="pr" style={{ height: 'auto' }}>
                  <span className="n" style={{ width: '96px', fontWeight: 500 }}>{cycleLabels[key as keyof typeof cycleLabels]}</span>
                  <div className="br"><i style={{ width: `${(val + 100) / 2}%`, background: cycleColorVar[key as keyof typeof cycleColorVar] }}></i></div>
                  <b style={{ width: '42px', textAlign: 'right' }}>{val}%</b>
                </div>
              </div>
            ))}
          </div>

          <div className="card">
            <h2 style={{ marginBottom: '8px' }}>Совет на день</h2>
            <div className="mt">
              {plan.is_critical 
                ? 'Сегодня лучше без рискованных решений. Снизьте нагрузку и больше отдыхайте.'
                : 'Сложные задачи лучше сделать до обеда. После 16:00 оставьте время на рутину.'}
            </div>
          </div>

          {plan.unplaced.length > 0 && (
            <div className="card">
              <h2 style={{ marginBottom: '8px' }}>Не поместилось</h2>
              <ul style={{ paddingLeft: '20px', marginTop: '8px' }}>
                {plan.unplaced.map((t) => <li key={t.id} className="sm" style={{ marginBottom: '6px' }}>{t.title}</li>)}
              </ul>
            </div>
          )}
        </div>
      </div>

      <TaskModal isOpen={isTaskModalOpen} onClose={() => setIsTaskModalOpen(false)} />
    </main>
  )
}
