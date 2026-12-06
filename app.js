/* Notizen – Prototyp
   Speichert alles nur in diesem Browser auf diesem Gerät (IndexedDB).
   Nichts wird ins Internet geschickt. */
'use strict';

// ---------- Grundwerte ----------
const RUBRIKEN_START = ['Film', 'Atelier', 'Tagebuch', 'Projekte', 'Ausstellungen'];
const PASTELL = { Film: '#DCE4EE', Atelier: '#EEE2D8', Tagebuch: '#E4DDEE', Projekte: '#EEE9D6', Ausstellungen: '#EEDDE3' };
const PASTELL_REST = ['#E2E6EE', '#EEE6DF', '#E9E2EC', '#ECE9DD', '#E6E1DA'];
const STOP = new Set(('der die das den dem des ein eine einer eines einem einen und oder aber mit ohne wie was wer wo wann ' +
  'warum weil dass als auch nur noch schon sehr mehr dann denn doch nicht kein keine ich du er sie es wir ihr man sein ' +
  'seine ihre mein meine dein deine hier dort heute morgen gestern immer wieder alles nichts etwas viel viele zum zur ' +
  'vom beim im am an auf aus bei bis durch für gegen in nach seit über um unter von vor zu zwischen so ja nein ' +
  'dieser diese dieses jeder jede jedes wenn ob also eigentlich vielleicht ganz erst einmal mal bitte danke ' +
  'januar februar märz april juni juli august september oktober november dezember montag dienstag mittwoch donnerstag freitag samstag sonntag').split(' '));

const ICON = {
  plus: '<path d="M12 5v14M5 12h14"/>',
  more: '<circle cx="5" cy="12" r="1.2" class="f"/><circle cx="12" cy="12" r="1.2"/><circle cx="19" cy="12" r="1.2"/>',
  back: '<path d="M15 5l-7 7 7 7"/>',
  print: '<path d="M7 9V3h10v6M7 17H4v-7h16v7h-3M7 14h10v7H7z"/>',
  edit: '<path d="M4 20h4L19 9l-4-4L4 16zM13 7l4 4"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  ok: '<path d="M5 12l5 5L19 7"/>',
  cam: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
  pics: '<rect x="3" y="5" width="18" height="14" rx="1"/><path d="M3 16l5-5 4 4 3-3 6 6"/><circle cx="16" cy="9" r="1.5"/>',
  rot: '<path d="M4 12a8 8 0 1 0 2.5-5.8M4 4v4h4"/>',
  crop: '<path d="M6 2v16h16M2 6h16v16"/>',
  play: '<path d="M8 5l11 7-11 7z"/>',
  pause: '<path d="M8 5v14M16 5v14"/>',
  stop: '<rect x="6" y="6" width="12" height="12" rx="1"/>',
  undo: '<path d="M9 14L4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>',
  search: '<circle cx="10" cy="10" r="7"/><path d="M21 21l-6-6"/>',
  grid: '<rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><rect x="14" y="14" width="6" height="6" rx="1"/>',
  list: '<path d="M9 6h11M9 12h11M9 18h11M5 6v.01M5 12v.01M5 18v.01"/>',
  settings: '<path d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 0 0 2.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 0 0 1.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 0 0-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 0 0-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 0 0-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 0 0-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 0 0 1.066-2.573c-.94-1.543.826-3.31 2.37-2.37 1 .608 2.296.07 2.572-1.065z"/><circle cx="12" cy="12" r="3"/>',
  chevL: '<path d="M15 6l-6 6 6 6"/>',
  chevR: '<path d="M9 6l6 6-6 6"/>',
  chevD: '<path d="M6 9l6 6 6-6"/>',
  chevU: '<path d="M6 15l6-6 6 6"/>',
  arrowD: '<path d="M12 5v14M18 13l-6 6M6 13l6 6"/>',
  arrowU: '<path d="M12 19V5M18 11l-6-6M6 11l6-6"/>',
  filter: '<path d="M4 4h16v2.172a2 2 0 0 1-.586 1.414L15 12v7l-6 2v-8.5L4.52 7.572A2 2 0 0 1 4 6.227V4z"/>',
  pencil: '<path d="M4 20h4L18.5 9.5a2.828 2.828 0 1 0-4-4L4 16v4"/><path d="M13.5 6.5l4 4"/>',
  txt: '<path d="M4 4h4M4 4v4M20 4h-4M20 4v4M4 20h4M4 20v-4M20 20h-4M20 20v-4M8 9h8M8 12h8M8 15h5"/>',
};
const ic = (n, c = '') => `<svg class="ic ${c}" viewBox="0 0 24 24" aria-hidden="true">${ICON[n]}</svg>`;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const fmtTag = d => new Date(d).toLocaleDateString('de-CH', { day: 'numeric', month: 'long', year: 'numeric' });
const fmtKurz = d => { const x = new Date(d), z = v => String(v).padStart(2, '0'); return `${z(x.getDate())}.${z(x.getMonth() + 1)}.${z(x.getFullYear() % 100)}`; };
const fmtMonat = d => new Date(d).toLocaleDateString('de-CH', { month: 'long', year: 'numeric' });
const $ = s => document.querySelector(s);
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

// ---------- Speicher im Browser ----------
const DB = {
  db: null,
  open() {
    return new Promise((res, rej) => {
      const r = indexedDB.open('notizen-prototyp', 1);
      r.onupgradeneeded = () => {
        const d = r.result;
        d.createObjectStore('notes', { keyPath: 'id' });
        d.createObjectStore('blobs', { keyPath: 'id' });
        d.createObjectStore('meta', { keyPath: 'k' });
      };
      r.onsuccess = () => { this.db = r.result; res(); };
      r.onerror = () => rej(r.error);
    });
  },
  req(store, fn, mode = 'readonly') {
    return new Promise((res, rej) => {
      if (!this.db) return res(undefined);
      const t = this.db.transaction(store, mode); const q = fn(t.objectStore(store));
      t.oncomplete = () => res(q && q.result); t.onerror = () => rej(t.error);
    });
  },
  all(store) { return this.req(store, s => s.getAll()); },
  get(store, key) { return this.req(store, s => s.get(key)); },
  put(store, items) { return this.req(store, s => { (Array.isArray(items) ? items : [items]).forEach(i => s.put(i)); }, 'readwrite'); },
  del(store, keys) { return this.req(store, s => { (Array.isArray(keys) ? keys : [keys]).forEach(k => s.delete(k)); }, 'readwrite'); },
};
const nurDaten = n => { const o = {}; for (const k in n) if (k[0] !== '_') o[k] = n[k]; return o; };

// ---------- Zustand ----------
const S = {
  notes: [], byId: new Map(), rubriken: [...RUBRIKEN_START],
  q: '', rub: null, limit: 80, homeScroll: 0,
  sheet: null, edit: null, lb: null, tagInput: false, newRub: false, delConfirm: false,
  print: Object.assign({ fmt: 'A4', schrift: 'klein', bild: 'klein', np: false }, JSON.parse(localStorage.getItem('druck') || '{}')),
  look: Object.assign({ theme: 'auto', start: 'liste', ansicht: 'liste', erinnern: 'an', sort: { by: 'erstellt', dir: 'desc' } }, JSON.parse(localStorage.getItem('notizen-look') || '{}')),
  filter: { rubriken: [], tags: [], mit: [], jahre: [], zeit: null, offen: false }, sucheOffen: false, sortOffen: false, tagsOffen: false, umb: null, loeschFrage: null,
  urls: new Map(), lastSearchMs: null, speicherHinweis: '', rec: null, foto: null, player: null, notizUndo: null, geloescht: null,
};

// ---------- Rubriken, Schlagwörter, Verwandtes ----------
function parseTitel(t) {
  const m = String(t || '').match(/^\s*([\p{L}]+)\s*[.:]\s+(.+)$/u);
  if (!m) return null;
  return { wort: m[1][0].toUpperCase() + m[1].slice(1).toLowerCase(), rest: m[2].trim() };
}
const rubrikName = w => S.rubriken.find(r => norm(r) === norm(w));
function anzeigeTitel(n) {
  const p = parseTitel(n.title);
  if (p && n.rubrik && norm(p.wort) === norm(n.rubrik)) return p.rest;
  if (n.title && n.title.trim()) return n.title.trim();
  const erste = mdText(n.text).trim().split('\n')[0];
  return erste ? (erste.length > 60 ? erste.slice(0, 60) + ' …' : erste) : 'Ohne Titel';
}
function woerter(s) {
  return (String(s || '').match(/[\p{L}]{4,}/gu) || []);
}
function kandidaten(n) {
  // Deutsche Hauptwörter beginnen mit Grossbuchstaben. Titel zählt doppelt.
  const zaehl = new Map();
  const add = (w, g) => {
    if (w[0] !== w[0].toUpperCase() || w === w.toUpperCase()) return;
    if (STOP.has(w.toLowerCase())) return;
    const name = w[0] + w.slice(1).toLowerCase();
    zaehl.set(name, (zaehl.get(name) || 0) + g);
  };
  const p = parseTitel(n.title);
  woerter(p ? p.rest : n.title).forEach(w => add(w, 2));
  // Am Satzanfang ist auch ein Verb gross geschrieben («Schweigt.»): solche Wörter nur zählen, wenn sie nicht wie ein Verb enden
  mdText(n.text).split(/(?<=[.!?:–-])\s+|\n+/).forEach(satz => {
    const anfang = satz.replace(/^[^\p{L}]+/u, ''); woerter(satz).forEach((w, i) => { if (i === 0 && anfang.startsWith(w) && /(t|st|en|te|ten)$/.test(w) && !/(ung|heit|keit|schaft|nis)$/.test(w)) return; add(w, 1); });
  });
  return zaehl;
}
function alleTags() {
  const m = new Map();
  for (const n of S.notes) for (const t of n.tags || []) m.set(norm(t), t);
  return m;
}
function aehnlich(a, b) {
  a = norm(a); b = norm(b);
  if (a === b) return true;
  const k = Math.min(a.length, b.length);
  return k >= 5 && (a.startsWith(b) || b.startsWith(a)) && Math.abs(a.length - b.length) <= 3;
}
function vorschlaege(n) {
  const vorhanden = alleTags();
  const schon = new Set((n.tags || []).map(norm));
  const nein = new Set((n.abgelehnt || []).map(norm));
  const out = []; const gesehen = new Set();
  const nimm = t => { const k = norm(t); if (schon.has(k) || nein.has(k) || gesehen.has(k)) return; gesehen.add(k); out.push(t); };
  // 1. Vorhandene Schlagwörter haben Vorrang
  const inhalt = norm(n.title + ' ' + mdText(n.text));
  for (const [k, t] of vorhanden) if (new RegExp('(^|[^a-z])' + k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).test(inhalt)) nimm(t);
  // 2. Hauptwörter aus der Notiz; ähnliche werden auf vorhandene Schlagwörter umgelenkt
  const kand = [...kandidaten(n)].sort((a, b) => b[1] - a[1]);
  for (const [w] of kand) {
    if (out.length >= 4) break;
    let ziel = w;
    for (const t of vorhanden.values()) if (aehnlich(t, w)) { ziel = t; break; }
    nimm(ziel);
  }
  return out.slice(0, 4);
}
function rubrikVorschlag(n) {
  if (n.rubrik || n.rubrikNein) return null;
  const p = parseTitel(n.title);
  if (p && p.wort.length <= 16) return p.wort;
  if (/^\s*(19|20)\d\d\b/.test(n.title || '')) return 'Tagebuch';
  return null;
}
function index(n) {
  n._s = norm([n.title, mdText(n.text), (n.tags || []).join(' '), n.rubrik || '', (n.bilder || []).map(b => (b.u || '') + ' ' + (b.x || '')).join(' ')].join(' '));
  n._w = new Map();
  for (const w of kandidaten(n).keys()) n._w.set(w.toLowerCase(), w);
  for (const t of n.tags || []) n._w.set(t.toLowerCase(), t);
}
function verwandte(n) {
  const tags = new Set((n.tags || []).map(t => t.toLowerCase()));
  const res = [];
  for (const o of S.notes) {
    if (o.id === n.id) continue;
    let p = 0; const gemeinsam = [];
    for (const t of o.tags || []) if (tags.has(t.toLowerCase())) { p += 3; gemeinsam.push(t); }
    for (const [k, w] of o._w) if (n._w.has(k) && !tags.has(k)) { p += 1; gemeinsam.push(w); }
    if (n.rubrik && o.rubrik === n.rubrik) p += .5;
    if (p >= 2) res.push({ o, p, gemeinsam: [...new Set(gemeinsam)].slice(0, 3) });
  }
  return res.sort((a, b) => b.p - a.p || b.o.created - a.o.created).slice(0, 3);
}
function farbe(n) {
  if (n.rubrik && PASTELL[n.rubrik]) return PASTELL[n.rubrik];
  let h = 0; for (const c of n.id) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return PASTELL_REST[h % PASTELL_REST.length];
}

// ---------- Bilder ----------
function bildUrl(b, gross) {
  if (b.full) return gross ? b.full : b.thumb;
  const id = gross ? b.b : b.t;
  return S.urls.get(id) || '';
}
async function blobUrlsLaden(n) {
  const ids = (n.bilder || []).flatMap(b => [b.b, b.t]).concat((n.audio || []).map(a => a.a));
  for (const id of ids) {
    if (!id || S.urls.has(id)) continue;
    const r = await DB.get('blobs', id);
    if (r) S.urls.set(id, URL.createObjectURL(r.blob));
  }
}
async function verkleinern(file, max, q) {
  const bmp = await createImageBitmap(file);
  const f = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const c = document.createElement('canvas');
  c.width = Math.round(bmp.width * f); c.height = Math.round(bmp.height * f);
  c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
  return new Promise(r => c.toBlob(r, 'image/jpeg', q));
}
const thumb = n => {
  const b = (n.bilder || []).find(x => x.tb) || (n.bilder || [])[0];
  const u = b && bildUrl(b, false);
  return u ? `<span class="th"><img src="${esc(u)}" alt="" loading="lazy"></span>`
    : `<span class="th" style="background:${farbe(n)}"></span>`;
};

// ---------- Laden ----------
async function start() {
  try { await DB.open(); } catch (e) { S.speicherHinweis = 'Dieser Browser erlaubt kein Speichern. Änderungen gehen beim Neuladen verloren.'; }
  try { navigator.storage && navigator.storage.persist && navigator.storage.persist(); } catch (e) { }
  let notes = (await DB.all('notes')) || [];
  const sam = await DB.get('meta', 'sammlungen'); S.sammlungen = (sam && sam.v) || [];
  const meta = await DB.get('meta', 'rubriken');
  if (meta) S.rubriken = meta.v;
  const seeded = await DB.get('meta', 'startnotizen');
  if (!seeded) notes = notes.concat(await startnotizenLaden());
  else if (window.STARTNOTIZEN) {
    // Bilder der Startnotizen auf die eingebettete Fassung umstellen (nötig zum Bearbeiten ohne Server)
    const neu = new Map(window.STARTNOTIZEN.map(a => [a.id, a]));
    const geaendert = [];
    for (const n of notes) {
      const a = neu.get(n.id); if (!a || !n.bilder) continue;
      let anders = false;
      n.bilder = n.bilder.map((b, i) => {
        if (b.full && !b.full.startsWith('data:') && a.bilder[i]) { anders = true; return a.bilder[i]; }
        if (b.o && b.o.full && !b.o.full.startsWith('data:') && a.bilder[i]) { anders = true; return Object.assign({}, b, { o: a.bilder[i] }); }
        return b;
      });
      if (anders) geaendert.push(n);
    }
    if (geaendert.length) await DB.put('notes', geaendert.map(nurDaten));
  }
  setNotes(notes);
  for (const n of S.notes) if ((n.bilder || []).some(b => b.b) || (n.audio || []).length) await blobUrlsLaden(n);
  window.addEventListener('popstate', e => { S.route = (e.state && e.state.r) || '#/'; routeGeaendert(); });
  S.routeFn = () => {
    const p = teile(); if (S.notizUndo && !(p[0] === 'n' && p[1] === S.notizUndo.id)) {
      // Gelöschte Tonaufnahmen erst endgültig entfernen, wenn «Rückgängig» nicht mehr geht.
      const u = S.notizUndo, n = S.byId.get(u.id), da = new Set(((n && n.audio) || []).map(a => a.a));
      const weg = (u.daten.audio || []).map(a => a.a).filter(x => x && !da.has(x));
      if (weg.length) DB.del('blobs', weg).catch(() => { });
      S.notizUndo = null;
    }
    if (S.geloescht && p.length) S.geloescht = null;
    S.sheet = null; S.tagInput = false; S.newRub = false; S.delConfirm = false; S.foto = null;
    if (S.player) { S.player.audio.pause(); S.player = null; } render(); };
  // Startansicht (Einstellungen): Übersicht, Bilder, gleich schreiben oder gleich sprechen.
  const sa = S.look.start;
  if (sa === 'bilder') S.look.ansicht = 'bilder'; else if (sa === 'liste') S.look.ansicht = 'liste';
  render();
  if (sa === 'schreiben') geh('#/neu');
  else if (sa === 'sprechen') aufnahmeStarten('neu');
}
async function startnotizenLaden() {
  try {
    // Die Startnotizen stehen in daten/startnotizen.js (funktioniert auch ohne Server, per Doppelklick)
    const arr = window.STARTNOTIZEN || [];
    const notes = arr.map(a => {
      const n = { id: a.id, created: a.created, updated: a.created, title: a.title, text: a.text || '', bilder: a.bilder || [],
        tags: [], abgelehnt: [], rubrik: null, quelle: a.quelle };
      const p = parseTitel(n.title); const r2 = p && rubrikName(p.wort);
      if (r2) n.rubrik = r2;
      return n;
    });
    await DB.put('notes', notes);
    await DB.put('meta', { k: 'startnotizen', v: true });
    return notes;
  } catch (e) { return []; }
}
function setNotes(arr) {
  S.notes = arr.sort((a, b) => b.created - a.created);
  S.byId = new Map(S.notes.map(n => [n.id, n]));
  S.notes.forEach(index);
  for (const n of S.notes) if (n.rubrik && !S.rubriken.includes(n.rubrik)) S.rubriken.push(n.rubrik);
}
async function speichern(n) {
  index(n);
  if (!S.byId.has(n.id)) { S.notes.push(n); S.byId.set(n.id, n); }
  S.notes.sort((a, b) => b.created - a.created);
  await DB.put('notes', nurDaten(n));
}
async function rubrikenSpeichern() { await DB.put('meta', { k: 'rubriken', v: S.rubriken }); }

// ---------- Navigation ----------
// Die Adresse oben bleibt immer gleich. Wechselt sie (z.B. #/neu), fragt das iPhone
// in der Home-Bildschirm-App jedes Mal neu nach dem Mikrofon. Darum merkt sich die App
// die aktuelle Seite selbst (S.route) statt in der Adresse.
const ADRESSE = location.pathname + location.search;
S.route = location.hash || '#/';
history.replaceState({ r: S.route }, '', ADRESSE);
const teile = () => (S.route.slice(1) || '/').split('/').filter(Boolean).map(decodeURIComponent);
function routeGeaendert() { if (S.routeFn) S.routeFn(); }
function geh(h) { S.route = h; S.hatteNavigation = true; history.pushState({ r: h }, '', ADRESSE); routeGeaendert(); }
function ersetze(h) { S.route = h; history.replaceState({ r: h }, '', ADRESSE); routeGeaendert(); }
function zurueck(fallback = '#/') {
  if (S.hatteNavigation && history.state && history.state.r !== '#/') history.back(); else ersetze(fallback);
}

// ---------- Darstellung ----------
function render() {
  const p = teile();
  const app = $('#app');
  let html = '';
  if (p[0] === 'n' && S.byId.has(p[1])) html = viewNotiz(S.byId.get(p[1]));
  else if (p[0] === 'e' && S.byId.has(p[1])) html = viewEdit(p[1]);
  else if (p[0] === 'neu') html = viewEdit(null);
  else if (p[0] === 'druck') html = viewDruck(p);
  else if (p[0] === 'filter') html = viewFilter();
  else if (p[0] === 'einstellungen') html = viewEinstellungen(p[1]);
  else html = viewHome();
  app.innerHTML = html + sheetHtml() + lbHtml() + recHtml() + fotoHtml();
  nachRender(p);
}
function nachRender(p) {
  if (!p.length) {
    listeRendern();
    const q = $('#q'); if (q) { q.addEventListener('input', () => { S.q = q.value; S.limit = 80; listeRendern(); }); if (S.sucheFokus) { S.sucheFokus = false; q.focus(); } }
    requestAnimationFrame(() => window.scrollTo(0, S.homeScroll));
  } else if (!S.keinScroll) window.scrollTo(0, 0);
  S.keinScroll = false;
  const um = $('#umb'); if (um) { um.focus(); um.addEventListener('keydown', ev => { if (ev.key === 'Enter') { ev.preventDefault(); um.blur(); } });
    um.addEventListener('blur', () => umbenennenFertig(um.value)); }
  if (p[0] === 'druck') vorschauSkalieren();
  if (p[0] === 'filter') zeitBinden();
  if (p[0] === 'e' || p[0] === 'neu') editBinden();
  if (S.foto) fotoBinden();
  const ti = $('#taginp'); if (ti) ti.focus();
  const ri = $('#rubinp'); if (ri) ri.focus();
}

function viewHome() {
  const bub = blasen(), nf = bub.length;
  const ans = S.look.ansicht;
  const eineRubrik = S.filter.rubriken.length === 1 && S.filter.rubriken[0] !== '∅' ? S.filter.rubriken[0] : null;
  return `<div class="view v-home">
    <header class="top">
      <button class="ib" data-act="neu" aria-label="Neue Notiz schreiben">${ic('plus')}</button>
      <span class="grp">
        <button class="ib" data-act="suche" aria-label="Suchen">${ic('search')}</button>
        <button class="ib fbtn" data-act="go" data-h="#/filter" aria-label="Filter${nf ? `, ${nf} aktiv` : ''}">${ic('filter')}${nf ? `<span class="badge">${nf}</span>` : ''}</button>
        <button class="ib" data-act="ansicht" aria-label="Ansicht wechseln, jetzt ${ans === 'bilder' ? 'Bilder' : 'Liste'}">${ic(ans === 'bilder' ? 'grid' : 'list')}</button>
        <button class="ib" data-act="go" data-h="#/einstellungen" aria-label="Einstellungen">${ic('settings')}</button>
      </span></header>
    ${S.speicherHinweis ? `<p class="small hint">${esc(S.speicherHinweis)}</p>` : ''}
    ${(() => { const t = sicherungFaellig(); return t === false ? '' : `<div class="erinn"><p class="p">${t === null ? 'Du hast deine Notizen noch nie gesichert.' : `Deine letzte Sicherung ist ${t} Tage alt.`}</p>
      <div class="chips"><button class="btn sm pri" data-act="sichjetzt">Jetzt sichern</button><button class="btn sm" data-act="sichspaeter">Später</button></div></div>`; })()}
    ${S.sucheOffen || S.q ? `<div class="srch"><input id="q" type="search" placeholder="Titel, Text, Schlagwort …" value="${esc(S.q)}" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="search"><button class="txtbtn" data-act="suchezu">Abbrechen</button></div>` : ''}
    ${nf ? `<div class="bubs">${bub.map((x, i) => `<button class="bub" data-act="fweg" data-i="${i}" aria-label="Filter ${esc(x.label)} entfernen">${esc(x.label)} ${ic('x', 'xs')}</button>`).join('')}</div>` : ''}
    ${eineRubrik ? `<div class="rhead"><span class="k" style="margin:0">Rubrik ${esc(eineRubrik)}</span>
      <button class="btn sm" data-act="go" data-h="#/druck/r/${encodeURIComponent(eineRubrik)}">${ic('print')}Rubrik drucken</button></div>` : ''}
    <div id="list"></div>
  </div>
  ${S.geloescht ? `<div class="toast">Notiz «${esc(anzeigeTitel(S.geloescht.note))}» gelöscht<button data-act="gundo">Rückgängig</button></div>` : ''}
  <div class="dock">
    <label class="dk">${ic('cam')}Foto<input type="file" accept="image/*" capture="environment" data-neu="foto"></label>
    <button class="dk mic" data-act="rec" data-v="neu" aria-label="Sprechen">${ic('mic')}</button>
    <label class="dk">${ic('pics')}Upload<input type="file" accept="image/*" multiple data-neu="bilder"></label>
  </div>`;
}

