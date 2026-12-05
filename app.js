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
  txt: '<path d="M4 4h4M4 4v4M20 4h-4M20 4v4M4 20h4M4 20v-4M20 20h-4M20 20v-4M8 9h8M8 12h8M8 15h5"/>',
};
const ic = (n, c = '') => `<svg class="ic ${c}" viewBox="0 0 24 24" aria-hidden="true">${ICON[n]}</svg>`;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const fmtTag = d => new Date(d).toLocaleDateString('de-CH', { day: 'numeric', month: 'long', year: 'numeric' });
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
  const erste = (n.text || '').trim().split('\n')[0];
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
  String(n.text || '').split(/(?<=[.!?:–-])\s+|\n+/).forEach(satz => {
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
  const inhalt = norm(n.title + ' ' + n.text);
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
  n._s = norm([n.title, n.text, (n.tags || []).join(' '), n.rubrik || ''].join(' '));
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
  const b = (n.bilder || [])[0];
  const u = b && bildUrl(b, false);
  return u ? `<span class="th"><img src="${esc(u)}" alt="" loading="lazy"></span>`
    : `<span class="th" style="background:${farbe(n)}"></span>`;
};

// ---------- Laden ----------
async function start() {
  try { await DB.open(); } catch (e) { S.speicherHinweis = 'Dieser Browser erlaubt kein Speichern. Änderungen gehen beim Neuladen verloren.'; }
  try { navigator.storage && navigator.storage.persist && navigator.storage.persist(); } catch (e) { }
  let notes = (await DB.all('notes')) || [];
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
    const p = teile(); if (S.notizUndo && !(p[0] === 'n' && p[1] === S.notizUndo.id)) S.notizUndo = null;
    if (S.geloescht && p.length) S.geloescht = null;
    S.sheet = null; S.tagInput = false; S.newRub = false; S.delConfirm = false; S.foto = null;
    if (S.player) { S.player.audio.pause(); S.player = null; } render(); };
  render();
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
  else html = viewHome();
  app.innerHTML = html + sheetHtml() + lbHtml() + recHtml() + fotoHtml();
  nachRender(p);
}
function nachRender(p) {
  if (!p.length || !['n', 'e', 'neu', 'druck'].includes(p[0])) {
    listeRendern();
    const q = $('#q'); if (q) q.addEventListener('input', () => { S.q = q.value; S.limit = 80; listeRendern(); });
    requestAnimationFrame(() => window.scrollTo(0, S.homeScroll));
  } else window.scrollTo(0, 0);
  if (p[0] === 'druck') vorschauSkalieren();
  if (p[0] === 'e' || p[0] === 'neu') editBinden();
  if (S.foto) fotoBinden();
  const ti = $('#taginp'); if (ti) ti.focus();
  const ri = $('#rubinp'); if (ri) ri.focus();
}

