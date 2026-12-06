import { useEffect, useRef, useState } from 'react'
import { FEATHER_COUNT, UI } from './data'
import { rimTap, thump } from './audio'
import { drawMixedText, SiText } from './tharu'

// Kandyan temple-style living murals for the About / History chamber
function LivingMurals({ lang }) {
  const [step, setStep] = useState(0)
  const scenes = [
    {
      si: 'දූත සැළලිහිණියා',
      en: 'The Messenger Mynah',
      svg: (
        <svg viewBox="0 0 260 110" className="mural-svg" aria-hidden="true">
          <rect width="260" height="110" fill="#dcc289" />
          <path d="M0 92 Q65 76 130 88 T260 84 L260 110 L0 110 Z" fill="#8b331c" opacity="0.28" />
          <circle cx="212" cy="30" r="15" fill="#c98e27" opacity="0.55" />
          {/* Temple spires */}
          <path d="M22 92 L22 58 L40 42 L58 58 L58 92 Z" fill="#5a3519" opacity="0.72" />
          <path d="M32 42 L40 24 L48 42 Z" fill="#8b2f1b" />
          {/* Stylized Mynah in flight */}
          <g className="mural-bird">
            <ellipse cx="135" cy="48" rx="22" ry="10" fill="#4f3119" />
            <circle cx="157" cy="43" r="8" fill="#1d140e" />
            <polygon points="164,42 176,45 164,47" fill="#e5a91a" />
            <path d="M126 42 Q108 16 88 26 Q106 42 120 46 Z" fill="#3a2312" />
            <path d="M113 48 L92 56 L96 48 Z" fill="#f3ebd3" />
          </g>
        </svg>
      ),
    },
    {
      si: 'හේවිසි හා නර්තනය',
      en: 'Drums & Dance',
      svg: (
        <svg viewBox="0 0 260 110" className="mural-svg" aria-hidden="true">
          <rect width="260" height="110" fill="#dcc289" />
          <path d="M0 14 H260 M0 96 H260" stroke="#7c2b18" strokeWidth="4" />
          {/* Stylized Kandyan drummer + dancer silhouettes */}
          <g className="mural-fig">
            <circle cx="82" cy="34" r="9" fill="#5a3519" />
            <path d="M68 48 Q82 42 96 48 L92 88 L72 88 Z" fill="#8b2f1b" />
            <ellipse cx="83" cy="60" rx="16" ry="7" fill="#c9972b" stroke="#4a2810" strokeWidth="2" />
            <circle cx="176" cy="32" r="9" fill="#5a3519" />
            <path d="M162 46 Q176 40 190 46 L198 88 L154 88 Z" fill="#5a3519" />
            <path d="M164 26 L176 16 L188 26" fill="none" stroke="#c9972b" strokeWidth="3" />
          </g>
        </svg>
      ),
    },
    {
      si: 'දැල්වුණු රාජ සභාව',
      en: 'The Illuminated Hall',
      svg: (
        <svg viewBox="0 0 260 110" className="mural-svg" aria-hidden="true">
          <rect width="260" height="110" fill="#dcc289" />
          <path d="M65 88 L65 56 L130 28 L195 56 L195 88 Z" fill="#7c2b18" opacity="0.82" />
          <path d="M90 88 L90 58 L170 58 L170 88 Z" fill="#ebd9ad" />
          <rect x="118" y="62" width="24" height="26" fill="#c9972b" />
          <circle cx="48" cy="70" r="6" fill="#d99b26" />
          <circle cx="212" cy="70" r="6" fill="#d99b26" />
        </svg>
      ),
    },
  ]

  return (
    <div className="line mural-strip">
      <div className="mural-frame" onClick={() => setStep((s) => (s + 1) % scenes.length)}>
        {scenes[step].svg}
        <div className="mural-caption">
          <span><SiText text={scenes[step][lang]} /></span>
          <small>{step + 1} / {scenes.length}</small>
        </div>
      </div>
      <div className="mural-dots">
        {scenes.map((sc, i) => (
          <button
            key={i}
            type="button"
            className={i === step ? 'on' : ''}
            onClick={() => setStep(i)}
            aria-label={sc[lang]}
          />
        ))}
      </div>
    </div>
  )
}