// ---------- Filter und Sortieren (wie in der Buch-App) ----------
const SORTS = [['erstellt', 'Erstellt'], ['bearbeitet', 'Zuletzt bearbeitet'], ['titel', 'Titel'], ['rubrik', 'Rubrik']];
const MIT = [['fotos', 'Mit Fotos'], ['ton', 'Mit Ton'], ['text', 'Nur Text']];
const jahrVon = n => String(new Date(n.created).getFullYear());
// Zeitraum: Monate als Zahl (Jahr * 12 + Monat), damit die Skala Monat für Monat geht
const monatVon = t => { const d = new Date(t); return d.getFullYear() * 12 + d.getMonth(); };
const MONATE_K = ['Jan.', 'Feb.', 'März', 'Apr.', 'Mai', 'Juni', 'Juli', 'Aug.', 'Sept.', 'Okt.', 'Nov.', 'Dez.'];
const monatText = m => `${MONATE_K[m % 12]} ${Math.floor(m / 12)}`;
const monatKurz = m => `${String(m % 12 + 1).padStart(2, '0')}.${String(Math.floor(m / 12) % 100).padStart(2, '0')}`;
function zeitGrenzen() {
  if (!S.notes.length) return null;
  let a = Infinity, b = monatVon(Date.now());
  for (const n of S.notes) { const m = monatVon(n.created); if (m < a) a = m; if (m > b) b = m; }
  return [a, b];
}
function lookSpeichern() { localStorage.setItem('notizen-look', JSON.stringify(S.look)); lookAnwenden(); }
function lookAnwenden() {
  const t = S.look.theme; if (t === 'auto') delete document.documentElement.dataset.theme; else document.documentElement.dataset.theme = t;
}
// «Noch offen»: Notizen ohne Rubrik, mit einem Rubrik-Vorschlag, oder noch ganz ohne Schlagwort,
// obwohl die App welche vorschlägt. Wer schon Schlagwörter gesetzt hat, hat sich mit der Notiz befasst.
function nochOffen(n) { return !n.rubrik || !!rubrikVorschlag(n) || (!(n.tags || []).length && vorschlaege(n).length > 0); }
function gefiltert(arr = S.notes) {
  const f = S.filter;
  return arr.filter(n =>
    (!f.rubriken.length || f.rubriken.includes(n.rubrik || '∅')) &&
    (!f.tags.length || (n.tags || []).some(t => f.tags.includes(t))) &&
    (!f.jahre.length || f.jahre.includes(jahrVon(n))) &&
    (!f.zeit || (monatVon(n.created) >= f.zeit[0] && monatVon(n.created) <= f.zeit[1])) &&
    (!f.offen || nochOffen(n)) &&
    (!f.mit.length || f.mit.some(m => m === 'fotos' ? (n.bilder || []).length : m === 'ton' ? (n.audio || []).length
      : !(n.bilder || []).length && !(n.audio || []).length)));
}
function sortiert(arr) {
  const { by, dir } = S.look.sort; const r = dir === 'asc' ? 1 : -1;
  const titel = n => norm(anzeigeTitel(n));
  const f = {
    erstellt: (a, b) => a.created - b.created,
    bearbeitet: (a, b) => (a.updated || a.created) - (b.updated || b.created),
    titel: (a, b) => titel(a).localeCompare(titel(b), 'de'),
    rubrik: (a, b) => (a.rubrik ? 0 : 1) - (b.rubrik ? 0 : 1) || (a.rubrik || '').localeCompare(b.rubrik || '', 'de') || b.created - a.created,
  }[by] || ((a, b) => a.created - b.created);
  return arr.slice().sort((a, b) => by === 'rubrik' ? f(a, b) * (a.rubrik && b.rubrik && a.rubrik !== b.rubrik ? r : 1) : f(a, b) * r);
}
function blasen() {
  const f = S.filter, out = [];
  const sam = (S.sammlungen || []).find(x => filterGleich(x.f, f));
  if (sam && teile()[0] !== 'filter') return [{ g: 'sammlung', label: sam.name }];
  f.rubriken.forEach(v => out.push({ g: 'rubriken', v, label: v === '∅' ? 'Ohne Rubrik' : v }));
  f.tags.forEach(v => out.push({ g: 'tags', v, label: v }));
  f.mit.forEach(v => out.push({ g: 'mit', v, label: MIT.find(m => m[0] === v)[1] }));
  f.jahre.forEach(v => out.push({ g: 'jahre', v, label: v }));
  if (f.offen) out.push({ g: 'offen', label: 'Noch offen' });
  if (f.zeit) out.push({ g: 'zeit', label: f.zeit[0] === f.zeit[1] ? monatKurz(f.zeit[0]) : `${monatKurz(f.zeit[0])} – ${monatKurz(f.zeit[1])}` });
  return out;
}
function tagZahlen(arr = S.notes) {
  const m = new Map(); for (const n of arr) for (const t of n.tags || []) m.set(t, (m.get(t) || 0) + 1);
  return [...m.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'de'));
}
function zaehlText() {
  const n = gefiltert().length, alle = S.notes.length;
  return n === alle ? `Alle ${alle} ${alle === 1 ? 'Notiz' : 'Notizen'}` : `${n} von ${alle} Notizen`;
}
// ---------- Sammlungen: gespeicherte Filter, die sich von selbst füllen ----------
const filterLeer = () => ({ rubriken: [], tags: [], mit: [], jahre: [], zeit: null, offen: false });
const filterKopie = f => JSON.parse(JSON.stringify(f));
const filterGleich = (a, b) => JSON.stringify(Object.assign(filterLeer(), a)) === JSON.stringify(Object.assign(filterLeer(), b));
async function sammlungenSpeichern() { await DB.put('meta', { k: 'sammlungen', v: S.sammlungen }); }
function sammlungHtml(f) {
  const liste = S.sammlungen || [], aktiv = liste.find(x => filterGleich(x.f, f));
  const filterAn = blasen().length > 0;
  let h = '';
  if (liste.length) h += `<div class="fk">Sammlungen</div><div class="chips">${liste.map((x, i) => {
    const on = x === aktiv;
    if (on && S.samWeg === i) return `<span class="ch on">${esc(x.name)}</span><button class="txtbtn" data-act="samweg" data-i="${i}">Wirklich entfernen?</button>`;
    return `<span class="ch${on ? ' on' : ''}" style="padding:0"><button class="sb" data-act="samwahl" data-i="${i}">${esc(x.name)}</button>${on ? `<button class="sb" data-act="samweg" data-i="${i}" aria-label="Sammlung ${esc(x.name)} entfernen">${ic('x', 'xs')}</button>` : ''}</span>`;
  }).join('')}</div>`;
  if (filterAn && !aktiv) h += S.samNeu
    ? `<div class="row" style="margin-top:10px"><input id="saminp" class="umb" placeholder="Name der Sammlung, z.B. Film RENN" enterkeyhint="done" autocomplete="off"></div>`
    : `<div class="chips" style="margin-top:10px"><button class="ch add" data-act="samneu">+ Als Sammlung speichern</button></div>`;
  return h;
}
function viewFilter() {
  const f = S.filter, so = S.look.sort;
  const pfeil = d => ic(d === 'desc' ? 'arrowD' : 'arrowU', 'xs');
  const chip = (g, v, l) => `<button class="ch${f[g].includes(v) ? ' on' : ''}" data-act="fwahl" data-g="${g}" data-v="${esc(v)}">${esc(l)}</button>`;
  const tz = tagZahlen();
  const tagsGezeigt = S.tagsOffen ? tz.map(x => x[0]) : [...new Set([...f.tags, ...tz.slice(0, 8).map(x => x[0])])];
  const rest = tz.length - tagsGezeigt.length;
  const jahre = [...new Set(S.notes.map(jahrVon))].sort().reverse();
  const ohne = S.notes.some(n => !n.rubrik);
  return `<div class="view">
    <header class="top"><button class="txtbtn" data-act="freset">Zurücksetzen</button>
      <button class="txtbtn b" data-act="back">Fertig</button></header>
    <button class="sortbtn" data-act="sortauf" aria-expanded="${S.sortOffen}">
      <span><span class="k">Sortieren</span>${S.sortOffen ? '' : `<span class="sortv">${(SORTS.find(x => x[0] === so.by) || SORTS[0])[1]} ${pfeil(so.dir)}</span>`}</span>${ic(S.sortOffen ? 'chevU' : 'chevD', 'sm')}
    </button>
    ${S.sortOffen ? `<div class="sortlist">${SORTS.map(([k, l]) => `<button class="row" data-act="sort" data-v="${k}"><span${k === so.by ? ' class="b"' : ''}>${l}</span>${k === so.by ? pfeil(so.dir) : ''}</button>`).join('')}</div>` : ''}
    ${sammlungHtml(f)}
    <div class="fk">Aufräumen</div>
    <div class="chips"><button class="ch${f.offen ? ' on' : ''}" data-act="foffen">Noch offen</button></div>
    <p class="small" style="margin-top:8px">Notizen ohne Rubrik oder noch ohne Schlagwort, obwohl die App welche vorschlägt.</p>
    <div class="fk">Rubrik</div>
    <div class="chips">${S.rubriken.map(r => chip('rubriken', r, r)).join('')}${ohne ? chip('rubriken', '∅', 'Ohne Rubrik') : ''}</div>
    ${tz.length ? `<div class="fk">Schlagwörter</div>
    <div class="chips">${tagsGezeigt.map(t => chip('tags', t, t)).join('')}${rest > 0 ? `<button class="ch" data-act="tagsauf">+ ${rest}</button>` : ''}</div>` : ''}
    <div class="fk">Enthält</div>
    <div class="chips">${MIT.map(([v, l]) => chip('mit', v, l)).join('')}</div>
    ${zeitHtml()}
    <div class="foot" id="fzahl">${zaehlText()}</div>
  </div>`;
}

// Skala mit zwei Punkten für den Zeitraum (Erstellungsdatum)
function zeitHtml() {
  const g = zeitGrenzen(); if (!g || g[0] === g[1]) return '';
  const [von, bis] = S.filter.zeit || g;
  return `<div class="fk">Erstellt</div>
    <div class="zeit" id="zeit" data-min="${g[0]}" data-max="${g[1]}">
      <div class="zeit-linie"></div><div class="zeit-wahl" id="zeitwahl"></div>
      <input type="range" id="zvon" min="${g[0]}" max="${g[1]}" step="1" value="${von}" aria-label="Von">
      <input type="range" id="zbis" min="${g[0]}" max="${g[1]}" step="1" value="${bis}" aria-label="Bis">
    </div>
    <div class="zeit-text"><span id="zvont">${monatText(von)}</span><span id="zbist">${monatText(bis)}</span></div>`;
}
function zeitBinden() {
  const box = $('#zeit'); if (!box) return;
  const v = $('#zvon'), b = $('#zbis'), min = +box.dataset.min, max = +box.dataset.max;
  const zeigen = () => {
    const a = +v.value, z = +b.value, w = max - min;
    $('#zeitwahl').style.left = ((a - min) / w * 100) + '%'; $('#zeitwahl').style.right = ((max - z) / w * 100) + '%';
    $('#zvont').textContent = monatText(a); $('#zbist').textContent = monatText(z);
    v.style.zIndex = a >= max - (max - min) * .05 ? 4 : 2; // Liegt «Von» ganz rechts, muss man ihn trotzdem greifen können
  };
  const setzen = e => {
    let a = +v.value, z = +b.value;
    if (a > z) { if (e.target === v) v.value = a = z; else b.value = z = a; }
    S.filter.zeit = a === min && z === max ? null : [a, z];
    zeigen(); const fz = $('#fzahl'); if (fz) fz.textContent = zaehlText(); S.limit = 80; S.homeScroll = 0;
  };
  v.addEventListener('input', setzen); b.addEventListener('input', setzen);
  zeigen();
}

// ---------- Einstellungen ----------
function viewEinstellungen(teil) {
  if (teil === 'rubriken' || teil === 'schlagwoerter') return viewVerwalten(teil);
  if (teil === 'import') return viewImport();
  if (teil === 'anleitung') return viewAnleitung();
  const lk = S.look;
  const seg = (k, opts) => `<div class="seg">${opts.map(([v, l]) => `<button class="${lk[k] === v ? 'on' : ''}" data-act="look" data-k="${k}" data-v="${v}">${l}</button>`).join('')}</div>`;
  const test = S.notes.filter(n => n.test).length;
  return `<div class="view v-einst">
    <header class="top"><button class="ib" data-act="back" aria-label="Zurück">${ic('chevL')}</button>
      <span class="ttl">Einstellungen</span><span class="ib"></span></header>
    <div class="k">Erscheinungsbild</div>
    ${seg('theme', [['auto', 'Automatisch'], ['light', 'Hell'], ['dark', 'Dunkel']])}
    <div class="k mt">Beim Öffnen</div>
    ${seg('start', [['liste', 'Liste'], ['bilder', 'Bilder'], ['schreiben', 'Schreiben'], ['sprechen', 'Sprechen']])}
    <p class="small hint">${lk.start === 'sprechen' ? 'Die App beginnt gleich mit einer Sprachnotiz. Falls das iPhone es nicht erlaubt, tippst du einmal aufs Mikrofon.' : lk.start === 'schreiben' ? 'Die App öffnet gleich eine leere Notiz.' : 'Womit die App beginnt, wenn du sie öffnest.'}</p>
    <div class="k mt">Ordnung</div>
    <button class="row" data-act="go" data-h="#/einstellungen/rubriken"><span>Rubriken verwalten</span>${ic('chevR', 'sm')}</button>
    <button class="row" data-act="go" data-h="#/einstellungen/schlagwoerter"><span>Schlagwörter verwalten</span>${ic('chevR', 'sm')}</button>
    <div class="k mt">Hilfe</div>
    <button class="row" data-act="go" data-h="#/einstellungen/anleitung"><span>Anleitung</span>${ic('chevR', 'sm')}</button>
    <div class="k mt">Importieren</div>
    <button class="row" data-act="go" data-h="#/einstellungen/import"><span>Aus Apple Notizen importieren</span>${ic('chevR', 'sm')}</button>
    ${sicherungHtml()}
    <div class="k mt">Testen</div>
    <button class="row" data-act="testneu"><span class="rowt"><span>1000 Test-Notizen erzeugen</span><span class="small">erfunden, zum Prüfen der Geschwindigkeit</span></span></button>
    ${test ? `<button class="row" data-act="testweg"><span>Test-Notizen entfernen</span><span class="small">${test}</span></button>` : ''}
    <div class="k mt">Daten</div>
    <button class="row" data-act="reset"><span class="rowt"><span>${S.resetFrage ? 'Wirklich alle Notizen löschen?' : 'Alles zurücksetzen'}</span><span class="small">löscht alle Notizen auf diesem Gerät</span></span></button>
    <div class="foot">${S.notes.length} ${S.notes.length === 1 ? 'Notiz' : 'Notizen'} · nur auf diesem Gerät gespeichert</div>
  </div>`;
}
function viewVerwalten(teil) {
  const rub = teil === 'rubriken';
  const liste = rub ? S.rubriken.map(r => [r, S.notes.filter(n => n.rubrik === r).length]) : tagZahlen();
  const art = rub ? 'rub' : 'tag';
  const zeile = ([name, z]) => {
    if (S.umb && S.umb.art === art && S.umb.alt === name)
      return `<div class="row"><input id="umb" class="umb" value="${esc(name)}" enterkeyhint="done" autocomplete="off"></div>`;
    const frage = S.loeschFrage && S.loeschFrage.art === art && S.loeschFrage.name === name;
    return `<div class="row"><button class="lnk" data-act="umb" data-k="${art}" data-v="${esc(name)}" aria-label="${esc(name)} umbenennen">${esc(name)}${z ? ` · ${z}` : ''} ${ic('pencil', 'xs')}</button>
      <button class="${frage ? 'txtbtn' : 'ib'}" data-act="verwaltweg" data-k="${art}" data-v="${esc(name)}" aria-label="${esc(name)} entfernen">${frage ? 'Wirklich entfernen?' : ic('x', 'sm')}</button></div>`;
  };
  const neu = S.umb && S.umb.art === art && S.umb.alt === null;
  return `<div class="view v-einst">
    <header class="top"><button class="ib" data-act="back" aria-label="Zurück">${ic('chevL')}</button>
      <span class="ttl">${rub ? 'Rubriken' : 'Schlagwörter'}</span><span class="ib"></span></header>
    <p class="p hint">${rub ? 'Eine Rubrik sagt, was für eine Art Notiz es ist, z.B. Film, Tagebuch oder Atelier. Jede Notiz hat höchstens eine. Mit dem Stift benennst du eine Rubrik um. Sie ändert sich dann bei allen Notizen, die sie haben. Gibst du den Namen einer anderen Rubrik ein, werden beide zusammengelegt.'
      : 'Ein Schlagwort sagt, worum es geht, z.B. Bahnhof, Hände oder Licht. Eine Notiz kann viele haben. Mit dem Stift benennst du ein Schlagwort um. Gibst du den Namen eines anderen Schlagworts ein, werden beide zusammengelegt. Ein entferntes Schlagwort schlägt die App bei diesen Notizen nicht mehr vor.'}</p>
    ${liste.length ? liste.map(zeile).join('') : `<p class="empty">${rub ? 'Noch keine Rubriken.' : 'Noch keine Schlagwörter. Die App schlägt sie bei jeder Notiz vor.'}</p>`}
    ${rub ? (neu ? `<div class="row"><input id="umb" class="umb" value="" placeholder="Neue Rubrik" enterkeyhint="done" autocomplete="off"></div>`
      : `<div class="chips mt"><button class="ch add" data-act="umb" data-k="rub" data-v="">+ Neue Rubrik</button></div>`) : ''}
  </div>`;
}
async function umbenennenFertig(wert) {
  const u = S.umb; if (!u) return; S.umb = null;
  const neu = wert.trim();
  if (neu && neu !== u.alt) {
    const geaendert = [];
    if (u.art === 'rub') {
      const ziel = S.rubriken.find(r => r !== u.alt && norm(r) === norm(neu)) || neu;
      if (u.alt === null) { if (!S.rubriken.includes(ziel)) S.rubriken.push(ziel); }
      else {
        S.rubriken = S.rubriken.map(r => r === u.alt ? ziel : r).filter((r, i, a) => a.indexOf(r) === i);
        for (const n of S.notes) if (n.rubrik === u.alt) { n.rubrik = ziel; geaendert.push(n); }
        S.filter.rubriken = [...new Set(S.filter.rubriken.map(r => r === u.alt ? ziel : r))];
      }
      await rubrikenSpeichern();
    } else {
      const ziel = tagZahlen().map(x => x[0]).find(t => t !== u.alt && norm(t) === norm(neu)) || neu;
      for (const n of S.notes) if ((n.tags || []).includes(u.alt)) { n.tags = [...new Set(n.tags.map(t => t === u.alt ? ziel : t))]; geaendert.push(n); }
      S.filter.tags = [...new Set(S.filter.tags.map(t => t === u.alt ? ziel : t))];
    }
    for (const n of geaendert) index(n);
    if (geaendert.length) await DB.put('notes', geaendert.map(nurDaten));
  }
  S.keinScroll = true; render();
}
async function verwaltenEntfernen(art, name) {
  if (!S.loeschFrage || S.loeschFrage.art !== art || S.loeschFrage.name !== name) { S.loeschFrage = { art, name }; S.keinScroll = true; render(); return; }
  S.loeschFrage = null;
  const geaendert = [];
  if (art === 'rub') {
    S.rubriken = S.rubriken.filter(r => r !== name); await rubrikenSpeichern();
    for (const n of S.notes) if (n.rubrik === name) { n.rubrik = null; n.rubrikNein = true; geaendert.push(n); }
    S.filter.rubriken = S.filter.rubriken.filter(r => r !== name);
  } else {
    for (const n of S.notes) if ((n.tags || []).includes(name)) { n.tags = n.tags.filter(t => t !== name); n.abgelehnt = [...new Set((n.abgelehnt || []).concat(name))]; geaendert.push(n); }
    S.filter.tags = S.filter.tags.filter(t => t !== name);
  }
  for (const n of geaendert) index(n);
  if (geaendert.length) await DB.put('notes', geaendert.map(nurDaten));
  S.keinScroll = true; render();
}

function treffer() {
  const t0 = performance.now();
  let arr = gefiltert();
  const w = norm(S.q).split(/\s+/).filter(Boolean);
  if (w.length) arr = arr.filter(n => w.every(x => n._s.includes(x)));
  S.lastSearchMs = w.length ? performance.now() - t0 : null;
  return sortiert(arr);
}
function listeRendern() {
  const el = $('#list'); if (!el) return;
  const arr = treffer();
  const so = S.look.sort;
  const filterAktiv = S.q || blasen().length;
  // Anzahl nur, wenn ein Filter oder eine Suche aktiv ist. Sortieren gibt es nur noch in der Filter-Seite.
  const zahl = arr.length === 1 ? '1 Notiz' : `${arr.length} Notizen`;
  let html = filterAktiv && arr.length ? `<div class="k cnt"><span>${zahl}</span><button class="pdfbtn" data-act="go" data-h="#/druck/a">${ic('print', 'inl')} Als PDF</button></div>` : '';
  if (!arr.length) {
    html += filterAktiv ? `<p class="empty">Nichts gefunden.</p>${blasen().length ? '<p style="text-align:center"><button class="btn sm" data-act="freset">Filter zurücksetzen</button></p>' : ''}`
      : `<p class="empty">Noch keine Notizen.<br><br>Unten sprechen, fotografieren oder Upload wählen.<br>Oben + zum Schreiben.</p>`;
    el.innerHTML = html; return;
  }
  if (S.look.ansicht === 'bilder') {
    // Bilder-Ansicht: alle Fotos der Notizen, 3 pro Reihe. Antippen öffnet die Notiz.
    // Jedes Bild nur einmal, auch wenn es in mehreren Notizen vorkommt. Nach Datum sortiert zählt die neueste Verwendung.
    const datum = n => so.by === 'bearbeitet' ? (n.updated || n.created) : n.created;
    const nachDatum = so.by === 'erstellt' || so.by === 'bearbeitet';
    const proBild = new Map();
    for (const n of arr) for (const b of n.bilder || []) {
      const k = b.b || b.full || b.url || Math.random(); const da = proBild.get(k);
      if (!da) proBild.set(k, { n, b }); else if (nachDatum && datum(n) > datum(da.n)) proBild.set(k, { n, b });
    }
    let kacheln = [...proBild.values()];
    if (nachDatum) kacheln.sort((x, y) => (datum(y.n) - datum(x.n)) * (so.dir === 'asc' ? -1 : 1));
    if (!kacheln.length) { el.innerHTML = html + `<p class="empty">In diesen Notizen gibt es noch keine Fotos.</p>`; return; }
    const grenze = S.limit * 2;
    html += `<div class="kacheln">${kacheln.slice(0, grenze).map(({ n, b }) => `<button class="kachel" data-act="go" data-h="#/n/${encodeURIComponent(n.id)}" aria-label="${esc(anzeigeTitel(n))}"><img src="${esc(bildUrl(b, false))}" alt="" loading="lazy"></button>`).join('')}</div>`;
    if (kacheln.length > grenze) html += `<div class="more" id="more"></div>`;
  } else {
    let gruppe = '';
    const gruppeVon = n => so.by === 'erstellt' ? fmtMonat(n.created) : so.by === 'bearbeitet' ? fmtMonat(n.updated || n.created)
      : so.by === 'rubrik' ? (n.rubrik || 'Ohne Rubrik') : '';
    for (const n of arr.slice(0, S.limit)) {
      const g = gruppeVon(n);
      if (g && g !== gruppe) { html += `<div class="k month">${esc(g)}</div>`; gruppe = g; }
      const ex = mdText(n.text).replace(/\s+/g, ' ').trim();
      html += `<button class="nit" data-act="go" data-h="#/n/${encodeURIComponent(n.id)}">${thumb(n)}
        <span class="nit-t"><b>${esc(anzeigeTitel(n))}</b>${ex ? `<span class="ex">${esc(ex)}</span>` : ''}
        <span class="meta">${n.rubrik ? esc(n.rubrik) + ' · ' : ''}${esc(fmtKurz(n.created))}${n.bilder && n.bilder.length ? ` · ${n.bilder.length} ${n.bilder.length === 1 ? 'Bild' : 'Bilder'}` : ''}</span></span></button>`;
    }
    if (arr.length > S.limit) html += `<div class="more" id="more"></div>`;
  }
  el.innerHTML = html;
  const more = $('#more');
  if (more) new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); S.limit += 200; listeRendern(); } }, { rootMargin: '600px' }).observe(more);
}

