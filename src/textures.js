import * as THREE from 'three'

// Deterministic pseudo-random helper so procedural textures look consistent
let seed = 1337
const rnd = (a = 0, b = 1) => {
  seed = (seed * 16807) % 2147483647
  return a + ((seed - 1) / 2147483646) * (b - a)
}

function make(w, h, draw, rep = [1, 1], isColor = true) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  draw(c.getContext('2d'), w, h)
  const t = new THREE.CanvasTexture(c)
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.repeat.set(rep[0], rep[1])
  t.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace
  t.anisotropy = 8
  return t
}

const speckle = (x, w, h, n, a, warm = true) => {
  for (let i = 0; i < n; i++) {
    const light = rnd() < 0.45
    x.fillStyle = light
      ? `rgba(${warm ? '255,236,198' : '220,230,210'},${rnd(0.02, a)})`
      : `rgba(18,8,4,${rnd(0.02, a)})`
    x.fillRect(rnd(0, w), rnd(0, h), rnd(1, 3), rnd(1, 3))
  }
}

// Finer hand-painted Kandyan terracotta roof tiles
const roofDraw = (x, w, h, gold = false) => {
  x.fillStyle = gold ? '#8c6218' : '#6e2817'
  x.fillRect(0, 0, w, h)
  const rows = 12
  const cols = 10
  const cw = w / cols
  const rh = h / rows
  for (let r = 0; r < rows; r++) {
    for (let c = -1; c <= cols; c++) {
      const px = c * cw + (r % 2) * (cw * 0.5)
      const py = r * rh
      const v = rnd(-14, 14)
      x.fillStyle = gold
        ? `rgb(${205 + v},${156 + v * 0.8},${56 + v * 0.5})`
        : `rgb(${164 + v},${66 + v * 0.45},${40 + v * 0.35})`
      x.beginPath()
      x.moveTo(px + 0.5, py)
      x.lineTo(px + cw - 0.5, py)
      x.lineTo(px + cw - 1, py + rh - 2)
      x.quadraticCurveTo(px + cw / 2, py + rh + 3, px + 1, py + rh - 2)
      x.closePath()
      x.fill()

      const g = x.createLinearGradient(px, py, px + cw, py)
      g.addColorStop(0, 'rgba(20,6,2,0.3)')
      g.addColorStop(0.42, gold ? 'rgba(255,242,185,0.28)' : 'rgba(255,208,162,0.18)')
      g.addColorStop(1, 'rgba(20,6,2,0.32)')
      x.fillStyle = g
      x.fill()

      if (!gold && rnd() < 0.09) {
        x.fillStyle = 'rgba(72,92,46,0.2)'
        x.beginPath()
        x.arc(px + cw * rnd(0.25, 0.75), py + rh * rnd(0.3, 0.8), rnd(2, 5), 0, Math.PI * 2)
        x.fill()
      }
    }
    x.fillStyle = 'rgba(24,8,2,0.35)'
    x.fillRect(0, (r + 1) * rh - 2.5, w, 2.5)
  }
  speckle(x, w, h, 700, 0.1)
}

const roofBumpDraw = (x, w, h) => {
  x.fillStyle = '#555'
  x.fillRect(0, 0, w, h)
  const rows = 12
  const cols = 10
  const cw = w / cols
  const rh = h / rows
  for (let r = 0; r < rows; r++) {
    for (let c = -1; c <= cols; c++) {
      const px = c * cw + (r % 2) * (cw * 0.5)
      const py = r * rh
      const g = x.createLinearGradient(px, py, px + cw, py)
      g.addColorStop(0, '#383838')
      g.addColorStop(0.5, '#dcdcdc')
      g.addColorStop(1, '#383838')
      x.fillStyle = g
      x.fillRect(px + 1, py, cw - 2, rh - 2)
    }
    x.fillStyle = '#202020'
    x.fillRect(0, (r + 1) * rh - 2, w, 2)
  }
}

