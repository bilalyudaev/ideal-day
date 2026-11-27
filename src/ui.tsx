import { useEffect, useRef, type ReactNode } from 'react'
import { Link } from 'react-router-dom'

export function Brand() {
  return <Link className="brand" to="/today">
    <svg viewBox="0 0 28 28" width="28" height="28" aria-hidden="true">
      <rect width="28" height="28" rx="8" fill="var(--ink)" />
      <path d="M5 15c3-8 5-8 8 0s5 8 10 0" fill="none" stroke="var(--surface)" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
    Идеальный день
  </Link>
}

const paths = {
  today: 'M12 2v3m0 14v3M2 12h3m14 0h3M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z',
  forecast: 'M3 12c3-8 6-8 9 0s6 8 9 0',
  tasks: 'M9 6h11M9 12h11M9 18h11M4 6l1 1 2-2m-3 7 1 1 2-2m-3 7 1 1 2-2',
  profile: 'M4 21c1-5 4-7 8-7s7 2 8 7M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z',
  moon: 'M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5Z',
  bell: 'M6 16v-5a6 6 0 0 1 12 0v5l1.5 2h-15zM10 21h4',
}

export function Icon({ name }: { name: keyof typeof paths }) {
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[name]} /></svg>
}

export function Field({ title, error, children }: { title: string; error?: string; children: ReactNode }) {
  return <label className="field">
    <span>{title}</span>
    {children}
    {error && <small className="error">{error}</small>}
  </label>
}

export function Modal({ title, close, children }: { title: string; close: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current
    dialog?.showModal()
    return () => dialog?.close()
  }, [])
  return <dialog ref={ref} aria-labelledby="dialog-title" onCancel={(event) => { event.preventDefault(); close() }}
    onClick={(event) => { if (event.target === event.currentTarget) close() }}>
    <div className="dialog-content">
      <div className="section-head"><h2 id="dialog-title">{title}</h2><button className="icon-button" onClick={close} aria-label="Закрыть">×</button></div>
      {children}
    </div>
  </dialog>
}