function viewHome() {
  const zahl = r => S.notes.filter(n => n.rubrik === r).length;
  const chips = [`<button class="ch ${!S.rub ? 'on' : ''}" data-act="rub" data-v="">Alle <span class="n">${S.notes.length}</span></button>`]
    .concat(S.rubriken.map(r => `<button class="ch ${S.rub === r ? 'on' : ''}" data-act="rub" data-v="${esc(r)}">${esc(r)} <span class="n">${zahl(r)}</span></button>`));
  const ohne = S.notes.filter(n => !n.rubrik).length;
  if (ohne) chips.push(`<button class="ch ${S.rub === '∅' ? 'on' : ''}" data-act="rub" data-v="∅">Ohne Rubrik <span class="n">${ohne}</span></button>`);
  return `<div class="view v-home">
    <header class="top"><span class="ttl big">Notizen</span>
      <div class="grp"><button class="ib" data-act="neu" aria-label="Neue Notiz schreiben">${ic('plus')}</button>
      <button class="ib" data-act="menu" aria-label="Mehr">${ic('more')}</button></div></header>
    ${S.speicherHinweis ? `<p class="small hint">${esc(S.speicherHinweis)}</p>` : ''}
    <div class="srch"><input id="q" type="search" placeholder="Suchen" value="${esc(S.q)}" autocomplete="off" autocorrect="off" spellcheck="false"></div>
    <div class="bubs">${chips.join('')}</div>
    ${S.rub && S.rub !== '∅' ? `<div class="rhead"><span class="k" style="margin:0">Rubrik ${esc(S.rub)}</span>
      <button class="btn sm" data-act="go" data-h="#/druck/r/${encodeURIComponent(S.rub)}">${ic('print')}Rubrik drucken</button></div>` : ''}
    <div id="list"></div>
  </div>
  ${S.geloescht ? `<div class="toast">Notiz «${esc(anzeigeTitel(S.geloescht.note))}» gelöscht<button data-act="gundo">Rückgängig</button></div>` : ''}
  <div class="dock">
    <label class="dk">${ic('cam')}Foto<input type="file" accept="image/*" capture="environment" data-neu="foto"></label>
    <button class="dk mic" data-act="rec" data-v="neu" aria-label="Sprechen">${ic('mic')}</button>
    <label class="dk">${ic('pics')}Bilder<input type="file" accept="image/*" multiple data-neu="bilder"></label>
  </div>`;
}
function treffer() {
  const t0 = performance.now();
  let arr = S.notes;
  if (S.rub === '∅') arr = arr.filter(n => !n.rubrik);
  else if (S.rub) arr = arr.filter(n => n.rubrik === S.rub);
  const w = norm(S.q).split(/\s+/).filter(Boolean);
  if (w.length) arr = arr.filter(n => w.every(x => n._s.includes(x)));
  S.lastSearchMs = w.length ? performance.now() - t0 : null;
  return arr;
}
function listeRendern() {
  const el = $('#list'); if (!el) return;
  const arr = treffer();
  const zahl = arr.length === 1 ? '1 Notiz' : `${arr.length} Notizen`;
  const zeit = S.lastSearchMs != null ? `in ${S.lastSearchMs < 1 ? 'weniger als 1' : Math.round(S.lastSearchMs)} ms gefunden` : 'neueste zuerst';
  let html = `<div class="k cnt"><span>${zahl}</span><span>${zeit}</span></div>`;
  if (!arr.length) html += S.q || S.rub ? `<p class="empty">Nichts gefunden.</p>`
    : `<p class="empty">Noch keine Notizen.<br><br>Unten sprechen, fotografieren oder Bilder wählen.<br>Oben + zum Schreiben.</p>`;
  let monat = '';
  for (const n of arr.slice(0, S.limit)) {
    const m = fmtMonat(n.created);
    if (m !== monat) { html += `<div class="k month">${esc(m)}</div>`; monat = m; }
    const ex = (n.text || '').replace(/\s+/g, ' ').trim();
    html += `<button class="nit" data-act="go" data-h="#/n/${encodeURIComponent(n.id)}">${thumb(n)}
      <span class="nit-t"><b>${esc(anzeigeTitel(n))}</b>${ex ? `<span class="ex">${esc(ex)}</span>` : ''}
      <span class="meta">${n.rubrik ? esc(n.rubrik) + ' · ' : ''}${esc(fmtTag(n.created))}${n.bilder && n.bilder.length ? ` · ${n.bilder.length} ${n.bilder.length === 1 ? 'Bild' : 'Bilder'}` : ''}</span></span></button>`;
  }
  if (arr.length > S.limit) html += `<div class="more" id="more"></div>`;
  el.innerHTML = html;
  const more = $('#more');
  if (more) new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); S.limit += 200; listeRendern(); } }, { rootMargin: '600px' }).observe(more);
}