// ---------- Bilder im Text ----------
// Jedes Bild hat seine Stelle im Text: p = Anzahl Zeichen davor. Bilder ohne Stelle (ältere Notizen) stehen am Schluss.
// Der Text selbst bleibt ganz normaler Text, so funktionieren Suche, Vorschläge und Sicherung wie bisher.
// u = Bildunterschrift, x = Abschrift (erkannter Text, gehört zum Bild), tb = Titelbild für die Übersicht.
const bildStelle = (b, len) => Math.max(0, Math.min(len, b.p == null ? len : b.p));
const bkey = b => b.b || b.url || b.full;
function abschnitte(text, bilder) {
  text = text || ''; const len = text.length;
  const stellen = [...new Set(bilder.map(b => bildStelle(b, len)))].sort((a, b) => a - b);
  const segs = [], starts = [], gruppen = [];
  let von = 0;
  const teil = bis => { const roh = text.slice(von, bis); const vorne = roh.match(/^\n*/)[0].length; starts.push(von + vorne); segs.push(roh.replace(/^\n+|\n+$/g, '')); };
  for (const st of stellen) {
    teil(st); von = st;
    gruppen.push(bilder.map((b, i) => i).filter(i => bildStelle(bilder[i], len) === st));
  }
  teil(len);
  return { segs, starts, gruppen };
}
function zusammensetzen(segs, gruppen, bilder) {
  let text = segs[0] || ''; const neu = bilder.slice();
  gruppen.forEach((g, i) => {
    const p = text.length;
    g.forEach(j => { if (neu[j].p !== p) neu[j] = Object.assign({}, neu[j], { p }); });
    const s = segs[i + 1] || '';
    if (s) text += (text ? '\n\n' : '') + s;
  });
  return { text, bilder: neu };
}
// Text an einer Stelle einfügen; Bilder dahinter rutschen mit, Bilder an der Stelle bleiben davor.
function textEinfuegen(e, stelle, neu) {
  const len = e.text.length;
  const vor = e.text.slice(0, stelle).replace(/\s+$/, ''), rest = e.text.slice(stelle), nach = rest.replace(/^\s+/, '');
  const w = rest.length - nach.length;
  const ende = vor.length + (vor ? 2 : 0) + neu.length;
  e.bilder = e.bilder.map(b => {
    const p = bildStelle(b, len);
    const q = p <= stelle ? Math.min(p, vor.length) : nach ? ende + 2 + Math.max(0, p - stelle - w) : ende;
    return q === b.p ? b : Object.assign({}, b, { p: q });
  });
  e.audio = (e.audio || []).map(a => {
    const p = bildStelle(a, len);
    const q = p <= stelle ? Math.min(p, vor.length) : nach ? ende + 2 + Math.max(0, p - stelle - w) : ende;
    return q === a.p ? a : Object.assign({}, a, { p: q });
  });
  e.text = vor + (vor ? '\n\n' : '') + neu + (nach ? '\n\n' + nach : '');
}
const absaetze = t => (t || '').split(/\n{2,}/).filter(x => x.trim()).map(x => `<p>${esc(x).replace(/\n/g, '<br>')}</p>`).join('');
// ---------- Formatierter Text ----------
// Gespeichert wird weiterhin schlichter Text mit wenigen Zeichen (wie Markdown):
// **fett**, *kursiv*, __unterstrichen__, {{gelb|markiert}}, Zeilen mit «- » (Liste) oder «1. » (Nummern),
// Tabulator vorne = Einzug. So bleiben Suche, Vorschläge und Sicherung wie bisher.
// Beim Schreiben sieht man die Formatierung direkt (Feld mit contenteditable).
const FARBEN = { gelb: '#f3e7a1', rosa: '#f3cdc6', blau: '#c8daf0', lila: '#ddd1ee', salbei: '#cdd9c5' };
const ZEILE = /^(\t*)(?:([-*•]) |(\d+)[.)] )?/;
function mdZeile(l) {
  let m = l.match(/^( {2,})(?=(?:[-*•]|\d+[.)]) )/); if (m) l = '\t'.repeat(Math.floor(m[1].length / 2)) + l.slice(m[1].length);
  m = l.match(ZEILE);
  return { ein: m[1].length, typ: m[2] ? 'ul' : m[3] ? 'ol' : null, rest: l.slice(m[0].length) };
}
function mdScan(s, text, mark) {
  const m = { b: 0, i: 0, u: 0, f: null }; let buf = '';
  const flush = () => { if (buf) { mark(buf, m); buf = ''; } };
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (c === '\\' && i + 1 < s.length && /[\\*_{}]/.test(s[i + 1])) { buf += s[++i]; continue; }
    if (s.startsWith('**', i)) { flush(); m.b ^= 1; i++; continue; }
    if (s.startsWith('__', i)) { flush(); m.u ^= 1; i++; continue; }
    // Ein einzelnes * ist nur Kursiv-Zeichen am Wortrand (nicht in «5*3»)
    if (c === '*' && (m.i ? /\S/.test(s[i - 1] || '') : (!/[\p{L}\p{N}]/u.test(s[i - 1] || '') && /\S/.test(s[i + 1] || '')))) { flush(); m.i ^= 1; continue; }
    if (s.startsWith('{{', i)) { const j = s.indexOf('|', i); const f = j > 0 ? s.slice(i + 2, j) : ''; if (FARBEN[f]) { flush(); m.f = f; i = j; continue; } }
    if (s.startsWith('}}', i) && m.f) { flush(); m.f = null; i++; continue; }
    buf += c;
  }
  flush();
}
function mdInline(s) {
  let h = '';
  mdScan(s, true, (t, m) => {
    let x = esc(t);
    if (m.i) x = `<i>${x}</i>`; if (m.b) x = `<b>${x}</b>`; if (m.u) x = `<u>${x}</u>`;
    if (m.f) x = `<span class="mk" style="background-color:${FARBEN[m.f]}">${x}</span>`;
    h += x;
  });
  return h;
}
// Reiner Text ohne Formatierungszeichen (für Suche, Vorschau, Vorschläge)
function mdText(s) {
  return String(s || '').split('\n').map(l => { const z = mdZeile(l); let t = ''; mdScan(z.rest, true, x => { t += x; }); return (z.typ === 'ul' ? '• ' : '') + t; }).join('\n');
}
// Für Ansicht und Druck: Absätze, Listen, Einzüge
function mdHtml(text) {
  const zeilen = String(text || '').split('\n');
  let h = '', stapel = [], absatz = [];
  const absatzEnde = () => { if (absatz.length) { h += absatz.map(a => a.ein ? `<p style="margin-left:${a.ein * 1.5}em">${a.h}</p>` : `<p>${a.h}</p>`).join('').replace(/<\/p><p>/g, '<br>'); absatz = []; } };
  const listenZu = (bis) => { while (stapel.length > bis) h += `</li></${stapel.pop().t}>`; };
  for (const l of zeilen) {
    if (!l.trim()) { absatzEnde(); listenZu(0); continue; }
    const z = mdZeile(l);
    if (z.typ) {
      absatzEnde();
      const d = z.ein + 1;
      listenZu(d);
      if (stapel.length === d && stapel[d - 1].t !== z.typ) listenZu(d - 1);
      if (stapel.length === d) h += '</li>';
      while (stapel.length < d) { h += `<${z.typ}>`; stapel.push({ t: z.typ }); }
      h += `<li>${mdInline(z.rest)}`;
    } else {
      listenZu(0);
      // Zeilen eines Absatzes mit gleichem Einzug gehören zusammen
      if (absatz.length && absatz[absatz.length - 1].ein !== z.ein) absatzEnde();
      if (absatz.length) absatz[absatz.length - 1].h += '<br>' + mdInline(z.rest); else absatz.push({ ein: z.ein, h: mdInline(z.rest) });
    }
  }
  absatzEnde(); listenZu(0);
  return h;
}
// Für das Schreibfeld: jede Zeile ein Block, Listen als echte Listen, Einzug als blockquote
function mdEditHtml(text) {
  let h = ''; const stapel = [];
  const zu = bis => { while (stapel.length > bis) h += `</li></${stapel.pop()}>`; };
  for (const l of String(text || '').split('\n')) {
    const z = mdZeile(l);
    if (z.typ) {
      const d = z.ein + 1;
      zu(d);
      if (stapel.length === d && stapel[d - 1] !== z.typ) zu(d - 1);
      if (stapel.length === d) h += '</li>';
      while (stapel.length < d) { h += `<${z.typ}>`; stapel.push(z.typ); if (stapel.length < d) h += '<li>'; }
      h += `<li>${mdInline(z.rest) || '<br>'}`;
    } else {
      zu(0);
      const inner = `<div>${mdInline(z.rest) || '<br>'}</div>`;
      h += z.ein ? '<blockquote>'.repeat(z.ein) + inner + '</blockquote>'.repeat(z.ein) : inner;
    }
  }
  zu(0);
  return h;
}
function farbeName(css) {
  const m = String(css || '').match(/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?/);
  let rgb;
  if (m) { if (m[4] != null && +m[4] === 0) return null; rgb = [+m[1], +m[2], +m[3]]; }
  else if (/^#[0-9a-f]{6}$/i.test(css)) rgb = [1, 3, 5].map(i => parseInt(css.slice(i, i + 2), 16));
  else return null;
  if (rgb[0] > 250 && rgb[1] > 250 && rgb[2] > 250) return null;
  let best = null, bd = 1e9;
  for (const [n, hx] of Object.entries(FARBEN)) {
    const c = [1, 3, 5].map(i => parseInt(hx.slice(i, i + 2), 16));
    const d = c.reduce((s, v, i) => s + (v - rgb[i]) ** 2, 0); if (d < bd) { bd = d; best = n; }
  }
  return best;
}
// Aus dem Schreibfeld wieder schlichten Text mit Zeichen machen
function mdAusFeld(root) {
  const zeilen = []; let segs = null, pre = '';
  const neu = p => { fertig(); segs = []; pre = p; };
  const fertig = () => { if (segs) { zeilen.push(pre + mdSegs(segs)); segs = null; } };
  const vor = ctx => '\t'.repeat(ctx.q + ctx.l.length);
  function gang(node, mk, ctx) {
    for (const c of node.childNodes) {
      if (c.nodeType === 3) { const t = c.data.replace(/ /g, ' ').replace(/\n/g, ' '); if (!t) continue; if (!segs) neu(vor(ctx)); segs.push({ t, mk }); continue; }
      if (c.nodeType !== 1) continue;
      const tag = c.nodeName;
      if (tag === 'BR') { if (segs) fertig(); else zeilen.push(vor(ctx)); continue; }
      if (tag === 'BLOCKQUOTE') { fertig(); gang(c, mk, { q: ctx.q + 1, l: ctx.l }); fertig(); continue; }
      if (tag === 'UL' || tag === 'OL') { fertig(); gang(c, mk, { q: ctx.q, l: ctx.l.concat([{ t: tag, n: 0 }]) }); fertig(); continue; }
      if (tag === 'LI') {
        fertig(); const L = ctx.l[ctx.l.length - 1] || { t: 'UL', n: 0 }; L.n++;
        neu('\t'.repeat(ctx.q + Math.max(0, ctx.l.length - 1)) + (L.t === 'OL' ? L.n + '. ' : '- '));
        gang(c, mk, ctx); fertig(); continue;
      }
      if (/^(DIV|P|H\d|SECTION|ARTICLE|PRE)$/.test(tag)) { if (!(segs && !segs.length)) fertig(); gang(c, mk, ctx); fertig(); continue; }
      if (tag === 'IMG' || tag === 'SCRIPT' || tag === 'STYLE') continue;
      const st = c.style || {}; const m2 = Object.assign({}, mk);
      if (tag === 'B' || tag === 'STRONG' || /bold|[6-9]00/.test(st.fontWeight || '')) m2.b = 1;
      if (tag === 'I' || tag === 'EM' || st.fontStyle === 'italic') m2.i = 1;
      if (tag === 'U' || /underline/.test(st.textDecoration || st.textDecorationLine || '')) m2.u = 1;
      if (st.backgroundColor) m2.f = farbeName(st.backgroundColor);
      gang(c, m2, ctx);
    }
  }
  gang(root, { b: 0, i: 0, u: 0, f: null }, { q: 0, l: [] });
  fertig();
  return zeilen.join('\n');
}
function mdSegs(segs) {
  // Nur dort einen Rückstrich setzen, wo das Zeichen sonst als Formatierung gelesen würde
  const AN = /[\p{L}\p{N}]/u;
  const escT = (t, kursiv) => t
    .replace(/\\(?=[\\*_{}])/g, '\\\\')
    .replace(/\*/g, (x, i, u) => {
      const a = u[i - 1] || '', b = u[i + 1] || '';
      const sicher = !kursiv && a !== '\\' && ((AN.test(a) && AN.test(b)) || (/\s/.test(a) && /\s/.test(b)));
      return sicher ? '*' : '\\*';
    })
    .replace(/_(?=_)|(?<=_)_/g, '\\_')
    .replace(/\{(?=\{)/g, '\\{').replace(/\}(?=\})/g, '\\}');
  const auf = k => k === 'b' ? '**' : k === 'i' ? '*' : k === 'u' ? '__' : '{{' + k.slice(2) + '|';
  const zu = k => k === 'b' ? '**' : k === 'i' ? '*' : k === 'u' ? '__' : '}}';
  let s = '', st = [];
  const liste = mk => [mk.f ? 'f:' + mk.f : null, mk.u ? 'u' : null, mk.b ? 'b' : null, mk.i ? 'i' : null].filter(Boolean);
  // gleiche Formatierung nebeneinander zusammenlegen
  const zs = []; for (const g of segs) { const k = liste(g.mk).join(); if (zs.length && zs[zs.length - 1].k === k) zs[zs.length - 1].t += g.t; else zs.push({ t: g.t, k, l: liste(g.mk) }); }
  for (const g of zs) {
    if (!g.t.trim()) { s += g.t; continue; }
    // Leerzeichen am Rand nicht mitformatieren
    const m = g.t.match(/^(\s*)([\s\S]*?)(\s*)$/);
    let k = 0; while (k < st.length && g.l.includes(st[k])) k++;
    while (st.length > k) s += zu(st.pop());
    s += m[1];
    for (const x of g.l) if (!st.includes(x)) { s += auf(x); st.push(x); }
    s += escT(m[2], g.l.includes('i'));
    if (m[3]) { while (st.length) s += zu(st.pop()); s += m[3]; }
  }
  while (st.length) s += zu(st.pop());
  return s;
}
// Werkzeugleiste beim Schreiben. Sie sitzt über der Tastatur.
function fmtLeisteHtml() {
  const b = (cmd, label, aria, cls = '') => `<button type="button" class="fb ${cls}" data-fmt="${cmd}" aria-label="${aria}">${label}</button>`;
  return `<div class="fmtbar" id="fmtbar" hidden>
    <div class="fmt-reihe">${b('bold', '<b>F</b>', 'Fett')}${b('italic', '<i>K</i>', 'Kursiv')}${b('underline', '<u>U</u>', 'Unterstrichen')}${b('gross', 'AA', 'Grossbuchstaben')}
    ${b('insertUnorderedList', '•', 'Liste')}${b('insertOrderedList', '1.', 'Nummerierung')}${b('outdent', '⇤', 'Einzug weg')}${b('indent', '⇥', 'Einzug')}${b('farbe', '<span class="fsw"></span>', 'Farbe')}</div>
    <div class="fmt-farben" hidden>${Object.entries(FARBEN).map(([n, c]) => `<button type="button" class="fb" data-fmt="hilite" data-v="${c}" aria-label="${n}"><span class="fsw" style="background:${c}"></span></button>`).join('')}
      <button type="button" class="fb" data-fmt="hilite" data-v="transparent" aria-label="Keine Farbe"><span class="fsw leer"></span></button></div>
  </div>`;
}
function grossMachen() {
  const sel = getSelection(); if (!sel.rangeCount || sel.isCollapsed) return;
  const r = sel.getRangeAt(0);
  const w = document.createTreeWalker(r.commonAncestorContainer.nodeType === 3 ? r.commonAncestorContainer.parentNode : r.commonAncestorContainer, NodeFilter.SHOW_TEXT);
  const knoten = []; while (w.nextNode()) if (r.intersectsNode(w.currentNode)) knoten.push(w.currentNode);
  for (const t of knoten) {
    const a = t === r.startContainer ? r.startOffset : 0, e = t === r.endContainer ? r.endOffset : t.data.length;
    t.data = t.data.slice(0, a) + t.data.slice(a, e).toLocaleUpperCase('de-CH') + t.data.slice(e);
  }
}
const FMT = { gebunden: false, zustand: null, lage: null };
function fmtBinden(felder, geaendert) {
  const bar = $('#fmtbar'); if (!bar) return;
  try { document.execCommand('styleWithCSS', false, false); } catch (e) { }
  const vv = window.visualViewport;
  const lage = () => { if (bar.hidden) return; const h = bar.offsetHeight; const top = vv ? vv.offsetTop + vv.height - h : innerHeight - h; bar.style.transform = `translateY(${Math.max(0, top)}px)`; };
  const zustand = () => {
    bar.querySelectorAll('[data-fmt]').forEach(x => { const c = x.dataset.fmt; if (/^(bold|italic|underline|insertUnorderedList|insertOrderedList)$/.test(c)) { let on = false; try { on = document.queryCommandState(c); } catch (e) { } x.classList.toggle('on', on); } });
  };
  let aktiv = null;
  felder.forEach(f => {
    f.addEventListener('focus', () => { aktiv = f; bar.hidden = false; document.body.classList.add('mit-fmt'); lage(); zustand(); });
    f.addEventListener('blur', () => setTimeout(() => { if (!felder.includes(document.activeElement)) { bar.hidden = true; document.body.classList.remove('mit-fmt'); bar.querySelector('.fmt-farben').hidden = true; } }, 150));
    f.addEventListener('paste', ev => { ev.preventDefault(); const t = (ev.clipboardData || window.clipboardData).getData('text/plain'); document.execCommand('insertText', false, t); });
  });
  // Nur einmal pro App-Start an Dokument und Bildschirm hängen; sie rufen immer die aktuelle Leiste auf
  FMT.zustand = zustand; FMT.lage = lage;
  if (!FMT.gebunden) {
    FMT.gebunden = true;
    document.addEventListener('selectionchange', () => FMT.zustand && document.contains($('#fmtbar')) && FMT.zustand());
    if (vv) { const l = () => FMT.lage && FMT.lage(); vv.addEventListener('resize', l); vv.addEventListener('scroll', l); }
  }
  // Auswahl merken, falls das Feld beim Antippen der Leiste den Fokus verliert
  let bereich = null;
  // Auf dem iPhone darf touchstart nicht blockiert werden, sonst kommt kein Antippen an.
  // Darum: Auswahl beim Berühren merken, Befehl beim Loslassen ausführen (touchend), das verhindert auch, dass das Feld den Fokus verliert.
  const merke = () => { const sel = getSelection(); if (sel.rangeCount && aktiv && aktiv.contains(sel.anchorNode)) bereich = sel.getRangeAt(0).cloneRange(); };
  bar.addEventListener('mousedown', ev => { ev.preventDefault(); merke(); });
  let tx = 0, ty = 0;
  bar.addEventListener('touchstart', ev => { merke(); tx = ev.touches[0].clientX; ty = ev.touches[0].clientY; }, { passive: true });
  bar.addEventListener('touchend', ev => {
    const t = ev.changedTouches[0]; if (Math.hypot(t.clientX - tx, t.clientY - ty) > 10) return; // war Wischen in der Leiste
    const x = ev.target.closest('[data-fmt]'); if (!x) return;
    ev.preventDefault(); ausfuehren(x);
  }, { passive: false });
  bar.addEventListener('click', ev => { const x = ev.target.closest('[data-fmt]'); if (x) { ev.preventDefault(); ausfuehren(x); } });
  function ausfuehren(x) {
    if (!aktiv) return;
    if (document.activeElement !== aktiv) { aktiv.focus(); if (bereich) { const sel = getSelection(); sel.removeAllRanges(); sel.addRange(bereich); } }
    const c = x.dataset.fmt;
    if (c === 'farbe') { const fa = bar.querySelector('.fmt-farben'); fa.hidden = !fa.hidden; lage(); return; }
    if (c === 'gross') grossMachen();
    else if (c === 'hilite') { if (!document.execCommand('hiliteColor', false, x.dataset.v)) document.execCommand('backColor', false, x.dataset.v); bar.querySelector('.fmt-farben').hidden = true; lage(); }
    else {
      // Manche Browser setzen die Schreibmarke nach Liste/Einzug an den Zeilenanfang: zurücksetzen, wenn möglich
      const sel = getSelection();
      const zahl = (node, off) => { const r = document.createRange(); r.selectNodeContents(aktiv); r.setEnd(node, off); return r.toString().length; };
      const finde = n => { const w = document.createTreeWalker(aktiv, NodeFilter.SHOW_TEXT); let t, letzte = null; while ((t = w.nextNode())) { letzte = t; if (n <= t.data.length) return [t, n]; n -= t.data.length; } return letzte ? [letzte, letzte.data.length] : null; };
      const vorher = sel.rangeCount && aktiv.contains(sel.anchorNode) ? [zahl(sel.anchorNode, sel.anchorOffset), zahl(sel.focusNode, sel.focusOffset)] : null;
      document.execCommand(c, false, null);
      if (vorher) try { const a = finde(vorher[0]), b = finde(vorher[1]); if (a && b) sel.setBaseAndExtent(a[0], a[1], b[0], b[1]); } catch (e) { }
    }
    geaendert(aktiv); zustand();
  }
}

function lageIc(v) {
  const x = v === 'l' ? [3, 3, 3] : v === 'm' ? [6, 4, 6] : [9, 5, 9], w = v === 'l' ? [12, 9, 12] : v === 'm' ? [12, 16, 12] : [12, 15, 12];
  return `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${[7, 12, 17].map((y, k) => `<rect x="${x[k]}" y="${y - 1}" width="${w[k]}" height="2"/>`).join('')}</svg>`;
}
function mdStelle(f, node, off) {
  const r = document.createRange(); r.selectNodeContents(f); r.setEnd(node, off);
  const d = document.createElement('div'); d.appendChild(r.cloneContents()); return mdAusFeld(d).length;
}
function caretBei(x, y) {
  if (document.caretRangeFromPoint) { const r = document.caretRangeFromPoint(x, y); return r && { node: r.startContainer, off: r.startOffset }; }
  if (document.caretPositionFromPoint) { const p = document.caretPositionFromPoint(x, y); return p && { node: p.offsetNode, off: p.offset }; }
  return null;
}
// Gesten an Fotos beim Bearbeiten: zwei Finger = Grösse, lange halten = verschieben
const ZIEH = { st: null, klickWeg: false };
function gruppeVonBild(e, i) { const st = bildStelle(e.bilder[i], e.text.length); return e.bilder.map((b, k) => k).filter(k => bildStelle(e.bilder[k], e.text.length) === st); }
// Fotos beim Bearbeiten (Wunsch Lisa): zweimal tippen = einen Schritt grösser (Drittel → Hälfte → ganz → Drittel),
// lange halten und loslassen = Foto bearbeiten, lange halten und weiterziehen = verschieben, zwei Finger = Grösse.
const BILDTAP = { i: -1, t: 0 };
function bildGroesserTippen(i) {
  const e = S.edit; const g = bildG(e.bilder, gruppeVonBild(e, i), i); const neu = g === 3 ? 2 : g === 2 ? 1 : 3;
  merken(); e.bilder[i] = Object.assign({}, e.bilder[i], { g: neu }); taktil(); render();
}
function bildGesten() {
  const e = S.edit; const GR = [3, 2, 1];
  document.querySelectorAll('.edfig').forEach(fig => {
    const i = +fig.dataset.i; let d0 = null, gA = 0, gN = 0, lang = null, sx = 0, sy = 0, phase = null;
    fig.addEventListener('dblclick', ev => { ev.preventDefault(); bildGroesserTippen(i); });
    const abst = t => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
    fig.addEventListener('touchstart', ev => {
      if (ev.touches.length === 2) {
        clearTimeout(lang); lang = null; ev.preventDefault();
        d0 = abst(ev.touches); gA = gN = bildG(e.bilder, gruppeVonBild(e, i), i); return;
      }
      if (ev.touches.length !== 1 || ev.target.closest('input, textarea, .x, .tbb')) { phase = null; return; }
      sx = ev.touches[0].clientX; sy = ev.touches[0].clientY; phase = 'wartet';
      lang = setTimeout(() => { lang = null; phase = 'gehalten'; fig.classList.add('gehalten'); taktil(); }, 450);
    }, { passive: false });
    fig.addEventListener('touchmove', ev => {
      if (d0 && ev.touches.length === 2) {
        ev.preventDefault();
        const q = abst(ev.touches) / d0; let k = GR.indexOf(gA);
        k += q > 1.6 ? 2 : q > 1.18 ? 1 : q < 0.55 ? -2 : q < 0.85 ? -1 : 0;
        gN = GR[Math.max(0, Math.min(2, k))];
        fig.classList.remove('g1', 'g2', 'g3'); fig.classList.add('g' + gN);
        return;
      }
      const t = ev.touches[0]; const weg = Math.hypot(t.clientX - sx, t.clientY - sy) > 8;
      if (phase === 'wartet' && weg) { clearTimeout(lang); lang = null; phase = null; return; } // war Scrollen
      if (phase === 'gehalten') {
        ev.preventDefault();
        if (weg && !ZIEH.st) { phase = 'zieht'; fig.classList.remove('gehalten'); ziehenStart(i, fig, sx, sy); ziehenBewegen(t.clientX, t.clientY); }
      }
    }, { passive: false });
    fig.addEventListener('touchend', ev => {
      clearTimeout(lang); lang = null; fig.classList.remove('gehalten');
      const ph = phase; phase = null;
      if (!d0 && ev.target.closest && !ev.target.closest('input, textarea, .x, .tbb')) {
        if (ph === 'gehalten') { ev.preventDefault(); fotoOeffnen(i); return; }
        if (ph === 'wartet') {
          ev.preventDefault(); const jetzt = Date.now();
          if (BILDTAP.i === i && jetzt - BILDTAP.t < 350) { BILDTAP.i = -1; bildGroesserTippen(i); } else { BILDTAP.i = i; BILDTAP.t = jetzt; }
          return;
        }
      }
      if (d0 && ev.touches.length < 2) {
        d0 = null; ZIEH.klickWeg = true; setTimeout(() => { ZIEH.klickWeg = false; }, 400);
        if (gN !== gA) { merken(); e.bilder[i] = Object.assign({}, e.bilder[i], { g: gN }); taktil(); render(); }
      }
    });
    fig.addEventListener('contextmenu', ev => ev.preventDefault());
    fig.addEventListener('dragstart', ev => ev.preventDefault());
    fig.addEventListener('selectstart', ev => { if (!ev.target.closest || !ev.target.closest('input, textarea')) ev.preventDefault(); });
  });
}
function ziehenStart(i, fig, x, y) {
  const gh = document.createElement('img'); gh.src = fig.querySelector('img').src; gh.className = 'zieh-geist'; document.body.appendChild(gh);
  const linie = document.createElement('div'); linie.className = 'zieh-linie'; linie.hidden = true; document.body.appendChild(linie);
  fig.classList.add('zieht');
  // Drei Hilfslinien: links, Mitte, rechts. Zieht man das Foto in seiner Reihe dorthin, ändert sich die Lage der Reihe.
  const reihe = fig.parentNode.getBoundingClientRect();
  const hilfen = [['l', reihe.left], ['m', reihe.left + reihe.width / 2], ['r', reihe.right]].map(([v, hx]) => {
    const d = document.createElement('div'); d.className = 'zieh-hilfe'; d.style.left = (hx - 1) + 'px'; document.body.appendChild(d); return { v, x: hx, el: d };
  });
  ZIEH.st = { i, fig, gh, linie, hilfen, ziel: null };
  ziehenBewegen(x, y);
}
function ziehenBewegen(x, y) {
  const z = ZIEH.st; z.gh.style.transform = `translate(${x - 45}px, ${y - 60}px)`;
  if (y < 80) scrollBy(0, -14); else if (y > innerHeight - 80) scrollBy(0, 14);
  document.querySelectorAll('.kante-l, .kante-r, .kante-o, .kante-u').forEach(f => f.classList.remove('kante-l', 'kante-r', 'kante-o', 'kante-u'));
  z.linie.hidden = true; z.ziel = null; z.hilfen.forEach(h => h.el.classList.remove('an'));
  const el = document.elementFromPoint(x, y); if (!el) return;
  // In der eigenen Reihe: nächste Hilfslinie (links, Mitte, rechts) wählt die Lage
  const rr = z.fig.parentNode.getBoundingClientRect();
  const ueberBild = el.closest('.edfig') && el.closest('.edfig') !== z.fig;
  if (!ueberBild && !el.closest('.ed-x') && y > rr.top - 10 && y < rr.bottom + 10) {
    const h = z.hilfen.reduce((a, b) => Math.abs(b.x - x) < Math.abs(a.x - x) ? b : a);
    if (Math.abs(h.x - x) < 60) { h.el.classList.add('an'); z.ziel = { art: 'lage', v: h.v }; return; }
  }
  const f = el.closest('.edfig');
  if (f && f !== z.fig) {
    const r = f.getBoundingClientRect(); const dy = (y - r.top) / r.height;
    const seite = dy < 0.25 ? 'o' : dy > 0.75 ? 'u' : x < r.left + r.width / 2 ? 'l' : 'r';
    f.classList.add('kante-' + seite); z.ziel = { art: 'bild', j: +f.dataset.i, seite }; return;
  }
  const feld = el.closest('.ed-x'); if (!feld) return;
  const c = caretBei(x, y); if (!c || !feld.contains(c.node)) return;
  let blk = c.node.nodeType === 1 ? c.node : c.node.parentNode;
  while (blk && blk.parentNode !== feld && blk !== feld) blk = blk.parentNode;
  if (blk && blk.nodeName === 'UL' || blk && blk.nodeName === 'OL') { const li = (c.node.nodeType === 1 ? c.node : c.node.parentNode).closest('li'); if (li) blk = li; }
  const br = (blk && blk !== feld && blk.getBoundingClientRect) ? blk.getBoundingClientRect() : null;
  const fr = feld.getBoundingClientRect();
  let unten = br && br.height ? br.bottom : null;
  if (unten == null) { const rr = document.createRange(); rr.setStart(c.node, c.off); rr.collapse(true); const q = rr.getBoundingClientRect(); unten = q.height ? q.bottom : fr.bottom; }
  z.linie.hidden = false; z.linie.style.cssText = `left:${fr.left}px;width:${fr.width}px;top:${unten + 3}px`;
  z.ziel = { art: 'text', seg: +feld.dataset.seg, pos: mdStelle(feld, c.node, c.off) };
  // Auch hier wählt die Hilfslinie die Lage: oben/unten = Stelle, links/Mitte/rechts = Lage
  const h = z.hilfen.reduce((a, b) => Math.abs(b.x - x) < Math.abs(a.x - x) ? b : a);
  if (Math.abs(h.x - x) < 60) { h.el.classList.add('an'); z.ziel.lage = h.v; }
}
function ziehenEnde(anwenden) {
  const z = ZIEH.st; ZIEH.st = null; if (!z) return;
  z.gh.remove(); z.linie.remove(); z.hilfen.forEach(h => h.el.remove()); z.fig.classList.remove('zieht');
  document.querySelectorAll('.kante-l, .kante-r, .kante-o, .kante-u').forEach(f => f.classList.remove('kante-l', 'kante-r', 'kante-o', 'kante-u'));
  ZIEH.klickWeg = true; setTimeout(() => { ZIEH.klickWeg = false; }, 400);
  const e = S.edit; if (!anwenden || !z.ziel || !e) return;
  const b = e.bilder[z.i];
  if (z.ziel.art === 'bild' && (z.ziel.seite === 'o' || z.ziel.seite === 'u')) {
    // Über oder unter ein anderes Bild: eigene Zeile über oder unter dessen Zeile, Grösse bleibt
    merken();
    const t = e.bilder[z.ziel.j]; const st = bildStelle(t, e.text.length);
    let rest = e.bilder.filter((x, k) => k !== z.i).map(x => Object.assign({}, x));
    const gr = rest.map((x, k) => k).filter(k => bildStelle(rest[k], e.text.length) === st);
    // Zeilen der Gruppe bestimmen
    const ti = rest.findIndex(x => bkey(x) === bkey(t) && x.p === t.p);
    let anfang = ti; while (anfang > gr[0] && !rest[anfang].nz) anfang--;
    let ende = ti; while (ende < gr[gr.length - 1] && !rest[ende + 1].nz) ende++;
    const neu = Object.assign({}, b, { p: t.p }); delete neu.nz;
    if (z.ziel.seite === 'o') {
      neu.nz = !!rest[anfang].nz; rest[anfang].nz = true; rest.splice(anfang, 0, neu);
    } else {
      neu.nz = true; if (rest[ende + 1] && bildStelle(rest[ende + 1], e.text.length) === st) rest[ende + 1].nz = true; rest.splice(ende + 1, 0, neu);
    }
    e.bilder = rest; e.cur = null; render(); return;
  }
  if (z.ziel.art === 'lage') {
    merken(); const st = bildStelle(b, e.text.length);
    e.bilder = e.bilder.map(x => bildStelle(x, e.text.length) === st ? Object.assign({}, x, { l: z.ziel.v }) : x);
  } else if (z.ziel.art === 'bild') {
    // An ein anderes Bild heran: gleiche Grösse, gleiche Reihe, an dieser Kante
    const t = e.bilder[z.ziel.j]; const g = gruppeVonBild(e, z.ziel.j);
    const neu = Object.assign({}, b, { p: t.p, g: bildG(e.bilder, g, z.ziel.j) }); delete neu.nz;
    const la = reiheLage(e.bilder, g); if (la) neu.l = la;
    merken();
    const rest = e.bilder.filter((x, k) => k !== z.i); let k = rest.indexOf(t) + (z.ziel.seite === 'r' ? 1 : 0);
    const tk = rest.indexOf(t); const tg = Object.assign({}, t, { g: t.g || neu.g });
    if (z.ziel.seite === 'l' && t.nz) { neu.nz = true; delete tg.nz; }
    rest[tk] = tg;
    rest.splice(k, 0, neu); e.bilder = rest;
  } else {
    // Zwischen Absätze: ans Ende der Zeile, auf die gezeigt wurde
    const { segs, starts } = abschnitte(e.text, medien(e.bilder, e.audio));
    const s = segs[z.ziel.seg]; if (s == null) return;
    let q = s.indexOf('\n', Math.min(z.ziel.pos, s.length)); if (q < 0) q = s.length;
    merken();
    const neu = Object.assign({}, b, { p: starts[z.ziel.seg] + q }); if (z.ziel.lage) neu.l = z.ziel.lage;
    e.bilder = e.bilder.filter((x, k) => k !== z.i).concat([neu]);
  }
  e.cur = null; render();
}
document.addEventListener('touchmove', ev => { if (ZIEH.st) { ev.preventDefault(); const t = ev.touches[0]; ziehenBewegen(t.clientX, t.clientY); } }, { passive: false });
document.addEventListener('pointermove', ev => { if (ZIEH.st && ev.pointerType !== 'mouse') ziehenBewegen(ev.clientX, ev.clientY); }, { passive: true });
document.addEventListener('touchend', () => { if (ZIEH.st) ziehenEnde(true); });
document.addEventListener('pointerup', ev => { if (ZIEH.st && ev.pointerType !== 'mouse') setTimeout(() => { if (ZIEH.st) ziehenEnde(true); }, 30); });
document.addEventListener('touchcancel', () => { if (ZIEH.st) ziehenEnde(false); });
document.addEventListener('click', ev => { if (ZIEH.klickWeg && ev.target.closest && ev.target.closest('.edfig')) { ZIEH.klickWeg = false; ev.stopImmediatePropagation(); ev.preventDefault(); } }, true);
document.addEventListener('gesturestart', ev => { if (ev.target.closest && ev.target.closest('.edfig')) ev.preventDefault(); });

// Bildgrösse g: 3 = ein Drittel, 2 = die Hälfte, 1 = ganze Breite. Lage l der Reihe: l, m, r.
// Ohne Wahl: ein Bild allein ganz breit, zwei je die Hälfte, mehr je ein Drittel.
function bildG(bilder, g, j) { return bilder[j].g || (g.length === 1 ? 1 : g.length === 2 ? 2 : 3); }
// nz = dieses Bild beginnt eine neue Zeile in seiner Bildgruppe (oben/unten an ein anderes Bild gesetzt)
const umbruch = (bilder, g, j) => bilder[j].nz && g.indexOf(j) > 0 ? '<span class="umbruch"></span>' : '';
function reiheLage(bilder, g) { return (g.map(j => bilder[j].l).find(Boolean)) || 'm'; }

// Tonaufnahmen haben wie Bilder eine Stelle im Text (p). Für die Abschnitte zählen beide zusammen: zuerst die Bilder, dann der Ton.
const medien = (bilder, audio) => (bilder || []).concat(audio || []);
function flussHtml(n, druck) {
  const bilder = n.bilder || [], nb = bilder.length, audio = n.audio || [];
  const { segs, gruppen } = abschnitte(n.text, medien(bilder, audio));
  let h = '';
  segs.forEach((s, i) => {
    const t = mdHtml(s);
    if (t) h += `<div class="${druck ? 'd-txt' : 'txt'}">${t}</div>`;
    const g0 = gruppen[i]; if (!g0 || !g0.length) return;
    const toene = g0.filter(j => j >= nb).map(j => j - nb);
    if (toene.length && !druck) h += audioHtml(audio, false, toene);
    const g = g0.filter(j => j < nb); if (!g.length) return;
    // Bilder mit Abschrift stehen als Paar: Foto und Text. Auf dem Handy untereinander, im Druck nebeneinander.
    const cap = j => bilder[j].u ? `<figcaption>${esc(bilder[j].u)}</figcaption>` : '';
    const ab = j => `<div class="${druck ? 'd-ab' : 'ab'}"><span class="k">Abschrift</span>${absaetze(bilder[j].x)}</div>`;
    const ohne = g.filter(j => !(bilder[j].x || '').trim()), mit = g.filter(j => (bilder[j].x || '').trim());
    if (druck) {
      if (ohne.length) h += `<div class="d-imgs reihe l-${reiheLage(bilder, ohne)}">${ohne.map(j => `${umbruch(bilder, ohne, j)}<figure class="g${bildG(bilder, ohne, j)}"><img src="${esc(bildUrl(bilder[j], true))}" alt="">${cap(j)}</figure>`).join('')}</div>`;
      mit.forEach(j => { h += `<div class="d-paar"><figure><img src="${esc(bildUrl(bilder[j], true))}" alt="">${cap(j)}</figure>${ab(j)}</div>`; });
    } else {
      if (ohne.length) h += `<div class="reihe l-${reiheLage(bilder, ohne)}">${ohne.map(j => { const gg = bildG(bilder, ohne, j); return `${umbruch(bilder, ohne, j)}<figure class="g${gg}"><button data-act="lb" data-i="${j}"><img src="${esc(bildUrl(bilder[j], gg < 3))}" alt=""></button>${cap(j)}</figure>`; }).join('')}</div>`;
      mit.forEach(j => { h += `<div class="paar"><div class="imgs eins"><figure><button data-act="lb" data-i="${j}"><img src="${esc(bildUrl(bilder[j], true))}" alt=""></button>${cap(j)}</figure></div>${ab(j)}</div>`; });
    }
  });
  return h;
}

function viewNotiz(n) {
  const rv = rubrikVorschlag(n);
  const vs = vorschlaege(n);
  const verw = verwandte(n);
  return `<div class="view">
    <header class="top"><button class="ib" data-act="back" aria-label="Zurück">${ic('back')}</button>
      <div class="grp">${S.notizUndo && S.notizUndo.id === n.id ? `<button class="ib" data-act="nundo" aria-label="Rückgängig">${ic('undo')}</button>` : ''}
      <button class="ib" data-act="go" data-h="#/druck/n/${encodeURIComponent(n.id)}" aria-label="Drucken">${ic('print')}</button>
      <button class="ib" data-act="go" data-h="#/e/${encodeURIComponent(n.id)}" aria-label="Bearbeiten">${ic('edit')}</button></div></header>
    <div class="k">${n.rubrik ? esc(n.rubrik) : 'Ohne Rubrik'}</div>
    <h1 class="nt">${esc(anzeigeTitel(n))}</h1>
    <div class="nmeta">${esc(fmtTag(n.created))}</div>
    ${rv ? `<div class="sugline">Rubrik «${esc(rv)}»?<button data-act="rubok" data-v="${esc(rv)}">Übernehmen</button><button data-act="rubno">Nein</button></div>` : ''}
    ${flussHtml(n, false)}
    <div class="k mt">Schlagwörter</div>
    <div class="chips">
      ${(n.tags || []).map(t => `<span class="ch on">${esc(t)}<button class="cx" data-act="tagrm" data-v="${esc(t)}" aria-label="Entfernen" style="display:inline-flex;padding-left:4px">${ic('x', 'sm')}</button></span>`).join('')}
      ${vs.map(t => `<span class="ch sug"><button data-act="tagok" data-v="${esc(t)}">${esc(t)}&nbsp;${ic('ok')}</button><button data-act="tagno" data-v="${esc(t)}" aria-label="Ablehnen">${ic('x')}</button></span>`).join('')}
      ${S.tagInput ? `<span class="ch"><input id="taginp" placeholder="Schlagwort" enterkeyhint="done"></span>` : `<button class="ch add" data-act="tagadd">+ Schlagwort</button>`}
    </div>
    ${vs.length > 1 ? `<p class="small" style="margin-top:8px"><button data-act="tagall" style="text-decoration:underline;text-underline-offset:2px">Alle Vorschläge übernehmen</button></p>` : ''}
    ${verw.length ? `<div class="k mt">Passt dazu</div>${verw.map(v => `<button class="rrow" data-act="go" data-h="#/n/${encodeURIComponent(v.o.id)}">${thumb(v.o)}
      <span class="rt"><b>${esc(anzeigeTitel(v.o))}</b><span class="why">gemeinsam: ${esc(v.gemeinsam.join(', '))}</span></span></button>`).join('')}` : ''}
    <p class="small src">${n.quelle ? esc(n.quelle) : 'In dieser App geschrieben'}${n.test ? ' · Test-Notiz' : ''}</p>
  </div>`;
}

function e0tags(e) { return Array.isArray(e.tags) && Array.isArray(e.abgelehnt); }
// Schlagwörter auch beim Bearbeiten (Wunsch Lisa): gleiche Chips und Vorschläge wie in der Notiz
function editTagsHtml(e) {
  const vs = vorschlaege({ title: e.title, text: e.text, tags: e.tags, abgelehnt: e.abgelehnt, bilder: e.bilder });
  return `<div class="k mt">Schlagwörter</div>
    <div class="chips">
      ${e.tags.map(t => `<span class="ch on">${esc(t)}<button class="cx" data-act="etagrm" data-v="${esc(t)}" aria-label="Entfernen" style="display:inline-flex;padding-left:4px">${ic('x', 'sm')}</button></span>`).join('')}
      ${vs.map(t => `<span class="ch sug"><button data-act="etagok" data-v="${esc(t)}">${esc(t)}&nbsp;${ic('ok')}</button><button data-act="etagno" data-v="${esc(t)}" aria-label="Ablehnen">${ic('x')}</button></span>`).join('')}
      ${e.tagNeu ? `<span class="ch"><input id="etaginp" placeholder="Schlagwort" enterkeyhint="done"></span>` : `<button class="ch add" data-act="etagadd">+ Schlagwort</button>`}
    </div>
    ${vs.length > 1 ? `<p class="small" style="margin-top:8px"><button data-act="etagall" style="text-decoration:underline;text-underline-offset:2px">Alle Vorschläge übernehmen</button></p>` : ''}`;
}
function viewEdit(id) {
  if (!S.edit || S.edit.id !== id) {
    const n = id ? S.byId.get(id) : null;
    S.edit = { id, title: n ? n.title : '', text: n ? n.text : '', rubrik: n ? n.rubrik : null, manuell: !!(n && n.rubrik),
      bilder: n ? (n.bilder || []).slice() : [], audio: n ? (n.audio || []).slice() : [],
      tags: n ? (n.tags || []).slice() : [], abgelehnt: n ? (n.abgelehnt || []).slice() : [] };
  }
  if (!e0tags(S.edit)) { const n = id ? S.byId.get(id) : null; S.edit.tags = n ? (n.tags || []).slice() : []; S.edit.abgelehnt = n ? (n.abgelehnt || []).slice() : []; }
  const e = S.edit;
  if (e.bilder.some(b => b.p == null)) e.bilder = e.bilder.map(b => b.p == null ? Object.assign({}, b, { p: e.text.length }) : b);
  if (e.audio.some(a => a.p == null)) e.audio = e.audio.map(a => a.p == null ? Object.assign({}, a, { p: e.text.length }) : a);
  const nb = e.bilder.length;
  const { segs, gruppen } = abschnitte(e.text, medien(e.bilder, e.audio));
  e.gruppen = gruppen;
  const mehrere = e.bilder.length > 1;
  const edBild = (b, i, g) => `<figure class="edfig g${bildG(e.bilder, g, i)}" data-i="${i}"><button class="edimg-b" data-act="fotoedit" data-i="${i}" aria-label="Foto bearbeiten" draggable="false"><img src="${esc(b.url || bildUrl(b, bildG(e.bilder, g, i) < 3))}" alt="" draggable="false"></button>
    <button class="x" data-act="eimgrm" data-i="${i}" aria-label="Foto entfernen">${ic('x')}</button>
    ${b.u ? `<input class="cap" data-i="${i}" value="${esc(b.u)}" autocomplete="off" enterkeyhint="done" aria-label="Bildunterschrift">` : ''}
    ${b.x != null ? `<label class="abl"><span class="k">Abschrift</span><textarea class="bxe" data-i="${i}" placeholder="Leer lassen, um sie zu entfernen">${esc(b.x)}</textarea></label>` : ''}
    ${mehrere ? `<button class="tbb${b.tb ? ' on' : ''}" data-act="etitel" data-i="${i}">${b.tb ? 'Titelbild' : 'Als Titelbild'}</button>` : ''}</figure>`;
  const fluss = segs.map((s, i) => `<div class="ed-x${i < segs.length - 1 ? ' zw' : ''}${s ? '' : ' leer'}" contenteditable="true" role="textbox" aria-multiline="true" data-seg="${i}"${i === 0 ? ' id="ex"' : ''} data-ph="${i === 0 ? 'Text' : 'Weiter schreiben …'}">${s ? mdEditHtml(s) : ''}</div>`
    + (gruppen[i] ? audioHtml(e.audio, true, gruppen[i].filter(j => j >= nb).map(j => j - nb)) : '')
    + (gruppen[i] && gruppen[i].some(j => j < nb) ? (g => { const la = reiheLage(e.bilder, g);
      return `<div class="edimgs reihe l-${la}">${g.map(j => umbruch(e.bilder, g, j) + edBild(e.bilder[j], j, g)).join('')}</div>`; })(gruppen[i].filter(j => j < nb)) : '')).join('');
  const rubChips = [`<button class="ch ${!e.rubrik ? 'on' : ''}" data-act="erub" data-v="">Keine</button>`]
    .concat(S.rubriken.map(r => `<button class="ch ${e.rubrik === r ? 'on' : ''}" data-act="erub" data-v="${esc(r)}">${esc(r)}</button>`))
    .concat(S.newRub ? [`<span class="ch"><input id="rubinp" placeholder="Neue Rubrik" enterkeyhint="done"></span>`] : [`<button class="ch add" data-act="erubneu">+ Neue Rubrik</button>`]);
  return `<div class="view">
    <header class="top"><button class="txtbtn" data-act="cancel">Abbrechen</button>
      <div class="grp"><button class="txtbtn" data-act="eblk">${e.bloecke ? 'Schreiben' : 'Blöcke'}</button><button class="ib undo" data-act="eundo" aria-label="Rückgängig" ${e.verlauf && e.verlauf.length ? '' : 'disabled'}>${ic('undo')}</button>
      <button class="txtbtn b" data-act="save">Fertig</button></div></header>
    <input class="ed-t" id="et" placeholder="Titel, z.B. Film. Szene am Bahnhof" value="${esc(e.title)}" autocomplete="off">
    ${e.bloecke ? `<div class="blks">${bloeckeHtml(e)}</div>
    <p class="small" style="margin-top:8px">Antippen: auswählen, dann verschieben oder löschen. Lange halten: bearbeiten. Lange halten und ziehen: an eine andere Stelle.</p>` : `${fluss}
    ${fmtLeisteHtml()}
    ${ocrHtml()}
    <div class="tools">
      <button class="btn sm" data-act="rec" data-v="diktat">${ic('mic')}Sprechen</button>
      <label class="btn sm">${ic('cam')}Foto<input type="file" accept="image/*" capture="environment" class="efile"></label>
      <label class="btn sm">${ic('pics')}Upload<input type="file" accept="image/*" multiple class="efile"></label>
      ${e.bilder.length ? `<button class="btn sm" data-act="ocrall">${ic('txt')}Text erkennen</button>` : ''}
    </div>
    <p class="small" style="margin-top:8px">Fotos kommen an die Stelle, wo du zuletzt geschrieben hast.${e.bilder.length ? ' Zweimal tippen: Foto einen Schritt grösser. Lange halten: zuschneiden oder drehen. Lange halten und ziehen: verschieben, an die Hilfslinie links, Mitte oder rechts, zwischen Absätze oder an ein anderes Bild.' : ''} Mit «Blöcke» oben verschiebst du ganze Absätze.</p>`}
    <div class="k mt">Rubrik</div>
    <div class="chips">${rubChips.join('')}</div>
    <p class="small" style="margin-top:10px">Die Rubrik sagt, was für eine Art Notiz es ist. Worum es geht, sagen die Schlagwörter. Beginnt der Titel mit einer Rubrik und einem Punkt, z.B. «Film. Erstes Bild», ordnet die App die Notiz selbst ein.</p>
    ${editTagsHtml(e)}
    ${id ? `<div class="mt"><button class="btn sm" data-act="del">${S.delConfirm ? 'Wirklich löschen?' : 'Notiz löschen'}</button></div>` : ''}
  </div>`;
}
function editBinden() {
  const t = $('#et'), x = $('#ex');
  const felder = [...document.querySelectorAll('.ed-x')];
  const tippen = () => {
    if (Date.now() - (S.edit.tipp || 0) > 1200) { merken(); const u = $('[data-act="eundo"]'); if (u) u.disabled = false; }
    S.edit.tipp = Date.now();
  };
  const auto = () => {
    tippen();
    S.edit.title = t.value;
    if (S.edit.manuell) return;
    const p = parseTitel(t.value); const r = p && rubrikName(p.wort);
    const neu = r || null;
    if (neu !== S.edit.rubrik) { S.edit.rubrik = neu; document.querySelectorAll('[data-act="erub"]').forEach(b => b.classList.toggle('on', (b.dataset.v || null) === neu)); }
  };
  t.addEventListener('input', auto);
  if (S.edit.bloecke) { t.addEventListener('keydown', ev => { if (ev.key === 'Enter') { ev.preventDefault(); t.blur(); } }); bloeckeGesten(); return; }
  t.addEventListener('keydown', ev => { if (ev.key === 'Enter') { ev.preventDefault(); x.focus(); const r = document.createRange(); r.setStart(x, 0); r.collapse(true); const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r); } });
  // Mehrere Textfelder, dazwischen die Bilder. Beim Tippen wird daraus wieder ein Text mit den Stellen der Bilder.
  // Stelle der Schreibmarke, gezählt im gespeicherten Text (für neue Fotos)
  const stelle = f => {
    const sel = getSelection(); if (!sel.rangeCount || !f.contains(sel.anchorNode)) return;
    S.edit.cur = { seg: +f.dataset.seg, pos: mdStelle(f, sel.anchorNode, sel.anchorOffset) };
  };
  bildGesten();
  felder.forEach(f => {
    f.addEventListener('input', () => {
      tippen();
      const nb = S.edit.bilder.length;
      const werte = felder.map(y => mdAusFeld(y));
      f.classList.toggle('leer', !werte[felder.indexOf(f)].trim() && !f.querySelector('li'));
      const r = zusammensetzen(werte, S.edit.gruppen, medien(S.edit.bilder, S.edit.audio));
      S.edit.text = r.text; S.edit.bilder = r.bilder.slice(0, nb); S.edit.audio = r.bilder.slice(nb); stelle(f);
    });
    ['keyup', 'click', 'focus'].forEach(a => f.addEventListener(a, () => stelle(f)));
  });
  fmtBinden(felder, f => f.dispatchEvent(new Event('input')));
  document.querySelectorAll('.cap').forEach(c => {
    c.addEventListener('input', () => { tippen(); const i = +c.dataset.i; S.edit.bilder[i] = Object.assign({}, S.edit.bilder[i], { u: c.value }); });
    c.addEventListener('keydown', ev => { if (ev.key === 'Enter') { ev.preventDefault(); c.blur(); } });
  });
  document.querySelectorAll('.bxe').forEach(c => {
    const hb = () => { c.style.height = 'auto'; c.style.height = Math.max(44, c.scrollHeight) + 'px'; }; hb();
    c.addEventListener('input', () => { tippen(); hb(); const i = +c.dataset.i; S.edit.bilder[i] = Object.assign({}, S.edit.bilder[i], { x: c.value }); });
  });
  document.querySelectorAll('.efile').forEach(f => f.addEventListener('change', async () => {
    const neu = await fotosLesen(f.files); f.value = ''; if (neu.length) { merken(); bilderEinfuegen(neu); } render(); if (neu.length) textErkennen(neu);
  }));
  if (S.edit.springen) springenNachRender();
  else if (!S.edit.id && !S.edit.title && !S.edit.text) t.focus();
}
// Neue Fotos kommen ans Ende der Zeile, in der zuletzt geschrieben wurde (sonst ans Ende).
function bilderEinfuegen(neu) {
  const e = S.edit; let p = e.text.length;
  if (e.cur) {
    const { segs, starts } = abschnitte(e.text, medien(e.bilder, e.audio)); const s = segs[e.cur.seg];
    if (s != null) { let q = s.indexOf('\n', Math.min(e.cur.pos || 0, s.length)); if (q < 0) q = s.length; p = starts[e.cur.seg] + q; }
  }
  neu.forEach(b => { b.p = p; });
  e.bilder.push(...neu); e.cur = null;
}
async function editSpeichern() {
  const e = S.edit; const id = e.id || uid();
  const alt = e.id ? S.byId.get(e.id) : null;
  if (!e.title.trim() && !e.text.trim() && !e.bilder.length && !e.audio.length) { S.edit = null; zurueck(); return; }
  const text = e.text.replace(/\s+$/, '');
  const bilder = [];
  for (const b0 of e.bilder) {
    const b = b0.p == null || b0.p > text.length ? Object.assign({}, b0, { p: bildStelle(b0, text.length) }) : b0;
    if (b.u != null && !b.u.trim()) delete b.u;
    if (b.x != null && !b.x.trim()) delete b.x;
    if (!b.neu) { bilder.push(b); continue; }
    // Gibt es dasselbe Foto (unbearbeitet) schon in einer Notiz? Dann denselben Speicher benutzen.
    let schon = null;
    if (b.h && !b.e) for (const n of S.notes) { schon = (n.bilder || []).find(x => x.h === b.h && !x.e && x.b); if (schon) break; }
    let bid, tid;
    if (schon) { bid = schon.b; tid = schon.t; }
    else {
      bid = uid(); tid = uid();
      await DB.put('blobs', [{ id: bid, blob: b.full }, { id: tid, blob: b.th }]);
      S.urls.set(bid, URL.createObjectURL(b.full)); S.urls.set(tid, b.url);
    }
    const ref = { b: bid, t: tid, p: b.p };
    if (b.h) ref.h = b.h;
    if (b.u) ref.u = b.u.trim();
    if (b.x) ref.x = b.x.trim();
    if (b.tb) ref.tb = true;
    if (b.e) {
      ref.e = b.e;
      if (b.o) ref.o = b.o;
      else if (b.orig) { const oid = uid(); await DB.put('blobs', { id: oid, blob: b.orig }); ref.o = { b: oid }; }
    }
    bilder.push(ref);
  }
  const audio = [];
  for (const a0 of e.audio) {
    const a = a0.p == null || a0.p > text.length ? Object.assign({}, a0, { p: bildStelle(a0, text.length) }) : a0;
    if (!a.neu) { audio.push(a); continue; }
    const aid = uid(); await DB.put('blobs', { id: aid, blob: a.blob });
    S.urls.set(aid, a.url); audio.push({ a: aid, d: a.d, typ: a.blob.type, p: a.p });
  }
  const tonIds = new Set(audio.map(a => a.a));
  if (alt) {
    const behalten = new Set(bilder.flatMap(b => [b.b, b.t, b.o && b.o.b]));
    const weg = (alt.bilder || []).flatMap(b => [b.b, b.t, b.o && b.o.b]).filter(id => id && !behalten.has(id) && !blobAnderswo(id, alt.id))
      .concat((alt.audio || []).filter(a => !tonIds.has(a.a)).map(a => a.a));
    if (weg.length) await DB.del('blobs', weg);
  }
  const n = Object.assign(alt || { id, created: Date.now(), tags: [], abgelehnt: [] },
    { title: e.title.trim(), text, rubrik: e.rubrik || null, bilder, audio, updated: Date.now() },
    e0tags(e) ? { tags: e.tags.slice(), abgelehnt: e.abgelehnt.slice() } : {});
  await speichern(n);
  S.edit = null;
  if (alt) zurueck(); else ersetze('#/n/' + encodeURIComponent(id));
}

