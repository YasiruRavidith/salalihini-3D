let ctx
const ac = () => ctx || (ctx = new (window.AudioContext || window.webkitAudioContext)())
function tone(type, f0, f1, gain, dur) {
  const a = ac(), o = a.createOscillator(), g = a.createGain(), t = a.currentTime
  o.type = type
  o.frequency.setValueAtTime(f0, t)
  o.frequency.exponentialRampToValueAtTime(f1, t + dur * 0.6)
  g.gain.setValueAtTime(gain, t)
  g.gain.exponentialRampToValueAtTime(0.001, t + dur)
  o.connect(g).connect(a.destination)
  o.start(t)
  o.stop(t + dur + 0.05)
}
export const thump = (v = 0.5) => tone('sine', 150, 45, v, 0.4)
export const bell = () => tone('sine', 880, 870, 0.1, 1.4)
