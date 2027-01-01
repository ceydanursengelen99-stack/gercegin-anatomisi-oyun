// ============================================================================
// GERÇEĞİN ANATOMİSİ · ÇEKİRDEK SİSTEMLER
// v26 prototipinin üzerine yüklenir (bölüm modüllerinden ÖNCE).
//  1) Kayıt sürümü 28: uzmanlık, kariyer, ekip ilişkileri, sezon, Kara Arşiv
//  2) Uzmanlık ve yetenek etkileri (GA.fx) — bölüm modülleri buradan okur
//  3) Diyalog motoru: harf harf yazı, ses dosyası eşlemesi, atla/hızlandır/
//     tekrar/otomatik/geçmiş, çakışmasız tek ses kanalı
//  4) Dedektif Kariyerim (Akademi + Kariyer birleşimi, 10 alt bölüm)
//  5) Ekip: kişilik kartları, ilişki puanı, açılan geçmiş, kişisel görev,
//     ekip içi sohbetler
//  6) Sezon 1 sırası, dava türleri, harita durumu, Kara Arşiv
// ============================================================================
(function () {
'use strict';
const D = window.GA_DATA;
const GA = (window.GA = window.GA || {});
const $ = (q, r = document) => r.querySelector(q);
const CORE_SAVE = 28;
const SARIYER = 3; // Sezon 1 sırasında Yalıdaki Ölüm (0'dan sayılır)
GA.SARIYER = SARIYER;
GA.data = D;
GA.episodes = {};
GA.registerEpisode = (idx, api) => { GA.episodes[idx] = api; };
// Erken erişim: içerik hazır olduğu için sırası gelmeden oynanabilen bölümler.
// Bölüm 01–03 yapıldığında bu liste boşaltılır.
GA.EARLY_ACCESS = [SARIYER];
// Aktif dava: ortak ekranları (laboratuvar, bilişim, görüşme, arşiv, tablet) hangi bölüm kullanır.
// 'b1' = Bölüm 01 Beyoğlu, 'e1' = Bölüm 04 Sarıyer. Kayıtta yoksa: Sarıyer'e başlamış eski kayıtlar 'e1'.
GA.activeCase = () => { if (!s) return 'b1'; if (s.activeCase === 'b1' || s.activeCase === 'e1') return s.activeCase; return s.e1?.started && !s.b1?.started ? 'e1' : 'b1'; };

// ---------------------------------------------------------------------------
// 0) Sezon sırası: v26'nın harita dizileri yerinde güncellenir
// ---------------------------------------------------------------------------
cases23.splice(0, cases23.length, ...D.SEASON.map((x) => [x.d, x.t]));
pins24.splice(0, pins24.length, ...D.SEASON.map((x) => x.pin));

// ---------------------------------------------------------------------------
// 1) KAYIT GÖÇÜ (v27 → v28). Hiçbir ilerleme silinmez.
// ---------------------------------------------------------------------------
const obj = (v, base) => { const o = v && typeof v === 'object' && !Array.isArray(v) ? v : {}; for (const k of Object.keys(base)) if (o[k] === undefined || (Array.isArray(base[k]) && !Array.isArray(o[k]))) o[k] = base[k]; return o; };
const HELP_LEVELS = ['caylak', 'arastirmaci', 'uzman'];
GA.migrateCore = function () {
  if (!s || typeof s !== 'object') return;
  const v = Number(s.saveVersion) || 0;
  s.completedCases = Array.isArray(s.completedCases) ? s.completedCases : [];
  if (v < 28) {
    // v27'de Yalıdaki Ölüm 0. sıradaydı; yeni sırada 3. (Bölüm 04)
    s.completedCases = s.completedCases.map((x) => (x === '0:0' ? '0:' + SARIYER : x));
    if (v) s.migratedFrom = v;
  }
  if (s.e1?.rewarded && !s.completedCases.includes('0:' + SARIYER)) s.completedCases.push('0:' + SARIYER);
  if (s.spec === undefined) s.spec = GA._pendingSpec || null;
  if (s.spec && !D.SPECS[s.spec]) s.spec = null;
  s.career = obj(s.career, { nodes: [], certs: [], exams: {}, rank: 0, level: 0, cases: {}, specChanges: 0 });
  // V4.1: yardım seviyesi uzmanlıktan bağımsızdır; ikincil uzmanlık alanları ana uzmanlığı değiştirmez.
  if (!HELP_LEVELS.includes(s.help)) s.help = 'arastirmaci';
  s.career.second = (Array.isArray(s.career.second) ? s.career.second : []).filter((k, i, a) => D.SPECS[k] && k !== s.spec && a.indexOf(k) === i);
  s.team = obj(s.team, { rel: {}, chapters: [], banter: [], tasks: {}, topics: [] });
  s.met = Array.isArray(s.met) ? s.met : [];
  D.TEAM.forEach((t, i) => { if (!Number.isFinite(s.team.rel[t.key])) s.team.rel[t.key] = s.met.includes(i) ? 5 : 0; });
  s.season = obj(s.season, { clues: [] });
  if (s.e1?.rauf && !s.season.clues.includes('muhur-117')) s.season.clues.push('muhur-117');
  if (s.e1?.rewarded && !s.career.cases[SARIYER]) {
    const g = s.e1.grade || [];
    s.career.cases[SARIYER] = { grade: g[0] || '', score: g[2] ?? null, hints: s.e1.hints || 0, wrong: s.e1.wrong || 0, contra: (s.e1.contra || []).length, at: null };
  }
  s.badges = Array.isArray(s.badges) ? s.badges : [];
  s.log = Array.isArray(s.log) ? s.log.slice(-150) : [];
  if (s.sesAyar) GA.audio.adopt(s.sesAyar);
  s.career.nodes = s.career.nodes.filter((id) => NODE[id] && (!NODE[id].spec || NODE[id].spec === s.spec));
  s.saveVersion = CORE_SAVE;
};
const persist = () => { try { gaStorage.setItem('ga-save-v5test', JSON.stringify(s)); } catch (e) { /* bölüm modülü uyarır */ } };

// ---------------------------------------------------------------------------
// 2) UZMANLIK ve YETENEK ETKİLERİ
// ---------------------------------------------------------------------------
const NODE = {};
D.TREE_COMMON.forEach((n) => { NODE[n.id] = { ...n, spec: null }; });
Object.entries(D.TREES).forEach(([sp, list]) => list.forEach((n) => { NODE[n.id] = { ...n, spec: sp }; }));
GA.NODE = NODE;
function fxList() {
  if (!s) return [];
  const out = [];
  const sp = D.SPECS[s.spec];
  if (sp) out.push(sp.fx);
  (s.career?.nodes || []).forEach((id) => NODE[id] && out.push(NODE[id].fx));
  // İkincil alanlar: o uzmanlığın hafif etkisi + dalının ilk düğümü (ana uzmanlığı ve puanları değiştirmez)
  (s.career?.second || []).forEach((id) => { if (id === s.spec || !D.SPECS[id]) return; out.push(D.SPECS[id].lite || {}); if (D.TREES[id]?.[0]) out.push(D.TREES[id][0].fx); });
  return out;
}
GA.secondSlots = () => (GA.level() >= 10 ? 2 : GA.level() >= 6 ? 1 : 0);
GA.pickSecond = (id) => {
  if (!s?.career || !D.SPECS[id] || id === s.spec) return false;
  const sec = s.career.second || (s.career.second = []);
  if (sec.includes(id) || sec.length >= GA.secondSlots()) return false;
  sec.push(id); persist(); return true;
};
GA.mul = (kind) => fxList().reduce((m, f) => m * (f.mul?.[kind] || 1), 1);
GA.sum = (key) => fxList().reduce((a, f) => a + (typeof f[key] === 'number' ? f[key] : 0), 0);
GA.xpMul = (skill) => 1 + fxList().reduce((a, f) => a + (f.xpAll || 0) + ((skill && f.xp?.[skill]) || 0), 0);
GA.relMul = () => fxList().reduce((m, f) => m * (f.relMul || 1), 1);
GA.lock = () => { let at = 5, ms = 4000; fxList().forEach((f) => { if (f.lock) { at = Math.max(at, f.lock.at); ms = Math.min(ms, f.lock.ms); } }); return { at, ms }; };
GA.speedCost = (base) => Math.max(1, base - GA.sum('speedDiscount'));
GA.hintStart = () => Math.max(1, GA.sum('hintStart') || 1);
GA.freeKeys = () => new Set(fxList().flatMap((f) => f.freeHint || []));
// Bir ipucunun performans puanına sayılıp sayılmayacağı (dava durumu e içinde tutulur)
GA.useHint = function (e, key) {
  e.freeUsed = Array.isArray(e.freeUsed) ? e.freeUsed : [];
  if (GA.freeKeys().has(key) && !e.freeUsed.includes(key)) { e.freeUsed.push(key); return 'uzmanlık'; }
  const pool = GA.sum('freeHints'), used = e.freeUsed.filter((x) => x[0] === '*').length;
  if (used < pool) { e.freeUsed.push('*' + used); return 'yetenek'; }
  return null;
};
GA.fmtMin = (m) => (Math.round(m * 10) / 10).toLocaleString('tr-TR') + ' dk';
GA.HELP_NAMES = { caylak: 'Çaylak', arastirmaci: 'Araştırmacı', uzman: 'Uzman' };
GA.help = () => (HELP_LEVELS.includes(s?.help) ? s.help : 'arastirmaci');
// V4.2: cihaz diline göre talimat (fare: tıkla, dokunmatik: dokun)
GA.mouse = () => !!window.matchMedia?.('(hover: hover) and (pointer: fine)').matches;
GA.dv = (touch, mouse) => (GA.mouse() ? mouse : touch);
GA.setHelp = (v) => { if (!s || !HELP_LEVELS.includes(v)) return false; s.help = v; persist(); return true; };
GA.specName = () => D.SPECS[s?.spec]?.name || 'Uzmanlık seçilmedi';

// ---------------------------------------------------------------------------
// 3) KARİYER HESAPLARI: seviye, rütbe, yetenek puanı, dava sonuçları
// ---------------------------------------------------------------------------
GA.level = () => 1 + Math.floor((s?.xp || 0) / 100);
GA.casesDone = () => (s?.completedCases || []).filter((x) => /^0:\d+$/.test(x)).length;
GA.hasSpecCert = () => (s?.career?.certs || []).includes('uzmanlik');
GA.rankIndex = function () {
  let r = 0;
  D.RANKS.forEach((k, i) => { if (GA.level() >= k.level && s.career.certs.length >= k.certs && GA.casesDone() >= k.cases && (!k.specCert || GA.hasSpecCert())) r = i; });
  return r;
};
GA.rank = () => D.RANKS[GA.rankIndex()].name;
GA.pointsTotal = () => GA.level() - 1 + (s?.career?.certs || []).length;
GA.pointsSpent = () => (s?.career?.nodes || []).reduce((a, id) => a + (NODE[id]?.cost || 0), 0);
GA.pointsFree = () => GA.pointsTotal() - GA.pointsSpent();
GA.addXp = function (n, skill, sn) {
  const v = Math.round(n * GA.xpMul(skill));
  s.xp = (s.xp || 0) + v;
  if (skill) { s.skills = s.skills || {}; s.skills[skill] = (s.skills[skill] || 0) + (sn || 3); }
  return v;
};
GA.rel = function (key, n) {
  if (!s) return;
  const k = typeof key === 'number' ? D.TEAM[key].key : key;
  const add = n > 0 ? Math.round(n * GA.relMul()) : n;
  s.team.rel[k] = Math.max(0, Math.min(100, (s.team.rel[k] || 0) + add));
};
GA.addClue = function (id) {
  if (!s || s.season.clues.includes(id)) return false;
  s.season.clues.push(id); persist();
  const c = D.CLUES.find((x) => x.id === id);
  if (c) GA.toast(`Kara Arşiv’e yeni bir iz eklendi: ${c.name}`);
  return true;
};
// Bölüm modülü dava bitince çağırır: tek yerden kayıt, ilişki ve performans
GA.caseDone = function (idx, info) {
  const key = '0:' + idx;
  if (!s.completedCases.includes(key)) s.completedCases.push(key);
  s.career.cases[idx] = { ...info, at: Date.now() };
  D.TEAM.forEach((t) => GA.rel(t.key, 5));
  persist();
};
GA.toast = function (t, kind) {
  GA.audio.sfx(kind === 'stage' ? 'gorev_tamam' : 'bildirim');
  let box = document.getElementById('e1-toasts');
  if (!box) { box = document.createElement('div'); box.id = 'e1-toasts'; document.body.append(box); }
  const el = document.createElement('div');
  el.className = 'e1-toast' + (kind ? ' ' + kind : '');
  el.textContent = t;
  box.append(el);
  setTimeout(() => el.classList.add('out'), 2800);
  setTimeout(() => el.remove(), 3300);
};
function checkProgressToasts() {
  if (!s?.career) return;
  const lv = GA.level(), rk = GA.rankIndex();
  if (s.career.level && lv > s.career.level) GA.audio.sfx('seviye_atlama');
  if (s.career.level && lv > s.career.level) GA.toast(`Seviye ${lv}! ${lv - s.career.level} yeni yetenek puanı kazandın.`, 'stage');
  if (rk > (s.career.rank || 0)) GA.toast(`Terfi: ${D.RANKS[rk].name}`, 'stage');
  if (s.career.level !== lv || s.career.rank !== rk) { s.career.level = lv; s.career.rank = Math.max(rk, s.career.rank || 0); persist(); }
  // Hesaplanan rozetler
  const give = (id) => { if (!s.badges.includes(id)) { s.badges.push(id); GA.toast(`Yeni rozet: ${BADGES.find((b) => b.id === id)?.name || id}`); persist(); } };
  BADGES.forEach((b) => b.auto && b.auto() && give(b.id));
}

// ---------------------------------------------------------------------------
// 4) DİYALOG MOTORU
// ---------------------------------------------------------------------------
const AU = GA.audio;
const SPEEDS = { yavas: 22, normal: 42, hizli: 85, aninda: 0 };
const SPEED_NAMES = { yavas: 'Yavaş', normal: 'Normal', hizli: 'Hızlı', aninda: 'Anında' };
const dset = AU.set;
GA.dset = dset;
GA.saveDset = () => { AU.save(); if (s) { s.sesAyar = Object.assign({}, dset); persist(); } };
function hash(t) { let h = 0x811c9dc5; for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 0x01000193); } return (h >>> 0).toString(36); }
GA.hash = hash;
function speaker(who) {
  if (typeof who === 'number') { const t = D.TEAM[who]; return { key: t.key, name: t.name, role: t.role, art: talkArt[who], team: who }; }
  const ti = D.TEAM.findIndex((t) => t.key === who);
  if (ti >= 0) return speaker(ti);
  const v = D.VOICES[who] || { name: who };
  return { key: who, name: v.name, role: v.role || '', art: who === 'oyuncu' ? '' : (GA.speakerArt?.(who) || ''), ava: who === 'oyuncu' ? playerTalkArt() : '', team: -1 };
}
// Oyuncu konuşurken seçtiği görünümün portresi konuşma kutusunda, adının yanında çerçeveli görünür.
// Portre tam boy figür gibi sahneye konmaz (görsel kalite protokolü). Görüşme ve son sorguda oyuncu zaten omuz üstü çekimle sahnede.
function playerTalkArt() {
  const L = Number.isInteger(s?.look) ? s.look : -1;
  if (L < 0 || !playerArts[L] || page === 'suspects' || page === 'b1final') return '';
  return lookArt(L);
}
GA.speakerInfo = speaker;
// Replik anahtarı: bağlam | konuşan | metin özeti. Kayıt defteri (ses/kayit/*.json)
// bu anahtarla replik kimliğine, dosyaya ve seslendirme durumuna bağlanır.
GA.lineKey = (ctx, who, text) => `${ctx || 'genel'}|${speaker(who).key}|${hash(text)}`;
GA.lineId = GA.lineKey;
// Görsel önceliği: duygu ifadesi → tam boy nötr (katman tuvali) → v26 portresi
const emoOk = {};
function probe(p) { if (!AU.artFiles.has(p)) return false; if (!(p in emoOk)) { emoOk[p] = false; AU.imageExists(p).then((ok) => { emoOk[p] = ok; }); } return emoOk[p]; }
function emoArt(sp, emo) {
  if (sp.team < 0) return { src: sp.art, full: false };
  const dir = `assets/A_kalici/ekip/${sp.key}/`;
  if (emo && emo !== 'notr' && probe(`${dir}ifade/${sp.key}_tam_${emo}.webp`)) return { src: `${dir}ifade/${sp.key}_tam_${emo}.webp`, full: true };
  if (probe(`${dir}${sp.key}_tam_notr.webp`)) return { src: `${dir}${sp.key}_tam_notr.webp`, full: true };
  return { src: sp.art, full: false };
}
let Q = null, tok = 0, typed = false, voiced = false, cps = 42, shownAt = 0, autoT = null, paused = false, TS = null;
const audio = AU.voiceEl;
function stopVoice() {
  audio.onended = audio.onerror = audio.onloadedmetadata = null;
  try { audio.pause(); } catch (e) { /* */ }
}
function say(lines, opts = {}) {
  // Aynı kişinin art arda satırları tek kutuda (kayıtlı sesi olan satırlar ayrı kalır: ses dosyası satır başınadır)
  const src = lines.reduce((a, l) => {
    const p = a[a.length - 1], solo = (x) => AU.playable(AU.entry(GA.lineKey(opts.id, x[0], x[1])));
    if (p && p[0] === l[0] && !opts.choices?.length && !solo(p) && !solo(l)) a[a.length - 1] = [p[0], p[1] + ' ' + l[1], p[2]]; else a.push(l);
    return a;
  }, []);
  const L = src.map((l) => ({ who: l[0], text: l[1], emo: l[2] || 'notr', key: GA.lineKey(opts.id, l[0], l[1]), speakerKey: speaker(l[0]).key }));
  if (Q || GA.cine?.active()) {
    // Aynı konuşma zaten sürüyorsa tekrar eklenmez; farklıysa sıraya girer.
    if (Q && Q.lines.length === L.length && Q.lines.every((x, i) => x.key === L[i].key)) return;
    AU.enqueue(() => say(lines, opts));
    return;
  }
  Q = { lines: L, i: 0, opts, page: window.page, t0: performance.now() };
  const mine = Q;
  if (AU.loaded(opts.id)) show();
  else { AU.ensure(opts.id).finally(() => { if (Q === mine) show(); }); setTimeout(() => { if (Q === mine && !$('#ga-talk')) show(); }, 350); }
}
function ctlHtml(last) {
  // Sade kutu: Devam/Kapat (ya da seçenekler), Atla ve “⋯” (ikincil ayarlar açılır menüde)
  return `${last && Q.opts.choices ? Q.opts.choices.map((c, j) => `<button class="e1-primary" data-c="${j}">${esc(c[0])}</button>`).join('') : `<button class="e1-primary" data-next>${last ? 'Kapat' : 'Devam'}</button>`}
        ${last ? '' : '<button data-skip title="Konuşmayı geç (metin kayıtta kalır)"><span class="w">Konuşmayı geç</span><span class="n">Geç</span></button>'}
        <button data-more aria-expanded="false" title="Ses ve altyazı ayarları">⋯</button>
        <span class="ga-talk-more">
        <button data-replay title="Repliği yeniden dinle">Tekrar dinle</button>
        <button data-pause title="Duraklat / devam">${paused ? 'Devam et' : 'Duraklat'}</button>
        <button data-auto aria-pressed="${dset.auto}" title="Otomatik ilerleme">Otomatik</button>
        <button data-subs aria-pressed="${dset.subtitles}" title="Altyazıyı aç/kapat">Altyazı</button>
        <button data-speed title="Yazı animasyonu hızı">Yazı: ${SPEED_NAMES[dset.speed] || 'Normal'}</button>
        <button data-log title="Konuşma geçmişi">Geçmiş</button></span>
        <small>${Q.i + 1}/${Q.lines.length}</small>`;
}
function show() {
  if (!Q) return;
  const my = ++tok;
  clearTimeout(autoT);
  stopVoice();
  paused = false;
  const L = Q.lines[Q.i], sp = speaker(L.who), last = Q.i === Q.lines.length - 1;
  typed = false; voiced = false; shownAt = performance.now();
  cps = SPEEDS[dset.speed] ?? 42;
  logLine(sp.name, L.text);
  let el = $('#ga-talk');
  if (!el) { el = document.createElement('aside'); el.id = 'ga-talk'; document.body.append(el); }
  el.dataset.emo = L.emo;
  el.dataset.who = sp.key;
  el.className = 'speaking' + (dset.subtitles ? '' : ' ga-nosubs') + (sp.team >= 0 ? ' ga-team' : ' ga-kisi');
  const art = sp.art ? emoArt(sp, L.emo) : null;
  el.innerHTML = `${art ? `<div class="ga-talk-figure"><img class="ga-talk-art" src="${art.src}" alt="${esc(sp.name)}"></div>` : ''}
    <div class="ga-talk-box" role="dialog" aria-label="${esc(sp.name)} konuşuyor">
      <div class="ga-talk-head">${sp.ava ? `<img class="ga-talk-ava" src="${sp.ava}" alt="">` : ''}<div><div class="tag">${esc(sp.role)}</div><b>${esc(sp.name)}</b></div><small class="ga-voice-state" data-vstate></small></div>
      <p class="ga-talk-text" aria-live="polite" data-text></p><p class="ga-talk-nosub" aria-hidden="true">${esc(sp.name)} konuşuyor · altyazı kapalı</p>
      <div class="ga-talk-ctl">${ctlHtml(last)}</div>
    </div>`;
  if (art) AU.face(el.querySelector('.ga-talk-figure'), sp.key, art.full);
  const textEl = el.querySelector('[data-text]');
  textEl.textContent = '';
  el.querySelector('.ga-talk-box').addEventListener('click', (ev) => { if (ev.target.closest('button')) return; tap(); });
  el.querySelector('.ga-talk-art')?.addEventListener('click', () => tap()); // karaktere dokunmak da cümleyi tamamlar / ilerletir
  el.querySelector('[data-next]')?.addEventListener('click', (ev) => { ev.stopPropagation(); tap(); });
  el.querySelector('[data-skip]')?.addEventListener('click', () => skip());
  el.querySelector('[data-more]')?.addEventListener('click', (ev) => { const b = ev.currentTarget, box = el.querySelector('.ga-talk-ctl'); box.classList.toggle('more'); b.setAttribute('aria-expanded', box.classList.contains('more')); });
  el.querySelector('[data-replay]').addEventListener('click', () => show());
  el.querySelector('[data-pause]').addEventListener('click', () => pause());
  el.querySelector('[data-auto]').addEventListener('click', (ev) => { dset.auto = !dset.auto; GA.saveDset(); ev.currentTarget.setAttribute('aria-pressed', dset.auto); maybeAuto(my); });
  el.querySelector('[data-subs]').addEventListener('click', (ev) => { dset.subtitles = !dset.subtitles; GA.saveDset(); ev.currentTarget.setAttribute('aria-pressed', dset.subtitles); $('#ga-talk')?.classList.toggle('ga-nosubs', !dset.subtitles); });
  el.querySelector('[data-speed]').addEventListener('click', (ev) => {
    const ks = Object.keys(SPEEDS), nx = ks[(ks.indexOf(dset.speed) + 1) % ks.length];
    dset.speed = nx; GA.saveDset(); cps = SPEEDS[nx]; ev.currentTarget.textContent = `Yazı: ${SPEED_NAMES[nx]}`;
    if (TS && !TS.useAudio) { TS.base = TS.n; TS.t0 = performance.now(); TS.pausedTotal = 0; }
  });
  el.querySelector('[data-log]').addEventListener('click', () => GA.showLog());
  el.querySelectorAll('[data-c]').forEach((b) => b.addEventListener('click', () => { const c = Q?.opts.choices[+b.dataset.c]; end(); c && c[1](); }));
  TS = { my, text: L.text, el: textEl, t0: performance.now(), pausedTotal: 0, pauseStart: 0, useAudio: false, timing: null, n: 0, base: 0 };
  voice(my, L, el);
  const nx = Q.lines[Q.i + 1];
  if (nx) AU.preload(AU.entry(nx.key));
  requestAnimationFrame(tick);
}
// Yazı animasyonu: ses varsa sesin zamanına (ve varsa ElevenLabs harf
// zamanlamasına) göre, yoksa seçilen yazı hızına göre ilerler.
function tick() {
  const ts = TS;
  if (!ts || ts.my !== tok || typed) return;
  if (!paused) {
    const len = ts.text.length;
    let n;
    if (!cps) n = len;
    else if (ts.useAudio && audio.duration > 0 && isFinite(audio.duration)) {
      const t = audio.currentTime;
      if (ts.timing) { n = 0; while (n < ts.timing.starts.length && ts.timing.starts[n] <= t) n++; n = Math.round(n * (len / Math.max(1, ts.timing.starts.length))); }
      else n = Math.floor(len * Math.min(1, t / (audio.duration * 0.92)));
    } else if (ts.useAudio) n = 0;
    else n = ts.base + Math.floor(((performance.now() - ts.t0 - ts.pausedTotal) / 1000) * cps);
    ts.n = Math.min(len, n);
    ts.el.textContent = ts.text.slice(0, ts.n);
    if (ts.n >= len) { typedDone(ts.my); return; }
  }
  requestAnimationFrame(tick);
}
function typedDone(my) {
  if (my !== tok || typed) return;
  typed = true;
  const el = $('#ga-talk [data-text]');
  if (el && Q) el.textContent = Q.lines[Q.i].text;
  if (voiced) $('#ga-talk')?.classList.remove('speaking');
  maybeAuto(my);
}
function voice(my, L, el) {
  const st = el.querySelector('[data-vstate]');
  const done = () => { if (my !== tok) return; voiced = true; if (typed) $('#ga-talk')?.classList.remove('speaking'); maybeAuto(my); };
  const toText = (msg) => { if (my !== tok) return; st.textContent = msg; if (TS) { TS.useAudio = false; TS.t0 = performance.now(); TS.pausedTotal = 0; TS.base = TS.n; } };
  if (dset.source === 'kapali') { st.textContent = 'Seslendirme kapalı · altyazı'; voiced = true; return; }
  const e = AU.temp.get(L.key) || AU.entry(L.key);
  if (!AU.playable(e)) {
    AU.noteMissing(L, Q?.opts.id, e ? (AU.status(e) === 'Revizyon gerekli' ? 'revizyon gerekli' : 'dosya yok') : 'kayıt defterinde yok');
    st.textContent = ''; // ses dosyası yoksa oyuncuya geliştirme notu gösterilmez (ayrıntı title ve kayıt defterinde)
    st.title = e ? `${e.id} · ${AU.status(e)}` : '';
    voiced = true;
    return;
  }
  st.textContent = e.id === 'test' ? 'Test kaydı' : 'Seslendirme';
  st.title = e.id;
  TS.useAudio = true;
  AU.timing(e).then((tm) => { if (TS && TS.my === my) TS.timing = tm; });
  audio.src = AU.srcFor(e);
  audio.volume = AU.vol('voice');
  audio.onended = done;
  audio.onerror = () => { AU.noteMissing(L, Q?.opts.id, 'dosya açılamadı'); toText('Ses dosyası açılamadı · altyazı'); done(); };
  audio.play().catch(() => { toText('Ses için ekrana dokun · altyazı'); done(); });
}
function maybeAuto(my) {
  clearTimeout(autoT);
  if (!dset.auto || !Q || my !== tok || !typed || !voiced || paused) return;
  const last = Q.i === Q.lines.length - 1;
  if (last && Q.opts.choices) return;
  autoT = setTimeout(() => { if (my === tok && !paused) next(); }, dset.autoDelay * 1000 + Math.min(2500, Q.lines[Q.i].text.length * 18));
}
function pause() {
  if (!Q) return;
  paused = !paused;
  if (TS) { if (paused) TS.pauseStart = performance.now(); else TS.pausedTotal += performance.now() - TS.pauseStart; }
  if (TS?.useAudio) { if (paused) audio.pause(); else audio.play().catch(() => {}); }
  clearTimeout(autoT);
  const b = $('#ga-talk [data-pause]'); if (b) b.textContent = paused ? 'Devam et' : 'Duraklat';
  $('#ga-talk')?.classList.toggle('ga-paused', paused);
  if (!paused) { requestAnimationFrame(tick); maybeAuto(tok); }
}
// Dokunma: duraklatılmışsa sürdürür; yazı sürüyorsa tamamlar; bittiyse sonraki
// replik. 150 ms içindeki ikinci dokunuş yok sayılır (satır atlanmaz, ses binmez).
function tap() {
  if (!Q) return;
  if (performance.now() - shownAt < 150) return;
  if (paused) { pause(); return; }
  if (!typed) { typedDone(tok); return; }
  const last = Q.i === Q.lines.length - 1;
  if (last && Q.opts.choices) return;
  next();
}
function next() {
  if (!Q) return;
  if (Q.i < Q.lines.length - 1) { Q.i++; show(); }
  else { const done = Q.opts.done; end(); done && done(); }
}
function skip() {
  if (!Q) return;
  // V4.6: atlanan satırlar da konuşma geçmişine yazılır (tabletten/ayarlardan okunabilir)
  let n = 0;
  for (let j = Q.i + 1; j < Q.lines.length - (Q.opts.choices ? 1 : 0); j++) { logLine(speaker(Q.lines[j].who).name, Q.lines[j].text); n++; }
  if (n) setTimeout(() => (GA.skipNote ? GA.skipNote(n) : GA.toast('Geçilen konuşma kayıtta: Ayarlar › Konuşma geçmişi')), 150);
  if (Q.opts.choices) { Q.i = Q.lines.length - 1; show(); return; }
  const done = Q.opts.done; end(); done && done();
}
function end() {
  tok++;
  clearTimeout(autoT);
  stopVoice();
  Q = null; TS = null; paused = false;
  $('#ga-talk')?.remove();
  AU.idle();
}
function logLine(name, text) {
  if (!s) return;
  s.log.push([name, text]);
  if (s.log.length > 150) s.log.splice(0, s.log.length - 150);
  persist();
}
GA.logLine = logLine;
GA.showLog = function () {
  $('#ga-log')?.remove();
  const m = document.createElement('div');
  m.id = 'ga-log';
  m.innerHTML = `<div class="ga-log-card" role="dialog" aria-modal="true" aria-label="Konuşma geçmişi"><button class="e1-x" aria-label="Kapat">×</button><div class="tag">KONUŞMA GEÇMİŞİ</div><h2>Son konuşmalar</h2>
    <div class="ga-log-list">${(s?.log || []).slice().reverse().map(([n, t]) => `<p><b>${esc(n)}</b>${esc(t)}</p>`).join('') || '<p>Henüz konuşma yok.</p>'}</div></div>`;
  m.querySelector('.e1-x').onclick = () => m.remove();
  m.addEventListener('click', (ev) => { if (ev.target === m) m.remove(); });
  document.body.append(m);
};
// Diyalog kutusu dışında görünen tek replikler (sorgu cevapları gibi) için ses.
// Aynı tek ses kaynağını kullanır; önceki ses durur, üst üste binmez.
GA.playLine = function (ctx, who, text) {
  if (Q || GA.cine?.active()) return 'diyalog';
  const my = ++tok; stopVoice();
  if (dset.source === 'kapali') return 'kapali';
  const L = { key: GA.lineKey(ctx, who, text), text, speakerKey: speaker(who).key };
  const play = () => {
    if (my !== tok || Q) return;
    const e = AU.temp.get(L.key) || AU.entry(L.key);
    if (!AU.playable(e)) { AU.noteMissing(L, ctx); return; }
    audio.src = AU.srcFor(e); audio.volume = AU.vol('voice'); audio.play().catch(() => {});
  };
  if (AU.loaded(ctx)) { play(); const e = AU.temp.get(L.key) || AU.entry(L.key); return AU.playable(e) ? 'dosya' : 'yok'; }
  AU.ensure(ctx).then(play);
  return 'yukleniyor';
};
GA.stopVoice = () => { if (!Q) { tok++; stopVoice(); } };
GA.dlg = { say, end, next, skip, tap, pause, active: () => !!Q, state: () => (Q ? { i: Q.i, n: Q.lines.length, typed, voiced, paused, key: Q.lines[Q.i].key, id: (AU.entry(Q.lines[Q.i].key) || {}).id || null, useAudio: !!TS?.useAudio } : null) };
document.addEventListener('keydown', (ev) => {
  if (!Q || ev.target.closest('input,textarea,select')) return;
  if (ev.key === ' ' || ev.key === 'Enter') { if (!ev.target.closest('button')) { ev.preventDefault(); tap(); } }
  if (ev.key === 'p' || ev.key === 'P') pause();
});
// v26 sesleri: etkileşim sesi kanal seviyesine bağlanır (konuşma değildir)
window.tone = function (f = 520, ch = 'sfx') {
  if (gaStorage.getItem('ga-sound') === '0' || !AU.vol(ch)) return; // V4.2: etkileşim sesleri varsayılan açık (Ayarlar’dan kapatılır)
  try {
    const c = new (window.AudioContext || window.webkitAudioContext)(), o = c.createOscillator(), g = c.createGain();
    o.frequency.value = f; g.gain.setValueAtTime(0.06 * AU.vol(ch), c.currentTime); g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.16);
    o.connect(g); g.connect(c.destination); o.start(); o.stop(c.currentTime + 0.18); o.onended = () => c.close();
  } catch (e) { /* */ }
};
// v26'nın tarayıcı sentez sesiyle (robotik) konuşan eski ekip konuşması kapatıldı:
// ekip konuşmaları bu motorla ve kayıtlı dosyalarla yapılır.
window.showTalk = function (i) { GA.teamTalk(i); };
window.stopTalk = function () { end(); GA.cine?.active() && GA.cine.stop(false); document.querySelector('.talk-stage')?.remove(); document.querySelectorAll('[data-person].selected').forEach((e) => e.classList.remove('selected')); };
if ('speechSynthesis' in window) { try { speechSynthesis.cancel(); } catch (e) { /* */ } }
window.addEventListener('pagehide', () => end());

