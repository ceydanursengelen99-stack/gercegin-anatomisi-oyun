// =============================================================================
// SES SENTEZİ — dosya gerektirmeyen ortam ve efekt sesleri (Web Audio ile tarayıcıda üretilir)
// -----------------------------------------------------------------------------
// Bunlar kayıtlı ses değildir ve konuşma DEĞİLDİR: yağmur/damla/oda uğultusu ile kısa arayüz efektleri.
// Ücretsizdir, ağdan bir şey indirmez, kredi harcamaz. ses/kutuphane/kutuphane.json içinde aynı anahtar için
// gerçek bir dosya tanımlanırsa her zaman o dosya çalar; sentez yalnız boşluğu doldurur.
// Ayarlar: “Ortam sesleri” ve “Oyun efektleri” kanalları ile genel ses kapatma (ga-sound = '0') uyulur.
// Tarayıcı kuralı gereği ses ancak oyuncunun ilk dokunuşundan sonra başlar.
// =============================================================================
(function () {
const A = window.GA && GA.audio; if (!A) return;
const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
const S = (A.synth = { on: true, amb: null, played: [] });
let ctx = null, master = null, noiseBuf = null;
const muted = () => { try { return gaStorage.getItem('ga-sound') === '0'; } catch (e) { return false; } };
const vol = (ch) => (muted() ? 0 : (A.vol ? A.vol(ch) : 0.5));
function init() {
  if (ctx) return ctx;
  try { ctx = new AC(); } catch (e) { return null; }
  master = ctx.createGain(); master.gain.value = 1; master.connect(ctx.destination);
  const n = ctx.sampleRate * 2; noiseBuf = ctx.createBuffer(1, n, ctx.sampleRate);
  const d = noiseBuf.getChannelData(0); let b = 0;
  for (let i = 0; i < n; i++) { const w = Math.random() * 2 - 1; b = 0.985 * b + 0.015 * w; d[i] = w * 0.6 + b * 3; } // beyaz + biraz kahverengi
  return ctx;
}
// İlk dokunuşta bağlamı aç (tarayıcı otomatik oynatmayı engeller)
const unlock = () => { if (init() && ctx.state === 'suspended') ctx.resume().catch(() => {}); };
['pointerdown', 'keydown', 'touchstart'].forEach((ev) => window.addEventListener(ev, unlock, { capture: true, passive: true }));
const live = () => ctx && ctx.state === 'running';

// --- yapı taşları -------------------------------------------------------------
function env(g, t, a, peak, dec) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + dec); }
function note(f, t, { type = 'sine', a = 0.005, dec = 0.35, peak = 0.12, ch = 'sfx', to = null, glide = 0.1 } = {}) {
  const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f, t);
  if (to) o.frequency.exponentialRampToValueAtTime(to, t + glide);
  env(g, t, a, Math.max(0.0002, peak * vol(ch)), dec); o.connect(g); g.connect(master); o.start(t); o.stop(t + a + dec + 0.05);
}
function burst(t, { f = 1500, q = 1.2, type = 'bandpass', a = 0.01, dec = 0.12, peak = 0.2, ch = 'sfx' } = {}) {
  const s = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = noiseBuf; s.loop = true; fl.type = type; fl.frequency.value = f; fl.Q.value = q;
  env(g, t, a, Math.max(0.0002, peak * vol(ch)), dec); s.connect(fl); fl.connect(g); g.connect(master);
  s.start(t, Math.random()); s.stop(t + a + dec + 0.05);
}
// Yumuşak yankı hissi: aynı notayı kısık ve gecikmeli tekrar
const bell = (f, t, peak = 0.09) => { note(f, t, { type: 'triangle', peak, dec: 0.6 }); note(f * 2, t, { peak: peak * 0.25, dec: 0.35 }); note(f, t + 0.12, { type: 'triangle', peak: peak * 0.25, dec: 0.5 }); };

