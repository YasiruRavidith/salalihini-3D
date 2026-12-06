let ctx
const ac = () => ctx || (ctx = new (window.AudioContext || window.webkitAudioContext)())

function tone(type, f0, f1, gain, dur, delay = 0) {
  const a = ac()
  if (a.state === 'suspended') a.resume()
  const o = a.createOscillator()
  const g = a.createGain()
  const t = a.currentTime + delay
  o.type = type
  o.frequency.setValueAtTime(f0, t)
  o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur * 0.65)
  g.gain.setValueAtTime(0.0001, t)
  g.gain.linearRampToValueAtTime(gain, t + 0.012)
  g.gain.exponentialRampToValueAtTime(0.0005, t + dur)
  o.connect(g).connect(a.destination)
  o.start(t)
  o.stop(t + dur + 0.06)
}

// Geta Bera deep bass side ("Dhom")
export const thump = (v = 0.5) => {
  tone('sine', 155, 48, v, 0.42)
  tone('triangle', 220, 72, v * 0.35, 0.16)
}

// Geta Bera crisp treble side ("Thak" / "Jem")
export const rimTap = (v = 0.38) => {
  tone('triangle', 520, 290, v, 0.14)
  tone('sine', 780, 410, v * 0.45, 0.09)
}

// Warm harmonic brass temple bell
export const bell = () => {
  tone('sine', 784, 780, 0.09, 1.5)
  tone('sine', 1568, 1560, 0.035, 1.1, 0.01)
  tone('triangle', 1176, 1170, 0.02, 0.9)
}

// Gentle golden shimmer for hidden feather discovery
export const featherChime = () => {
  tone('sine', 659, 659, 0.08, 0.65, 0)
  tone('sine', 880, 880, 0.07, 0.65, 0.09)
  tone('sine', 1318, 1318, 0.06, 0.85, 0.18)
}

// Slow warm ceremonial chord for Secret Chamber reveal
export const revealChord = () => {
  tone('sine', 261.6, 261.6, 0.09, 2.2, 0)
  tone('sine', 392.0, 392.0, 0.07, 2.2, 0.12)
  tone('sine', 523.2, 523.2, 0.06, 2.4, 0.24)
  tone('sine', 659.2, 659.2, 0.04, 2.6, 0.36)
}
