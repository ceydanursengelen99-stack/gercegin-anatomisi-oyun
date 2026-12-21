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
Z.migrateV4 = function (c) {
  if (!c.obs) c.obs = [];
  // Çıkarım yalnız eski (v<4) kayıtta yapılır; v4 kaydında durum zaten adım adım tutulur
  if (c.v >= 4) {
    if (!c.x) c.x = {};
    for (const id of Object.keys(D.X)) if (!c.x[id]) c.x[id] = { at: 0, done: false };
    if (!c.mind) c.mind = { links: [], assume: { sarhos: 'sari' }, theory: {}, hand: false };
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
  if (!c.mind.assume.sarhos) c.mind.assume.sarhos = c.lab?.L2?.read ? 'curuk' : 'sari';
  if (!c.tools) c.tools = c.started ? ['buyutec', 'uv'] : [];
  c.v = 4;
  return c;
};
// --- İnceleme adımları: saf durum geçişleri (sahne içi inceleme katmanı bunları kullanır)
// stepOf: sıradaki adımın sırası; bitmişse -1. advance: yalnızca beklenen adım ilerler ('next' | 'done' | 'stale').
Z.stepOf = (c, id) => { const r = c.x?.[id]; return r?.done ? -1 : (r?.at || 0); };
Z.advance = function (c, id, stepId) {
  const steps = D.X[id].steps;
  if (!c.x) c.x = {};
  const r = c.x[id] || (c.x[id] = { at: 0, done: false });
  if (r.done || steps[r.at]?.id !== stepId) return 'stale';
  r.at++;
  if (r.at >= steps.length) { r.done = true; return 'done'; }
  return 'next';
};

// --- Analitik Zihin: saf mantık (kartlar, eşleştirme, varsayım, teori)
const M = D.MIND;
const CLAIM_WHO = {};
Object.entries(D.PEOPLE).forEach(([k, P]) => P.q.forEach((q) => { if (q.claim) CLAIM_WHO[q.id] = k; }));
const FACT = {
  L1: (c) => !!c.lab?.L1?.read, L2: (c) => !!c.lab?.L2?.read, F1: (c) => !!c.jobs?.F1?.read, D1: (c) => !!c.jobs?.D1?.read,
  p1: (c) => !!c.puz?.p1, p2: (c) => !!c.puz?.p2, p3: (c) => !!c.puz?.p3, mektup: (c) => (c.ev || []).includes('mektup'),
};
// Oyuncunun bildiği bilgi: gözlem ya da doğrulanmış gerçek (önek olmadan da kabul edilir)
const bare = (id) => id.replace(/^[a-z]:/, '');
Z.knows = (c, k) => (c.obs || []).includes(bare(k)) || !!FACT[bare(k)]?.(c);
const askedQ = (c, q) => (c.talk?.[CLAIM_WHO[q]] || []).includes(q);
Z.cards = function (c) {
  const out = [];
  Object.keys(M.claims).forEach((q) => { if (askedQ(c, q)) out.push({ id: 'q:' + q, kind: 'ifade', who: CLAIM_WHO[q], text: M.claims[q], state: (c.contra || []).includes(q) ? 'curuk' : null }); });
  Object.entries(M.assume).forEach(([k, a]) => out.push({ id: 'a:' + k, kind: 'varsayim', who: a.by, text: a.text, name: a.name, state: c.mind?.assume?.[k] || 'sari' }));
  (c.obs || []).forEach((k) => { if (D.OBS[k]) out.push({ id: 'o:' + k, kind: 'gozlem', name: D.OBS[k].name, text: D.OBS[k].text, time: D.OBS[k].time || null, cat: D.OBS[k].cat }); });
  Object.keys(FACT).forEach((k) => { if (FACT[k](c)) out.push({ id: 'g:' + k, kind: 'gercek', name: M.factText[k][0], text: M.factText[k][1], state: 'yesil' }); });
  return out;
};
// Eşleştir: bir ifade ile bir bilgi kartı (gözlem ya da gerçek) çelişiyor mu?
Z.link = function (c, a, b) {
  const q = [a, b].find((x) => x.startsWith('q:')), info = [a, b].find((x) => /^[og]:/.test(x));
  if (!q || !info) return { ok: false, msg: 'Bir ifade ile bir bilgi kartını karşılaştır.' };
  const qid = bare(q);
  if (!askedQ(c, qid) || !Z.knows(c, info)) return { ok: false, msg: 'Bu kart henüz elinde değil.' };
  const good = info.startsWith('o:') ? (M.extra[qid] || []).includes(bare(info)) : (M.facts[qid] || []).includes(bare(info));
  return good ? { ok: true, msg: '', claim: qid } : { ok: false, msg: 'İkisi aynı anı ya da aynı şeyi anlatmıyor. İfadede tam olarak ne iddia ediliyor?' };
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
Z.handMatch = (sel) => sel === D.HAND.answer;
Z.p4Done = (c) => ['m2', 'm3'].every((q) => (c.contra || []).includes(q));
// Arayüz: bolum01-beyoglu.js, çekirdek API'yi kurunca Z.attach(b1) çağırır (node'da çağrılmaz).
Z.attach = function (b1) {
  const K = b1._k, zi = b1.zihin = {};
  const E = () => K.E(), esc = K.esc;
  let tab = 'kartlar', sel = null, msg = '', hand = false;
  const who = (k) => D.PEOPLE[k]?.name || k;
  // HUD rozeti: uyuşmayan teori ya da son açılıştan beri gelen yeni kart
  zi.badge = () => {
    const c = E(); if (!c?.mind) return '';
    if (Z.conflicts(c).length) return '<i class="b1-mind-dot warn" title="Bir teorin yeni bilgiyle uyuşmuyor"></i>';
    const n = Z.cards(c).length - (c.mind.seen || 0);
    return n > 0 ? `<i class="b1-mind-dot">${n > 9 ? '9+' : n}</i>` : '';
  };
  zi.open = (o = {}) => { if (o.tab) tab = o.tab; sel = o.sel || null; msg = ''; hand = false; K.closeModal?.(); draw(); };
  zi.close = () => { document.getElementById('b1-zihin')?.remove(); K.refreshAny(); };
  const cardHtml = (x) => {
    const on = sel === x.id, cls = `b1-mc k-${x.kind}${x.state ? ' s-' + x.state : ''}${on ? ' on' : ''}`;
    const head = x.kind === 'ifade' ? esc(who(x.who)) : x.kind === 'varsayim' ? `Varsayım · ${esc(x.who)}` : x.kind === 'gercek' ? 'Doğrulanmış' : `Gözlem${x.time ? ' · ' + x.time : ''}`;
    const body = x.kind === 'ifade' ? `“${esc(x.text)}”` : `<b>${esc(x.name || '')}</b> ${esc(x.text)}`;
    const tag = x.state === 'curuk' ? '<em>çürütüldü</em>' : x.kind === 'varsayim' ? '<em>doğrulanmadı</em>' : '';
    const extra = x.id === 'o:ikiYazi' && E().obs.includes('makbuzYazi') && !E().mind.hand ? '<span class="b1-mc-act" data-hand="1">El yazılarını karşılaştır</span>' : '';
    return `<button class="${cls}" data-id="${x.id}"><small>${head}${tag}</small><span>${body}</span>${extra}</button>`;
  };
  function kartlar(c) {
    const cs = Z.cards(c), g = (k) => cs.filter((x) => x.kind === k);
    const sx = cs.find((x) => x.id === sel);
    const help = sx ? (sx.kind === 'ifade' ? `Seçili: ${who(sx.who)} · “${sx.text}” Bununla çelişen bir bilgi kartı seç. Vazgeçmek için karta yeniden dokun.` : `Seçili varsayım: ${sx.name}. Neye dayanıyor, neyle sınanır? Bir bilgi kartı seç.`)
      : 'Bir ifadeye ya da varsayıma dokun, sonra onunla çelişen bilgiyi seç. Kart durumunu sen değiştirirsin.';
    const col = (t, arr, empty) => `<section><h4>${t}</h4>${arr.length ? arr.map(cardHtml).join('') : `<p class="b1-mind-empty">${empty}</p>`}</section>`;
    return `<p class="b1-mind-help">${esc(help)}</p>${msg ? `<p class="b1-mind-msg">${esc(msg)}</p>` : ''}
      <div class="b1-mind-cols${sx ? ' has-sel' : ''}">${col('İfadeler', g('ifade'), 'Görüşmelerde iddia edilenler burada toplanır.')}${col('Varsayımlar', g('varsayim'), '')}
      ${col('Bilgiler', [...g('gercek'), ...g('gozlem')], 'İncelemede bulduğun her şey burada.')}</div>`;
  }
  function teoriler(c) {
    const cf = Z.conflicts(c);
    return `<p class="b1-mind-help">Şu anki teorini işaretle. Yeni bir bilgi teorinle çelişirse soru titrer; hangi bilgi olduğunu sen bulursun. Teoriyi değiştirmek serbest.</p>
      ${Object.entries(D.MIND.theories).map(([q, th]) => `<article class="b1-th${cf.includes(q) ? ' clash' : ''}"><h4>${esc(th.t)}</h4>${cf.includes(q) ? '<p class="b1-th-warn">Yeni bilgi bu teorinle uyuşmuyor.</p>' : ''}
        <div>${th.opts.map(([k, t]) => `<button class="b1-th-o${c.mind.theory[q] === k ? ' on' : ''}" data-q="${q}" data-o="${k}">${esc(t)}</button>`).join('')}</div></article>`).join('')}`;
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
    return `<div class="b1-hand"><h4>Fotoğrafın arkasındaki numara</h4><p class="b1-hand-t h-nermin">${esc(H.target.split('  ').map((x) => x.replace(/ /g, '')).join(' '))}</p>
      <h4>Elindeki el yazısı örnekleri: hangisi aynı elden?</h4><div class="b1-hand-s">${H.samples.filter(([k]) => have[k]).map(([k, n, t]) => `<button data-hs="${k}"><small>${esc(n)}</small><span class="${font[k]}">${esc(t)}</span></button>`).join('')}</div>
      <p><small>Rakamların biçimine, eğime ve kalem baskısına bak.</small></p><button data-handx="1">Vazgeç</button></div>`;
  }
  function draw() {
    const c = E(); if (!c) return;
    c.mind.seen = Z.cards(c).length; K.persist();
    let el = document.getElementById('b1-zihin');
    if (!el) { el = document.createElement('div'); el.id = 'b1-zihin'; el.className = 'b1-zihin'; document.body.append(el); }
    const cf = Z.conflicts(c).length;
    el.innerHTML = `<div class="b1-mind-card" role="dialog" aria-label="Analitik Zihin"><header><div><small>ANALİTİK ZİHİN</small><b>Düşündüklerin ve bildiklerin</b></div><button class="e1-x" data-x="1" aria-label="Kapat">×</button></header>
      <nav>${[['kartlar', 'Kartlar'], ['teoriler', 'Teoriler' + (cf ? ' ●' : '')], ['zaman', 'Zaman çizgisi']].map(([k, t]) => `<button class="${tab === k ? 'on' : ''}" data-tab="${k}">${t}</button>`).join('')}</nav>
      <div class="b1-mind-body">${hand ? handPanel(c) : tab === 'kartlar' ? kartlar(c) : tab === 'teoriler' ? teoriler(c) : zaman(c)}</div></div>`;
    el.onclick = onClick;
  }
  function onClick(ev) {
    const t = ev.target.closest('button,[data-hand]'); if (!t) { if (ev.target.id === 'b1-zihin') zi.close(); return; }
    const c = E();
    if (t.dataset.x) return zi.close();
    if (t.dataset.tab) { tab = t.dataset.tab; sel = null; msg = ''; hand = false; return draw(); }
    if (t.dataset.handx) { hand = false; return draw(); }
    if (ev.target.closest('[data-hand]')) { hand = true; return draw(); }
    if (t.dataset.hs) return pickHand(c, t.dataset.hs);
    if (t.dataset.p5) { zi.close(); return b1.puzzle('p5'); }
    if (t.dataset.q) { c.mind.theory[t.dataset.q] = t.dataset.o; K.persist(); return draw(); }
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
    zi.close(); K.toast('Çelişki kayda geçti'); K.stageToast?.();
    if (qq.reveal) K.say(qq.reveal);
  }
  function assumePick(c, a, info) {
    const key = a.slice(2), r = Z.testAssume(c, key, [info]);
    if (!r.rel) K.lose('varsayim:' + key + ':' + info, 1);
    if (r.state === 'curuk' && c.mind.assume[key] !== 'curuk') {
      c.mind.assume[key] = 'curuk'; K.xp(15, 'Gözlem', 4); K.gain('assume:' + key, 2); K.logEvent(`Varsayım çürütüldü: ${D.MIND.assume[key].name}.`);
      sel = null; b1.mek?.bark?.(1, 'Kanda alkol yok. Devriyenin notu artık bir varsayım bile değil.');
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