// ---------- Blöcke (Wunsch Lisa): Absätze und Bildgruppen als Blöcke verschieben, antippen zum Bearbeiten ----------
// Ein Textblock = ein Absatz (eine Zeile) oder eine ganze Liste. Ein Medienblock = eine Reihe Fotos und/oder Tonaufnahmen.
function bloeckeVon(e) {
  const all = medien(e.bilder, e.audio); const { segs, gruppen } = abschnitte(e.text, all); const out = [];
  segs.forEach((s, i) => {
    let cur = null;
    for (const l of s.split('\n')) {
      if (!l.trim()) { if (cur) cur.lz++; continue; }
      const liste = !!mdZeile(l).typ;
      if (cur && liste && cur.liste && !cur.lz) { cur.t += '\n' + l; continue; }
      cur = { art: 'text', t: l, lz: 0, liste }; out.push(cur);
    }
    if (gruppen[i] && gruppen[i].length) out.push({ art: 'medien', js: gruppen[i] });
  });
  return out;
}
function bloeckeAnwenden(e, out) {
  const nb = e.bilder.length; const all = medien(e.bilder, e.audio).map(x => Object.assign({}, x));
  let text = '', vor = null; const bi = [], au = [];
  for (const bl of out) {
    if (bl.art === 'text') {
      text = !text ? bl.t : vor && vor.art === 'text' ? text + '\n' + '\n'.repeat(vor.lz) + bl.t : text + '\n\n' + bl.t;
    } else bl.js.forEach(j => { all[j].p = text.length; (j < nb ? bi : au).push(all[j]); });
    vor = bl;
  }
  e.text = text; e.bilder = bi; e.audio = au; e.cur = null;
}
function bloeckeHtml(e) {
  const out = bloeckeVon(e); const nb = e.bilder.length; const all = medien(e.bilder, e.audio);
  if (!out.length) return '<p class="small"><i>Noch nichts zum Verschieben.</i></p>';
  return out.map((bl, k) => {
    const an = e.blkSel === k;
    const inhalt = bl.art === 'text' ? `<div class="txt">${mdHtml(bl.t)}</div>`
      : `<div class="blk-m">${bl.js.filter(j => j < nb).map(j => `<img src="${esc(all[j].url || bildUrl(all[j], false))}" alt="" draggable="false">`).join('')}${bl.js.filter(j => j >= nb).map(() => `<span class="blk-ton">${ic('mic', 'sm')}Tonaufnahme</span>`).join('')}</div>`;
    return `<div class="blk${an ? ' sel' : ''}" data-act="bsel" data-b="${k}">${inhalt}</div>`
      + (an ? `<div class="blk-akt"><button data-act="bbearb" data-b="${k}">Bearbeiten</button>${k > 0 ? `<button data-act="bschieb" data-b="${k}" data-v="-1">Nach oben</button>` : ''}${k < out.length - 1 ? `<button data-act="bschieb" data-b="${k}" data-v="1">Nach unten</button>` : ''}<button data-act="bweg" data-b="${k}">Löschen</button></div>` : '');
  }).join('');
}
function blockVerschieben(von, nach) {
  const e = S.edit; const out = bloeckeVon(e); if (von === nach || von < 0 || von >= out.length) return;
  merken(); const [bl] = out.splice(von, 1); const ziel = Math.max(0, Math.min(out.length, nach)); out.splice(ziel, 0, bl);
  bloeckeAnwenden(e, out);
  // Auswahl bleibt beim verschobenen Block
  const neu = bloeckeVon(e); let k = ziel; if (!neu[k] || neu[k].art !== bl.art) k = neu.findIndex(x => x.art === bl.art && (x.art !== 'text' || x.t === bl.t)); e.blkSel = k;
  taktil(); render();
}
function blockLoeschen(k) {
  const e = S.edit; const out = bloeckeVon(e); const bl = out[k]; if (!bl) return;
  merken(); const nb = e.bilder.length; const all = medien(e.bilder, e.audio);
  // Fotos weg, ihre Abschrift bleibt als Text an dieser Stelle
  const ersatz = bl.art === 'medien' ? bl.js.filter(j => j < nb && (all[j].x || '').trim()).map(j => ({ art: 'text', t: all[j].x.trim(), lz: 0 })) : [];
  out.splice(k, 1, ...ersatz);
  // Medien, die in keinem Block mehr stehen, fallen beim Zusammensetzen weg
  bloeckeAnwenden(e, out);
  e.blkSel = null; render();
}
// Wechsel zurück zum Schreiben, Schreibmarke ans Ende des gewählten Absatzes
function blockBearbeiten(k) {
  const e = S.edit; const out = bloeckeVon(e); const bl = out[k]; e.bloecke = false; e.blkSel = null;
  let seg = 0, zeile = -1, n = 0;
  for (let q = 0; q <= k && q < out.length; q++) {
    if (out[q].art === 'medien') { seg++; n = 0; continue; }
    const z = out[q].t.split('\n').length; zeile = n + z - 1; n += z + out[q].lz;
  }
  e.springen = bl && bl.art === 'medien' ? { seg: seg - 1, bild: true } : { seg, zeile };
  render();
}
function springenNachRender() {
  const e = S.edit; const sp = e && e.springen; if (!sp) return; e.springen = null;
  const felder = [...document.querySelectorAll('.ed-x')];
  if (sp.bild) { const r = document.querySelectorAll('.edimgs, .audio')[0]; const f = felder[sp.seg]; const ziel = f && f.nextElementSibling || r; if (ziel) ziel.scrollIntoView({ block: 'center' }); return; }
  const f = felder[sp.seg]; if (!f) return;
  const zeilen = [...f.querySelectorAll('li, div')].filter(x => !x.querySelector('li, div'));
  const el = zeilen[Math.max(0, sp.zeile)] || f;
  f.focus(); const r = document.createRange(); r.selectNodeContents(el); r.collapse(false); const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r);
  el.scrollIntoView({ block: 'center' });
}
// Lange halten und ziehen: Block an eine andere Stelle. Eine gestrichelte Linie zeigt, wo er hinkommt.
const BZ = { st: null, weg: false };
function bloeckeGesten() {
  document.querySelectorAll('.blk').forEach(blk => {
    const k = +blk.dataset.b; let lang = null, sx = 0, sy = 0, phase = null;
    const start = (x, y) => { sx = x; sy = y; phase = 'wartet'; lang = setTimeout(() => { lang = null; phase = 'gehalten'; blk.classList.add('gehalten'); taktil(); }, 450); };
    const bewegen = (x, y, ev) => {
      const weg = Math.hypot(x - sx, y - sy) > 8;
      if (phase === 'wartet' && weg) { clearTimeout(lang); lang = null; phase = null; return; }
      if (phase === 'gehalten' || phase === 'zieht') { if (ev.cancelable) ev.preventDefault(); if (weg && phase === 'gehalten') { phase = 'zieht'; blockZiehenStart(k, blk, sx, sy); } if (phase === 'zieht') blockZiehenBewegen(x, y); }
    };
    const ende = ev => { clearTimeout(lang); lang = null; blk.classList.remove('gehalten'); const ph = phase; phase = null;
      if (ph === 'zieht') { if (ev.cancelable) ev.preventDefault(); blockZiehenEnde(true); } else if (ph === 'gehalten') { if (ev.cancelable) ev.preventDefault(); BZ.weg = true; setTimeout(() => { BZ.weg = false; }, 400); blockLangGehalten(k); } };
    blk.addEventListener('touchstart', ev => { if (ev.touches.length === 1) start(ev.touches[0].clientX, ev.touches[0].clientY); }, { passive: true });
    blk.addEventListener('touchmove', ev => bewegen(ev.touches[0].clientX, ev.touches[0].clientY, ev), { passive: false });
    blk.addEventListener('touchend', ende);
    blk.addEventListener('touchcancel', () => { clearTimeout(lang); phase = null; blk.classList.remove('gehalten'); if (BZ.st) blockZiehenEnde(false); });
    blk.addEventListener('mousedown', ev => { if (ev.button) return; start(ev.clientX, ev.clientY);
      const mm = e2 => bewegen(e2.clientX, e2.clientY, e2);
      const mu = e2 => { removeEventListener('mousemove', mm); removeEventListener('mouseup', mu); ende(e2); };
      addEventListener('mousemove', mm); addEventListener('mouseup', mu); });
    blk.addEventListener('contextmenu', ev => ev.preventDefault());
    blk.addEventListener('selectstart', ev => ev.preventDefault());
  });
}
// Wie bei Fotos: lange halten und loslassen = bearbeiten (Text: zurück zum Schreiben an dieser Stelle, Fotos: Foto bearbeiten)
function blockLangGehalten(k) {
  const e = S.edit; const bl = bloeckeVon(e)[k]; if (!bl) return;
  if (bl.art === 'medien' && bl.js.some(j => j < e.bilder.length)) { e.blkSel = k; fotoOeffnen(bl.js.find(j => j < e.bilder.length)); return; }
  blockBearbeiten(k);
}
function blockZiehenStart(k, blk, x, y) {
  const r = blk.getBoundingClientRect();
  const gh = blk.cloneNode(true); gh.className = 'blk blk-geist'; gh.style.width = r.width + 'px'; document.body.appendChild(gh);
  const linie = document.createElement('div'); linie.className = 'zieh-linie'; linie.hidden = true; document.body.appendChild(linie);
  blk.classList.add('zieht');
  BZ.st = { k, blk, gh, linie, dx: x - r.left, dy: y - r.top, ziel: null };
}
function blockZiehenBewegen(x, y) {
  const z = BZ.st; if (!z) return;
  z.gh.style.transform = `translate(${x - z.dx}px, ${y - z.dy}px)`;
  if (y < 80) scrollBy(0, -14); else if (y > innerHeight - 80) scrollBy(0, 14);
  const alle = [...document.querySelectorAll('.blk:not(.blk-geist)')];
  // Lücke finden: vor dem ersten Block, dessen Mitte unter dem Finger liegt
  let ziel = alle.length;
  for (let q = 0; q < alle.length; q++) { const r = alle[q].getBoundingClientRect(); if (y < r.top + r.height / 2) { ziel = q; break; } }
  z.ziel = ziel;
  if (ziel === z.k || ziel === z.k + 1) { z.linie.hidden = true; return; }
  const ref = alle[Math.min(ziel, alle.length - 1)].getBoundingClientRect();
  const top = ziel < alle.length ? ref.top - 6 : ref.bottom + 4;
  z.linie.hidden = false; z.linie.style.cssText = `left:${ref.left}px;width:${ref.width}px;top:${top}px`;
}
function blockZiehenEnde(anwenden) {
  const z = BZ.st; BZ.st = null; if (!z) return;
  z.gh.remove(); z.linie.remove(); z.blk.classList.remove('zieht');
  BZ.weg = true; setTimeout(() => { BZ.weg = false; }, 400);
  if (!anwenden || z.ziel == null || z.ziel === z.k || z.ziel === z.k + 1) return;
  blockVerschieben(z.k, z.ziel > z.k ? z.ziel - 1 : z.ziel);
}
document.addEventListener('click', ev => { if (BZ.weg && ev.target.closest && ev.target.closest('.blk')) { BZ.weg = false; ev.stopImmediatePropagation(); ev.preventDefault(); } }, true);