// ---------------------------------------------------------------------------
// 5) EKİP
// ---------------------------------------------------------------------------
GA.cond = function (need) {
  if (!need) return true;
  if (need.met != null && s.met.length < need.met) return false;
  if (need.flag === 'yaliCozuldu' && !s.e1?.solved) return false;
  if (need.cases != null && GA.casesDone() > need.cases) return false;
  if (need.clue && !s.season.clues.includes(need.clue)) return false;
  return true;
};
GA.banterAvail = () => D.BANTER.filter((b) => GA.cond(b.need) && !s.team.banter.includes(b.id));
GA.playBanter = function (id) {
  const b = D.BANTER.find((x) => x.id === id) || GA.banterAvail()[0];
  if (!b) return;
  const done = () => {
    if (!s.team.banter.includes(b.id)) { s.team.banter.push(b.id); new Set(b.lines.map((l) => l[0])).forEach((w) => GA.rel(w, 1)); persist(); render(); }
  };
  // Çok konuşmacılı tek ses dosyası hazırsa sinematik oynar; değilse replik replik.
  const cid = 'sohbet_' + b.id.replace(/-/g, '_');
  GA.audio.loadCine(cid).then((def) => {
    if (def && GA.audio.cineSrc(def) && GA.audio.status({ id: cid, durum: def.durum }) !== 'Revizyon gerekli') GA.cine.play(def, { done });
    else say(b.lines, { id: 'ekip.' + b.id, done });
  });
};
window.meet = function (i) {
  if (!s.met.includes(i)) { s.met.push(i); reward(10, 'Gözlem', 2); GA.rel(i, 5); }
  persist();
  GA.teamOpen(i);
};
let teamTab = 'kisilik';
GA.teamOpen = function (i, keepTalk) {
  const t = D.TEAM[i];
  document.querySelectorAll('[data-person]').forEach((e) => e.classList.toggle('selected', +e.dataset.person === i));
  $('#ga-teamcard')?.remove();
  const rel = s.team.rel[t.key] || 0;
  const chs = t.chapters.map((c, j) => ({ ...c, j, open: rel >= c.at, seen: s.team.chapters.includes(t.key + j) }));
  const task = t.task, tDone = s.team.tasks[task.id];
  const el = document.createElement('aside');
  el.id = 'ga-teamcard';
  const tab = (k, n) => `<button class="${teamTab === k ? 'on' : ''}" data-tt="${k}">${n}</button>`;
  el.innerHTML = `<button class="e1-x" aria-label="Kapat" data-close>×</button>
    <div class="tag">${esc(t.role.toUpperCase())}</div><h2>${esc(t.name)} <small>${t.age}</small></h2>
    <div class="ga-rel"><span>İlişki</span><progress max="100" value="${rel}"></progress><b>${rel}</b></div>
    <nav class="ga-tt">${tab('kisilik', 'Kişilik')}${tab('iliski', 'İlişkiler')}${tab('gecmis', 'Geçmiş')}${tab('ses', 'Ses kimliği')}</nav>
    <div class="ga-tt-body">${teamTab === 'kisilik' ? `<p><b>Alanları:</b> ${t.areas.map(esc).join(', ')}</p><p><b>Karakter:</b> ${esc(t.trait)}</p><p>${esc(t.background)}</p><p><b>Alışkanlıklar:</b> ${esc(t.habits)}</p><p><b>Güçlü yönler:</b> ${esc(t.strengths)}</p><p><b>Zayıf yönler:</b> ${esc(t.weaknesses)}</p><p><b>Korkusu:</b> ${esc(t.fear)}</p>`
      : teamTab === 'iliski' ? Object.entries(t.rel).map(([k, v]) => `<p><b>${esc(D.TEAM.find((x) => x.key === k).name)}:</b> ${esc(v)}</p>`).join('')
      : teamTab === 'gecmis' ? chs.map((c) => `<p class="${c.open ? '' : 'ga-locked'}"><b>${c.open ? esc(c.title) : 'Kilitli anı'}</b> ${c.open ? (c.seen ? '<small>Dinlendi</small>' : '<small>Yeni</small>') : `<small>İlişki ${c.at} gerekir</small>`}${c.open ? ` <button data-ch="${c.j}">${c.seen ? 'Tekrar dinle' : 'Dinle'}</button>` : ''}</p>`).join('')
      : `<p>${esc(t.voice)}</p><div data-voicetest></div><p><small>Oyundaki replik dosyaları: <code>ses/tr/</code> altında, kayıt defterindeki adlarla. Kayıt olmayan replikler altyazıyla oynar.</small></p><button onclick="GA.studio.open('karakter')">Seslendirme stüdyosunu aç</button>`}</div>
    <div class="e1-actions"><button class="e1-primary" data-talk>Konuş</button>${!tDone && rel >= task.need ? `<button class="e1-primary" data-task>Kişisel görev: ${esc(task.title)}</button>` : ''}<button data-room>Çalışma alanına git</button></div>
    ${!tDone && rel < task.need ? `<p><small>Kişisel görev ilişki ${task.need} olunca açılır.</small></p>` : tDone ? `<p><small>Kişisel görev tamamlandı: ${esc(task.title)}</small></p>` : ''}`;
  el.querySelector('[data-close]').onclick = () => { el.remove(); window.stopTalk(); };
  el.querySelectorAll('[data-tt]').forEach((b) => b.onclick = () => { teamTab = b.dataset.tt; GA.teamOpen(i, true); });
  el.querySelectorAll('[data-ch]').forEach((b) => b.onclick = () => GA.chapter(i, +b.dataset.ch));
  el.querySelector('[data-talk]').onclick = () => GA.teamTalk(i);
  el.querySelector('[data-task]')?.addEventListener('click', () => GA.teamTask(i));
  el.querySelector('[data-room]').onclick = () => go(t.room);
  const vt = el.querySelector('[data-voicetest]');
  if (vt && GA.studio) vt.append(GA.studio.player(t.key));
  document.getElementById('main').append(el);
  if (!keepTalk) GA.teamTalk(i);
};
GA.teamTalk = function (i) {
  const t = D.TEAM[i], rel = s.team.rel[t.key] || 0;
  const nextCh = t.chapters.findIndex((c, j) => rel >= c.at && !s.team.chapters.includes(t.key + j));
  const choices = [
    ['Uzmanlığını anlat', () => { const k = t.key + ':uzmanlik'; say([[i, t.lines.expert, 'dusunme']], { id: 'ekip.' + t.key, done: () => { if (!s.team.topics.includes(k)) { s.team.topics.push(k); GA.rel(i, 2); persist(); GA.teamOpen(i, true); } } }); }],
    [nextCh >= 0 ? 'Kendinden bahset (yeni)' : 'Sohbet et', () => (nextCh >= 0 ? GA.chapter(i, nextCh) : say([[i, t.lines.idle[(s.team.topics.length + i) % t.lines.idle.length]]], { id: 'ekip.' + t.key })) ],
    ['Teşekkürler, sonra konuşuruz', () => {}],
  ];
  say([[i, !s.team.topics.includes(t.key + ':selam') ? t.lines.greet : t.lines.idle[rel % t.lines.idle.length], 'gulumseme']], { id: 'ekip.' + t.key, choices });
  if (!s.team.topics.includes(t.key + ':selam')) { s.team.topics.push(t.key + ':selam'); persist(); }
};
GA.chapter = function (i, j) {
  const t = D.TEAM[i], c = t.chapters[j];
  if ((s.team.rel[t.key] || 0) < c.at) return;
  say(c.lines, { id: 'ekip.' + t.key + '.ani' + (j + 1), done: () => { const k = t.key + j; if (!s.team.chapters.includes(k)) { s.team.chapters.push(k); GA.rel(i, 3); persist(); } GA.teamOpen(i, true); } });
};
GA.teamTask = function (i) {
  const t = D.TEAM[i], task = t.task;
  if (s.team.tasks[task.id] || (s.team.rel[t.key] || 0) < task.need) return;
  say(task.intro, { id: 'gorev.' + task.id, choices: task.choices.map(([label, rel, reply]) => [label, () => {
    s.team.tasks[task.id] = { choice: label, at: Date.now() };
    GA.rel(i, rel); GA.addXp(20, D.SPECS[s.spec]?.skill || 'Gözlem', 3); persist();
    say(reply.map((l) => [l[0], l[1], l[2] || (rel >= 10 ? 'memnun' : 'endise')]), { id: 'gorev.' + task.id, done: () => { GA.toast(`Kişisel görev tamamlandı: ${task.title}`); GA.teamOpen(i, true); } });
  }]) });
};

