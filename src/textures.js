import * as THREE from 'three'
const rnd = (a, b) => a + Math.random() * (b - a)
function make(w, h, draw, rep = [1, 1]) {
  const c = document.createElement('canvas')
  c.width = w; c.height = h
  draw(c.getContext('2d'), w, h)
  const t = new THREE.CanvasTexture(c)
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.repeat.set(rep[0], rep[1])
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  return t
}
const speckle = (x, w, h, n, a) => {
  for (let i = 0; i < n; i++) { x.fillStyle = `rgba(${Math.random() < 0.5 ? '0,0,0' : '255,240,210'},${rnd(0.02, a)})`; x.fillRect(rnd(0, w), rnd(0, h), rnd(1, 3), rnd(1, 3)) }
}
const roofDraw = (x, w, h) => {
  x.fillStyle = '#7a2f1c'; x.fillRect(0, 0, w, h)
  for (let r = 0; r < 8; r++) {
    for (let c = -1; c < 9; c++) {
      const px = c * 32 + (r % 2) * 16, py = r * 32, s = rnd(-16, 16)
      x.fillStyle = `rgb(${168 + s},${68 + s * 0.5},${40 + s * 0.4})`; x.fillRect(px, py, 32, 32)
      const g = x.createLinearGradient(px, py, px + 32, py)
      g.addColorStop(0, 'rgba(0,0,0,.3)'); g.addColorStop(0.5, 'rgba(255,200,150,.14)'); g.addColorStop(1, 'rgba(0,0,0,.3)')
      x.fillStyle = g; x.fillRect(px, py, 32, 32)
    }
    x.fillStyle = 'rgba(30,8,2,.5)'; x.fillRect(0, r * 32 + 27, w, 5)
  }
  speckle(x, w, h, 500, 0.12)
}
const plasterDraw = (x, w, h) => {
  x.fillStyle = '#eadfc2'; x.fillRect(0, 0, w, h)
  const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(90,60,30,.18)'); g.addColorStop(0.3, 'rgba(90,60,30,0)'); g.addColorStop(1, 'rgba(90,60,30,.22)')
  x.fillStyle = g; x.fillRect(0, 0, w, h)
  speckle(x, w, h, 1800, 0.1)
}
const woodDraw = (x, w, h) => {
  x.fillStyle = '#5b3a1e'; x.fillRect(0, 0, w, h)
  for (let i = 0; i < 70; i++) { x.strokeStyle = `rgba(${Math.random() < 0.5 ? '20,8,0' : '150,100,55'},${rnd(0.1, 0.35)})`; x.lineWidth = rnd(1, 3); const px = rnd(0, w); x.beginPath(); x.moveTo(px, 0); x.lineTo(px + rnd(-6, 6), h); x.stroke() }
}
const stoneDraw = (x, w, h) => {
  x.fillStyle = '#3d3226'; x.fillRect(0, 0, w, h)
  const n = 8, s = w / n
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
    const v = rnd(-14, 14), off = (r % 2) * (s / 2)
    x.fillStyle = `rgb(${128 + v},${112 + v},${90 + v})`; x.fillRect(c * s + off + 2, r * s + 2, s - 4, s - 4)
  }
  speckle(x, w, h, 900, 0.15)
}
const grassDraw = (x, w, h) => {
  x.fillStyle = '#2c4023'; x.fillRect(0, 0, w, h)
  for (let i = 0; i < 2500; i++) { x.fillStyle = `rgba(${Math.random() < 0.5 ? '20,40,15' : '90,120,60'},${rnd(0.1, 0.35)})`; x.fillRect(rnd(0, w), rnd(0, h), 2, rnd(2, 6)) }
}
export const T = {
  roof: make(256, 256, roofDraw, [4, 2]),
  roofUp: make(256, 256, roofDraw, [3, 2]),
  plaster: make(256, 256, plasterDraw, [2, 1]),
  wood: make(128, 128, woodDraw, [1, 2]),
  plinth: make(256, 256, stoneDraw, [2, 1]),
  court: make(256, 256, stoneDraw, [7, 7]),
  terrace: make(256, 256, stoneDraw, [4, 2]),
  grass: make(256, 256, grassDraw, [24, 24]),
}
export const shadowTex = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 128
  const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 6, 64, 64, 62)
  g.addColorStop(0, 'rgba(0,0,0,.6)'); g.addColorStop(1, 'rgba(0,0,0,0)')
  x.fillStyle = g; x.fillRect(0, 0, 128, 128)
  return new THREE.CanvasTexture(c)
})()