// Aged lime plaster with soft Kandyan Pala-Pethi border
const plasterDraw = (x, w, h, withMural = false) => {
  x.fillStyle = '#eadec0'
  x.fillRect(0, 0, w, h)
  const g = x.createLinearGradient(0, 0, 0, h)
  g.addColorStop(0, 'rgba(75,45,20,0.22)')
  g.addColorStop(0.2, 'rgba(90,60,30,0.02)')
  g.addColorStop(0.8, 'rgba(90,60,30,0.04)')
  g.addColorStop(1, 'rgba(65,38,16,0.24)')
  x.fillStyle = g
  x.fillRect(0, 0, w, h)

  x.fillStyle = '#7c2b18'
  x.fillRect(0, 0, w, 14)
  x.fillRect(0, h - 16, w, 16)
  x.fillStyle = '#c9932c'
  x.fillRect(0, 14, w, 4)
  x.fillRect(0, h - 20, w, 4)

  const petals = 16
  const pw = w / petals
  for (let i = 0; i < petals; i++) {
    const cx = i * pw + pw / 2
    x.fillStyle = '#8b2f1b'
    x.beginPath()
    x.moveTo(cx - pw * 0.4, 18)
    x.quadraticCurveTo(cx, 34, cx + pw * 0.4, 18)
    x.closePath()
    x.fill()
    x.strokeStyle = '#d4a23c'
    x.lineWidth = 1.5
    x.stroke()
  }

  if (withMural) {
    x.strokeStyle = 'rgba(122,45,24,0.38)'
    x.lineWidth = 3
    x.beginPath()
    for (let px = 0; px <= w; px += 8) {
      const py = h * 0.52 + Math.sin((px / w) * Math.PI * 6) * 16
      if (px === 0) x.moveTo(px, py)
      else x.lineTo(px, py)
    }
    x.stroke()
    for (let i = 0; i < 6; i++) {
      const cx = (i + 0.5) * (w / 6)
      const cy = h * 0.52 + (i % 2 === 0 ? -9 : 9)
      x.fillStyle = 'rgba(175,92,32,0.32)'
      x.beginPath()
      x.arc(cx, cy, 11, 0, Math.PI * 2)
      x.fill()
      x.fillStyle = 'rgba(208,158,48,0.42)'
      x.beginPath()
      x.arc(cx, cy, 4.5, 0, Math.PI * 2)
      x.fill()
    }
  }
  speckle(x, w, h, 1600, 0.08)
}

const woodDraw = (x, w, h, carved = false) => {
  x.fillStyle = '#533219'
  x.fillRect(0, 0, w, h)
  for (let i = 0; i < 85; i++) {
    x.strokeStyle = `rgba(${rnd() < 0.55 ? '20,8,0' : '162,110,60'},${rnd(0.08, 0.28)})`
    x.lineWidth = rnd(1, 2.5)
    const px = rnd(0, w)
    x.beginPath()
    x.moveTo(px, 0)
    x.bezierCurveTo(px + rnd(-8, 8), h * 0.33, px + rnd(-8, 8), h * 0.66, px + rnd(-5, 5), h)
    x.stroke()
  }
  if (carved) {
    x.strokeStyle = 'rgba(218,168,78,0.3)'
    x.lineWidth = 2
    for (let y = 16; y < h; y += 32) {
      for (let px = 16; px < w; px += 32) {
        x.beginPath()
        x.moveTo(px, y - 9)
        x.lineTo(px + 9, y)
        x.lineTo(px, y + 9)
        x.lineTo(px - 9, y)
        x.closePath()
        x.stroke()
      }
    }
  }
}

// Soft weathered sandstone paving (much gentler mortar contrast than harsh dark grid)
const stoneDraw = (x, w, h, warm = true) => {
  x.fillStyle = warm ? '#5e4f3f' : '#4f4840'
  x.fillRect(0, 0, w, h)
  const n = 8
  const s = w / n
  for (let r = 0; r < n; r++) {
    for (let c = -1; c <= n; c++) {
      const v = rnd(-12, 12)
      const off = (r % 2) * (s * 0.5)
      const px = c * s + off
      const py = r * s
      x.fillStyle = warm
        ? `rgb(${132 + v},${116 + v * 0.9},${94 + v * 0.75})`
        : `rgb(${112 + v},${106 + v},${98 + v})`
      x.beginPath()
      x.roundRect(px + 2, py + 2, s - 4, s - 4, 4)
      x.fill()
      x.fillStyle = 'rgba(255,238,204,0.1)'
      x.fillRect(px + 4, py + 3, s - 8, 2)
    }
  }
  speckle(x, w, h, 1400, 0.12)
}

