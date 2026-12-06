import { useEffect, useRef, useState } from 'react'
import { UI } from './data'
import { thump } from './audio'

function Gallery({ count, lang }) {
  const [zoom, setZoom] = useState(null)
  const items = Array.from({ length: count }, (_, i) => i + 1)
  return (
    <>
      <div className="gallery">
        {items.map((i) => (
          <button key={i} className="frame" onClick={() => setZoom(i)} aria-label={`${UI.photo[lang]} ${i}`}>
            <span>{i}</span>
            <img src={`/gallery/${i}.jpg`} alt="" loading="lazy" onError={(e) => { e.currentTarget.style.display = 'none' }} />
          </button>
        ))}
      </div>
      {zoom && (
        <div className="zoom" onClick={() => setZoom(null)} role="dialog">
          <div className="frame big"><span>{zoom}</span><img src={`/gallery/${zoom}.jpg`} alt="" onError={(e) => { e.currentTarget.style.display = 'none' }} /></div>
        </div>
      )}
    </>
  )
}

export function Panel({ b, lang, onClose, onNext }) {
  return (
    <aside className="ola" role="dialog" aria-label={b[lang]}>
      <div className="ola-leaf">
        <button className="x" onClick={onClose} aria-label={UI.close[lang]}>×</button>
        <h2>{b[lang]}</h2>
        {b.blocks.map((bl, i) => {
          const style = { animationDelay: `${i * 0.18}s` }
          if (bl.t === 'h') return <h3 key={i} className="line" style={style}>{bl[lang]}</h3>
          if (bl.t === 'p') return <p key={i} className="line" style={style}>{bl[lang]}</p>
          if (bl.t === 'person') return (
            <div key={i} className="line person" style={style}>
              <strong>{bl.name[lang]}</strong><em>{bl.role[lang]}</em><p>{bl.text[lang]}</p>
            </div>
          )
          if (bl.t === 'links') return (
            <div key={i} className="line links" style={style}>
              {bl.items.map((l) => <a key={l.label} href={l.url} target="_blank" rel="noreferrer">{l.label}</a>)}
            </div>
          )
          if (bl.t === 'gallery') return <Gallery key={i} count={bl.count} lang={lang} />
          return null
        })}
        <button className="btn small" onClick={onNext}>{UI.next[lang]}</button>
      </div>
    </aside>
  )
}

export function Gate({ lang, sound, onOpen }) {
  const [taps, setTaps] = useState(0)
  const [hit, setHit] = useState(false)
  const t = useRef()
  useEffect(() => () => clearTimeout(t.current), [])
  const tap = () => {
    if (sound) thump(0.7)
    setHit(true); clearTimeout(t.current); t.current = setTimeout(() => setHit(false), 150)
    const next = taps + 1
    setTaps(next)
    if (next >= 4) setTimeout(onOpen, 350)
  }
  return (
    <div className="overlay gate">
      <h2>{UI.drum[lang]}</h2>
      <p>{UI.drumHint[lang]}</p>
      <button className={'drum' + (hit ? ' hit' : '')} onClick={tap} aria-label={UI.drum[lang]} />
      <div className="dots">{[0, 1, 2, 3].map((i) => <i key={i} className={i < taps ? 'on' : ''} />)}</div>
      <button className="btn ghost" onClick={onOpen}>{UI.justOpen[lang]}</button>
    </div>
  )
}

function drawCard(c, name, dv, lang) {
  const ctx = c.getContext('2d'), W = c.width, H = c.height
  ctx.fillStyle = '#d8c28a'; ctx.fillRect(0, 0, W, H)
  ctx.strokeStyle = 'rgba(90,53,25,.12)'; ctx.lineWidth = 2
  for (let y = 40; y < H; y += 26) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke() }
  ctx.strokeStyle = '#5a3519'; ctx.lineWidth = 14; ctx.strokeRect(24, 24, W - 48, H - 48)
  ctx.strokeStyle = '#a8761c'; ctx.lineWidth = 3; ctx.strokeRect(52, 52, W - 104, H - 104)
  ctx.textAlign = 'center'; ctx.fillStyle = '#3a2012'
  const ff = "'Tharu','Noto Serif Sinhala',serif"
  ctx.font = `800 150px ${ff}`; ctx.fillText(UI.title.si, W / 2, 300)
  ctx.font = `600 54px ${ff}`; ctx.fillText(UI.invite[lang], W / 2, 420)
  ctx.fillStyle = '#a8761c'; ctx.fillRect(W / 2 - 140, 470, 280, 4)
  ctx.fillStyle = '#3a2012'; ctx.font = `400 40px ${ff}`
  ctx.fillText(UI.inviteLine[lang], W / 2, 580)
  ctx.font = `800 84px ${ff}`; ctx.fillText(name || '………………', W / 2, 760)
  ctx.font = `400 38px ${ff}`; ctx.fillText(UI.tag[lang], W / 2, 1000)
  ctx.fillText(dv, W / 2, 1080)
}

export function Ending({ lang, onBack }) {
  const [name, setName] = useState('')
  const [dv, setDv] = useState(UI.dateVenueDefault[lang])
  const cv = useRef()
  useEffect(() => {
    let off = false
    document.fonts.ready.then(() => { if (!off && cv.current) drawCard(cv.current, name, dv, lang) })
    return () => { off = true }
  }, [name, dv, lang])
  const save = () => {
    cv.current.toBlob((blob) => {
      const a = document.createElement('a')
      a.href = URL.createObjectURL(blob); a.download = 'salalihini-invitation.png'; a.click()
      setTimeout(() => URL.revokeObjectURL(a.href), 1000)
    })
  }
  return (
    <div className="overlay ending">
      <div className="reveal">
        <svg viewBox="0 0 120 320" className="sword" aria-hidden="true">
          <defs><linearGradient id="g" x1="0" x2="1"><stop offset="0" stopColor="#8a6a1c" /><stop offset=".5" stopColor="#f0cf75" /><stop offset="1" stopColor="#8a6a1c" /></linearGradient></defs>
          <polygon points="60,6 72,190 48,190" fill="url(#g)" />
          <rect x="20" y="190" width="80" height="12" rx="5" fill="url(#g)" />
          <rect x="52" y="202" width="16" height="70" rx="6" fill="#5a3519" />
          <circle cx="60" cy="290" r="22" fill="url(#g)" />
          <circle cx="44" cy="274" r="8" fill="url(#g)" /><circle cx="76" cy="274" r="8" fill="url(#g)" />
        </svg>
      </div>
      <div className="card-wrap">
        <h2>{UI.invite[lang]}</h2>
        <canvas ref={cv} width="900" height="1260" aria-label={UI.invite[lang]} />
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder={UI.yourName[lang]} maxLength={40} aria-label={UI.yourName[lang]} />
        <input value={dv} onChange={(e) => setDv(e.target.value)} aria-label={UI.dateVenue[lang]} maxLength={80} />
        <div className="row">
          <button className="btn" onClick={save}>{UI.download[lang]}</button>
          <button className="btn ghost" onClick={onBack}>{UI.again[lang]}</button>
        </div>
      </div>
    </div>
  )
}
