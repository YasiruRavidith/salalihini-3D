import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { BUILDINGS, ORDER, UI, UNLOCK_AT } from './data'
import { Panel, Gate, Ending } from './Panel'
import { bell, thump } from './audio'

const Scene = lazy(() => import('./Scene'))

export default function App() {
  const [lang, setLang] = useState('si')
  const [stage, setStage] = useState('intro') // intro | tour | gate | ending
  const [active, setActive] = useState(null)
  const [panel, setPanel] = useState(false)
  const [lit, setLit] = useState([])
  const [toast, setToast] = useState('')
  const [sound, setSound] = useState(false)
  const [tour, setTour] = useState(false)
  const timer = useRef()

  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(''), 3200); return () => clearTimeout(t) }, [toast])
  useEffect(() => () => clearTimeout(timer.current), [])

  const close = useCallback(() => { clearTimeout(timer.current); setPanel(false); setActive(null) }, [])

  const pick = useCallback((id) => {
    if (stage !== 'tour') return
    if (id === 'secret' && lit.length < UNLOCK_AT) { setToast(UI.locked[lang]); return }
    clearTimeout(timer.current)
    setPanel(false); setActive(id)
    if (sound) thump(0.4)
    timer.current = setTimeout(() => {
      if (id === 'secret') { setStage('gate'); return }
      setPanel(true)
      setLit((l) => (l.includes(id) ? l : [...l, id]))
      if (sound) bell()
    }, 1500)
  }, [stage, lit.length, lang, sound])

  const next = () => {
    const nx = ORDER.find((id) => !lit.includes(id) && id !== active) || ORDER.find((id) => id !== active)
    pick(nx)
  }

  // Quick tour: open each unvisited building in turn
  useEffect(() => {
    if (!tour || stage !== 'tour') return
    if (panel) { const t = setTimeout(close, 6500); return () => clearTimeout(t) }
    if (active === null) {
      const nx = ORDER.find((id) => !lit.includes(id))
      if (!nx) { setTour(false); return }
      const t = setTimeout(() => pick(nx), 900)
      return () => clearTimeout(t)
    }
  }, [tour, panel, active, lit, stage, pick, close])

  const openSecret = () => { setLit((l) => [...l, 'secret']); setStage('ending') }
  const back = () => { setStage('tour'); close() }
  const b = BUILDINGS.find((x) => x.id === active)

  return (
    <div className="app" lang={lang === 'si' ? 'si' : 'en'}>
      <Suspense fallback={<div className="overlay"><p>…</p></div>}>
        <Scene far={stage === 'intro'} active={stage === 'gate' ? 'secret' : active} lit={lit} onPick={pick} />
      </Suspense>

      {stage === 'intro' && (
        <div className="overlay intro">
          <h1 className="title">{UI.title.si}</h1>
          <p>{UI.tag[lang]}</p>
          <div className="row">
            <button className="btn" onClick={() => setStage('tour')}>{UI.start[lang]}</button>
            <button className="btn ghost" onClick={() => setLang(lang === 'si' ? 'en' : 'si')}>{lang === 'si' ? 'English' : 'සිංහල'}</button>
          </div>
        </div>
      )}

      {stage === 'tour' && (
        <>
          <div className="hud left" aria-live="polite">
            <span>{UI.lamps[lang]}</span>
            {Array.from({ length: UNLOCK_AT }, (_, i) => <i key={i} className={i < lit.filter((x) => x !== 'secret').length ? 'on' : ''} />)}
            <b>{Math.min(lit.filter((x) => x !== 'secret').length, UNLOCK_AT)}/{UNLOCK_AT}</b>
          </div>
          <div className="hud right">
            <button onClick={() => setTour((t) => !t)} aria-pressed={tour}>{UI.tour[lang]}</button>
            <button onClick={() => setSound((s) => !s)} aria-pressed={sound}>{UI.sound[lang]}</button>
            <button onClick={() => setLang(lang === 'si' ? 'en' : 'si')}>{lang === 'si' ? 'EN' : 'සිං'}</button>
          </div>
          {!active && <div className="hint">{UI.hint[lang]}</div>}
          {panel && b && <Panel b={b} lang={lang} onClose={() => { setTour(false); close() }} onNext={next} />}
        </>
      )}

      {stage === 'gate' && <Gate lang={lang} sound={sound} onOpen={openSecret} />}
      {stage === 'ending' && <Ending lang={lang} onBack={back} />}
      {toast && <div className="toast" role="status">{toast}</div>}
    </div>
  )
}