// Radial smooth courtyard floor with subtle concentric flagstone rings
const radialCourtDraw = (x, w, h) => {
  const cx = w / 2
  const cy = h / 2
  const grad = x.createRadialGradient(cx, cy, w * 0.08, cx, cy, w * 0.5)
  grad.addColorStop(0, '#8d7a62')
  grad.addColorStop(0.55, '#786650')
  grad.addColorStop(0.92, '#625240')
  grad.addColorStop(1, '#4a3f32')
  x.fillStyle = grad
  x.fillRect(0, 0, w, h)

  // Soft concentric stone rings
  const rings = 11
  for (let r = 2; r <= rings; r++) {
    const rad = (r / rings) * (w * 0.49)
    const inner = ((r - 1) / rings) * (w * 0.49)
    const segs = r * 7
    for (let s = 0; s < segs; s++) {
      const a0 = (s / segs) * Math.PI * 2 + (r % 2) * 0.12
      const a1 = ((s + 1) / segs) * Math.PI * 2 + (r % 2) * 0.12
      const v = rnd(-10, 10)
      x.fillStyle = `rgba(${134 + v},${117 + v},${95 + v},0.42)`
      x.beginPath()
      x.arc(cx, cy, rad - 2, a0 + 0.008, a1 - 0.008)
      x.arc(cx, cy, inner + 2, a1 - 0.008, a0 + 0.008, true)
      x.closePath()
      x.fill()
    }
    x.strokeStyle = 'rgba(42,32,24,0.26)'
    x.lineWidth = 2
    x.beginPath()
    x.arc(cx, cy, rad, 0, Math.PI * 2)
    x.stroke()
  }
  speckle(x, w, h, 4500, 0.1)
}

const stoneBumpDraw = (x, w, h) => {
  x.fillStyle = '#383838'
  x.fillRect(0, 0, w, h)
  const n = 8
  const s = w / n
  for (let r = 0; r < n; r++) {
    for (let c = -1; c <= n; c++) {
      const off = (r % 2) * (s * 0.5)
      const v = Math.floor(rnd(135, 195))
      x.fillStyle = `rgb(${v},${v},${v})`
      x.beginPath()
      x.roundRect(c * s + off + 2, r * s + 2, s - 4, s - 4, 4)
      x.fill()
    }
  }
}

const medallionDraw = (x, w, h) => {
  const cx = w / 2
  const cy = h / 2
  x.clearRect(0, 0, w, h)

  const ringGrad = x.createRadialGradient(cx, cy, w * 0.1, cx, cy, w * 0.48)
  ringGrad.addColorStop(0, '#a48e6c')
  ringGrad.addColorStop(0.65, '#7e694d')
  ringGrad.addColorStop(0.9, '#5e4c36')
  ringGrad.addColorStop(1, 'rgba(58,47,36,0)')
  x.fillStyle = ringGrad
  x.beginPath()
  x.arc(cx, cy, w * 0.48, 0, Math.PI * 2)
  x.fill()

  ;[0.43, 0.36, 0.28, 0.19].forEach((r, idx) => {
    x.strokeStyle = idx % 2 === 0 ? '#cfa045' : '#463322'
    x.lineWidth = idx === 0 ? 5 : 3
    x.beginPath()
    x.arc(cx, cy, w * r, 0, Math.PI * 2)
    x.stroke()
  })

  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2
    x.save()
    x.translate(cx, cy)
    x.rotate(a)
    x.fillStyle = i % 2 === 0 ? '#be9142' : '#94724a'
    x.beginPath()
    x.ellipse(0, -w * 0.395, 10, 18, 0, 0, Math.PI * 2)
    x.fill()
    x.restore()
  }

  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2
    x.save()
    x.translate(cx, cy)
    x.rotate(a)
    x.fillStyle = '#d9b05c'
    x.beginPath()
    x.moveTo(0, -w * 0.04)
    x.quadraticCurveTo(18, -w * 0.11, 0, -w * 0.17)
    x.quadraticCurveTo(-18, -w * 0.11, 0, -w * 0.04)
    x.fill()
    x.restore()
  }
  x.fillStyle = '#e7c16c'
  x.beginPath()
  x.arc(cx, cy, w * 0.05, 0, Math.PI * 2)
  x.fill()
}

