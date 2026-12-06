// Unicode Sinhala -> THARU DIGITAL RUSIRU (FM-Abhaya legacy glyph encoding) converter
const CONSONANTS = {
  'ක': 'l', 'ඛ': 'L', 'ග': '.', 'ඝ': '\u00cf', 'ඞ': '\u00d9', 'ඟ': '\u00d7',
  'ච': 'p', 'ඡ': 'P', 'ජ': 'c', 'ඣ': '\u00ce', 'ඤ': '[', 'ඥ': '{', 'ඦ': '\u00d4',
  'ට': 'g', 'ඨ': 'G', 'ඩ': 'v', 'ඪ': 'V', 'ණ': 'K', 'ඬ': 'X',
  'ත': ';', 'ථ': ':', 'ද': 'o', 'ධ': 'O', 'න': 'k', 'ඳ': 'Z',
  'ප': 'm', 'ඵ': 'M', 'බ': 'n', 'භ': 'N', 'ම': 'u', 'ඹ': 'U',
  'ය': 'h', 'ර': 'r', 'ල': ',', 'ව': 'j',
  'ශ': 'Y', 'ෂ': 'I', 'ස': 'i', 'හ': 'y', 'ළ': '<', 'ෆ': '*',
}

const LIGATURES = {
  'රැ': '/', 'රෑ': '?', 'රු': 're', 'රූ': 'rE',
  'ළු': '\u00d2', 'වි': '\u00fa', 'මි': '\u00f1',
  'දැ': 'oe', 'දූ': 'oQ', 'දු': 'oq',
}

const TALL_AL = new Set('චටඩබමවශළ')

const VOWELS = {
  'අ': 'w', 'ආ': 'wd', 'ඇ': 'we', 'ඈ': 'wE',
  'ඉ': 'b', 'ඊ': 'B', 'උ': 'W', 'ඌ': 'W!',
  'ඍ': 'RD', 'එ': 't', 'ඒ': 'ta', 'ඓ': 'ft',
  'ඔ': 'T', 'ඕ': 'Ta', 'ඖ': 'TC',
}

const VOWEL_SIGNS = new Set([
  '\u0dca', '\u0dcf', '\u0dd0', '\u0dd1', '\u0dd2', '\u0dd3',
  '\u0dd4', '\u0dd6', '\u0dd8', '\u0dd9', '\u0dda', '\u0ddb',
  '\u0ddc', '\u0ddd', '\u0dde', '\u0ddf', '\u0df2', '\u0df3',
])

const isSinhalaChar = (ch) => {
  const cp = ch.codePointAt(0)
  return (cp >= 0x0d80 && cp <= 0x0dff) || cp === 0x200d
}

export function convertSinhalaRun(text) {
  let out = ''
  let i = 0
  const n = text.length
  while (i < n) {
    const ch = text[i]
    if (VOWELS[ch]) {
      out += VOWELS[ch]
      i += 1
      continue
    }
    if (ch === 'ං') {
      out += 'x'
      i += 1
      continue
    }
    if (ch === 'ඃ') {
      out += '#'
      i += 1
      continue
    }
    if (CONSONANTS[ch]) {
      const base = ch
      i += 1
      let conj = ''
      if (i + 2 < n && text[i] === '\u0dca' && text[i + 1] === '\u200d') {
        if (text[i + 2] === 'ර') {
          conj = 'rak'
          i += 3
        } else if (text[i + 2] === 'ය') {
          conj = 'yan'
          i += 3
        }
      }
      let sign = ''
      if (i < n && VOWEL_SIGNS.has(text[i])) {
        sign = text[i]
        i += 1
      }
      if (!conj && LIGATURES[base + sign]) {
        out += LIGATURES[base + sign]
        continue
      }
      let c = CONSONANTS[base]
      if (base === 'ස' && (sign === '\u0dd0' || sign === '\u0dd1')) {
        c = '>'
      }
      let mid = c + (conj === 'yan' ? 'H' : '')
      if (conj === 'rak') mid = c + '\u0060'

      if (sign === '') out += mid
      else if (sign === '\u0dca') out += mid + (TALL_AL.has(base) && !conj ? 'A' : 'a')
      else if (sign === '\u0dcf') out += mid + 'd'
      else if (sign === '\u0dd0') out += mid + 'e'
      else if (sign === '\u0dd1') out += mid + 'E'
      else if (sign === '\u0dd2') out += mid + 's'
      else if (sign === '\u0dd3') out += mid + 'S'
      else if (sign === '\u0dd4') out += mid + 'q'
      else if (sign === '\u0dd6') out += mid + 'Q'
      else if (sign === '\u0dd8') out += mid + 'D'
      else if (sign === '\u0dd9') out += 'f' + mid
      else if (sign === '\u0dda') out += 'f' + mid + (TALL_AL.has(base) ? 'A' : 'a')
      else if (sign === '\u0ddb') out += 'ff' + mid
      else if (sign === '\u0ddc') out += 'f' + mid + 'd'
      else if (sign === '\u0ddd') out += 'f' + mid + 'da'
      else if (sign === '\u0dde') out += 'f' + mid + 'C'
      else if (sign === '\u0ddf') out += mid + 'C'
      else out += mid
      continue
    }
    if (ch !== '\u200d') out += ch
    i += 1
  }
  return out
}

// Split mixed Sinhala + Latin/punctuation text into styled segments
export function toTharuSegments(text) {
  if (!text) return []
  const segs = []
  let buf = ''
  let curSi = null
  for (const ch of text) {
    const si = isSinhalaChar(ch)
    // Keep spaces inside the active Sinhala run so words flow in Tharu font cleanly
    if (ch === ' ' && curSi === true) {
      buf += ch
      continue
    }
    if (curSi === null) {
      curSi = si
      buf = ch
    } else if (si === curSi) {
      buf += ch
    } else {
      segs.push({ tharu: curSi, text: curSi ? convertSinhalaRun(buf) : buf })
      curSi = si
      buf = ch
    }
  }
  if (buf) segs.push({ tharu: !!curSi, text: curSi ? convertSinhalaRun(buf) : buf })
  return segs
}

export function SiText({ text }) {
  const segs = toTharuSegments(text)
  return segs.map((s, i) =>
    s.tharu ? (
      <span key={i} className="tharu">{s.text}</span>
    ) : (
      <span key={i}>{s.text}</span>
    )
  )
}

// Canvas helper that draws mixed Tharu + Serif segments centered/aligned properly
export function drawMixedText(ctx, text, cx, y, size, weight = '400') {
  const segs = toTharuSegments(text)
  const tharuFont = `${weight} ${size}px 'Tharu'`
  const serifFont = `${weight} ${Math.round(size * 0.85)}px 'Noto Serif Sinhala', Georgia, serif`
  let total = 0
  const measured = segs.map((s) => {
    ctx.font = s.tharu ? tharuFont : serifFont
    const w = ctx.measureText(s.text).width
    total += w
    return { ...s, w }
  })
  const prevAlign = ctx.textAlign
  ctx.textAlign = 'left'
  let x = cx - total / 2
  for (const s of measured) {
    ctx.font = s.tharu ? tharuFont : serifFont
    ctx.fillText(s.text, x, y)
    x += s.w
  }
  ctx.textAlign = prevAlign
}