// Memory Hall 2025 as swaying hanging lantern frames with swipeable "Walk the Hall" lightbox
function Gallery({ count, lang }) {
  const [zoom, setZoom] = useState(null)
  const touchX = useRef(null)
  const items = Array.from({ length: count }, (_, i) => i + 1)

  const move = (dir) => {
    setZoom((z) => {
      if (!z) return 1
      const next = z + dir
      if (next < 1) return count
      if (next > count) return 1
      return next
    })
  }

  useEffect(() => {
    if (!zoom) return
    const onKey = (e) => {
      if (e.key === 'Escape') setZoom(null)
      if (e.key === 'ArrowRight') move(1)
      if (e.key === 'ArrowLeft') move(-1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  return (
    <>
      <div className="gallery">
        {items.map((i) => (
          <div key={i} className="lantern-wrap" style={{ animationDelay: `${i * 0.35}s` }}>
            <div className="lantern-cord" aria-hidden="true" />
            <button className="frame" onClick={() => setZoom(i)} aria-label={`${UI.photo[lang]} ${i}`}>
              <div className="frame-art" aria-hidden="true">
                <span className="frame-lotus">❋</span>
                <strong><SiText text={UI.photo[lang]} /> {i}</strong>
              </div>
              <img
                src={`/gallery/${i}.jpg`}
                alt={`${UI.photo[lang]} ${i}`}
                loading="lazy"
                onError={(e) => {
                  e.currentTarget.style.display = 'none'
                }}
              />
            </button>
          </div>
        ))}
      </div>
      {zoom && (
        <div
          className="zoom"
          role="dialog"
          aria-label={UI.photo[lang]}
          onClick={() => setZoom(null)}
          onTouchStart={(e) => {
            touchX.current = e.touches[0].clientX
          }}
          onTouchEnd={(e) => {
            if (touchX.current == null) return
            const dx = e.changedTouches[0].clientX - touchX.current
            if (Math.abs(dx) > 40) move(dx < 0 ? 1 : -1)
            touchX.current = null
          }}
        >
          <div className="zoom-stage" onClick={(e) => e.stopPropagation()}>
            <button className="zoom-nav" onClick={() => move(-1)} aria-label="Previous">‹</button>
            <div className="frame big">
              <div className="frame-art" aria-hidden="true">
                <span className="frame-lotus">❋</span>
                <strong><SiText text={UI.photo[lang]} /> {zoom}</strong>
              </div>
              <img
                src={`/gallery/${zoom}.jpg`}
                alt={`${UI.photo[lang]} ${zoom}`}
                onError={(e) => {
                  e.currentTarget.style.display = 'none'
                }}
              />
            </div>
            <button className="zoom-nav" onClick={() => move(1)} aria-label="Next">›</button>
          </div>
          <p className="zoom-hint"><SiText text={UI.walkHall[lang]} /> · {zoom}/{count}</p>
        </div>
      )}
    </>
  )
}

export function Panel({ b, lang, onClose, onNext }) {
  return (
    <aside className="ola" role="dialog" aria-label={b[lang]}>
      <div className="ola-cap top" aria-hidden="true" />
      <div className="ola-leaf">
        <button className="x" onClick={onClose} aria-label={UI.close[lang]}>×</button>
        <div className="ola-head">
          <span className="ola-seal" aria-hidden="true">☸</span>
          <h2><SiText text={b[lang]} /></h2>
        </div>
        {b.blocks.map((bl, i) => {
          const style = { animationDelay: `${i * 0.16}s` }
          if (bl.t === 'h') return <h3 key={i} className="line" style={style}><SiText text={bl[lang]} /></h3>
          if (bl.t === 'p') return <p key={i} className="line" style={style}><SiText text={bl[lang]} /></p>
          if (bl.t === 'mural') return <LivingMurals key={i} lang={lang} />
          if (bl.t === 'person') {
            return (
              <div key={i} className="line person" style={style}>
                <strong><SiText text={bl.name[lang]} /></strong>
                <em><SiText text={bl.role[lang]} /></em>
                <p><SiText text={bl.text[lang]} /></p>
              </div>
            )
          }
          if (bl.t === 'links') {
            return (
              <div key={i} className="line links" style={style}>
                {bl.items.map((l) => (
                  <a key={l.label} href={l.url} target="_blank" rel="noreferrer">
                    {l.label}
                  </a>
                ))}
              </div>
            )
          }
          if (bl.t === 'gallery') return <Gallery key={i} count={bl.count} lang={lang} />
          return null
        })}
        <button className="btn small" onClick={onNext}><SiText text={UI.next[lang]} /></button>
      </div>
      <div className="ola-cap bot" aria-hidden="true" />
    </aside>
  )
}

// Geta Bera double-headed Kandyan drum gate
export function Gate({ lang, sound, onOpen }) {
  const [taps, setTaps] = useState(0)
  const [hit, setHit] = useState(null) // 'L' | 'R' | null
  const t = useRef()
  useEffect(() => () => clearTimeout(t.current), [])

  const beats = lang === 'si' ? UI.drumBeats : UI.drumBeatsEn

  const tap = (side) => {
    if (taps >= 4) return
    if (sound) {
      if (side === 'L') thump(0.68)
      else rimTap(0.55)
    }
    setHit(side)
    clearTimeout(t.current)
    t.current = setTimeout(() => setHit(null), 160)
    const next = taps + 1
    setTaps(next)
    if (next >= 4) setTimeout(onOpen, 420)
  }

  return (
    <div className="overlay gate">
      <h2><SiText text={UI.drum[lang]} /></h2>
      <p><SiText text={UI.drumHint[lang]} /></p>

      <div className={'getabera' + (hit ? ` hit-${hit}` : '')}>
        <button
          type="button"
          className="drum-head left"
          onClick={() => tap('L')}
          aria-label={`${UI.drum[lang]} - ${beats[0]}`}
        >
          <span><SiText text={beats[0]} /></span>
        </button>
        <div className="drum-body" aria-hidden="true">
          <div className="drum-lace" />
        </div>
        <button
          type="button"
          className="drum-head right"
          onClick={() => tap('R')}
          aria-label={`${UI.drum[lang]} - ${beats[1]}`}
        >
          <span><SiText text={beats[1]} /></span>
        </button>
      </div>

      <div className="dots">
        {beats.map((b, i) => (
          <div key={i} className={'beat-pill' + (i < taps ? ' on' : i === taps ? ' next' : '')}>
            <SiText text={b} />
          </div>
        ))}
      </div>

      <button className="btn ghost" onClick={onOpen}><SiText text={UI.justOpen[lang]} /></button>
    </div>
  )
}

function drawCard(c, name, dv, lang, hasAllFeathers) {
  const ctx = c.getContext('2d')
  const W = c.width
  const H = c.height

  // Aged palm-leaf background with horizontal fiber lines
  const bg = ctx.createLinearGradient(0, 0, 0, H)
  bg.addColorStop(0, '#dfc98f')
  bg.addColorStop(0.5, '#d5bc7e')
  bg.addColorStop(1, '#caa862')
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, W, H)

  ctx.strokeStyle = 'rgba(90,53,25,0.11)'
  ctx.lineWidth = 2
  for (let y = 44; y < H; y += 26) {
    ctx.beginPath()
    ctx.moveTo(0, y)
    ctx.lineTo(W, y)
    ctx.stroke()
  }

  // Carved wooden & gold Kandyan manuscript double border
  ctx.strokeStyle = '#5a3519'
  ctx.lineWidth = 18
  ctx.strokeRect(24, 24, W - 48, H - 48)
  ctx.strokeStyle = '#a8761c'
  ctx.lineWidth = 4
  ctx.strokeRect(52, 52, W - 104, H - 104)
  ctx.strokeStyle = '#7a2f1c'
  ctx.lineWidth = 2
  ctx.strokeRect(64, 64, W - 128, H - 128)

  // Corner lotus ornaments
  const corners = [
    [82, 82],
    [W - 82, 82],
    [82, H - 82],
    [W - 82, H - 82],
  ]
  corners.forEach(([cx, cy]) => {
    ctx.fillStyle = '#a8761c'
    ctx.beginPath()
    ctx.arc(cx, cy, 10, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#5a3519'
    ctx.beginPath()
    ctx.arc(cx, cy, 4, 0, Math.PI * 2)
    ctx.fill()
  })

  // Top Sun & Crescent emblem
  ctx.fillStyle = '#a8761c'
  ctx.beginPath()
  ctx.arc(W / 2 - 48, 125, 16, 0, Math.PI * 2)
  ctx.fill()
  ctx.beginPath()
  ctx.arc(W / 2 + 48, 125, 16, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#dfc98f'
  ctx.beginPath()
  ctx.arc(W / 2 + 54, 121, 13, 0, Math.PI * 2)
  ctx.fill()

  ctx.textAlign = 'center'
  ctx.fillStyle = '#3a2012'
  drawMixedText(ctx, UI.title.si, W / 2, 290, 144, '800')

  ctx.fillStyle = '#7a2f1c'
  drawMixedText(ctx, UI.invite[lang], W / 2, 392, 52, '600')

  ctx.fillStyle = '#a8761c'
  ctx.fillRect(W / 2 - 160, 434, 320, 4)

  ctx.fillStyle = '#3a2012'
  drawMixedText(ctx, UI.inviteLine[lang], W / 2, 540, 40, '400')

  // Visitor name highlight plaque
  ctx.fillStyle = 'rgba(168,118,28,0.14)'
  ctx.fillRect(110, 625, W - 220, 140)
  ctx.strokeStyle = 'rgba(90,53,25,0.35)'
  ctx.lineWidth = 2
  ctx.strokeRect(110, 625, W - 220, 140)

  ctx.fillStyle = '#2d160a'
  drawMixedText(ctx, name || '………………', W / 2, 718, 76, '800')

  if (hasAllFeathers) {
    ctx.fillStyle = '#8b5e12'
    drawMixedText(ctx, `✦ ${UI.featherBonus[lang]} ✦`, W / 2, 845, 29, '600')
  }

  ctx.fillStyle = '#3a2012'
  drawMixedText(ctx, UI.tag[lang], W / 2, 990, 34, '400')
  ctx.fillStyle = '#5a3519'
  drawMixedText(ctx, dv, W / 2, 1065, 34, '600')
}

export function Ending({ lang, feathers, onBack, onToast }) {
  const [name, setName] = useState('')
  const [dv, setDv] = useState(UI.dateVenueDefault[lang])
  const cv = useRef()
  const hasAllFeathers = feathers.length >= FEATHER_COUNT

  useEffect(() => {
    setDv((prev) => {
      const defaults = [UI.dateVenueDefault.si, UI.dateVenueDefault.en]
      return defaults.includes(prev) ? UI.dateVenueDefault[lang] : prev
    })
  }, [lang])

  useEffect(() => {
    let off = false
    document.fonts.ready.then(() => {
      if (!off && cv.current) drawCard(cv.current, name, dv, lang, hasAllFeathers)
    })
    return () => {
      off = true
    }
  }, [name, dv, lang, hasAllFeathers])

  const save = () => {
    cv.current.toBlob((blob) => {
      if (!blob) return
      const a = document.createElement('a')
      a.href = URL.createObjectURL(blob)
      a.download = 'salalihini-invitation.png'
      a.click()
      setTimeout(() => URL.revokeObjectURL(a.href), 1000)
    })
  }

  const share = async () => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: UI.title.si,
          text: `${UI.invite[lang]} — ${UI.tag[lang]}`,
          url: window.location.href,
        })
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(window.location.href)
        onToast?.(UI.copied[lang])
      }
    } catch {
      // User dismissed native share dialog
    }
  }

  return (
    <div className="overlay ending">
      <div className="reveal">
        {/* Intricate Kandyan Royal Kasthane Sword with Lion-head (Sinha) pommel */}
        <svg viewBox="0 0 180 340" className="sword" aria-hidden="true">
          <defs>
            <linearGradient id="bladeG" x1="0" x2="1">
              <stop offset="0" stopColor="#7c5d19" />
              <stop offset="0.35" stopColor="#f3d47d" />
              <stop offset="0.65" stopColor="#fff1bc" />
              <stop offset="1" stopColor="#8c681c" />
            </linearGradient>
            <linearGradient id="hiltG" x1="0" x2="1" y1="0" y2="1">
              <stop offset="0" stopColor="#c4902b" />
              <stop offset="0.5" stopColor="#f7df92" />
              <stop offset="1" stopColor="#7a5314" />
            </linearGradient>
          </defs>
          {/* Gently curved Kandyan Kasthane blade */}
          <path d="M92 14 Q106 98 98 188 L82 188 Q88 104 82 26 Z" fill="url(#bladeG)" />
          <path d="M90 30 Q97 104 90 186" stroke="#fff7d6" strokeWidth="1.5" fill="none" opacity="0.7" />
          {/* Makara crossguard & knuckle-bow */}
          <path d="M48 188 Q90 176 132 188 Q128 202 90 200 Q52 202 48 188 Z" fill="url(#hiltG)" />
          <path d="M54 196 Q36 238 66 286" stroke="url(#hiltG)" strokeWidth="7" fill="none" strokeLinecap="round" />
          {/* Carved wooden grip */}
          <rect x="81" y="198" width="18" height="68" rx="6" fill="#5b2218" stroke="#c4902b" strokeWidth="2" />
          <path d="M81 214 H99 M81 230 H99 M81 246 H99" stroke="#e2ba5a" strokeWidth="2" />
          {/* Roaring Sinha (Lion-head) Pommel */}
          <circle cx="90" cy="288" r="24" fill="url(#hiltG)" />
          <path d="M72 280 Q90 262 108 280 L103 302 Q90 312 77 302 Z" fill="#a8761c" />
          <circle cx="82" cy="284" r="3.2" fill="#2b1208" />
          <circle cx="98" cy="284" r="3.2" fill="#2b1208" />
          <path d="M82 296 Q90 302 98 296" stroke="#2b1208" strokeWidth="2.5" fill="none" />
        </svg>
        <p className="kasthane-title"><SiText text={UI.kasthaneTitle[lang]} /></p>
        <small className="kasthane-sub"><SiText text={UI.kasthaneSub[lang]} /></small>
      </div>

      <div className="card-wrap">
        <h2><SiText text={UI.invite[lang]} /></h2>
        <canvas ref={cv} width="900" height="1260" aria-label={UI.invite[lang]} />
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder={UI.yourName[lang]}
          maxLength={40}
          aria-label={UI.yourName[lang]}
        />
        <input
          value={dv}
          onChange={(e) => setDv(e.target.value)}
          aria-label={UI.dateVenue[lang]}
          maxLength={80}
        />
        <div className="row">
          <button className="btn" onClick={save}><SiText text={UI.download[lang]} /></button>
          <button className="btn ghost" onClick={share}><SiText text={UI.share[lang]} /></button>
          <button className="btn ghost" onClick={onBack}><SiText text={UI.again[lang]} /></button>
        </div>
      </div>
    </div>
  )
}
