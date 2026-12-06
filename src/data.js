// ALL TEXT HERE IS PLACEHOLDER. Replace the [ ... ] items with the real names and messages.
// Each text has si (Sinhala) and en (English).
const p = (si, en) => ({ t: 'p', si, en })
const h = (si, en) => ({ t: 'h', si, en })
const person = (role, name, text) => ({ t: 'person', role, name, text })
const NAME = { si: '[නම]', en: '[Name]' }
const MSG = { si: '[පණිවිඩය මෙහි ඇතුළත් කරන්න]', en: '[Add the message here]' }
const BIO = { si: '[කෙටි හැඳින්වීම]', en: '[Short bio]' }
const POS = { si: '[තනතුර]', en: '[Position]' }

export const UI = {
  title: { si: 'සැළලිහිණි', en: 'Salalihini' },
  tag: { si: 'කැලණිය විශ්වවිද්‍යාලය · FCT දක්ෂතා ප්‍රදර්ශනය', en: 'University of Kelaniya · FCT Talent Showcase' },
  start: { si: 'ගමන අරඹන්න', en: 'Begin the journey' },
  lamps: { si: 'පහන්', en: 'Lamps' },
  hint: { si: 'ගොඩනැගිල්ලක් ඔබන්න', en: 'Click a building' },
  locked: { si: 'රහස් කුටිය විවෘත කිරීමට පහන් 5ක් දල්වන්න', en: 'Light 5 lamps to open the Secret Chamber' },
  tour: { si: 'ඉක්මන් චාරිකාව', en: 'Quick tour' },
  next: { si: 'ඊළඟ', en: 'Next' },
  close: { si: 'වසන්න', en: 'Close' },
  sound: { si: 'ශබ්දය', en: 'Sound' },
  drum: { si: 'ගැටබෙරය වයන්න', en: 'Play the drum' },
  drumHint: { si: 'බෙරය 4 වතාවක් ඔබන්න', en: 'Tap the drum 4 times' },
  justOpen: { si: 'කෙලින්ම විවෘත කරන්න', en: 'Just open' },
  invite: { si: 'රාජකීය ආරාධනාව', en: 'A Royal Invitation' },
  inviteLine: { si: 'ඔබට සැළලිහිණි වෙත සාදරයෙන් ආරාධනා කරමු', en: 'You are warmly invited to Salalihini' },
  yourName: { si: 'ඔබේ නම', en: 'Your name' },
  dateVenue: { si: 'දිනය සහ ස්ථානය', en: 'Date and venue' },
  dateVenueDefault: { si: 'දිනය සහ ස්ථානය පසුව දැනුම් දෙනු ලැබේ', en: 'Date and venue to be announced' },
  download: { si: 'කාඩ්පත බාගන්න', en: 'Download card' },
  again: { si: 'මාලිගාවට ආපසු', en: 'Back to the palace' },
  photo: { si: 'ඡායාරූපය', en: 'Photo' },
}

// The secret chamber MUST stay last.
export const BUILDINGS = [
  { id: 'vision', si: 'දැක්ම සහ මෙහෙවර', en: 'Vision & Mission', blocks: [
    h('අපගේ දැක්ම', 'Our Vision'), p('[දැක්ම මෙහි ඇතුළත් කරන්න]', '[Add the vision here]'),
    h('අපගේ මෙහෙවර', 'Our Mission'), p('[මෙහෙවර මෙහි ඇතුළත් කරන්න]', '[Add the mission here]') ] },
  { id: 'messages', si: 'පණිවිඩ', en: 'Messages', blocks: [
    person({ si: 'පීඨාධිපති', en: 'Dean' }, NAME, MSG),
    person({ si: 'ජ්‍යෙෂ්ඨ ශිෂ්‍ය උපදේශක', en: 'Senior Student Councillor' }, NAME, MSG),
    person({ si: 'SE අංශ ප්‍රධානී', en: 'Head of SE' }, NAME, MSG),
    person({ si: 'CES අංශ ප්‍රධානී', en: 'Head of CES' }, NAME, MSG),
    person({ si: 'AC අංශ ප්‍රධානී', en: 'Head of AC' }, NAME, MSG) ] },
  { id: 'about', si: 'සැළලිහිණි ගැන', en: 'About Salalihini', blocks: [
    h('සැළලිහිණි', 'Salalihini'),
    p('ගායනය, නර්තනය සහ චිත්‍ර ඇතුළු ශිෂ්‍ය දක්ෂතා ඉදිරිපත් කරන උත්සවයකි.', 'A student talent showcase of singing, dancing and art.'),
    p('[උත්සවය ගැන වැඩි විස්තර මෙහි ඇතුළත් කරන්න]', '[Add more about the event here]') ] },
  { id: 'gallery', si: 'මතක ශාලාව 2025', en: 'Memory Hall 2025', blocks: [ { t: 'gallery', count: 6 } ] },
  { id: 'social', si: 'සමාජ මාධ්‍ය', en: 'Follow Us', blocks: [ { t: 'links', items: [
    { label: 'YouTube', url: 'https://www.youtube.com/' },
    { label: 'Facebook', url: 'https://www.facebook.com/' },
    { label: 'TikTok', url: 'https://www.tiktok.com/' } ] } ] },
  { id: 'band', si: 'සැළලිහිණි සංගීත කණ්ඩායම', en: 'The Salalihini Band', blocks: [
    person({ si: 'සාමාජිකයා', en: 'Member' }, NAME, BIO),
    person({ si: 'සාමාජිකයා', en: 'Member' }, NAME, BIO),
    person({ si: 'සාමාජිකයා', en: 'Member' }, NAME, BIO) ] },
  { id: 'oc', si: 'සංවිධාන කමිටුව', en: 'Organizing Committee', blocks: [
    h('SE', 'SE'), person({ si: 'කණ්ඩායම් නායක', en: 'Team leader' }, NAME, POS),
    h('CES', 'CES'), person({ si: 'කණ්ඩායම් නායක', en: 'Team leader' }, NAME, POS),
    h('AC', 'AC'), person({ si: 'කණ්ඩායම් නායක', en: 'Team leader' }, NAME, POS) ] },
  { id: 'secret', si: 'රහස් කුටිය', en: 'Secret Chamber', blocks: [] },
]
export const ORDER = BUILDINGS.filter((b) => b.id !== 'secret').map((b) => b.id)
export const UNLOCK_AT = 5