// ---------- Rückgängig ----------
// Beim Bearbeiten: jeder Schritt (Tippen, Foto, Rubrik, Ton) lässt sich zurücknehmen.
function merken() {
  const e = S.edit; if (!e) return;
  e.verlauf = e.verlauf || [];
  e.verlauf.push({ title: e.title, text: e.text, rubrik: e.rubrik, manuell: e.manuell, bilder: e.bilder.slice(), audio: e.audio.slice(), tags: (e.tags || []).slice(), abgelehnt: (e.abgelehnt || []).slice(), ocrListe: e.ocr ? e.ocr.liste.slice() : null });
  if (e.verlauf.length > 100) e.verlauf.shift();
}
function editRueckgaengig() {
  const e = S.edit; if (!e || !e.verlauf || !e.verlauf.length) return;
  const st = e.verlauf.pop(); const ol = st.ocrListe; delete st.ocrListe;
  Object.assign(e, st); if (e.ocr && ol) { e.ocr.liste = ol; e.ocr.hinweis = ''; } e.tipp = 0; render();
}
// In der Notiz: Schlagwörter und Rubrik
function notizMerken(n) { S.notizUndo = { id: n.id, daten: structuredClone(nurDaten(n)) }; }
async function notizRueckgaengig() {
  const u = S.notizUndo; if (!u) return; const n = S.byId.get(u.id); if (!n) return;
  for (const k of Object.keys(n)) if (k[0] !== '_') delete n[k];
  Object.assign(n, u.daten); S.notizUndo = null; await speichern(n); render();
}
// Gelöschte Notiz zurückholen
async function loeschenRueckgaengig() {
  const g = S.geloescht; if (!g) return;
  if (g.blobs.length) await DB.put('blobs', g.blobs);
  for (const b of g.blobs) S.urls.set(b.id, URL.createObjectURL(b.blob));
  S.geloescht = null; await speichern(g.note); render();
}

// ---------- Fotos einlesen ----------
// Fingerabdruck eines Fotos: Dasselbe Foto in einer zweiten Notiz wird nicht kopiert, sondern mitbenutzt.
async function fingerabdruck(file) {
  try { const h = await crypto.subtle.digest('SHA-256', await file.arrayBuffer());
    return [...new Uint8Array(h).slice(0, 12)].map(x => x.toString(16).padStart(2, '0')).join(''); } catch (e) { return null; }
}
// Wird ein Bild-Speicher noch von einer anderen Notiz gebraucht? Dann nicht löschen.
function blobAnderswo(id, ausser) {
  for (const n of S.notes) { if (n.id === ausser) continue; for (const b of n.bilder || []) if (b.b === id || b.t === id || (b.o && b.o.b === id)) return true; }
  return false;
}
// Aufnahmezeit eines Fotos: aus den Kamera-Angaben im Bild (EXIF), sonst das Datum der Datei
async function aufnahmeZeit(file) {
  try {
    const v = new DataView(await file.slice(0, 256 * 1024).arrayBuffer());
    if (v.getUint16(0) !== 0xFFD8) throw 0;
    let o = 2;
    while (o + 4 < v.byteLength) {
      const m = v.getUint16(o), len = v.getUint16(o + 2);
      if (m === 0xFFE1 && v.getUint32(o + 4) === 0x45786966) {
        const t = o + 10; const le = v.getUint16(t) === 0x4949;
        const u16 = k => v.getUint16(k, le), u32 = k => v.getUint32(k, le);
        const eintraege = ifd => { const n = u16(t + ifd); const r = {}; for (let i = 0; i < n; i++) { const e = t + ifd + 2 + i * 12; r[u16(e)] = e; } return r; };
        const text = e => { let st = ''; const off = t + u32(e + 8); for (let i = 0; i < 19; i++) st += String.fromCharCode(v.getUint8(off + i)); return st; };
        const i0 = eintraege(u32(t + 4)); let st = null;
        if (i0[0x8769]) { const ex = eintraege(u32(i0[0x8769] + 8)); if (ex[0x9003]) st = text(ex[0x9003]); }
        if (!st && i0[0x0132]) st = text(i0[0x0132]);
        const m2 = st && st.match(/^(\d{4}):(\d\d):(\d\d) (\d\d):(\d\d):(\d\d)/);
        if (m2) return new Date(+m2[1], m2[2] - 1, +m2[3], +m2[4], +m2[5], +m2[6]).getTime();
        break;
      }
      if (m === 0xFFDA) break;
      o += 2 + len;
    }
  } catch (e) { }
  return file.lastModified || 0;
}
// Mehrere Fotos auf einmal (Wunsch Lisa): vom ältesten zum neusten einfügen
async function fotosLesen(files) {
  const out = [];
  for (const [k, file] of [...files].entries()) {
    try {
      const h = await fingerabdruck(file); const zeit = await aufnahmeZeit(file);
      const full = await verkleinern(file, 1600, .84), th = await verkleinern(file, 360, .8);
      out.push({ neu: true, full, th, url: URL.createObjectURL(th), datei: file, h, _z: zeit, _k: k });
    } catch (err) { /* Bild nicht lesbar */ }
  }
  out.sort((a, b) => a._z - b._z || a._k - b._k); out.forEach(b => { delete b._z; delete b._k; });
  return out;
}
document.addEventListener('change', async ev => {
  const art = ev.target.dataset && ev.target.dataset.neu; if (!art) return;
  const bilder = await fotosLesen(ev.target.files);
  ev.target.value = '';
  if (!bilder.length) return;
  S.edit = { id: null, title: '', text: '', rubrik: null, manuell: false, bilder, audio: [] };
  S.homeScroll = window.scrollY; geh('#/neu');
  textErkennen(bilder);
});

// ---------- Text auf Fotos erkennen ----------
// Läuft ganz auf dem Gerät (Programm «Tesseract»). Alle Dateien dafür liegen im Ordner ocr/ bei der App.
// Es geht kein Bild und kein Text an einen fremden Server. Beim ersten Mal lädt die App etwa 8 MB nach,
// danach geht es auch ohne Internet.
let ocrWorker = null;
function skriptLaden(src) {
  return new Promise((ok, fehler) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = fehler; document.head.appendChild(s); });
}
function ocrStarten() {
  if (!ocrWorker) ocrWorker = (async () => {
    if (!window.Tesseract) await skriptLaden('ocr/tesseract.min.js');
    const basis = new URL('ocr/', location.href).href;
    return Tesseract.createWorker(['deu', 'eng'], 1, {
      workerPath: basis + 'worker.min.js', corePath: basis, langPath: basis, gzip: true, workerBlobURL: false,
      logger: m => { const o = S.edit && S.edit.ocr; if (!o || !o.laeuft) return;
        const st = m.status === 'recognizing text' ? 'liest' : 'laedt';
        if (st !== o.phase) { o.phase = st; ocrZeigen(); } },
    });
  })().catch(e => { ocrWorker = null; throw e; });
  return ocrWorker;
}
async function ocrBild(b) {
  // Am besten das ursprüngliche Foto in guter Auflösung, bei zugeschnittenen Fotos den Ausschnitt.
  if (b.datei && !b.e) return verkleinern(b.datei, 2600, .9);
  if (b.full instanceof Blob) return b.full;
  if (b.b) { const r = await DB.get('blobs', b.b); if (r) return r.blob; }
  if (typeof b.full === 'string') return b.full;
  return null;
}
function ocrText(data) {
  // Nur Absätze, die sicher erkannt sind. Auf Fotos von Werken findet das Programm sonst oft Fantasie-Buchstaben.
  const abs = [];
  for (const bl of data.blocks || []) for (const pa of bl.paragraphs || []) {
    const w = (pa.lines || []).flatMap(l => l.words || []);
    const gut = w.filter(x => x.confidence >= 55 && /[A-Za-zÄÖÜäöüÉéÈèÀà]{2,}/.test(x.text));
    if (gut.length < 2 || gut.length / Math.max(1, w.length) < .6 || pa.confidence < 55) continue;
    let t = (pa.lines || []).map(l => l.text.trim()).join('\n');
    t = t.replace(/([a-zäöüß])[-¬]\n([a-zäöüß])/g, '$1$2').replace(/\s*\n\s*/g, ' ').replace(/[ \t]{2,}/g, ' ').trim();
    if (t) abs.push(t);
  }
  return abs.join('\n\n');
}
async function textErkennen(bilder) {
  const e = S.edit; if (!e) return;
  e.ocr = e.ocr || { liste: [], laeuft: false, warte: [], leer: 0, gelesen: new Set() };
  const o = e.ocr;
  const neu = bilder.filter(b => !o.warte.some(x => bkey(x) === bkey(b)) && !o.gelesen.has(bkey(b)));
  o.hinweis = neu.length ? '' : 'Alle Fotos sind schon gelesen.';
  o.warte.push(...neu);
  if (o.laeuft || !neu.length) { ocrZeigen(); return; }
  o.laeuft = true; o.fehler = ''; o.leer = 0; o.fertig = 0; o.phase = ocrWorker ? 'liest' : 'laedt'; ocrZeigen();
  try {
    const w = await ocrStarten();
    while (o.warte.length && S.edit === e) {
      const b = o.warte[0]; ocrZeigen();
      const quelle = await ocrBild(b);
      let text = '';
      if (quelle) { const r = await w.recognize(quelle, {}, { text: true, blocks: true }); text = ocrText(r.data); }
      o.warte.shift(); o.fertig++; o.gelesen.add(bkey(b));
      if (text) o.liste.push({ k: uid(), bild: b, url: b.url || bildUrl(b, false), text }); else o.leer++;
      ocrZeigen();
    }
  } catch (err) {
    o.fehler = navigator.onLine ? 'Die Texterkennung hat nicht geklappt. Bitte nochmals «Text erkennen» antippen.'
      : 'Die Texterkennung braucht beim ersten Mal Internet. Danach geht sie auch ohne.';
    o.warte = [];
  }
  o.laeuft = false;
  if (S.edit === e) ocrZeigen();
}
function ocrHtml() {
  const e = S.edit; const o = e && e.ocr;
  // Welche Bilder lesen? (Wunsch Lisa) Antippen wählt aus, dann «Text erkennen».
  let h = '';
  if (e && e.ocrWahl) {
    const w = e.ocrWahl;
    h += `<div class="ocrwahl"><span class="k">Text erkennen auf welchen Bildern?</span>
      <div class="ow-bilder">${e.bilder.map((b, i) => `<button class="ow${w.includes(i) ? ' on' : ''}" data-act="ocrw" data-i="${i}" aria-pressed="${w.includes(i)}"><img src="${esc(b.url || bildUrl(b, false))}" alt="">${w.includes(i) ? `<span class="ow-ok">${ic('ok')}</span>` : ''}</button>`).join('')}</div>
      <div class="ocr-b"><button data-act="ocrwlos"${w.length ? '' : ' disabled'}>Text erkennen${w.length ? ' (' + w.length + ')' : ''}</button><button data-act="ocrwalle">${w.length === e.bilder.length ? 'Keine' : 'Alle'}</button><button data-act="ocrwweg">Abbrechen</button></div></div>`;
  }
  if (!o) return `<div id="ocrbox">${h}</div>`;
  if (o.laeuft) {
    const gesamt = o.fertig + o.warte.length;
    h += `<div class="sugline">${o.phase === 'laedt' ? 'Texterkennung wird geladen …' : `Text wird erkannt … Bild ${Math.min(o.fertig + 1, gesamt)} von ${gesamt}`}</div>`;
  }
  if (o.liste.length) {
    h += `<div class="ocr"><div class="ocr-kopf"><span class="k">Erkannter Text</span>
      ${o.liste.length > 1 ? `<button data-act="ocrnimm" data-k="alle">Alles übernehmen</button>` : ''}</div>
      ${o.liste.map(r => `<div class="ocr-r"><img src="${esc(r.url)}" alt="">
        <div class="ocr-t"><p>${esc(r.text).replace(/\n\n/g, '</p><p>')}</p>
        <div class="ocr-b"><button data-act="ocrnimm" data-k="${r.k}">Übernehmen</button><button data-act="ocrweg" data-k="${r.k}">Weg</button></div></div></div>`).join('')}
    </div>`;
  }
  if (!o.laeuft && o.leer) h += `<p class="small" style="margin-top:8px">Auf ${o.leer === 1 ? 'einem Bild' : o.leer + ' Bildern'} hat die App keinen Text gefunden.</p>`;
  if (o.fehler || o.hinweis) h += `<p class="small" style="margin-top:8px">${esc(o.fehler || o.hinweis)}</p>`;
  return `<div id="ocrbox">${h}</div>`;
}
function ocrZeigen() { const el = $('#ocrbox'); if (el) el.outerHTML = ocrHtml(); }
function ocrUebernehmen(k) {
  const o = S.edit.ocr; const nimm = k === 'alle' ? o.liste.slice() : o.liste.filter(r => r.k === k);
  if (!nimm.length) return;
  merken();
  // Der erkannte Text gehört zu seinem Bild (Abschrift). So bleiben Foto und Text beisammen, auch wenn das Bild wandert.
  for (const r of nimm.slice().reverse()) {
    const j = S.edit.bilder.findIndex(b => bkey(b) === bkey(r.bild));
    if (j < 0) { textEinfuegen(S.edit, S.edit.text.length, r.text); continue; }
    const b = S.edit.bilder[j], alt = (b.x || '').trim();
    S.edit.bilder[j] = Object.assign({}, b, { x: alt ? alt + '\n\n' + r.text : r.text });
  }
  o.liste = o.liste.filter(r => !nimm.includes(r)); o.leer = 0;
  render();
}
function ocrWeg(k) { const o = S.edit.ocr; o.liste = o.liste.filter(r => r.k !== k); render(); }

