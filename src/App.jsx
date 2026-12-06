import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { BUILDINGS, FEATHER_COUNT, ORDER, UI, UNLOCK_AT } from './data'
import { Panel, Gate, Ending } from './Panel'
import { bell, featherChime, revealChord, thump } from './audio'
import { SiText } from './tharu'

const Scene = lazy(() => import('./Scene'))

export default function App() {
  const [lang, setLang] = useState('si')
  const [stage, setStage] = useState('intro') // intro | tour | gate | ending
  const [active, setActive] = useState(null)
  const [panel, setPanel] = useState(false)
  const [lit, setLit] = useState([])
  const [feathers, setFeathers] = useState([])
  const [toast, setToast] = useState('')
  const [sound, setSound] = useState(false)
  const [tour, setTour] = useState(false)
  const timer = useRef()
  const lastBell = useRef(0)

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(''), 3200)
    return () => clearTimeout(t)
  }, [toast])

  useEffect(() => () => clearTimeout(timer.current), [])

  const close = useCallback(() => {
    clearTimeout(timer.current)
    setPanel(false)
    setActive(null)
  }, [])

  const pick = useCallback((id) => {
    if (stage !== 'tour') return
    if (id === 'secret' && lit.length < UNLOCK_AT) {
      setToast(UI.locked[lang])
      return
    }
    clearTimeout(timer.current)
    setPanel(false)
    setActive(id)
    if (sound) thump(0.42)
    timer.current = setTimeout(() => {
      if (id === 'secret') {
        setStage('gate')
        return
      }
      setPanel(true)
      setLit((l) => (l.includes(id) ? l : [...l, id]))
      if (sound) bell()
    }, 1500)
  }, [stage, lit.length, lang, sound])

  const collectFeather = useCallback((id) => {
    setFeathers((prev) => {
      if (prev.includes(id)) return prev
      const next = [...prev, id]
      if (sound) featherChime()
      setToast(next.length >= FEATHER_COUNT ? UI.featherBonus[lang] : UI.featherFound[lang])
      return next
    })
  }, [lang, sound])

  const hoverBell = useCallback(() => {
    if (!sound) return
    const now = Date.now()
    if (now - lastBell.current > 1800) {
      lastBell.current = now
      bell()
    }
  }, [sound])

  const next = () => {
    const nx = ORDER.find((id) => !lit.includes(id) && id !== active) || ORDER.find((id) => id !== active)
    pick(nx)
  }

  // Quick tour: open each unvisited building in turn
  useEffect(() => {
    if (!tour || stage !== 'tour') return
    if (panel) {
      const t = setTimeout(close, 6500)
      return () => clearTimeout(t)
    }
    if (active === null) {
      const nx = ORDER.find((id) => !lit.includes(id))
      if (!nx) {
        setTour(false)
        return
      }
      const t = setTimeout(() => pick(nx), 900)
      return () => clearTimeout(t)
    }
  }, [tour, panel, active, lit, stage, pick, close])

  const openSecret = () => {
    setLit((l) => (l.includes('secret') ? l : [...l, 'secret']))
    if (sound) revealChord()
    setStage('ending')
  }

  const back = () => {
    setStage('tour')
    close()
  }

  const b = BUILDINGS.find((x) => x.id === active)
  const lampsLit = lit.filter((x) => x !== 'secret').length
  const unlocked = lampsLit >= UNLOCK_AT

  return (
    <div className="app" lang={lang === 'si' ? 'si' : 'en'}>
      <Suspense fallback={<div className="overlay"><p>…</p></div>}>
        <Scene
          far={stage === 'intro'}
          active={stage === 'gate' ? 'secret' : active}
          ending={stage === 'ending'}
          lit={lit}
          feathers={feathers}
          onPick={pick}
          onFeather={collectFeather}
          onBell={hoverBell}
        />
      </Suspense>

      {stage === 'intro' && (
        <div className="overlay intro">
          <p className="eyebrow"><SiText text={UI.tag[lang]} /></p>
          <h1 className="title"><SiText text={UI.title.si} /></h1>
          <p className="intro-sub"><SiText text={UI.inviteLine[lang]} /></p>
          <div className="row">
            <button className="btn" onClick={() => setStage('tour')}><SiText text={UI.start[lang]} /></button>
            <button className="btn ghost" onClick={() => setLang(lang === 'si' ? 'en' : 'si')}>
              {lang === 'si' ? 'English' : <SiText text="සිංහල" />}
            </button>
          </div>
        </div>
      )}

      {stage === 'tour' && (
        <>
          <div className="hud left" aria-live="polite">
            <div className="hud-pill">
              <span><SiText text={UI.lamps[lang]} /></span>
              {Array.from({ length: UNLOCK_AT }, (_, i) => (
                <i key={i} className={i < lampsLit ? 'on' : ''} />
              ))}
              <b>{Math.min(lampsLit, UNLOCK_AT)}/{UNLOCK_AT}</b>
            </div>
            <div className="hud-pill feather-pill" title={UI.feathers[lang]}>
              <span>🪶 {feathers.length}/{FEATHER_COUNT}</span>
            </div>
          </div>

          <div className="hud right">
            <button onClick={() => setTour((t) => !t)} aria-pressed={tour}>
              <SiText text={tour ? UI.tourStop[lang] : UI.tour[lang]} />
            </button>
            <button onClick={() => setSound((s) => !s)} aria-pressed={sound}><SiText text={UI.sound[lang]} /></button>
            <button onClick={() => setLang(lang === 'si' ? 'en' : 'si')}>
              {lang === 'si' ? 'EN' : <SiText text="සිං" />}
            </button>
          </div>

          {!active && (
            <div className={'hint' + (unlocked && !lit.includes('secret') ? ' ready' : '')}>
              <SiText text={unlocked && !lit.includes('secret') ? UI.secretReady[lang] : UI.hint[lang]} />
            </div>
          )}

          {panel && b && (
            <Panel
              b={b}
              lang={lang}
              onClose={() => {
                setTour(false)
                close()
              }}
              onNext={next}
            />
          )}
        </>
      )}

      {stage === 'gate' && <Gate lang={lang} sound={sound} onOpen={openSecret} />}
      {stage === 'ending' && <Ending lang={lang} feathers={feathers} onBack={back} onToast={setToast} />}
      {toast && <div className="toast" role="status"><SiText text={toast} /></div>}
    </div>
  )
}