// ---------------------------------------------------------------------------
// 6) KARAKTER OLUŞTURMA: uzmanlık seçimi + eski kayıtlar için seçim penceresi
// ---------------------------------------------------------------------------
const CC_ICON = {adli: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M9 3h4M10 3v6l-1 2 3 1.5 1-2-1-1.5V3"/><path d="M6 21h12M8 21a6 6 0 0 1 2-11M15 14a4 4 0 0 1-3 5"/></svg>',dijital: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="12" rx="1.5"/><path d="M2 19h20M10.5 9l3.5 2-3.5 2z"/></svg>',davranis: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M9 4a4 4 0 0 0-4 4c-1.5.6-2 2-1.5 3.5C2.6 13 3 15 5 16c0 2 1.5 3.5 3.5 3.5V4.5zM15 4a4 4 0 0 1 4 4c1.5.6 2 2 1.5 3.5.9 1.5.5 3.5-1.5 4.5 0 2-1.5 3.5-3.5 3.5V4.5z"/><path d="M12 4v16"/></svg>',saha: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12z"/><circle cx="12" cy="12" r="3"/><path d="M3 4h3M3 4v3M21 4h-3M21 4v3M3 20h3M3 20v-3M21 20h-3M21 20v-3"/></svg>',mantik: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="5" r="2"/><circle cx="5" cy="18" r="2"/><circle cx="19" cy="18" r="2"/><path d="M11 7l-5 9M13 7l5 9M7 18h10"/></svg>',strateji: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l9 5-9 5-9-5z"/><path d="M3 12l9 5 9-5M3 16l9 5 9-5"/></svg>',finansal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="9" cy="6" rx="6" ry="2.5"/><path d="M3 6v4c0 1.4 2.7 2.5 6 2.5s6-1.1 6-2.5V6M3 10v4c0 1.4 2.7 2.5 6 2.5M15 12.5c3.3 0 6 1.1 6 2.5s-2.7 2.5-6 2.5-6-1.1-6-2.5"/><path d="M9 15v3c0 1.4 2.7 2.5 6 2.5s6-1.1 6-2.5v-3"/></svg>'};
const CC_CUT = [0, 2, 6, 7, 9, 11, 3, 5, 15, 16, 17, 19];
// Bel hizasına kadar üst beden çizimi olan görünümler (yüz ve kıyafet aynı; arka planı ayıklanmış)
const CC_UST = []; // onaylı tam/yarım boy görsel geldikçe eklenir
const lookArt = (i) => CC_UST.includes(i) ? `oyuncu/gorunum_ust_${i}.webp` : CC_CUT.includes(i) ? `oyuncu/gorunum_kes_${i}.webp` : playerArts[i];
const ID_PATH = [['<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="3"/><circle cx="5.5" cy="10" r="2.2"/><circle cx="18.5" cy="10" r="2.2"/><path d="M6.5 19c0-3 2.5-5.2 5.5-5.2s5.5 2.2 5.5 5.2"/><path d="M1.8 18.5c.2-2.2 1.7-3.8 3.7-3.8"/><path d="M22.2 18.5c-.2-2.2-1.7-3.8-3.7-3.8"/></svg>', 'Ekiple tanış'], ['<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7.5V18a1.5 1.5 0 0 0 1.5 1.5h15A1.5 1.5 0 0 0 21 18V9.5A1.5 1.5 0 0 0 19.5 8H12l-2-2.5H4.5A1.5 1.5 0 0 0 3 7z"/><path d="M3 11h18"/></svg>', 'İlk dosyanı aç'], ['<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3 2.5 8 12 13l9.5-5z"/><path d="m2.5 12.2 9.5 5 9.5-5"/><path d="m2.5 16.2 9.5 5 9.5-5"/></svg>', 'Uzmanlığını keşfet']];
const CC_TAG = { adli: 'Numune ve iz inceleme.', dijital: 'Kayıtlar ve kameralar.', davranis: 'İfade ve davranış.', saha: 'Olay yeri ve ayrıntılar.', mantik: 'Çıkarım ve teori.', strateji: 'Araştırma ve bağlantılar.', finansal: 'Para ve kayıt izi.' };
function specCards(sel, attr) {
  return Object.entries(D.SPECS).map(([k, v]) => !specOpen(k) ? `<button type="button" class="ga-spec ga-spec-lock" disabled aria-disabled="true"><b>${esc(v.name)}</b><small>${esc(SPEC_LATE_TXT)}</small></button>` : `<button type="button" class="ga-spec${sel === k ? ' on' : ''}" ${attr}="${k}" aria-pressed="${sel === k}"><b>${esc(v.name)}</b><small>${esc(v.desc)}</small><ul>${v.perks.map((p) => `<li>${esc(p)}</li>`).join('')}</ul></button>`).join('');
}
// Görünüm seçimi: her cinsiyette 6 görünüm, kaydırmasız. Diğer görünümler eski kayıtlarda çizilmeye devam eder (s.look değişmez).
const LOOK_KEEP = { 'Kadın': [0, 2, 6, 7, 9, 11], 'Erkek': [3, 5, 15, 16, 17, 19] };
window.lookCards = (g) => (LOOK_KEEP[g] || LOOK_KEEP['Kadın']).map((i) => `<button type="button" class="look-card" data-look="${i}" aria-pressed="false" onclick="chooseLook(${i})"><img src="${playerArts[i]}" alt="${esc(looks[i])}"><span>${esc(looks[i])}</span></button>`).join('');
function decorateCreate() {
  const act = $('#main .create-actions');
  if (!act || $('#ga-idpath')) return;
  // İki adım: 1) ad + görünüm, 2) uzmanlık
  const form = act.closest('form');
  form.classList.add('ga-step1');
  if (!$('#look-options .look-card')) $('#look-options').innerHTML = lookCards('Kadın');
  act.insertAdjacentHTML('beforeend', '<button type="button" id="ga-next" class="e1-primary">Devam et →</button>');
  // V5 tasarım: sol panel + sağda seçilen görünüm büyük; ilk görünüm hazır seçili
  $('#main').classList.add('cc-v5');
  const tag = form.parentElement.querySelector('.tag'); if (tag) tag.textContent = '1 / 2 · GÖRÜNÜM';
  if (form.elements.name) form.elements.name.placeholder = 'Adını gir';
  const lbl = $('#avatar-preview-label'); if (lbl) lbl.classList.add('cc-chip');
  const prev = form.querySelector('.avatar-preview'); if (prev) { prev.classList.add('cc-prev'); $('#main').append(prev); }
  const homeBack = act.querySelector('button:not([id])'); if (homeBack) homeBack.classList.add('cc-home');
  const pick1 = () => { const c = $('#look-options .look-card'); if (c && chosenLook < 0) chooseLook(Number(c.dataset.look)); };
  if (!window._ccGender && window.chooseGender) { const og = window.chooseGender; window._ccGender = true; window.chooseGender = (g) => { og(g); if (page === 'create') { const c = $('#look-options .look-card'); if (c) chooseLook(Number(c.dataset.look)); } }; }
  // Önizleme: arka planı ayıklanmış görünüm (yüz ve kıyafet aynı; yalnız arka plan kaldırıldı)
  if (!window._ccLook) { const ol = window.chooseLook; window._ccLook = true; window.chooseLook = (i) => { ol(i); const im = $('#avatar-preview-img'); if (im && $('#main.cc-v5') && CC_CUT.includes(i)) { im.onerror = () => { im.onerror = null; im.src = playerArts[i]; }; im.src = lookArt(i); } }; }
  pick1();
  act.insertAdjacentHTML('afterend', '<p class="e1-msg" id="ga-stepmsg" aria-live="polite"></p>');
  const intro = form.previousElementSibling?.tagName === 'P' ? form.previousElementSibling : null, introTxt = intro?.textContent;
  const step = (n) => { if (intro) intro.textContent = n === 2 ? 'İlk davanı çöz. Uzmanlığını deneyimlerine göre belirle.' : introTxt; if (tag) tag.textContent = n === 2 ? '2 / 2 · KİMLİK' : '1 / 2 · GÖRÜNÜM'; $('#main').classList.toggle('cc-s2', n === 2); if ($('#main.cc-v5')) { const h = form.parentElement.querySelector('h2'); if (h) h.textContent = n === 2 ? 'Soruşturmaya hazırsın.' : 'Kendi araştırmacını oluştur'; const sb = $('#create-submit'); if (sb) { sb.textContent = 'Kimliğimi oluştur →'; sb.classList.add('e1-primary'); } } form.classList.toggle('ga-step1', n === 1); form.classList.toggle('ga-step2', n === 2); $('#ga-stepmsg').textContent = ''; window.scrollTo(0, 0); $('#main')?.scrollTo?.(0, 0); };
  $('#ga-next').onclick = () => {
    const name = (form.elements.name?.value || '').trim(), msg = $('#ga-stepmsg');
    if (!name) { msg.textContent = 'Önce adını ve soyadını yaz.'; form.elements.name?.focus(); return; }
    if (chosenLook < 0) { msg.textContent = 'Bir görünüm seç.'; return; }
    $('#ga-summary').innerHTML = `<img src="${playerArts[chosenLook]}" alt=""><div><b>${esc(name)}</b><small>${esc(looks[chosenLook])}</small></div><button type="button" id="ga-back">‹ Görünümü değiştir</button>`;
    $('#ga-back').onclick = () => step(1);
    if ($('#main').classList.contains('cc-v5')) {
      const bk = $('#ga-back'); bk.textContent = 'Geri'; act.prepend(bk);
      const pv = $('#main > .cc-prev'); if (pv && !$('#cc-card')) pv.insertAdjacentHTML('beforeend', '<div id="cc-card" aria-live="polite"></div>');
      const card = $('#cc-card'); if (card) card.innerHTML = `<b class="cc-idname">${esc(name)}</b><i class="cc-idrole">Yeni araştırmacı</i>`;
    }
    step(2);
  };
  // 2. adım: araştırmacı kimliği. Uzmanlık burada seçilmez; ilk dosya tamamlanınca açılır.
  act.insertAdjacentHTML('beforebegin', `<div id="ga-summary"></div><ul id="ga-idpath" aria-label="Seni bekleyenler">${ID_PATH.map(([ic, tx]) => `<li><i class="cc-ico" aria-hidden="true">${ic}</i><span>${tx}</span></li>`).join('')}</ul>`);
}
const baseStart = window.start;
window.start = function (e) {
  // Yeni kariyer uzmanlıksız başlar (s.spec = null); uzmanlık ilk dosyadan sonra seçilir.
  GA._pendingSpec = null;
  const before = s;
  baseStart(e);
  if (s && s !== before) { s.spec = null; GA.migrateCore(); persist(); }
};
let specAsked = false;
// Revizyon 03: uzmanlık ilk dosyadan sonra açılır. İlk dört alan başta seçilebilir; diğer üçü (kayıt kimlikleri
// ve avantajları aynen korunur) kariyerin ilerleyen aşamasında (Kıdemli Araştırmacı) açılır. Mevcut sahibi hep kullanır.
const SPEC_FIRST = ['saha', 'adli', 'dijital', 'davranis'];
const SPEC_LATE_RANK = 2;
const SPEC_LATE_TXT = 'Kıdemli Araştırmacı rütbesinde açılır.';
const specOpen = (k) => SPEC_FIRST.includes(k) || k === s?.spec || GA.rankIndex() >= SPEC_LATE_RANK;
GA.specOpen = specOpen;
// Seçim ekranındaki kısa adlar ve avantaj özetleri (oranlar D.SPECS.perks ile aynı; yalnızca kısaltıldı)
const SPEC_UI = {
  saha: { n: 'Gözlem Uzmanı', t: 'Olay yeri ve ayrıntılar.', p: ['Her olay yerinde bir kez alan taraması', 'Takılınca etkileşim bölgeleri hafifçe belirir', 'Mekânda çevre turu: ek gözlem kartı', 'Dikkat cezası daha geç ve daha kısa', 'Gözlem deneyimi +%15'] },
  adli: { n: 'Adli Bilimler', t: 'Numuneler ve fiziksel deliller.', p: ['Olay yerinde saha ön testi: ek gözlem kartı', 'Kumaş ve izlerde yakın büyüteç modu', 'Laboratuvar analizleri %20 daha hızlı', 'Adli bilimler deneyimi +%15'] },
  dijital: { n: 'Dijital Analiz', t: 'Kamera kayıtları ve dijital veriler.', p: ['Kamera kayıtlarında hareket yoğunluğu şeridi', 'Fotoğraf ve belgelerde üst veri okuma', 'Dijital incelemeler %25 daha hızlı', 'Dijital araştırma deneyimi +%15'] },
  davranis: { n: 'Davranış Analizi', t: 'İfadeler ve sorgular.', p: ['Sorguda “Davranışı oku”', 'Sorguda “Yeniden sor”: kısa, tamamlayıcı bir ayrıntı', 'Kişi tanımlama bulmacasında ilk ipucu ücretsiz', 'Sorgulama deneyimi +%15'] },
};
// Öneri: ilk dosyada hangi alandaki beceriyi tam bir dosyanın olağan kazancına göre en çok geliştirdiğine bakar
const SPEC_HINT = { saha: [['Gözlem'], 60], adli: [['Adli analiz', 'Adli bilimler'], 16], dijital: [['Dijital araştırma'], 11], davranis: [['Sorgulama'], 65] };
GA.specRecommend = () => {
  if (!s) return null;
  const sc = SPEC_FIRST.map((k) => [k, SPEC_HINT[k][0].reduce((a, x) => a + (s.skills?.[x] || 0), 0) / SPEC_HINT[k][1]]).sort((a, b) => b[1] - a[1]);
  return sc[0][1] >= 0.5 && sc[0][1] > sc[1][1] + 0.05 ? sc[0][0] : null;
};
GA.specScreen = function () {
  if (!s || s.spec) return;
  document.getElementById('am-spec')?.remove();
  const rec = GA.specRecommend();
  let pick = rec;
  const m = document.createElement('div');
  m.id = 'am-spec'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); m.setAttribute('aria-labelledby', 'am-spec-h');
  m.innerHTML = `<div class="am-brand"><img src="anamenu/amblem.webp" alt="" aria-hidden="true"><span>Gerçeğin<br>Anatomisi</span></div>
    <section class="am-sp-panel"><div class="tag">KARİYER · UZMANLIK</div><h2 id="am-spec-h">Uzmanlığını seç</h2><p class="am-sp-sub">İstersen bu seçimi daha sonra yapabilirsin.</p>
      <div class="am-sp-grid">${SPEC_FIRST.map((k) => `<button type="button" class="am-sp-card" data-spk="${k}" aria-pressed="false"><i class="cc-ico" aria-hidden="true">${CC_ICON[k] || ''}</i><b>${esc(SPEC_UI[k].n)}</b><small>${esc(SPEC_UI[k].t)}</small>${k === rec ? '<em class="am-sp-rec">Önerilen</em>' : ''}</button>`).join('')}</div>
      <p class="am-sp-note">${rec ? `İlk dosyadaki çalışmana göre öneri: <b>${esc(SPEC_UI[rec].n)}</b>. Seçim tamamen senin.` : 'Her alan farklı bir araştırma yöntemini güçlendirir. Seçim tamamen senin.'}</p>
      <div class="am-sp-act"><button type="button" data-later>Şimdilik seçme</button><button type="button" class="e1-primary" data-ok>Uzmanlığı onayla →</button></div>
      <p class="am-sp-more">Mantıksal Analiz, Stratejik Araştırma ve Finansal Araştırma kariyerinin ilerleyen aşamalarında açılır.</p></section>
    <aside class="am-sp-side"><div class="am-pframe"><img src="${playerArt()}" alt="${esc(s.name)}"></div><div class="am-sp-info" aria-live="polite"></div></aside>`;
  document.body.append(m);
  const info = m.querySelector('.am-sp-info'), ok = m.querySelector('[data-ok]');
  const show = () => {
    m.querySelectorAll('[data-spk]').forEach((b) => { const on = b.dataset.spk === pick; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    ok.disabled = !pick;
    info.innerHTML = pick ? `<h3>${esc(SPEC_UI[pick].n)}</h3><ul>${SPEC_UI[pick].p.map((x) => `<li>${esc(x)}</li>`).join('')}</ul><small>Uzmanlık seçimin davaları kilitlemez.</small>`
      : '<h3>Bir alan seç</h3><p>Seçtiğin alanın sana neler kazandırdığı burada görünür.</p><small>Uzmanlık seçimin davaları kilitlemez.</small>';
  };
  m.querySelectorAll('[data-spk]').forEach((b) => b.onclick = () => { pick = b.dataset.spk; show(); });
  const close = () => { m.classList.add('out'); setTimeout(() => m.remove(), 250); };
  m.querySelector('[data-later]').onclick = () => { s.career.specOffered = 1; persist(); close(); GA.toast('Uzmanlığını istediğin zaman Dedektif Kariyerim’den seçebilirsin.'); };
  ok.onclick = () => {
    if (!pick || s.spec) return;
    s.spec = pick; s.career.specOffered = 1; persist(); close();
    GA.toast(`Uzmanlık: ${SPEC_UI[pick].n}`); render();
  };
  show();
  requestAnimationFrame(() => m.classList.add('on'));
  (m.querySelector('[data-spk].on') || m.querySelector('[data-spk]'))?.focus({ preventScroll: true });
};
// İlk dosya tamamlanınca bir kez: Demir’in satırı, ardından seçim ekranı
GA.specOffer = function () {
  if (!s || s.spec || !GA.casesDone() || s.career?.specOffered || document.getElementById('am-spec')) return;
  say([[0, 'İlk dosyanı tamamladın. Şimdi nasıl bir araştırmacı olmak istediğine karar verme zamanı.', 'gulumseme']], { id: 'uzmanlik_teklif', done: () => GA.specScreen() });
};
GA.specModal = function (force) {
  if (!s) return;
  if (!s.spec) {
    if (!GA.casesDone()) { GA.toast('Uzmanlık seçimi ilk dosyanı tamamladığında açılır.'); return; }
    GA.specScreen(); return;
  }
  if (!force) return;
  specAsked = true;
  $('#ga-specmodal')?.remove();
  const m = document.createElement('div');
  m.id = 'ga-specmodal';
  const cost = changeCost();
  m.innerHTML = `<div class="ga-modal-card" role="dialog" aria-modal="true"><div class="tag">DEDEKTİF KARİYERİM · UZMANLIK</div>
    <h2>Uzmanlığını değiştir</h2>
    <p>Şu anki uzmanlığın: <b>${esc(GA.specName())}</b>. Değiştirirsen uzmanlık dalındaki yetenekler sıfırlanır ve puanları iade edilir.${cost ? ` Bedel: ${cost} altın.` : ' İlk dava tamamlanana kadar ücretsiz.'}</p>
    <div class="ga-specgrid">${specCards(s.spec, 'data-msp')}</div>
    <div class="e1-actions"><button data-cancel>Vazgeç</button></div></div>`;
  document.body.append(m);
  m.querySelector('[data-cancel]').onclick = () => m.remove();
  m.querySelectorAll('[data-msp]').forEach((b) => b.onclick = () => {
    const k = b.dataset.msp;
    if (k === s.spec) { m.remove(); return; }
    if (!specOpen(k)) return;
    if (cost && s.gold < cost) { GA.toast('Uzmanlık değiştirmek için altının yetersiz.', 'warn'); return; }
    if (cost) s.gold -= cost; s.career.specChanges++; s.career.nodes = s.career.nodes.filter((id) => !NODE[id].spec);
    s.spec = k; persist(); m.remove();
    GA.toast(`Uzmanlık: ${D.SPECS[k].name}`);
    render();
  });
};
const changeCost = () => (GA.casesDone() ? 200 : 0);

// ---------------------------------------------------------------------------
// 7) DEDEKTİF KARİYERİM (Akademi + Kariyer)
// ---------------------------------------------------------------------------
const CTABS = [['profil', 'Kariyer profili'], ['rutbe', 'Rütbe ve seviye'], ['uzmanlik', 'Uzmanlık alanı'], ['agac', 'Yetenek ağacı'], ['egitim', 'Eğitimler ve sınavlar'], ['sertifika', 'Sertifikalar'], ['rozet', 'Başarılar ve rozetler'], ['davalar', 'Tamamlanan davalar'], ['performans', 'Mesleki performans'], ['ekip', 'Ekip ilişkileri']];
GA.ctab = 'profil';
const BADGES = [
  { id: 'ilk-sorusturma', name: 'İlk Soruşturma', desc: 'İlk davanı tamamla.', auto: () => GA.casesDone() >= 1 },
  { id: 'ilk-dosyam', name: 'İlk Dosyam', desc: 'Kimsenin Görmediği Adam’ı çöz (Bölüm 01).' },
  { id: 'ilk-buyuk-dava', name: 'İlk Büyük Dava', desc: 'Yalıdaki Ölüm’ü çöz.' },
  { id: 'ustun-arastirmaci', name: 'Üstün Araştırmacı', desc: 'Bir davayı 85 ve üzeri puanla bitir.', auto: () => Object.values(s.career.cases).some((c) => (c.score || 0) >= 85) },
  { id: 'ilk-sertifika', name: 'Belgeli', desc: 'İlk sertifikanı al.', auto: () => s.career.certs.length >= 1 },
  { id: 'akademisyen', name: 'Akademisyen', desc: 'Dört sertifika topla.', auto: () => s.career.certs.length >= 4 },
  { id: 'ekip-dostu', name: 'Ekibin Bir Parçası', desc: 'Bütün ekip üyeleriyle ilişkiyi 30’a çıkar.', auto: () => D.TEAM.every((t) => (s.team.rel[t.key] || 0) >= 30) },
  { id: 'kara-arsiv', name: 'Kara Arşiv', desc: 'Sezonun gizli dosyasına ilk izi ekle.', auto: () => s.season.clues.length >= 1 },
  { id: 'uzman', name: 'Uzman', desc: 'Uzmanlık sertifikasını al.', auto: () => GA.hasSpecCert() },
];
GA.BADGES = BADGES;
function trainingOpen(t) {
  if (t.open.level && GA.level() < t.open.level) return `Seviye ${t.open.level} gerekir`;
  if (t.open.unlock && !(s.academyUnlocks || []).includes(t.open.unlock)) return 'Yalıdaki Ölüm tamamlanınca açılır';
  if (t.open.spec && !s.spec) return 'Önce bir uzmanlık seç';
  return '';
}
// İkincil alanlar: seviye 6’da 1, 10’da 2 yuva. Ana uzmanlığa ve dalına dokunmaz.
function secondHtml() {
  const sec = (s.career.second || []).filter((k) => k !== s.spec), n = GA.secondSlots();
  const pick = n > sec.length ? `<div class="ga-second-pick">${Object.entries(D.SPECS).filter(([k]) => k !== s.spec && !sec.includes(k)).map(([k, v]) => `<button onclick="GA.pickSecond('${k}');render()"><b>${esc(v.short)}</b><small>${esc(v.perks[0])}</small></button>`).join('')}</div>` : '';
  return `<section class="ga-second"><h4>İkincil yetenekler</h4><p><small>Seviye 6’da bir, seviye 10’da ikinci ikincil alan açılır. İkincil alan o uzmanlığın tek bir hafif yeteneğini ve dalının ilk düğümünü verir; ana uzmanlığın değişmez. Seçim kalıcıdır.</small></p>
    ${sec.length ? `<ul>${sec.map((k) => `<li><b>${esc(D.SPECS[k].short)}</b> · ${esc(D.SPECS[k].perks[0])} · ${esc(D.TREES[k][0].name)}</li>`).join('')}</ul>` : ''}
    ${n === 0 ? '<p class="ga-note">İlk ikincil yuva seviye 6’da açılır.</p>' : pick ? `<p><b>${n - sec.length}</b> boş yuvan var:</p>${pick}` : ''}</section>`;
}
function careerView() {
  const tab = GA.ctab;
  const lv = GA.level(), xpIn = (s.xp || 0) % 100;
  let body = '';
  if (tab === 'profil') {
    body = `<div class="ga-prof"><img src="${playerArt()}" alt="Araştırmacı portresi"><div><div class="tag">ÖZEL SORUŞTURMALAR DAİRESİ · SİCİL ${esc(s.id || '')}</div><h3>${esc(s.name)}</h3>
      <p><b>${esc(GA.rank())}</b> · Seviye ${lv} · ${esc(GA.specName())}</p><progress max="100" value="${xpIn}"></progress><small>${s.xp || 0} XP · sonraki seviyeye ${100 - xpIn} XP</small>
      <div class="ga-stats">${[['Tamamlanan dava', GA.casesDone()], ['Sertifika', s.career.certs.length], ['Rozet', s.badges.length], ['Yetenek puanı', GA.pointsFree()], ['Altın', s.gold], ['Kriminal kredi', s.credit]].map(([a, b]) => `<div><strong>${b}</strong>${a}</div>`).join('')}</div>
      ${s.spec ? '' : GA.casesDone() ? '<button class="e1-primary" onclick="GA.specModal()">Uzmanlık alanını seç</button>' : '<p class="ga-note">Uzmanlık seçimi ilk dosyanı tamamladığında açılır.</p>'}</div></div>
      <p class="ga-note">Eğitimler, davalar ve ekip görevleri aynı deneyim havuzunu besler. Seviye ve sertifikalar yetenek puanı, rütbe için ise seviye + sertifika + dava birlikte gerekir.</p>`;
  } else if (tab === 'rutbe') {
    const r = GA.rankIndex();
    body = `<p>Seviye ${lv} · ${s.xp || 0} XP · ${s.career.certs.length} sertifika · ${GA.casesDone()} dava</p><ol class="ga-ranks">${D.RANKS.map((k, i) => `<li class="${i === r ? 'on' : i < r ? 'done' : ''}"><b>${esc(k.name)}</b><small>Seviye ${k.level} · ${k.certs} sertifika · ${k.cases} dava${k.specCert ? ' · uzmanlık sertifikası' : ''}</small></li>`).join('')}</ol>`;
  } else if (tab === 'uzmanlik') {
    const sp = D.SPECS[s.spec];
    body = sp ? `<h3>${esc(sp.name)}</h3><p>${esc(sp.desc)}</p><ul>${sp.perks.map((p) => `<li>${esc(p)}</li>`).join('')}</ul>
      <p class="ga-note">Etkin değerler: laboratuvar ×${GA.mul('lab').toFixed(2)} · dijital ×${GA.mul('digital').toFixed(2)} · mali ×${GA.mul('finance').toFixed(2)} süre · ücretsiz ipucu havuzu ${GA.sum('freeHints')}</p>
      ${secondHtml()}
      <button onclick="GA.specModal(true)">Uzmanlığı değiştir${changeCost() ? ` (${changeCost()} altın)` : ' (ücretsiz)'}</button>`
      : GA.casesDone() ? `<p>Henüz bir uzmanlık seçmedin. Seçmemek hiçbir davayı, delili ya da hikâye içeriğini kilitlemez.</p><button class="e1-primary" onclick="GA.specModal()">Uzmanlık seç</button>`
        : '<p>Uzmanlık seçimi ilk dosyanı tamamladığında açılır. O zamana kadar bütün araştırma yöntemleri herkese açık.</p>';
  } else if (tab === 'agac') {
    const branch = (title, list, sp) => `<section class="ga-branch"><h3>${esc(title)}</h3><div class="ga-nodes">${list.map((n) => {
      const own = s.career.nodes.includes(n.id), why = nodeBlock(n, sp);
      return `<article class="ga-node t${n.tier}${own ? ' own' : ''}"><small>Kademe ${n.tier} · ${n.cost} puan</small><b>${esc(n.name)}</b><p>${esc(n.desc)}</p>${own ? '<span class="e1-okline">Açık</span>' : `<button ${why ? 'disabled' : ''} onclick="GA.buyNode('${n.id}')">${why || 'Aç'}</button>`}</article>`;
    }).join('')}</div></section>`;
    body = `<p><b>${GA.pointsFree()}</b> yetenek puanın var (toplam ${GA.pointsTotal()}: her seviye ve her sertifika 1 puan).</p>${branch('Ortak dal', D.TREE_COMMON, null)}${s.spec ? branch(D.SPECS[s.spec].name, D.TREES[s.spec], s.spec) : '<p>Uzmanlık dalı, uzmanlık seçince açılır.</p>'}`;
  } else if (tab === 'egitim') {
    body = `<div class="ga-trainings">${D.TRAININGS.map((t) => {
      const lock = trainingOpen(t), cert = s.career.certs.includes(t.id), best = s.career.exams[t.id];
      return `<article class="${cert ? 'ok' : ''}"><small>${t.skill ? esc(t.skill) : 'Uzmanlık'} · ${esc(D.TEAM[t.teacher].name)}</small><b>${esc(t.spec && s.spec ? `${D.SPECS[s.spec].short}: ${t.title}` : t.title)}</b>
        <p>${cert ? `Sertifika alındı · en iyi sonuç ${best}/3` : best != null ? `Son deneme ${best}/3 · yeniden dene` : '3 kısa ders · 3 soruluk sınav · en az 2 doğru'}</p>
        ${lock ? `<button disabled>${esc(lock)}</button>` : `<button class="${cert ? '' : 'e1-primary'}" onclick="GA.trainingStart('${t.id}')">${cert ? 'Tekrar çalış' : 'Eğitime başla'}</button>`}</article>`;
    }).join('')}</div>
    <h3>Uygulamalar</h3><p><small>Akademinin kısa uygulamaları; deneyim ve beceri kazandırır.</small></p><div class="ga-trainings">${tasks.map((t, i) => `<article class="${(s.done || []).includes(i) ? 'ok' : ''}"><small>${esc(t[1])}</small><b>${esc(t[0])}</b><p>${(s.done || []).includes(i) ? 'Tamamlandı' : '25 XP · 20 altın'}</p><button onclick="lesson(${i})">${(s.done || []).includes(i) ? 'Tekrar uygula' : 'Uygula'}</button></article>`).join('')}</div>`;
  } else if (tab === 'sertifika') {
    const list = s.career.certs.map((id) => D.TRAININGS.find((t) => t.id === id)).filter(Boolean);
    body = list.length ? `<div class="ga-certs">${list.map((t) => `<article><div class="ga-seal">ÖSD</div><b>${esc(t.spec ? `${GA.specName()} Sertifikası` : t.title)}</b><small>${esc(s.name)} · sınav ${s.career.exams[t.id]}/3</small></article>`).join('')}</div>` : '<p>Henüz sertifikan yok. Eğitimler bölümünden bir sınava gir.</p>';
  } else if (tab === 'rozet') {
    body = `<div class="ga-badges">${BADGES.map((b) => `<article class="${s.badges.includes(b.id) ? 'on' : ''}"><span class="e1-badge small"><span>${esc(b.name)}</span></span><small>${esc(b.desc)}</small></article>`).join('')}</div>`;
  } else if (tab === 'davalar') {
    body = `<div class="ga-cases">${D.SEASON.map((c, i) => { const r = s.career.cases[i], done = s.completedCases.includes('0:' + i); return `<article class="${done ? 'ok' : ''}"><small>${String(i + 1).padStart(2, '0')} · ${esc(c.d)} · ${esc(D.CASE_TYPES[c.type].name)}</small><b>${esc(c.t)}</b><p>${done ? `${esc(r?.grade || 'Tamamlandı')}${r?.score != null ? ` · ${r.score} puan` : ''}` : statusText(i)}</p></article>`; }).join('')}</div>`;
  } else if (tab === 'performans') {
    const cs = Object.values(s.career.cases);
    const avg = cs.filter((c) => c.score != null).reduce((a, c, _, arr) => a + c.score / arr.length, 0);
    const max = Math.max(50, ...D.SKILLS.map((k) => s.skills?.[k] || 0));
    body = `<div class="ga-stats">${[['Tamamlanan dava', cs.length], ['Ortalama puan', cs.length ? Math.round(avg) : '—'], ['Kullanılan ipucu', cs.reduce((a, c) => a + (c.hints || 0), 0)], ['Yanlış çıkarım', cs.reduce((a, c) => a + (c.wrong || 0), 0)], ['Kaydedilen çelişki', cs.reduce((a, c) => a + (c.contra || 0), 0)], ['Geçilen sınav', s.career.certs.length]].map(([a, b]) => `<div><strong>${b}</strong>${a}</div>`).join('')}</div>
      <h3>Beceriler</h3>${D.SKILLS.map((k) => `<p class="ga-skill"><span>${k}${D.SPECS[s.spec]?.skill === k ? ' <small>uzmanlık</small>' : ''}</span><progress max="${max}" value="${s.skills?.[k] || 0}"></progress><b>${s.skills?.[k] || 0}</b></p>`).join('')}`;
  } else if (tab === 'ekip') {
    body = `<div class="ga-teamrel">${D.TEAM.map((t, i) => { const r = s.team.rel[t.key] || 0, ch = t.chapters.filter((_, j) => s.team.chapters.includes(t.key + j)).length; return `<article><img src="${A.portraits[i]}" alt=""><div><b>${esc(t.name)}</b><small>${esc(t.trait)}</small><progress max="100" value="${r}"></progress><small>İlişki ${r} · açılan anı ${ch}/${t.chapters.length} · kişisel görev ${s.team.tasks[t.task.id] ? '✓' : '—'}</small><button onclick="go('team');setTimeout(()=>meet(${i}),60)">Konuş</button></div></article>`; }).join('')}</div>
      <h3>Ekip sohbetleri</h3>${D.BANTER.filter((b) => s.team.banter.includes(b.id)).map((b) => `<button onclick="GA.playBanter('${b.id}')">${esc(b.title)}</button>`).join(' ') || '<p><small>Henüz dinlenen sohbet yok. Merkezde “Ekip sohbeti” düğmesine bak.</small></p>'}`;
  }
  return `<section class="ga-career"><header><div><div class="tag">DEDEKTİF KARİYERİM</div><h2>${esc(CTABS.find((x) => x[0] === tab)[1])}</h2></div><span>${esc(GA.rank())} · Sv. ${lv}</span></header>
    <nav class="ga-ctabs">${CTABS.map(([k, n]) => `<button class="${k === tab ? 'on' : ''}" onclick="GA.ctab='${k}';render()">${n}</button>`).join('')}</nav><div class="ga-cbody">${body}</div></section>`;
}
function nodeBlock(n, sp) {
  if (sp && sp !== s.spec) return 'Uzmanlık dalı';
  const branch = sp ? D.TREES[sp] : D.TREE_COMMON;
  if (n.tier > 1 && !branch.some((x) => x.tier === n.tier - 1 && s.career.nodes.includes(x.id))) return `Önce kademe ${n.tier - 1}`;
  if (GA.pointsFree() < n.cost) return `${n.cost} puan gerekir`;
  return '';
}
GA.buyNode = function (id) {
  const n = NODE[id];
  if (!n || s.career.nodes.includes(id) || nodeBlock(n, n.spec)) return false;
  s.career.nodes.push(id); persist();
  GA.toast(`Yetenek açıldı: ${n.name}`);
  render();
  return true;
};
// Eğitim: 3 ders kartı → 3 soruluk sınav
GA.trainingStart = function (id) {
  const t = D.TRAININGS.find((x) => x.id === id);
  if (!t || trainingOpen(t)) return;
  let step = 0, ans = [];
  const m = document.createElement('div');
  m.id = 'ga-train';
  document.body.append(m);
  const close = () => m.remove();
  const draw = () => {
    let inner;
    if (step < t.cards.length) inner = `<p class="ga-lesson">${esc(t.cards[step])}</p><div class="e1-actions"><button class="e1-primary" data-go>${step < t.cards.length - 1 ? 'Sonraki' : 'Sınava geç'}</button></div><small>Ders ${step + 1}/${t.cards.length}</small>`;
    else if (step < t.cards.length + t.exam.length) {
      const [q, opts] = t.exam[step - t.cards.length];
      inner = `<p><b>Soru ${step - t.cards.length + 1}/3 · ${esc(q)}</b></p>${opts.map((o, j) => `<button class="e1-opt" data-o="${j}">${esc(o)}</button>`).join('')}`;
    } else {
      const score = ans.filter((a, j) => a === t.exam[j][2]).length, pass = score >= 2;
      const first = pass && !s.career.certs.includes(t.id);
      s.career.exams[t.id] = Math.max(score, s.career.exams[t.id] || 0);
      if (first) { s.career.certs.push(t.id); GA.addXp(40, t.skill || D.SPECS[s.spec]?.skill, 8); GA.rel(t.teacher, 5); }
      persist();
      inner = `<h3>${pass ? 'Sınav geçildi' : 'Sınav geçilemedi'} · ${score}/3</h3>
        ${t.exam.map(([q, opts, a], j) => `<p class="${ans[j] === a ? 'e1-okline' : 'ga-bad'}">${esc(q)}<br><small>Doğru cevap: ${esc(opts[a])}</small></p>`).join('')}
        <p>${first ? 'Sertifika kazandın: +1 yetenek puanı, deneyim ve rütbe koşulu.' : pass ? 'Bu sertifikaya zaten sahipsin.' : 'En az 2 doğru gerekiyor. Dersleri tekrar okuyup yeniden dene; deneme sayısı sınırsız.'}</p>
        <div class="e1-actions"><button class="e1-primary" data-close>Kapat</button>${pass ? '' : '<button data-retry>Yeniden dene</button>'}</div>`;
    }
    m.innerHTML = `<div class="ga-modal-card" role="dialog" aria-modal="true"><button class="e1-x" data-close aria-label="Kapat">×</button><div class="tag">EĞİTİM · ${esc(D.TEAM[t.teacher].name.toUpperCase())}</div><h2>${esc(t.title)}</h2>${inner}</div>`;
    m.querySelectorAll('[data-close]').forEach((b) => b.onclick = () => { close(); render(); });
    m.querySelector('[data-go]')?.addEventListener('click', () => { step++; draw(); });
    m.querySelector('[data-retry]')?.addEventListener('click', () => { step = 0; ans = []; draw(); });
    m.querySelectorAll('[data-o]').forEach((b) => b.onclick = () => { ans.push(+b.dataset.o); step++; draw(); });
  };
  draw();
};

// ---------------------------------------------------------------------------
// 8) SEZON HARİTASI ve KARA ARŞİV
// ---------------------------------------------------------------------------
GA.caseUnlocked = (j) => j === 0 || s.completedCases.includes('0:' + (j - 1)) || GA.EARLY_ACCESS.includes(j);
function statusText(j) {
  const c = D.SEASON[j];
  if (s?.completedCases.includes('0:' + j)) return 'Tamamlandı';
  if (!GA.caseUnlocked(j)) return 'Kilitli';
  if (GA.episodes[j]) return GA.EARLY_ACCESS.includes(j) && j > 0 && !s.completedCases.includes('0:' + (j - 1)) ? 'Oynanabilir · erken erişim' : 'Oynanabilir';
  return c.status === 'tasarim' ? 'Yapım aşamasında' : 'Planlandı';
}
GA.caseStatus = statusText;
window.caseSelect23 = function (j) {
  const el = document.getElementById('caseinfo23');
  if (!el) return;
  const c = D.SEASON[j], T = D.CASE_TYPES[c.type];
  document.querySelectorAll('.casepin23').forEach((b, i) => b.classList.toggle('active', i === j));
  if (GA.episodes[j] && GA.caseUnlocked(j)) { GA.episodes[j].select(el); return; }
  const open = GA.caseUnlocked(j);
  el.innerHTML = `<div class="ga-caseinfo"><small>SEZON 1 · BÖLÜM ${String(j + 1).padStart(2, '0')} · ${esc(c.d.toUpperCase())}</small><h3>${esc(c.t)}</h3>
    <p><b>${esc(T.name)}</b> · hedef ${T.min[0]}–${T.min[1]} dk aktif oynanış${c.arc ? ` · ${esc(c.arc)}` : ''}</p>
    ${open || c.status === 'tasarim' ? `<p>${esc(c.sum)}</p><p><small>Öğrettikleri: ${esc(c.teach)}</small></p>` : ''}
    <p class="ga-note">${open ? (c.status === 'tasarim' ? 'Bu bölümün tasarımı hazır; oynanabilir içeriği henüz yapım aşamasında. ' + (GA.EARLY_ACCESS.length ? `Geliştirme sürümünde Bölüm ${String(GA.EARLY_ACCESS[0] + 1).padStart(2, '0')} erken erişimle oynanabilir.` : '') : 'Bu bölüm planlandı; içerik henüz yapılmadı.') : 'Önce önceki bölümü tamamla.'}</p></div>`;
  el.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
};
function decorateMap() {
  if (mapLevel23 !== 1) return;
  document.querySelectorAll('.casegrid23 > button').forEach((b, j) => {
    const sp = b.querySelector('span');
    if (sp) sp.textContent = `${D.CASE_TYPES[D.SEASON[j].type].name} · ${statusText(j)}`;
    b.classList.toggle('ga-done', s.completedCases.includes('0:' + j));
    b.classList.toggle('ga-lock', !GA.caseUnlocked(j));
    b.classList.toggle('ga-play', !!GA.episodes[j] && GA.caseUnlocked(j));
  });
  document.querySelectorAll('.casepin23').forEach((b, j) => {
    b.classList.toggle('active', !!GA.episodes[j] && GA.caseUnlocked(j));
    b.classList.toggle('ga-done', s.completedCases.includes('0:' + j));
    b.classList.toggle('ga-lock', !GA.caseUnlocked(j));
  });
  const head = $('.istanbul23 header span');
  if (head) head.textContent = `${GA.casesDone()}/20 tamamlandı · ${GA.EARLY_ACCESS.length ? 'geliştirme sürümü' : ''}`;
}
GA.karaArsivHtml = function () {
  const got = D.CLUES.filter((c) => s.season.clues.includes(c.id));
  return `<section class="ga-kara"><div class="tag">KARA ARŞİV · RAUF TANER’İN KİŞİSEL DOSYASI</div><h3>${got.length ? 'Birbirine bağlanmayı bekleyen izler' : 'Henüz bir iz yok'}</h3>
    <div class="ga-clues">${D.CLUES.map((c) => s.season.clues.includes(c.id) ? `<article><b>${esc(c.name)}</b><small>Bölüm ${String(c.ep).padStart(2, '0')}</small><p>${esc(c.hint)}</p></article>` : '<article class="ga-locked"><b>?</b><small>Kayıp sayfa</small></article>').join('')}</div>
    <p><small>${got.length}/${D.CLUES.length} iz. Bazı izler önemsiz bir eşya ya da sıradan bir ifade gibi görünür; anlamı sezon sonunda ortaya çıkar.</small></p></section>`;
};

// ---------------------------------------------------------------------------
// 9) MEVCUT EKRANLARA BAĞLANTI
// ---------------------------------------------------------------------------
const baseGo = window.go;
window.go = function (p) {
  if (p === 'academy') { GA.ctab = 'egitim'; p = 'career'; }
  else if (p === 'profile') { GA.ctab = 'profil'; p = 'career'; }
  if (p !== 'team') $('#ga-teamcard')?.remove();
  // Başka ekrana geçince süren konuşma ve ses durur (kodun kendi geçişleri hariç)
  if (Q && Q.page !== p && performance.now() - Q.t0 > 400) { GA.audio.clearQueue(); end(); }
  GA.audio.screenChange(p);
  baseGo(p);
};
const baseRender = window.render;
window.render = function () {
  if (s && s.saveVersion !== 28) GA.migrateCore();
  baseRender();
  const m = document.getElementById('main');
  cleanDevText(m);
  m.classList.toggle('ga-career-mode', page === 'career' && !!s);
  // Üst menü: Akademi + Kariyer → Dedektif Kariyerim
  const nav = $('#bar nav');
  if (nav) {
    nav.querySelector(`button[onclick="go('academy')"]`)?.remove();
    const k = nav.querySelector(`button[onclick="go('profile')"]`);
    if (k) { k.textContent = 'Dedektif Kariyerim'; k.setAttribute('onclick', "go('career')"); }
  }
  if (page !== 'create') $('#main')?.classList.remove('cc-v5', 'cc-s2');
  if (page !== 'center') $('#main')?.classList.remove('cc-center');
  if (page === 'create') decorateCreate();
  if (!s) return;
  if (page === 'career') { m.style.backgroundImage = `url('${A.profile}')`; m.innerHTML = careerView(); }
  if (page === 'map') decorateMap();
  if (page === 'settings') decorateSettings();
  if (page === 'center') decorateCenter();
  if (page === 'archive' && !s.e1?.started) m.querySelector('section')?.insertAdjacentHTML('beforeend', GA.karaArsivHtml());
  if (page === 'training') m.querySelectorAll(`button[onclick="go('academy')"]`).forEach((b) => { b.textContent = 'Dedektif Kariyerim'; });
  if (page === 'team') m.querySelectorAll('.team-actions button').forEach((b) => { if (b.getAttribute('onclick') === "go('academy')") b.textContent = 'Eğitimlere git'; });
  if (!['home', 'create'].includes(page) && !s.spec && !specAsked && GA.casesDone() && !s.career.specOffered) { specAsked = true; setTimeout(() => GA.specOffer(), page === 'b1final' ? 4600 : 600); }
  checkProgressToasts();
};
// V4.2: geliştirici araçları yalnız adreste ?dev varken görünür
GA.devMode = () => /[?&]dev\b/.test(location.search);
// V4.2: v26’dan kalan geçici geliştirici metinleri oyuncuya gösterilmez (oyuncu diliyle değiştirilir ya da kaldırılır)
const DEV_TXT = [
  ['Ekipmanlar tanıtım amaçlıdır; olay yeri kullanımı ilk dava ile açılacak.', 'Büyüteç ve UV lambası olay yeri incelemesinde, alttaki araç tepsisinden seçilir.'],
  ['Bu prototip tarayıcıda yerel kayıt kullanır.', 'İlerlemen bu cihazda otomatik olarak kaydedilir.'],
  ['Çevrim içi hesap henüz yok.', ''],
  ['Gerçeğin Anatomisi · Konsept prototip v0.9', 'Gerçeğin Anatomisi'],
];
function cleanDevText(root) {
  if (!root) return;
  const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const hit = [];
  for (let n = tw.nextNode(); n; n = tw.nextNode()) if (DEV_TXT.some(([a]) => n.nodeValue.includes(a))) hit.push(n);
  hit.forEach((n) => {
    DEV_TXT.forEach(([a, b]) => { n.nodeValue = n.nodeValue.replace(a, b); });
    if (!n.nodeValue.trim() && n.parentElement && !n.parentElement.textContent.trim()) n.parentElement.remove();
  });
}
const CTR_ICON = {lab: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3M7.5 14h9"/></svg>',digital: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="12" rx="1.5"/><path d="M8 20h8M12 16v4"/></svg>',interview: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3"/><path d="M3 20a6 6 0 0 1 12 0"/><circle cx="17" cy="9" r="2.5"/><path d="M15.5 14.5A5 5 0 0 1 21 19"/></svg>',archive: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="5" rx="1"/><path d="M5 9v10a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9M10 13h4"/></svg>',office: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M7 11V6a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v5M5 11h14v4H5zM8 15v5M16 15v5M12 15v3"/></svg>'};
function decorateCenter() {
  // V5 merkez: akşam arka planı (yazısız), oda düğmeleri ayrı ve etkileşimli katman
  const stage = $('.center-stage');
  if (stage && !stage.dataset.v5) {
    stage.dataset.v5 = '1'; $('#main').classList.add('cc-center');
    const img = stage.querySelector('img'); if (img) { const old = img.src; img.onerror = () => { img.onerror = null; img.src = old; $('#main').classList.remove('cc-center'); }; img.src = 'oyuncu/merkez_aksam.webp'; }
    stage.querySelectorAll('.room-hotspot').forEach((h) => { const k = (h.getAttribute('onclick') || '').match(/go\('(\w+)'\)/)?.[1]; h.insertAdjacentHTML('afterbegin', `<span class="rh-chip">${CTR_ICON[k] || ''}<span>${esc(h.title || '')}</span></span>`); });
  }
  const foot = $('.center-footer');
  if (!foot) return;
  const n = GA.banterAvail().length;
  if (n) foot.insertAdjacentHTML('beforeend', `<button class="ga-banter" onclick="GA.playBanter()">Ekip sohbeti <b>${n}</b></button>`);
}
function decorateSettings() {
  const sec = $('#main section');
  if (!sec) return;
  const sel = (k, opts) => `<select data-ds="${k}">${opts.map(([v, n]) => `<option value="${v}" ${String(dset[k]) === String(v) ? 'selected' : ''}>${n}</option>`).join('')}</select>`;
  // V4.2: etkileşim sesleri varsayılan açık; v26 onay kutusu yalnız açıkça '1' olunca işaretliydi
  const snd = sec.querySelector('input[type=checkbox][onchange*="ga-sound"]'); if (snd) snd.checked = gaStorage.getItem('ga-sound') !== '0';
  const AUc = GA.audio;
  const n = [...AUc.reg.byId.values()].filter((e) => AUc.playable(e)).length, total = AUc.reg.byId.size;
  sec.insertAdjacentHTML('beforeend', `<h3>Ses ve altyazı</h3>
    <label><input type="checkbox" data-ds="musicOn" ${dset.musicOn !== false ? 'checked' : ''}> Arka plan müziği açık <small>· kapatınca ses düzeyi korunur</small></label>
    <div class="ga-mixer">${AUc.CHANNELS.map(([k, name]) => `<label><span>${name}</span><input type="range" min="0" max="1" step="0.05" data-ds="${k}" value="${dset[k]}"><output>${Math.round(dset[k] * 100)}</output></label>`).join('')}</div>
    <label><input type="checkbox" data-ds="subtitles" ${dset.subtitles ? 'checked' : ''}> Altyazılar</label>
    <label>Seslendirme ${sel('source', [['dosya', 'Seslendirme dosyaları (dosya yoksa altyazı)'], ['kapali', 'Kapalı (yalnızca altyazı)']])}</label>
    <p><small>Oyun yalnızca önceden hazırlanmış ses dosyalarını çalar; ses üretmez ve robotik sentez ses kullanmaz. Kayıt defterindeki ${total} replikten ${n} tanesinin ses dosyası var${n ? '' : ' (seslendirme henüz yapılmadı; konuşmalar altyazıyla oynar)'}. Karakter konuşurken müzik ve ortam sesi otomatik kısılır.</small></p>
    <label><input type="checkbox" data-typefx ${dset.speed !== 'aninda' ? 'checked' : ''}> Yazı efekti (daktilo) <small>· açıkken metne dokununca cümle hemen tamamlanır</small></label>
    <label>Yazı animasyonu hızı ${sel('speed', [['yavas', 'Yavaş'], ['normal', 'Normal'], ['hizli', 'Hızlı'], ['aninda', 'Anında']])}</label>
    <p><small>Ses dosyası olan repliklerde yazı, sesle birlikte ilerler.</small></p>
    <label><input type="checkbox" data-ds="auto" ${dset.auto ? 'checked' : ''}> Konuşmalar otomatik ilerlesin</label>
    <label>Otomatik bekleme <input type="range" min="0.5" max="4" step="0.5" data-ds="autoDelay" value="${dset.autoDelay}"> <output>${dset.autoDelay} sn</output></label>
    ${window.OYUNCU ? `<h3>Dedektif görünümü</h3>${OYUNCU.settingsHtml()}<p><small>Eller, kollar ve omuz kariyerde seçtiğin görünümden gelir (${esc(OYUNCU.profile().kiyafetAd)}). Kapatmak oynanışı değiştirmez.</small></p>` : ''}
    <div class="e1-actions"><button onclick="GA.showLog()">Konuşma geçmişi</button>${GA.devMode() ? `<button onclick="GA.studio && GA.studio.open('karakter')">Seslendirme stüdyosu (geliştirici)</button>` : ''}</div>`);
  const fx = sec.querySelector('[data-typefx]'), spSel = sec.querySelector('select[data-ds="speed"]');
  fx?.addEventListener('change', () => {
    if (fx.checked) dset.speed = dset.speedOn && dset.speedOn !== 'aninda' ? dset.speedOn : 'normal';
    else { if (dset.speed !== 'aninda') dset.speedOn = dset.speed; dset.speed = 'aninda'; }
    if (spSel) spSel.value = dset.speed; GA.saveDset();
  });
  spSel?.addEventListener('change', () => { if (fx) fx.checked = spSel.value !== 'aninda'; });
  sec.querySelectorAll('[data-ds]').forEach((el) => el.addEventListener(el.type === 'range' ? 'input' : 'change', () => {
    const k = el.dataset.ds;
    dset[k] = el.type === 'checkbox' ? el.checked : el.type === 'range' ? Number(el.value) : el.value;
    GA.saveDset();
    if (k === 'musicOn' && !el.checked) GA.audio?.bg?.music?.pause();
    const o = el.nextElementSibling;
    if (o && o.tagName === 'OUTPUT') o.textContent = k === 'autoDelay' ? el.value + ' sn' : Math.round(el.value * 100);
  }));
}
// Tablet başlığı: dosya numarası yeni bölüm sırasıyla
const baseTablet = window.openTablet;
window.openTablet = function (tab) {
  baseTablet(tab);
  const h = $('#caseTablet .tablet-head small');
  if (h && GA.activeCase() === 'e1') h.textContent = `ÖZEL SORUŞTURMALAR DAİRESİ · DOSYA ${String(SARIYER + 1).padStart(3, '0')}`;
};
})();