const grassDraw = (x, w, h) => {
  x.fillStyle = '#23341c'
  x.fillRect(0, 0, w, h)
  for (let i = 0; i < 3200; i++) {
    const pick = rnd()
    x.fillStyle =
      pick < 0.45
        ? `rgba(18,34,14,${rnd(0.12, 0.35)})`
        : pick < 0.92
          ? `rgba(74,104,48,${rnd(0.1, 0.32)})`
          : `rgba(120,136,68,${rnd(0.08, 0.22)})`
    x.fillRect(rnd(0, w), rnd(0, h), rnd(1.5, 3), rnd(3, 7))
  }
  for (let i = 0; i < 16; i++) {
    x.fillStyle = 'rgba(235,222,188,0.25)'
    x.beginPath()
    x.arc(rnd(0, w), rnd(0, h), rnd(1.5, 2.6), 0, Math.PI * 2)
    x.fill()
  }
}

const flagDraw = (x, w, h) => {
  x.fillStyle = '#8b1e16'
  x.fillRect(0, 0, w, h)
  x.strokeStyle = '#d9a93a'
  x.lineWidth = 14
  x.strokeRect(10, 10, w - 20, h - 20)
  x.strokeStyle = '#53120c'
  x.lineWidth = 4
  x.strokeRect(22, 22, w - 44, h - 44)

  x.fillStyle = '#e8c36a'
  x.beginPath()
  x.arc(w * 0.36, h * 0.42, 26, 0, Math.PI * 2)
  x.fill()
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2
    x.strokeStyle = '#e8c36a'
    x.lineWidth = 3
    x.beginPath()
    x.moveTo(w * 0.36 + Math.cos(a) * 30, h * 0.42 + Math.sin(a) * 30)
    x.lineTo(w * 0.36 + Math.cos(a) * 40, h * 0.42 + Math.sin(a) * 40)
    x.stroke()
  }
  x.beginPath()
  x.arc(w * 0.68, h * 0.45, 26, 0, Math.PI * 2)
  x.fill()
  x.fillStyle = '#8b1e16'
  x.beginPath()
  x.arc(w * 0.72, h * 0.41, 22, 0, Math.PI * 2)
  x.fill()
  x.fillStyle = '#d9a93a'
  x.fillRect(30, h * 0.76, w - 60, 6)
}

export const T = {
  roof: make(256, 256, (x, w, h) => roofDraw(x, w, h, false), [3, 2]),
  roofUp: make(256, 256, (x, w, h) => roofDraw(x, w, h, false), [2, 1.5]),
  secretRoof: make(256, 256, (x, w, h) => roofDraw(x, w, h, true), [3, 2]),
  secretRoofUp: make(256, 256, (x, w, h) => roofDraw(x, w, h, true), [2, 1.5]),
  roofBump: make(256, 256, roofBumpDraw, [3, 2], false),
  roofBumpUp: make(256, 256, roofBumpDraw, [2, 1.5], false),
  plaster: make(256, 256, (x, w, h) => plasterDraw(x, w, h, false), [2, 1]),
  muralPlaster: make(256, 256, (x, w, h) => plasterDraw(x, w, h, true), [1, 1]),
  wood: make(128, 128, (x, w, h) => woodDraw(x, w, h, false), [1, 2]),
  woodCarved: make(128, 128, (x, w, h) => woodDraw(x, w, h, true), [2, 1]),
  plinth: make(256, 256, (x, w, h) => stoneDraw(x, w, h, true), [2, 1]),
  court: make(512, 512, radialCourtDraw, [1, 1]),
  terrace: make(256, 256, (x, w, h) => stoneDraw(x, w, h, false), [4, 2]),
  terraceBump: make(256, 256, stoneBumpDraw, [4, 2], false),
  grass: make(256, 256, grassDraw, [28, 28]),
  flag: make(256, 160, flagDraw, [1, 1]),
  medallion: make(512, 512, medallionDraw, [1, 1]),
}

export const shadowTex = (() => {
  const c = document.createElement('canvas')
  c.width = c.height = 128
  const x = c.getContext('2d')
  const g = x.createRadialGradient(64, 64, 6, 64, 64, 62)
  g.addColorStop(0, 'rgba(0,0,0,0.62)')
  g.addColorStop(0.65, 'rgba(0,0,0,0.24)')
  g.addColorStop(1, 'rgba(0,0,0,0)')
  x.fillStyle = g
  x.fillRect(0, 0, 128, 128)
  return new THREE.CanvasTexture(c)
})()
