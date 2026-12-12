// Pure logic: no DOM, so Node can test it.
const clean = v => String(v ?? '').trim();

// "9:30", "09.30", "9:30pm", "7am" -> "HH:MM"; invalid -> ""
function toTime(text) {
  const m = clean(text).toLowerCase().match(/^(\d{1,2})(?:[:.](\d{2}))?\s*(am|pm)?$/);
  if (!m || (!m[2] && !m[3])) return '';
  let h = Number(m[1]);
  const min = Number(m[2] || 0);
  if (m[3]) {
    if (h < 1 || h > 12) return '';
    h = (h % 12) + (m[3] === 'pm' ? 12 : 0);
  }
  return h < 24 && min < 60 ? String(h).padStart(2, '0') + ':' + String(min).padStart(2, '0') : '';
}

const byTime = list => [...list].sort((a, b) => a.time.localeCompare(b.time));

// One scene per line: "12 Kitchen argument 9:30am" (separators , | - optional)
function parseScenes(text) {
  const scenes = [], skipped = [];
  for (const line of clean(text).split('\n').map(clean).filter(Boolean)) {
    const m = line.match(/^(?:sc(?:ene)?\.?\s*)?(\d+[a-z]?)[\s,|.):-]+(.+?)[\s,|@-]+(\d{1,2}(?:[:.]\d{2})?\s*(?:am|pm)?)$/i);
    const time = m ? toTime(m[3]) : '';
    if (time) scenes.push({ no: m[1], desc: m[2], time });
    else skipped.push(line);
  }
  return { scenes, skipped };
}

// Share link data: UTF-8 safe, URL safe
function encode(sheet) {
  const bytes = new TextEncoder().encode(JSON.stringify(sheet));
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

// Never trust stored or shared data: force the shape
function normalise(d) {
  const rows = (list, keys) => (Array.isArray(list) ? list : []).map(r =>
    Object.fromEntries(keys.map(k => [k, clean(r && r[k])])));
  return {
    date: clean(d?.date), location: clean(d?.location), call: clean(d?.call),
    scenes: rows(d?.scenes, ['no', 'desc', 'time']),
    cast: rows(d?.cast, ['name', 'role', 'time'])
  };
}

function decode(str) {
  const bin = atob(str.replace(/-/g, '+').replace(/_/g, '/'));
  return normalise(JSON.parse(new TextDecoder().decode(Uint8Array.from(bin, c => c.charCodeAt(0)))));
}

if (typeof module !== 'undefined') module.exports = { toTime, byTime, parseScenes, encode, decode, normalise };