// --- efektler (anahtarlar kutuphane.json / ses-motoru ile aynı) ----------------
const FX = {
  yeni_delil: (t) => { bell(659, t); bell(988, t + 0.09); burst(t, { f: 900, dec: 0.08, peak: 0.08 }); },
  bulundu: (t) => { bell(784, t, 0.07); },
  gozlem: (t) => { bell(587, t, 0.07); bell(880, t + 0.1, 0.06); },
  celiski: (t) => { note(110, t, { to: 46, glide: 0.25, dec: 0.4, peak: 0.35 }); burst(t, { f: 180, type: 'lowpass', dec: 0.18, peak: 0.25 }); note(466, t + 0.05, { type: 'triangle', dec: 0.5, peak: 0.06 }); note(494, t + 0.05, { type: 'triangle', dec: 0.5, peak: 0.06 }); },
  kagit: (t) => { for (let i = 0; i < 3; i++) burst(t + i * 0.045 + Math.random() * 0.02, { f: 2200 + Math.random() * 1500, q: 0.8, dec: 0.06, peak: 0.3 }); },
  tik: (t) => { burst(t, { f: 3500, q: 3, dec: 0.025, peak: 0.12 }); },
  yanlis: (t) => { note(220, t, { type: 'triangle', dec: 0.18, peak: 0.08 }); note(185, t + 0.12, { type: 'triangle', dec: 0.25, peak: 0.08 }); },
  bulmaca_tamam: (t) => { [523, 659, 784, 1047].forEach((f, i) => bell(f, t + i * 0.09, 0.07)); },
  gorev_tamam: (t) => { [587, 740, 880].forEach((f, i) => bell(f, t + i * 0.1, 0.07)); },
  seviye_atlama: (t) => { [523, 659, 784, 988, 1319].forEach((f, i) => bell(f, t + i * 0.08, 0.06)); },
  bildirim: (t) => { note(880, t, { type: 'sine', dec: 0.15, peak: 0.06, ch: 'notify' }); note(1175, t + 0.07, { dec: 0.2, peak: 0.05, ch: 'notify' }); },
  tablet_bildirim: (t) => { note(988, t, { dec: 0.12, peak: 0.06, ch: 'notify' }); note(1319, t + 0.08, { dec: 0.18, peak: 0.05, ch: 'notify' }); },
  telefon: (t) => { for (let r = 0; r < 2; r++) for (let k = 0; k < 8; k++) { const u = t + r * 0.9 + k * 0.05; note(440, u, { dec: 0.04, peak: 0.05, ch: 'notify' }); note(480, u, { dec: 0.04, peak: 0.05, ch: 'notify' }); } },
};
S.has = (k) => !!FX[k];
S.play = (k) => {
  if (!FX[k]) return false;
  unlock(); if (!live() || muted()) return false;
  try { FX[k](ctx.currentTime + 0.01); S.played.push(k); if (S.played.length > 30) S.played.shift(); return true; } catch (e) { return false; }
};
// ses-motoru’ndaki efekt yolu: dosya varsa dosya, yoksa sentez, o da yoksa eski bip
const orig = A.sfx;
A.sfx = (key) => {
  if (A.libSrc && A.libSrc(key)) return orig(key);
  if (FX[key]) { if (vol(FX_CH[key] || 'sfx') > 0) S.play(key); return 'sentez'; }
  return orig(key);
};
const FX_CH = { bildirim: 'notify', tablet_bildirim: 'notify', telefon: 'notify' };