// ---------- Importieren (Apple Notizen) ----------
// Zwei Wege: 1) Auf dem iPhone in Apple Notizen: «Als Markdown exportieren» → in Dateien sichern, hier wählen.
// 2) Viele Notizen auf einmal: Auf dem Mac «Apple Notizen exportieren.command» starten, die Dateien
//    aus dem Ordner «Apple-Notizen-Export» aufs iPhone schicken und hier alle wählen.
// Alles bleibt auf dem Gerät.
function mdZuNotiz(text, dateiname, datum) {
  const zeilen = String(text).replace(/\r/g, '').split('\n');
  while (zeilen.length && !zeilen[0].trim()) zeilen.shift();
  const titel = (zeilen.shift() || '').replace(/^#{1,6}\s*/, '').replace(/\*\*|__/g, '').trim()
    || dateiname.replace(/\.(md|markdown|txt)$/i, '');
  const rest = zeilen.join('\n')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/^#{1,6}\s+/gm, '').replace(/\*\*(.+?)\*\*/g, '$1').replace(/__(.+?)__/g, '$1')
    .replace(/^\s*[-*]\s+\[[ xX]\]\s+/gm, '– ').replace(/^\s*[-*+]\s+/gm, '– ')
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, (m, t, u) => t === u ? u : `${t} (${u})`)
    .replace(/\n{3,}/g, '\n\n').trim();
  return { titel, text: rest, erstellt: datum, geaendert: datum, bilder: [] };
}
function htmlZuNotiz(e) {
  const doc = new DOMParser().parseFromString(e.html || '', 'text/html');
  const bilder = [...doc.querySelectorAll('img')].map(i => i.getAttribute('src') || '').filter(u => u.startsWith('data:image'));
  doc.querySelectorAll('img, style, script').forEach(x => x.remove());
  doc.querySelectorAll('br').forEach(x => x.replaceWith('\n'));
  doc.querySelectorAll('li').forEach(x => x.prepend('– '));
  doc.querySelectorAll('div, p, li, h1, h2, h3, h4, tr, ul, ol').forEach(x => x.append('\n'));
  let text = (doc.body ? doc.body.textContent : '').replace(/ /g, ' ').replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
  const titel = String(e.titel || '').trim() || text.split('\n')[0].trim();
  if (text.startsWith(titel)) text = text.slice(titel.length).trim();
  return { titel, text, erstellt: Date.parse(e.erstellt) || Date.now(), geaendert: Date.parse(e.geaendert) || Date.parse(e.erstellt) || Date.now(), ordner: e.ordner || '', bilder };
}
const importSchluessel = (titel, datum) => norm(titel) + '|' + new Date(datum).toISOString().slice(0, 10);
const IST_BILD = /\.(jpe?g|png|heic|heif|gif|webp|tiff?)$/i;
const IST_TEXT = /\.(md|markdown|txt)$/i;
const dateiName = p => { const n = String(p).split(/[\\/]/).pop() || ''; try { return decodeURIComponent(n); } catch (e) { return n; } };
// ZIP-Datei auf dem Gerät auspacken (iPhone: Ordner in «Dateien» lange drücken → Komprimieren)
async function zipAuspacken(f) {
  const buf = new Uint8Array(await f.arrayBuffer()), dv = new DataView(buf.buffer);
  let e = buf.length - 22; while (e >= 0 && dv.getUint32(e, true) !== 0x06054b50) e--;
  if (e < 0) throw new Error('keine ZIP-Datei');
  let o = dv.getUint32(e + 16, true); const anzahl = dv.getUint16(e + 10, true), aus = [];
  for (let i = 0; i < anzahl; i++) {
    if (dv.getUint32(o, true) !== 0x02014b50) break;
    const art = dv.getUint16(o + 10, true), gr = dv.getUint32(o + 20, true), nl = dv.getUint16(o + 28, true),
      xl = dv.getUint16(o + 30, true), kl = dv.getUint16(o + 32, true), lo = dv.getUint32(o + 42, true);
    const name = new TextDecoder().decode(buf.subarray(o + 46, o + 46 + nl)); o += 46 + nl + xl + kl;
    if (name.endsWith('/') || /(^|\/)(__MACOSX|\.)/.test(name)) continue;
    const start = lo + 30 + dv.getUint16(lo + 26, true) + dv.getUint16(lo + 28, true);
    const roh = buf.subarray(start, start + gr);
    let blob;
    if (art === 0) blob = new Blob([roh]);
    else if (art === 8) blob = await new Response(new Blob([roh]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).blob();
    else continue;
    aus.push(new File([blob], dateiName(name), { lastModified: f.lastModified }));
  }
  return aus;
}
// Dateien sammeln: Man kann mehrmals Dateien hinzufügen, bevor man importiert.
async function importLesen(files) {
  if (!S.import || S.import.erledigt) S.import = { md: [], json: [], bilder: new Map(), fehler: 0 };
  if (S.import.laeuft) return;
  await importDateienRein(files);
  importAuswerten();
  if (S.route !== '#/einstellungen/import') geh('#/einstellungen/import'); else { S.keinScroll = true; render(); }
}
async function importDateienRein(files) {
  const I = S.import;
  for (const f of files) {
    try {
      if (/\.zip$/i.test(f.name) || f.type === 'application/zip') { await importDateienRein(await zipAuspacken(f)); continue; }
      if (IST_BILD.test(f.name) || /^image\//.test(f.type)) { I.bilder.set(dateiName(f.name).toLowerCase(), f); continue; }
      if (/(^|\/)\./.test(f.webkitRelativePath || f.name)) continue;
      const txt = await f.text();
      if (/\.json$/i.test(f.name) || f.type === 'application/json') I.json.push(...htmlListe(JSON.parse(txt)));
      else if (IST_TEXT.test(f.name) || /^text\//.test(f.type)) I.md.push({ txt, name: f.name, datum: f.lastModified || Date.now() });
    } catch (e) { I.fehler++; }
  }
}
const htmlListe = d => (d.notizen || d.notes || []).map(htmlZuNotiz);
// Bilder, auf die eine Markdown-Datei zeigt, kommen zu dieser Notiz.
function importAuswerten() {
  const I = S.import, benutzt = new Set(), liste = [];
  for (const m of I.md) {
    const x = mdZuNotiz(m.txt, m.name, m.datum);
    const refs = [...m.txt.matchAll(/!\[[^\]]*\]\(<?([^)>]+?)>?(?:\s+"[^"]*")?\)|<img[^>]+src="([^"]+)"/g)].map(r => dateiName(r[1] || r[2]).toLowerCase());
    for (const r of refs) { const b = I.bilder.get(r); if (b && !x.bilder.includes(b)) { x.bilder.push(b); benutzt.add(r); } }
    liste.push(x);
  }
  // Nur eine Notiz gewählt: alle Bilder gehören zu ihr
  if (I.md.length === 1 && !I.json.length) for (const [k, b] of I.bilder) if (!benutzt.has(k)) { liste[0].bilder.push(b); benutzt.add(k); }
  liste.push(...I.json);
  const vorhanden = new Set(S.notes.map(n => importSchluessel(n.title, n.created)));
  I.neu = []; I.doppelt = 0;
  for (const x of liste) { const k = importSchluessel(x.titel, x.erstellt); if (vorhanden.has(k)) I.doppelt++; else I.neu.push(x); vorhanden.add(k); }
  I.ohneNotiz = I.bilder.size - benutzt.size;
  I.fertig = 0; I.laeuft = false;
}
const istIOS = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Mac/.test(navigator.platform));
const IMPORT_ACCEPT = '.md,.markdown,.txt,.json,.zip,text/plain,text/markdown,application/json,application/zip,image/*';
function viewImport() {
  const I = S.import;
  const kopf = `<header class="top"><button class="ib" data-act="back" aria-label="Zurück">${ic('chevL')}</button>
      <span class="ttl">Importieren</span><span class="ib"></span></header>`;
  if (!I) return `<div class="view v-einst anleitung">${kopf}
    <p class="p">Du kannst Notizen aus Apple Notizen übernehmen, mit Bildern und Datum.</p>
    <div class="k mt">Eine Notiz</div>
    ${schritte(['In Apple Notizen die Notiz öffnen', '«Als Markdown exportieren» wählen und in «Dateien» sichern', 'Hier «Dateien wählen» und die Datei und ihre Bilder wählen'])}
    <div class="k mt">Ganzer Export-Ordner</div>
    ${istIOS() ? schritte(['In der App «Dateien» den Ordner lange drücken', '«Komprimieren» wählen', 'Hier «Dateien wählen» und die ZIP-Datei wählen'])
      : schritte(['Hier «Ganzer Ordner» wählen', 'Den Export-Ordner auswählen'])}
    <div class="k mt">Alle Notizen auf einmal, am Mac</div>
    ${schritte(['Im Finder den Ordner «Notizen App», dann «werkzeuge» öffnen', 'Doppelklick auf «Apple Notizen exportieren». Fragt der Mac, ob er die Notizen lesen darf: «Erlauben»', 'Warten, bis es fertig ist. Auf dem Schreibtisch liegt dann der Ordner «Apple-Notizen-Export»', istIOS() ? 'Den Ordner per AirDrop aufs iPhone schicken, komprimieren wie oben und hier wählen' : 'Hier «Ganzer Ordner» und diesen Ordner wählen'])}
    <p class="small">Du kannst danach noch weitere Dateien hinzufügen, bevor du importierst. Bilder kommen zu der Notiz, in der sie vorkommen. Alles bleibt auf diesem Gerät.</p>
    <div class="chips mt">
      <label class="btn pri">Dateien wählen<input type="file" multiple accept="${IMPORT_ACCEPT}" data-import="1" hidden></label>
      ${istIOS() ? '' : `<label class="btn">Ganzer Ordner<input type="file" webkitdirectory data-import="1" hidden></label>`}
    </div>
  </div>`;
  if (I.erledigt) return `<div class="view v-einst">${kopf}<p class="p">${I.erledigt} ${I.erledigt === 1 ? 'Notiz' : 'Notizen'} importiert.</p>
    <button class="btn pri" data-act="importzu">Zu den Notizen</button></div>`;
  const bilder = I.neu.reduce((z, x) => z + x.bilder.length, 0);
  const mehr = I.laeuft ? '' : `<div class="chips mt">
      <label class="ch add">+ Weitere Dateien<input type="file" multiple accept="${IMPORT_ACCEPT}" data-import="1" hidden></label>
      ${istIOS() ? '' : `<label class="ch add">+ Ganzer Ordner<input type="file" webkitdirectory data-import="1" hidden></label>`}
    </div>`;
  return `<div class="view v-einst">${kopf}
    <p class="p">${I.neu.length} ${I.neu.length === 1 ? 'neue Notiz' : 'neue Notizen'} gefunden${bilder ? `, mit ${bilder} ${bilder === 1 ? 'Bild' : 'Bildern'}` : ''}.</p>
    ${I.doppelt ? `<p class="small">${I.doppelt} ${I.doppelt === 1 ? 'Notiz ist' : 'Notizen sind'} schon da (gleicher Titel, gleicher Tag) und ${I.doppelt === 1 ? 'wird' : 'werden'} übersprungen.</p>` : ''}
    ${I.ohneNotiz ? `<p class="small">${I.ohneNotiz} ${I.ohneNotiz === 1 ? 'Bild passt' : 'Bilder passen'} noch zu keiner Notiz. Wähle auch die passenden Markdown-Dateien.</p>` : ''}
    ${I.fehler ? `<p class="small">${I.fehler} ${I.fehler === 1 ? 'Datei liess' : 'Dateien liessen'} sich nicht lesen.</p>` : ''}
    ${mehr}
    ${I.neu.length ? `<div class="k mt">Zum Beispiel</div>${I.neu.slice(0, 5).map(x => `<div class="imp"><b>${esc(x.titel)}</b><span>${esc(fmtTag(x.erstellt))}${x.bilder.length ? ` · ${x.bilder.length} ${x.bilder.length === 1 ? 'Bild' : 'Bilder'}` : ''}${x.ordner ? ' · Ordner ' + esc(x.ordner) : ''}</span></div>`).join('')}
    <div class="mt"><button class="btn pri" data-act="importok" ${I.laeuft ? 'disabled' : ''}>${I.laeuft ? `Wird importiert … ${I.fertig} von ${I.neu.length}` : `${I.neu.length} ${I.neu.length === 1 ? 'Notiz' : 'Notizen'} importieren`}</button></div>
    <p class="small" style="margin-top:12px">Die Rubrik erkennt die App am Titel, z.B. «Film. Erstes Bild». Datum und Bilder bleiben erhalten.</p>` : ''}
  </div>`;
}
async function dataUrlZuBlob(u) { return u instanceof Blob ? u : (await fetch(u)).blob(); }
async function importieren() {
  const I = S.import; if (!I || I.laeuft) return;
  I.laeuft = true; S.keinScroll = true; render();
  const stapel = [];
  for (const x of I.neu) {
    const bilder = [];
    for (const u of x.bilder) {
      try {
        const roh = await dataUrlZuBlob(u);
        const full = await verkleinern(roh, 1600, .84), th = await verkleinern(roh, 360, .8);
        const bid = uid(), tid = uid();
        await DB.put('blobs', [{ id: bid, blob: full }, { id: tid, blob: th }]);
        S.urls.set(bid, URL.createObjectURL(full)); S.urls.set(tid, URL.createObjectURL(th));
        bilder.push({ b: bid, t: tid });
      } catch (e) { /* Bild nicht lesbar */ }
    }
    const p = parseTitel(x.titel); const r = p && rubrikName(p.wort);
    const n = { id: uid(), created: x.erstellt, updated: x.geaendert || x.erstellt, title: x.titel, text: x.text, bilder, audio: [],
      tags: [], abgelehnt: [], rubrik: r || null, quelle: 'Aus Apple Notizen' + (x.ordner ? ` · Ordner ${x.ordner}` : '') };
    stapel.push(n); I.fertig++;
    if (stapel.length >= 50) { await DB.put('notes', stapel.map(nurDaten)); setNotes(S.notes.concat(stapel)); stapel.length = 0;
      const b = $('[data-act="importok"]'); if (b) b.textContent = `Wird importiert … ${I.fertig} von ${I.neu.length}`; }
  }
  if (stapel.length) { await DB.put('notes', stapel.map(nurDaten)); setNotes(S.notes.concat(stapel)); }
  I.erledigt = I.neu.length; I.laeuft = false; S.keinScroll = true; render();
}
document.addEventListener('change', ev => {
  if (!ev.target.dataset || !ev.target.dataset.import) return;
  const files = [...ev.target.files]; ev.target.value = '';
  if (files.length) importLesen(files);
});



// ---------- Anleitung ----------
// Mit den echten Symbolen der App und kleinen Beispielen, die genau so aussehen wie in der App.
const I = n => ic(n, 'inl');
const bsp = html => `<div class="bsp" aria-hidden="true">${html}</div>`;
const schritte = arr => `<div class="bsp schritte">${arr.map((x, i) => `<span>${i + 1}. ${x}</span>`).join('')}</div>`;
const ANLEITUNG = () => [
  ['Das Wichtigste', `<p class="p anl">Deine Notizen sind nur auf diesem Gerät gespeichert. Es gibt kein Konto und keine Synchronisation. Sichere sie darum ab und zu (siehe «Sicherung»).</p>
    <p class="p anl">Achtung: Wenn du die App vom Home-Bildschirm löschst, sind auch ihre Notizen weg. Mach vorher eine Sicherung.</p>`],
  ['Die Symbole oben', `<div class="bsp legende">
      <span>${I('plus')} Schreiben</span><span>${I('search')} Suchen</span><span>${I('filter')} Filter und Reihenfolge</span>
      <span>${I('list')} ${I('grid')} Liste oder Bilder</span><span>${I('settings')} Einstellungen</span></div>`],
  ['Neue Notiz', `${bsp(`<div class="mini-dock"><span class="dk">${ic('cam')}Foto</span><span class="dk mic">${ic('mic')}</span><span class="dk">${ic('pics')}Upload</span></div>`)}
    <p class="p anl">${I('mic')} In der Mitte sprechen: Die App nimmt auf und schreibt mit. ${I('cam')} «Foto» fotografiert direkt, ${I('pics')} «Upload» nimmt Bilder aus deinen Fotos. ${I('plus')} oben links ist zum Schreiben.</p>
    <p class="p anl">Sagst du am Schluss «Der Titel ist …», wird das der Titel.</p>
    ${bsp(`<span class="hint">«… und dann Regen. Der Titel ist Film Fluss»</span><span class="pfeil">${I('arrowD')}</span><span class="gross">FILM. FLUSS</span>`)}`],
  ['Text gestalten', `<p class="p anl">Beim Schreiben erscheint über der Tastatur eine Leiste: <b>F</b> fett, <i>K</i> kursiv, <u>U</u> unterstrichen, AA macht das Markierte zu Grossbuchstaben, • und 1. machen eine Liste, ⇥ und ⇤ rücken ein oder aus. Der farbige Punkt hinterlegt Markiertes mit einer Farbe. Salbeigrün im Text ist deine eigene Markierung, Vorschläge der App erkennst du an ✓ und ✕ oder «Übernehmen». Zuerst das Wort markieren, dann den Knopf antippen.</p>
    <p class="p anl">Ton: Bei einer Sprachnotiz steht zuerst der Text, dann die Aufnahme. Mit dem x daneben löschst du sie.</p>`],
  ['Rubriken und Schlagwörter', `<p class="p anl">Die <span class="gross">Rubrik</span> sagt, was für eine Art Notiz es ist: Film, Tagebuch, Atelier. Jede Notiz hat höchstens eine. <span class="gross">Schlagwörter</span> sagen, worum es geht: Bahnhof, Hände, Licht. Eine Notiz kann viele haben, und über sie findet die App verwandte Notizen.</p>
    <p class="p anl">Beginnt der Titel mit einer Rubrik und einem Punkt, ordnet die App die Notiz selbst ein:</p>
    ${bsp(`<span class="gross">FILM. SZENE AM BAHNHOF</span><span class="pfeil">${I('arrowD')}</span><span class="chips"><span class="ch on">Film</span></span>`)}
    <p class="p anl">Du kannst die Rubrik auch beim Bearbeiten unten wählen. Eine neue Rubrik machst du dort mit <span class="ch add">+ Neue Rubrik</span> oder in den Einstellungen unter «Rubriken verwalten». Dort kannst du mit ${I('pencil')} umbenennen und zusammenlegen und mit ${I('x')} entfernen.</p>`],
  ['Vorschläge der App', `<p class="p anl">Alles in Salbeigrün ist ein Vorschlag der App: Schlagwörter, eine Rubrik oder erkannter Text.</p>
    ${bsp(`<span class="chips"><span class="ch sug"><span class="sb">Regen&nbsp;${ic('ok')}</span><span class="sb">${ic('x')}</span></span></span>`)}
    <p class="p anl">${I('ok')} übernimmt den Vorschlag, ${I('x')} lehnt ihn ab. Abgelehnte Schlagwörter schlägt die App bei dieser Notiz nicht mehr vor.</p>
    <p class="p anl">Unter «Passt dazu» zeigt die App Notizen mit gemeinsamen Schlagwörtern oder Wörtern.</p>`],
  ['Fotos und Text erkennen', `<p class="p anl">Beim Bearbeiten tippst du ein Foto an, um es ${I('crop')} zuzuschneiden, ${I('rot')} zu drehen oder schwarze Ränder zu entfernen. Das Original bleibt erhalten.</p>
    <p class="p anl">Grösse: ein Foto zweimal antippen macht es einen Schritt grösser, nach «ganz» kommt wieder «ein Drittel». Es gibt drei Grössen: ein Drittel, die Hälfte oder die ganze Breite. Mit zwei Fingern geht es auch. Für die Lage hältst du ein Foto lange und ziehst es in seiner Reihe an die linke, mittlere oder rechte Hilfslinie.</p>
    <p class="p anl">Bearbeiten: ein Foto lange halten und loslassen öffnet Zuschneiden und Drehen. Verschieben: lange halten und gleich weiterziehen, zum Beispiel zwischen zwei Absätze. Hältst du es an ein anderes Foto, leuchtet dessen Kante auf. Lässt du los, reiht es sich dort an und bekommt dieselbe Grösse.</p>
    <p class="p anl">${I('txt')} «Text erkennen» liest Text auf Fotos, z.B. Begleittexte in Ausstellungen. Das passiert nur auf diesem Gerät. Übernimmst du den Text, bleibt er als «Abschrift» bei seinem Bild: in der Notiz unter dem Foto, im Druck daneben. Auch die Suche findet ihn.</p>`],
  ['Finden', `<p class="p anl">${I('search')} sucht in Titel, Text und Schlagwörtern. Im ${I('filter')} Filter wählst du Rubriken, Schlagwörter, «Mit Fotos», «Mit Ton» oder Jahre, und dort stellst du auch die Reihenfolge ein. Aktive Filter stehen als Blasen oben:</p>
    ${bsp(`<span class="chips"><span class="bub">Film ${ic('x', 'xs')}</span><span class="bub">Regen ${ic('x', 'xs')}</span></span>`)}
    <p class="p anl">Eine Auswahl, die du öfter brauchst, speicherst du im Filter mit «+ Als Sammlung speichern» unter einem Namen. Sie füllt sich mit neuen Notizen von selbst. «Noch offen» im Filter zeigt Notizen, die du noch einordnen könntest: ohne Rubrik oder noch ohne Schlagwort. Ein Tippen auf eine Blase entfernt den Filter. Hältst du ${I('filter')} lange gedrückt, sind alle Filter auf einmal weg. Die Reihenfolge bleibt. Mit ${I('list')} und ${I('grid')} wechselst du zwischen Liste und Bildern.</p>`],
  ['Wischen', `<p class="p anl">In einer Notiz: nach links wischen öffnet «Bearbeiten». Hochwischen und den Finger kurz liegen lassen zeigt verwandte Notizen. Nach rechts wischen geht überall zurück, ausser beim Schreiben.</p>`],
  ['Rückgängig', `<p class="p anl">Beim Bearbeiten und in einer Notiz gibt es oben ${I('undo')}. Nach dem Löschen erscheint unten kurz «Rückgängig».</p>`],
  ['Drucken', `<p class="p anl">In einer Notiz oben ${I('print')}. Du wählst A4 oder A5, Schrift- und Bildgrösse. Ist im Filter genau eine Rubrik gewählt, kannst du die ganze Rubrik drucken. Im Druckfenster kannst du statt auf Papier auch «Als PDF sichern».</p>`],
  ['Aus Apple Notizen importieren', `<p class="p anl">Eine Notiz:</p>
    ${schritte(['In Apple Notizen die Notiz öffnen', '«Als Markdown exportieren» wählen und in «Dateien» sichern', `Hier: ${I('settings')} Einstellungen, «Aus Apple Notizen importieren»`, '«Dateien wählen» und die Datei und ihre Bilder wählen'])}
    <p class="p anl">Mit <span class="ch add">+ Weitere Dateien</span> kannst du nachträglich noch etwas dazunehmen. Ein ganzer Export-Ordner auf einmal:</p>
    ${schritte(['In der App «Dateien» den Ordner lange drücken', '«Komprimieren» wählen', 'Hier die ZIP-Datei wählen'])}`],
  ['Sicherung', `${schritte(['«Sicherung erstellen»', '«Sichern oder senden»', '«In Dateien sichern» oder per AirDrop an den Mac'])}
    <p class="p anl">«Sicherung laden» ersetzt alle Notizen auf diesem Gerät durch die Sicherung. Auf Wunsch erinnert dich die App einmal pro Woche.</p>`],
];
function viewAnleitung() {
  return `<div class="view v-einst anleitung">
    <header class="top"><button class="ib" data-act="back" aria-label="Zurück">${ic('chevL')}</button>
      <span class="ttl">Anleitung</span><span class="ib"></span></header>
    ${ANLEITUNG().map(([t, html], i) => `<div class="k${i ? ' mt' : ''}">${esc(t)}</div>${html}`).join('')}
  </div>`;
}

// ---------- Sicherung (wie in der Buch-App) ----------
// Alle Notizen, Fotos, Tonaufnahmen und Rubriken in einer ZIP-Datei. Bleibt auf dem Gerät,
// bis du sie selbst über das Teilen-Menü sicherst (z.B. «In Dateien sichern» oder AirDrop an den Mac).
const CRC_T = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
const crc32 = b => { let c = 0xFFFFFFFF; for (let i = 0; i < b.length; i++) c = CRC_T[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
async function zipBauen(eintraege) {
  const teile = [], zentral = []; let o = 0; const enc = new TextEncoder();
  const j = new Date(), dt = ((j.getFullYear() - 1980) << 9) | ((j.getMonth() + 1) << 5) | j.getDate(), tm = (j.getHours() << 11) | (j.getMinutes() << 5) | (j.getSeconds() >> 1);
  for (const [name, inhalt] of eintraege) {
    const d = inhalt instanceof Uint8Array ? inhalt : new Uint8Array(await inhalt.arrayBuffer());
    const nb = enc.encode(name), crc = crc32(d);
    const h = new DataView(new ArrayBuffer(30));
    h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x800, true); h.setUint16(10, tm, true); h.setUint16(12, dt, true);
    h.setUint32(14, crc, true); h.setUint32(18, d.length, true); h.setUint32(22, d.length, true); h.setUint16(26, nb.length, true);
    const z = new DataView(new ArrayBuffer(46));
    z.setUint32(0, 0x02014b50, true); z.setUint16(4, 20, true); z.setUint16(6, 20, true); z.setUint16(8, 0x800, true); z.setUint16(12, tm, true); z.setUint16(14, dt, true);
    z.setUint32(16, crc, true); z.setUint32(20, d.length, true); z.setUint32(24, d.length, true); z.setUint16(28, nb.length, true); z.setUint32(42, o, true);
    teile.push(h, nb, d); zentral.push(z, nb); o += 30 + nb.length + d.length;
  }
  const zl = zentral.reduce((a, x) => a + x.byteLength, 0), e = new DataView(new ArrayBuffer(22));
  e.setUint32(0, 0x06054b50, true); e.setUint16(8, eintraege.length, true); e.setUint16(10, eintraege.length, true);
  e.setUint32(12, zl, true); e.setUint32(16, o, true);
  return new Blob([...teile, ...zentral, e], { type: 'application/zip' });
}
const heuteISO = () => { const d = new Date(), z = v => String(v).padStart(2, '0'); return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`; };
const sicherungZuletzt = () => +localStorage.getItem('notizen-sicherung') || 0;
async function sicherungErstellen() {
  S.sicherung = { state: 'prep' }; S.keinScroll = true; render();
  try {
    const blobs = (await DB.all('blobs')) || [], meta = (await DB.all('meta')) || [];
    const daten = { app: 'notizen', version: 1, erstellt: new Date().toISOString(), notes: S.notes.map(nurDaten), meta,
      blobs: blobs.map(b => ({ id: b.id, typ: b.blob.type || '' })) };
    const eintraege = [['notizen.json', new TextEncoder().encode(JSON.stringify(daten))]].concat(blobs.map(b => ['dateien/' + b.id, b.blob]));
    const zip = await zipBauen(eintraege);
    S.sicherung = { state: 'ready', file: new File([zip], `Notizen-Sicherung-${heuteISO()}.zip`, { type: 'application/zip' }) };
  } catch (e) { S.sicherung = { state: 'error', fehler: e.message }; }
  S.keinScroll = true; render();
}
async function sicherungTeilen() {
  const f = S.sicherung && S.sicherung.file; if (!f) return;
  let ok = false;
  if (navigator.canShare && navigator.canShare({ files: [f] })) {
    try { await navigator.share({ files: [f] }); ok = true; } catch (e) { ok = false; }
  } else {
    const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; a.click(); ok = true;
  }
  // Nur als gesichert zählen, wenn das Teilen-Menü nicht abgebrochen wurde
  if (ok) { localStorage.setItem('notizen-sicherung', Date.now()); localStorage.removeItem('notizen-sicherung-spaeter'); S.sicherung = null; S.keinScroll = true; render(); }
}
async function sicherungLesen(f) {
  try {
    const dateien = await zipAuspacken(f);
    const j = dateien.find(x => x.name === 'notizen.json');
    const daten = j && JSON.parse(await j.text());
    if (!daten || daten.app !== 'notizen' || !Array.isArray(daten.notes)) throw new Error('Diese Datei ist keine Sicherung der Notizen-App.');
    S.ladeFrage = { daten, dateien: new Map(dateien.map(x => [x.name, x])) };
  } catch (e) { S.ladeFrage = { fehler: e.message || 'Die Sicherung konnte nicht gelesen werden.' }; }
  S.keinScroll = true; render();
}
async function sicherungLaden() {
  const { daten, dateien } = S.ladeFrage;
  S.ladeFrage = { laeuft: true }; S.keinScroll = true; render();
  await DB.req('blobs', st => st.clear(), 'readwrite');
  await DB.req('notes', st => st.clear(), 'readwrite');
  await DB.req('meta', st => st.clear(), 'readwrite');
  for (const b of daten.blobs || []) { const f = dateien.get(b.id); if (f) await DB.put('blobs', { id: b.id, blob: new Blob([f], { type: b.typ }) }); }
  await DB.put('meta', daten.meta || []);
  await DB.put('notes', daten.notes);
  location.reload();
}
function sicherungFaellig() {
  if (S.look.erinnern !== 'an' || !S.notes.some(n => !n.test && !(window.STARTNOTIZEN || []).some(x => x.id === n.id))) return false;
  const jetzt = Date.now(), spaeter = +localStorage.getItem('notizen-sicherung-spaeter') || 0;
  if (jetzt < spaeter) return false;
  const z = sicherungZuletzt(), tage = z ? Math.floor((jetzt - z) / 864e5) : null;
  return tage !== null && tage < 7 ? false : tage;
}
function sicherungHtml() {
  const s = S.sicherung, l = S.ladeFrage, z = sicherungZuletzt();
  let h = `<div class="k mt">Sicherung</div>
    <p class="small hint">Deine Notizen sind nur auf diesem Gerät gespeichert. Sichere sie ab und zu und schick die Datei per AirDrop an deinen Mac.</p>`;
  if (!s) h += `<button class="row" data-act="sicherung"><span>Sicherung erstellen</span>${ic('chevR', 'sm')}</button>`;
  else if (s.state === 'prep') h += `<div class="row"><span>Sicherung wird vorbereitet …</span></div>`;
  else if (s.state === 'error') h += `<div class="row"><span>Das hat nicht geklappt: ${esc(s.fehler)}</span></div>`;
  else h += `<div class="sich"><p class="p">${esc(s.file.name)} · ${s.file.size < 1048576 ? Math.max(1, Math.round(s.file.size / 1024)) + ' KB' : Math.round(s.file.size / 1048576 * 10) / 10 + ' MB'}</p>
      <button class="btn pri" data-act="sichteilen">Sichern oder senden</button>
      <p class="small" style="margin-top:10px">Öffnet das Teilen-Menü: «In Dateien sichern», AirDrop an den Mac oder eine andere App.</p></div>`;
  if (l && l.fehler) h += `<p class="small" style="margin:10px 0">${esc(l.fehler)}</p>`;
  if (l && l.laeuft) h += `<div class="row"><span>Sicherung wird geladen …</span></div>`;
  else if (l && l.daten) {
    const d = l.daten, wann = d.erstellt ? fmtTag(d.erstellt) : 'unbekannt';
    h += `<div class="sich"><p class="p">Sicherung vom ${esc(wann)} mit ${d.notes.length} ${d.notes.length === 1 ? 'Notiz' : 'Notizen'} laden? Deine jetzigen Notizen auf diesem Gerät werden dabei ersetzt.</p>
      <div class="chips"><button class="btn pri" data-act="sichladen">Laden</button><button class="btn" data-act="sichnein">Abbrechen</button></div></div>`;
  } else h += `<label class="row"><span>Sicherung laden</span>${ic('chevR', 'sm')}<input type="file" accept=".zip,application/zip" data-sicherung="1"></label>`;
  h += `<div class="k" style="margin-top:18px">Wöchentlich erinnern</div>
    <div class="seg">${[['an', 'Ja'], ['aus', 'Nein']].map(([v, t]) => `<button class="${S.look.erinnern === v ? 'on' : ''}" data-act="look" data-k="erinnern" data-v="${v}">${t}</button>`).join('')}</div>
    <p class="small">Letzte Sicherung: ${z ? esc(fmtTag(z)) : 'noch keine'}</p>`;
  return h;
}
document.addEventListener('change', ev => {
  if (!ev.target.dataset || !ev.target.dataset.sicherung) return;
  const f = ev.target.files[0]; ev.target.value = ''; if (f) sicherungLesen(f);
});


// ---------- Lange auf das Filter-Symbol drücken: Filter zurücksetzen (Sortierung bleibt) ----------
// Dazu ein kurzes Antippen-Gefühl. iPhone-Safari kennt kein navigator.vibrate; der Trick:
// ein verstecktes Schalter-Feld (input switch) umschalten, das gibt auf dem iPhone ein leichtes taktiles Signal.
function taktil() {
  try { if (navigator.vibrate && navigator.vibrate(15)) return; } catch (e) { }
  try {
    let l = document.getElementById('taktil');
    if (!l) {
      l = document.createElement('label'); l.id = 'taktil'; l.setAttribute('aria-hidden', 'true');
      l.style.cssText = 'position:fixed;left:-100px;top:0;width:1px;height:1px;overflow:hidden;opacity:0;pointer-events:none';
      const i = document.createElement('input'); i.type = 'checkbox'; i.setAttribute('switch', ''); i.tabIndex = -1;
      l.appendChild(i); document.body.appendChild(l);
    }
    l.click();
  } catch (e) { }
}
(() => {
  let uhr = null, ausgeloest = false;
  const los = ev => {
    const b = ev.target.closest && ev.target.closest('.fbtn'); if (!b) return;
    ausgeloest = false; clearTimeout(uhr);
    uhr = setTimeout(() => {
      ausgeloest = true; taktil();
      S.filter = { rubriken: [], tags: [], mit: [], jahre: [], zeit: null, offen: false }; S.limit = 80; S.homeScroll = 0; render();
    }, 550);
  };
  const halt = () => { clearTimeout(uhr); uhr = null; };
  document.addEventListener('touchstart', los, { passive: true });
  document.addEventListener('mousedown', ev => { if (!('ontouchstart' in window)) los(ev); });
  ['touchend', 'touchcancel', 'touchmove', 'mouseup', 'mouseleave'].forEach(t => document.addEventListener(t, halt, { passive: true }));
  // Nach langem Drücken nicht auch noch die Filter-Seite öffnen
  document.addEventListener('click', ev => { if (ausgeloest && ev.target.closest && ev.target.closest('.fbtn')) { ev.stopImmediatePropagation(); ev.preventDefault(); ausgeloest = false; } }, true);
  document.addEventListener('contextmenu', ev => { if (ev.target.closest && ev.target.closest('.fbtn')) ev.preventDefault(); });
})();
// In einer Notiz hochwischen und halten = verwandte Notizen zeigen
(() => {
  let y0 = null, ly = 0, lx = 0, uhr = null;
  const stopp = () => { clearTimeout(uhr); uhr = null; };
  document.addEventListener('touchstart', ev => {
    const p = teile(); y0 = null; stopp();
    if (p[0] !== 'n' || !p[1] || ev.touches.length !== 1 || S.sheet || S.lb) return;
    y0 = ly = ev.touches[0].clientY; lx = ev.touches[0].clientX;
  }, { passive: true });
  document.addEventListener('touchmove', ev => {
    if (y0 == null) return; const t = ev.touches[0];
    const ruhig = Math.abs(t.clientY - ly) < 6 && Math.abs(t.clientX - lx) < 6; ly = t.clientY; lx = t.clientX;
    if (ruhig && uhr) return;
    stopp();
    if (y0 - t.clientY > 40) uhr = setTimeout(() => {
      const p = teile(); if (p[0] !== 'n' || !p[1] || y0 == null) return;
      y0 = null; taktil(); S.sheet = { verwandt: p[1] }; render();
    }, 450);
  }, { passive: true });
  ['touchend', 'touchcancel'].forEach(e => document.addEventListener(e, () => { y0 = null; stopp(); }, { passive: true }));
})();
// Wischen: in einer Notiz nach links = Bearbeiten öffnen; auf allen Unterseiten (ausser beim Schreiben) nach rechts = zurück
(() => {
  let x0 = null, y0 = 0, t0 = 0;
  document.addEventListener('touchstart', ev => {
    const p = teile(); x0 = null;
    if (!p.length || p[0] === 'e' || p[0] === 'neu' || ev.touches.length !== 1 || S.sheet || S.lb || S.rec || S.foto) return;
    if (ev.target.closest && ev.target.closest('input, textarea, [contenteditable], .chips, .seg, .zeit, .zeitwrap, .fmtbar')) return;
    x0 = ev.touches[0].clientX; y0 = ev.touches[0].clientY; t0 = Date.now();
  }, { passive: true });
  document.addEventListener('touchend', ev => {
    if (x0 == null) return; const t = ev.changedTouches[0]; const dx = t.clientX - x0, dy = t.clientY - y0; x0 = null;
    if (Math.abs(dx) < 70 || Math.abs(dy) > Math.abs(dx) * 0.5 || Date.now() - t0 > 800 || String(getSelection())) return;
    const p = teile();
    if (dx < 0 && p[0] === 'n' && p[1]) geh('#/e/' + encodeURIComponent(p[1]));
    else if (dx > 0) zurueck();
  }, { passive: true });
})();

// ---------- Tonaufnahmen ----------
const zeit = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
function audioUrl(a) { return a.url || S.urls.get(a.a) || ''; }
function audioHtml(liste, bearbeiten, nur) {
  const idx = nur || liste.map((a, i) => i);
  if (!idx.length) return '';
  return `<div class="auds">${idx.map(i => [liste[i], i]).map(([a, i]) => `<div class="aud">
    <button class="pl" data-act="play" data-i="${i}" data-e="${bearbeiten ? 1 : ''}" aria-label="Abspielen">${ic(S.player && S.player.key === (bearbeiten ? 'e' : 'n') + i ? 'pause' : 'play')}</button>
    <span class="atext">Tonaufnahme · ${zeit(a.d || 0)}</span>
    <button class="ib" data-act="${bearbeiten ? 'audiorm' : 'tonweg'}" data-i="${i}" aria-label="Tonaufnahme löschen">${ic('x', 'sm')}</button>
  </div>`).join('')}</div>`;
}
function abspielen(liste, i, key) {
  if (S.player) { S.player.audio.pause(); const war = S.player.key; S.player = null; if (war === key) { render(); return; } }
  const el = new Audio(audioUrl(liste[i]));
  S.player = { audio: el, key };
  el.onended = () => { S.player = null; render(); };
  el.play().catch(() => { S.player = null; render(); });
  render();
}

// Sprechen: Der Ton wird immer auf dem Gerät aufgenommen (Original).
// Live-Abschrift nur in Safari (Apple), wie das Diktieren in Apple Notizen.
// In Chrome würde der Ton an Google geschickt: dort gibt es darum keine Live-Abschrift.
const istSafari = /Apple/.test(navigator.vendor || '') && !/CriOS|FxiOS|EdgiOS|Chrome/.test(navigator.userAgent);
const SR = istSafari ? (window.SpeechRecognition || window.webkitSpeechRecognition) : null;
async function aufnahmeStarten(modus) {
  const r = { modus, start: Date.now(), text: '', zwischen: '', chunks: [], rec: null, sr: null, stream: null, fehler: '', laeuft: true };
  S.rec = r; render();
  try {
    r.stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const typ = ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm', 'audio/ogg'].find(t => window.MediaRecorder && MediaRecorder.isTypeSupported(t));
    r.rec = new MediaRecorder(r.stream, typ ? { mimeType: typ } : undefined);
    r.rec.ondataavailable = e => { if (e.data && e.data.size) r.chunks.push(e.data); };
    r.rec.start(1000);
  } catch (e) { r.fehler = 'Das Mikrofon ist nicht freigegeben. In den Einstellungen des Browsers erlauben.'; }
  if (SR) {
    try {
      const sr = new SR(); r.sr = sr;
      sr.lang = (navigator.language || '').startsWith('de') ? navigator.language : 'de-CH';
      sr.continuous = true; sr.interimResults = true;
      sr.onresult = e => {
        let zw = '';
        for (let i = e.resultIndex; i < e.results.length; i++) {
          const t = e.results[i][0].transcript;
          if (e.results[i].isFinal) r.text = (r.text + ' ' + t).trim(); else zw += t;
        }
        r.zwischen = zw; const el = $('#rtext'); if (el) el.textContent = (r.text + ' ' + zw).trim() || '…';
      };
      sr.onend = () => { if (r.laeuft) try { sr.start(); } catch (e) { } };
      sr.start();
    } catch (e) { r.sr = null; }
  }
  r.timer = setInterval(() => { const el = $('#rtime'); if (el) el.textContent = zeit((Date.now() - r.start) / 1000); }, 250);
  render();
}
async function aufnahmeBeenden(behalten) {
  const r = S.rec; if (!r) return;
  r.laeuft = false; clearInterval(r.timer);
  if (r.sr) try { r.sr.stop(); } catch (e) { }
  let blob = null;
  if (r.rec && r.rec.state !== 'inactive') {
    await new Promise(res => { r.rec.onstop = res; r.rec.stop(); });
    blob = new Blob(r.chunks, { type: r.rec.mimeType || 'audio/webm' });
  }
  if (r.stream) r.stream.getTracks().forEach(t => t.stop());
  S.rec = null;
  if (!behalten) { render(); return; }
  let text = (r.text + ' ' + r.zwischen).trim();
  const angesagt = titelAusSprache(text);
  const ton = blob && blob.size ? [{ neu: true, blob, url: URL.createObjectURL(blob), d: (Date.now() - r.start) / 1000, p: (angesagt.text || '').length }] : [];
  if (r.modus === 'neu') {
    S.edit = { id: null, title: angesagt.titel, text: angesagt.text, rubrik: angesagt.rubrik, manuell: !!angesagt.rubrik, bilder: [], audio: ton };
    S.homeScroll = window.scrollY; geh('#/neu');
  } else if (S.edit) {
    merken();
    if (angesagt.titel && !S.edit.title.trim()) { S.edit.title = angesagt.titel; text = angesagt.text; if (angesagt.rubrik && !S.edit.rubrik) { S.edit.rubrik = angesagt.rubrik; S.edit.manuell = true; } }
    // Der Ton steht direkt nach seinem Text: zuerst die Abschrift, dann die Quelle.
    const vorher = S.edit.text.replace(/\s+$/, '');
    S.edit.text = vorher + (vorher && text ? '\n\n' : '') + text; ton.forEach(a => { a.p = S.edit.text.length; });
    S.edit.audio.push(...ton); render();
  }
}
// «… Der Titel ist Banane» am Schluss wird zum Titel. Beginnt der Titel mit einer Rubrik
// («Titel ist Film Bahnhof» oder «Film Punkt Bahnhof»), kommt die Notiz in diese Rubrik.
function titelAusSprache(text) {
  const m = text.match(/(?:^|[.!?,]\s*|\s)(?:und\s+)?(?:der\s+)?titel\s*(?:ist|lautet|heisst|heißt|:)?\s+(.+?)[.!?]?\s*$/i);
  if (!m) return { titel: '', text, rubrik: null };
  let titel = m[1].trim().replace(/\s+punkt\s+/i, '. ');
  let rubrik = null;
  const p = parseTitel(titel);
  if (p && rubrikName(p.wort)) rubrik = rubrikName(p.wort);
  else {
    const w = titel.split(/\s+/);
    if (w.length > 1 && rubrikName(w[0].replace(/[.:,]$/, ''))) { rubrik = rubrikName(w[0].replace(/[.:,]$/, '')); titel = rubrik + '. ' + w.slice(1).join(' '); }
  }
  titel = titel[0].toUpperCase() + titel.slice(1);
  const rest = text.slice(0, m.index + (m[0].match(/^[.!?,]/) ? 1 : 0)).trim();
  return { titel, text: rest, rubrik };
}
function recHtml() {
  const r = S.rec; if (!r) return '';
  const hinweis = r.fehler ? r.fehler : SR ? '' : 'In diesem Browser wird nur der Ton aufgenommen. Die Abschrift erscheint in Safari auf dem iPhone oder kommt später auf deinem eigenen Gerät dazu.';
  return `<div class="rec on">
    <header class="top"><button class="txtbtn" data-act="recab">Abbrechen</button><span></span><span class="ib"></span></header>
    <div class="rec-mid">
      <div class="rt-big" id="rtime">${zeit((Date.now() - r.start) / 1000)}</div>
      <div class="rtext" id="rtext">${SR && !r.fehler ? esc((r.text + ' ' + r.zwischen).trim() || 'Sprich jetzt …') : `<span class="hint">${esc(hinweis)}</span>`}</div>
    </div>
    <div class="rec-foot"><button class="rbig" data-act="recok" aria-label="Fertig"><span class="rdot"></span></button></div>
    <p class="rmsg">Tippen zum Beenden</p>
  </div>`;
}

// ---------- Foto zuschneiden und drehen ----------
// Das Original bleibt erhalten. Gespeichert wird eine bearbeitete Kopie und die Angaben, wie bearbeitet wurde.
function originalUrl(b) {
  if (b.orig) return URL.createObjectURL(b.orig);
  if (b.o) return b.o.full || S.urls.get(b.o.b) || '';
  if (b.neu) return URL.createObjectURL(b.full);
  return b.full || S.urls.get(b.b) || '';
}
async function fotoOeffnen(i) {
  const b = S.edit.bilder[i];
  const img = new Image(); img.src = originalUrl(b);
  if (b.o && b.o.b && !S.urls.get(b.o.b)) { const r = await DB.get('blobs', b.o.b); if (r) { S.urls.set(b.o.b, URL.createObjectURL(r.blob)); img.src = S.urls.get(b.o.b); } }
  await img.decode().catch(() => { });
  const e = b.e || { rot: 0, crop: { x: 0, y: 0, w: 1, h: 1 } };
  S.foto = { i, img, rot: e.rot, crop: Object.assign({}, e.crop), ecken: e.ecken ? e.ecken.map(q => q.slice()) : null, modus: 'crop' };
  render();
}
// Gerade ziehen (Perspektive): vier Punkte an die Ecken von Blatt, Schild oder Bild ziehen,
// die App rechnet diesen Bereich zu einem geraden Rechteck. Reihenfolge: oben links, oben rechts, unten rechts, unten links.
function viereckAbbildung(q) {
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = q;
  const dx1 = x1 - x2, dx2 = x3 - x2, dx3 = x0 - x1 + x2 - x3, dy1 = y1 - y2, dy2 = y3 - y2, dy3 = y0 - y1 + y2 - y3;
  let g = 0, h = 0;
  if (Math.abs(dx3) > 1e-9 || Math.abs(dy3) > 1e-9) { const det = dx1 * dy2 - dx2 * dy1; g = (dx3 * dy2 - dx2 * dy3) / det; h = (dx1 * dy3 - dx3 * dy1) / det; }
  const a = x1 - x0 + g * x1, b = x3 - x0 + h * x3, c = x0, d = y1 - y0 + g * y1, e = y3 - y0 + h * y3, f = y0;
  return (u, v) => { const w = g * u + h * v + 1; return [(a * u + b * v + c) / w, (d * u + e * v + f) / w]; };
}
function entzerren(src, ecken, max) {
  const W = src.width, H = src.height; const q = ecken.map(([x, y]) => [x * W, y * H]);
  const len = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  let ow = (len(q[0], q[1]) + len(q[3], q[2])) / 2, oh = (len(q[0], q[3]) + len(q[1], q[2])) / 2;
  const f = Math.min(1, (max || 3000) / Math.max(ow, oh)); ow = Math.max(1, Math.round(ow * f)); oh = Math.max(1, Math.round(oh * f));
  const sd = src.getContext('2d').getImageData(0, 0, W, H).data;
  const out = document.createElement('canvas'); out.width = ow; out.height = oh;
  const og = out.getContext('2d'); const od = og.createImageData(ow, oh); const o = od.data;
  const m = viereckAbbildung(q);
  for (let y = 0; y < oh; y++) {
    const v = (y + .5) / oh;
    for (let x = 0; x < ow; x++) {
      let [sx, sy] = m((x + .5) / ow, v); sx -= .5; sy -= .5;
      const x0 = Math.max(0, Math.min(W - 1, Math.floor(sx))), y0 = Math.max(0, Math.min(H - 1, Math.floor(sy)));
      const x1 = Math.min(W - 1, x0 + 1), y1 = Math.min(H - 1, y0 + 1); const fx = Math.max(0, Math.min(1, sx - x0)), fy = Math.max(0, Math.min(1, sy - y0));
      const k00 = (y0 * W + x0) * 4, k10 = (y0 * W + x1) * 4, k01 = (y1 * W + x0) * 4, k11 = (y1 * W + x1) * 4, k = (y * ow + x) * 4;
      for (let c = 0; c < 3; c++) o[k + c] = (sd[k00 + c] * (1 - fx) + sd[k10 + c] * fx) * (1 - fy) + (sd[k01 + c] * (1 - fx) + sd[k11 + c] * fx) * fy;
      o[k + 3] = 255;
    }
  }
  og.putImageData(od, 0, 0); return out;
}
// Automatisch: die grösste helle (oder dunkle) Fläche suchen, z.B. ein Blatt auf dem Tisch, und ihre vier Ecken nehmen.
function eckenFinden(img, rot) {
  const c = gedreht(img, rot, 320); const W = c.width, H = c.height; const d = c.getContext('2d').getImageData(0, 0, W, H).data;
  const g = new Uint8Array(W * H); const hist = new Array(256).fill(0);
  for (let i = 0; i < W * H; i++) { const v = Math.round(d[i * 4] * .3 + d[i * 4 + 1] * .59 + d[i * 4 + 2] * .11); g[i] = v; hist[v]++; }
  // Schwelle zwischen hell und dunkel (Otsu)
  let sum = 0; for (let i = 0; i < 256; i++) sum += i * hist[i];
  let sB = 0, wB = 0, best = 0, schwelle = 128;
  for (let t = 0; t < 256; t++) { wB += hist[t]; if (!wB) continue; const wF = W * H - wB; if (!wF) break; sB += t * hist[t];
    const mB = sB / wB, mF = (sum - sB) / wF, v = wB * wF * (mB - mF) ** 2; if (v > best) { best = v; schwelle = t; } }
  const versuch = hell => {
    const seen = new Uint8Array(W * H); let grosse = null; const st = new Int32Array(W * H);
    for (let s0 = 0; s0 < W * H; s0++) {
      if (seen[s0] || (g[s0] > schwelle) !== hell) continue;
      let n = 0, top = 0; st[top++] = s0; seen[s0] = 1; const px = [];
      while (top) { const i = st[--top]; px.push(i); n++; const x = i % W, y = (i - x) / W;
        for (const j of [x > 0 ? i - 1 : -1, x < W - 1 ? i + 1 : -1, y > 0 ? i - W : -1, y < H - 1 ? i + W : -1])
          if (j >= 0 && !seen[j] && (g[j] > schwelle) === hell) { seen[j] = 1; st[top++] = j; } }
      if (!grosse || n > grosse.length) grosse = px;
    }
    if (!grosse || grosse.length < W * H * .08 || grosse.length > W * H * .92) return null;
    let tl, tr, br, bl, a = Infinity, b = -Infinity, cc = -Infinity, dd = Infinity;
    for (const i of grosse) { const x = i % W, y = (i - x) / W;
      if (x + y < a) { a = x + y; tl = [x, y]; } if (x + y > cc) { cc = x + y; br = [x, y]; }
      if (x - y > b) { b = x - y; tr = [x, y]; } if (x - y < dd) { dd = x - y; bl = [x, y]; } }
    const q = [tl, tr, br, bl].map(([x, y]) => [(x + .5) / W, (y + .5) / H]);
    // Fläche des Vierecks muss zur gefundenen Fläche passen, sonst ist es keine rechteckige Sache
    let fl = 0; for (let k = 0; k < 4; k++) { const [x1, y1] = q[k], [x2, y2] = q[(k + 1) % 4]; fl += x1 * y2 - x2 * y1; }
    fl = Math.abs(fl) / 2; const anteil = grosse.length / (W * H);
    return fl > 0 && anteil / fl > .8 && anteil / fl < 1.15 ? q : null;
  };
  return versuch(true) || versuch(false);
}
// Das Bild, das man zuschneidet: gedreht und, falls gerade gezogen, entzerrt
function fotoQuelle(f, max) { const c = gedreht(f.img, f.rot, max); return f.ecken ? entzerren(c, f.ecken, max || 3000) : c; }
function gedreht(img, rot, max) {
  const c = document.createElement('canvas');
  const sw = img.naturalWidth, sh = img.naturalHeight;
  const f = max ? Math.min(1, max / Math.max(sw, sh)) : 1;
  const w = Math.round(sw * f), h = Math.round(sh * f);
  const quer = rot % 180 !== 0;
  c.width = quer ? h : w; c.height = quer ? w : h;
  const g = c.getContext('2d');
  g.translate(c.width / 2, c.height / 2); g.rotate(rot * Math.PI / 180);
  g.drawImage(img, -w / 2, -h / 2, w, h);
  return c;
}
function raenderFinden(img, rot) {
  // Schwarze Ränder (z.B. Balken eines Bildschirmfotos) erkennen. Von aussen nach innen:
  // Der Rand endet dort, wo mehrere Zeilen hintereinander nicht mehr fast schwarz sind.
  // Kleine Symbole oder Balken im schwarzen Rand werden so übersprungen.
  const c = gedreht(img, rot, 300); const g = c.getContext('2d');
  const d = g.getImageData(0, 0, c.width, c.height).data; const W = c.width, H = c.height;
  const schwarz = (x, y) => { const k = (y * W + x) * 4; return d[k] * .3 + d[k + 1] * .59 + d[k + 2] * .11 < 30; };
  const grenzen = (n, istRand) => {
    const rand = []; for (let i = 0; i < n; i++) rand.push(istRand(i));
    const k = Math.max(3, Math.round(n * .04));
    const inhaltAb = i => { for (let j = i; j < i + k && j < n; j++) if (rand[j]) return false; return true; };
    let a = 0; while (a < n / 2 && !inhaltAb(a)) a++;
    let e = n - 1; while (e > n / 2 && (rand[e] || !inhaltAb(Math.max(0, e - k + 1)))) e--;
    return a >= n / 2 || e <= n / 2 ? [0, n - 1] : [a, e];
  };
  const [t, b] = grenzen(H, y => { let z = 0; for (let x = 0; x < W; x++) if (schwarz(x, y)) z++; return z / W > .85; });
  const [l, r] = grenzen(W, x => { let z = 0; for (let y = t; y <= b; y++) if (schwarz(x, y)) z++; return z / (b - t + 1) > .85; });
  return { x: l / W, y: t / H, w: (r - l + 1) / W, h: (b - t + 1) / H };
}
function fotoHtml() {
  const f = S.foto; if (!f) return '';
  return `<div class="fe">
    <header class="top"><button class="txtbtn" data-act="feab">Abbrechen</button><span class="ttl">Foto bearbeiten</span><button class="txtbtn b" data-act="feok">Fertig</button></header>
    <div class="fe-stage" id="festage"><canvas id="fecv"></canvas>${f.modus === 'gerade'
      ? `<svg class="fe-viereck" id="fequad"><polygon points=""></polygon></svg>${[0, 1, 2, 3].map(k => `<i class="fe-pt" data-k="${k}"></i>`).join('')}`
      : `<div class="fe-crop" id="fecrop"><i data-h="nw"></i><i data-h="ne"></i><i data-h="sw"></i><i data-h="se"></i></div>`}</div>
    <div class="fe-tools">${f.modus === 'gerade' ? `
      <button class="btn sm inv" data-act="fegeradeok">${ic('ok')}Gerade rechnen</button>
      <button class="btn sm inv" data-act="fegeradeauto">Automatisch</button>
      <button class="btn sm inv" data-act="fegeradeweg">Nicht gerade</button>` : `
      <button class="btn sm inv" data-act="ferot">${ic('rot')}Drehen</button>
      <button class="btn sm inv" data-act="fegerade">${ic('crop')}Gerade ziehen</button>
      <button class="btn sm inv" data-act="feauto">${ic('crop')}Ränder entfernen</button>
      <button class="btn sm inv" data-act="fereset">Zurücksetzen</button>`}
    </div>
    <p class="rmsg">${f.fehler ? esc(f.fehler) : f.modus === 'gerade' && f.hinweis ? esc(f.hinweis) : f.modus === 'gerade' ? 'Ziehe die vier Punkte an die Ecken von Blatt, Schild oder Bild. Die App rechnet es gerade, wie frontal fotografiert. Das Original bleibt erhalten.' : 'Ecken ziehen zum Zuschneiden. Das Original bleibt erhalten.'}</p>
  </div>`;
}
function fotoBinden() {
  const f = S.foto, stage = $('#festage'), cv = $('#fecv'), box = $('#fecrop'); if (!stage) return;
  if (f.modus === 'gerade') { fotoGeradeBinden(); return; }
  const src = fotoQuelle(f, 1200);
  const sc = Math.min((stage.clientWidth - 32) / src.width, (stage.clientHeight - 32) / src.height);
  cv.width = src.width; cv.height = src.height;
  cv.style.width = src.width * sc + 'px'; cv.style.height = src.height * sc + 'px';
  cv.getContext('2d').drawImage(src, 0, 0);
  const W = src.width * sc, H = src.height * sc;
  const ox = (stage.clientWidth - W) / 2, oy = (stage.clientHeight - H) / 2;
  const zeichne = () => {
    const c = f.crop;
    Object.assign(box.style, { left: ox + c.x * W + 'px', top: oy + c.y * H + 'px', width: c.w * W + 'px', height: c.h * H + 'px' });
  };
  zeichne();
  let drag = null;
  box.onpointerdown = ev => {
    ev.preventDefault(); box.setPointerCapture(ev.pointerId);
    drag = { h: ev.target.dataset.h || 'move', x: ev.clientX, y: ev.clientY, c: Object.assign({}, f.crop) };
  };
  box.onpointermove = ev => {
    if (!drag) return;
    const dx = (ev.clientX - drag.x) / W, dy = (ev.clientY - drag.y) / H, c0 = drag.c, min = .08;
    let { x, y, w, h } = c0;
    if (drag.h === 'move') { x = Math.min(Math.max(0, c0.x + dx), 1 - w); y = Math.min(Math.max(0, c0.y + dy), 1 - h); }
    if (drag.h.includes('w')) { x = Math.min(Math.max(0, c0.x + dx), c0.x + c0.w - min); w = c0.x + c0.w - x; }
    if (drag.h.includes('e')) { w = Math.min(Math.max(min, c0.w + dx), 1 - c0.x); }
    if (drag.h.includes('n')) { y = Math.min(Math.max(0, c0.y + dy), c0.y + c0.h - min); h = c0.y + c0.h - y; }
    if (drag.h.includes('s')) { h = Math.min(Math.max(min, c0.h + dy), 1 - c0.y); }
    f.crop = { x, y, w, h }; zeichne();
  };
  box.onpointerup = box.onpointercancel = () => { drag = null; };
}
function fotoGeradeBinden() {
  const f = S.foto, stage = $('#festage'), cv = $('#fecv'), svg = $('#fequad'), pts = [...document.querySelectorAll('.fe-pt')];
  const src = gedreht(f.img, f.rot, 1200);
  const sc = Math.min((stage.clientWidth - 48) / src.width, (stage.clientHeight - 48) / src.height);
  cv.width = src.width; cv.height = src.height;
  cv.style.width = src.width * sc + 'px'; cv.style.height = src.height * sc + 'px';
  cv.getContext('2d').drawImage(src, 0, 0);
  const W = src.width * sc, H = src.height * sc, ox = (stage.clientWidth - W) / 2, oy = (stage.clientHeight - H) / 2;
  svg.setAttribute('width', stage.clientWidth); svg.setAttribute('height', stage.clientHeight);
  const zeichne = () => {
    svg.querySelector('polygon').setAttribute('points', f.ecken.map(([x, y]) => `${ox + x * W},${oy + y * H}`).join(' '));
    pts.forEach((p, k) => { p.style.left = ox + f.ecken[k][0] * W + 'px'; p.style.top = oy + f.ecken[k][1] * H + 'px'; });
  };
  zeichne();
  pts.forEach((p, k) => {
    let d = null;
    p.onpointerdown = ev => { ev.preventDefault(); p.setPointerCapture(ev.pointerId); d = { x: ev.clientX, y: ev.clientY, e: f.ecken[k].slice() }; p.classList.add('an'); };
    p.onpointermove = ev => {
      if (!d) return;
      f.ecken[k] = [Math.max(0, Math.min(1, d.e[0] + (ev.clientX - d.x) / W)), Math.max(0, Math.min(1, d.e[1] + (ev.clientY - d.y) / H))];
      zeichne();
    };
    p.onpointerup = p.onpointercancel = () => { d = null; p.classList.remove('an'); };
  });
}
async function fotoSpeichern() {
  try { await fotoSpeichernInnen(); }
  catch (e) { S.foto.fehler = 'Dieses Bild lässt sich hier nicht speichern. Bitte die Seite neu laden und nochmals versuchen.'; render(); }
}
async function fotoSpeichernInnen() {
  const f = S.foto; const b = S.edit.bilder[f.i];
  if (f.modus === 'gerade') { f.modus = 'crop'; f.crop = { x: 0, y: 0, w: 1, h: 1 }; }
  const src = fotoQuelle(f, 0); const c = f.crop;
  const out = document.createElement('canvas');
  out.width = Math.round(c.w * src.width); out.height = Math.round(c.h * src.height);
  out.getContext('2d').drawImage(src, c.x * src.width, c.y * src.height, out.width, out.height, 0, 0, out.width, out.height);
  const full = await new Promise(r => out.toBlob(r, 'image/jpeg', .86));
  const th = await verkleinern(full, 360, .8);
  const neu = { neu: true, full, th, url: URL.createObjectURL(th), e: { rot: f.rot, crop: f.crop }, p: b.p };
  if (f.ecken) neu.e.ecken = f.ecken;
  if (b.u) neu.u = b.u; if (b.x) neu.x = b.x; if (b.tb) neu.tb = true;
  if (b.orig) neu.orig = b.orig;
  else if (b.o) neu.o = b.o;
  else if (b.neu) neu.orig = b.full;
  else neu.o = b.full ? { full: b.full, thumb: b.thumb } : { b: b.b };
  merken(); S.edit.bilder[f.i] = neu; S.foto = null; render();
}

// ---------- Drucken ----------
function docHtml(notes, titelRubrik) {
  const P = S.print;
  const cls = `doc s-${P.schrift} b-${P.bild} ${P.np ? 'np' : ''}`;
  const cover = titelRubrik ? `<div class="d-cover"><div class="d-k">Rubrik</div><div class="d-t" style="font-size:2em">${esc(titelRubrik)}</div>
    <div class="d-k" style="margin-top:2mm">${notes.length} ${notes.length === 1 ? 'Notiz' : 'Notizen'} · gedruckt am ${esc(fmtTag(Date.now()))}</div></div>` : '';
  const one = n => {
    return `<section class="d-n"><div class="d-head"><div class="d-k">${n.rubrik ? esc(n.rubrik) + ' · ' : ''}${esc(fmtTag(n.created))}</div>
      <div class="d-t">${esc(anzeigeTitel(n))}</div></div>
      ${flussHtml(n, true)}
      ${(n.tags || []).length ? `<div class="d-tags">${n.tags.map(esc).join(' · ')}</div>` : ''}</section>`;
  };
  return `<div class="${cls}">${cover}${notes.map(one).join('')}</div>`;
}
function druckNotizen(p) {
  if (p[1] === 'n') { const n = S.byId.get(p[2]); return n ? { notes: [n], rub: null } : { notes: [], rub: null }; }
  if (p[1] === 'r') return { notes: S.notes.filter(n => n.rubrik === p[2]).slice().sort((a, b) => a.created - b.created), rub: p[2] };
  if (p[1] === 'a') return { notes: treffer(), rub: null, auswahl: true }; // aktuelle Suche oder Filter, in der gewählten Reihenfolge
  return { notes: [], rub: null };
}
const MASS = { A4: { w: 210, m: [18, 20] }, A5: { w: 148, m: [14, 15] } };
function viewDruck(p) {
  const { notes, rub } = druckNotizen(p); const P = S.print;
  const seg = (key, opts) => `<div class="seg">${opts.map(([v, l]) => `<button class="${P[key] === v ? 'on' : ''}" data-act="popt" data-k="${key}" data-v="${v}">${l}</button>`).join('')}</div>`;
  const m = MASS[P.fmt];
  return `<div class="view">
    <header class="top"><button class="ib" data-act="back" aria-label="Zurück">${ic('back')}</button><span class="ttl">${rub ? 'Rubrik ' + esc(rub) + ' drucken' : p[1] === 'a' ? `Auswahl drucken · ${notes.length}` : 'Notiz drucken'}</span><span class="ib"></span></header>
    <div class="pctl">
      <div class="k">Format</div>${seg('fmt', [['A4', 'A4'], ['A5', 'A5']])}
      <div class="k">Schrift</div>${seg('schrift', [['klein', 'Klein'], ['mittel', 'Mittel']])}
      <div class="k">Bilder</div>${seg('bild', [['klein', 'Klein'], ['mittel', 'Mittel'], ['gross', 'Gross']])}
      ${notes.length > 1 ? `<div class="k">Jede Notiz auf neuer Seite</div>${seg('np', [[false, 'Nein'], [true, 'Ja']])}` : ''}
      <button class="btn pri" data-act="doprint">${ic('print')}Drucken oder als PDF sichern</button>
      <p class="small">Im Druckfenster lässt sich auch «Als PDF sichern» wählen. Die Vorschau zeigt den Inhalt ohne Seitenumbrüche.</p>
    </div>
    <div class="k mt">Vorschau</div>
    <div class="pv"><div class="pvbox" id="pvbox" style="width:${m.w}mm"><div class="pvpage" style="padding:${m.m[0]}mm ${m.m[1]}mm;min-height:${m.w * 1.414}mm">${docHtml(notes, rub)}</div></div></div>
  </div>`;
}
function vorschauSkalieren() {
  const box = $('#pvbox'); if (!box) return;
  const avail = box.parentElement.clientWidth - 32;
  const f = Math.min(1, avail / box.offsetWidth);
  box.style.transform = `scale(${f})`;
  box.parentElement.style.height = (box.offsetHeight * f + 30) + 'px';
}
window.addEventListener('resize', () => { if (teile()[0] === 'druck') vorschauSkalieren(); });
async function drucken() {
  const p = teile(); const { notes, rub } = druckNotizen(p); const m = MASS[S.print.fmt];
  $('#pagesize').textContent = `@page { size: ${S.print.fmt}; margin: ${m.m[0]}mm ${m.m[1]}mm; }`;
  const pr = $('#print'); pr.innerHTML = docHtml(notes, rub);
  await Promise.all([...pr.querySelectorAll('img')].map(i => i.decode().catch(() => { })));
  window.print();
}

// ---------- Blatt (Menü) und Bildansicht ----------
function sheetHtml() {
  if (S.sheet && S.sheet.verwandt) {
    const n = S.byId.get(S.sheet.verwandt); const verw = n ? verwandte(n) : [];
    return `<div class="sheet-wrap" data-act="sheetclose"><div class="sheet verw" data-stop="1">
      <header class="top" style="margin:0 -16px"><span class="ttl" style="padding-left:8px">Passt dazu</span><button class="ib" data-act="sheetclose" aria-label="Schliessen">${ic('x')}</button></header>
      ${verw.length ? verw.map(v => `<button class="rrow" data-act="go" data-h="#/n/${encodeURIComponent(v.o.id)}">${thumb(v.o)}
        <span class="rt"><b>${esc(anzeigeTitel(v.o))}</b><span class="why">gemeinsam: ${esc(v.gemeinsam.join(', '))}</span></span></button>`).join('')
        : '<p class="small">Noch keine verwandten Notizen. Verwandt sind Notizen mit gemeinsamen Schlagwörtern.</p>'}
    </div></div>`;
  }
  if (S.sheet !== 'menu') return '';
  const test = S.notes.filter(n => n.test).length;
  return `<div class="sheet-wrap" data-act="sheetclose"><div class="sheet" data-stop="1">
    <header class="top" style="margin:0 -16px"><span class="ttl" style="padding-left:8px">Prototyp</span><button class="ib" data-act="sheetclose" aria-label="Schliessen">${ic('x')}</button></header>
    <button class="row" data-act="testneu">1000 Test-Notizen erzeugen<span class="small">zum Prüfen der Geschwindigkeit</span></button>
    ${test ? `<button class="row" data-act="testweg">Test-Notizen entfernen<span class="small">${test}</span></button>` : ''}
    <button class="row" data-act="reset">${S.resetFrage ? 'Wirklich alle Notizen löschen?' : 'Alles zurücksetzen'}<span class="small">löscht alle Notizen auf diesem Gerät</span></button>
    <p class="small">Diese Test-Version speichert nur auf diesem Gerät. Deine Notizen gehen nicht ins Internet. Die Test-Notizen sind erfunden.</p>
  </div></div>`;
}
function lbHtml() {
  if (!S.lb) return '';
  return `<div class="lb" data-act="lbclose"><img src="${esc(S.lb)}" alt=""></div>`;
}
async function testErzeugen() {
  const ort = ['Bahnhof', 'Küche', 'Treppenhaus', 'Wald', 'Ufer', 'Parkhaus', 'Atelier', 'Spital', 'Kino', 'Hinterhof', 'Dach', 'Tunnel'];
  const ding = ['Licht', 'Schatten', 'Stuhl', 'Fenster', 'Spiegel', 'Mantel', 'Hund', 'Koffer', 'Lampe', 'Regen', 'Nebel', 'Telefon', 'Treppe', 'Vorhang'];
  const tun = ['wartet', 'schaut zur Seite', 'geht langsam weg', 'bleibt stehen', 'dreht sich um', 'schweigt', 'lacht kurz', 'zählt leise'];
  const fig = ['Eine Frau', 'Ein Mann', 'Das Kind', 'Die Ärztin', 'Der Nachbar', 'B', 'Die Mutter'];
  const r = a => a[Math.floor(Math.random() * a.length)];
  const now = Date.now(), von = new Date('2017-01-01').getTime();
  const arr = [];
  for (let i = 0; i < 1000; i++) {
    const rub = Math.random() < .1 ? null : r(S.rubriken);
    const t = `${r(ding)} im ${r(ort)}`;
    const text = `${r(fig)} ${r(tun)}. ${r(ding)} und ${r(ding)}, ${r(['von oben', 'von der Seite', 'ganz nah', 'weit weg', 'im Gegenlicht'])}. ` +
      (Math.random() < .5 ? `Im ${r(ort)} riecht es nach ${r(['Regen', 'Kaffee', 'Staub', 'Farbe'])}.` : '');
    const tags = Math.random() < .5 ? [r(ding)] : [];
    arr.push({ id: 'test-' + uid() + i, created: von + Math.random() * (now - von - 864e5 * 2), title: rub ? `${rub}. ${t}` : t,
      text, rubrik: rub, tags, abgelehnt: [], bilder: [], test: true, quelle: 'Erfundene Test-Notiz' });
  }
  await DB.put('notes', arr);
  setNotes(S.notes.concat(arr));
}

// ---------- Klicks ----------
document.addEventListener('click', async ev => {
  const el = ev.target.closest('[data-act]'); if (!el) return;
  if (el.dataset.act === 'sheetclose' && ev.target.closest('[data-stop]') && !ev.target.closest('.ib')) return;
  const a = el.dataset.act, v = el.dataset.v;
  const p = teile(); const n = p[0] === 'n' ? S.byId.get(p[1]) : null;
  switch (a) {
    case 'go': if (!teile().length || teile()[0] === 'h') S.homeScroll = window.scrollY; geh(el.dataset.h); break;
    case 'back': zurueck(); break;
    case 'sicherung': sicherungErstellen(); break;
    case 'sichteilen': sicherungTeilen(); break;
    case 'sichladen': sicherungLaden(); break;
    case 'sichnein': S.ladeFrage = null; S.keinScroll = true; render(); break;
    case 'sichjetzt': S.sicherung = null; geh('#/einstellungen'); sicherungErstellen(); break;
    case 'sichspaeter': localStorage.setItem('notizen-sicherung-spaeter', Date.now() + 864e5); render(); break;
    case 'suche': S.sucheOffen = true; S.sucheFokus = true; render(); break;
    case 'suchezu': S.sucheOffen = false; S.q = ''; S.limit = 80; render(); break;
    case 'ansicht': S.look.ansicht = S.look.ansicht === 'bilder' ? 'liste' : 'bilder'; lookSpeichern(); S.limit = 80; render(); break;
    case 'look': S.look[el.dataset.k] = v; lookSpeichern(); S.keinScroll = true; render(); break;
    case 'fwahl': { const g = el.dataset.g; const l = S.filter[g]; S.filter[g] = l.includes(v) ? l.filter(x => x !== v) : l.concat(v); S.limit = 80; S.homeScroll = 0; S.keinScroll = true; render(); break; }
    case 'samneu': S.samNeu = true; S.keinScroll = true; render(); { const i = $('#saminp'); if (i) i.focus(); } break;
    case 'samwahl': { const x = S.sammlungen[+el.dataset.i]; if (x) { S.filter = Object.assign(filterLeer(), filterKopie(x.f)); S.samWeg = null; S.limit = 80; S.homeScroll = 0; } S.keinScroll = true; render(); break; }
    case 'samweg': { const i = +el.dataset.i; if (S.samWeg !== i) { S.samWeg = i; S.keinScroll = true; render(); break; }
      S.sammlungen.splice(i, 1); S.samWeg = null; await sammlungenSpeichern(); S.keinScroll = true; render(); break; }
    case 'foffen': S.filter.offen = !S.filter.offen; S.limit = 80; S.homeScroll = 0; S.keinScroll = true; render(); break;
    case 'fweg': { const b = blasen()[+el.dataset.i]; if (b) { if (b.g === 'sammlung') S.filter = filterLeer(); else if (b.g === 'zeit') S.filter.zeit = null; else if (b.g === 'offen') S.filter.offen = false; else S.filter[b.g] = S.filter[b.g].filter(x => x !== b.v); } S.limit = 80; render(); break; }
    case 'freset': S.filter = { rubriken: [], tags: [], mit: [], jahre: [], zeit: null, offen: false }; S.limit = 80; S.homeScroll = 0; S.keinScroll = true; render(); break;
    case 'sortauf': S.sortOffen = !S.sortOffen; S.keinScroll = true; render(); break;
    case 'sort': { const so = S.look.sort; if (so.by === v) so.dir = so.dir === 'desc' ? 'asc' : 'desc'; else { so.by = v; so.dir = v === 'titel' || v === 'rubrik' ? 'asc' : 'desc'; } lookSpeichern(); S.homeScroll = 0; S.keinScroll = true; render(); break; }
    case 'tagsauf': S.tagsOffen = true; S.keinScroll = true; render(); break;
    case 'umb': S.umb = { art: el.dataset.k, alt: v || null }; S.loeschFrage = null; S.keinScroll = true; render(); break;
    case 'verwaltweg': await verwaltenEntfernen(el.dataset.k, v); break;
    case 'importok': await importieren(); break;
    case 'importzu': S.import = null; S.filter = { rubriken: [], tags: [], mit: [], jahre: [], zeit: null, offen: false }; S.look.sort = { by: 'erstellt', dir: 'desc' }; lookSpeichern(); ersetze('#/'); break;
    case 'menu': geh('#/einstellungen'); break;
    case 'sheetclose': S.sheet = null; S.resetFrage = false; render(); break;
    case 'testneu': el.querySelector('span span').textContent = 'Wird erzeugt …'; await testErzeugen(); S.keinScroll = true; render(); break;
    case 'testweg': { const ids = S.notes.filter(x => x.test).map(x => x.id); await DB.del('notes', ids); setNotes(S.notes.filter(x => !x.test)); S.keinScroll = true; render(); break; }
    case 'reset': {
      if (!S.resetFrage) { S.resetFrage = true; render(); break; }
      S.resetFrage = false;
      await DB.req('blobs', st => st.clear(), 'readwrite');
      await DB.del('notes', S.notes.map(x => x.id));
      await DB.del('meta', ['startnotizen', 'rubriken']);
      S.rubriken = [...RUBRIKEN_START]; S.urls.clear();
      setNotes(await startnotizenLaden()); S.sheet = null; S.filter = { rubriken: [], tags: [], mit: [], jahre: [], zeit: null, offen: false }; S.q = ''; ersetze('#/'); break;
    }
    case 'tagok': notizMerken(n); n.tags = (n.tags || []).concat(v); await speichern(n); render(); break;
    case 'tagall': notizMerken(n); n.tags = (n.tags || []).concat(vorschlaege(n)); await speichern(n); render(); break;
    case 'tagno': notizMerken(n); n.abgelehnt = (n.abgelehnt || []).concat(v); await speichern(n); render(); break;
    case 'tonweg': { notizMerken(n); if (S.player) { S.player.audio.pause(); S.player = null; }
      n.audio = (n.audio || []).filter((a, i) => i !== +el.dataset.i); await speichern(n); render(); break; }
    case 'tagrm': notizMerken(n); n.tags = (n.tags || []).filter(t => t !== v); await speichern(n); render(); break;
    case 'tagadd': S.tagInput = true; render(); break;
    case 'rubok':
      notizMerken(n);
      if (!S.rubriken.includes(v)) { S.rubriken.push(v); await rubrikenSpeichern(); }
      n.rubrik = v; await speichern(n); render(); break;
    case 'rubno': notizMerken(n); n.rubrikNein = true; await speichern(n); render(); break;
    case 'lb': S.lb = bildUrl(n.bilder[+el.dataset.i], true); render(); break;
    case 'lbclose': S.lb = null; render(); break;
    case 'cancel': S.edit = null; S.delConfirm = false; zurueck(); break;
    case 'save': await editSpeichern(); break;
    case 'erub': merken(); S.edit.rubrik = v || null; S.edit.manuell = true; render(); break;
    case 'eundo': editRueckgaengig(); break;
    case 'etagok': merken(); S.edit.tags = S.edit.tags.concat(v); render(); break;
    case 'etagall': { merken(); const e = S.edit; e.tags = e.tags.concat(vorschlaege({ title: e.title, text: e.text, tags: e.tags, abgelehnt: e.abgelehnt, bilder: e.bilder })); render(); break; }
    case 'etagno': merken(); S.edit.abgelehnt = S.edit.abgelehnt.concat(v); render(); break;
    case 'etagrm': merken(); S.edit.tags = S.edit.tags.filter(t => t !== v); render(); break;
    case 'etagadd': S.edit.tagNeu = true; render(); { const i = $('#etaginp'); if (i) i.focus(); } break;
    case 'eblk': S.edit.bloecke = !S.edit.bloecke; S.edit.blkSel = null; if (document.activeElement) document.activeElement.blur(); scrollTo(0, 0); render(); break;
    case 'bsel': { const k = +el.dataset.b; S.edit.blkSel = S.edit.blkSel === k ? null : k; render(); break; }
    case 'bbearb': blockBearbeiten(+el.dataset.b); break;
    case 'bschieb': { const k = +el.dataset.b; blockVerschieben(k, k + +el.dataset.v); break; }
    case 'bweg': blockLoeschen(+el.dataset.b); break;
    case 'nundo': notizRueckgaengig(); break;
    case 'gundo': loeschenRueckgaengig(); break;
    case 'erubneu': S.newRub = true; render(); break;
    case 'elage': { merken(); const e = S.edit, st = bildStelle(e.bilder[+el.dataset.j], e.text.length);
      e.bilder = e.bilder.map(b => bildStelle(b, e.text.length) === st ? Object.assign({}, b, { l: el.dataset.v }) : b); render(); break; }
    case 'eimgrm': { merken(); const i = +el.dataset.i, b = S.edit.bilder[i]; S.edit.bilder.splice(i, 1); S.edit.cur = null;
      // Die Abschrift bleibt: sie kommt als normaler Text an die Stelle, wo das Foto war.
      if (b && (b.x || '').trim()) textEinfuegen(S.edit, bildStelle(b, S.edit.text.length), b.x.trim());
      render(); break; }
    case 'etitel': { merken(); const i = +el.dataset.i; S.edit.bilder = S.edit.bilder.map((b, j) => j === i ? Object.assign({}, b, { tb: !b.tb }) : b.tb ? Object.assign({}, b, { tb: false }) : b); render(); break; }
    case 'del':
      if (!S.delConfirm) { S.delConfirm = true; render(); break; }
      { const id = S.edit.id; const alt = S.byId.get(id);
        const blobIds = (alt.bilder || []).flatMap(b => [b.b, b.t, b.o && b.o.b]).concat((alt.audio || []).map(a => a.a)).filter(Boolean);
        const blobs = []; for (const bid of blobIds) { const r = await DB.get('blobs', bid); if (r) blobs.push(r); }
        S.geloescht = { note: alt, blobs };
        const weg = (alt.bilder || []).flatMap(b => [b.b, b.t, b.o && b.o.b]).concat((alt.audio || []).map(a => a.a)).filter(x => x && !blobAnderswo(x, alt.id));
        await DB.del('notes', id); if (weg.length) await DB.del('blobs', weg);
        S.notes = S.notes.filter(x => x.id !== id); S.byId.delete(id); S.edit = null; S.delConfirm = false; ersetze('#/'); }
      break;
    case 'popt': {
      const k = el.dataset.k; S.print[k] = k === 'np' ? v === 'true' : v;
      localStorage.setItem('druck', JSON.stringify(S.print)); render(); break;
    }
    case 'doprint': drucken(); break;
    case 'neu': S.edit = null; S.homeScroll = window.scrollY; geh('#/neu'); break;
    case 'rec': aufnahmeStarten(v); break;
    case 'recok': aufnahmeBeenden(true); break;
    case 'recab': aufnahmeBeenden(false); break;
    case 'play': { const e2 = !!el.dataset.e; const liste = e2 ? S.edit.audio : n.audio; abspielen(liste, +el.dataset.i, (e2 ? 'e' : 'n') + el.dataset.i); break; }
    case 'audiorm': merken(); S.edit.audio.splice(+el.dataset.i, 1); render(); break;
    case 'fotoedit': fotoOeffnen(+el.dataset.i); break;
    case 'ocrall': if (S.edit.bilder.length === 1) textErkennen(S.edit.bilder); else { S.edit.ocrWahl = S.edit.ocrWahl ? null : []; ocrZeigen(); } break;
    case 'ocrw': { const w = S.edit.ocrWahl; const i = +el.dataset.i; const k = w.indexOf(i); if (k < 0) w.push(i); else w.splice(k, 1); ocrZeigen(); break; }
    case 'ocrwalle': { const e = S.edit; e.ocrWahl = e.ocrWahl.length === e.bilder.length ? [] : e.bilder.map((b, i) => i); ocrZeigen(); break; }
    case 'ocrwlos': { const e = S.edit; const w = e.ocrWahl.slice().sort((a, b) => a - b); e.ocrWahl = null; if (w.length) textErkennen(w.map(i => e.bilder[i]).filter(Boolean)); else ocrZeigen(); break; }
    case 'ocrwweg': S.edit.ocrWahl = null; ocrZeigen(); break;
    case 'ocrnimm': ocrUebernehmen(el.dataset.k); break;
    case 'ocrweg': ocrWeg(el.dataset.k); break;
    case 'ferot': S.foto.rot = (S.foto.rot + 90) % 360; S.foto.crop = { x: 0, y: 0, w: 1, h: 1 }; S.foto.ecken = null; render(); break;
    case 'fegerade': case 'fegeradeauto': { const f = S.foto; f.fehler = ''; f.hinweis = '';
      if (!f.ecken || a === 'fegeradeauto') { let q = null; try { q = eckenFinden(f.img, f.rot); } catch (e) { }
        if (q) { f.ecken = q; f.hinweis = 'Ecken automatisch gefunden. Stimmt etwas nicht, zieh die Punkte an die richtige Stelle.'; }
        else { if (!f.ecken) f.ecken = [[.1, .1], [.9, .1], [.9, .9], [.1, .9]]; f.hinweis = 'Die App hat keine Ecken gefunden. Bitte zieh die vier Punkte selbst an die Ecken.'; } }
      f.modus = 'gerade'; render(); break; }
    case 'fegeradeok': S.foto.modus = 'crop'; S.foto.crop = { x: 0, y: 0, w: 1, h: 1 }; render(); break;
    case 'fegeradeweg': S.foto.ecken = null; S.foto.modus = 'crop'; S.foto.crop = { x: 0, y: 0, w: 1, h: 1 }; render(); break;
    case 'feauto': try { S.foto.crop = raenderFinden(S.foto.img, S.foto.rot); } catch (e) { S.foto.fehler = 'Die Ränder lassen sich bei diesem Bild nicht automatisch finden. Bitte die Ecken ziehen.'; } render(); break;
    case 'fereset': S.foto.rot = 0; S.foto.crop = { x: 0, y: 0, w: 1, h: 1 }; S.foto.ecken = null; S.foto.modus = 'crop'; render(); break;
    case 'feab': S.foto = null; render(); break;
    case 'feok': fotoSpeichern(); break;
  }
});
document.addEventListener('keydown', async ev => {
  if (ev.key !== 'Enter') return;
  if (ev.target.id === 'taginp') {
    const n = S.byId.get(teile()[1]); const t = ev.target.value.trim();
    if (t) {
      let name = t[0].toUpperCase() + t.slice(1);
      for (const x of alleTags().values()) if (aehnlich(x, name)) { name = x; break; }
      if (!(n.tags || []).some(x => norm(x) === norm(name))) { notizMerken(n); n.tags = (n.tags || []).concat(name); }
      await speichern(n);
    }
    S.tagInput = false; render();
  }
  if (ev.target.id === 'etaginp' && S.edit) {
    ev.preventDefault(); const t = ev.target.value.trim(); const e = S.edit;
    if (t) {
      let name = t[0].toUpperCase() + t.slice(1);
      for (const x of alleTags().values()) if (aehnlich(x, name)) { name = x; break; }
      if (!e.tags.some(x => norm(x) === norm(name))) { merken(); e.tags = e.tags.concat(name); }
    }
    e.tagNeu = false; render();
  }
  if (ev.target.id === 'rubinp') {
    const t = ev.target.value.trim();
    if (t) { merken(); const name = t[0].toUpperCase() + t.slice(1); if (!S.rubriken.includes(name)) { S.rubriken.push(name); await rubrikenSpeichern(); } S.edit.rubrik = name; S.edit.manuell = true; }
    S.newRub = false; render();
  }
  if (ev.target.id === 'saminp') {
    const t = ev.target.value.trim();
    if (t) { S.sammlungen = (S.sammlungen || []).filter(x => norm(x.name) !== norm(t)).concat({ name: t, f: filterKopie(S.filter) }); await sammlungenSpeichern(); }
    S.samNeu = false; S.keinScroll = true; render();
  }
  if (ev.target.id === 'q') ev.target.blur();
});
document.addEventListener('focusout', ev => {
  if (ev.target.id === 'etaginp' && !ev.target.value.trim()) setTimeout(() => { if (S.edit && S.edit.tagNeu) { S.edit.tagNeu = false; render(); } }, 150);
  if (ev.target.id === 'taginp' && !ev.target.value.trim()) setTimeout(() => { if (S.tagInput) { S.tagInput = false; render(); } }, 150);
});

start();
