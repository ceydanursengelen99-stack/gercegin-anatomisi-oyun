// ============================================================================
// GERÇEĞİN ANATOMİSİ · BÖLÜM 01 — ANALİTİK ZİHİN
// Saf mantık window.B1_ZIHIN içinde (node ile test edilir); arayüz yalnızca
// tarayıcıda, window.b1._k üzerinden çalışır.
// ============================================================================
(function () {
'use strict';
const Z = window.B1_ZIHIN = {};
const D = window.B1_DATA;

// --- Kayıt göçü (v2/v3 → v4). Saf ve idempotent; hiçbir alanı silmez, yalnızca ekler.
// Eski kayıtta bulunmuş her bulgu, onu veren etkileşimi ve gözlemi tamamlanmış sayar.
const OBS_FROM = (c) => {
  const has = (k) => (c.ev || []).includes(k), det = (k) => (c.details || []).includes(k), fl = (k) => (c.flags || []).includes(k);
  const L2 = !!c.lab?.L2?.read, D1 = !!c.jobs?.D1?.read;
  return {
    fis0724: has('cuzdan'), kimlik2005: has('cuzdan'), fotoArka: has('foto'), ikiYazi: has('foto') && det('foto'),
    siseEtiket: has('sise') && det('sise'), siseIz: L2, merdivenKan: fl('merdiven'), kumasDugme: has('kumas'),
    esikUV: fl('esik'), izler: fl('surukleme'), etiketHH: has('anahtar'), takvim18: fl('takvim'), rafBosluk: fl('radyo'),
    defterListe: has('defter') && det('defter'), makbuzYazi: fl('kira'), yaziEslesme: false,
    cam0741: D1, pos0758: D1, cam0840: D1,
  };
};
function stepDone(c, objId, st, known) {
  if (st.ev) return (c.ev || []).includes(st.ev);
  if (st.obs) return known.includes(st.obs);
  if (st.victim) return !!c.victim;
  if (objId === 'kilit') return (c.flags || []).includes('kira') && (c.areas || []).includes('depo');
  return false;
}
// Onarım: delili çantada olduğu hâlde incelemesi o delilin adımına gelmemiş nesne (eski/yarım kayıt).
// Delil artık sahnede olmadığı için o adıma kadar her şey yapılmış sayılır; aradaki gözlemler (ör. şişedeki
// etiket) kayda geçer. Böylece görev “şişeyi topla” diye takılı kalmaz. Delil yoksa hiçbir şeye dokunmaz.
function healTaken(c) {
  for (const [id, x] of Object.entries(D.X)) {
    const r = c.x[id]; if (!r || r.done || x.free) continue;
    const i = x.steps.reduce((m, st, k) => (st.ev && (c.ev || []).includes(st.ev) ? k : m), -1);
    if (i < (r.at || 0)) continue;
    x.steps.slice(r.at || 0, i).forEach((st) => { if (st.obs && D.OBS[st.obs] && !c.obs.includes(st.obs)) c.obs.push(st.obs); });
    r.at = i + 1; if (r.at >= x.steps.length) r.done = true;
  }
}
Z.heal = (c) => { if (c?.x) healTaken(c); };
Z.migrateV4 = function (c) {
  if (!c.obs) c.obs = [];
  // Çıkarım yalnız eski (v<4) kayıtta yapılır; v4 kaydında durum zaten adım adım tutulur
  if (c.v >= 4) {
    if (!c.x) c.x = {};
    for (const id of Object.keys(D.X)) if (!c.x[id]) c.x[id] = { at: 0, done: false };
    healTaken(c);
    if (!c.mind) c.mind = { links: [], assume: { sarhos: 'sari' }, theory: {}, hand: false };
    ['alt', 'elim', 'flag'].forEach((k) => { if (!c.mind[k]) c.mind[k] = {}; }); // V4.1: olası/elenen teoriler, davranış işaretleri
    if (c.started && !(c.tools || []).length) c.tools = ['buyutec', 'uv'];
    return c;
  }
  const from = OBS_FROM(c);
  Object.keys(D.OBS).forEach((k) => { if (from[k] && !c.obs.includes(k)) c.obs.push(k); });
  if (!c.x) c.x = {};
  for (const [id, x] of Object.entries(D.X)) {
    const cur = c.x[id] || { at: 0, done: false };
    const sat = x.steps.map((st) => stepDone(c, id, st, c.obs));
    // Kendisi bulgu vermeyen adım (aç/kaldır/şifre), sonraki bir adım tamamlanmışsa tamamlanmış sayılır
    for (let i = sat.length - 2; i >= 0; i--) if (sat[i + 1] && !x.steps[i].ev && !x.steps[i].obs) sat[i] = true;
    const first = sat.indexOf(false), at = first < 0 ? x.steps.length : first;
    c.x[id] = { at: Math.max(cur.at, at), done: cur.done || first < 0 };
  }
  if (!c.mind) c.mind = { links: [], assume: {}, theory: {}, hand: false };
  if (!c.contra) c.contra = [];
  if (c.puz?.p4) ['m2', 'm3'].forEach((q) => { if (!c.contra.includes(q)) c.contra.push(q); });
  c.contra.forEach((q) => { if (!c.mind.links.includes(q)) c.mind.links.push(q); });
  ['alt', 'elim', 'flag'].forEach((k) => { if (!c.mind[k]) c.mind[k] = {}; });
  if (!c.mind.assume.sarhos) c.mind.assume.sarhos = c.lab?.L2?.read || c.adli?.read ? 'curuk' : 'sari';
  if (!c.tools) c.tools = c.started ? ['buyutec', 'uv'] : [];
  c.v = 4;
  return c;
};
// --- İnceleme adımları: saf durum geçişleri (sahne içi inceleme katmanı bunları kullanır)
// stepOf: sıradaki adımın sırası; bitmişse -1. advance: yalnızca beklenen adım ilerler ('next' | 'done' | 'stale').
// Serbest sıralı incelemede yapılmış adımlar (eski kayıtta: sıradaki adımdan öncekilerin hepsi)
Z.got = (c, id) => { const r = c.x?.[id], st = D.X[id]?.steps || []; if (!r) return []; if (r.done) return st.map((s) => s.id); return Array.isArray(r.got) ? r.got.slice() : st.slice(0, r.at || 0).map((s) => s.id); };
// Şu an yapılabilecek adımlar: sıralıda yalnız sıradaki, serbestte kalanların hepsi
Z.open = (c, id) => { const at = Z.stepOf(c, id), st = D.X[id]?.steps || []; if (at < 0) return []; if (!D.X[id].free) return [st[at]]; const g = Z.got(c, id); return st.filter((s) => !g.includes(s.id)); };
Z.stepOf = (c, id) => { const r = c.x?.[id]; return r?.done ? -1 : (r?.at || 0); };
Z.advance = function (c, id, stepId) {
  const steps = D.X[id].steps;
  if (!c.x) c.x = {};
  const r = c.x[id] || (c.x[id] = { at: 0, done: false });
  // GDD V5 · A3: serbest sıralı incelemede (free) kalan adımların hepsi kabul edilir; at = ilk yapılmamış adım
  if (D.X[id].free) {
    if (r.done) return 'stale';
    const got = Z.got(c, id);
    if (got.includes(stepId) || !steps.some((s) => s.id === stepId)) return 'stale';
    got.push(stepId); r.got = got;
    const first = steps.findIndex((s) => !got.includes(s.id));
    if (first < 0) { r.at = steps.length; r.done = true; return 'done'; }
    r.at = first; return 'next';
  }
  if (r.done || steps[r.at]?.id !== stepId) return 'stale';
  r.at++;
  if (r.at >= steps.length) { r.done = true; return 'done'; }
  return 'next';
};

// --- V4.1 görev sistemi: zincirli incelemeler (kurban → cüzdan → fotoğraf) tek iş sayılır.
const chainsOf = (id) => (D.X[id]?.steps || []).filter((st) => st.chain && D.X[st.chain]).map((st) => st.chain);
// Nesne ancak kendi adımları ve bütün alt incelemeleri bitince tamamlanmış sayılır
Z.objDone = (c, id) => !!D.X[id] && Z.stepOf(c, id) < 0 && chainsOf(id).every((k) => Z.objDone(c, k));
// Görev düğmesi yarım kalan işi kaldığı yerden açar: önce nesnenin kendisi, sonra zincirdeki ilk yarım alt inceleme
Z.resume = function (c, id) {
  if (!D.X[id] || Z.stepOf(c, id) >= 0) return id;
  for (const k of chainsOf(id)) if (!Z.objDone(c, k)) return Z.resume(c, k);
  return id;
};
// Mekân sayaçları: deliller ve zorunlu gözlemler ayrı (isteğe bağlı adımlar sayılmaz)
Z.areaCount = function (c, area) {
  const ids = [], walk = (id) => { if (D.X[id] && !ids.includes(id)) { ids.push(id); chainsOf(id).forEach(walk); } };
  (D.AREAS[area]?.objects || []).forEach((o) => walk(o.id));
  const obs = []; ids.forEach((id) => D.X[id].steps.forEach((st) => { if (!st.opt) [].concat(st.obs || []).forEach((k) => { if (!obs.includes(k)) obs.push(k); }); }));
  const ev = D.EV_ORDER.filter((k) => D.EV[k].area === area);
  return { ev: [ev.filter((k) => (c.ev || []).includes(k)).length, ev.length], obs: [obs.filter((k) => (c.obs || []).includes(k)).length, obs.length] };
};

// --- Analitik Zihin: saf mantık (kartlar, eşleştirme, varsayım, teori)
const M = D.MIND;
const CLAIM_WHO = {};
Object.entries(D.PEOPLE).forEach(([k, P]) => P.q.forEach((q) => { if (q.claim) CLAIM_WHO[q.id] = k; }));
const FACT = {
  L1: (c) => !!c.lab?.L1?.read, L2: (c) => !!c.lab?.L2?.read, AT: (c) => !!c.adli?.read, F1: (c) => !!c.jobs?.F1?.read, D1: (c) => !!c.jobs?.D1?.read,
  p1: (c) => !!c.puz?.p1, p2: (c) => !!c.puz?.p2, p3: (c) => !!c.puz?.p3, mektup: (c) => (c.ev || []).includes('mektup'),
};
// Oyuncunun bildiği bilgi: gözlem ya da doğrulanmış gerçek (önek olmadan da kabul edilir)
const bare = (id) => id.replace(/^[a-z]:/, '');
Z.knows = (c, k) => (c.obs || []).includes(bare(k)) || !!FACT[bare(k)]?.(c);
const askedQ = (c, q) => (c.talk?.[CLAIM_WHO[q]] || []).includes(q);
const ANALIZ = ['L1', 'L2', 'AT', 'F1', 'D1'];
// Koşul: 'o:'/'g:' bilinen bilgi, 'c:' çürütülmüş iddia, 'q:' sorulmuş iddia
const met = (c, k) => k.startsWith('c:') ? (c.contra || []).includes(k.slice(2)) : k.startsWith('q:') ? askedQ(c, k.slice(2)) : Z.knows(c, k);
// Altı kart türü: gercek · iddia · analiz · varsayim · celiski · acik
Z.cards = function (c) {
  const out = [];
  Object.keys(M.claims).forEach((q) => { if (!askedQ(c, q)) return; const cur = (c.contra || []).includes(q); out.push({ id: 'q:' + q, kind: cur ? 'celiski' : 'iddia', who: CLAIM_WHO[q], text: M.claims[q], state: cur ? 'curuk' : null }); });
  Object.entries(M.assume).forEach(([k, a]) => out.push({ id: 'a:' + k, kind: 'varsayim', who: a.by, text: a.text, name: a.name, state: c.mind?.assume?.[k] || 'sari' }));
  (c.obs || []).forEach((k) => {
    if (!D.OBS[k]) return;
    const op = M.open?.[k], acik = !!op && !met(c, op.by);
    out.push({ id: 'o:' + k, kind: acik ? 'acik' : 'gercek', name: D.OBS[k].name, text: D.OBS[k].text, q: acik ? op.q : null, by: acik ? op.by : null, time: D.OBS[k].time || null, cat: D.OBS[k].cat });
  });
  Object.keys(FACT).forEach((k) => { if (FACT[k](c)) out.push({ id: 'g:' + k, kind: ANALIZ.includes(k) ? 'analiz' : 'gercek', name: M.factText[k][0], text: M.factText[k][1], state: 'yesil' }); });
  return out;
};
// Kişi dosyası: kesin bilinenler, iddiaları ve durumları, henüz cevapsız sorular. Hüküm vermez.
Z.person = function (c, k) {
  const P = M.people[k] || { sure: [], missing: [] }, cs = Z.cards(c);
  return {
    sure: P.sure.map((id) => cs.find((x) => x.id === id)).filter((x) => x && x.kind !== 'acik'),
    claims: Object.keys(M.claims).filter((q) => CLAIM_WHO[q] === k && askedQ(c, q)).map((q) => ({ id: q, state: (c.contra || []).includes(q) ? 'celiski' : 'iddia' })),
    missing: P.missing.filter(([, cond]) => !met(c, cond)).map(([t]) => t),
    missingAt: P.missing.filter(([, cond]) => !met(c, cond)).map(([, cond]) => cond),
  };
};
// Eşleştir: bir ifade ile bir bilgi kartı (gözlem ya da gerçek) çelişiyor mu?
Z.link = function (c, a, b) {
  const q = [a, b].find((x) => x.startsWith('q:')), info = [a, b].find((x) => /^[og]:/.test(x));
  if (!q || !info) return { ok: false, msg: 'Bir ifade ile bir bilgi kartını karşılaştır.' };
  const qid = bare(q);
  if (!askedQ(c, qid) || !Z.knows(c, info)) return { ok: false, msg: 'Bu kart henüz elinde değil.' };
  const good = info.startsWith('o:') ? (M.extra[qid] || []).includes(bare(info)) : (M.facts[qid] || []).includes(bare(info));
  return good ? { ok: true, msg: '', claim: qid } : { ok: false, msg: M.near?.[qid + ':' + info] || 'İkisi aynı anı ya da aynı şeyi anlatmıyor. İfadede tam olarak ne iddia ediliyor?' };
};
// Varsayımı sına: dayanaklar yalnız gözlemse sarı kalır; doğrulanmış gerçek gelince çürür
Z.testAssume = function (c, key, basis) {
  const A = M.assume[key], ids = basis.map(bare);
  const rel = ids.some((k) => A.need.includes(k) || A.weak.includes(k));
  if (A.need.every((k) => ids.includes(k) && Z.knows(c, k))) return { state: 'curuk', rel: true, msg: 'Doğrulanmış bir gerçek varsayımı çürüttü.' };
  if (rel) return { state: 'sari', rel: true, msg: 'Şüphe uyandırıyor ama kanıtlamıyor: dayanak zayıf. Kesinlik için doğrulanmış bir sonuç gerekir.' };
  return { state: c.mind?.assume?.[key] || 'sari', rel: false, msg: 'Bu bilgi varsayımla ilgili değil.' };
};
// Teori: oyuncunun seçtiği cevaplardan bildikleriyle çelişenler (yalnız soru kimliği)
Z.conflicts = (c) => Object.entries(c.mind?.theory || {}).filter(([q, opt]) => (M.theories[q]?.against?.[opt] || []).some((k) => Z.knows(c, k) || (c.ev || []).includes(k))).map(([q]) => q);
// Mantık uzmanlığı: işaretli (ana + olası, elenmemiş) seçeneklerden kaçı bilinenlerle hâlâ ayakta — hangisi olduğunu söylemez
Z.theoryTest = function (c) {
  let n = 0, up = 0;
  Object.keys(M.theories).forEach((q) => { const el = c.mind?.elim?.[q] || [], set = new Set([c.mind?.theory?.[q], ...(c.mind?.alt?.[q] || [])].filter((o) => o && !el.includes(o))); set.forEach((o) => { n++; if (!Z.optConflict(c, q, o)) up++; }); });
  return { n, up };
};
// Mantık uzmanlığı: kişinin henüz çürütülmemiş iddia sayısı (sorulmamışlar dahil; hangileri olduğunu söylemez)
// Stratejik Araştırmacı: koşulun araştırılabileceği yer; 'c:' iddiaları Zihin'de sınanır.
Z.lead = (cond) => !cond ? '' : cond.startsWith('c:') ? `Analitik Zihin · ${D.PEOPLE[CLAIM_WHO[cond.slice(2)]]?.name || ''} ifadesini bir bilgiyle sına` : (M.lead || {})[cond] || '';
Z.untested = (c, k) => Object.keys(M.claims).filter((q) => CLAIM_WHO[q] === k && !(c.contra || []).includes(q)).length;
// --- Aşamalı teoriler -------------------------------------------------------------------------------
// Koşul: 'ev:' delil, 'met:' görüşülen kişi, 'area:' açılan bölge; diğerleri bilinen bilgi (gözlem/gerçek)
Z.thCond = (c, k) => k.startsWith('ev:') ? (c.ev || []).includes(k.slice(3)) : k.startsWith('met:') ? (c.met || []).includes(k.slice(4))
  : k.startsWith('area:') ? (c.areas || []).includes(k.slice(5)) : Z.knows(c, k) || (c.ev || []).includes(bare(k));
const anyOf = (c, L) => !L || !L.length || L.some((k) => Z.thCond(c, k));
// Soru görünür mü (ör. şişe sorusu, şişe bulunmadan yok)
Z.thVisible = (c, q) => anyOf(c, M.theories[q]?.need);
const picked = (c, q, o) => c.mind?.theory?.[q] === o || (c.mind?.alt?.[q] || []).includes(o) || (c.mind?.elim?.[q] || []).includes(o);
// Görünen seçenekler: [kimlik, metin, genel mi]. Önce genel ihtimaller, sonra açılmış ayrıntılar.
// Daha önce seçilmiş/elenmiş bir seçenek (eski kayıt) kilitli olsa da görünür kalır.
Z.thOpts = (c, q) => { const th = M.theories[q]; if (!th) return [];
  return [...(th.gen || []).map(([k, t]) => [k, t, true]), ...th.opts.filter(([k]) => anyOf(c, th.open?.[k]) || picked(c, q, k)).map(([k, t]) => [k, t, false])]; };
Z.thAll = (c) => Object.keys(M.theories).filter((q) => Z.thVisible(c, q)).flatMap((q) => Z.thOpts(c, q).map(([k]) => q + '.' + k));
// Son bakıştan beri açılan yeni ihtimaller (ilk açılışta başlangıç seçenekleri “yeni” sayılmaz)
Z.thNew = (c) => { const seen = c.mind?.thSeen; if (!seen) return []; return Z.thAll(c).filter((x) => !seen.includes(x)); };
// Dayanak: ana teorinin yanında oyuncunun gösterdiği bilgi kartı. Geçerli mi? (doğru cevabı söylemez)
Z.dayOk = (c, q, o, id) => !!id && (M.theories[q]?.for?.[o] || []).includes(bare(id)) && Z.thCond(c, bare(id));
Z.dayOf = (c, q) => { const d = c.mind?.day?.[q], o = c.mind?.theory?.[q]; return d && d.o === o ? d.id : null; };
Z.defended = (c) => Object.keys(c.mind?.theory || {}).filter((q) => Z.dayOk(c, q, c.mind.theory[q], Z.dayOf(c, q))).length;
// Teori seçeneği bilinen bir bilgiyle çelişiyor mu (elenebilir mi)?
Z.optConflict = (c, q, o) => (M.theories[q]?.against?.[o] || []).some((k) => Z.knows(c, k) || (c.ev || []).includes(k));
Z.handMatch = (sel) => sel === D.HAND.answer;
Z.p4Done = (c) => ['m2', 'm3'].every((q) => (c.contra || []).includes(q));
// Arayüz: bolum01-beyoglu.js, çekirdek API'yi kurunca Z.attach(b1) çağırır (node'da çağrılmaz).
Z.attach = function (b1) {
  const K = b1._k, zi = b1.zihin = {};
  const E = () => K.E(), esc = K.esc;
  const whereHtml = (cond) => { const w = GA.sum('leads') && Z.lead(cond); return w ? `<small class="b1-where">Nerede: ${esc(w)}</small>` : ''; };
  let tab = 'kartlar', sel = null, msg = '', hand = false, dayQ = null;
  const IC_LOCK = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" stroke-width="2"/></svg>';
  const who = (k) => D.PEOPLE[k]?.name || k;
  // HUD rozeti: uyuşmayan teori ya da son açılıştan beri gelen yeni kart
  zi.badge = () => {
    const c = E(); if (!c?.mind) return '';
    if (Z.conflicts(c).length) return '<i class="b1-mind-dot warn" title="Bir teorin yeni bilgiyle uyuşmuyor"></i>';
    if (Z.thNew(c).length) return '<i class="b1-mind-dot" title="Teorilere yeni bir ihtimal eklendi">yeni</i>';
    const n = Z.cards(c).length - (c.mind.seen || 0);
    return n > 0 ? `<i class="b1-mind-dot">${n > 9 ? '9+' : n}</i>` : '';
  };
  // GR3: bağlanabilecek yeni kart gelince tek seferlik küçük bildirim (Zihin parlar)
  zi.newN = () => { const c = E(); return c?.mind ? Math.max(0, Z.cards(c).length - (c.mind.seen || 0)) : 0; };
  zi.notify = () => {
    const c = E(), n = zi.newN(); if (!c?.mind) return;
    if (c.mind.told == null) { c.mind.told = Z.cards(c).length; return; } // başlangıç kartları için bildirim yok
    if (n > 0 && Z.cards(c).length > (c.mind.told || 0)) {
      c.mind.told = Z.cards(c).length; K.persist();
      document.querySelector('#b1-bar [data-bar=zihin]')?.classList.add('b1-glow');
      // Bildirim şeridi doluysa yalnız düğme parlar: ekip konuşmalarını geciktirmez
      if (!window.b1?.mek?.laneBusy?.()) K.toast(n > 1 ? `Zihin: ${n} yeni bilgi bağlanmayı bekliyor` : 'Zihin: bağlanabilecek yeni bir bilgi var');
    }
  };
  zi.open = (o = {}) => { if (o.tab) tab = o.tab; sel = o.sel || null; msg = ''; hand = false; K.closeModal?.(); draw(); };
  zi.close = () => { document.getElementById('b1-zihin')?.remove(); K.refreshAny(); K.flushSay?.(); };
  // V5 görsel revizyon: kartlarda kişinin kendi portresi ve delilin kendi görseli (yeni görsel yok)
  const PIC = { L1: 'delil_kumas', L2: 'delil_sise', AT: 'kurban_guncel', F1: 'delil_defter', D1: 'ix_kam1_0741', p1: 'delil_belge', p2: 'bulmaca_kumas_b', p3: 'delil_defter', mektup: 'delil_mektup',
    fis0724: 'delil_cuzdan', kimlik2005: 'delil_kimlik', fotoArka: 'delil_foto', ikiYazi: 'delil_foto', siseEtiket: 'delil_sise', siseIz: 'delil_sise', kumasDugme: 'delil_kumas', etiketHH: 'delil_anahtar',
    takvim18: 'delil_takvim', defterListe: 'delil_defter', makbuzYazi: 'delil_arsiv', yaziEslesme: 'delil_arsiv', cam0741: 'ix_kam1_0741', cam0840: 'ix_kam1_0840', pos0758: 'ix_kam2_0758', fotoDamga: 'delil_foto', odemeAkis: 'delil_defter', merdivenKan: 'sahne_sokak', izler: 'sahne_avlu', esikUV: 'sahne_avlu', avluTur: 'sahne_avlu', rafBosluk: 'sahne_depo', onTest: 'delil_sise' };
  const picOf = (x) => { if (x.kind === 'iddia' || x.kind === 'celiski') return K.art(D.PEOPLE[x.who]?.img); const k = x.id.slice(2); return PIC[k] ? K.art(PIC[k]) : ''; };
  let flt = 'tum';
  const cardHtml = (x) => {
    const on = sel === x.id, cls = `b1-mc k-${x.kind}${x.state ? ' s-' + x.state : ''}${on ? ' on' : ''}`;
    const claim = x.kind === 'iddia' || x.kind === 'celiski';
    const head = claim ? `İddia · ${esc(who(x.who))}` : x.kind === 'varsayim' ? `Varsayım · ${esc(x.who)}` : x.kind === 'analiz' ? 'Analiz sonucu' : x.kind === 'acik' ? 'Açık soru' : x.id.startsWith('g:') ? 'Belge · doğrulanmış' : `Gerçek${x.time ? ' · ' + x.time : ''}`;
    const body = claim ? `“${esc(x.text)}”` : `<b>${esc(x.name || '')}</b> ${esc(x.text)}${x.q ? `<i class="b1-mc-q">${esc(x.q)}</i>${whereHtml(x.by)}` : ''}`;
    const tag = x.kind === 'celiski' ? '<em>çelişki</em>' : x.kind === 'iddia' && E().mind.flag?.[x.id.slice(2)] ? '<em class="flag">sınanmaya değer</em>' : x.kind === 'varsayim' ? `<em>${x.state === 'curuk' ? 'çürütüldü' : 'doğrulanmadı'}</em>` : '';
    const extra = x.id === 'o:ikiYazi' && E().obs.includes('makbuzYazi') && !E().mind.hand ? '<span class="b1-mc-act" data-hand="1">El yazılarını karşılaştır</span>' : '';
    const pic = picOf(x), person = x.kind === 'iddia' || x.kind === 'celiski';
    return `<button class="${cls}${pic ? ' has-pic' : ''}" data-id="${x.id}">${pic ? `<i class="b1-mc-pic${person ? ' kisi' : ''}" style="background-image:url('${pic}')" aria-hidden="true"></i>` : ''}<small>${head}${tag}</small><span>${body}</span>${extra}</button>`;
  };
  function kartlar(c) {
    const cs = Z.cards(c), g = (k) => cs.filter((x) => x.kind === k);
    const sx = cs.find((x) => x.id === sel);
    const help = sx ? (sx.kind === 'iddia' ? `Seçili: ${who(sx.who)} · “${sx.text}” Bununla çelişen bir bilgi kartı seç. Vazgeçmek için karta yeniden dokun.` : `Seçili varsayım: ${sx.name}. Neye dayanıyor, neyle sınanır? Bir bilgi kartı seç.`)
      : 'Bir ifadeye ya da varsayıma dokun, sonra onunla çelişen bilgiyi seç. Kart durumunu sen değiştirirsin.';
    const col = (t, arr, empty, cls = '', top = '') => `<section class="${cls}"><h4>${t}</h4>${top}${arr.length ? arr.map(cardHtml).join('') : `<p class="b1-mind-empty">${empty}</p>`}</section>`;
    const bil = [...g('analiz'), ...g('gercek'), ...g('acik')].filter((x) => flt === 'tum' || (flt === 'analiz' ? x.kind === 'analiz' : x.kind !== 'analiz'));
    const chips = `<div class="b1-mind-flt" role="group" aria-label="Kanıt süzgeci">${[['tum', 'Tümü'], ['analiz', 'Analiz'], ['gozlem', 'Gözlem']].map(([k, n]) => `<button class="${flt === k ? 'on' : ''}" data-flt="${k}" aria-pressed="${flt === k}">${n}</button>`).join('')}</div>`;
    const spic = sx && picOf(sx);
    const focus = `<section class="b1-mind-focus" aria-live="polite">${sx ? `<div class="b1-mind-sel${sx.kind === 'varsayim' ? ' vars' : ''}">${spic ? `<i class="b1-mc-pic kisi" style="background-image:url('${spic}')"></i>` : ''}<div><small>${sx.kind === 'varsayim' ? 'Varsayım · ' + esc(sx.who) : esc(who(sx.who))}</small><b>${sx.kind === 'varsayim' ? esc(sx.name) : ''}</b><q>${esc(sx.text)}</q></div></div>`
      : '<div class="b1-mind-sel bos"><q>Soldan bir ifade ya da varsayım seç.</q></div>'}
      <div class="b1-mind-link" aria-hidden="true"></div><div class="b1-mind-slot${sx ? ' acik' : ''}"><b>Karşılaştırılacak kanıt</b><small>${sx ? 'Sağdan onunla çelişen kanıtı seç.' : 'Önce bir ifade seç.'}</small></div></section>`;
    return `<p class="b1-mind-help">${esc(help)}</p>${msg ? `<p class="b1-mind-msg">${esc(msg)}</p>` : ''}
      <div class="b1-mind-cols b1-mind-3${sx ? ' has-sel' : ''}"><div class="b1-mind-left">${col('İfadeler', [...g('iddia'), ...g('celiski')], 'Görüşmelerde iddia edilenler burada toplanır.', 'ifadeler')}${col('Varsayımlar', g('varsayim'), '', 'varsayimlar')}</div>
      ${focus}${col('Kanıtlar', bil, flt === 'tum' ? 'İncelemede bulduğun her şey burada.' : 'Bu süzgeçte kart yok.', 'kanitlar', chips)}</div>
      <p class="b1-mind-legend"><span class="k-gercek">Gerçek</span><span class="k-analiz">Analiz</span><span class="k-acik">Açık soru</span><span class="k-iddia">İddia</span><span class="k-celiski">Çelişki</span><span class="k-varsayim">Varsayım</span></p>`;
  }
  function teoriler(c) {
    const cf = Z.conflicts(c), alt = c.mind.alt || {}, elim = c.mind.elim || {}, yeni = Z.thNew(c);
    const qs = Object.keys(D.MIND.theories).filter((q) => Z.thVisible(c, q));
    // açılış: bu bakışta görünenler artık "görüldü"
    c.mind.thSeen = Z.thAll(c); K.persist();
    const cards = Z.cards(c).filter((x) => /^[og]:/.test(x.id) && x.kind !== 'acik');
    const dayHtml = (q) => {
      const o = c.mind.theory[q]; if (!o) return '';
      const isGen = (D.MIND.theories[q].gen || []).some(([k]) => k === o), id = Z.dayOf(c, q), ok = Z.dayOk(c, q, o, id);
      const card = id && cards.find((x) => x.id === id);
      const pick = dayQ === q ? `<div class="b1-day-pick" role="listbox" aria-label="Dayanak seç">${cards.map((x) => `<button data-dayq="${q}" data-card="${esc(x.id)}"><b>${esc(x.name)}</b><small>${esc(x.text)}</small></button>`).join('') || '<p class="b1-mind-empty">Henüz gösterebileceğin bir bilgi yok.</p>'}</div>` : '';
      return `<div class="b1-day${ok ? ' ok' : ''}"><span class="b1-day-l">Dayanak</span>${card ? `<span class="b1-day-c">${esc(card.name)} <em>${ok ? 'teorini destekliyor' : ''}</em></span>` : `<span class="b1-day-c none">${isGen ? 'Genel bir ihtimal; yine de bir delille savunabilirsin.' : 'Bu teoriyi bir delille savun.'}</span>`}
        <button class="b1-day-b" data-day="${q}">${card ? 'Değiştir' : 'Delil göster'}</button></div>${pick}`;
    };
    return `<p class="b1-mind-help">Başta yalnız genel ihtimaller var. Delil buldukça yeni, ayrıntılı ihtimaller açılır. Şu anki teorini seç, bir delille savun; aklındaki diğer ihtimalleri “olası” ile tut, bir bilgiyle çelişeni ele.</p>${GA.sum('theoryTest') ? '<p><button class="b1-th-test" data-ttest="1">Teoriyi sına <small>uzmanlık</small></button></p>' : ''}${msg ? `<p class="b1-mind-msg">${esc(msg)}</p>` : ''}
      ${qs.map((q) => { const th = D.MIND.theories[q], lock = th.opts.filter(([k]) => !Z.thOpts(c, q).some(([x]) => x === k)).length;
        return `<article class="b1-th${cf.includes(q) ? ' clash' : ''}" data-thq="${q}"><h4>${esc(th.zt || th.t)}</h4>${cf.includes(q) ? '<p class="b1-th-warn">Yeni bilgi bu teorinle uyuşmuyor.</p>' : ''}
        <div class="b1-th-rows">${Z.thOpts(c, q).map(([k, t, gen]) => {
          const out = (elim[q] || []).includes(k), main = c.mind.theory[q] === k, maybe = (alt[q] || []).includes(k), nw = yeni.includes(q + '.' + k);
          const can = (main || maybe) && !out && Z.optConflict(c, q, k);
          return `<div class="b1-th-row${out ? ' out' : ''}${gen ? ' gen' : ''}"><button class="b1-th-o${main ? ' on' : ''}" data-q="${q}" data-o="${k}" ${out ? 'disabled' : ''}>${esc(t)}${gen ? '<em class="b1-th-tag gen">genel ihtimal</em>' : ''}${nw ? '<em class="b1-th-tag yeni">yeni delille açıldı</em>' : ''}${out ? '<em class="b1-th-tag">elendi</em>' : can ? '<em class="b1-th-tag can">elenebilir</em>' : ''}</button>${out ? ''
            : `<button class="b1-th-alt${maybe ? ' on' : ''}" data-alt="${q}" data-o="${k}" aria-pressed="${maybe}">olası</button>${gen ? '' : `<button class="b1-th-el" data-elim="${q}" data-o="${k}">Ele</button>`}`}</div>`; }).join('')}</div>
        ${lock ? `<p class="b1-th-lock">${IC_LOCK}${lock === 1 ? 'Bir ihtimal daha' : lock + ' ihtimal daha'} yeni delillerle açılabilir.</p>` : ''}${dayHtml(q)}</article>`; }).join('')}`;
  }
  function kisiler(c) {
    return `<p class="b1-mind-help">Her kişi için kesin bildiklerin, iddiaları ve hâlâ cevapsız soruların. Hüküm vermez; kararı sen verirsin.</p>
      ${['nermin', 'emre', 'mkeskin'].map((k) => { const p = Z.person(c, k); return `<article class="b1-pp" data-person="${k}"><h4>${esc(who(k))}${GA.sum('missingCount') ? ` <small class="b1-pp-n">sınanmamış iddia: ${Z.untested(c, k)}</small>` : ''}</h4>
        <h5>Kesin bilinenler</h5>${p.sure.length ? `<ul>${p.sure.map((x) => `<li>${esc(x.name)}</li>`).join('')}</ul>` : '<p class="b1-mind-empty">Henüz yok.</p>'}
        <h5>İddiaları</h5>${p.claims.length ? `<ul>${p.claims.map((x) => `<li class="s-${x.state}">“${esc(D.MIND.claims[x.id])}” <em>${x.state === 'celiski' ? 'çelişkili' : 'doğrulanmadı'}</em></li>`).join('')}</ul>` : '<p class="b1-mind-empty">Henüz sorulmadı.</p>'}
        <h5>Cevapsız sorular</h5>${p.missing.length ? `<ul class="b1-pp-q">${p.missing.map((t, i) => `<li>${esc(t)}${whereHtml(p.missingAt[i])}</li>`).join('')}</ul>` : '<p class="b1-mind-empty">Açık soru kalmadı.</p>'}</article>`; }).join('')}`;
  }
  function zaman(c) {
    const cs = Z.cards(c).filter((x) => x.time).sort((a, b) => a.time.localeCompare(b.time));
    return `<p class="b1-mind-help">Saati belli bilgiler. Boşlukları ve çakışmaları gör; olay kronolojisini Bulmaca 5’te sen kurarsın.</p>
      <ol class="b1-tl">${cs.map((x) => `<li><b>${x.time}</b><span>${esc(x.name)}</span></li>`).join('') || '<li><span>Henüz saatli bir bilgi yok.</span></li>'}</ol>
      <div class="e1-actions"><button class="e1-primary" data-p5="1">${c.puz.p5 ? 'Kronolojiyi yeniden aç' : 'Kronolojiyi kur (Bulmaca 5)'}</button></div>`;
  }
  function handPanel(c) {
    const H = D.HAND, have = { nermin: c.obs.includes('makbuzYazi'), sami: (c.ev || []).includes('mektup'), murat: !!c.puz.p1 };
    const font = { sami: 'h-sami', nermin: 'h-nermin', murat: 'h-murat' };
    return `<div class="b1-hand"><h4>Fotoğrafın arkasındaki numara</h4><p class="b1-hand-t ink h-nermin">${esc(H.target.split('  ').map((x) => x.replace(/ /g, '')).join(' '))}</p>
      <h4>Elindeki el yazısı örnekleri: hangisi aynı elden?</h4><div class="b1-hand-s">${H.samples.filter(([k]) => have[k]).map(([k, n, t]) => `<button data-hs="${k}"><small>${esc(n)}</small><span class="ink ${font[k]}">${esc(t)}</span></button>`).join('')}</div>
      <p><small>Rakamların biçimine, eğime ve kalem baskısına bak.</small></p><button data-handx="1">Vazgeç</button></div>`;
  }
  function draw() {
    const c = E(); if (!c) return;
    c.mind.seen = Z.cards(c).length; K.persist();
    let el = document.getElementById('b1-zihin');
    if (!el) { el = document.createElement('div'); el.id = 'b1-zihin'; el.className = 'b1-zihin'; document.body.append(el); }
    const cf = Z.conflicts(c).length;
    el.innerHTML = `<div class="b1-mind-card" role="dialog" aria-label="Analitik Zihin"><header><div><small>ANALİTİK ZİHİN</small><b>Analitik Zihin</b></div><button class="e1-x" data-x="1" aria-label="Kapat">×</button></header>
      <nav>${[['kartlar', 'Bağlantılar'], ['kisiler', 'Kişiler'], ['teoriler', 'Teoriler' + (cf ? ' ●' : '')], ['zaman', 'Zaman']].map(([k, t]) => `<button class="${tab === k ? 'on' : ''}" data-tab="${k}">${t}</button>`).join('')}</nav>
      <div class="b1-mind-body">${hand ? handPanel(c) : tab === 'kartlar' ? kartlar(c) : tab === 'kisiler' ? kisiler(c) : tab === 'teoriler' ? teoriler(c) : zaman(c)}</div></div>`;
    el.onclick = onClick;
  }
  function onClick(ev) {
    const t = ev.target.closest('button,[data-hand]'); if (!t) { if (ev.target.id === 'b1-zihin') zi.close(); return; }
    const c = E();
    if (t.dataset.x) return zi.close();
    if (t.dataset.flt) { flt = t.dataset.flt; return draw(); }
    if (t.dataset.tab) { tab = t.dataset.tab; sel = null; msg = ''; hand = false; return draw(); }
    if (t.dataset.handx) { hand = false; return draw(); }
    if (ev.target.closest('[data-hand]')) { hand = true; return draw(); }
    if (t.dataset.hs) return pickHand(c, t.dataset.hs);
    if (t.dataset.p5) { zi.close(); return b1.puzzle('p5'); }
    if (t.dataset.q) { c.mind.theory[t.dataset.q] = t.dataset.o; msg = ''; dayQ = null; K.persist(); return draw(); }
    if (t.dataset.day) { dayQ = dayQ === t.dataset.day ? null : t.dataset.day; msg = ''; return draw(); }
    if (t.dataset.dayq) return dayPick(c, t.dataset.dayq, t.dataset.card);
    if (t.dataset.alt) { const q = t.dataset.alt, A = (c.mind.alt ||= {})[q] ||= [], i = A.indexOf(t.dataset.o); if (i < 0) A.push(t.dataset.o); else A.splice(i, 1); msg = ''; K.persist(); return draw(); }
    if (t.dataset.elim) return elimPick(c, t.dataset.elim, t.dataset.o);
    if (t.dataset.ttest) { const r = Z.theoryTest(c); msg = r.n ? `İşaretlediğin ${r.n} olasılıktan ${r.up} tanesi bildiklerinle hâlâ ayakta.` : 'Önce bir teori ya da olasılık işaretle.'; return draw(); }
    const id = t.dataset.id; if (!id) return;
    const card = Z.cards(c).find((x) => x.id === id);
    if (/^[qa]:/.test(id)) { if (card.state === 'curuk') { msg = 'Bu kart zaten çürütüldü.'; sel = null; } else { sel = sel === id ? null : id; msg = ''; } return draw(); }
    if (!sel) { msg = 'Önce bir ifadeye ya da varsayıma dokun.'; return draw(); }
    if (sel.startsWith('q:')) linkPick(c, sel, id); else assumePick(c, sel, id);
  }
  function linkPick(c, q, info) {
    const r = Z.link(c, q, info), qid = q.slice(2);
    if (!r.ok) { K.lose('zihin:' + qid + ':' + info, 1); msg = r.msg; return draw(); }
    if (!c.contra.includes(qid)) c.contra.push(qid);
    if (!c.mind.links.includes(qid)) c.mind.links.push(qid);
    K.xp(20, 'Sorgulama', 6); K.gain('contra:' + qid, 2); K.logEvent(`Çelişki: ${who(CLAIM_WHO[qid])} — “${D.MIND.claims[qid]}”`);
    if (Z.p4Done(c) && !c.puz.p4) K.solved('p4', 30, 'Sorgulama', 'Murat’ın iki ifadesi çürüdü');
    K.persist(); sel = null; msg = '';
    const P = D.PEOPLE[CLAIM_WHO[qid]], qq = P.q.find((x) => x.id === qid);
    zi.close(); if (window.b1.mek?.stamp) window.b1.mek.stamp('celiski', `${who(CLAIM_WHO[qid])} · “${D.MIND.claims[qid]}”`); else K.toast('Çelişki kayda geçti'); K.stageToast?.();
    if (qq.reveal) K.say(qq.reveal);
  }
  // Teoriyi savun: geçerli dayanak kaydedilir; geçersizse doğru delil söylenmez, soruşturma kalitesi biraz düşer
  function dayPick(c, q, id) {
    const o = c.mind.theory[q]; dayQ = null; if (!o) return draw();
    if (!Z.dayOk(c, q, o, id)) { K.lose('dayanak:' + q + ':' + o + ':' + id, 1); msg = 'Bu delil bu teoriyi desteklemiyor. Teorini ya da dayanağını yeniden düşün.'; return draw(); }
    const first = !(c.mind.day ||= {})[q] || c.mind.day[q].o !== o;
    c.mind.day[q] = { o, id }; msg = 'Dayanak kayda geçti: bu delil teorini destekliyor. Bu, teorinin doğru olduğu anlamına gelmez.';
    if (first) K.xp(5, 'Mantık', 1);
    K.persist(); draw(); K.render?.();
  }
  function elimPick(c, q, o) {
    if (!Z.optConflict(c, q, o)) { K.lose('ele:' + q + ':' + o, 1); msg = 'Bu seçeneği çürüten bir bilgin yok henüz.'; return draw(); }
    const E2 = (c.mind.elim ||= {})[q] ||= []; if (!E2.includes(o)) E2.push(o);
    const A = c.mind.alt?.[q]; if (A?.includes(o)) A.splice(A.indexOf(o), 1);
    if (c.mind.theory[q] === o) delete c.mind.theory[q];
    msg = 'Seçenek elendi: elindeki bir bilgiyle çelişiyor.'; K.persist(); draw();
  }
  function assumePick(c, a, info) {
    const key = a.slice(2), r = Z.testAssume(c, key, [info]);
    if (!r.rel) K.lose('varsayim:' + key + ':' + info, 1);
    if (r.state === 'curuk' && c.mind.assume[key] !== 'curuk') {
      c.mind.assume[key] = 'curuk'; K.xp(15, 'Gözlem', 4); K.gain('assume:' + key, 2); K.logEvent(`Varsayım çürütüldü: ${D.MIND.assume[key].name}.`);
      sel = null; b1.mek?.bark?.(1, 'Kanda alkol sıfır. Devriyenin notu artık bir varsayım bile değil.');
    }
    msg = r.msg; K.persist(); draw();
  }
  function pickHand(c, k) {
    if (!Z.handMatch(k)) { K.lose('el:' + k, 1); const b = document.querySelector(`[data-hs="${k}"]`); b?.classList.add('no'); const p = document.querySelector('.b1-hand p small'); if (p) p.textContent = D.HAND.wrong; return; }
    c.mind.hand = true; if (!c.obs.includes('yaziEslesme')) c.obs.push('yaziEslesme');
    K.xp(15, 'Gözlem', 4); K.gain('el', 2); K.logEvent('El yazısı eşleşti: numara ile kira makbuzu aynı elden.'); K.persist();
    hand = false; tab = 'kartlar'; sel = null; msg = 'Aynı el. Bu bilgi şimdi bir kart olarak elinde.'; draw();
  }
};
})();