// --- ortam döngüleri ------------------------------------------------------------
// yagmur: dış sokak; damla: avlu (yağmur dinmiş, oluktan damla); oda: depo içi uğultu; yagmurIc: içeriden boğuk yağmur
const AMB = {
  yagmur: { hp: 500, lp: 5200, g: 0.05, drop: [90, 260], dropG: 0.035 },
  damla: { hp: 900, lp: 2600, g: 0.012, drop: [350, 1100], dropG: 0.06 },
  oda: { hp: 40, lp: 220, g: 0.06, drop: null },
  yagmurIc: { hp: 120, lp: 700, g: 0.04, drop: null },
};
let cur = null; // { name, src, out, timer }
function stopAmb(fade = 0.8) {
  if (!cur) return; const c = cur; cur = null; S.amb = null; clearTimeout(c.timer);
  try { const t = ctx.currentTime; c.out.gain.cancelScheduledValues(t); c.out.gain.setValueAtTime(c.out.gain.value, t); c.out.gain.linearRampToValueAtTime(0, t + fade); setTimeout(() => { try { c.src.stop(); } catch (e) { /* */ } }, fade * 1000 + 100); } catch (e) { /* */ }
}
function startAmb(name) {
  const p = AMB[name]; if (!p || !live()) return;
  const src = ctx.createBufferSource(), hp = ctx.createBiquadFilter(), lp = ctx.createBiquadFilter(), out = ctx.createGain();
  src.buffer = noiseBuf; src.loop = true; hp.type = 'highpass'; hp.frequency.value = p.hp; lp.type = 'lowpass'; lp.frequency.value = p.lp;
  out.gain.value = 0; src.connect(hp); hp.connect(lp); lp.connect(out); out.connect(master); src.start();
  out.gain.linearRampToValueAtTime(p.g * vol('ambient'), ctx.currentTime + 1.2);
  cur = { name, src, out, timer: 0, p }; S.amb = name;
  const drip = () => {
    if (!cur || cur.name !== name) return;
    if (p.drop && !document.hidden && vol('ambient') > 0) {
      const t = ctx.currentTime + 0.01, f = 1400 + Math.random() * 2600;
      note(f, t, { to: f * 0.55, glide: 0.06, dec: 0.07, peak: p.dropG * (0.4 + Math.random() * 0.6), ch: 'ambient' });
    }
    cur.timer = setTimeout(drip, p.drop ? p.drop[0] + Math.random() * (p.drop[1] - p.drop[0]) : 2000);
  };
  drip();
}
// Hangi ortam: sayfaya ve Beyoğlu’ndaki bölgeye göre (her saniye bakılır; ucuzdur)
const AREA_AMB = { sokak: 'yagmur', avlu: 'damla', depo: 'oda' };
S.want = () => {
  if (muted() || !S.on || document.hidden) return null;
  const sv = typeof s !== 'undefined' ? s : null, e = sv && sv.b1; if (!e || !e.started || sv.activeCase !== 'b1') return null;
  const pg = typeof page !== 'undefined' ? page : '';
  if (pg === 'b1scene') return AREA_AMB[e.area] || null;
  if (pg === 'suspects' || pg === 'evidence' || pg === 'b1lab' || pg === 'b1zihin') return e.area === 'sokak' ? 'yagmurIc' : null;
  return null;
};
S._t = { ctx: () => ctx, master: () => master }; // yalnız testler için (seviye ölçümü)
// Kayıtlı ortam dosyası varsa (ses/kutuphane) sentez yerine o çalar; yoksa sentez boşluğu doldurur.
const AMB_FILE = { yagmur: 'ortam_sokak', damla: 'ortam_avlu', oda: 'ortam_depo' };
// Zen müzik: dava sürerken (Beyoğlu dosyası açıkken) her sayfada hafifçe çalar; konuşmada kısılır (ses-motoru duck).
S.musicWant = () => {
  if (muted() || document.hidden || vol('music') <= 0) return null;
  const sv = typeof s !== 'undefined' ? s : null, e = sv && sv.b1;
  return e && e.started && sv.activeCase === 'b1' ? 'muzik_merkez' : null;
};
const bgSet = (ch, key) => { const el = A.bg?.[ch]; if (!el) return; const k = key && A.libSrc?.(key) ? key : null; if ((el.dataset.key || null) === k && (!k || !el.paused)) return; A.playBg(ch, k); };
setInterval(() => {
  bgSet('music', S.musicWant());
  const w0 = S.want(), fk = w0 && AMB_FILE[w0] && A.libSrc?.(AMB_FILE[w0]) ? AMB_FILE[w0] : null;
  bgSet('ambient', fk);
  if (!live()) return;
  const w = fk ? null : w0;
  if ((cur && cur.name) !== w) { stopAmb(); if (w) startAmb(w); }
  else if (cur) { const t = ctx.currentTime; cur.out.gain.setTargetAtTime(cur.p.g * vol('ambient'), t, 0.3); } // ses ayarı değişirse izle
}, 1000);
document.addEventListener('visibilitychange', () => { if (document.hidden) stopAmb(0.2); });
})();
