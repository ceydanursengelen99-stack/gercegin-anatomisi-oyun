// ============================================================================
// GERÇEĞİN ANATOMİSİ · SES MOTORU
// cekirdek-veri.js'den sonra, cekirdek.js'den ÖNCE yüklenir.
//  - Ses ayarları ve kanallar (genel, konuşma, müzik, ortam, efekt, bildirim)
//  - Konuşma sırasında müzik/ortam sesini kısma (ducking)
//  - Seslendirme kayıt defteri: ses/kayit/*.json (her replik ayrı kayıt)
//  - Cihazdan yüklenen MP3'ler (IndexedDB) — sunucuya dosya koymadan test
//  - Ortak ses kütüphanesi: ses/kutuphane/kutuphane.json
//  - Sinematik konuşma oynatıcısı (çok konuşmacılı tek dosya + zamanlı altyazı)
// Tarayıcıda hiçbir API anahtarı yoktur ve oyun ses ÜRETMEZ; yalnızca önceden
// hazırlanmış dosyaları çalar. Dosya yoksa konuşma altyazıyla sürer.
// ============================================================================
(function () {
'use strict';
const GA = (window.GA = window.GA || {});
const A = (GA.audio = {});
const $ = (q, r = document) => r.querySelector(q);
const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
A.esc = esc;

// ---------------------------------------------------------------------------
// 1) AYARLAR
// ---------------------------------------------------------------------------
const KEY = 'ga-ses';
const DEF = { master: 1, voice: 0.9, music: 0.45, musicOn: true, ambient: 0.5, sfx: 0.6, notify: 0.7, subtitles: true, speed: 'normal', auto: false, autoDelay: 1.6, source: 'dosya' };
const read = (k) => { try { return JSON.parse(gaStorage.getItem(k) || 'null'); } catch (e) { return null; } };
const saved = read(KEY), old = read('ga-dlg') || {};
const set = (A.set = Object.assign({}, DEF));
if (saved) Object.assign(set, saved);
else ['speed', 'auto', 'autoDelay', 'voice', 'sfx', 'source'].forEach((k) => { if (old[k] !== undefined) set[k] = old[k]; });
// Eski “geçici tarayıcı sesi” (robotik sentez) kaldırıldı.
if (!['dosya', 'kapali'].includes(set.source)) set.source = 'dosya';
A.CHANNELS = [['master', 'Genel ses'], ['voice', 'Karakter konuşmaları'], ['music', 'Arka plan müziği'], ['ambient', 'Ortam sesleri'], ['sfx', 'Oyun efektleri'], ['notify', 'Bildirim sesleri']];
A.vol = (ch) => (ch === 'music' && set.musicOn === false ? 0 : Math.max(0, Math.min(1, set.master * (ch === 'master' ? 1 : set[ch] ?? 1))));
// Müzik aç/kapat: ses düzeyi (kaydırıcı) korunur; kapalıyken müzik hiç çalmaz.
A.musicOn = () => set.musicOn !== false;
A.setMusic = (on) => { set.musicOn = !!on; if (typeof GA !== 'undefined' && GA.saveDset) GA.saveDset(); else A.save(); if (!on && bg.music) bg.music.pause(); };
A.save = () => { try { gaStorage.setItem(KEY, JSON.stringify(set)); } catch (e) { /* */ } A.applyVolumes(); };
A.adopt = (o) => { if (!o || saved) return; Object.keys(DEF).forEach((k) => { if (o[k] !== undefined) set[k] = o[k]; }); if (!['dosya', 'kapali'].includes(set.source)) set.source = 'dosya'; A.save(); };

// ---------------------------------------------------------------------------
// 2) SES KANALLARI ve KISMA
// ---------------------------------------------------------------------------
A.voiceEl = new Audio();
A.voiceEl.preload = 'auto';
const bg = { music: new Audio(), ambient: new Audio() };
Object.values(bg).forEach((el) => { el.loop = true; el.preload = 'none'; });
A.bg = bg;
let duckF = 1, duckTarget = 1, duckT = null;
A.applyVolumes = () => {
  A.voiceEl.volume = A.vol('voice');
  bg.music.volume = A.vol('music') * duckF;
  bg.ambient.volume = A.vol('ambient') * duckF;
  if (A.cineEl) A.cineEl.volume = A.vol('voice');
};
// Karakter konuşurken müzik ve ortam sesi %30'a iner, bitince yumuşakça geri gelir.
A.duck = (on) => {
  duckTarget = on ? 0.3 : 1;
  clearInterval(duckT);
  duckT = setInterval(() => {
    duckF += (duckTarget - duckF) * 0.25;
    if (Math.abs(duckTarget - duckF) < 0.01) { duckF = duckTarget; clearInterval(duckT); }
    A.applyVolumes();
  }, 40);
};
A.ducked = () => duckTarget < 1;
const speaking = () => (!A.voiceEl.paused && !A.voiceEl.ended) || (A.cineEl && !A.cineEl.paused && !A.cineEl.ended);
['play', 'pause', 'ended', 'emptied'].forEach((ev) => A.voiceEl.addEventListener(ev, () => A.duck(speaking())));

// ---------------------------------------------------------------------------
// 3) CİHAZDAN YÜKLENEN DOSYALAR (IndexedDB) — dosya adına göre eşleşir
// ---------------------------------------------------------------------------
A.uploads = new Map(); // dosya adı → blob URL
let dbP = null;
const db = () => dbP || (dbP = new Promise((res, rej) => {
  if (!('indexedDB' in window)) { rej(new Error('IndexedDB yok')); return; }
  const r = indexedDB.open('ga-ses', 1);
  r.onupgradeneeded = () => r.result.createObjectStore('dosyalar');
  r.onsuccess = () => res(r.result);
  r.onerror = () => rej(r.error);
}));
const tx = (mode, fn) => db().then((d) => new Promise((res, rej) => { const t = d.transaction('dosyalar', mode); const st = t.objectStore('dosyalar'); const out = fn(st); t.oncomplete = () => res(out && out.result !== undefined ? out.result : out); t.onerror = () => rej(t.error); }));
A.uploadsReady = tx('readonly', (st) => {
  const keys = st.getAllKeys(), vals = st.getAll();
  return { get result() { return [keys.result, vals.result]; } };
}).then(([keys, vals]) => { (keys || []).forEach((k, i) => A.uploads.set(k, URL.createObjectURL(vals[i]))); }).catch(() => { /* özel tarama modu vb. */ });
A.upload = async (files) => {
  const out = [];
  for (const f of files) {
    const name = f.name.trim().toLowerCase();
    if (!/\.(mp3|wav|ogg|m4a|json)$/.test(name)) { out.push([f.name, 'desteklenmeyen tür']); continue; }
    try { await tx('readwrite', (st) => st.put(f, name)); } catch (e) { /* yalnız bu oturum */ }
    if (A.uploads.has(name)) URL.revokeObjectURL(A.uploads.get(name));
    A.uploads.set(name, URL.createObjectURL(f));
    out.push([f.name, 'ok']);
  }
  return out;
};
A.removeUpload = async (name) => { try { await tx('readwrite', (st) => st.delete(name)); } catch (e) { /* */ } if (A.uploads.has(name)) URL.revokeObjectURL(A.uploads.get(name)); A.uploads.delete(name); };
const baseName = (p) => String(p || '').split('/').pop().toLowerCase();
A.fileSrc = (path) => A.uploads.get(baseName(path)) || null;

// ---------------------------------------------------------------------------
// 4) SESLENDİRME KAYIT DEFTERİ
// ---------------------------------------------------------------------------
// Her replik: ses/kayit/<grup>.json içinde bir kayıt. Kodda geçen her konuşma,
// bağlam + konuşan + metin özetinden oluşan bir anahtarla (k) bu kayda bağlanır.
const reg = (A.reg = { byKey: new Map(), byId: new Map(), groups: {}, index: null, loading: {} });
const STUDIO_KEY = 'ga-ses-studyo';
A.studio = Object.assign({ durum: {}, cine: {}, voiceIds: {} }, read(STUDIO_KEY) || {});
A.saveStudio = () => { try { gaStorage.setItem(STUDIO_KEY, JSON.stringify(A.studio)); } catch (e) { /* */ } };
A.STATUSES = ['Taslak', 'Senaryo onaylandı', 'Seslendirme bekliyor', 'Seslendirildi', 'Oyuna eklendi', 'Test edildi', 'Revizyon gerekli'];
A.status = (e) => A.studio.durum[e.id] || e.durum || 'Taslak';
const addEntries = (list) => (list || []).forEach((e) => { reg.byKey.set(e.k, e); reg.byId.set(e.id, e); });
A.loadGroup = (name) => {
  if (!name) return Promise.resolve();
  if (reg.groups[name]) return Promise.resolve();
  return reg.loading[name] || (reg.loading[name] = fetch(`ses/kayit/${name}.json`, { cache: 'no-cache' })
    .then((r) => (r.ok ? r.json() : null)).then((j) => { reg.groups[name] = true; if (j) addEntries(j.kayitlar); })
    .catch(() => { reg.groups[name] = true; }));
};
A.ready = fetch('ses/kayit/index.json', { cache: 'no-cache' }).then((r) => (r.ok ? r.json() : null)).then((j) => { reg.index = j; return A.loadGroup('ortak'); }).catch(() => { /* kayıt defteri yok: altyazı */ });
A.groupFor = (ctx) => {
  const on = reg.index?.onek || {};
  const p = Object.keys(on).sort((a, b) => b.length - a.length).find((x) => ctx === x || String(ctx || '').startsWith(x + '.'));
  return p ? on[p] : 'ortak';
};
A.loaded = (ctx) => !!reg.groups[A.groupFor(ctx)];
A.ensure = (ctx) => A.ready.then(() => A.loadGroup(A.groupFor(ctx)));
A.preloadGroupsFor = (prefixes) => A.ready.then(() => Promise.all(prefixes.map((p) => A.loadGroup(A.groupFor(p)))));
A.entry = (key) => reg.byKey.get(key) || null;
A.temp = new Map(); // geliştirici testleri için geçici kayıtlar
A.addTemp = (key, src, extra = {}) => { A.temp.set(key, Object.assign({ id: 'test', k: key, src, durum: 'Test edildi' }, extra)); };
// Bir kaydın çalınacak kaynağı: önce cihaza yüklenen dosya, sonra oyun klasöründeki dosya.
A.srcFor = (e) => {
  if (!e) return null;
  if (e.src) return e.src;
  const up = A.fileSrc(e.dosya);
  if (up) return up;
  return e.var ? e.dosya : null;
};
A.playable = (e) => !!e && A.status(e) !== 'Revizyon gerekli' && !!A.srcFor(e);
// ElevenLabs “with timestamps” hizalama dosyası: <dosya>.json (isteğe bağlı)
const timingCache = {};
A.timing = (e) => {
  if (!e) return Promise.resolve(null);
  const jsonPath = String(e.dosya || '').replace(/\.mp3$/i, '.json');
  const src = A.fileSrc(jsonPath) || (e.zamanlama ? e.zamanlama : null);
  if (!src) return Promise.resolve(null);
  return timingCache[src] || (timingCache[src] = fetch(src).then((r) => (r.ok ? r.json() : null)).then((j) => {
    const al = j && (j.normalized_alignment || j.alignment || j);
    if (!al || !Array.isArray(al.characters) || !Array.isArray(al.character_start_times_seconds)) return null;
    return { chars: al.characters, starts: al.character_start_times_seconds };
  }).catch(() => null));
};
// Eksik dosya günlüğü (geliştirici ekranında görünür)
A.missing = new Map();
A.noteMissing = (L, ctx, why) => {
  const k = L.key || L.k;
  if (!k || A.missing.has(k)) return;
  const e = A.entry(k);
  A.missing.set(k, { k, id: e?.id || '(kayıt defterinde yok)', dosya: e?.dosya || '', konusan: L.speakerKey || e?.konusan || '', metin: L.text || e?.metin || '', ctx: ctx || '', neden: why || (e ? 'dosya yok' : 'kayıt yok'), zaman: new Date().toLocaleTimeString('tr-TR') });
};
// Sıradaki repliği önceden yükle (bütün sezonu değil, yalnızca bir sonrakini)
const pre = new Audio();
pre.preload = 'auto';
A.preload = (e) => { const src = A.playable(e) ? A.srcFor(e) : null; if (src && pre.src !== new URL(src, location.href).href) pre.src = src; };

// ---------------------------------------------------------------------------
// 5) ORTAK SES KÜTÜPHANESİ (efekt, ortam, müzik)
// ---------------------------------------------------------------------------
A.lib = {};
A.libReady = fetch('ses/kutuphane/kutuphane.json', { cache: 'no-cache' }).then((r) => (r.ok ? r.json() : null)).then((j) => { if (j?.sesler) A.lib = j.sesler; }).catch(() => { /* */ });
// Dosyası olmayan arayüz efektleri için v26'nın kısa bip sesi (konuşma değildir)
const BEEP = { tik: 520, bulundu: 820, yanlis: 240, yeni_delil: 640, bulmaca_tamam: 760, gorev_tamam: 700, seviye_atlama: 880, tablet_bildirim: 600, bildirim: 560 };
A.libSrc = (key) => { const e = A.lib[key]; if (!e) return null; return A.fileSrc(e.dosya) || (e.var ? e.dosya : null); };
A.sfx = (key) => {
  const e = A.lib[key], ch = e?.kanal || 'sfx', src = A.libSrc(key);
  if (src) { const a = new Audio(src); a.volume = A.vol(ch); a.play().catch(() => {}); return 'dosya'; }
  if (BEEP[key] && window.tone) { window.tone(BEEP[key], ch); return 'bip'; }
  return 'yok';
};
A.playBg = (ch, key) => {
  const el = bg[ch]; if (!el) return false;
  const src = key ? A.libSrc(key) : null;
  if (!src) { el.pause(); el.removeAttribute('src'); el.dataset.key = ''; return false; }
  if (el.dataset.key !== key) { el.src = src; el.dataset.key = key; }
  A.applyVolumes(); el.play().catch(() => {}); return true;
};

// ---------------------------------------------------------------------------
// 6) KONUŞMA SIRASI: bir konuşma bitmeden diğeri başlamaz
// ---------------------------------------------------------------------------
A.q = [];
A.busy = () => !!(GA.dlg?.active() || GA.cine?.active());
A.enqueue = (fn) => { if (A.q.length < 4) A.q.push(fn); };
A.idle = () => setTimeout(() => { if (!A.busy() && A.q.length) A.q.shift()(); }, 30);
A.clearQueue = () => { A.q.length = 0; };

// ---------------------------------------------------------------------------
// 7) YÜZ KATMANLARI (göz kırpma / ağız) — yalnızca görseller varsa çalışır
// ---------------------------------------------------------------------------
// Kare setleri: assets/B_ortak/ekip/<ad>/katman/<ad>_goz_kirpma_seti.png ve
// <ad>_konusma_agiz_seti.png (3 kare yan yana, <ad>_tam_notr ile aynı tuval).
// Dosyalar yoksa hiçbir şey eklenmez; ağız hareketi yapılmış gibi gösterilmez.
const imgOk = {};
// Yalnızca cekirdek-veri.js > ART_FILES içinde listelenen dosyalar denenir (olmayan dosya için 404 hatası oluşmaz).
A.artFiles = new Set((window.GA_DATA && window.GA_DATA.ART_FILES) || []);
A.imageExists = (src) => (!A.artFiles.has(src) ? Promise.resolve(false) : imgOk[src] || (imgOk[src] = new Promise((res) => { const i = new Image(); i.onload = () => res(true); i.onerror = () => res(false); i.src = src; })));
let actx = null, analyser = null, buf = null;
A.level = () => {
  if (!analyser) return A.voiceEl.paused ? 0 : 0.5;
  analyser.getByteTimeDomainData(buf);
  let sum = 0; for (let i = 0; i < buf.length; i++) { const v = (buf[i] - 128) / 128; sum += v * v; }
  return Math.min(1, Math.sqrt(sum / buf.length) * 4);
};
const enableAnalyser = () => {
  if (analyser) return;
  try {
    actx = new (window.AudioContext || window.webkitAudioContext)();
    const srcNode = actx.createMediaElementSource(A.voiceEl);
    analyser = actx.createAnalyser(); analyser.fftSize = 512; buf = new Uint8Array(analyser.fftSize);
    srcNode.connect(analyser); analyser.connect(actx.destination);
  } catch (e) { analyser = null; }
};
A.face = async (wrap, key, isFullCanvas) => {
  if (!wrap || !key || !isFullCanvas) return;
  const base = `assets/B_ortak/ekip/${key}/katman/${key}_`;
  const [eyes, mouth] = await Promise.all([A.imageExists(base + 'goz_kirpma_seti.png'), A.imageExists(base + 'konusma_agiz_seti.png')]);
  if (!wrap.isConnected) return;
  if (eyes) {
    const d = document.createElement('div'); d.className = 'ga-face ga-face-eyes'; d.style.backgroundImage = `url('${base}goz_kirpma_seti.png')`; wrap.append(d);
    const blink = () => { if (!d.isConnected) return; d.dataset.f = '2'; setTimeout(() => { d.dataset.f = '1'; setTimeout(() => { d.dataset.f = '0'; }, 60); }, 90); setTimeout(blink, 2500 + Math.random() * 3500); };
    setTimeout(blink, 1200);
  }
  if (mouth) {
    enableAnalyser();
    const m = document.createElement('div'); m.className = 'ga-face ga-face-mouth'; m.style.backgroundImage = `url('${base}konusma_agiz_seti.png')`; wrap.append(m);
    const loop = () => { if (!m.isConnected) return; const l = A.voiceEl.paused ? 0 : A.level(); m.dataset.f = l > 0.45 ? '2' : l > 0.12 ? '1' : '0'; requestAnimationFrame(loop); };
    loop();
  }
};

// ---------------------------------------------------------------------------
// 8) SİNEMATİK KONUŞMA OYNATICISI
// ---------------------------------------------------------------------------
// Tanım: ses/sinematik/<kimlik>.json
//  { kimlik, baslik, ses: "ses/tr/sinematik/<kimlik>.mp3", var: false,
//    katilimcilar: ["demir", ...], ipuclari: [{ bas, bit, konusan, metin, ifade }] }
// Ses dosyası varsa altyazı ve konuşmacı ses zamanına göre değişir; yoksa aynı
// sahne tahmini sürelerle yalnız altyazı olarak oynar.
const cineCache = {};
A.loadCine = (id) => cineCache[id] || (cineCache[id] = fetch(`ses/sinematik/${id}.json`, { cache: 'no-cache' }).then((r) => (r.ok ? r.json() : null)).catch(() => null));
A.cineCues = (def) => (A.studio.cine[def.kimlik]?.length ? A.studio.cine[def.kimlik] : def.ipuclari || []);
A.cineSrc = (def) => A.fileSrc(def.ses) || (def.var ? def.ses : null);
const cine = (GA.cine = {});
let C = null;
A.cineEl = new Audio();
A.cineEl.preload = 'auto';
['play', 'pause', 'ended', 'emptied'].forEach((ev) => A.cineEl.addEventListener(ev, () => A.duck(speaking())));
cine.active = () => !!C;
cine.state = () => (C ? { id: C.def.kimlik, cue: C.cue, t: C.t, paused: C.paused, audio: C.audio, n: C.cues.length } : null);
const fmtT = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
cine.play = async (idOrDef, opts = {}) => {
  const def = typeof idOrDef === 'string' ? await A.loadCine(idOrDef) : idOrDef;
  if (!def) return false;
  if (C && C.def.kimlik === def.kimlik) return true;
  if (A.busy()) { A.enqueue(() => cine.play(def, opts)); return true; }
  const cues = A.cineCues(def).map((c) => Object.assign({}, c)).sort((a, b) => a.bas - b.bas);
  if (!cues.length) return false;
  const src = opts.src || A.cineSrc(def);
  C = { def, cues, cue: -1, t: 0, paused: false, audio: !!src, opts, page: window.page, t0: performance.now(), clock: 0, last: performance.now(), shown: '' };
  build();
  const el = A.cineEl;
  if (src) {
    el.src = src; el.volume = A.vol('voice'); el.currentTime = 0;
    el.onended = () => cine.stop(true);
    el.onerror = () => { if (!C) return; C.audio = false; C.last = performance.now(); setState('Ses dosyası açılamadı · altyazı'); };
    el.play().catch(() => { if (C) { C.audio = false; C.last = performance.now(); setState('Ses için dokun · altyazı'); } });
  }
  setState(src ? (def.test ? 'Test kaydı · ElevenLabs çoklu konuşma' : 'Seslendirme') : 'Ses dosyası yok · altyazı ve tahmini süre');
  if (!src) A.noteMissing({ k: 'sinematik:' + def.kimlik, text: def.baslik, speakerKey: 'sinematik' }, 'sinematik', 'sinematik ses dosyası yok');
  requestAnimationFrame(loop);
  return true;
};
function setState(t) { const s = $('#ga-cine [data-cstate]'); if (s) s.textContent = t; }
function speakerOf(key) { return GA.speakerInfo ? GA.speakerInfo(key) : { key, name: key, role: '', art: '' }; }
function build() {
  $('#ga-cine')?.remove();
  const keys = C.def.katilimcilar?.length ? C.def.katilimcilar : [...new Set(C.cues.map((c) => c.konusan))];
  const el = document.createElement('div');
  el.id = 'ga-cine';
  el.innerHTML = `<div class="ga-cine-bar top"></div>
    <div class="ga-cine-cast">${keys.map((k) => { const sp = speakerOf(k); return `<figure data-ck="${esc(k)}">${sp.art ? `<img src="${sp.art}" alt="">` : '<div class="ga-cine-noart"></div>'}<figcaption>${esc(sp.name)}</figcaption></figure>`; }).join('')}</div>
    <div class="ga-cine-sub" aria-live="polite"><div class="ga-talk-head"><div><div class="tag" data-crole></div><b data-cname></b></div><small class="ga-voice-state" data-cstate></small></div>
      <p class="ga-talk-text" data-ctext></p>
      <div class="ga-cine-prog"><span data-cprog></span></div>
      <div class="ga-talk-ctl"><button data-cpause>Duraklat</button><button data-creplay>Baştan</button><button data-cskip class="e1-primary">Atla</button><button data-csub aria-pressed="${A.set.subtitles}">Altyazı</button><small data-ctime>0:00</small></div></div>
    <div class="ga-cine-bar bottom"></div>`;
  el.querySelector('[data-cpause]').onclick = () => cine.pause();
  el.querySelector('[data-creplay]').onclick = () => cine.replay();
  el.querySelector('[data-cskip]').onclick = () => cine.stop(true);
  el.querySelector('[data-csub]').onclick = (ev) => { A.set.subtitles = !A.set.subtitles; A.save(); ev.currentTarget.setAttribute('aria-pressed', A.set.subtitles); el.classList.toggle('ga-nosubs', !A.set.subtitles); };
  el.classList.toggle('ga-nosubs', !A.set.subtitles);
  document.body.append(el);
}
function duration() { return C.audio && A.cineEl.duration > 0 ? A.cineEl.duration : C.cues[C.cues.length - 1].bit; }
function loop() {
  if (!C) return;
  const now = performance.now();
  if (C.audio) C.t = A.cineEl.currentTime;
  else { if (!C.paused) C.t += (now - C.last) / 1000; C.last = now; }
  const t = C.t, el = $('#ga-cine');
  if (!el) { C = null; return; }
  const i = C.cues.findIndex((c) => t >= c.bas && t < c.bit);
  const idx = i >= 0 ? i : C.cues.findLastIndex((c) => t >= c.bas);
  if (idx !== C.cue && idx >= 0) {
    C.cue = idx; C.shown = '';
    const c = C.cues[idx], sp = speakerOf(c.konusan);
    el.querySelector('[data-cname]').textContent = sp.name;
    el.querySelector('[data-crole]').textContent = sp.role || '';
    el.querySelectorAll('[data-ck]').forEach((f) => f.classList.toggle('on', f.dataset.ck === c.konusan));
    GA.logLine?.(sp.name, c.metin);
  }
  if (C.cue >= 0) {
    const c = C.cues[C.cue], txt = c.metin || '';
    // Harf harf: replik süresinin %90'ında metin tamamlanır
    const f = Math.max(0, Math.min(1, (t - c.bas) / Math.max(0.3, (c.bit - c.bas) * 0.9)));
    const n = Math.floor(txt.length * f);
    const show = txt.slice(0, n);
    if (show !== C.shown) { el.querySelector('[data-ctext]').textContent = show; C.shown = show; }
    const speakingNow = t < c.bit && !C.paused;
    el.querySelectorAll('[data-ck]').forEach((fig) => fig.classList.toggle('speaking', speakingNow && fig.dataset.ck === c.konusan));
  }
  const d = duration();
  el.querySelector('[data-cprog]').style.width = `${Math.min(100, (t / d) * 100)}%`;
  el.querySelector('[data-ctime]').textContent = `${fmtT(t)} / ${fmtT(d)}`;
  if (!C.audio && t >= d) { cine.stop(true); return; }
  requestAnimationFrame(loop);
}
cine.pause = () => {
  if (!C) return;
  C.paused = !C.paused;
  if (C.audio) { if (C.paused) A.cineEl.pause(); else A.cineEl.play().catch(() => {}); }
  C.last = performance.now();
  const b = $('#ga-cine [data-cpause]'); if (b) b.textContent = C.paused ? 'Devam et' : 'Duraklat';
};
cine.replay = () => { if (!C) return; C.t = 0; C.cue = -1; C.last = performance.now(); if (C.audio) { A.cineEl.currentTime = 0; A.cineEl.play().catch(() => {}); } if (C.paused) cine.pause(); };
cine.seek = (t) => { if (!C) return; C.t = t; C.cue = -1; if (C.audio) A.cineEl.currentTime = t; };
cine.stop = (finished) => {
  if (!C) return;
  const done = C.opts.done;
  A.cineEl.onended = A.cineEl.onerror = null;
  try { A.cineEl.pause(); } catch (e) { /* */ }
  $('#ga-cine')?.remove();
  C = null;
  A.duck(speaking());
  if (finished && done) done();
  A.idle();
};

// Ekran değişince: süren konuşma ve sinematik durur
A.screenChange = (p) => {
  if (C && C.page !== p && performance.now() - C.t0 > 400) { A.clearQueue(); cine.stop(false); }
};
window.addEventListener('pagehide', () => { if (C) cine.stop(false); });

// ---------------------------------------------------------------------------
// 9) İLERİDE: SUNUCU ÜZERİNDEN ELEVENLABS (şu an KAPALI)
// ---------------------------------------------------------------------------
// API anahtarı asla istemciye konmaz. İleride bir sunucu (ör. Cloud Function)
// yazarsa, dosyayı yalnız bir kez üretip depolar ve oyuna normal bir MP3 adresi
// verir. Oyun tarafında yalnızca A.remoteBase doldurulur; oyuncu başına üretim
// yapılmaz.
A.remoteBase = null; // ör. 'https://cdn.ornek.com/ses/' — şimdilik kullanılmıyor
})();