function viewNotiz(n) {
  const rv = rubrikVorschlag(n);
  const vs = vorschlaege(n);
  const bilder = n.bilder || [];
  const paras = (n.text || '').trim().split(/\n{2,}/).filter(Boolean).map(p => `<p>${esc(p).replace(/\n/g, '<br>')}</p>`).join('');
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
    ${paras ? `<div class="txt">${paras}</div>` : ''}
    ${audioHtml(n.audio || [], false)}
    ${bilder.length ? `<div class="imgs">${bilder.map((b, i) => `<button data-act="lb" data-i="${i}"><img src="${esc(bildUrl(b, false))}" alt=""></button>`).join('')}</div>` : ''}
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

function viewEdit(id) {
  if (!S.edit || S.edit.id !== id) {
    const n = id ? S.byId.get(id) : null;
    S.edit = { id, title: n ? n.title : '', text: n ? n.text : '', rubrik: n ? n.rubrik : null, manuell: !!(n && n.rubrik),
      bilder: n ? (n.bilder || []).slice() : [], audio: n ? (n.audio || []).slice() : [] };
  }
  const e = S.edit;
  const rubChips = [`<button class="ch ${!e.rubrik ? 'on' : ''}" data-act="erub" data-v="">Keine</button>`]
    .concat(S.rubriken.map(r => `<button class="ch ${e.rubrik === r ? 'on' : ''}" data-act="erub" data-v="${esc(r)}">${esc(r)}</button>`))
    .concat(S.newRub ? [`<span class="ch"><input id="rubinp" placeholder="Neue Rubrik" enterkeyhint="done"></span>`] : [`<button class="ch add" data-act="erubneu">+ Neue Rubrik</button>`]);
  return `<div class="view">
    <header class="top"><button class="txtbtn" data-act="cancel">Abbrechen</button>
      <div class="grp"><button class="ib undo" data-act="eundo" aria-label="Rückgängig" ${e.verlauf && e.verlauf.length ? '' : 'disabled'}>${ic('undo')}</button>
      <button class="txtbtn b" data-act="save">Fertig</button></div></header>
    <input class="ed-t" id="et" placeholder="Titel, z.B. Film. Szene am Bahnhof" value="${esc(e.title)}" autocomplete="off">
    <textarea class="ed-x" id="ex" placeholder="Text">${esc(e.text)}</textarea>
    ${ocrHtml()}
    <div class="tools">
      <button class="btn sm" data-act="rec" data-v="diktat">${ic('mic')}Sprechen</button>
      <label class="btn sm">${ic('cam')}Foto<input type="file" accept="image/*" capture="environment" class="efile"></label>
      <label class="btn sm">${ic('pics')}Bilder<input type="file" accept="image/*" multiple class="efile"></label>
      ${e.bilder.length ? `<button class="btn sm" data-act="ocrall">${ic('txt')}Text erkennen</button>` : ''}
    </div>
    ${e.audio.length ? `<div class="k mt">Tonaufnahmen</div>${audioHtml(e.audio, true)}` : ''}
    ${e.bilder.length ? `<div class="k mt">Fotos</div>
    <div class="edimgs">
      ${e.bilder.map((b, i) => `<span class="edimg"><button class="edimg-b" data-act="fotoedit" data-i="${i}" aria-label="Foto bearbeiten"><img src="${esc(b.url || bildUrl(b, false))}" alt=""></button><button class="x" data-act="eimgrm" data-i="${i}" aria-label="Foto entfernen">${ic('x')}</button></span>`).join('')}
    </div>
    <p class="small" style="margin-top:8px">Foto antippen zum Zuschneiden oder Drehen.</p>` : ''}
    <div class="k mt">Rubrik</div>
    <div class="chips">${rubChips.join('')}</div>
    <p class="small" style="margin-top:10px">Beginnt der Titel mit einer Rubrik und einem Punkt, z.B. «Film. Erstes Bild», ordnet die App die Notiz selbst ein.</p>
    ${id ? `<div class="mt"><button class="btn sm" data-act="del">${S.delConfirm ? 'Wirklich löschen?' : 'Notiz löschen'}</button></div>` : ''}
  </div>`;
}
function editBinden() {
  const t = $('#et'), x = $('#ex');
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
  t.addEventListener('keydown', ev => { if (ev.key === 'Enter') { ev.preventDefault(); x.focus(); x.setSelectionRange(0, 0); } });
  x.addEventListener('input', () => { tippen(); S.edit.text = x.value; x.style.height = 'auto'; x.style.height = Math.max(180, x.scrollHeight) + 'px'; });
  x.style.height = Math.max(180, x.scrollHeight) + 'px';
  document.querySelectorAll('.efile').forEach(f => f.addEventListener('change', async () => {
    const neu = await fotosLesen(f.files); f.value = ''; if (neu.length) { merken(); S.edit.bilder.push(...neu); } render(); if (neu.length) textErkennen(neu);
  }));
  if (!S.edit.id && !S.edit.title && !S.edit.text) t.focus();
}
async function editSpeichern() {
  const e = S.edit; const id = e.id || uid();
  const alt = e.id ? S.byId.get(e.id) : null;
  if (!e.title.trim() && !e.text.trim() && !e.bilder.length && !e.audio.length) { S.edit = null; zurueck(); return; }
  const bilder = [];
  for (const b of e.bilder) {
    if (!b.neu) { bilder.push(b); continue; }
    const bid = uid(), tid = uid();
    await DB.put('blobs', [{ id: bid, blob: b.full }, { id: tid, blob: b.th }]);
    S.urls.set(bid, URL.createObjectURL(b.full)); S.urls.set(tid, b.url);
    const ref = { b: bid, t: tid };
    if (b.e) {
      ref.e = b.e;
      if (b.o) ref.o = b.o;
      else if (b.orig) { const oid = uid(); await DB.put('blobs', { id: oid, blob: b.orig }); ref.o = { b: oid }; }
    }
    bilder.push(ref);
  }
  const audio = [];
  for (const a of e.audio) {
    if (!a.neu) { audio.push(a); continue; }
    const aid = uid(); await DB.put('blobs', { id: aid, blob: a.blob });
    S.urls.set(aid, a.url); audio.push({ a: aid, d: a.d, typ: a.blob.type });
  }
  if (alt) {
    const behalten = new Set(bilder.flatMap(b => [b.b, b.t, b.o && b.o.b]));
    const weg = (alt.bilder || []).flatMap(b => [b.b, b.t, b.o && b.o.b]).filter(id => id && !behalten.has(id))
      .concat((alt.audio || []).filter(a => !audio.includes(a)).map(a => a.a));
    if (weg.length) await DB.del('blobs', weg);
  }
  const n = Object.assign(alt || { id, created: Date.now(), tags: [], abgelehnt: [] },
    { title: e.title.trim(), text: e.text.replace(/\s+$/, ''), rubrik: e.rubrik || null, bilder, audio, updated: Date.now() });
  await speichern(n);
  S.edit = null;
  if (alt) zurueck(); else ersetze('#/n/' + encodeURIComponent(id));
}


// ---------- Rückgängig ----------
// Beim Bearbeiten: jeder Schritt (Tippen, Foto, Rubrik, Ton) lässt sich zurücknehmen.
function merken() {
  const e = S.edit; if (!e) return;
  e.verlauf = e.verlauf || [];
  e.verlauf.push({ title: e.title, text: e.text, rubrik: e.rubrik, manuell: e.manuell, bilder: e.bilder.slice(), audio: e.audio.slice(), ocrListe: e.ocr ? e.ocr.liste.slice() : null });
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
async function fotosLesen(files) {
  const out = [];
  for (const file of files) {
    try {
      const full = await verkleinern(file, 1600, .84), th = await verkleinern(file, 360, .8);
      out.push({ neu: true, full, th, url: URL.createObjectURL(th), datei: file });
    } catch (err) { /* Bild nicht lesbar */ }
  }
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
  const neu = bilder.filter(b => !o.warte.includes(b) && !o.gelesen.has(b));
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
      o.warte.shift(); o.fertig++; o.gelesen.add(b);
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
  const o = S.edit && S.edit.ocr; if (!o) return '<div id="ocrbox"></div>';
  let h = '';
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
  const neu = nimm.map(r => r.text).join('\n\n');
  S.edit.text = S.edit.text.replace(/\s+$/, '') + (S.edit.text.trim() ? '\n\n' : '') + neu;
  o.liste = o.liste.filter(r => !nimm.includes(r)); o.leer = 0;
  render();
}
function ocrWeg(k) { const o = S.edit.ocr; o.liste = o.liste.filter(r => r.k !== k); render(); }

// ---------- Tonaufnahmen ----------
const zeit = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
function audioUrl(a) { return a.url || S.urls.get(a.a) || ''; }
function audioHtml(liste, bearbeiten) {
  if (!liste.length) return '';
  return `<div class="auds">${liste.map((a, i) => `<div class="aud">
    <button class="pl" data-act="play" data-i="${i}" data-e="${bearbeiten ? 1 : ''}" aria-label="Abspielen">${ic(S.player && S.player.key === (bearbeiten ? 'e' : 'n') + i ? 'pause' : 'play')}</button>
    <span class="atext">Tonaufnahme · ${zeit(a.d || 0)}</span>
    ${bearbeiten ? `<button class="ib" data-act="audiorm" data-i="${i}" aria-label="Tonaufnahme entfernen">${ic('x', 'sm')}</button>` : ''}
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
  const ton = blob && blob.size ? [{ neu: true, blob, url: URL.createObjectURL(blob), d: (Date.now() - r.start) / 1000 }] : [];
  if (r.modus === 'neu') {
    S.edit = { id: null, title: angesagt.titel, text: angesagt.text, rubrik: angesagt.rubrik, manuell: !!angesagt.rubrik, bilder: [], audio: ton };
    S.homeScroll = window.scrollY; geh('#/neu');
  } else if (S.edit) {
    merken();
    if (angesagt.titel && !S.edit.title.trim()) { S.edit.title = angesagt.titel; text = angesagt.text; if (angesagt.rubrik && !S.edit.rubrik) { S.edit.rubrik = angesagt.rubrik; S.edit.manuell = true; } }
    S.edit.text = (S.edit.text.replace(/\s+$/, '') + (S.edit.text.trim() && text ? '\n\n' : '') + text);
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
  S.foto = { i, img, rot: e.rot, crop: Object.assign({}, e.crop) };
  render();
}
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
    <div class="fe-stage" id="festage"><canvas id="fecv"></canvas><div class="fe-crop" id="fecrop">
      <i data-h="nw"></i><i data-h="ne"></i><i data-h="sw"></i><i data-h="se"></i></div></div>
    <div class="fe-tools">
      <button class="btn sm inv" data-act="ferot">${ic('rot')}Drehen</button>
      <button class="btn sm inv" data-act="feauto">${ic('crop')}Ränder entfernen</button>
      <button class="btn sm inv" data-act="fereset">Zurücksetzen</button>
    </div>
    <p class="rmsg">${f.fehler ? esc(f.fehler) : 'Ecken ziehen zum Zuschneiden. Das Original bleibt erhalten.'}</p>
  </div>`;
}
function fotoBinden() {
  const f = S.foto, stage = $('#festage'), cv = $('#fecv'), box = $('#fecrop'); if (!stage) return;
  const src = gedreht(f.img, f.rot, 1200);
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
async function fotoSpeichern() {
  try { await fotoSpeichernInnen(); }
  catch (e) { S.foto.fehler = 'Dieses Bild lässt sich hier nicht speichern. Bitte die Seite neu laden und nochmals versuchen.'; render(); }
}
async function fotoSpeichernInnen() {
  const f = S.foto; const b = S.edit.bilder[f.i];
  const src = gedreht(f.img, f.rot, 0); const c = f.crop;
  const out = document.createElement('canvas');
  out.width = Math.round(c.w * src.width); out.height = Math.round(c.h * src.height);
  out.getContext('2d').drawImage(src, c.x * src.width, c.y * src.height, out.width, out.height, 0, 0, out.width, out.height);
  const full = await new Promise(r => out.toBlob(r, 'image/jpeg', .86));
  const th = await verkleinern(full, 360, .8);
  const neu = { neu: true, full, th, url: URL.createObjectURL(th), e: { rot: f.rot, crop: f.crop } };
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
    const paras = (n.text || '').trim().split(/\n{2,}/).filter(Boolean).map(p => `<p>${esc(p).replace(/\n/g, '<br>')}</p>`).join('');
    return `<section class="d-n"><div class="d-head"><div class="d-k">${n.rubrik ? esc(n.rubrik) + ' · ' : ''}${esc(fmtTag(n.created))}</div>
      <div class="d-t">${esc(anzeigeTitel(n))}</div></div>
      ${paras ? `<div class="d-txt">${paras}</div>` : ''}
      ${(n.bilder || []).length ? `<div class="d-imgs">${n.bilder.map(b => `<img src="${esc(bildUrl(b, true))}" alt="">`).join('')}</div>` : ''}
      ${(n.tags || []).length ? `<div class="d-tags">${n.tags.map(esc).join(' · ')}</div>` : ''}</section>`;
  };
  return `<div class="${cls}">${cover}${notes.map(one).join('')}</div>`;
}
function druckNotizen(p) {
  if (p[1] === 'n') { const n = S.byId.get(p[2]); return n ? { notes: [n], rub: null } : { notes: [], rub: null }; }
  if (p[1] === 'r') return { notes: S.notes.filter(n => n.rubrik === p[2]).slice().sort((a, b) => a.created - b.created), rub: p[2] };
  return { notes: [], rub: null };
}
const MASS = { A4: { w: 210, m: [18, 20] }, A5: { w: 148, m: [14, 15] } };
function viewDruck(p) {
  const { notes, rub } = druckNotizen(p); const P = S.print;
  const seg = (key, opts) => `<div class="seg">${opts.map(([v, l]) => `<button class="${P[key] === v ? 'on' : ''}" data-act="popt" data-k="${key}" data-v="${v}">${l}</button>`).join('')}</div>`;
  const m = MASS[P.fmt];
  return `<div class="view">
    <header class="top"><button class="ib" data-act="back" aria-label="Zurück">${ic('back')}</button><span class="ttl">${rub ? 'Rubrik ' + esc(rub) + ' drucken' : 'Notiz drucken'}</span><span class="ib"></span></header>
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
    case 'rub': S.rub = v || null; S.limit = 80; S.homeScroll = 0; render(); break;
    case 'menu': S.sheet = 'menu'; render(); break;
    case 'sheetclose': S.sheet = null; S.resetFrage = false; render(); break;
    case 'testneu': el.textContent = 'Wird erzeugt …'; await testErzeugen(); S.sheet = null; render(); break;
    case 'testweg': { const ids = S.notes.filter(x => x.test).map(x => x.id); await DB.del('notes', ids); setNotes(S.notes.filter(x => !x.test)); S.sheet = null; render(); break; }
    case 'reset': {
      if (!S.resetFrage) { S.resetFrage = true; render(); break; }
      S.resetFrage = false;
      await DB.req('blobs', st => st.clear(), 'readwrite');
      await DB.del('notes', S.notes.map(x => x.id));
      await DB.del('meta', ['startnotizen', 'rubriken']);
      S.rubriken = [...RUBRIKEN_START]; S.urls.clear();
      setNotes(await startnotizenLaden()); S.sheet = null; S.rub = null; S.q = ''; geh('#/'); render(); break;
    }
    case 'tagok': notizMerken(n); n.tags = (n.tags || []).concat(v); await speichern(n); render(); break;
    case 'tagall': notizMerken(n); n.tags = (n.tags || []).concat(vorschlaege(n)); await speichern(n); render(); break;
    case 'tagno': notizMerken(n); n.abgelehnt = (n.abgelehnt || []).concat(v); await speichern(n); render(); break;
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
    case 'nundo': notizRueckgaengig(); break;
    case 'gundo': loeschenRueckgaengig(); break;
    case 'erubneu': S.newRub = true; render(); break;
    case 'eimgrm': merken(); S.edit.bilder.splice(+el.dataset.i, 1); render(); break;
    case 'del':
      if (!S.delConfirm) { S.delConfirm = true; render(); break; }
      { const id = S.edit.id; const alt = S.byId.get(id);
        const blobIds = (alt.bilder || []).flatMap(b => [b.b, b.t, b.o && b.o.b]).concat((alt.audio || []).map(a => a.a)).filter(Boolean);
        const blobs = []; for (const bid of blobIds) { const r = await DB.get('blobs', bid); if (r) blobs.push(r); }
        S.geloescht = { note: alt, blobs };
        const weg = (alt.bilder || []).flatMap(b => [b.b, b.t, b.o && b.o.b]).concat((alt.audio || []).map(a => a.a)).filter(Boolean);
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
    case 'ocrall': textErkennen(S.edit.bilder); break;
    case 'ocrnimm': ocrUebernehmen(el.dataset.k); break;
    case 'ocrweg': ocrWeg(el.dataset.k); break;
    case 'ferot': S.foto.rot = (S.foto.rot + 90) % 360; S.foto.crop = { x: 0, y: 0, w: 1, h: 1 }; render(); break;
    case 'feauto': try { S.foto.crop = raenderFinden(S.foto.img, S.foto.rot); } catch (e) { S.foto.fehler = 'Die Ränder lassen sich bei diesem Bild nicht automatisch finden. Bitte die Ecken ziehen.'; } render(); break;
    case 'fereset': S.foto.rot = 0; S.foto.crop = { x: 0, y: 0, w: 1, h: 1 }; render(); break;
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
  if (ev.target.id === 'rubinp') {
    const t = ev.target.value.trim();
    if (t) { merken(); const name = t[0].toUpperCase() + t.slice(1); if (!S.rubriken.includes(name)) { S.rubriken.push(name); await rubrikenSpeichern(); } S.edit.rubrik = name; S.edit.manuell = true; }
    S.newRub = false; render();
  }
  if (ev.target.id === 'q') ev.target.blur();
});
document.addEventListener('focusout', ev => {
  if (ev.target.id === 'taginp' && !ev.target.value.trim()) setTimeout(() => { if (S.tagInput) { S.tagInput = false; render(); } }, 150);
});

start();
