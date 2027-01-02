// ============================================================================
// GERÇEĞİN ANATOMİSİ · SEZON 01 · BÖLÜM 01 — KİMSENİN GÖRMEDİĞİ ADAM
// Oynanış motoru. Veri: bolum01-veri.js (window.B1_DATA).
// v26 + cekirdek.js + bolum04-sariyer.js üzerine yüklenir. Aktif dava
// (GA.activeCase) 'b1' iken ortak ekranları (laboratuvar, bilişim, görüşme,
// arşiv, tablet) bu bölüm devralır; Bölüm 04 kendi dosyasında çalışmaya devam eder.
// Durum: s.b1 (ga-save içinde). Diyalog bağlamı: 's1b01' (seslendirme grubu s01_e01).
// ============================================================================
(function () {
'use strict';
const D = window.B1_DATA;
const ART = 'bolum01/';
const CTX = 's1b01';
const { EP, EV, EV_ORDER, FINDINGS, AREAS, LAB, JOBS, PEOPLE, DLG } = D;

// ---------------------------------------------------------------------------
// 1) GÖRSEL VARLIKLAR: bolum01/varliklar.json (yoksa görselsiz mod)
// Görsel eklemek için dosyayı klasöre koyup manifestoda "hazir": true yapmak yeter.
// ---------------------------------------------------------------------------
const ASSET = {};
let assetsLoaded = false;
function art(id) { const a = ASSET[id]; return a && a.hazir ? ART + a.dosya : ''; }
fetch(ART + 'varliklar.json', { cache: 'no-cache' }).then((r) => (r.ok ? r.json() : null)).then((j) => {
  if (!j) return;
  (j.gorseller || []).forEach((g) => { ASSET[g.kimlik] = g; });
  Object.entries(j.alanlar || {}).forEach(([area, m]) => Object.entries(m).forEach(([oid, box]) => {
    const o = AREAS[area]?.objects.find((x) => x.id === oid);
    if (o && Array.isArray(box) && box.length === 4) o.box = box;
  }));
  assetsLoaded = true;
  if (s && active() && /^(b1|lab|digital|suspects|interview|archive|map|center|office)/.test(page)) render();
}).catch(() => { /* dosya:// ile açıldıysa ya da manifesto yoksa görselsiz devam */ });

// ---------------------------------------------------------------------------
// 2) DURUM ve KAYIT
// ---------------------------------------------------------------------------
function fresh() {
  return { v: 2, intro: false, started: false, area: 'sokak', areas: [], ev: [], seen: [], details: [], photos: [], flags: [], met: [], victim: false,
    lab: {}, jobs: {}, puz: {}, talk: {}, contra: [], marks: [], reads: [], grace: [], perf: 40, got: [], bad: [], wrong: 0, hints: 0, extra: [],
    board: { person: null, motive: null, support: [] }, solved: false, confronted: false, ending: false, rewarded: false,
    notes: '', scans: {}, finalChecks: 0, freeUsed: [], p1: null, p4: [], p5: null, fq: {}, notified: [], log: [], news: [], newsN: 0, avail: null, tut: [], helpPicked: false, adli: null, nf: true };
}
function ensure() {
  if (!s) return;
  const base = fresh(), cur = s.b1 && typeof s.b1 === 'object' ? s.b1 : {};
  const oldV = s.b1 && typeof s.b1 === 'object' ? (cur.v || 1) : 2;
  // Nihai açılış: yalnız bu sürümde oluşturulan kayıtlar yeni akışı kullanır; eski kayıt nf almaz
  const legacy = !!(s.b1 && typeof s.b1 === 'object') && !('nf' in cur);
  for (const k of Object.keys(base)) {
    const b = base[k], c = cur[k];
    if (c === undefined || (Array.isArray(b) && !Array.isArray(c)) || (b && typeof b === 'object' && !Array.isArray(b) && (typeof c !== 'object' || !c || Array.isArray(c)))) cur[k] = b;
  }
  if (legacy) cur.nf = false;
  // Kanon v2.1’e geçiş: eski kayıttaki bulmaca ara durumları yeni veriyle uyuşmaz; çözülmüş olanlar korunur.
  if (oldV < 2) {
    if (!cur.puz?.p1) cur.p1 = null;
    if (!cur.puz?.p4) cur.p4 = [];
    if (!cur.puz?.p5) cur.p5 = null;
    cur.v = 2;
  }
  cur.ev = cur.ev.filter((k) => EV[k]);
  if (!AREAS[cur.area]) cur.area = 'sokak';
  repairMet(cur);
  // V4.6: eski kayıtlarda ekip tanışması ilerlemeden türetilir (konuşmalarda zaten tanışılmıştı)
  if (Array.isArray(s.met)) {
    const add = (i) => { if (!s.met.includes(i)) s.met.push(i); };
    // Nihai açılış (nf): ekip açılışta topluca tanıtılmaz; her üye ilk konuştuğunda kendini tanıtır (teamSeen). Türetme yalnız eski kayıtlar için.
    if (!cur.nf) {
      if (cur.intro) [0, 1, 4].forEach(add);
      if (cur.started) add(1);
      if (cur.ev.includes('cuzdan') || Object.keys(cur.jobs || {}).length) add(2);
      if (cur.areas.includes('avlu') || Object.keys(cur.talk || {}).length) add(3);
    } else if (cur.intro) add(0);
    if (cur.ending) [0, 1, 2, 3, 4].forEach(add);
    s.met.sort();
  }
  // V4.6b: adli tıp raporu şişe analizinden ayrıldı. Şişe analizini okumuş kayıt raporu da okumuş sayılır (ödül tekrar verilmez).
  if (cur.lab?.L2?.read && !cur.adli?.read) cur.adli = { at: 0, read: true, q: ['alkol', 'silah'], old: true };
  window.B1_ZIHIN.migrateV4(cur); // v4: etkileşim, gözlem ve zihin durumu (idempotent, veri silmez)
  s.b1 = cur;
  if (cur.rewarded && !s.completedCases.includes('0:0')) s.completedCases.push('0:0');
}
// Kişilerin listeye girmesi kaçırılabilir bir seçeneğe bağlı değildir: kayıttaki ilerlemeden yeniden türetilir.
// (Eski sürümde Nermin’i açan tetikleyici yoktu; %65–70’te takılan kayıtlar burada, hiçbir şey silinmeden onarılır.)
function repairMet(c) {
  const T = c.talk || {}, q = (p, id) => (T[p] || []).includes(id), any = (p) => (T[p] || []).length > 0;
  const want = {
    hasan: c.seen.includes('cayocagi') || any('hasan'),
    ece: c.seen.includes('serit') || any('ece'),
    mkeskin: q('hasan', 'h1') || c.areas.includes('avlu') || any('mkeskin'),
    emre: q('hasan', 'h2') || any('emre'),
    nermin: c.victim || q('hasan', 'h1') || c.flags.includes('kira') || any('nermin'),
  };
  Object.keys(want).forEach((k) => { if (want[k] && !c.met.includes(k)) c.met.push(k); });
}
const E = () => s.b1;
function persist() { try { gaStorage.setItem('ga-save-v5test', JSON.stringify(s)); } catch (e) { GA.toast('Kayıt yapılamadı: tarayıcı depolaması kullanılamıyor.', 'warn'); } teamTalk(); }
// Yaşayan ekip (V4.3): kayıt anında koşulu sağlanan, henüz söylenmemiş tek bir ekip satırını kısa yorum olarak gösterir.
// Oyunu durdurmaz; konuşma penceresi/çekmece açıkken ya da başka bir satır ekrandayken bekler; satırlar arası en az 25 sn.
let teamT = 0, teamLast = 0, TEAM_GAP = 25000;
function teamTalk() {
  clearTimeout(teamT);
  teamT = setTimeout(() => {
    const e = s?.b1; if (!e || !e.started || e.ending || !isPlay()) return;
    if (Date.now() - teamLast < TEAM_GAP) { teamT = setTimeout(teamTalk, TEAM_GAP - (Date.now() - teamLast) + 50); return; }
    // Pencere çakışması düzeltmesi: sorgu, Zihin ve modal açıkken ekip araya girmez (incelemede üstte çıkar, düğmeleri örtmez)
    if (document.getElementById('ga-talk') || document.getElementById('b1-drawer') || window.b1?.mek?.laneBusy?.() || document.getElementById('b1-zihin') || document.getElementById('e1-modal') || (page === 'suspects' && talkWith)) { teamT = setTimeout(teamTalk, 3000); return; }
    // Ekip satırı alanı olmayan (V4.3 öncesi) kayıt: o ana kadar geçerli satırlar gösterilmeden söylenmiş sayılır,
    // böylece ilerlemiş bir oyunda “İlk delil” gibi başlangıç satırları bağlam dışı çıkmaz.
    if (!e.said) { e.said = (D.TEAMTALK || []).filter((x) => x.need(e)).map((x) => x.id); if (e.ev.length || e.started && Object.keys(e.lab).length) { try { gaStorage.setItem('ga-save-v5test', JSON.stringify(s)); } catch (er) { /* */ } return; } }
    const said = e.said;
    const x = (D.TEAMTALK || []).find((x) => !said.includes(x.id) && x.need(e)); if (!x) return;
    // Tanışılmamış ekip üyesi önce kendini tanıtır (doğal an), sonra yorumunu yapar
    const lines = withMeet(x.lines); teamSeen(lines);
    said.push(x.id); teamLast = Date.now();
    try { gaStorage.setItem('ga-save-v5test', JSON.stringify(s)); } catch (er) { /* kayıt uyarısı persist'te */ }
    // Satırlar sırayla çıkar; arada oyuncunun istediği bir ipucu ya da geri bildirim gelirse ekip susar (üstüne yazmaz)
    let at = 0, prev = null, stop = false;
    lines.forEach(([who, t]) => { setTimeout(() => {
      const el = document.getElementById('b1-bark');
      if (stop || (prev && el && el.classList.contains('on') && el.dataset.k !== prev)) { stop = true; return; }
      window.b1.mek?.bark(who, t); prev = t;
    }, at); at += 2400 + Math.min(3600, t.length * 40); });
  }, 900);
}
function active() { return !!s && GA.activeCase() === 'b1'; }

// ---------------------------------------------------------------------------
// 3) YARDIMCILAR
// ---------------------------------------------------------------------------
const $ = (q, r = document) => r.querySelector(q);
const has = (k) => E().ev.includes(k);
const flag = (k) => E().flags.includes(k);
function setFlag(k) { if (!flag(k)) E().flags.push(k); }
const talked = (p) => (E().talk[p] || []).length > 0;
const asked = (p, q) => (E().talk[p] || []).includes(q);
function cond(c) {
  const e = E();
  if (!c) return true;
  if (c === 'victim') return e.victim;
  if (c === 'adli') return !!e.adli?.read;
  const [t, v] = c.split(':');
  if (t === 'ev') return has(v);
  if (t === 'flag') return flag(v);
  if (t === 'q') { const [p, q] = v.split('.'); return asked(p, q); }
  if (t === 'lab') return !!e.lab[v]?.read;
  if (t === 'job') return !!e.jobs[v]?.read;
  if (t === 'contra') return e.contra.includes(v);
  if (t === 'met') return e.met.includes(v);
  if (/^p\d$/.test(c)) return !!e.puz[c];
  return false;
}
function condText(c) {
  const [t, v] = c.split(':');
  if (c === 'victim') return 'Kurban incelenince açılır';
  if (c === 'adli') return 'Adli tıp raporu okununca açılır';
  if (t === 'ev') return `“${EV[v].name}” bulununca açılır`;
  if (t === 'flag') return { kira: 'Rauf anahtarın etiketini çözünce açılır', radyo: 'Depodaki raf incelenince açılır', surukleme: 'Avludaki izler incelenince açılır', yatak: 'Yatak incelenince', kutu: 'Kutu açılınca' }[v] || 'Yeni bir ayrıntı bulununca açılır';
  if (t === 'q') { const [p, q] = v.split('.'); return `${PEOPLE[p].name}: “${PEOPLE[p].q.find((x) => x.id === q).t}” sorulunca açılır`; }
  if (t === 'lab') return `${LAB[v].name} sonucu okununca açılır`;
  if (t === 'job') return `${JOBS[v].name} sonucu okununca açılır`;
  if (/^p\d$/.test(c)) return `${PNAME[c]} tamamlanınca açılır`;
  return 'Soruşturma ilerleyince açılır';
}
const PNAME = { p1: 'Bulmaca 1 · Yırtılmış belge', p2: 'Bulmaca 2 · Kumaş eşleştirme', p3: 'Bulmaca 3 · Kayıp para', p4: 'Bulmaca 4 · Çelişen ifadeler', p5: 'Bulmaca 5 · Kronoloji' };
// V4.1: diyalog açık incelemeyi, bulmacayı ya da Zihin’i kapatmaz. Seçeneksiz konuşma kısa altyazı olarak akar
// (ve günlüğe yazılır); seçenekli ya da devamı olan konuşma pencere kapanınca oynar.
const busy = () => !!(document.getElementById('b1-ix') || document.getElementById('e1-modal') || document.getElementById('b1-zihin'));
const pendingSay = [];
// İpucu taşımayan konuşmalar (atmosfer, karakter tepkisi, kısa yönlendirme) oyunu durdurmaz: kısa baloncuk olarak akar,
// satırları olay günlüğüne yazılır. Delil, ifade, çelişki, bulmaca sonucu ve pano/sorgu konuşmaları kutuda okunur.
// Metinler aynıdır; değişen yalnız konuşmanın oyunu durdurup durdurmadığıdır.
const AKAN_K = ['sokak', 'kurban_soru', 'depo_secim', 'lab_ilk', 'atlas_ilk', 'idil_ilk', 'ipucu_bos'];
const akan = (lines) => AKAN_K.some((k) => DLG[k] === lines);
// Ekip üyelerinin ilk karşılaşması (yeni kayıtlar): üye ilk kez konuştuğunda önce kendini tanıtır.
// Doğal anlar veriden gelir: Defne ilk laboratuvar/adli tıp işinde, İdil ilk görüşmede, Atlas ilk dijital işte, Rauf arşivde.
const MEET = {
  1: 'Yeni araştırmacı sen olmalısın. Ben Defne Saran, adli bilimler. Getirdiğin her delili konuşturmak benim işim.',
  2: 'Sen yenisin, değil mi? Ben Atlas Ergin, dijital araştırma. Kayıt, kamera, telefon; ekranda iz bırakan her şey bana gelir.',
  3: 'Merhaba, ben İdil Vural. Suç psikolojisi ve sorgu. İnsanların ne söylediği kadar, nasıl söylediğine de bakacağız.',
  4: 'Demek yeni araştırmacımız sensin. Ben Rauf Taner. Bu şehrin geçmişi benim uzmanlık alanım. Bakalım, bana ne getirdin?',
};
function withMeet(lines) {
  if (!s?.b1?.nf || !Array.isArray(s.met)) return lines;
  const out = [], seen = new Set();
  (lines || []).forEach((l) => {
    const i = Array.isArray(l) ? l[0] : null;
    if (MEET[i] && !s.met.includes(i) && !seen.has(i)) { seen.add(i); if (!(i === 4 && /Rauf Taner/.test(l[1]))) out.push([i, MEET[i], 'notr']); }
    out.push(l);
  });
  return out;
}
const unmet = (i) => !!(s?.b1?.nf && MEET[i] && Array.isArray(s.met) && !s.met.includes(i));
function say(lines, opts = {}) {
  if (!lines || !lines.length) { opts.done?.(); return; }
  const ak = akan(lines);
  lines = withMeet(lines);
  if (!opts.choices && !opts.done && ak && window.b1?.mek?.barkSeq) { teamSeen(lines); window.b1.mek.barkSeq(lines); return; }
  if (busy()) {
    if (!opts.choices && !opts.done && window.b1?.mek?.barkSeq) { window.b1.mek.barkSeq(lines); return; }
    pendingSay.push([lines, opts]); return;
  }
  teamSeen(lines);
  GA.dlg.say(lines, Object.assign({ id: CTX }, opts));
}
// V4.6: dava içinde konuşan ekip üyesi “tanışıldı” sayılır (ekip ekranı kariyerle çelişmesin); ödül verilmez
function teamSeen(lines) {
  if (!s || !Array.isArray(s.met)) return;
  let ch = false;
  (lines || []).forEach((l) => { const i = Array.isArray(l) ? l[0] : null; if (Number.isInteger(i) && i >= 0 && i < 5 && !s.met.includes(i)) { s.met.push(i); ch = true; } });
  if (ch) s.met.sort();
}
function flushSay() { setTimeout(() => { if (busy() || !pendingSay.length) return; const [l, o] = pendingSay.shift(); say(l, o); }, 120); }
const toast = (t, k) => (window.b1?.mek?.toast ? window.b1.mek.toast(t, k) : GA.toast(t, k)); // tek mesaj şeridi
// Sonuç ekranı: dava kapanınca gelen seviye/rozet/terfi bildirimleri üst üste yığılıp sonucu örtüyordu.
// Kapanıştan sonraki kısa süre boyunca bunlar bildirim olarak değil, sonuç kartındaki “kazandıkların” listesine yazılır.
let gainUntil = 0;
const coreToast = GA.toast;
GA.toast = function (t, kind) {
  const e = s?.b1;
  if (e && Date.now() < gainUntil && s.activeCase === 'b1') { addGain(t); return; }
  return coreToast.call(this, t, kind);
};
function addGain(t) {
  const e = E(); e.gains = e.gains || []; if (e.gains.includes(t)) return;
  e.gains.push(t); try { gaStorage.setItem('ga-save-v5test', JSON.stringify(s)); } catch (er) { /* persist’te uyarılır */ }
  const ul = document.querySelector('.b1-gains'); if (!ul) return;
  const li = document.createElement('li'); li.className = 'new'; li.style.setProperty('--i', ul.children.length); li.textContent = t; ul.append(li);
  setTimeout(() => GA.audio.sfx(/^Seviye|^Terfi/.test(t) ? 'seviye_atlama' : 'bulundu'), 250 + ul.children.length * 260);
}
// Bölüm içi deneyim küçük tutulur (×0,3): bölümün asıl ödülü sonda verilen 100 XP’dir; beceri puanları tam işlenir.
function xp(n, sk, sn) { GA.addXp(Math.max(1, Math.round(n * 0.3)), sk, sn); }
// Gerçeğe yakınlık: her doğru çıkarım bir kez, her farklı yanlış bir kez sayılır
function gain(key, n) { const e = E(); if (e.got.includes(key)) return false; e.got.push(key); e.perf = Math.min(100, e.perf + n); return true; }
// V4.4 (Bölüm 01 öğretici): bulmaca ve inceleme yanlışları puan düşürmez; yalnız karar anları (pano, son sorgu,
// delil gösterme) en fazla 1 puan düşürür. Aynı bulmacada ikinci yanlışta ekipten bir kez öğretici bir cümle gelir.
const VERDICT = /^(pano|son|goster):/;
const teachN = {};
function lose(key, n) {
  const e = E();
  e.wrong++; bumpReveal(key);
  const pz = key.split(':')[0]; teachN[pz] = (teachN[pz] || 0) + 1;
  if (teachN[pz] === 2 && D.TEACH?.[pz]) setTimeout(() => window.b1.mek?.bark(...D.TEACH[pz]), 900);
  if (e.bad.includes(key)) { persist(); return false; }
  e.bad.push(key);
  const pen = VERDICT.test(key) ? Math.min(1, n) : 0;
  e.perf = Math.max(0, e.perf - (GA.sum('wrongHalf') && e.wrong % 2 ? 0 : pen));
  persist(); GA.audio.sfx('yanlis');
  return true;
}
const fmt = (sec) => `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;
function btn(t, p) { return `<button onclick="go('${p}')">${t}</button>`; }
function slot(id, label, cls) { const a = ASSET[id]; return `<div class="e1-slot ${cls || 'small'}"><b>Görsel bekleniyor</b><span>${esc(label)}</span><small>${ART}${esc(a?.dosya || id + '.webp')}</small></div>`; }
function item(k) { return EV[k] ? { name: EV[k].name, sub: AREAS[EV[k].area].short, cat: EV[k].cat, ev: true } : FINDINGS[k] ? { name: FINDINGS[k].name, sub: FINDINGS[k].sub, cat: FINDINGS[k].cat } : { name: k, sub: '', cat: 'notr' }; }
function evThumb(k, big) {
  const src = art('delil_' + k);
  if (src) return `<img class="e1-evimg" src="${src}" alt="${esc(item(k).name)}">`;
  const it = item(k);
  return `<div class="e1-evcode${big ? ' big' : ''} b1-ev ${EV[k] ? '' : 'finding'}"><b>${EV[k] ? 'D' + String(EV_ORDER.indexOf(k) + 1).padStart(2, '0') : 'BULGU'}</b><small>${esc(it.name)}</small></div>`;
}
function personArt(k, big) {
  const P = PEOPLE[k], src = art(P.img);
  return src ? `<img class="e1-sus-img" src="${src}" alt="${esc(P.name)}">` : `<div class="e1-sus-slot"><b>${esc(P.name)}</b><span>Portre bekleniyor</span>${big ? `<small>${ART}${esc(ASSET[P.img]?.dosya || P.img + '.webp')}</small>` : ''}</div>`;
}
function items() { const e = E(); return e.ev.concat(Object.keys(FINDINGS).filter((k) => cond(FINDINGS[k].need))); }
// GDD V5 · A3 (§17): oyun sırasında “doğruluk yüzdesi” gösterilmez; delil bulmak bir yüzdeyi artırmaz.
// Kanıt desteği oyuncunun kendi teorisine bakar: teori yoksa “Değerlendirilmedi”; varsa elindeki bilgiyle çelişen seçim sayısı.
// (İç puan e.perf değişmedi: yalnız dosya kapanınca sonuç ekranında “Soruşturma başarısı” olarak gösterilir.)
function support() {
  const e = E(), th = Object.keys(e.mind?.theory || {}), n = th.length;
  if (!n) return { k: 'none', t: 'Değerlendirilmedi', tip: 'Kanıt desteği: Analitik Zihin’de bir teori seçmeden değerlendirilmez. Delil bulmak tek başına bir yüzdeyi artırmaz.' };
  const cf = window.B1_ZIHIN?.conflicts?.(e).length || 0;
  return cf ? { k: 'clash', t: `${cf} çelişki`, tip: `Teorindeki ${n} seçimden ${cf} tanesi elindeki bir bilgiyle çelişiyor. Analitik Zihin’de gözden geçir.` }
    : (() => { const dv = window.B1_ZIHIN?.defended?.(e) || 0; return { k: 'ok', t: `${n} seçim · ${dv ? dv + ' savunuldu' : 'çelişki yok'}`, tip: `Teorin elindeki bilgilerle şimdilik çelişmiyor${dv ? `; ${dv} seçimini bir delille savundun` : ''}. Bu, doğru olduğu anlamına gelmez.` }; })();
}
function perfBar() { const x = support(); return `<span class="b1-support" data-s="${x.k}" title="${esc(x.tip)}"><small>Kanıt desteği</small> <em>${esc(x.t)}</em></span>`; }
function logEvent(t) { const e = E(); e.log.push(t); if (e.log.length > 60) e.log.shift(); }

// ---------------------------------------------------------------------------
// 4) GÖREVLER (aşamalar). Oyuncu her zaman sıradaki adımı görür.
// ---------------------------------------------------------------------------
const STAGES = [
  ['Merkez', [['Demir’in brifingini dinle', (e) => e.intro], ['Beyoğlu’na git', (e) => e.started]]],
  ['Olay yeri', [['Kurbanı Defne ile incele', (e) => e.victim], ['Cesedi Adli Tıp’a gönder, raporu oku', (e) => !!e.adli?.read], ['Sokaktaki dört delili topla', () => ['cuzdan', 'sise', 'foto', 'kumas'].every(has)]]],
  ['Tanıklar ve ilk ifadeler', [['Tanıklarla konuş: Hasan ve Ece', () => talked('hasan') && talked('ece')], ['Nermin, Emre ve Murat’ın ilk ifadelerini al', () => ['nermin', 'emre', 'mkeskin'].every(talked)]]],
  ['Arka avlu ve analizler', [['Arka avludaki izleri ve delilleri incele', () => has('anahtar') && has('belge') && flag('esik') && flag('surukleme')], ['Kumaşı ve şişeyi laboratuvara gönder', (e) => !!(e.lab.L1 && e.lab.L2)],
    ['Yırtılmış belgeyi birleştir', (e) => !!e.puz.p1], ['Eski anahtarı arşivde Rauf’a göster', () => flag('kira')]]],
  ['Sami’nin deposu', [['Takvimi incele ve depodaki dört delili bul', () => flag('takvim') && ['kimlik', 'defter', 'mektup', 'arsiv'].every(has)], ['İki analizin sonucunu oku', (e) => !!(e.lab.L1?.read && e.lab.L2?.read)]]],
  ['Çıkarım ve bulmacalar', [['Kumaşı örneklerle karşılaştır', (e) => !!e.puz.p2], ['Kayıp parayı hesapla', (e) => !!e.puz.p3], ['Çelişen ifadeleri eşleştir', (e) => !!e.puz.p4], ['Olayların kronolojisini kur', (e) => !!e.puz.p5]]],
  ['Gerçeklik Panosu', [['Sorumlu kişiyi, nedeni ve destekleyen delilleri panoya kur', (e) => e.solved]]],
  ['Final', [['Son sorguda gerekçeli hükmü kur', (e) => e.confronted], ['Merkeze dön', (e) => e.ending]]],
];
const EXTRA_NAME = { nermin: 'Ek inceleme: Nermin Aksoy’un ifadelerini tablette yeniden oku', emre: 'Ek inceleme: Emre Duman’ın ifadelerini tablette yeniden oku', kaza: 'Ek inceleme: Defne’nin analiz sonuçlarını tablette yeniden oku' };
function extraTasks() { const e = E(); return e.extra.map((x) => ({ name: EXTRA_NAME[x.k] || x.k, done: x.done || !!e.solved })); }
function allTasks() { if (!s?.b1) return []; const e = E(); return STAGES.flatMap(([st, ts]) => ts.map(([n, f]) => ({ stage: st, name: n, done: !!f(e) }))).concat(extraTasks()); }
function currentStage() {
  const e = E();
  for (const [name, ts] of STAGES) {
    const its = ts.map(([n, f]) => ({ name: n, done: !!f(e) }));
    if (its.some((t) => !t.done)) return { name, items: its.concat(extraTasks().filter((x) => !x.done)) };
  }
  const last = STAGES[STAGES.length - 1];
  return { name: last[0], items: last[1].map(([n]) => ({ name: n, done: true })) };
}
function progress() { const t = allTasks(); return t.length ? Math.floor((100 * t.filter((x) => x.done).length) / t.length) : 0; }
let lastStage = null;
function stageToast() { if (!s?.b1) return; const n = currentStage().name; if (lastStage && n !== lastStage) toast(`Yeni aşama: ${n}`, 'stage'); lastStage = n; }

// ---------------------------------------------------------------------------
// 4b) REHBER: kayıttaki gerçek duruma göre "şimdi ne yapabilirim?" listesi.
// Görev paneli, tablet, merkez, ipucu ve kilitli düğmeler aynı listeyi kullanır.
// Her adım: t (açık talimat), dir (genel yön), loc (yer/kişi/delil), where, act (JS), btn, wait (süre bekliyor).
// ---------------------------------------------------------------------------
const REQ_Q = { hasan: ['h1', 'h2'], ece: ['c2', 'c3', 'c4', 'c5'], nermin: ['n1', 'n2'], mkeskin: ['m2', 'm3', 'm5'], emre: ['e3'] };
const REQ_FLAGS = ['esik', 'surukleme', 'takvim', 'yatak', 'kutu'];
// Bölge düzeyi yer tarifi (nesne adı vermez): kutunun merkezine göre
function region(o) { const host = o.in ? AREAS[E().area]?.objects.find((x) => x.id === o.in) || o : o, b = host.box, cx = b[0] + b[2] / 2, cy = b[1] + b[3] / 2;
  return `${cy < 40 ? 'üst' : cy > 66 ? 'alt' : 'orta'} ${cx < 34 ? 'sol' : cx > 66 ? 'sağ' : 'orta'} bölge`.replace('orta orta', 'orta'); }
const AREA_DIR = { sokak: 'kurbanın çevresi ve merdivenin dibi henüz tükenmedi.', avlu: 'suyun götüremediği yerlere ve kapının önüne bak.', depo: 'Sami’nin sakladığı şeyler burada; kimsenin bakmadığı yerlere bak.' };
const AREA_IN = { sokak: 'Asmalı Merdiven’de', avlu: 'Keskin Bakkal’ın arka avlusunda', depo: 'Sami’nin deposunda' };
// Dar ekranda bir adıma basınca görev paneli kapanır: sahne ve hedef görünür kalsın.
function run(js) { try { closeModal(); if (matchMedia('(max-width:1000px)').matches) taskOpen = false; Function(js)(); } catch (x) { console.error(x); } }
function areaTodo(a) {
  return AREAS[a].objects.filter((o) => visible(o) && (X[o.id] ? xPending(o) : ((o.ev && !has(o.ev)) || (o.sets && REQ_FLAGS.includes(o.sets) && !flag(o.sets)))));
}
// V4.2: bir nesnede sıradaki işin türü (görev metni için; neyin bulunacağını söylemez)
const KIND_TXT = { look: 'bir ayrıntıya yakından bak', drag: 'bir şeyi çekip aç', take: 'bir delili topla', rotate: 'bir şeyi çevirip arkasına bak', buyutec: 'bir yüzeyi büyüteçle tara', uv: 'bir yüzeyi UV lambasıyla tara', search: 'bir yeri karıştır', use: 'çantandaki bir eşyayı kullan', code: 'bir kilidin şifresini çöz' };
function workKind(o) {
  const x = X[o.id], e = E();
  if (!x) return o.ev && !e.seen.includes(o.id) ? 'gözden kaçan bir delili bul' : o.ev ? 'bir delili topla' : 'bir ayrıntıya yakından bak';
  const at = ZH.stepOf(e, o.id), st = at >= 0 ? x.steps[at] : x.steps.find((y) => y.chain && X[y.chain] && needsWork(y.chain));
  if (!st) return 'bir ayrıntıya yakından bak';
  if (at < 0 && st.chain) return 'açtığın bir eşyanın içine yeniden bak';
  return KIND_TXT[st.kind === 'tool' ? st.tool : st.kind] || KIND_TXT.look;
}
function plan() {
  if (!s?.b1) return [];
  const e = E(), S = [], add = (x) => S.push(x);
  ZH.heal(e); // delili çantadaki yarım inceleme görevde takılı kalmaz
  if (!e.intro && !e.started) add({ k: 'intro', t: 'Merkezde Demir’in brifingini dinle.', dir: 'Ekip seni merkezde bekliyor.', loc: 'Merkez · Demir Karaca', where: 'Merkez', act: 'b1.playIntro()', btn: 'Demir ile görüş' });
  if (!e.started) { add({ k: 'start', t: 'Soruşturma haritasında Beyoğlu dosyasını aç ve olay yerine git.', dir: 'Dosya açıldı; olay yerine gitme zamanı.', loc: 'Soruşturmalar · Beyoğlu', where: 'Harita', act: 'b1.startCase()', btn: 'Beyoğlu’na git' }); return S; }
  if (!e.victim) add({ k: 'victim', t: 'Asmalı Merdiven’de merdivenin dibindeki kurbanı yakından incele.', hereBtn: 'Kurbanı incele', dir: 'Olay yerinde her şey kurbanla başlar.', loc: 'Sokak · merdivenin dibindeki kurban', where: 'Sokak', area: 'sokak', obj: 'kurban', act: "b1.goObj('sokak','kurban')", btn: 'Kurbana git' });
  const areaStep = (a) => {
    if (!areaOpen(a)) return;
    const todo = areaTodo(a);
    if (!e.areas.includes(a) && a !== 'sokak') { add({ k: 'area:' + a, t: `${AREAS[a].name} artık açık: oraya geç.`, dir: 'Yeni bir mekân açıldı.', loc: AREAS[a].name, where: AREAS[a].short, act: `b1.toArea('${a}')`, btn: AREAS[a].short + '’a git' }); return; }
    if (!todo.length || (a === 'sokak' && !e.victim)) return;
    const o = todo[0], n = todo.length, kind = workKind(o), started = X[o.id] && ZH.stepOf(e, o.id) > 0;
    // GDD V5: depoda hedef bir araştırma sorusu; nereye bakılacağını söylemez
    if (a === 'depo' && window.b1.depo?.gated?.()) { add({ k: 'scene:depo:fark', t: 'Önce odayı kira dosyasındaki eski fotoğrafla karşılaştır: yedi farkı süre dolmadan bul.', full: 'Farklar bitmeden oda aranamaz. Süre dolarsa işaretler silinir ve baştan başlarsın.', hereBtn: 'Odaya bak', dir: 'Depo: önce yedi fark', loc: AREAS.depo.name, where: AREAS.depo.short, area: 'depo', act: "b1.toArea('depo')", btn: AREAS.depo.short + '’na git' }); return; }
    if (a === 'depo' && window.b1.depo) { add({ k: 'scene:depo:' + o.id, t: `Sami bu depoda ne saklıyordu? Odayı kendin ara.${GA.help() === 'caylak' ? ` (${region(o)})` : ''}`, full: 'Kaldır, çek, fenerle ve büyüteçle bak. Boş çıkan yerler de bir şey söyler.', hereBtn: 'Odaya bak', dir: 'Depo: ' + AREA_DIR.depo, loc: AREAS.depo.name, where: AREAS.depo.short, area: 'depo', obj: o.id, act: `b1.goObj('depo','${o.id}')`, btn: AREAS.depo.short + '’na git' }); return; }
    // GDD V5 · A2: avlu bir arama sahnesi; hedef soru sorar, kaç iz bulunduğunu sayar, hangisi olduğunu söylemez
    if (a === 'avlu' && window.b1.avlu && !window.b1.avlu.passed()) { add({ k: 'scene:avlu:arama', t: 'Önce avluyu boşalt: alttaki eşyaları süre dolmadan bul.', full: 'Arama bitmeden avludaki izler incelenemez. Süre dolarsa eşyalar yerine konur ve arama baştan başlar.', hereBtn: 'Avluya bak', dir: 'Avlu: önce arama', loc: AREAS.avlu.name, where: AREAS.avlu.short, area: 'avlu', act: "b1.toArea('avlu')", btn: AREAS.avlu.short + '’ya git' }); return; }
    if (a === 'avlu' && window.b1.depo) { const f = AVLU_IZ.filter(izDone).length; add({ k: 'scene:avlu:' + o.id, t: `Sami bu sabah bu avluda mıydı? Bunu gösteren izleri kendin bul (${f}/${AVLU_IZ.length}).${GA.help() === 'caylak' ? ` (${region(o)})` : ''}`, full: 'Avludaki her şeye bakabilirsin; çoğu sıradan. Beş yer bu sabahı anlatıyor. Fener karanlığı, büyüteç küçük ayrıntıyı gösterir.', hereBtn: 'Avluya bak', dir: 'Avlu: ' + (AREA_DIR.avlu || 'gözden kaçan bir yer var.'), loc: AREAS.avlu.name, where: AREAS.avlu.short, area: 'avlu', obj: o.id, act: `b1.goObj('avlu','${o.id}')`, btn: AREAS.avlu.short + '’ya git' }); return; }
    const full = `${AREA_IN[a]} incelenecek ${n} şey kaldı. Sıradaki: ${o.ev ? (e.seen.includes(o.id) ? EV[o.ev].name + ' (topla)' : 'işaretli bölgedeki ayrıntı') : o.name}.`;
    // V4.2: kaç yer kaldığını değil, sıradaki işin türünü söyler (nesnenin adını vermez); Uzman’da bölge yok
    add({ k: 'scene:' + a + ':' + o.id, t: `${AREA_IN[a]} ${n > 1 ? n + ' iş' : 'bir iş'} kaldı. Sıradaki: ${GA.help() === 'uzman' ? '' : region(o) + 'de '}${kind}.`, full, hereBtn: started ? 'Kaldığın yerden devam et' : 'Sıradakini incele', dir: `${AREAS[a].short}: ${AREA_DIR[a] || 'gözden kaçan bir yer var.'}`, loc: `${AREAS[a].short} · ${o.ev && o.needs && o.needs !== 'victim' && o.needs !== 'ev:cuzdan' ? 'az önce açtığın yerin çevresi' : region(o)}`, where: AREAS[a].short, area: a, obj: o.id, act: `b1.goObj('${a}','${o.id}')`, btn: AREAS[a].short + '’a git' });
  };
  if (victimDone() && !e.adli?.read) add(e.adli && b1.adli?.left?.() > 0 ? { k: 'adli:bekle', wait: true, t: `Otopsi sürüyor (kalan ${fmt(b1.adli.left())}). Beklerken diğer işlere devam edebilirsin.`, dir: 'Ön otopsi yapılıyor.', loc: 'Adli Tıp', where: 'Adli Tıp', act: "go('b1adli')", btn: 'Adli Tıp' }
    : e.adli ? { k: 'adli:oku', t: 'Adli Tıp’ta otopsi raporu hazır: raporla iddiaları sına.', dir: 'Kurbanın raporu seni bekliyor.', loc: 'Adli Tıp', where: 'Adli Tıp', act: "go('b1adli')", btn: 'Adli Tıp’a git' }
    : { k: 'adli:gonder', t: 'Kurbanın incelemesi bitti. Cesedi Adli Tıp’a gönder.', dir: 'Ölümün nasıl olduğunu beden söyler.', loc: 'Sokak · kurban', where: 'Sokak', area: 'sokak', obj: 'kurban', act: "b1.goObj('sokak','kurban')", btn: 'Kurbana git' }); // A3: gönderme kararı oyuncunun (kurbanın yanındaki düğme)
  areaStep('sokak');
  if (!e.met.includes('hasan')) add({ k: 'meet:hasan', t: 'Sokakta bu sabahı görmüş biri olabilir. Çevrene bak.', full: GA.dv('Sokaktaki çay ocağına dokun: çaycı Hasan Yıldız seni bekliyor.', 'Sokaktaki çay ocağına tıkla: çaycı Hasan Yıldız seni bekliyor.'), hereBtn: 'Çay ocağına bak', dir: 'Sokakta bu sabahı görmüş biri var.', loc: 'Sokak · sağ taraf', where: 'Sokak', area: 'sokak', obj: 'cayocagi', act: "b1.goObj('sokak','cayocagi')", btn: 'Çay ocağına git' });
  if (!e.met.includes('ece')) add({ k: 'meet:ece', t: 'Kalabalığın arasında konuşmak isteyen biri olabilir.', full: GA.dv('Soldaki güvenlik şeridine dokun: tanık Ece Acar orada.', 'Soldaki güvenlik şeridine tıkla: tanık Ece Acar orada.'), hereBtn: 'Şeride bak', dir: 'Kalabalığın arasında bir tanık var.', loc: 'Sokak · sol taraf', where: 'Sokak', area: 'sokak', obj: 'serit', act: "b1.goObj('sokak','serit')", btn: 'Şeride git' });
  ['hasan', 'ece', 'nermin', 'mkeskin', 'emre'].forEach((k) => {
    if (!e.met.includes(k)) return;
    const q = PEOPLE[k].q.find((x) => REQ_Q[k].includes(x.id) && !asked(k, x.id) && (x.needs || []).every(cond));
    if (q) add({ k: 'talk:' + k + ':' + q.id, t: `${PEOPLE[k].name} ile görüş ve sor: “${q.t}”`, dir: 'Bir tanığın ya da şüphelinin anlatacakları bitmedi.', loc: `Görüşmeler · ${PEOPLE[k].name}`, where: 'Görüşmeler', who: k, act: `b1.talkTo('${k}')`, btn: PEOPLE[k].name + ' ile görüş' });
  });
  if (asked('nermin', 'n2') && !e.contra.includes('n2') && ((e.obs || []).includes('fotoArka') || has('mektup'))) add({ k: 'contra:n2', opt: true, t: 'Nermin Aksoy “kimsesi yoktu” dedi. Bu ifadeyi Analitik Zihin’de bildiklerinle sına.', dir: 'Birinin söylediği, bildiğin bir şeyle uyuşmuyor.', loc: 'Analitik Zihin · Nermin’in ifadesi', where: 'Zihin', act: "b1.zihin.open({sel:'q:n2'})", btn: 'Zihin’i aç' });
  areaStep('avlu');
  [['L1', 'kumas', 'Kumaş parçası'], ['L2', 'sise', 'Rakı şişesi']].forEach(([k, ev, n]) => {
    const j = e.lab[k];
    if (has(ev) && !j) add({ k: 'labgo:' + k, t: `${n} için Laboratuvar’da “${LAB[k].name}” analizini başlat.`, dir: 'Topladığın bir delil analiz bekliyor.', loc: `Laboratuvar · ${n}`, where: 'Laboratuvar', act: "go('lab')", btn: 'Laboratuvara git' });
    else if (j && !j.read) add(tLeft(j) > 0 ? { k: 'labwait:' + k, wait: true, t: `${LAB[k].name} sürüyor (kalan ${fmt(tLeft(j))}). Beklerken diğer işlere devam edebilirsin.`, dir: 'Bir analiz sürüyor.', loc: 'Laboratuvar', where: 'Laboratuvar', act: "go('lab')", btn: 'Laboratuvar' }
      : { k: 'labread:' + k, t: `${LAB[k].name} tamamlandı: Laboratuvar’da “Sonucu incele”ye bas.`, dir: 'Bir analiz sonucu seni bekliyor.', loc: 'Laboratuvar · Defne', where: 'Laboratuvar', act: "go('lab')", btn: 'Sonucu incele' });
  });
  if (e.adli?.read && e.mind && e.mind.assume.sarhos !== 'curuk') add({ k: 'assume:sarhos', opt: true, t: 'Adli tıp raporu geldi. Analitik Zihin’deki varsayımları bu sonuçla sına.', dir: 'Baştan beri kabul edilen bir şey artık sınanabilir.', loc: 'Analitik Zihin · Varsayımlar', where: 'Zihin', act: "b1.zihin.open({sel:'a:sarhos'})", btn: 'Zihin’i aç' });
  if ((e.obs || []).includes('ikiYazi') && (e.obs || []).includes('makbuzYazi') && e.mind && !e.mind.hand) add({ k: 'hand', opt: true, t: 'Elinde fotoğraftaki numaradan başka el yazısı örnekleri de var. Zihin’de karşılaştır.', dir: 'Numarayı kimin yazdığı artık bulunabilir.', loc: 'Analitik Zihin · İkinci el yazısı kartı', where: 'Zihin', act: 'b1.zihin.open()', btn: 'Zihin’i aç' });
  if (has('belge') && !e.puz.p1) add({ k: 'p1', t: 'Yırtılmış belgenin parçalarını birleştir (Bulmaca 1).', dir: 'Elindeki parçalı bir belge okunmayı bekliyor.', loc: 'Delil çantası · yırtılmış belge', where: 'Bulmaca', act: "b1.puzzle('p1')", btn: 'Parçaları birleştir' });
  if (has('anahtar') && !flag('kira')) add({ k: 'rauf', t: 'Anahtarın etiketi bir yere ait. Arşivde Rauf’un kayıtlarına bak.', full: 'Arşivde etiketteki “H.H. B-7”ye uyan hanı seç; ipucu etiketin baş harflerinde ve kapı numarasında.', dir: 'Bir anahtarın nereye ait olduğunu bilen biri var.', loc: 'Arşiv · Rauf Taner', where: 'Arşiv', act: "go('archive')", btn: 'Arşive git' });
  areaStep('depo');
  [['F1', 'Mali inceleme'], ['D1', 'Mazeret doğrulama']].forEach(([k]) => {
    const J = JOBS[k], j = e.jobs[k];
    if (!j && cond(J.needs)) add({ k: 'jobgo:' + k, t: `Bilişim masasında “${J.name}” incelemesini başlat.`, dir: 'Atlas’ın inceleyebileceği yeni bir kayıt var.', loc: 'Bilişim · Atlas', where: 'Bilişim', act: "go('digital')", btn: 'Bilişime git' });
    else if (j && !j.read) add(tLeft(j) > 0 ? { k: 'jobwait:' + k, wait: true, t: `${J.name} sürüyor (kalan ${fmt(tLeft(j))}).`, dir: 'Bir inceleme sürüyor.', loc: 'Bilişim', where: 'Bilişim', act: "go('digital')", btn: 'Bilişim' }
      : { k: 'jobread:' + k, t: `${J.name} tamamlandı: Bilişim masasında ${k === 'D1' ? 'kamera kaydını tara' : 'sonucu incele'}.`, dir: 'Atlas bir sonuç buldu.', loc: 'Bilişim · Atlas', where: 'Bilişim', act: "go('digital')", btn: 'Sonucu incele' });
  });
  [['p2', 'Laboratuvar', 'lab'], ['p3', 'Bilişim', 'digital'], ['p4', 'Görüşmeler', 'suspects'], ['p5', 'Bilişim', 'digital']].forEach(([k, w]) => {
    if (!e.puz[k] && !puzMissing(k).length) add({ k, t: `${PNAME[k]}: gerekenlerin hepsi hazır, bulmacayı çöz.`, dir: 'Elindeki parçalar bir çıkarıma hazır.', loc: `${w} · ${PNAME[k]}`, where: w, act: `b1.puzzle('${k}')`, btn: 'Bulmacayı aç' });
  });
  e.extra.filter((x) => !x.done).forEach((x) => add({ k: 'extra:' + x.k, opt: true, t: EXTRA_NAME[x.k] || 'Ek inceleme', dir: 'Demir teorini yeniden gözden geçirmeni istedi.', loc: 'Tablet · Sorgulama geçmişi', where: 'Tablet', act: "openTablet('ifadeler')", btn: 'Tableti aç' }));
  if (!e.solved && !boardReady().length) add({ k: 'board', t: 'Gerçeklik Panosu’nda sorumlu kişiyi, nedeni ve destekleyen delilleri yerleştir; teoriyi Demir’e sun.', dir: 'Bütün parçalar elinde: teoriyi kurma zamanı.', loc: 'Gerçeklik Panosu', where: 'Pano', act: "go('b1board')", btn: 'Panoya git' });
  if (e.solved && !e.confronted) add({ k: 'final', t: 'Son sorguda Murat Keskin’e soruları delillere dayanarak cevapla ve hükmü açıkla.', dir: 'Teori kabul edildi; son sorgu bekliyor.', loc: 'Görüşme odası · Murat Keskin', where: 'Son sorgu', act: "go('b1final')", btn: 'Son sorguya geç' });
  if (e.confronted && !e.ending) add({ k: 'end', t: 'Merkeze dön: ekip seni bekliyor.', dir: 'Dosya kapanmak üzere.', loc: 'Merkez', where: 'Merkez', act: 'b1.raufFinal()', btn: 'Merkeze dön' });
  if (e.ending) add({ k: 'done', t: 'Dosya kapandı. Sonuç ekranına ve ödüllerine bakabilirsin.', dir: 'Bölüm tamamlandı.', loc: 'Bölüm sonu', where: 'Sonuç', act: "go('b1final')", btn: 'Bölüm sonu' });
  return S;
}
// Önce yapılabilecek adımlar; hepsi süre bekliyorsa bekleyen adım. Liste asla boş kalmaz.
function nextSteps(n = 3) { const S = plan(), ready = S.filter((x) => !x.wait); return (ready.length ? ready.concat(S.filter((x) => x.wait)) : S).slice(0, n); }
function stepHtml(x, cls = '') {
  // Zaten o mekândaysan götürecek yer yok: düğme bunu açıkça söyler (çalışmıyormuş gibi görünmez)
  // Uzman seviyesinde zaten o mekândaysan görev düğmesi ipucu ister (çıkmaz yok); diğer seviyelerde etkileşimi açar
  const here = x.area && /^scene:/.test(x.k) && page === 'b1scene' && E().area === x.area && GA.help() === 'uzman';
  const b = here ? '<button onclick="b1.closeDrawer();b1.hint()" title="Bu mekândasın: sahnede ara ya da ipucu iste">İpucu iste</button>' : `<button class="${x.wait ? '' : 'e1-primary'}" onclick="b1.closeDrawer();b1.run(${esc(JSON.stringify(x.act))})">${esc(btnLabel(x))}</button>`;
  return `<li class="b1-step${x.wait ? ' wait' : ''} ${cls}"><div><small>${esc(x.where)}</small><p>${esc(x.t)}</p></div>${b}</li>`;
}
// Görev düğmesi yalnız mekâna götürür; nesneyi yalnız 3. kademe ipucundaki “Beni oraya götür” işaretler.
let markNext = false;
const hostOf = (a, id) => AREAS[a].objects.find((x) => x.id === id)?.in || id;
function goObj(a, id) {
  id = hostOf(a, id); const mark = markNext; markNext = false;
  if (page !== 'b1scene' || E().area !== a) toArea(a);
  // GDD V5 · A3: görev düğmesi işi oyuncunun yerine yapmaz. Mekâna götürür, kamerayı yöneltir ve yeri gösterir
  // (Çaylak: nesne parlar · Araştırmacı: bölge işaretlenir · Uzman: yalnız mekân). Dokunmak oyuncunun işi.
  // Yarıda bırakılmış bir inceleme (adım > 0) ise kaldığı yerden açılır: bu bir gezinme, yeni iş değil.
  // 3. kademe ipucunun “Beni oraya götür”ü her seviyede nesneyi parlatır.
  if (GA.help() === 'uzman') return; // GR3: Uzman’da delilin yerini gösteren hiçbir ışık yok (ipucu 3. kademe dahil)
  if (depoLocked() && a === 'depo') return; // kilit incelemesi toArea içinde açılır
  if (a === 'depo' && window.b1.depo?.gated?.()) return; // önce yedi fark
  if (a === 'avlu' && window.b1.avlu && !window.b1.avlu.passed()) return; // önce avlu araması
  const show = () => {
    if (page !== 'b1scene' || E().area !== a || window.b1.mek?.isOpen?.()) return;
    if (X[id] && ZH.stepOf(E(), ZH.resume(E(), id)) > 0) { panTo(id); pickObj(id, true); return; }
    if (a === 'depo' && document.querySelector('.dp-scene')) { window.b1.depo?.focus(id); return; }
    panTo(id); hintAt = { target: id, lv: GA.help() === 'caylak' || mark ? 3 : 2 }; refreshHud();
    toast(GA.help() === 'caylak' || mark ? 'Parlayan yere dokun.' : 'İşaretli bölgeye bak.');
  };
  setTimeout(show, 380);
}

// --- Yenilikler: yeni mekân, kişi, soru, analiz, bulmaca açıldığında kalıcı ama sessiz bildirim
function availNow() {
  const e = E(), A = {};
  if (!e.started) return A;
  Object.keys(AREAS).forEach((k) => { if (k !== 'sokak' && areaOpen(k)) A['alan:' + k] = `Yeni mekân: ${AREAS[k].name}`; });
  e.met.forEach((k) => { A['kisi:' + k] = `Görüşmeler listesine eklendi: ${PEOPLE[k].name}`; });
  e.met.forEach((k) => PEOPLE[k].q.forEach((q) => { if (q.needs && q.needs.every(cond)) A['soru:' + q.id] = `Yeni soru · ${PEOPLE[k].name}: “${q.t}”`; }));
  Object.entries(LAB).forEach(([k, L]) => { if (L.needs.every(has)) A['lab:' + k] = `Laboratuvar: ${L.name} başlatılabilir`; if (e.lab[k] && tLeft(e.lab[k]) === 0) A['labok:' + k] = `Laboratuvar: ${L.name} sonucu hazır`; });
  Object.entries(JOBS).forEach(([k, J]) => { if (cond(J.needs)) A['job:' + k] = `Bilişim: ${J.name} başlatılabilir`; if (e.jobs[k] && tLeft(e.jobs[k]) === 0) A['jobok:' + k] = `Bilişim: ${J.name} sonucu hazır`; });
  ['p1', 'p2', 'p3', 'p4', 'p5'].forEach((k) => { if (!puzMissing(k).length) A['puz:' + k] = `Bulmaca açıldı: ${PNAME[k]}`; });
  if (!boardReady().length) A.pano = 'Gerçeklik Panosu’nda teorini sunabilirsin';
  return A;
}
function scanNews() {
  if (!s?.b1) return;
  const e = E(), A = availNow(), keys = Object.keys(A);
  if (!Array.isArray(e.avail)) { e.avail = keys; return; }
  const fresh = keys.filter((k) => !e.avail.includes(k));
  if (!fresh.length) return;
  e.avail = e.avail.concat(fresh);
  fresh.forEach((k) => e.news.unshift({ k, t: A[k], at: Date.now() }));
  e.news = e.news.slice(0, 40);
  // Rozet sessizce artar; yalnızca büyük gelişmeler (bulmaca, pano) kısa bir bildirimle duyurulur.
  e.newsN = Math.min(99, (e.newsN || 0) + fresh.filter((k) => !/^kisi:/.test(k)).length);
  persist();
  const loud = fresh.filter((k) => /^(puz:|pano)/.test(k));
  if (loud.length) setTimeout(() => toast(A[loud[0]], 'info'), 900);
}
function seenNews() { const e = E(); if (e.newsN) { e.newsN = 0; persist(); } }
// Sahne dışındaki ekranlarda: sıradaki adım + ipucu (sade, kapatılabilir değil ama küçük)
function guideChip(withProg, force) {
  const x = nextSteps(1)[0], e = E();
  if (!x || (!e.started && !withProg && !force)) return '';
  return `<aside class="b1-guide${withProg ? ' b1-guide-c' : ''}" aria-label="Sıradaki adım">${withProg ? `<div class="b1-gprog"><span>Dava ilerlemesi <b>%${progress()}</b></span><progress max="100" value="${progress()}"></progress></div>` : ''}<small>SIRADAKİ ADIM${e.newsN ? ` · <b class="b1-newsn">${e.newsN > 9 ? '9+' : e.newsN} yeni</b>` : ''}</small><p>${esc(x.t)}</p><div class="e1-actions"><button class="${x.wait ? '' : 'e1-primary'}" onclick="b1.run(${esc(JSON.stringify(x.act))})">${esc(x.btn)}</button><button onclick="b1.hint()">İpucu</button><button onclick="openTablet('gorevler')">Tüm görevler</button></div></aside>`;
}

// ---------------------------------------------------------------------------
// 5) AÇILIŞ: yağmurlu Beyoğlu → merkez → ekip brifingi
// ---------------------------------------------------------------------------
// Nihai açılış (acilis.js ekranları): Demir’in karşılaması → ilk görev brifingi (isteğe bağlı ekipman)
// → “Göreve başla” → kısa sinematik → olay yeri → (tercih yoksa) yardım seviyesi → varış konuşması.
// Eski ekip açılış konuşması (DLG.merkez) veride duruyor (seslendirme envanteri), açılışta oynatılmaz.
const WELCOME = 'Özel Soruşturmalar Dairesi’ne hoş geldin. Burada insanlar bize hikâyelerini anlatır. Biz ise delillerin anlattıklarına bakarız. Bugün ilk iş günün. İlk dosyan da hazır.';
const BRIEF = {
  place: 'Beyoğlu · Asmalı Merdiven',
  facts: ['Bir adam merdivenli sokakta ölü bulunmuş.', 'Yanında boş bir şişe var.', 'Devriye madde kullanımı ihtimali üzerinde duruyor. Bu kesin bir sonuç değil.'],
  quote: 'Beyoğlu, Asmalı Merdiven. Bakkalın yanındaki merdivenli sokakta bir adam ölü bulunmuş. Devriye, madde kullanımı ihtimali üzerinde duruyor. Yanında boş bir şişe var. Mahallede ona Sami Abi diyorlarmış. Şimdilik bildiklerimiz bunlar.',
  motto: 'Unutma, bir ihtimal henüz gerçek değildir. Önce bak, sonra topla, sonra sor.',
};
function welcome() {
  const e = E();
  if (e.intro || document.getElementById('ac-brief')) return;
  if (e.welcomed) { openBrief(); return; }
  if (page !== 'center') go('center');
  document.body.classList.add('ac-welcome');
  const end = () => { document.body.classList.remove('ac-welcome'); E().welcomed = true; persist(); openBrief(); };
  say([[0, WELCOME, 'notr']], { id: 'merkez_karsilama', lastLabel: 'Devam', keepSkip: true, done: end });
  // Konuşma başka bir yoldan kapanırsa (menü, sayfa değişimi) gizlenen merkez arayüzü geri gelir
  const chk = () => { if (!document.getElementById('ga-talk')) { document.body.classList.remove('ac-welcome'); return; } setTimeout(chk, 400); };
  setTimeout(chk, 800);
}
function openBrief() {
  const e = E(); if (e.intro) return;
  GA.opening.briefing({ title: EP.title, place: BRIEF.place, facts: BRIEF.facts, quote: BRIEF.quote, motto: BRIEF.motto,
    onStart: () => { markIntro(true); playIntro(); } });
}
function playIntro() {
  // Eski “Demir ile görüş” düğmesi ve dış çağrılar: brifing verilmediyse önce karşılama/brifing
  if (!E().intro) { welcome(); return; }
  GA.opening.cinema({ bg: art('acilis_beyoglu'), season: `Sezon 01 · ${EP.seasonTitle}`, title: EP.title, sub: 'Bölüm 01 · Beyoğlu', done: startCase });
}
function markIntro(quiet) { const e = E(); if (!e.intro) { e.intro = true; xp(10); persist(); if (!quiet) toast('Tablet güncellendi: Beyoğlu dosyası açıldı.', 'stage'); } }

// ---------------------------------------------------------------------------
// 6) HARİTA
// ---------------------------------------------------------------------------
GA.registerEpisode(0, { select(el) {
  ensure();
  const e = E(), pv = art('onizleme_beyoglu');
  el.innerHTML = `<div class="e1-preview">
    ${pv ? `<img src="${pv}" alt="Beyoğlu, yağmurlu merdivenli sokak">` : slot('onizleme_beyoglu', 'Beyoğlu önizlemesi')}
    <div><small>SEZON 01 · BÖLÜM 01 · BEYOĞLU</small><h3>${esc(EP.title)}</h3><p><i>${esc(EP.slogan)}</i></p>
    <p>${esc(EP.summary)}</p>
    <p><b>Zorluk:</b> ${EP.difficulty} · <b>Ödüller:</b> ${EP.rewards.gold} altın, ${EP.rewards.credit} kriminal kredi, ${EP.rewards.xp} XP, “İlk Dosyam” rozeti, ofis için çerçeveli İstanbul fotoğrafı</p>
    ${e.intro ? '' : '<p class="ga-note">Önce merkezde Demir’in brifingini dinle; soruşturmaya buradan da başlayabilirsin.</p>'}
    <button class="e1-primary" onclick="b1.startCase()">${e.ending ? 'Dosyayı yeniden incele' : e.started ? 'Soruşturmaya devam et' : 'Soruşturmaya başla'}</button></div></div>`;
  el.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
} });
function openMapCase() { go('map'); setTimeout(() => { window.mapOpen23 && mapOpen23(0); window.caseSelect23 && caseSelect23(0); }, 40); }
function startCase() {
  ensure();
  document.body.classList.remove('ac-welcome'); GA.opening?.closeBriefing?.();
  s.activeCase = 'b1';
  const e = E();
  if (!e.intro) e.intro = true;
  if (!e.started) { e.started = true; xp(10); logEvent('Beyoğlu’na varıldı.'); }
  persist();
  // Yardım tercihi yoksa: sahne açılır, oyuncu kontrolü almadan önce seçim sorulur; varış konuşması seçimden sonra
  if (!e.helpPicked) { toArea(e.area || 'sokak', 'hold'); setTimeout(helpPick, 80); return; }
  toArea(e.area || 'sokak', true);
}
// GR3: üç seviyenin farkı bir bakışta. Maddeler koddaki gerçek davranışı söyler (STUCK_MS, goObj, idleArrow).
const HELP_ROWS = {
  caylak: [[1, 'Yön okları'], [1, 'Hedef nesne hafifçe parlar'], [1, 'Takılınca 45 sn sonra yardım'], [1, 'Hareket öğreticileri']],
  arastirmaci: [[0, 'Yön okları'], [1, 'Yalnız bölge işaretlenir'], [1, 'Takılınca 75 sn sonra hatırlatma'], [1, 'Hareket öğreticileri']],
  uzman: [[0, 'Yön okları'], [0, 'Delilin yerini gösteren ışık yok'], [0, 'Kendiliğinden yardım yok'], [1, 'İpucu yalnız sen istersen']],
};
const HELP_IC = {
  caylak: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a6 6 0 0 0-4 10.5c.8.8 1 1.5 1 2.5h6c0-1 .2-1.7 1-2.5A6 6 0 0 0 12 3zM9 19h6M10 22h4" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>',
  arastirmaci: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M15 15l6 6" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>',
  uzman: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6-5.3-3-5.3 3 1.2-6L3.4 9.3l6-.7z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/></svg>',
};
function helpCards(attr) {
  return `<div class="b1-help b1-help3">${['caylak', 'arastirmaci', 'uzman'].map((k) => `<button ${attr(k)} class="b1-hcard${GA.help() === k ? ' on' : ''}" aria-pressed="${GA.help() === k}">
    ${k === 'arastirmaci' ? '<em class="b1-hrec">Önerilen</em>' : ''}<i class="b1-hic">${HELP_IC[k]}</i><b>${GA.HELP_NAMES[k]}</b>
    <ul>${HELP_ROWS[k].map(([ok, t]) => `<li class="${ok ? 'y' : 'n'}"><span aria-hidden="true">${ok ? '✓' : '✕'}</span>${ok ? '' : '<span class="b1-sr">Yok: </span>'}${esc(t)}</li>`).join('')}</ul></button>`).join('')}</div>`;
}
// V4.1: bölüm başında yardım seviyesi (uzmanlıktan bağımsız; puanı ve ödülü değiştirmez). Sonradan Dosya’dan değişir.
function helpPick() {
  if (E().helpPicked || document.getElementById('ac-help')) return;
  GA.opening.helpLevel({ current: GA.help(), done: (v) => {
    // “Şimdilik geç”: kayıtlı tercih korunur (varsayılan Dengeli)
    if (v) GA.setHelp(v);
    const e = E(); e.helpPicked = true; persist(); refreshAny();
    const k = e.area || 'sokak', lines = DLG[AREAS[k]?.dlg];
    if (page === 'b1scene' && lines) setTimeout(() => say(lines), 300);
    stuckReset(true); idleReset();
  } });
}
// V4.1 Çaylak: sahnede hareketsiz kalınca yön oku. Gizli delili değil, bölgeyi (3×3 ızgara hücresi) ya da
// kullanılacak düğmeyi gösterir. Herhangi bir dokunuşta kalkar.
let idleT = 0;
function idleReset() {
  clearTimeout(idleT); document.querySelectorAll('.b1-arrow').forEach((a) => a.remove());
  if (!s?.b1 || GA.help() !== 'caylak' || !isPlay()) return;
  idleT = setTimeout(idleArrow, window.b1?._idleMs || 25000);
}
function idleArrow() {
  if (GA.help() !== 'caylak' || !isPlay() || busy() || document.getElementById('ga-talk') || document.getElementById('b1-drawer') || $('#e1-closeup .e1-close')) { idleReset(); return; }
  const x = mainGoal(), e = E(); if (!x) return;
  const a = document.createElement('div'); a.className = 'b1-arrow'; a.setAttribute('aria-hidden', 'true');
  if (page === 'b1scene' && x.area === e.area && x.obj) {
    const o = AREAS[e.area].objects.find((y) => y.id === hostOf(e.area, x.obj)), b = o.box;
    const cx = (Math.min(2, Math.floor((b[0] + b[2] / 2) / 33.34)) + 0.5) * 33.34, cy = (Math.min(2, Math.floor((b[1] + b[3] / 2) / 33.34)) + 0.5) * 33.34;
    a.dataset.at = 'bolge'; a.classList.add('in-world'); a.style.left = cx + '%'; a.style.top = cy + '%';
    $('#e1-world')?.append(a);
  } else {
    const t = $('#b1-top .b1-go') || $('#b1-bar [data-bar=dosya]'); if (!t) return;
    const r = t.getBoundingClientRect(); a.dataset.at = t.classList.contains('b1-go') ? 'gorev' : 'dosya';
    Object.assign(a.style, { position: 'fixed', left: r.left + r.width / 2 + 'px', top: (t.closest('#b1-top') ? r.bottom + 8 : r.top - 52) + 'px' });
    if (t.closest('#b1-top')) a.classList.add('up');
    document.body.append(a);
  }
}
['pointerdown', 'keydown'].forEach((k) => window.addEventListener(k, idleReset, true));

// V4.2 TAKILMA YARDIMI: oyuncu bir süre ilerleyemezse (yeni delil, gözlem, adım ya da görev yok) ilgili ekip üyesi
// kısa bir satırla yardım eder. Üç kademe: 1) yön, 2) yer (bölgeyi hafifçe işaretler), 3) tarif (nesneyi ya da
// görev düğmesini gösterir). Cevabı söylemez; diyalog penceresi açmaz, oyunu durdurmaz. Uzman seviyesinde kapalı.
// Dokunuşlar sıradaki kademeyi erteler ama sıfırlamaz; yalnız ilerleme sıfırlar.
let stuckT = 0, stuckSig = '';
const stuck = { lv: 0 };
const STUCK_MS = { caylak: 45000, arastirmaci: 75000, uzman: 0 };
const WHO_AT = { Sokak: 1, Avlu: 1, Depo: 1, Laboratuvar: 1, Bilişim: 2, Arşiv: 4, Görüşmeler: 3, 'Son sorgu': 3 };
function stuckMs() { const m = window.b1?._stuckMs; return m !== undefined && m !== null ? m : STUCK_MS[GA.help()] || 0; }
function progSig() {
  if (!s?.b1) return '';
  const e = E(), x = mainGoal();
  return [x?.k, progress(), e.ev.length, (e.obs || []).length, Object.values(e.x || {}).map((v) => v.at + (v.done ? 'd' : '')).join(''), Object.keys(e.talk || {}).map((k) => e.talk[k].length).join('')].join('|');
}
function stuckReset(poke) {
  clearTimeout(stuckT);
  const sig = progSig();
  if (sig !== stuckSig) { stuckSig = sig; stuck.lv = 0; }
  if (!poke && !sig) return;
  const ms = stuckMs();
  if (!ms || !s?.b1 || !isPlay()) return;
  stuckT = setTimeout(stuckTick, ms);
}
function stuckTick() {
  if (!s?.b1 || !stuckMs() || !isPlay()) return;
  if (progSig() !== stuckSig) { stuckReset(); return; }
  // Konuşma, çekmece ya da pencere açıkken araya girmez; biraz sonra yeniden bakar
  if (document.getElementById('ga-talk') || document.getElementById('b1-drawer') || $('.e1-modal')) { stuckT = setTimeout(stuckTick, 4000); return; }
  stuck.lv = Math.min(3, stuck.lv + 1);
  const mk = window.b1.mek, ic = mk?.isOpen?.() && mk._t.cur(), st = ic && mk._t.curStep();
  if (st) {
    // İnceleme açık: nasıl yapılacağını söyler; 2. kademede etkileşim bölgesi hafifçe belirir
    const txt = stuck.lv === 1 ? `${st.label}. ${mk._t.why(st)}` : stuck.lv === 2 ? 'Hafifçe işaretlediğim yere bak.' : `${st.label}: işaretli yerde dene. ${mk._t.why(st)}`;
    if (stuck.lv >= 2 && !ic.root.querySelector('.ix-aid')) ic.inner.insertAdjacentHTML('beforeend', `<span class="ix-aid" style="${mk._t.box(mk._t.zoneOf(st))}"></span>`);
    mk.bark(unmet(1) ? 0 : 1, txt, true); // takılma yardımı sırayı beklemez (oyuncu bir süredir hareketsiz)
  } else {
    const x = mainGoal(); if (!x) return;
    const w0 = WHO_AT[x.where] ?? 0, who = unmet(w0) ? 0 : w0, here = x.obj && page === 'b1scene' && E().area === x.area;
    let txt;
    if (stuck.lv === 1) txt = x.dir;
    else if (stuck.lv === 2) { txt = `Bak: ${x.loc}.${here ? ' Bölgeyi hafifçe işaretledim.' : ''}`; if (here) { hintAt = { target: hostOf(x.area, x.obj), lv: 2 }; refreshHud(); } }
    else {
      txt = x.full || x.t;
      if (here) { hintAt = { target: hostOf(x.area, x.obj), lv: 3 }; refreshHud(); }
      const g = $('#b1-top .b1-go'); if (g) { g.classList.remove('pulse'); void g.offsetWidth; g.classList.add('pulse'); }
    }
    window.b1.mek?.bark(who, txt, true);
  }
  if (stuck.lv < 3) stuckT = setTimeout(stuckTick, stuckMs());
}
// Dokunuş: kademeyi sıfırlamaz, yalnız sıradakini erteler. İlerleme varsa sıfırlanır.
['pointerdown', 'keydown'].forEach((k) => window.addEventListener(k, () => setTimeout(() => stuckReset(true), 0), true));

// ---------------------------------------------------------------------------
// 7) OLAY YERİ: üç mekân, yakın inceleme, delil toplama, tarama, ipucu
// ---------------------------------------------------------------------------
function areaOpen(k) { const a = AREAS[k]; return E().started && (!a.need || cond(a.need)); }
// V4.6b: ceset Adli Tıp’a gönderilince sahneden kalkar
// (cüzdan ve fotoğraf zinciri bitmeden gönderilemez; eski kayıtta zincir yarımsa ceset yerinde kalır)
function visible(o) { return !o.in && (!o.needs || cond(o.needs)) && !(o.kind === 'victim' && E().adli && !needsWork('kurban')); }
const victimDone = () => !!E().victim && !needsWork('kurban');
// v4: kapsayıcının içindeki delil (o.in) kendi düğmesini almaz; görseli sahnede durur (gizli olanlar hariç).
function drawn(o) { return o.in ? !o.hide : visible(o); }
const X = D.X, ZH = window.B1_ZIHIN;
// Avluda bu sabahı anlatan beş yer (gizli nesne araması: 10 nesne, 5 önemli gözlem)
const AVLU_IZ = ['esik', 'izler', 'oluk', 'birikinti', 'cop'];
function izDone(id) { const o = AREAS.avlu.objects.find((x) => x.id === id); return X[id] ? ZH.objDone(E(), id) : !!(o?.sets && flag(o.sets)); }
function depoLocked() { return !!X.kilit && ZH.stepOf(E(), 'kilit') >= 0; }
function xPending(o) { const x = X[o.id]; return !!x && !ZH.objDone(E(), o.id) && (needsWork(o.id) || REQ_FLAGS.includes(o.sets)); }
// Zincirde (kurban → cüzdan → fotoğraf) henüz alınmamış delil ya da zorunlu gözlem var mı
function needsWork(id) { const e = E(), x = X[id]; if (!x) return false; if (ZH.stepOf(e, id) >= 0 && x.steps.some((st) => !st.opt && (st.ev || st.obs))) return true; return x.steps.some((st) => st.chain && X[st.chain] && needsWork(st.chain)); }
let objListOpen = false, sel = null, zoom = 1, panX = 0, panY = 0, miss = [], lockUntil = 0, hintAt = {}, scanUntil = 0, taskOpen = false;
function sceneView() {
  const e = E(), A1 = AREAS[e.area], bg = art(A1.img);
  // Yenileme ya da yarıda bırakma: yardım tercihi hâlâ yoksa sahnede, kontrol verilmeden önce sorulur (bir kez)
  if (e.started && !e.helpPicked) setTimeout(helpPick, 80);
  // GDD V5: Sami'nin deposu katmanlı 2.5D sahne (bolum01-depo.js); kilit açılana kadar eski görünüm
  const DP = e.area === 'depo' && !depoLocked() && window.b1.depo ? window.b1.depo : null;
  // GDD V5 · A2: sokak ve avluda fener/büyüteç (aynı araç çubuğu)
  const TW = !DP && bg && window.b1.depo?.twAreas?.includes(e.area) ? window.b1.depo : null;
  return `<div class="e1-scene b1-scene ${bg ? 'has-art' : 'no-art'} light-${A1.light} b1-area-${e.area}${e.area === 'depo' && depoLocked() ? ' b1-locked' : ''}${DP ? ' dp-scene' : ''}${TW ? ' dp-tw' : ''}${e.area === 'avlu' && window.b1.avlu && !window.b1.avlu.passed() ? ' avl-gate' : ''}" id="e1-scene">
    ${A1.light === 'rain' ? '<div class="b1-rain b1-rain-out"></div>' : ''}
    <div class="b1-stage" id="b1-stage"><div class="e1-world" id="e1-world" style="transform:translate(${panX}px,${panY}px) scale(${zoom})">
      ${DP ? DP.world() : bg ? `<img class="e1-bg" src="${bg}" alt="${esc(A1.name)}" draggable="false">` : `<div class="b1-noart"><div class="b1-noart-shapes"></div><div class="b1-noart-label"><b>Sahne görseli bekleniyor</b><small>${ART}${esc(ASSET[A1.img]?.dosya || A1.img + '.webp')}</small></div></div>`}${!DP && bg ? window.b1.avlu?.layers() || '' : ''}
      ${A1.light === 'rain' ? '<div class="b1-rain"></div><div class="b1-rain far"></div>' : '<div class="e1-ambient"></div>'}${TW ? TW.twWorld() : ''}
      ${DP ? '' : A1.objects.filter(drawn).map((o) => {
        const sp = layerArt(o);
        return sp && !(o.ev && has(o.ev)) ? `<img class="b1-sprite" src="${sp}" alt="" draggable="false" style="left:${o.box[0]}%;top:${o.box[1]}%;width:${o.box[2]}%;height:${o.box[3]}%">` : '';
      }).join('')}
      ${DP ? '' : A1.objects.filter((o) => visible(o) && !(o.ev && has(o.ev))).sort((a, b) => (a.ev ? 1 : 0) - (b.ev ? 1 : 0) || b.box[2] * b.box[3] - a.box[2] * a.box[3]).map((o) => {
        const done = X[o.id] ? ZH.objDone(e, o.id) : o.ev ? has(o.ev) : e.seen.includes(o.id);
        const hint = (hintAt.target === o.id && hintAt.lv >= 3) || (scanUntil > Date.now() && o.ev && !has(o.ev));
        const noimg = bg && ASSET['nesne_' + o.id] && !layerArt(o);
        return `<button class="e1-obj${noimg ? ' b1-noimg' : ''}${sel === o.id ? ' sel' : ''}${done ? ' done' : ''}${hint ? ' hint' : ''}${o.ev ? ' b1-evobj' : ''}" style="left:${o.box[0] + o.box[2] / 2}%;top:${o.box[1] + o.box[3] / 2}%;width:${o.box[2]}%;height:${o.box[3]}%" data-obj="${o.id}" aria-label="${esc(objName(o))}"><span>${esc(objName(o))}</span></button>`;
      }).join('')}
      ${!DP && bg ? window.b1.avlu?.hits() || '' : ''}
      ${hintAt.lv === 2 ? (() => { const o = A1.objects.find((x) => x.id === hintAt.target); if (!o) return ''; const r = Math.max(o.box[2], o.box[3]) * 1.6 + 14, cx = o.box[0] + o.box[2] / 2 + (o.box[1] % 7) - 3, cy = o.box[1] + o.box[3] / 2 + (o.box[0] % 5) - 2; return `<div class="b1-hintzone" style="left:${cx}%;top:${cy}%;width:${r}%;height:${r * 1.3}%"></div>`; })() : ''}
    </div><button class="b1-pan l" aria-label="Sahneyi sola kaydır" onclick="b1.panStep(1)">‹</button><button class="b1-pan r" aria-label="Sahneyi sağa kaydır" onclick="b1.panStep(-1)">›</button>${DP ? DP.ui() : TW ? TW.twUi() : ''}${!DP && bg ? window.b1.avlu?.ui() || '' : ''}</div>
    ${topStrip()}
    ${bottomBar()}
    <div id="e1-closeup"></div>
  </div>`;
}
// ---------------------------------------------------------------------------
// 7b) V4.1 SORUŞTURMA ARAYÜZÜ: üstte tek satır (mekân · hedef · iki ölçü), altta tek sıra
// (Çanta · Zihin · Dosya · İpucu). Dünya ekranın geri kalanını kaplar. Yönetim (mağaza, ofis,
// kariyer) yalnız Merkez’de; soruşturma sayfalarında v26 menüsü gizlenir.
// ---------------------------------------------------------------------------
const PLAY = ['b1scene', 'b1adli', 'lab', 'digital', 'suspects', 'interview', 'archive', 'evidence', 'b1board', 'b1final'];
const isPlay = () => !!s?.b1 && active() && E().started && PLAY.includes(page) && !document.querySelector('.ac-scr');
const HELP_TXT = { caylak: 'Oklar ve hareket öğreticileri; takılınca yön gösterilir.', arastirmaci: 'Hareket öğreticileri; ipucu yalnız istersen.', uzman: 'Öğretici ve ok yok; görev düğmesi yalnız mekâna götürür.' };
// Tek temel hedef: ilk zorunlu, beklemeyen adım (yoksa bekleyen; o da yoksa herhangi biri)
function mainGoal() { const S = plan(); return S.find((x) => !x.opt && !x.wait) || S.find((x) => !x.opt) || S[0] || null; }
// A3: hedef mekândayken düğme işi yapmaz, yeri gösterir; yarım kalmış incelemede “kaldığın yerden” der
function btnLabel(x) {
  if (!(x.area && page === 'b1scene' && E().area === x.area)) return x.btn;
  if (x.obj && X[x.obj] && ZH.stepOf(E(), ZH.resume(E(), x.obj)) > 0) return 'Kaldığın yerden devam et';
  if (x.area === 'depo' && x.hereBtn) return x.hereBtn;
  return GA.help() === 'caylak' ? 'Yerini göster' : 'Bölgeyi göster';
}
// GR3: ortak arayüz simgeleri (tüm ekranlarda aynı çizgi dili)
const svgI = (d, f) => `<svg class="b1-ic" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${d}</g></svg>`;
const UI = {
  pin: svgI('<path d="M12 21s-6-5.6-6-11a6 6 0 0 1 12 0c0 5.4-6 11-6 11z"/><circle cx="12" cy="10" r="2.2"/>'),
  chev: svgI('<path d="M9 6l6 6-6 6"/>'),
  send: svgI('<path d="M21 3L10 14M21 3l-7 18-4-7-7-4z"/>'),
  menu: svgI('<path d="M4 7h16M4 12h16M4 17h16"/>'),
  bag: svgI('<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18"/>'),
  mind: svgI('<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.8.8 1 1.5 1 2.5h6c0-1 .2-1.7 1-2.5A6 6 0 0 0 12 3z"/>'),
  folder: svgI('<path d="M3 6a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>'),
  bulb: svgI('<path d="M9 18h6M10 21h4M8.5 14.5A5 5 0 1 1 15.5 14.5c-.7.6-1 1.3-1 2.5h-5c0-1.2-.3-1.9-1-2.5z"/>'),
  hand: svgI('<path d="M8 13V5.5a1.5 1.5 0 0 1 3 0V11M11 10V4.5a1.5 1.5 0 0 1 3 0V11M14 10.5V6a1.5 1.5 0 0 1 3 0v7c0 4-2.5 8-7 8-3 0-4.5-1.5-6-4l-1.6-2.8a1.5 1.5 0 0 1 2.6-1.5L8 15"/>'),
  torch: svgI('<path d="M14 3l7 7-4 2-5-5zM12 7l-8.5 8.5a2 2 0 0 0 0 2.8l2.2 2.2a2 2 0 0 0 2.8 0L17 12M5 3v2M2 6h2M8 2l-1 1.5"/>'),
  lens: svgI('<circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l6 6"/>'),
  eye: svgI('<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'),
  photo: svgI('<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-8 8"/>'),
};
function topStrip() {
  const e = E(), x = mainGoal(), here = page === 'b1scene' ? AREAS[e.area].short : ({ b1adli: 'Adli Tıp', lab: 'Laboratuvar', digital: 'Bilişim', suspects: 'Görüşmeler', interview: 'Görüşmeler', archive: 'Arşiv', evidence: 'Deliller', b1board: 'Pano', b1final: 'Son sorgu', tablet: 'Tablet' })[page] || '';
  // Zaten hedef ekrandaysan “oraya git” düğmesi gösterilmez (işlevsiz düğme olmasın); Uzman o mekândaysa da gösterilmez
  // V4.2: hedef mekândaysan düğme “X’e git” demez; doğrudan yapılacak işi söyler (Çaylak/Araştırmacı)
  const lbl = x ? btnLabel(x) : '';
  const goBtn = x && x.act !== `go('${page}')` && !(x.area && page === 'b1scene' && e.area === x.area && GA.help() === 'uzman') ? `<button class="b1-go" onclick="b1.run(${esc(JSON.stringify(x.act))})" aria-label="${esc(lbl)}">${UI.send}${esc(lbl)}</button>` : '';
  const pr = progress();
  return `<div id="b1-top" class="b1-top b1-top3"><button class="b1-loc" onclick="b1.places()" aria-label="Mekân değiştir: ${esc(here)}">${UI.pin}<span>${esc(here)}</span>${UI.chev}</button>
    <div class="b1-goal"><button class="b1-goal-t" onclick="b1.dosya('gorevler')"><small>HEDEF</small><span>${esc(x ? x.t : 'Dosya kapandı.')}</span></button></div>
    <div class="b1-metrics"><span class="b1-metric" data-m="dava" title="Dava ilerlemesi: tamamlanan görevler. Teorinin doğru olup olmadığını söylemez.">Dava<span class="b1-sr"> ilerlemesi</span> %${pr}<i class="b1-pbar" aria-hidden="true"><i style="width:${pr}%"></i></i></span>${(() => { const x = support(); return `<span class="b1-metric" data-m="destek" data-s="${x.k}" title="${esc(x.tip)}"><span class="b1-mlab">Kanıt desteği: </span>${esc(x.t)}</span>`; })()}</div>${goBtn}
    <button class="b1-menu" onclick="b1.dosya()" aria-label="Menü: Dosya, odalar ve yardım seviyesi">${UI.menu}</button></div>`;
}
function bottomBar() {
  const e = E(), n = e.newsN || 0, ready = labReady() || jobReady();
  if (e.cantaSeen == null) e.cantaSeen = e.ev.length;
  setTimeout(() => window.b1?.zihin?.notify?.(), 0); // GR3: yeni delilde Çanta kısa süre parlar (açınca söner)
  const badge = (t, cls = '') => t ? `<i class="b1-badge ${cls}">${t}</i>` : '';
  return `<nav id="b1-bar" class="b1-bar" aria-label="Soruşturma">
    <button data-bar="canta" onclick="b1.canta()"${e.ev.length > (e.cantaSeen ?? e.ev.length) ? ' class="b1-glow"' : ''}>${UI.bag}<span>Çanta</span>${badge(e.ev.length)}</button>
    <button data-bar="zihin" onclick="b1.zihin.open()">${UI.mind}<span>Zihin</span>${window.b1?.zihin?.badge?.() || ''}</button>
    <button data-bar="dosya" onclick="b1.dosya()" aria-label="Dosya${ready ? ', hazır sonuç var' : n ? ', yeni kayıt var' : ''}">${UI.folder}<span>Dosya</span>${ready ? badge('!', 'new') : n ? '<i class="b1-badge dot" aria-hidden="true"></i>' : ''}</button>
    <button data-bar="ipucu" onclick="b1.hint()">${UI.bulb}<span>İpucu</span></button>${window.b1?.mini?.avBtn?.() || ''}</nav>`;
}
// Çekmece (Çanta / Dosya / Mekânlar): sahnenin üstünde, kapatınca kaldığın yere dönersin
function drawer(title, body, cls = '') {
  let el = document.getElementById('b1-drawer');
  if (!el) { el = document.createElement('div'); el.id = 'b1-drawer'; document.body.append(el); el.addEventListener('click', (ev) => { if (ev.target === el || ev.target.closest('[data-close]')) closeDrawer(); }); }
  el.className = 'b1-drawer ' + cls;
  el.innerHTML = `<div class="b1-dr-in" role="dialog" aria-label="${esc(title)}"><header><b>${esc(title)}</b><button class="e1-x" data-close="1" aria-label="Kapat">×</button></header><div class="b1-dr-body">${body}</div></div>`;
  requestAnimationFrame(() => el.classList.add('on'));
}
// Uzmanlık ek araştırması düğmesi (mekân ya da iş için). Yalnız o uzmanlıkta ve gözlem henüz yokken görünür.
function spxBtn(where, cls = '') {
  const f = Object.entries(D.SPX).find(([fx, x]) => where(x) && GA.sum(fx) && !E().obs.includes(x.obs));
  return f ? `<button class="${cls} b1-spx" onclick="b1.closeDrawer();b1.mek.extra('${f[0]}')"><b>${esc(f[1].label)}</b><small>uzmanlık · ek gözlem</small></button>` : '';
}
function closeDrawer() { const el = document.getElementById('b1-drawer'); if (el) el.remove(); }
function canta() {
  E().cantaSeen = E().ev.length; document.querySelector('#b1-bar [data-bar=canta]')?.classList.remove('b1-glow');
  const e = E(), a = e.area, n = ZH.areaCount(e, a), scanN = GA.sum('scan') - (e.scans[a] || 0);
  const tools = [['Büyüteç', 'İncelemede bir yüzeyi yakından tarar.'], ['Fener', 'Karanlık köşeleri aydınlatır (depoda sahnenin altındaki araç çubuğundan).'], ['UV lambası', 'İncelemede gözle görülmeyen izleri gösterir.']];
  drawer('Çanta', `<section><h4>Araçlar</h4><div class="b1-tools">${tools.map(([t, d]) => `<div class="b1-tool"><b>${t}</b><small>${d}</small></div>`).join('')}
      ${GA.sum('scan') && page === 'b1scene' ? `<button class="b1-tool" onclick="b1.closeDrawer();b1.scan()" ${scanN <= 0 ? 'disabled' : ''}><b>Alan taraması</b><small>Bu mekânda ${Math.max(0, scanN)} hak</small></button>` : ''}
      ${page === 'b1scene' ? spxBtn((x) => x.area === a, 'b1-tool') : ''}</div></section>
    <section><h4>${esc(AREAS[a].name)}</h4><p class="b1-counts"><span>Deliller ${n.ev[0]}/${n.ev[1]}</span><span>Gözlemler ${n.obs[0]}/${n.obs[1]}</span></p></section>
    <section><h4>Deliller (${e.ev.length})</h4><div class="b1-dr-ev">${e.ev.length ? e.ev.map((k) => `<button onclick="b1.closeDrawer();b1.evInfo('${k}')" title="${esc(EV[k].name)}">${evThumb(k)}<small>${esc(EV[k].name)}</small></button>`).join('') : '<p><small>Topladığın deliller burada.</small></p>'}</div>
      <div class="e1-actions"><button onclick="b1.closeDrawer();go('evidence')">Delil envanteri</button></div></section>
    ${page === 'b1scene' ? `<details class="b1-objlist"><summary>Nesne listesi (erişilebilir seçim)</summary>${AREAS[a].objects.filter(visible).map((o) => `<button onclick="b1.closeDrawer();b1.pick('${o.id}')">${esc(objName(o))}</button>`).join('')}</details>` : ''}`, 'canta');
}
function dosya(tab) {
  seenNews();
  const e = E(), S = plan(), x = mainGoal(), opt = S.filter((y) => y.opt && y !== x), st = currentStage();
  const news = (e.news || []).filter((m) => !m.k || newsLive(m.k)).slice(0, 5);
  const rooms = [['center', 'Merkez'], ...(E().adli ? [['b1adli', 'Adli Tıp']] : []), ['lab', 'Laboratuvar'], ['digital', 'Bilişim'], ['suspects', 'Görüşmeler'], ['archive', 'Arşiv'], ['b1board', 'Gerçeklik Panosu'], ['tablet', 'Tablet']];
  drawer('Dosya', `<section><h4>Şimdi</h4><ol class="b1-steps">${x ? stepHtml(x) : '<li>Dosya kapandı.</li>'}</ol>
      ${opt.length ? `<h4>İsteğe bağlı</h4><ol class="b1-steps opt">${opt.map((y) => stepHtml(y)).join('')}</ol>` : ''}
      <details class="b1-stagelist"><summary>Aşama: ${esc(st.name)} · ${st.items.filter((t) => t.done).length}/${st.items.length}</summary><ul>${st.items.map((t) => `<li class="${t.done ? 'done' : ''}">${esc(t.name)}</li>`).join('')}</ul></details>
      ${news.length ? `<h4>Yenilikler</h4><ul class="b1-news">${news.map((m) => `<li>${esc(m.t)}</li>`).join('')}</ul>` : ''}
      ${talkLog()}</section>
    <section><h4>Ekip ve odalar</h4><div class="b1-rooms">${rooms.map(([p, t]) => `<button onclick="b1.closeDrawer();go('${p}')">${t}${(p === 'lab' && labReady()) || (p === 'digital' && jobReady()) ? '<i class="e1-dot"></i>' : ''}</button>`).join('')}</div></section>
    <section><h4>Ses</h4><button class="b1-music${GA.audio?.musicOn?.() === false ? '' : ' on'}" aria-pressed="${GA.audio?.musicOn?.() !== false}" onclick="b1.toggleMusic(this)">${musicLabel()}</button></section>
    <section><h4>Yardım seviyesi</h4>${helpCards((k) => `onclick="b1.setHelp('${k}')"`)}
      <p><small>Yardım seviyesi puanı ve ödülü değiştirmez; uzmanlığından bağımsızdır.</small></p></section>`, 'dosya');
}
// Müzik aç/kapat (Dosya menüsü); ayar Ayarlar’daki “Arka plan müziği açık” ile aynıdır
const musicLabel = () => (GA.audio?.musicOn?.() === false ? 'Müzik: Kapalı · aç' : 'Müzik: Açık · kapat');
function toggleMusic(btn) {
  const on = !(GA.audio?.musicOn?.() !== false); GA.audio?.setMusic?.(on);
  if (btn) { btn.textContent = musicLabel(); btn.classList.toggle('on', on); btn.setAttribute('aria-pressed', String(on)); }
  toast(on ? 'Müzik açıldı.' : 'Müzik kapatıldı.');
}
// Konuşma kaydı: geçilen konuşmalar dahil son satırlar Dosya’da okunur (önemli ipucu kaybolmaz)
function talkLog() {
  const L = (s.log || []).slice(-40);
  if (!L.length) return '';
  return `<details class="b1-talklog"><summary>Konuşma kaydı · son ${L.length} satır</summary><ol>${L.map(([n, x]) => `<li><b>${esc(n || '')}</b> ${esc(x || '')}</li>`).join('')}</ol>
    <button onclick="GA.showLog()">Tüm konuşma geçmişi</button></details>`;
}
GA.skipNote = () => { if (s?.activeCase === 'b1') toast('Geçilen konuşma Dosya’da: Konuşma kaydı'); else coreToast('Geçilen konuşma kayıtta: Ayarlar › Konuşma geçmişi'); };
function places() {
  const e = E();
  drawer('Mekânlar', `<div class="b1-rooms">${Object.keys(AREAS).map((k) => `<button ${areaOpen(k) ? '' : 'disabled'} class="${page === 'b1scene' && e.area === k ? 'on' : ''}" onclick="b1.closeDrawer();b1.toArea('${k}')">${esc(AREAS[k].name)}${areaOpen(k) ? '' : ' · kilitli'}</button>`).join('')}
    <button onclick="b1.closeDrawer();go('center')">Merkez</button></div>`, 'yer');
}
// Artık geçerli olmayan bildirim listeden düşer (başlatılmış analiz için "başlatılabilir" gibi)
function newsLive(k) {
  const e = E(), [t, v] = k.split(':');
  if (t === 'lab') return !e.lab[v];
  if (t === 'labok') return !e.lab[v]?.read;
  if (t === 'job') return !e.jobs[v];
  if (t === 'jobok') return !e.jobs[v]?.read;
  if (t === 'puz') return !e.puz[v];
  if (k === 'pano') return !e.solved;
  if (t === 'alan') return !e.areas.includes(v);
  return true;
}

// Sahne katmanı: önce nesne_<id>; delil için yoksa delilin yakın çekim görseli (ayrı sahne katmanı üretmek isteğe bağlı).
function layerArt(o) { return art('nesne_' + o.id) || (o.ev ? art('delil_' + o.ev) : null); }
function objName(o) { return o.ev ? (has(o.ev) || E().seen.includes(o.id) ? EV[o.ev].name : 'Dikkat çeken bir şey') : o.name; }
function bindScene() {
  const sc = $('#e1-scene'), w = $('#e1-world');
  if (!sc) return;
  let drag = null;
  // Sürükleme nesnelerin üstünden de başlayabilir (telefonda sahnenin çoğu nesneyle kaplı); sürüklemeden sonra gelen tıklama yok sayılır.
  let dragged = 0;
  sc.addEventListener('pointerdown', (ev) => { if (ev.target.closest('#e1-closeup,#b1-top,#b1-bar') || (ev.target.closest('button') && !ev.target.closest('.e1-obj,.dp-layers button,.avl-hit'))) return; drag = { x: ev.clientX, y: ev.clientY, px: panX, py: panY, moved: false }; });
  sc.addEventListener('pointermove', (ev) => {
    if (!drag) return;
    const dx = ev.clientX - drag.x, dy = ev.clientY - drag.y;
    if (Math.hypot(dx, dy) > 6) drag.moved = true;
    if (drag.moved) { setPan(drag.px + dx, drag.py + dy); w.style.transform = `translate(${panX}px,${panY}px) scale(${zoom})`; }
  });
  sc.addEventListener('pointerup', (ev) => { if (drag && drag.moved) dragged = Date.now(); else if (drag && ev.target.closest('.e1-world') && !ev.target.closest('.e1-obj,.dp-layers button,.avl-hit')) misClick(); drag = null; });
  sc.addEventListener('pointercancel', () => { drag = null; });
  sc.addEventListener('dblclick', (ev) => { if (ev.target.closest('#b1-top,#b1-bar,#e1-closeup')) return; if (zoom > 1.05) zoomReset(); else zoomBy(1.8); });
  sc.addEventListener('wheel', (ev) => { ev.preventDefault(); zoomBy(ev.deltaY < 0 ? 1.1 : 0.9); }, { passive: false });
  sc.querySelectorAll('[data-obj]').forEach((b) => b.addEventListener('click', (ev) => { ev.stopPropagation(); if (Date.now() - dragged < 300) return; if (window.b1.avlu?.blocked(b.dataset.obj)) return; /* avlu: arama bitmeden deliller kapalı */ if (window.b1.mini?.avTap?.(b.dataset.obj)) return; /* V4.5 ayrıntı avı: yalnız sahnedeki doğrudan dokunuş */ pickObj(b.dataset.obj); }));
  requestAnimationFrame(panEdges);
  if (sc.classList.contains('dp-scene')) window.b1.depo?.bind();
  else if (sc.classList.contains('dp-tw')) window.b1.depo?.bindTw();
  window.b1.avlu?.bind();
  // Odak ekrandaki bir alana geçince tarayıcı sahneyi kendisi kaydırmasın (kaydırma yalnız pan ile)
  { const sc = $('#b1-stage'); if (sc) sc.addEventListener('scroll', () => { if (sc.scrollLeft || sc.scrollTop) sc.scrollLeft = sc.scrollTop = 0; }); }
}
// Kaydırma sınırı: dünya sahneden genişse (telefonda dikey) yakınlaştırmadan da yatay kaydırılabilir.
function setPan(x, y) {
  const sc = $('#b1-stage') || $('#e1-scene'), w = $('#e1-world');
  if (!sc || !w) { panX = panY = 0; return; }
  const mx = Math.max(0, (w.offsetWidth * zoom - sc.clientWidth) / 2), my = Math.max(0, (w.offsetHeight * zoom - sc.clientHeight) / 2);
  panX = Math.max(-mx, Math.min(mx, x)); panY = Math.max(-my, Math.min(my, y));
  panEdges();
}
// Nesneyi görüş alanının ortasına getirir (ipucu, “Göster”, nesne listesi)
function panTo(id) {
  const o = AREAS[E().area].objects.find((x) => x.id === id), w = $('#e1-world');
  if (!o || !w) return;
  const fx = (o.box[0] + o.box[2] / 2) / 100 - 0.5, fy = (o.box[1] + o.box[3] / 2) / 100 - 0.5;
  setPan(-fx * w.offsetWidth * zoom, -fy * w.offsetHeight * zoom);
  w.style.transform = `translate(${panX}px,${panY}px) scale(${zoom})`;
}
function zoomBy(k) { zoom = Math.max(1, Math.min(2.4, zoom * k)); setPan(panX, panY); const w = $('#e1-world'); if (w) w.style.transform = `translate(${panX}px,${panY}px) scale(${zoom})`; }
// V4.2: sürüklemenin dokunma karşılığı: ‹ › düğmeleri sahneyi görüş genişliğinin yarısı kadar kaydırır
function panStep(d) {
  const sc = $('#b1-stage'), w = $('#e1-world'); if (!sc || !w) return;
  setPan(panX + d * sc.clientWidth * 0.55, panY);
  w.classList.add('glide'); w.style.transform = `translate(${panX}px,${panY}px) scale(${zoom})`;
  setTimeout(() => w.classList.remove('glide'), 400); panEdges();
}
// Sahneyi yatayda dünyanın fx oranındaki noktayı ortalayacak şekilde kaydırır (0..1)
function panToX(fx) {
  const sc = $('#b1-stage'), w = $('#e1-world'); if (!sc || !w) return;
  setPan(-(fx - 0.5) * w.offsetWidth * zoom, panY);
  w.classList.add('glide'); w.style.transform = `translate(${panX}px,${panY}px) scale(${zoom})`;
  setTimeout(() => w.classList.remove('glide'), 400); panEdges();
}
// Sahnenin alt kenarını görünür kılar (yer seviyesindeki eşyalar şeridin altında kalmasın); yukarı kaydırma serbest kalır
function panBottom() {
  const w = $('#e1-world'); if (!w) return;
  setPan(panX, -1e9); w.style.transform = `translate(${panX}px,${panY}px) scale(${zoom})`;
}
function panEdges() {
  const sc = $('#b1-stage'), w = $('#e1-world'); if (!sc || !w) return;
  const mx = Math.max(0, (w.offsetWidth * zoom - sc.clientWidth) / 2);
  sc.classList.toggle('can-l', panX < mx - 2); sc.classList.toggle('can-r', panX > -mx + 2);
}
function zoomReset() { zoom = 1; panX = panY = 0; zoomBy(1); }
// GDD V5: sahne içi yakınlaşma (pencere açmadan); cx, cy dünyanın yüzdesi
function camTo(cx, cy, z) {
  const w = $('#e1-world'); if (!w) return;
  zoom = Math.max(1, Math.min(3.4, z || 1));
  setPan(-(cx / 100 - 0.5) * w.offsetWidth * zoom, -(cy / 100 - 0.5) * w.offsetHeight * zoom);
  w.classList.add('glide'); w.style.transform = `translate(${panX}px,${panY}px) scale(${zoom})`;
  setTimeout(() => w.classList.remove('glide'), 450);
}
function misClick() {
  // Donma düzeltmesi: A3’ten sonra oyuncu nesneyi kendi arıyor; boş dokunuşlar sahneyi kilitlemez (yalnız Uzman’da kısa kilit)
  if (GA.help() !== 'uzman') return;
  const now = Date.now();
  miss = miss.filter((t) => now - t < 4000); miss.push(now);
  const L = GA.lock();
  if (miss.length >= L.at) { lockUntil = now + L.ms; miss = []; toast('Dikkatini topla. Rastgele dokunmak yerine ortamı incele.', 'warn'); }
}
function pickObj(id, force) {
  if (E().area === 'avlu' && window.b1.avlu?.blocked(id)) return; // avlu araması bitmeden delil incelenmez
  if (E().area === 'depo' && window.b1.depo?.gated?.()) { window.b1.depo.say('Önce yedi farkı bul.'); return; } // depo: farklar bitmeden arama yok
  if (!force && Date.now() < lockUntil) { toast('Birkaç saniye bekle ve ortama yeniden bak.', 'warn'); return; }
  const e = E(), o = AREAS[e.area].objects.find((x) => x.id === id);
  if (!o || !visible(o)) return;
  sel = id;
  if (hintAt.target === id) hintAt = {};
  const first = !e.seen.includes(id);
  if (first) { e.seen.push(id); xp(2, 'Gözlem', 1); }
  if (depoLocked() && e.area === 'depo' && window.b1.mek?.inspect) { window.b1.mek.inspect('kilit'); return; }
  if (e.area === 'depo' && window.b1.depo?.handles(id) && document.querySelector('.dp-scene')) { persist(); window.b1.depo.focus(id); return; }
  if (X[o.id] && window.b1.mek?.inspect) { persist(); document.querySelectorAll('.e1-obj').forEach((b) => b.classList.toggle('sel', b.dataset.obj === id)); const tg = ZH.resume(e, id); window.b1.mek.inspect(tg, tg !== id); return; }
  if (o.sets && !flag(o.sets)) { setFlag(o.sets); if (o.sets === 'yatak' || o.sets === 'kutu') setTimeout(() => toast('Yakından bakınca yeni bir şey fark ettin.'), 300); }
  if (o.meet) meet(o.meet);
  persist();
  openCloseup(o);
  if (first && o.dlg) say(DLG[o.dlg]);
  if (o.sets) setTimeout(refreshHud, 50);
  document.querySelectorAll('.e1-obj').forEach((b) => b.classList.toggle('sel', b.dataset.obj === id));
  stageToast();
}
function meet(p, quiet) { if (Array.isArray(p)) { p.forEach((x) => meet(x)); return; } const e = E(); if (!e.met.includes(p)) { e.met.push(p); persist(); if (!quiet) toast(`${PEOPLE[p].name} görüşmeler listesine eklendi.`); } }
function openCloseup(o) {
  const e = E(), box = $('#e1-closeup');
  if (!box) return;
  box.classList.toggle('left', o.box[0] + o.box[2] / 2 > 50);
  if (o.kind === 'victim') {
    box.innerHTML = shell(o, `<div class="e1-close-art">${art('kurban_sami') ? `<img class="e1-evimg" src="${art('kurban_sami')}" alt="">` : slot('kurban_sami', 'Kurban (yakın plan)')}</div><p>${esc(o.text)}</p>${e.victim ? '<p class="e1-detail">Kimlik: Sami Aydın, 57. Ağızda alkol kokusu yok; başın arkasında köşeli bir yüzeye çarpma izi; yattığı basamak temiz.</p>' : ''}`,
      e.victim ? `<span class="e1-okline">Defne ile incelendi</span><button class="e1-primary" onclick="b1.adli.send()">${e.adli ? 'Adli Tıp raporunu aç' : 'Cesedi Adli Tıp’a gönder'}</button>` : '<button class="e1-primary" onclick="b1.verifyVictim()">Defne ile incele</button>');
    return;
  }
  const oimg = art(o.img || '') || art('nesne_' + o.id);
  const ofig = oimg ? `<div class="e1-close-art"><img class="e1-evimg" src="${oimg}" alt=""></div>` : '';
  if (o.to) { box.innerHTML = shell(o, `<p>${esc(o.text)}</p>`, `<button class="e1-primary" onclick="b1.toArea('${o.to}')">${esc(AREAS[o.to].short)} · geç</button>`); return; }
  // Cüzdan ve olay yeri paketi: kedi kapları ve şerit geniş yakın bakışta (isteğe bağlı; Görüş düğmesi doğrudan görüşmeyi açar)
  if (o.id === 'kedi' && window.b1.mek?.view && art('nesne_kedi')) {
    box.innerHTML = '';
    window.b1.mek.view({ title: objName(o), name: 'Kedi kapları', text: o.text, cls: 'ixv-kedi', focus: [11.45, 62.2, 14, 18.67],
      sp: [{ img: 'nesne_kedi', box: o.box, cls: 'ixv-shadow' }], foot: 'Kayda geçti. Fiziksel iz olay yerinde kalır; fotoğrafı tablette.' });
    return;
  }
  if (o.meet && o.id === 'serit' && window.b1.mek?.view && art('karakter_' + o.meet)) {
    box.innerHTML = '';
    const P = PEOPLE[o.meet];
    window.b1.mek.view({ title: objName(o), name: 'Şerit ve kalabalık', text: o.text, cls: 'ixv-serit', focus: [0, 6, 20, 26.67],
      sp: [{ img: 'karakter_' + o.meet, crop: [13, 17, 24, 80], cls: 'ixv-person' }],
      side: `<p class="ixv-who"><b>${esc(P.name)}</b><span>Tanık · ${esc(P.job || '')}${P.age ? ', ' + P.age : ''}</span></p>`,
      act: `<button type="button" class="e1-primary ixv-meet" data-vgo>${esc(P.name)} · Görüş</button>`, go: () => talkTo(o.meet) });
    return;
  }
  if (o.meet) { box.innerHTML = shell(o, `<p>${esc(o.text)}</p>`, `<button class="e1-primary" onclick="b1.talkTo('${o.meet}')">${esc(PEOPLE[o.meet].name)} ile görüş</button>`); return; }
  if (!o.ev) { box.innerHTML = shell(o, `${ofig}<p>${esc(o.text)}</p>`, o.stay ? '<small>Kayda geçti. Fiziksel iz olay yerinde kalır; fotoğrafı tablette.</small>' : '<small>Not alındı. Delil olarak toplanmadı.</small>'); return; }
  const d = EV[o.ev], got = has(o.ev), det = e.details.includes(o.ev), ph = e.photos.includes(o.ev);
  const u = d.unit;
  const send = got && u ? (u === 'lab' ? '<button onclick="go(\'lab\')">Laboratuvara gönder</button>' : u === 'archive' ? '<button onclick="go(\'archive\')">Rauf’a götür</button>' : `<button onclick="b1.puzzle('${u.split(':')[1]}')">${u === 'puzzle:p1' ? 'Parçaları birleştir' : 'İncele'}</button>`) : '';
  box.innerHTML = shell(o, `<div class="e1-close-art${box.dataset.big === o.id ? ' big' : ''}" id="e1-close-art">${evThumb(o.ev, true)}</div>
    <p>${esc(d.desc)}</p>${det ? `<p class="e1-detail">Büyüteç: ${esc(d.detail)}</p>` : ''}`,
  `<button onclick="b1.magnify('${o.ev}')" ${det ? 'disabled' : ''}>Büyüteçle incele</button>
   <button onclick="b1.photo('${o.ev}')" ${ph ? 'disabled' : ''}>${ph ? 'Fotoğraflandı' : 'Fotoğraf çek'}</button>
   <button onclick="b1.bigger('${o.id}')">Büyüt</button>
   ${got ? '<span class="e1-okline">Delil çantasında</span>' : `<button class="e1-primary" onclick="b1.collect('${o.ev}')">Delil olarak topla</button>`}${send}`);
}
function shell(o, body, actions) {
  return `<div class="e1-close" role="dialog" aria-label="${esc(objName(o))}"><button class="e1-x" onclick="b1.closeCloseup()" aria-label="Kapat">×</button>
    <div class="tag">YAKIN İNCELEME</div><h3>${esc(objName(o))}</h3>${body}<div class="e1-actions">${actions}</div></div>`;
}
function closeCloseup() { sel = null; const b = $('#e1-closeup'); if (b) b.innerHTML = ''; document.querySelectorAll('.e1-obj.sel').forEach((x) => x.classList.remove('sel')); }
function reopen() { const o = AREAS[E().area].objects.find((x) => x.id === sel); if (o) openCloseup(o); }
function magnify(k) { const e = E(); if (!e.details.includes(k)) { e.details.push(k); xp(3, 'Gözlem', 2); persist(); } reopen(); }
function photo(k) { const e = E(); if (!e.photos.includes(k)) { e.photos.push(k); persist(); const f = document.createElement('div'); f.className = 'e1-flash'; document.body.append(f); setTimeout(() => f.remove(), 400); } reopen(); }
function bigger(id) { const b = $('#e1-closeup'); b.dataset.big = b.dataset.big === id ? '' : id; reopen(); }
function verifyVictim() {
  const e = E();
  if (e.victim) return;
  e.victim = true; xp(15, 'Gözlem', 3); gain('victim', 2); logEvent('Kurban Defne ile incelendi: Sami Aydın.');
  persist(); meet('nermin');
  say(DLG.kurban, { choices: [
    ['Yani madde kullanımı değil mi?', () => say(DLG.kurban_soru)],
    ['Ceplerine ve paltosuna bakalım.', () => {}],
  ] });
  refreshHud(); stageToast();
  setTimeout(() => toast('Paltonun cebinde, düğmesinde ve basamağın kenarında incelenecek yeni ayrıntılar var.'), 600);
}
// Çantaya ekleme (diyalogsuz): inceleme katmanı kullanır. Zaten varsa false.
function collectSilent(k) {
  const e = E();
  if (has(k)) return false;
  e.ev.push(k);
  if (!e.details.includes(k)) e.details.push(k);
  xp(10, 'Gözlem', 2); gain('ev:' + k, 2); logEvent(`Delil toplandı: ${EV[k].name}.`);
  if (k === 'kimlik') setFlag('sirket');
  persist(); window.b1.mek?.stamp ? window.b1.mek.stamp('delil', EV[k].name, evThumb(k)) : GA.audio.sfx('yeni_delil');
  return true;
}
function collect(k) {
  const e = E();
  if (has(k)) { toast('Bu delil zaten çantanda.'); return; }
  e.ev.push(k);
  if (!e.details.includes(k)) e.details.push(k); // ayrıntı kaybolmasın: toplanınca deftere de işlenir
  xp(10, 'Gözlem', 2); gain('ev:' + k, 2); logEvent(`Delil toplandı: ${EV[k].name}.`);
  if (k === 'kimlik') setFlag('sirket');
  persist();
  flyToBar();
  if (window.b1.mek?.stamp) window.b1.mek.stamp('delil', EV[k].name, evThumb(k)); else { GA.audio.sfx('yeni_delil'); toast(`${EV[k].name} delil çantasına eklendi`); }
  if (DLG[k]) { if (window.b1.mek?.barkSeq) window.b1.mek.barkSeq(DLG[k]); else say(DLG[k]); }
  reopen();
  setTimeout(refreshHud, 650);
  stageToast();
}
function flyToBar() {
  const from = $('#e1-close-art'), to = $('#b1-bar [data-bar=canta]');
  if (!from || !to) return;
  const a = from.getBoundingClientRect(), b = to.getBoundingClientRect(), c = from.cloneNode(true);
  c.className = 'e1-fly';
  Object.assign(c.style, { left: a.left + 'px', top: a.top + 'px', width: a.width + 'px', height: a.height + 'px' });
  document.body.append(c);
  c.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${b.left + b.width / 2 - a.left - a.width / 2}px,${b.top - a.top}px) scale(.2)`, opacity: 0.2 }], { duration: 600, easing: 'cubic-bezier(.5,0,.3,1)' }).onfinish = () => c.remove();
}
function refreshHud() {
  if (page !== 'b1scene') return;
  const b0 = $('#e1-closeup'), keep = b0?.innerHTML, big = b0?.dataset.big;
  render();
  const b = $('#e1-closeup');
  if (b && keep) { b.innerHTML = keep; b.dataset.big = big || ''; reopen(); }
}
function toArea(k, force) {
  if (!areaOpen(k)) {
    if (!E().started) { startCase(); return; }
    lockedModal(AREAS[k].name, k === 'depo' ? [...M(has('anahtar'), 'Arka avludaki eski anahtarı bul', areaOpen('avlu') ? "b1.goObj('avlu','o_anahtar')" : personAct('ece')), { t: 'Anahtarı Arşiv’de Rauf’a göster', act: has('anahtar') ? "go('archive')" : areaOpen('avlu') ? "b1.toArea('avlu')" : personAct('ece') }]
      : [{ t: 'Ece Acar’a sor: “Bu sabah onu gördün mü?” (Sami’yi avluya girerken görmüş)', act: personAct('ece') }]);
    return;
  }
  const e = E();
  s.activeCase = 'b1';
  e.area = k; sel = null; zoom = 1; panX = panY = 0; hintAt = {};
  const first = !e.areas.includes(k);
  if (first) e.areas.push(k);
  if (first && k === 'avlu') meet('mkeskin');
  persist();
  go('b1scene');
  // v4: depo kapısı kilitliyse önce anahtar kullanılır (konuşma kapı açılınca gelir)
  if (depoLocked() && k === 'depo') { setTimeout(() => window.b1.mek?.inspect('kilit'), 350); return; }
  if (force === 'hold') return;
  if (first || force) {
    const lines = DLG[AREAS[k].dlg];
    if (first && lines) setTimeout(() => say(lines, k === 'depo' ? { choices: [['Eşyalarına dikkatle dokunacağım.', () => say(DLG.depo_secim)], ['Hemen aramaya başlayalım.', () => {}]] } : {}), 450);
  }
}
function evInfo(k) {
  if (X['ev:' + k] && window.b1.mek?.inspect) { window.b1.mek.inspect('ev:' + k); return; }
  const d = item(k), box = $('#e1-closeup');
  if (!box) return;
  box.innerHTML = `<div class="e1-close"><button class="e1-x" onclick="b1.closeCloseup()" aria-label="Kapat">×</button><div class="tag">DELİL</div><h3>${esc(d.name)}</h3>
    <div class="e1-close-art">${evThumb(k, true)}</div>${EV[k] ? `<p>${esc(EV[k].desc)}</p>${E().details.includes(k) ? `<p class="e1-detail">${esc(EV[k].detail)}</p>` : ''}<p><small>Yer: ${esc(AREAS[EV[k].area].name)} · Durum: ${esc(evStatus(k))}</small></p>` : ''}
    <div class="e1-actions">${EV[k]?.unit === 'puzzle:p1' ? '<button onclick="b1.puzzle(\'p1\')">Parçaları birleştir</button>' : ''}${k === 'defter' ? '<button onclick="b1.puzzle(\'p3\')">Hesabı yap</button>' : ''}</div></div>`;
}
function evStatus(k) {
  const e = E();
  if (k === 'kumas') return e.puz.p2 ? 'karşılaştırıldı: Murat Keskin’in önlüğü' : e.lab.L1?.read ? 'analiz tamam, karşılaştırma bekliyor' : e.lab.L1 ? 'analizde' : 'laboratuvar bekliyor';
  if (k === 'sise') return e.lab.L2?.read ? 'analiz tamam: içilmemiş, sahnelenmiş' : e.lab.L2 ? 'analizde' : 'laboratuvar bekliyor';
  if (k === 'belge') return e.puz.p1 ? 'birleştirildi: emanet senedi' : 'birleştirilmeyi bekliyor';
  if (k === 'anahtar') return flag('kira') ? 'Hamam Han, depo B-7' : 'etiket çözülmeyi bekliyor';
  if (k === 'defter') return e.puz.p3 ? 'hesap tamam: kalan 30.000 TL' : 'hesap bekliyor';
  if (k === 'kimlik') return 'Saraçoğlu Ticaret, 2005’te tasfiye';
  if (k === 'cuzdan') return 'kimlik teyit edildi: Sami Aydın, 10.01.1969';
  if (k === 'mektup') return 'postalanmamış; alıcı Elif Aydın, Karşıyaka';
  return 'kayıtta';
}
function scan() {
  const e = E();
  if ((e.scans[e.area] || 0) >= GA.sum('scan')) return;
  e.scans[e.area] = (e.scans[e.area] || 0) + 1; persist();
  scanUntil = Date.now() + 4000;
  const left = AREAS[e.area].objects.filter((o) => o.ev && !has(o.ev) && visible(o)).length;
  toast(left ? `Alan taraması: ${left} delil bölgesi işaretlendi.` : 'Alan taraması: şu an görünür bir delil kalmadı; ayrıntıları incele.');
  refreshHud(); setTimeout(refreshHud, 4100);
}
// İpucu (bu bölümde ücretsiz, her ekranda): gerçek ilerleme durumuna göre
// 1) genel yön  2) yer, kişi ya da delil (olay yerinde bölge vurgulanır)  3) açık talimat + “Beni oraya götür”
let hintSt = { k: null, lv: 0 };
function hint() {
  const e = E();
  if (!e.started && !e.intro) { say([[0, 'Önce merkeze gel; dosyayı birlikte açalım.', 'notr']]); return; }
  const x = nextSteps(1)[0];
  if (!x) { say(DLG.ipucu_bos); return; }
  const lv = hintSt.k === x.k ? Math.min(3, hintSt.lv + 1) : 1;
  hintSt = { k: x.k, lv };
  e.hints++; persist();
  // V4.2: ilk iki kademe oyunu durdurmayan kısa satır; o işin ekip üyesi söyler. 3. kademe “Beni oraya götür” seçeneği sunar.
  const who = WHO_AT[x.where] ?? 0, bark = (t) => (window.b1.mek?.bark ? window.b1.mek.bark(who, t, true) : say([[who, t, 'dusunme']]));
  if (lv === 1) { bark(`İpucu 1/3 · ${x.dir} Bir daha istersen nereye bakacağını söylerim.`); return; }
  if (lv === 2) {
    if (x.obj && page === 'b1scene' && e.area === x.area) { hintAt = { target: hostOf(x.area, x.obj), lv: 2 }; if (matchMedia('(max-width:1000px)').matches) taskOpen = false; refreshHud(); }
    bark(`İpucu 2/3 · Bak: ${x.loc}.${x.obj && page === 'b1scene' && e.area === x.area ? ' Bölgeyi hafifçe işaretledim.' : ''}`);
    return;
  }
  say([[who, `İpucu 3/3 · ${x.full || x.t}`, 'ciddi']], { choices: [['Beni oraya götür', () => { markNext = true; run(x.act); }], ['Kendim yapacağım', () => {}]] });
}

// ---------------------------------------------------------------------------
// 8) LABORATUVAR (Defne) ve BİLİŞİM (Atlas): saniyeli, kayıtta süren işler
// ---------------------------------------------------------------------------
function tLeft(j) { return j ? Math.max(0, Math.ceil((j.end - Date.now()) / 1000)) : null; }
const labSec = (k) => Math.max(5, Math.round(LAB[k].sec * GA.mul('lab')));
const jobSec = (k) => Math.max(5, Math.round(JOBS[k].sec * GA.mul(JOBS[k].kind)));
function labReady() { const e = s?.b1; return !!e && Object.keys(e.lab).some((k) => !e.lab[k].read && tLeft(e.lab[k]) === 0); }
function jobReady() { const e = s?.b1; return !!e && Object.keys(e.jobs).some((k) => !e.jobs[k].read && tLeft(e.jobs[k]) === 0); }
function timerHtml(kind, k, j) {
  const left = tLeft(j), dur = Math.max(1, Math.round((j.end - j.start) / 1000));
  return `<div class="e1-timer" data-b1t="${kind}:${k}">${fmt(left)}</div><progress max="${dur}" value="${dur - left}"></progress>
    <button class="e1-primary" data-focus onclick="b1.focusTask('${kind}','${k}')">${esc(focusInfo(kind, k).btn)}</button>
    <small>Ya da bekle: başka işlere geçebilirsin, süre oyun kapalıyken de işler.</small>`;
}
// Analizi kendin netleştir: kredi ile hızlandırma yerine kısa bir el işi (mikroskop / görüntü / döküm odağı).
// Sonuç ve hikâye aynıdır; yalnız bekleme biter. Beklemek de serbest.
let focusT = 50;
function focusInfo(kind, k) {
  if (kind === 'lab') {
    const src = art('delil_' + LAB[k].needs[0]);
    return { btn: 'Mikroskobu kendin ayarla', tag: 'LABORATUVAR · ' + LAB[k].name.toUpperCase(), title: 'Mikroskobu netleştir', txt: 'Odak çubuğunu kaydır. Görüntü netleşince analiz biter.', skill: LAB[k].skill,
      pic: src ? `<img class="b1-focus-pic" src="${src}" alt="${esc(EV[LAB[k].needs[0]]?.name || '')}" draggable="false">` : '<div class="b1-focus-pic lab" aria-hidden="true"></div>' };
  }
  const J = JOBS[k], cam = J.kind === 'digital';
  return { btn: cam ? 'Görüntüyü kendin netleştir' : 'Dökümü kendin netleştir', tag: 'BİLİŞİM · ' + J.name.toUpperCase(), title: cam ? 'Kamera görüntüsünü netleştir' : 'Taranmış dökümü netleştir', txt: 'Odak çubuğunu kaydır. Görüntü netleşince inceleme biter.', skill: J.skill,
    pic: cam ? '<div class="b1-focus-pic cam" aria-hidden="true"><i class="door"></i><i class="shop"></i><b>● KAYIT</b></div>' : '<div class="b1-focus-pic doc" aria-hidden="true"></div>' };
}
function focusTask(kind, k) {
  const job = () => (kind === 'lab' ? E().lab : E().jobs)[k];
  if (!job() || !tLeft(job())) return;
  const F = focusInfo(kind, k);
  focusT = 18 + Math.floor(Math.random() * 64);
  const v0 = focusT > 50 ? 6 : 94;
  modal(`<div class="tag">${esc(F.tag)}</div><h2>${esc(F.title)}</h2><p>${esc(F.txt)}</p>
    <div class="b1-focus"><div class="b1-focus-view">${F.pic}</div><label class="b1-focus-bar"><span>Odak</span><input type="range" min="0" max="100" value="${v0}" aria-label="Odak"></label><p class="b1-focus-msg" role="status" aria-live="polite"></p></div>
    <div class="e1-actions"><button data-wait>Vazgeç, beklerim</button></div>`, (root) => {
    const r = root.querySelector('input[type=range]'), pic = root.querySelector('.b1-focus-pic'), msg = root.querySelector('.b1-focus-msg');
    let okT = null, done = false;
    const finish = () => {
      if (done) return; done = true; pic.style.filter = 'none'; r.disabled = true;
      const j = job(); if (j && tLeft(j) > 0) { j.end = Date.now(); xp(3, F.skill, 1); persist(); }
      msg.textContent = 'Netleşti. Sonuç hazır.'; GA.audio?.sfx?.('bulundu');
      setTimeout(() => { if (document.querySelector('#e1-modal .b1-focus')) closeModal(); render(); }, 700);
    };
    const upd = () => {
      if (done) return;
      const d = Math.abs(+r.value - focusT);
      pic.style.filter = `blur(${(d / 6).toFixed(1)}px)`;
      msg.textContent = d < 4 ? 'Net. Bir an öyle tut…' : d < 12 ? 'Yaklaştın.' : '';
      clearTimeout(okT); if (d < 4) okT = setTimeout(finish, 600);
    };
    r.addEventListener('input', upd); r.addEventListener('change', upd); upd();
    root.querySelector('[data-wait]').onclick = () => closeModal();
  }, 'b1-focus-card');
}
function labView() {
  const e = E();
  const p2open = e.lab.L1?.read;
  return `<section class="e1-room b1-room b1-sahne b1-lab"><div class="tag">KRİMİNAL LABORATUVAR · DEFNE SARAN</div><h2>Analizler</h2>${perfBar()}
    <p>Topladığın delilleri analize gönder. Analiz sürerken olay yerine dönebilir, tanıklarla konuşabilirsin; bittiğinde bildirim gelir.</p>
    ${GA.mul('lab') < 1 ? `<p class="ga-note">Uzmanlığın laboratuvar sürelerini %${Math.round((1 - GA.mul('lab')) * 100)} kısaltıyor.</p>` : ''}
    <div class="e1-labgrid">${Object.entries(LAB).map(([k, L]) => {
      const j = e.lab[k], left = tLeft(j), ready = L.needs.every(has);
      let body;
      if (!j) body = ready ? `<button class="e1-primary" onclick="b1.labStart('${k}')">Analizi başlat · ${labSec(k)} sn</button>` : `<small>Gereken: ${L.needs.map((n) => esc(EV[n].name)).join(', ')} (olay yerinden topla)</small>`;
      else if (left > 0) body = timerHtml('lab', k, j);
      else if (!j.read) body = '<button class="e1-primary" onclick="b1.labRead(\'' + k + '\')">Sonucu incele</button>';
      else body = `<p>${esc(L.short)}</p><button onclick="b1.replay('lab','${k}')">Defne’yi yeniden dinle</button>`;
      return `<article class="e1-labcard b1-bag${j && left === 0 && !j.read ? ' ready' : ''}${j && left > 0 ? ' busy' : ''}"><div class="b1-bag-pic">${L.needs.filter(has).map((n) => evThumb(n)).join('') || '<i class="b1-bag-empty">Delil yok</i>'}<span class="b1-bag-tag">DELİL ${L.needs.map((n) => 'D' + String(EV_ORDER.indexOf(n) + 1).padStart(2, '0')).join('+')}</span></div><small>${L.needs.map((n) => esc(EV[n].name)).join(' + ')}</small><h3>${esc(L.name)}</h3>${body}</article>`;
    }).join('')}
    <article class="e1-labcard b1-micro${p2open && !e.puz.p2 ? ' ready' : ''}${!p2open && !e.puz.p2 ? ' kilitli' : ''}"><small>BULMACA 2 · MİKROSKOP</small><h3>Kumaş eşleştirme</h3>${e.puz.p2 ? '<p class="e1-okline">Eşleşti: Murat Keskin’in iş önlüğü</p><button onclick="b1.puzzle(\'p2\')">Karşılaştırmayı aç</button>' : p2open ? '<button class="e1-primary" onclick="b1.puzzle(\'p2\')">Örnekleri karşılaştır</button>' : '<small>Kumaş analizi tamamlanınca açılır.</small>'}</article></div>
    
    </section>`;
}
function labStart(k) {
  const e = E(), L = LAB[k];
  if (e.lab[k] || !L.needs.every(has)) return;
  e.lab[k] = { start: Date.now(), end: Date.now() + labSec(k) * 1000, read: false };
  xp(5); persist(); logEvent(`${L.name} başlatıldı.`);
  if (Object.keys(e.lab).length === 1) say(DLG.lab_ilk);
  render(); stageToast();
}
function speed(kind, k) {
  const j = (kind === 'lab' ? E().lab : E().jobs)[k], c = GA.speedCost(1);
  if (!j || !tLeft(j)) return;
  if (s.credit < c) { toast('Kriminal kredin yetersiz. İşlem kendiliğinden tamamlanacak.', 'warn'); return; }
  s.credit -= c; j.end = Date.now(); persist(); render();
}
function labRead(k) {
  const e = E(), L = LAB[k];
  if (!e.lab[k] || tLeft(e.lab[k]) > 0 || e.lab[k].read) return;
  e.lab[k].read = true; xp(15, L.skill, 4); logEvent(`${L.name} sonucu okundu.`); persist(); render();
  say(L.result, { done: () => { if (k === 'L1' && !e.puz.p2) { if (!p2Missing().length) puzzle('p2'); else toast('Kumaş karşılaştırması için eksik: ' + mtxt(p2Missing()), 'info'); } } });
  stageToast();
}
function digitalView() {
  const e = E();
  if (!flag('atlas')) { setFlag('atlas'); persist(); setTimeout(() => say(DLG.atlas_ilk), 300); }
  const rows = [
    ['Şirket kimliği sorgusu', has('kimlik'), flag('sirket'), 'Sonucu dinle', "b1.replay('dlg','kimlik')", 'Depodaki şirket kimliği gerekiyor (bisküvi kutusu)'],
    ['Bulmaca 3 · Kayıp para hesabı', p3Missing().length === 0, e.puz.p3, 'Hesabı yap', "b1.puzzle('p3')", 'p3'],
    ['Bulmaca 5 · Olay kronolojisi', p5Missing().length === 0, e.puz.p5, 'Kronolojiyi kur', "b1.puzzle('p5')", 'p5'],
  ];
  return `<section class="e1-room b1-room b1-sahne digital"><div class="tag">DİJİTAL ARAŞTIRMA · ATLAS ERGİN</div><h2>Bilişim masası</h2>${perfBar()}
    <p>Atlas: “Bir kayıt tek başına gerçeği kanıtlamaz. Ama doğru sıraya koyarsan çok şey anlatır.”</p>
    <div class="b1-dig-desk">
    <div class="e1-diglist b1-tabletlist">${rows.map(([t, avail, ok, label, fn, why]) => `<article class="${ok ? 'ok' : ''}"><b>${t}</b>${ok ? `<span>Tamamlandı</span><button onclick="${fn}">Tekrar aç</button>` : avail ? `<button class="e1-primary" onclick="${fn}">${label}</button>` : lockedRow(why)}</article>`).join('')}</div>
    <div class="b1-monitors"><h3>Süreli incelemeler</h3>
    ${GA.mul('digital') < 1 || GA.mul('finance') < 1 ? `<p class="ga-note">Uzmanlık etkisi: dijital ×${GA.mul('digital').toFixed(2)} · mali ×${GA.mul('finance').toFixed(2)} süre</p>` : ''}
    <div class="e1-labgrid">${Object.entries(JOBS).map(([k, J]) => {
      const j = e.jobs[k], left = tLeft(j), ready = cond(J.needs);
      let body;
      if (!j) body = ready ? `<button class="e1-primary" onclick="b1.jobStart('${k}')">İncelemeyi başlat · ${jobSec(k)} sn</button>` : `<small>${esc(J.needText)}</small>`;
      else if (left > 0) body = timerHtml('job', k, j);
      else if (!j.read) body = `<button class="e1-primary" onclick="b1.jobRead('${k}')">${k === 'D1' ? 'Kamera kaydını tara' : 'Sonucu incele'}</button>`;
      else body = `<p>${esc(J.short)}</p><button onclick="b1.replay('job','${k}')">Atlas’ı yeniden dinle</button>${spxBtn((x) => x.job === k)}`;
      return `<article class="e1-labcard b1-monitor${j && left === 0 && !j.read ? ' ready' : ''}${j && left > 0 ? ' busy' : ''}${!j && !ready ? ' kilitli' : ''}"><small>${J.kind === 'digital' ? 'DİJİTAL' : 'MALİ'}</small><h3>${esc(J.name)}</h3>${body}</article>`;
    }).join('')}</div></div></div>
    </section>`;
}
function jobStart(k) {
  const e = E(), J = JOBS[k];
  if (e.jobs[k] || !cond(J.needs)) return;
  e.jobs[k] = { start: Date.now(), end: Date.now() + jobSec(k) * 1000, read: false };
  xp(5); persist(); logEvent(`${J.name} başlatıldı.`); render();
}
function jobRead(k) {
  const e = E(), J = JOBS[k];
  if (!e.jobs[k] || tLeft(e.jobs[k]) > 0 || e.jobs[k].read) return;
  if (k === 'D1' && window.b1.mek?.camera) { window.b1.mek.camera(); return; }
  e.jobs[k].read = true; xp(10, J.skill, 3); logEvent(`${J.name} sonucu okundu.`); persist(); render();
  say(J.result); stageToast();
}
// V4.5: tabletten yeniden okumada tam metin oynar (oyunda kısa hâl oynamıştı)
function replay(kind, k) { if (kind === 'lab') say(LAB[k].resultTam || LAB[k].result); else if (kind === 'job') say(JOBS[k].resultTam || JOBS[k].result); else say(DLG[k + '_tam'] || DLG[k]); }
// Tamamlanma bildirimi: hangi ekranda olursa olsun bir kez
setInterval(() => {
  if (!s?.b1 || !active()) return;
  const e = E();
  document.querySelectorAll('[data-b1t]').forEach((el) => {
    const [kind, k] = el.dataset.b1t.split(':'), j = (kind === 'lab' ? e.lab : e.jobs)[k], l = tLeft(j);
    if (l === 0) render(); else el.textContent = fmt(l);
  });
  [['lab', e.lab, LAB, 'Laboratuvar'], ['job', e.jobs, JOBS, 'Bilişim']].forEach(([kind, jobs, defs, who]) => Object.keys(jobs).forEach((k) => {
    const key = kind + ':' + k;
    if (!jobs[k].read && tLeft(jobs[k]) === 0 && !e.notified.includes(key)) {
      e.notified.push(key); persist();
      toast(`${who}: ${defs[k].name} tamamlandı. Sonucu incelemek için ${kind === 'lab' ? 'laboratuvara' : 'bilişim masasına'} git.`, 'stage');
      GA.audio.sfx('tablet_bildirim');
      try { navigator.vibrate && navigator.vibrate(120); } catch (x) { /* */ }
      if (document.hidden && window.Notification && Notification.permission === 'granted') { try { new Notification('Gerçeğin Anatomisi', { body: `${defs[k].name} tamamlandı.` }); } catch (x) { /* */ } }
      if (['center', 'b1scene'].includes(page)) refreshHud();
    }
  }));
}, 1000);

// ---------------------------------------------------------------------------
// 9) ARŞİV (Rauf)
// ---------------------------------------------------------------------------
function archiveView() {
  const e = E();
  let body;
  if (!has('anahtar')) body = '<p>Rauf: “Eski bir anahtar, eski bir adres… Bulursan getir. Beyoğlu’nun hanlarını hâlâ ezbere bilirim.”</p>';
  else if (!flag('kira')) body = `<p>Anahtarın karton etiketinde solmuş harfler: “H.H. B-7”.</p><p>Rauf: “H.H. ile başlayan üç han bilirim. Hangisinde ‘B-7’ diye bir yer olabilir, sen söyle; ben de o hanın kira defterine bakayım.”</p>
    <p class="b1-han-soru">Hangi hanı araştırmalıyız?</p>
    <div class="b1-hans">${D.HANS.opts.map(([k, n, t]) => `<button class="b1-han" data-han="${k}" onclick="b1.han('${k}')"><b>${esc(n)}</b><span class="b1-han-plan" aria-hidden="true"></span><small>${esc(t)}</small></button>`).join('')}</div><p class="e1-msg" id="b1-hanmsg"></p>${has('anahtar') ? `<div class="b1-han-key" aria-hidden="true">${evThumb('anahtar')}<b>H.H. B-7</b></div>` : ''}`;
  else body = `<p class="e1-okline">Hamam Han, bodrum kat, depo B-7. Kirayı her ay elden “N. Aksoy” ödüyor.</p><div class="e1-actions">${areaOpen('depo') ? '<button class="e1-primary" onclick="b1.toArea(\'depo\')">Sami’nin deposuna git</button>' : ''}<button onclick="b1.replay('dlg','rauf_anahtar')">Rauf’u yeniden dinle</button></div>`;
  return `<section class="e1-room b1-room b1-sahne archive"><div class="tag">ARŞİV · RAUF TANER</div><h2>Eski adresler, eski dosyalar</h2>${body}
    </section><details class="b1-kara"><summary>Kara Arşiv</summary>${GA.karaArsivHtml()}</details>`;
}
function han(k) {
  if (!has('anahtar') || flag('kira')) return;
  const m = $('#b1-hanmsg');
  if (k !== D.HANS.answer) { lose('han:' + k, 1); if (m) m.textContent = D.HANS.wrong[k]; document.querySelector(`[data-han="${k}"]`)?.classList.add('no'); return; }
  setFlag('kira'); xp(15, 'Arşiv', 3); gain('kira', 2); GA.rel(4, 2); logEvent('Rauf: Hamam Han B-7; kira defterinde “N. Aksoy”.');
  const c = E(); if (!c.obs) c.obs = []; if (!c.obs.includes('makbuzYazi')) c.obs.push('makbuzYazi');
  persist(); meet('nermin');
  say([[4, 'Hamam Han. Bodrum koridoru B. Kira defterine baktım: B-7 her ay elden ödenmiş, makbuzların altında “N. Aksoy” imzası var. Makbuzların fotoğrafını tablete attım.', 'notr']]);
  toast('Yeni mekân açıldı: Sami’nin deposu (Hamam Han B-7)', 'stage'); render(); stageToast();
}
function raufKey() {
  if (!has('anahtar') || flag('kira')) return;
  say(DLG.rauf_anahtar, { done: () => {
    setFlag('kira'); xp(15, 'Arşiv', 3); gain('kira', 2); GA.rel(4, 2); logEvent('Rauf: anahtar Hamam Han B-7’ye ait; kirayı N. Aksoy ödüyor.'); persist(); meet('nermin');
    toast('Yeni mekân açıldı: Sami’nin deposu (Hamam Han B-7)', 'stage'); render(); stageToast();
  } });
}

// ---------------------------------------------------------------------------
// 10) GÖRÜŞMELER (İdil): tanıklar ve şüpheliler, soru ağaçları, çelişkiler
// ---------------------------------------------------------------------------
let talkWith = null, lastQ = null;
function peopleView() {
  const e = E();
  if (talkWith) return interviewView(talkWith);
  if (!flag('idil')) { setFlag('idil'); persist(); setTimeout(() => say(DLG.idil_ilk), 300); }
  // GR3: kişi dosyaları — büyük, eşit kartlar; kişi kendi mekânında; ilerleme çubuğu; yeni soru turkuaz; sıradaki görüşme vurgulu
  const openN = (k) => PEOPLE[k].q.filter((q) => (q.needs || []).every(cond) && !asked(k, q.id)).length;
  const coreLeft = (k) => (D.INTERVIEW.core[k] || []).filter((id) => !asked(k, id) && (PEOPLE[k].q.find((x) => x.id === id)?.needs || []).every(cond)).length;
  const next = ['hasan', 'ece', 'mkeskin', 'nermin', 'emre'].find((k) => e.met.includes(k) && coreLeft(k) > 0);
  const card = (k) => {
    const P = PEOPLE[k];
    if (!e.met.includes(k)) return `<div class="e1-sus unknown"><div class="e1-sus-slot"><b>?</b></div><b>${P.role === 'tanik' ? 'Tanık' : 'Şüpheli'}</b><small>Olay yerini incelemeye devam et</small></div>`;
    const open = openN(k), tam = INT_TAM[k] && art(INT_TAM[k]), bg = tam || (INT_YER[k] && art(INT_YER[k][0])), n = (e.talk[k] || []).length, pct = Math.round((100 * n) / P.q.length);
    return `<button class="e1-sus${open ? ' yeni' : ''}${k === next ? ' sirada' : ''}" data-kisi="${k}" onclick="b1.talkTo('${k}')"><span class="b1-sus-pic${tam ? ' tam' : ''}"${bg ? ` style="background-image:url('${bg}')"` : ''}>${tam ? '' : personArt(k)}${open ? `<em class="b1-sus-new">${open} yeni soru</em>` : ''}${k === next ? '<em class="b1-sus-next">Sıradaki görüşme</em>' : ''}</span><b>${esc(P.name)}</b><small>${P.age} · ${esc(P.job)}</small><i class="b1-sus-bar" aria-hidden="true"><i style="width:${pct}%"></i></i><span>${n}/${P.q.length} soru${open ? ` · ${open} yeni` : ''}</span><i class="b1-sus-go" aria-hidden="true">${n ? 'Görüşmeye devam et' : 'Görüş'}</i></button>`;
  };
  const metN = (ks) => ks.filter((k) => e.met.includes(k)).length;
  return `<section class="e1-room b1-room interview b1-dosyalar"><div class="b1-dos-head"><div><h2>Tanıklar ve şüpheliler</h2>
    <p>İdil Vural · Suç psikolojisi ve sorgu uzmanı<br><q>Tedirginlik tek başına suçluluk değildir. Somut delil olmadan kimseyi suçlamayacağız.</q></p></div>${perfBar()}</div>
    <div class="b1-susrow"><div class="b1-susgrp tanik"><h3>Tanıklar <small>(${metN(['hasan', 'ece'])})</small></h3><div class="e1-susgrid">${['hasan', 'ece'].map(card).join('')}</div></div>
    <div class="b1-susgrp supheli"><h3>Şüpheliler <small>(${metN(['mkeskin', 'nermin', 'emre'])})</small></h3><div class="e1-susgrid">${['mkeskin', 'nermin', 'emre'].map(card).join('')}</div></div></div>
    <div class="e1-diglist b1-mt b1-contrabar"><article class="${e.puz.p4 ? 'ok' : ''}"><b>Bulmaca 4 · Çelişen ifadeler</b>${e.puz.p4 ? '<span>Tamamlandı</span><button onclick="b1.puzzle(\'p4\')">Tekrar aç</button>' : p4Missing().length ? lockedRow('p4') : '<button class="e1-primary" onclick="b1.puzzle(\'p4\')">İfadeleri yan yana koy</button>'}</article></div>
    </section>`;
}
// Görüşme mekânları: insansız arka plan + kişinin kendi görseli (yüzü değişmez) + masanın ön kenarı ön katman.
// [görsel kimliği, masanın üst kenarı (görsel yüksekliğine oran; null = masa yok)]
const INT_YER = { mkeskin: ['gorusme_bakkal', 0.743], nermin: ['gorusme_ev', 0.765], hasan: ['gorusme_cayocagi', 0.783], emre: ['gorusme_antikaci', 0.756], ece: ['sahne_sokak', null] };
// GR3: oturan görüşme sahneleri (kişi sahnenin içinde; yüzü orijinal görselinden aktarıldı). Varsa tek görsel olarak kullanılır.
const INT_TAM = { hasan: 'gorusme_hasan_otur', nermin: 'gorusme_nermin_otur' };
const INT_YERAD = { mkeskin: 'Murat’ın bakkalı', nermin: 'Nermin’in evi', hasan: 'Hasan’ın çay ocağı', emre: 'Emre’nin antikacısı', ece: 'Asmalı Merdiven' };
function intStage(k) {
  const tam = INT_TAM[k] && art(INT_TAM[k]);
  if (tam) return `<img class="b1-int-bg b1-int-tam" src="${tam}" alt="" aria-hidden="true">`;
  const [id, edge] = INT_YER[k] || [], bg = id && art(id);
  if (!bg) return '';
  return `<img class="b1-int-bg" src="${bg}" alt="" aria-hidden="true">${edge ? '<img class="b1-int-fg" src="' + bg + '" alt="" aria-hidden="true">' : ''}`;
}
const IC = {
  ok: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.2 4.2L19 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  re: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 8a8 8 0 1 0 1 6M19 3v5h-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  lock: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" stroke-width="2"/></svg>',
  back: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 14L4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  doc: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',
  mind: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6" fill="none" stroke="currentColor" stroke-width="2"/><path d="M15.5 15.5L20 20" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
};
function interviewView(k) {
  const P = PEOPLE[k], e = E(), q = lastQ && lastQ.k === k ? P.q.find((x) => x.id === lastQ.q) : null;
  const ans = q ? (e.contra.includes(q.id) ? q.reveal : q.a).filter((l) => l[0] === k).map((l) => l[1]).join(' ') : '';
  // Karakter canlılığı: portre nefes alır; son cevabın duygusuna göre kısa bir tepki verir (ağız hareketi değildir)
  const emo = q ? ((e.contra.includes(q.id) ? q.reveal : q.a).find((l) => l[0] === k)?.[2] || 'notr') : 'notr';
  const lastAp = (e.apprLog || []).slice(-1)[0], apEmo = q && lastAp && lastAp[0] === k && lastAp[1] === q.id ? D.INTERVIEW.react[k]?.[lastAp[2]]?.[1] : null;
  const tam = INT_TAM[k] && art(INT_TAM[k]);
  const yer = tam || (INT_YER[k] && art(INT_YER[k][0])) ? (INT_YER[k] || [null, null]) : null;
  const first = esc(P.name.split(' ')[0]);
  // Son cevap: sahnenin sol altında sinematik altyazı (konuşma sürerken gizlenir; konuşma kutusu aynı yerde akar)
  const sub = q ? `<div class="e1-int-say b1-int-sub" data-q="${q.id}"><b class="b1-sub-q">${esc(q.t)}</b><span class="b1-sub-who">${first}:</span><p>${esc(ans)}</p>
      <div class="b1-sub-act">${q.claim && !e.contra.includes(q.id) ? `<button class="b1-ibtn" onclick="b1.showEv()">${IC.mind}Zihin’de sına</button>` : ''}
      ${e.contra.includes(q.id) ? '<span class="e1-okline">İfade çürütüldü, kayda geçti</span>' : ''}
      ${GA.sum('insight') ? (e.reads.includes(q.id) ? `<p class="ga-insight">${esc(readText(q))}</p>` : `<button class="b1-ibtn" onclick="b1.read('${q.id}')">Davranışı oku <small>uzmanlık</small></button>`) : ''}</div></div>` : '';
  return `<section class="e1-interview b1-int-v3${yer ? ' b1-int-yer' : ''}${tam ? ' b1-int-otur' : ''}"><div class="e1-int-suspect b1-alive${yer ? ' b1-int-stage' : ''}" data-emo="${apEmo || emo}" data-q="${q ? q.id : ''}" data-kisi="${k}"${yer ? ` style="--e:${yer[1] ?? 1}"` : ''}>${tam ? '' : personArt(k, true)}${yer ? intStage(k) : ''}</div>
    ${sub}
    <div class="e1-int-panel b1-int-glass" data-yer="${esc(INT_YERAD[k] || '')}"><p class="b1-int-role">${P.role === 'tanik' ? 'Tanık' : 'Şüpheli'} · ${esc(P.job.charAt(0).toUpperCase() + P.job.slice(1))}</p><h2>${esc(P.name)}, ${P.age}</h2>${P.look ? (() => { const t = P.look.split(';').pop().trim(); return `<details class="b1-int-look"><summary>${esc(t.charAt(0).toLocaleUpperCase('tr') + t.slice(1))}.</summary><p>${esc(P.look)}.</p></details>`; })() : ''}
    ${GA.sum('reask') && P.reask && (e.talk[k] || []).length && !(e.fu || []).includes(k) ? `<p><button class="b1-qrow-b" onclick="b1.followUp('${k}')">Yeniden sor: tamamlayıcı bir ayrıntı <small>uzmanlık</small></button></p>` : ''}
    ${GA.sum('moneyNote') ? `<p class="ga-insight"><b>Mali profil:</b> ${esc(P.money)}</p>` : ''}
    ${(() => { // V4.6b: kilidi açılmamış soru gösterilmez. A3: temel / isteğe bağlı ayrımı + yaklaşım seçimi
      const IV = D.INTERVIEW, core = IV.core[k] || [], open = P.q.filter((x) => (x.needs || []).every(cond)), ap = (e.appr || {})[k] || 'sakin';
      const qb = (x) => { const a = asked(k, x.id); return `<div class="b1-qrow${a ? ' asked' : ''}${q && q.id === x.id ? ' cur' : ''}"><button class="e1-q${a ? ' asked' : ''}${e.contra.includes(x.id) ? ' contra' : ''}" onclick="b1.ask('${k}','${x.id}')">${a ? IC.ok : ''}<span>${esc(x.t)}</span></button>${a ? `<button class="b1-qre" title="Yeniden dinle" aria-label="Yeniden dinle: ${esc(x.t)}" onclick="b1.reask('${k}','${x.id}')">${IC.re}</button>` : ''}</div>`; };
      const cq = open.filter((x) => core.includes(x.id)), oq = open.filter((x) => !core.includes(x.id)), done = core.filter((id) => asked(k, id)).length;
      return `<div class="e1-appr" role="radiogroup" aria-label="Yaklaşım">${IV.appr.map(([id, n, tip]) => `<button role="radio" aria-checked="${ap === id}" class="${ap === id ? 'on' : ''}" title="${esc(tip)}" onclick="b1.setAppr('${k}','${id}')">${n}</button>`).join('')}</div>
        <h4 class="e1-qh">Temel sorular <small>${done}/${core.length}</small></h4><div class="e1-qs">${cq.map(qb).join('')}${cq.length < core.length ? `<p class="e1-qmore">${IC.lock}${core.length - cq.length} temel soru yeni bir bulguyla açılacak.</p>` : ''}</div>
        ${oq.length ? `<h4 class="e1-qh">İsteğe bağlı</h4><div class="e1-qs opt">${oq.map(qb).join('')}</div>` : ''}`; })()}
    ${window.b1?.mini?.lieBtn?.(k) || ''}
    <div class="e1-actions"><button class="b1-back" onclick="b1.talkTo(null)">${IC.back}Tanık listesine dön</button></div></div></section>`;
}
// Zaten onunla konuşuyor: “listeye eklendi” bildirimi gereksiz (meet sessiz)
function talkTo(k, q) { if (k !== talkWith && GA.dlg?.active()) GA.dlg.end(); // başka kişiye geçince önceki kişinin konuşma kutusu kapanır
  if (k) meet(k, true); talkWith = k; lastQ = k && q && asked(k, q) ? { k, q } : null; GA.stopVoice(); if (page !== 'suspects') go('suspects'); else render(); }
function readText(q) {
  if (!q.claim) return 'Ses tonu ve duraksamaları tutarlı. Belirgin bir kaçınma sezmedin. (Beden dili kanıt değildir.)';
  if (E().contra.includes(q.id)) return 'İfade çürütüldü; şimdi daha rahat konuşuyor.';
  const kinds = [...new Set(q.contra.map((c) => (EV[c] ? 'olay yeri ya da belge delili' : 'analiz bulgusu')))].join(' ya da ');
  return 'Cevap verirken bakışını kaçırdı, cümlesini fazla hızlı bitirdi. Bu bir kanıt değil; ama bu ifade bir delille sınanmalı.' + (GA.sum('insightPlus') ? ` Çürütebilecek kaynak: ${kinds}.` : '');
}
function read(qid) {
  const e = E(); if (!GA.sum('insight') || e.reads.includes(qid)) return; e.reads.push(qid); xp(3, 'Sorgulama', 1);
  // Davranış uzmanlığı: tedirgin iddia Zihin’de “sınanmaya değer” diye işaretlenir (neyle sınanacağını söylemez)
  if (D.MIND.claims[qid] && !e.contra.includes(qid)) (e.mind.flag ||= {})[qid] = true;
  persist(); render();
}
// Davranış uzmanlığı: kişiye bir kez “yeniden sor” — kısa, tamamlayıcı ayrıntı (cevap değil)
function followUp(k) {
  const e = E(), P = PEOPLE[k]; if (!GA.sum('reask') || !P?.reask || (e.fu ||= []).includes(k)) return;
  e.fu.push(k); xp(3, 'Sorgulama', 1); logEvent(`${P.name}: “${P.reask}”`); persist(); render(); say([[k, P.reask, 'dusunme']]);
}
function ask(k, qid) {
  const e = E(), P = PEOPLE[k], q = P.q.find((x) => x.id === qid);
  if (!q || !(q.needs || []).every(cond)) { toast('Bu soruyu sormak için önce ilgili delili ya da bilgiyi bulmalısın.', 'warn'); return; }
  e.talk[k] = e.talk[k] || [];
  const first = !e.talk[k].includes(qid);
  if (first) { e.talk[k].push(qid); xp(5, 'Sorgulama', 2); logEvent(`${P.name}: “${q.t}”`); }
  if (q.meet) meet(q.meet);
  lastQ = { k, q: qid };
  // A3: yaklaşım tanığın tepkisini değiştirir, cevaptaki bilgiyi değiştirmez. Şüpheci itiraz kayda geçer ama hiçbir şeyi çürütmez.
  const ap = (e.appr || {})[k] || 'sakin', re = D.INTERVIEW.react[k]?.[ap];
  (e.apprLog ||= []).push([k, qid, ap]); if (e.apprLog.length > 60) e.apprLog.shift();
  persist(); render(); stageToast();
  const lines = e.contra.includes(qid) ? q.reveal : q.a;
  say(re ? [[k, re[0], re[1]], ...lines] : lines);
  if (ap === 'supheci' && q.claim && !e.contra.includes(qid)) setTimeout(() => toast(D.INTERVIEW.doubt), 600);
  if (first && qid === 'e3') setTimeout(() => toast('Bilişim masasında yeni inceleme açıldı: Emre’nin mazereti.'), 500);
}
function setAppr(k, a) { const e = E(); if (!D.INTERVIEW.appr.some(([id]) => id === a)) return; (e.appr ||= {})[k] = a; persist(); render(); }
function reask(k, qid) { const q = PEOPLE[k].q.find((x) => x.id === qid); if (q) say(E().contra.includes(qid) ? (q.revealTam || q.reveal) : (q.aTam || q.a)); }
function showEv() {
  if (window.b1.zihin?.open) { window.b1.zihin.open({ sel: 'q:' + lastQ.q, tab: 'kartlar' }); return; }
  const e = E(), k = lastQ.k, q = PEOPLE[k].q.find((x) => x.id === lastQ.q);
  const first = q.a.find((l) => l[0] === k)[1];
  modal(`<div class="tag">DELİL GÖSTER · ${esc(PEOPLE[k].name)}</div><h2>“${esc(first)}”</h2><p>Bu ifadeyle çelişen delili ya da bulguyu seç.</p>
    <div class="e1-evpick">${items().map((x) => `<button data-k="${x}">${evThumb(x)}<span>${esc(item(x).name)}</span></button>`).join('')}</div><p class="e1-msg"></p>`, (root) => {
    root.querySelectorAll('[data-k]').forEach((b) => b.onclick = () => {
      const x = b.dataset.k;
      if (q.contra.includes(x)) {
        if (!e.contra.includes(q.id)) { e.contra.push(q.id); xp(20, 'Sorgulama', 6); gain('contra:' + q.id, 2); logEvent(`Çelişki: ${PEOPLE[k].name} — “${first}”`); window.b1.mek?.stamp?.('celiski', PEOPLE[k].name); }
        persist(); closeModal(); render(); toast('Çelişki tablete kaydedildi'); stageToast();
        say(q.reveal);
      } else {
        const grace = GA.sum('evGrace') && !e.grace.includes(q.id);
        if (grace) { e.grace.push(q.id); e.wrong++; persist(); } else lose(`goster:${q.id}:${x}`, 2);
        root.querySelector('.e1-msg').textContent = (grace ? '(Çelişki avcısı: bu deneme puanını etkilemedi) ' : '') + 'İdil: “Bu delil şu ifadeyle doğrudan çelişmiyor. Kişi tam olarak ne iddia ediyor? Ona bak.”';
      }
    });
  }, 'wide');
}

// ---------------------------------------------------------------------------
// 11) MODAL ve BULMACALAR
// ---------------------------------------------------------------------------
function modal(html, bind, cls) {
  closeModal();
  const m = document.createElement('div');
  m.id = 'e1-modal'; m.className = 'b1-modal';
  m.innerHTML = `<div class="e1-modal-card ${cls || ''}" role="dialog" aria-modal="true"><button class="e1-x" onclick="b1.closeModal()" aria-label="Kapat">×</button>${html}</div>`;
  document.body.append(m);
  bind && bind(m);
}
function closeModal() { if ($('#e1-modal')) { $('#e1-modal').remove(); flushSay(); } }
const phLv = {};
function hintBtn(key) { return `<button onclick="b1.puzzleHint('${key}')">İpucu</button>`; }
function puzzleHint(key) {
  const lv = Math.min(3, (phLv[key] || 0) + 1);
  phLv[key] = lv; E().hints++; persist();
  const m = $('#e1-modal .e1-msg') || $('#b1-boardmsg');
  if (m) { m.textContent = `İpucu ${lv}/3: ${D.PHINT[key][lv - 1]}`; m.classList.add('hint'); }
  // Belge bulmacasında 3. ipucu numara göstermez: seçili (yoksa ilk) parçanın gideceği yuvayı bir an parlatır.
  if (key === 'p1' && lv === 3) {
    const pc = document.querySelector('.b1-tray .b1-piece.sel') || document.querySelector('.b1-tray .b1-piece');
    if (pc) { pc.classList.add('sel'); pc.dispatchEvent(new CustomEvent('b1select')); const c = document.querySelector(`.b1-cell[data-cell="${pc.dataset.p}"]`); c?.classList.add('hl'); setTimeout(() => c?.classList.remove('hl'), 2600); }
  }
}
// 3. kademe ipucundan sonra aynı bulmacada 3 yanlış: “Cevabı göster” (−3 gerçeğe yakınlık). Asla kendiliğinden açılmaz.
const phWrong = {}, REVEALABLE = ['p1', 'p2', 'p3', 'p5'];
function bumpReveal(key) {
  const k = String(key).split(':')[0];
  if (!REVEALABLE.includes(k) || (phLv[k] || 0) < 3) return;
  phWrong[k] = (phWrong[k] || 0) + 1;
  const bar = $('#e1-modal .e1-actions');
  if (phWrong[k] >= 3 && bar && !bar.querySelector('.b1-reveal')) bar.insertAdjacentHTML('beforeend', `<button class="b1-reveal" onclick="b1.reveal('${k}')">Cevabı göster (−1 gerçeğe yakınlık)</button>`);
}
function reveal(k) {
  const e = E(); if (e.puz[k]) return;
  e.perf = Math.max(0, e.perf - 1); e.revealed = (e.revealed || []).concat(k);
  const M = D.MONEY, F = D.FABRICS.find((x) => x.match);
  const ANS = {
    p1: () => { e.p1.placed = [0, 1, 2, 3]; return `Parçalar yerine oturdu. EMANET SENEDİ · ${D.SENET.body} ${D.SENET.place} · ${D.SENET.sign}`; },
    p2: () => `Eşleşen örnek: ${F.id} · ${F.who}. Renk, dokuma, dikiş ve toz dördü de tutuyor.`,
    p3: () => `Kalan ${tl(M.kalan)} TL. Dökümdeki satır: senetten bir gün sonra yatan 42.500 TL.`,
    p5: () => { const C = D.CHRONO.filter((c) => D.CHRONO_PUZ.includes(c[0])); e.p5 = C.map((c) => c[0]); return 'Doğru sıra: ' + C.map((c) => c[1].replace(/\.$/, '')).join(' → ') + '.'; },
  };
  if (!e.got.includes('puz:' + k)) e.got.push('puz:' + k); // gösterilen cevap gerçeğe yakınlık kazandırmaz
  const txt = ANS[k](); logEvent(`${PNAME[k]}: cevap gösterildi (−3).`);
  solved(k, 10, { p1: 'Belge inceleme', p2: 'Adli analiz', p3: 'Mali analiz', p5: 'Dijital araştırma' }[k], 'Cevap gösterildi');
  closeModal(); say([[0, txt, 'notr'], ...(DLG[k] || [])]); refreshAny();
}
function solved(key, x, sk, msg) {
  const e = E();
  if (e.puz[key]) return false;
  e.puz[key] = true; xp(x, sk, 8); gain('puz:' + key, 4); logEvent(`${PNAME[key]} tamamlandı.`); persist();
  GA.audio.sfx('bulmaca_tamam'); toast(msg || 'Bulmaca tamamlandı', 'stage'); stageToast();
  return true;
}
function puzzle(key) {
  const miss = puzMissing(key);
  if (miss.length && !E().puz[key]) { lockedModal(PNAME[key], miss); return; }
  if (key === 'p4' && window.b1.zihin?.open) { window.b1.zihin.open({ tab: 'kartlar' }); return; }
  ({ p1: puzzleDoc, p2: puzzleFabric, p3: puzzleMoney, p4: puzzleContra, p5: puzzleChrono })[key]?.();
}
// Kilitli bir şeye basınca: neyin eksik olduğu ve her eksik için doğrudan ilgili göreve giden düğme
function lockedModal(title, miss) {
  modal(`<div class="tag">HENÜZ HAZIR DEĞİL</div><h2>${esc(title)}</h2><p>Bunu açmak için önce şunlar gerekiyor:</p>
    <ul class="b1-miss">${miss.map((m) => `<li><span>${m.ok ? '✓' : '○'} ${esc(m.t)}</span>${m.ok ? '' : `<button onclick="b1.run(${esc(JSON.stringify(m.act))})">Göreve git</button>`}</li>`).join('')}</ul>
    <div class="e1-actions"><button onclick="b1.closeModal()">Kapat</button></div>`);
}
// Eksik listeleri: { t: ne eksik, act: o göreve götüren eylem }
const M = (ok, t, act) => (ok ? [] : [{ t, act }]);
const talkAct = (k, q) => `b1.talkTo('${k}'${q ? `,'${q}'` : ''})`;
// Henüz tanışılmamış kişiye giden yol (rehber listesine başvurmaz; döngü olmasın)
const MEET_ACT = { hasan: "b1.goObj('sokak','cayocagi')", ece: "b1.goObj('sokak','serit')", nermin: "b1.goObj('sokak','kurban')", mkeskin: "b1.talkTo('hasan')", emre: "b1.talkTo('hasan')" };
const personAct = (k) => (E().met.includes(k) ? talkAct(k) : E().met.includes('hasan') || k === 'hasan' || k === 'ece' || k === 'nermin' ? MEET_ACT[k] : MEET_ACT.hasan);
const qNeed = (k, q, txt) => M(asked(k, q), txt || `${PEOPLE[k].name}: “${PEOPLE[k].q.find((x) => x.id === q).t}”`, personAct(k));
function p1Missing() { return M(has('belge'), 'Yırtılmış belge (arka avludaki oluk)', areaOpen('avlu') ? "b1.goObj('avlu','o_belge')" : personAct('ece')); }
function p2Missing() { return [...M(cond('lab:L1'), 'Kumaş analizi sonucu (Laboratuvar)', "go('lab')"), ...['mkeskin', 'nermin', 'emre'].filter((p) => !talked(p)).flatMap((p) => M(false, `Kıyafet örneği: ${PEOPLE[p].name} ile görüş`, personAct(p)))]; }
function p3Missing() { return [...M(has('defter'), 'Emanet defteri (Sami’nin deposu)', areaOpen('depo') ? "b1.toArea('depo')" : (has('anahtar') ? "go('archive')" : "b1.goObj('avlu','o_anahtar')")), ...M(cond('p1'), 'Birleştirilmiş senet (Bulmaca 1)', "b1.puzzle('p1')"), ...M(cond('job:F1'), 'Atlas’ın mali incelemesi (Bilişim)', "go('digital')"), ...qNeed('mkeskin', 'm5', 'Murat Keskin’e senedi sor')]; }
function p4Missing() { return [...qNeed('mkeskin', 'm2'), ...qNeed('mkeskin', 'm3'), ...qNeed('ece', 'c2'), ...qNeed('ece', 'c5'), ...M(has('cuzdan'), 'Cüzdan (kurbanın yanında)', "b1.goObj('sokak','o_cuzdan')"), ...M(has('belge') || has('anahtar'), 'Arka avludan bir delil (anahtar ya da belge)', areaOpen('avlu') ? "b1.toArea('avlu')" : personAct('ece'))]; }
function p5Missing() { return [...qNeed('nermin', 'n1'), ...M(E().contra.includes('n2'), 'Nermin’in gerçek ifadesi: “kimsesi yoktu” sözüne karşı delil göster', asked('nermin', 'n2') ? talkAct('nermin', 'n2') : personAct('nermin')), ...qNeed('hasan', 'h1'), ...qNeed('hasan', 'h2'), ...qNeed('ece', 'c3'), ...qNeed('ece', 'c5'), ...M(cond('job:D1'), 'Emre’nin mazeret kaydı (Bilişim)', asked('emre', 'e3') ? "go('digital')" : personAct('emre')), ...M(has('cuzdan'), 'Cüzdandaki fiş', "b1.goObj('sokak','o_cuzdan')")]; }
function puzMissing(k) { return ({ p1: p1Missing, p2: p2Missing, p3: p3Missing, p4: p4Missing, p5: p5Missing })[k](); }
const mtxt = (arr) => arr.map((m) => m.t).join(' · ');
// Kilitli satır: eksik sayısı + “Neden kilitli?” (aynı açıklama penceresini açar)
function lockedRow(k) {
  if (!PNAME[k]) return `<small>${esc(k)}</small>`;
  const m = puzMissing(k);
  return `<small class="b1-lockwhy">Kilitli · ${m.length} eksik: ${esc(m[0]?.t || '')}${m.length > 1 ? ' …' : ''}</small><button onclick="b1.puzzle('${k}')">Neden kilitli?</button>`;
}

// --- Bulmaca 1: yırtılmış senet. V4.4: 4 karışık parça (2×2); sürükle ya da önce parçaya sonra yuvaya dokun (klavye: Enter/Boşluk).
// Parçalar tek bir ana senet görselinden kesilmiştir; döndürme yoktur. Doğru yuvaya bırakılan parça yerine oturur.
function senetHtml() {
  const S = D.SENET;
  return `<div class="b1-senet"><h4>${S.head}</h4><p>${S.body}</p><div class="b1-senet-foot"><span>${S.place}</span><span>${S.sign}<br><i class="b1-imza">M. Keskin</i></span></div></div>`;
}
function pieceHtml(i, placed) {
  const r = Math.floor(i / 2), c = i % 2, img = art('bulmaca_senet4_parca_' + (i + 1));
  return `<div class="b1-piece${placed ? ' placed' : ''}${img ? ' img' : ''}" data-p="${i}" ${placed ? '' : 'tabindex="0" role="button"'} aria-label="${placed ? 'Yerleşmiş senet parçası' : 'Senet parçası'}" style="--rot:${placed ? 0 : ((i * 37) % 11) - 5}deg;--ox:${c ? '-1.67%' : '0'};--oy:${r ? '-2.5%' : '0'}">
    ${img ? `<img src="${img}" alt="" draggable="false">` : `<div class="b1-piece-in" style="left:${-c * 100}%;top:${-r * 100}%" data-rc="${r}${c}">${senetHtml()}</div>`}</div>`;
}
const SENET_N = 4;
function shuffled() { const a = [0, 1, 2, 3]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a.join('') === '0123' ? [2, 0, 3, 1] : a; }
function puzzleDoc() {
  const e = E();
  // Eski (6 parçalı) kayıt: yerleştirme yeniden başlar; bulmaca çözülmüşse dokunulmaz
  if (!e.p1 || !Array.isArray(e.p1.order) || e.p1.order.length !== SENET_N) { e.p1 = { order: shuffled(), placed: [] }; persist(); }
  const P = e.p1, done = !!e.puz.p1;
  let selP = null;
  modal(`<div class="tag">BULMACA 1 · BELGE BİRLEŞTİRME</div><h2>Yırtılmış belge</h2>
    <p>${done ? 'Belge birleştirildi.' : 'Islak, yırtık kâğıt parçalarını yazı satırlarını ve yırtık kenarları takip ederek yerine yerleştir. Sürükleyebilir ya da önce parçaya, sonra yuvaya dokunabilirsin. Yanlış yuva parçayı geri gönderir; deneme sınırı yok.'}</p>
    <div class="b1-docwrap mat"><div class="b1-docgrid${done ? ' whole' : ''}" id="b1-docgrid">${[0, 1, 2, 3].map((i) => `<div class="b1-cell" data-cell="${i}" ${done || P.placed.includes(i) ? '' : 'tabindex="0" role="button"'} aria-label="Yuva: ${i < 2 ? 'üst' : 'alt'} sıra, ${['sol', 'sağ'][i % 2]}">${done || P.placed.includes(i) ? pieceHtml(i, true) : ''}</div>`).join('')}</div>
    <div class="b1-tray" id="b1-tray">${done ? '' : P.order.filter((i) => !P.placed.includes(i)).map((i) => pieceHtml(i)).join('')}</div></div>
    ${done ? `<p class="b1-senet-read"><b>EMANET SENEDİ</b> · ${esc(D.SENET.body)} <b>${esc(D.SENET.place)}</b> · ${esc(D.SENET.sign)}</p>` : ''}
    <p class="e1-msg"></p><div class="e1-actions b1-doc-ctl"><button data-yakin="1" aria-pressed="false">Yakınlaştır</button>${done ? '' : hintBtn('p1')}</div>`, (root) => {
    root.querySelector('[data-yakin]')?.addEventListener('click', (ev) => { const on = root.querySelector('.b1-docwrap').classList.toggle('yakin'); ev.currentTarget.setAttribute('aria-pressed', on); ev.currentTarget.textContent = on ? 'Uzaklaştır' : 'Yakınlaştır'; });
    const msg = (t) => { const m = root.querySelector('.e1-msg'); m.textContent = t; m.classList.remove('hint'); };
    const select = (i) => { selP = selP === i ? null : i; root.querySelectorAll('.b1-tray .b1-piece').forEach((x) => x.classList.toggle('sel', +x.dataset.p === selP)); if (selP != null) msg('Parça seçildi. Şimdi yuvasına dokun.'); };
    const drop = (i, cell) => {
      const p = root.querySelector(`.b1-tray [data-p="${i}"]`);
      if (!p || !cell) return;
      if (P.placed.includes(+cell.dataset.cell)) { msg('Bu yuva zaten dolu. Seçili parça için boş bir yuva dene.'); return; }
      if (+cell.dataset.cell !== i) { lose('p1:' + i + '>' + cell.dataset.cell, 1); msg('Bu parça oraya uymuyor: yırtık kenarlar ve yazı satırları devam etmiyor.'); return; }
      cell.innerHTML = pieceHtml(i, true); cell.removeAttribute('tabindex'); cell.removeAttribute('role'); p.remove(); P.placed.push(i); selP = null; persist(); window.tone && tone(640); msg('');
      if (P.placed.length === SENET_N) {
        solved('p1', 30, 'Belge inceleme', 'Belge birleştirildi: emanet senedi');
        root.querySelector('.b1-docgrid').classList.add('whole');
        msg('Belge tamam: “Beyoğlu, 21.01.2026” tarihli senette Murat Keskin, Sami Aydın’dan toplam 42.500 TL emanet aldığını imzalamış.');
        setTimeout(() => { closeModal(); say(DLG.p1); refreshAny(); }, 2200);
      }
    };
    root.querySelectorAll('.b1-cell').forEach((c) => {
      c.addEventListener('click', () => { if (selP != null) drop(selP, c); });
      c.addEventListener('keydown', (k) => { if ((k.key === 'Enter' || k.key === ' ') && selP != null) { k.preventDefault(); drop(selP, c); } });
    });
    root.querySelectorAll('.b1-tray .b1-piece').forEach((p) => {
      const i = +p.dataset.p;
      p.addEventListener('keydown', (k) => { if (k.key === 'Enter' || k.key === ' ') { k.preventDefault(); select(i); } });
      p.addEventListener('b1select', () => { selP = i; });
      p.addEventListener('pointerdown', (ev) => {
        ev.preventDefault();
        const r = p.getBoundingClientRect(), ox = ev.clientX - r.left, oy = ev.clientY - r.top, sx = ev.clientX, sy = ev.clientY;
        let moved = false, ph = null;
        p.setPointerCapture(ev.pointerId);
        const move = (m) => {
          if (!moved && Math.hypot(m.clientX - sx, m.clientY - sy) > 6) { moved = true; ph = document.createElement('div'); ph.className = 'b1-piece-ph'; ph.style.cssText = `width:${r.width}px;height:${r.height}px`; p.before(ph); p.classList.add('drag'); Object.assign(p.style, { position: 'fixed', left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px', zIndex: 3000 }); }
          if (moved) { p.style.left = m.clientX - ox + 'px'; p.style.top = m.clientY - oy + 'px'; }
        };
        const up = (u) => {
          p.removeEventListener('pointermove', move); p.removeEventListener('pointerup', up); p.removeEventListener('pointercancel', up);
          if (!moved) { select(i); return; }
          p.classList.remove('drag'); p.style.visibility = 'hidden';
          const under = document.elementFromPoint(u.clientX, u.clientY)?.closest('[data-cell]');
          ph?.remove();
          p.style.visibility = '';
          Object.assign(p.style, { position: '', left: '', top: '', width: '', height: '', zIndex: '' });
          if (under) drop(i, under);
        };
        p.addEventListener('pointermove', move); p.addEventListener('pointerup', up); p.addEventListener('pointercancel', up);
      });
    });
  }, 'wide');
}

// --- Bulmaca 2: kumaş eşleştirme (mikroskop görüntüleri)
function swatch(css, big, id) { const src = art('bulmaca_kumas_' + id); return src ? `<div class="b1-sw img${big ? ' big' : ''}"><img src="${src}" alt="Kumaş örneği ${id}"></div>` : `<div class="b1-sw ${css}${big ? ' big' : ''}"><i></i></div>`; }
function puzzleFabric() {
  const e = E();
  let pick = e.puz.p2 ? 'C' : null;
  // V5 görsel revizyon: mikroskop çerçevesi. Solda referans, sağda seçili örnek; Büyütme/Odak/Hizala gerçekten görüntüyü değiştirir.
  const ms = { zoom: 1, focus: e.puz.p2 ? 0 : 3, align: false };
  const lab = (f) => 'ABC'[D.FABRICS.indexOf(f)];
  const view = (src, alt) => src ? `<img src="${src}" alt="${alt}" draggable="false">` : '<i></i>';
  const applyMs = (root) => { const w = root.querySelector('#b1-fab'); if (!w) return; w.style.setProperty('--mz', ms.zoom); w.style.setProperty('--mf', ms.focus + 'px'); w.classList.toggle('hizali', ms.align);
    root.querySelectorAll('[data-ms]').forEach((b) => { const k = b.dataset.ms; b.setAttribute('aria-pressed', k === 'align' ? ms.align : k === 'focus' ? ms.focus === 0 : ms.zoom > 1); });
    const zl = root.querySelector('#b1-mz'); if (zl) zl.textContent = `${Math.round(ms.zoom * 40)}×`; };
  const draw = (root) => {
    const f = D.FABRICS.find((x) => x.id === pick);
    root.querySelector('#b1-fab').innerHTML = `<div class="b1-scope"><div class="b1-scope-v ref"><div class="b1-lensv">${view(art('bulmaca_kumas_referans'), 'Referans kumaş')}</div><small>Referans · Sami’nin paltosu</small></div>
      <div class="b1-scope-v ${f ? '' : 'bos'}"><div class="b1-lensv">${f ? view(art('bulmaca_kumas_' + f.id.toLowerCase()), 'Örnek ' + lab(f)) : '<span>Tepsiden bir örnek seç</span>'}</div><small>${f ? `Örnek ${lab(f)} · ${esc(f.who)}` : 'Örnek'}</small></div></div>
      <div class="b1-scope-ctl" role="group" aria-label="Mikroskop ayarları">
        <button data-ms="zoom" aria-pressed="false"><b>Büyütme</b><small id="b1-mz">40×</small></button>
        <button data-ms="focus" aria-pressed="false"><b>Odak</b><small>${ms.focus ? 'bulanık' : 'net'}</small></button>
        <button data-ms="align" aria-pressed="false"><b>Hizala</b><small>yan yana / üst üste</small></button></div>
      <div class="b1-fabgrid b1-ftray"><small class="b1-ftray-t">Örnek tepsisi</small>${D.FABRICS.map((x) => `<button class="b1-fab${pick === x.id ? ' on' : ''}" data-f="${x.id}"><b class="b1-ftray-l">${lab(x)}</b>${swatch(x.css, false, x.id.toLowerCase())}<span>${esc(x.who)}</span></button>`).join('')}</div>`;
    root.querySelectorAll('[data-f]').forEach((b) => b.onclick = () => { if (e.puz.p2) return; pick = b.dataset.f; draw(root); });
    root.querySelectorAll('[data-ms]').forEach((b) => b.onclick = () => { const k = b.dataset.ms;
      if (k === 'zoom') ms.zoom = ms.zoom >= 2.5 ? 1 : ms.zoom + 0.75; else if (k === 'focus') ms.focus = ms.focus ? 0 : 3; else ms.align = !ms.align;
      if (k === 'focus') b.querySelector('small').textContent = ms.focus ? 'bulanık' : 'net'; applyMs(root); });
    applyMs(root);
  };
  modal(`<div class="tag">BULMACA 2 · MİKROSKOP · DEFNE SARAN</div><h2>Kumaş eşleştirme</h2>
    <p>Referans parçayı üç örnekle karşılaştır. Önce odağı netle. Renk tek başına yetmez: dokumaya, dikiş ipliğine ve liflerdeki toza bak.</p>
    ${GA.sum('lensPlus') ? '<p><button class="b1-lensbtn" id="b1-lens" aria-pressed="false">Yakın büyüteç · dokuma ve dikiş</button></p>' : ''}
    <div id="b1-fab" class="b1-fabwrap b1-micro-wrap"></div><p class="e1-msg">${e.puz.p2 ? 'Eşleşme: B · Murat Keskin’in iş önlüğü.' : ''}</p>
    <div class="e1-actions">${e.puz.p2 ? '' : `<button class="e1-primary" id="b1-fabok">Seçili örnek eşleşiyor</button>${hintBtn('p2')}`}</div>`, (root) => {
    draw(root);
    root.querySelector('#b1-lens')?.addEventListener('click', (ev) => { const on = root.querySelector('#b1-fab').classList.toggle('lens'); ev.currentTarget.setAttribute('aria-pressed', on); });
    root.querySelector('#b1-fabok')?.addEventListener('click', () => {
      const m = root.querySelector('.e1-msg');
      m.classList.remove('hint');
      if (!pick) { m.textContent = 'Önce bir örnek seç.'; return; }
      const f = D.FABRICS.find((x) => x.id === pick);
      if (!f.match) { lose('p2:' + pick, 1); m.textContent = `Defne: “${D.FABRIC_WHY[pick]}”`; return; }
      solved('p2', 30, 'Adli analiz', 'Kumaş eşleşti: Murat Keskin’in önlüğü');
      m.textContent = 'Haki, bezayağı dokuma, kahverengi dikiş, beyaz toz: dört özellik de tutuyor.';
      setTimeout(() => { closeModal(); say(DLG.p2); refreshAny(); }, 1500);
    });
  }, 'wide');
}

// --- Bulmaca 3: kayıp para (defter + senet + hesap dökümü)
const tl = (n) => n.toLocaleString('tr-TR');
function puzzleMoney() {
  const e = E(), M = D.MONEY, done = !!e.puz.p3, note = GA.sum('moneyNote');
  modal(`<div class="tag">BULMACA 3 · MALİ İNCELEME · ATLAS ERGİN</div><h2>Kayıp para</h2>
    <p>Sami’nin emanet defterini, Murat’ın imzaladığı senedi ve Murat’ın hesap dökümünü karşılaştır. Murat “o iş kapandı, bütün parasını geri verdim” diyor.</p>
    <div class="b1-money"><div><h4>Sami’nin emanet defteri · Murat Keskin</h4>${art('delil_defter') ? `<img class="b1-ledger-img" src="${art('delil_defter')}" alt="Emanet defterinin açık sayfaları">` : ''}<table class="e1-log b1-ledger"><tbody>${D.LEDGER.map(([d, t, n, k], li) => `<tr class="${note && k === 'out' ? 'b1-mk' : ''}${k === 'note' ? '' : ' b1-lrow'}" data-l="${li}" ${k === 'note' ? '' : 'tabindex="0" role="button" aria-pressed="false"'}><td>${d}</td><td>${esc(t)}</td><td class="num">${k === 'note' ? '' : (k === 'out' ? '−' : '') + tl(n)}</td></tr>`).join('')}</tbody></table>
      ${note ? '<p class="ga-insight">Mali uzmanlık: iade satırları vurgulandı.</p>' : ''}
      <p class="b1-senet-mini"><b>Senet (21.01.2026):</b> “bugüne dek elden toplam 42.500 TL emaneten teslim aldım… Geri ödenenler Sami’nin defterindedir.”</p></div>
    <div><h4>Murat Keskin · hesap dökümü${GA.sum('ledgerSort') ? ' <button class="b1-sortbtn" id="b1-sort" aria-pressed="false">Tutara göre sırala</button>' : ''}</h4><table class="e1-log b1-bank"><tbody>${D.BANK.map(([d, t, n], i) => `<tr data-r="${i}" tabindex="0" class="${done && i === M.row ? 'ok' : ''}"><td>${d}</td><td>${esc(t)}</td><td class="num">${n > 0 ? '+' : '−'}${tl(Math.abs(n))}</td></tr>`).join('')}</tbody></table>
    <p><small>${esc(D.BANK_NOTE)}</small></p>
    <p class="b1-iade-sum" aria-live="polite">Defterde iade satırlarına dokun; tablet toplar. Seçilen iadeler: <b>0</b> TL</p>
    <div class="b1-kalan-opts" role="group" aria-label="Sami’nin Murat’ta kalan parası"><span>Sami’nin Murat’ta kalan parası:</span>${M.opts.map((v) => `<button class="b1-kopt${done && v === M.kalan ? ' on' : ''}" data-v="${v}">${tl(v)} TL</button>`).join('')}</div>
    <p><small>Dökümde Sami’nin parasının Murat’ın hesabına girdiği satıra dokun: senetteki tutarla aynı satır.</small></p></div></div>
    <p class="e1-msg"></p><div class="e1-actions">${done ? '' : `<button class="e1-primary" id="b1-mok">Hesabı kontrol et</button>${hintBtn('p3')}`}</div>`, (root) => {
    let row = done ? M.row : null;
    const pickRow = (tr) => { if (done) return; row = +tr.dataset.r; root.querySelectorAll('.b1-bank tr').forEach((x) => x.classList.toggle('pick', x === tr)); };
    // Finansal uzmanlık: dökümü tutara göre sırala / tarih sırasına döndür (satır kimlikleri aynı kalır)
    root.querySelector('#b1-sort')?.addEventListener('click', (ev) => {
      const tb = root.querySelector('.b1-bank tbody'), on = ev.currentTarget.getAttribute('aria-pressed') !== 'true', rows = [...tb.children];
      rows.sort((x, y) => on ? Math.abs(D.BANK[y.dataset.r][2]) - Math.abs(D.BANK[x.dataset.r][2]) : x.dataset.r - y.dataset.r).forEach((r) => tb.append(r));
      ev.currentTarget.setAttribute('aria-pressed', on); ev.currentTarget.textContent = on ? 'Tarih sırasına dön' : 'Tutara göre sırala';
    });
    // V4.4: defterde iade satırlarını oyuncu seçer, tablet toplar; kalan tutar üç seçenekten seçilir
    let kalan = done ? M.kalan : null;
    const sel = new Set();
    const sum = () => { const t = [...sel].reduce((a, li) => a + D.LEDGER[li][2] * (D.LEDGER[li][3] === 'out' ? 1 : 0), 0), inn = [...sel].some((li) => D.LEDGER[li][3] === 'in');
      root.querySelector('.b1-iade-sum').innerHTML = `Seçilen iadeler: <b>${tl(t)}</b> TL${inn ? ' · <i>senet toplamı bir iade değil</i>' : ''}`; };
    root.querySelectorAll('.b1-lrow').forEach((tr) => { const tg = () => { if (done) return; const li = +tr.dataset.l; if (sel.has(li)) sel.delete(li); else sel.add(li); tr.classList.toggle('sel', sel.has(li)); tr.setAttribute('aria-pressed', sel.has(li)); sum(); };
      tr.onclick = tg; tr.onkeydown = (k) => { if (k.key === 'Enter' || k.key === ' ') { k.preventDefault(); tg(); } }; });
    root.querySelectorAll('.b1-kopt').forEach((b) => b.addEventListener('click', () => { if (done) return; kalan = +b.dataset.v; root.querySelectorAll('.b1-kopt').forEach((x) => x.classList.toggle('on', x === b)); }));
    root.querySelectorAll('.b1-bank tr').forEach((tr) => { tr.onclick = () => pickRow(tr); tr.onkeydown = (k) => { if (k.key === 'Enter' || k.key === ' ') { k.preventDefault(); pickRow(tr); } }; });
    root.querySelector('#b1-mok')?.addEventListener('click', () => {
      const k = kalan, m = root.querySelector('.e1-msg');
      m.classList.remove('hint');
      if (!k || row == null) { m.textContent = 'Kalan tutarı seç ve dökümde bir satır seç.'; return; }
      if (k !== M.kalan) { lose('p3:kalan:' + k, 1); m.textContent = `Kalan ${tl(k)} TL değil. Defterdeki iade satırlarının hepsini seç; senetteki 42.500 TL’den o toplamı çıkar.`; return; }
      if (row !== M.row) { lose('p3:satir:' + row, 1); m.textContent = 'Tutarlar doğru. Ama seçtiğin satır senetteki tutarla eşleşmiyor.'; return; }
      solved('p3', 35, 'Mali analiz', 'Kayıp para bulundu: kalan 30.000 TL');
      m.textContent = `Doğru: ${tl(M.iade)} TL iade edilmiş, ${tl(M.kalan)} TL hâlâ Murat’ta. Senetten bir gün sonra tam 42.500 TL Murat’ın hesabına yatmış ve ertesi gün toptancıya gitmiş. “Kapandı” sözü çöktü.`;
      setTimeout(() => { closeModal(); say(DLG.p3); refreshAny(); }, 2200);
    });
  }, 'wide');
}

// --- Bulmaca 4: çelişen ifadeler (Murat ↔ Ece ↔ delil)
function puzzleContra() {
  const e = E(), P4 = D.P4;
  const pick = { l: null, r: null, ev: null };
  const draw = (root) => {
    const foundL = e.p4.map((i) => P4.pairs[i].l);
    root.querySelector('#b1-p4').innerHTML = `<div class="b1-p4col"><h4>${esc(PEOPLE[P4.left.who].name)}</h4>${P4.left.lines.map(([id, t]) => `<button class="b1-sent${pick.l === id ? ' on' : ''}${foundL.includes(id) ? ' found' : ''}" data-l="${id}">${esc(t)}</button>`).join('')}</div>
      <div class="b1-p4col"><h4>${esc(PEOPLE[P4.right.who].name)}</h4>${P4.right.lines.map(([id, t]) => `<button class="b1-sent${pick.r === id ? ' on' : ''}" data-r="${id}">${esc(t)}</button>`).join('')}</div>
      <div class="b1-p4ev"><h4>Destekleyen delil</h4><div class="e1-evpick">${E().ev.map((k) => `<button data-e="${k}" class="${pick.ev === k ? 'on' : ''}">${evThumb(k)}<span>${esc(EV[k].name)}</span></button>`).join('')}</div></div>
      <div class="b1-p4found">${e.p4.length ? e.p4.map((i) => { const p = P4.pairs[i]; const t = (side, id) => P4[side].lines.find((x) => x[0] === id)[1]; return `<p class="e1-okline">✓ “${esc(t('left', p.l))}” ↔ “${esc(t('right', p.r[0]))}”</p>`; }).join('') : ''}<small>${e.p4.length}/${P4.pairs.length} çelişki eşleşti</small></div>`;
    root.querySelectorAll('[data-l]').forEach((b) => b.onclick = () => { pick.l = b.dataset.l; draw(root); });
    root.querySelectorAll('[data-r]').forEach((b) => b.onclick = () => { pick.r = b.dataset.r; draw(root); });
    root.querySelectorAll('[data-e]').forEach((b) => b.onclick = () => { pick.ev = b.dataset.e; draw(root); });
  };
  modal(`<div class="tag">BULMACA 4 · İFADE KARŞILAŞTIRMA · İDİL VURAL</div><h2>Çelişen ifadeler</h2>
    <p>Murat’ın bir cümlesini, onunla çelişen Ece cümlesini ve bu çelişkiyi destekleyen delili seç; sonra “Eşleştir”. İki çelişki var.</p>
    <div id="b1-p4" class="b1-p4"></div><p class="e1-msg">${e.puz.p4 ? 'İki çelişki de kayıtlı.' : ''}</p>
    <div class="e1-actions">${e.puz.p4 ? '' : `<button class="e1-primary" id="b1-p4ok">Eşleştir</button>${hintBtn('p4')}`}</div>`, (root) => {
    draw(root);
    root.querySelector('#b1-p4ok')?.addEventListener('click', () => {
      const m = root.querySelector('.e1-msg');
      m.classList.remove('hint');
      if (!pick.l || !pick.r || !pick.ev) { m.textContent = 'Bir Murat cümlesi, bir Ece cümlesi ve bir delil seç.'; return; }
      const pi = P4.pairs.findIndex((p) => p.l === pick.l), p = P4.pairs[pi];
      if (p && e.p4.includes(pi)) { m.textContent = 'Bu çelişkiyi zaten eşleştirdin.'; return; }
      const key = `p4:${pick.l}:${pick.r}:${pick.ev}`;
      if (!p) { lose(key, 3); m.textContent = 'Murat’ın bu cümlesi Ece’nin anlattıklarıyla doğrudan çelişmiyor.'; return; }
      if (!p.r.includes(pick.r)) { lose(key, 3); m.textContent = 'Ece’nin bu cümlesi Murat’ın iddiasını çürütmüyor. Aynı konuyu konuşan cümleyi bul.'; return; }
      if (!p.ev.includes(pick.ev)) { lose(key, 3); m.textContent = 'Çelişki doğru, ama seçtiğin delil onu desteklemiyor. Hangi delil saati ya da yeri gösteriyor?'; return; }
      e.p4.push(pi); persist(); m.textContent = 'Çelişki eşleşti.';
      pick.l = pick.r = pick.ev = null; draw(root);
      if (e.p4.length === P4.pairs.length) { solved('p4', 30, 'Sorgulama', 'Çelişen ifadeler eşleşti'); setTimeout(() => { closeModal(); say(DLG.p4); refreshAny(); }, 1500); }
    });
  }, 'wide');
}

// --- Bulmaca 5: kronoloji (sürükle ya da oklarla sırala)
function puzzleChrono() {
  const e = E(), C = D.CHRONO.filter((c) => D.CHRONO_PUZ.includes(c[0])), done = !!e.puz.p5;
  const opened = new Set();
  // Kaynağın kendisi: oyuncu bu cevabı dinlediyse ya da gözlemi bulduysa metin; yoksa nereden öğrenileceği
  const chronoDetail = (id) => (D.CHRONO_SRC[id] || []).map((src) => {
    if (src.startsWith('o:')) { const o = D.OBS[src.slice(2)]; return e.obs.includes(src.slice(2)) ? `<p><b>${esc(o.name)}</b> ${esc(o.text)}</p>` : '<p class="b1-chr-no">Bu kaydı henüz bulmadın.</p>'; }
    const [pk, qid] = src.slice(2).split('.'), P = D.PEOPLE[pk], q = P.q.find((x) => x.id === qid);
    if (!(e.talk?.[pk] || []).includes(qid)) return `<p class="b1-chr-no">${esc(P.name)} ile bu konuyu henüz konuşmadın.</p>`;
    const lines = [...q.a, ...((e.contra || []).includes(qid) && q.reveal ? q.reveal : [])].filter((l) => l[0] === pk);
    return lines.map((l) => `<p><b>${esc(P.name)}:</b> “${esc(l[1])}”</p>`).join('');
  }).join('');
  if (!Array.isArray(e.p5) || e.p5.length !== C.length || e.p5.some((k) => !D.CHRONO_PUZ.includes(k))) { e.p5 = ['k6', 'k3', 'k7', 'k5']; persist(); }
  const draw = (root) => {
    const list = done ? C.map((c) => c[0]) : e.p5;
    root.querySelector('#b1-chrono').innerHTML = list.map((id, i) => { const c = C.find((x) => x[0] === id); return `<li class="b1-card${done ? ' ok' : ''}" data-id="${id}">
      <span class="b1-grip" aria-hidden="true">⋮⋮</span><b>${done ? c[3] : i + 1}</b><p>${esc(c[1])}<small>Kaynak: ${esc(c[2])} · <button class="b1-chr-inc" data-inc="${id}" aria-expanded="${opened.has(id)}">${opened.has(id) ? 'kapat' : 'incele'}</button></small></p>
      ${done ? '' : `<span class="b1-arrows"><button data-up="${i}" aria-label="Yukarı" ${i ? '' : 'disabled'}>▲</button><button data-dn="${i}" aria-label="Aşağı" ${i < list.length - 1 ? '' : 'disabled'}>▼</button></span>`}${opened.has(id) ? `<div class="b1-chr-d">${chronoDetail(id)}</div>` : ''}</li>`; }).join('');
    root.querySelectorAll('[data-inc]').forEach((b) => b.onclick = () => { const k = b.dataset.inc; if (opened.has(k)) opened.delete(k); else opened.add(k); draw(root); });
    if (done) return;
    const swap = (a, b) => { [e.p5[a], e.p5[b]] = [e.p5[b], e.p5[a]]; persist(); draw(root); };
    root.querySelectorAll('[data-up]').forEach((b) => b.onclick = () => swap(+b.dataset.up, +b.dataset.up - 1));
    root.querySelectorAll('[data-dn]').forEach((b) => b.onclick = () => swap(+b.dataset.dn, +b.dataset.dn + 1));
    root.querySelectorAll('.b1-card').forEach((li) => li.querySelector('.b1-grip').addEventListener('pointerdown', (ev) => {
      ev.preventDefault();
      const from = e.p5.indexOf(li.dataset.id);
      li.classList.add('drag'); li.setPointerCapture(ev.pointerId);
      const up = (u) => {
        li.removeEventListener('pointerup', up); li.classList.remove('drag');
        const cards = [...root.querySelectorAll('.b1-card')];
        let to = cards.findIndex((c) => { const r = c.getBoundingClientRect(); return u.clientY < r.top + r.height / 2; });
        if (to < 0) to = cards.length - 1; else if (to > from) to--;
        if (to !== from) { e.p5.splice(to, 0, e.p5.splice(from, 1)[0]); persist(); }
        draw(root);
      };
      li.addEventListener('pointerup', up);
    }));
  };
  modal(`<div class="tag">BULMACA 5 · ZAMAN ÇİZELGESİ · ATLAS ERGİN</div><h2>Kronoloji</h2>
    <p>18 Mart sabahının dört olayını ifadelere ve delillere göre en erkenden en geçe sırala. Kartları tutamaktan sürükleyebilir ya da oklarla taşıyabilirsin.</p>
    <ol id="b1-chrono" class="b1-chrono"></ol><p class="e1-msg">${done ? 'Kronoloji doğrulandı. Saatler kartlarda.' : ''}</p>
    <div class="e1-actions">${done ? '' : `<button class="e1-primary" id="b1-cok">Sırayı kontrol et</button>${hintBtn('p5')}`}</div>`, (root) => {
    draw(root);
    root.querySelector('#b1-cok')?.addEventListener('click', () => {
      const m = root.querySelector('.e1-msg'), right = e.p5.filter((id, i) => C[i][0] === id).length;
      m.classList.remove('hint');
      if (right === C.length) {
        solved('p5', 30, 'Dijital araştırma', 'Kronoloji kuruldu');
        setTimeout(() => { closeModal(); say(DLG.p5); refreshAny(); }, 300);
        return;
      }
      lose('p5:' + e.p5.join(','), 1);
      m.textContent = `${right}/${C.length} kart doğru yerde. Saati kesin bilinen olaylardan başla.`;
    });
  }, 'wide');
}
function refreshAny() { if (page === 'b1scene') refreshHud(); else render(); }

// ---------------------------------------------------------------------------
// 12) GERÇEKLİK PANOSU: sorumlu kişi · neden · destekleyen deliller
// Kartlar sürüklenebilir ya da önce karta, sonra yuvaya dokunularak yerleştirilir.
// ---------------------------------------------------------------------------
let bPick = null, bMsg = '';
const B = D.BOARD;
function boardReady() { const e = E(); return ['p1', 'p2', 'p3', 'p4', 'p5'].filter((k) => !e.puz[k]).map((k) => PNAME[k]).concat(e.adli?.read ? [] : ['Adli tıp raporu']).concat(Object.keys(LAB).filter((k) => !e.lab[k]?.read).map((k) => LAB[k].name)); }
function cardHtml(kind, id, placed) {
  let t, sub = '', extra = '';
  if (kind === 'person') { t = B.people.find((x) => x[0] === id)[1]; sub = id === 'kaza' ? 'Sorumlu yok' : PEOPLE[id].job; }
  else if (kind === 'motive') t = B.motives.find((x) => x[0] === id)[1];
  else { const it = item(id); t = it.name; sub = it.sub; extra = `<div class="b1-cthumb">${evThumb(id)}</div>`; }
  return `<button class="b1-bcard ${kind}${bPick && bPick.kind === kind && bPick.id === id ? ' pick' : ''}${placed ? ' placed' : ''}" data-kind="${kind}" data-id="${id}">${extra}<b>${esc(t)}</b>${sub ? `<small>${esc(sub)}</small>` : ''}</button>`;
}
// Neden kartları delil geldikçe panoya eklenir (aşamalı teori): başta yalnız delil gerektirmeyen ihtimaller
function motiveOpen(k) { const L = (B.motiveOpen || {})[k]; return !L || !L.length || L.some((x) => window.B1_ZIHIN?.thCond?.(E(), x)); }
function boardView() {
  const e = E(), bd = e.board, miss = boardReady();
  if (e.solved) return `<section class="e1-room b1-room"><div class="tag">GERÇEKLİK PANOSU</div><h2>Teori kabul edildi</h2><p>Sorumlu: Murat Keskin · Neden: emanet paranın izinsiz kullanılması ve geri istenmesi.</p><div class="e1-actions">${e.confronted ? btn('Merkez', 'center') : '<button class="e1-primary" onclick="go(\'b1final\')">Son sorguya geç</button>'}</div></section>`;
  const used = new Set([bd.person, bd.motive, ...bd.support].filter(Boolean));
  const supportPool = items().filter((k) => !bd.support.includes(k));
  return `<section class="b1-board-wrap"><header class="e1-board-head"><div><div class="tag">GERÇEKLİK PANOSU · DEMİR KARACA</div><h2>Teorini kur</h2>
    <p>Kartları yuvalara sürükle ya da önce karta, sonra yuvaya dokun. Yerleşmiş bir karta dokunursan geri alırsın.</p></div>${perfBar()}</header>
    <div class="b1-board" style="background-image:linear-gradient(#0b1a21cc,#0b1a21ee),url('${A.theory}')">
      <div class="b1-slots">
        <div class="b1-slot" data-slot="person"><h4>1 · Sorumlu kişi</h4>${bd.person ? cardHtml('person', bd.person, true) : '<em>Bir kişi kartı bırak</em>'}</div>
        <div class="b1-slot" data-slot="motive"><h4>2 · Cinayetin nedeni</h4>${bd.motive ? cardHtml('motive', bd.motive, true) : '<em>Bir neden kartı bırak</em>'}</div>
        <div class="b1-slot wide" data-slot="support"><h4>3 · Destekleyen deliller <small>fiziksel · mali · zaman/ifade</small></h4><div class="b1-sup">${bd.support.map((k) => cardHtml('ev', k, true)).join('') || '<em>Delil ya da bulgu kartlarını bırak</em>'}</div></div>
      </div>
      <div class="b1-pool">
        <div><h5>Kişiler</h5>${B.people.filter(([k]) => k === 'kaza' || E().met.includes(k)).filter(([k]) => !used.has(k)).map(([k]) => cardHtml('person', k)).join('')}</div>
        <div><h5>Nedenler</h5>${B.motives.filter(([k]) => !used.has(k) && motiveOpen(k)).map(([k]) => cardHtml('motive', k)).join('')}</div>
        <div class="wide"><h5>Deliller ve bulgular</h5>${supportPool.map((k) => cardHtml('ev', k)).join('') || '<small>Kart kalmadı.</small>'}</div>
      </div>
    </div>
    <p class="e1-msg" id="b1-boardmsg">${esc(bMsg || (miss.length ? 'Teoriyi sunmadan önce tamamlanması gerekenler: ' + miss.join(', ') + '.' : ''))}</p>
    <div class="e1-actions"><button class="e1-primary" onclick="b1.boardSubmit()" ${miss.length ? 'disabled' : ''}>Teoriyi Demir’e sun</button>${GA.sum('finalCheck') ? `<button onclick="b1.boardCheck()" ${e.finalChecks >= GA.sum('finalCheck') ? 'disabled' : ''}>Teoriyi gözden geçir (${GA.sum('finalCheck') - e.finalChecks})</button>` : ''}${hintBtn('board')}${btn('Tablet', 'tablet')}${btn('Olay yeri', 'b1scene')}</div></section>`;
}
function place(kind, id, slotName) {
  const bd = E().board;
  const want = { person: 'person', motive: 'motive', ev: 'support' }[kind];
  if (slotName !== want) { bMsg = kind === 'person' ? 'Kişi kartları “Sorumlu kişi” yuvasına gider.' : kind === 'motive' ? 'Neden kartları “Cinayetin nedeni” yuvasına gider.' : 'Delil kartları “Destekleyen deliller” yuvasına gider.'; render(); return; }
  if (kind === 'person') bd.person = id; else if (kind === 'motive') bd.motive = id; else if (!bd.support.includes(id)) bd.support.push(id);
  bPick = null; bMsg = ''; persist(); render();
}
function unplace(kind, id) { const bd = E().board; if (kind === 'person') bd.person = null; else if (kind === 'motive') bd.motive = null; else bd.support = bd.support.filter((x) => x !== id); persist(); render(); }
function bindBoard() {
  const root = $('.b1-board');
  if (!root) return;
  root.querySelectorAll('.b1-slot').forEach((sl) => sl.addEventListener('click', (ev) => { if (ev.target.closest('.b1-bcard')) return; if (bPick) place(bPick.kind, bPick.id, sl.dataset.slot); }));
  root.querySelectorAll('.b1-bcard').forEach((c) => {
    const kind = c.dataset.kind, id = c.dataset.id;
    if (c.classList.contains('placed')) { c.addEventListener('click', () => unplace(kind, id)); return; }
    c.addEventListener('pointerdown', (ev) => {
      if (ev.button !== undefined && ev.button !== 0) return;
      const r = c.getBoundingClientRect(), sx = ev.clientX, sy = ev.clientY, ox = sx - r.left, oy = sy - r.top;
      let ghost = null, lastY = sy, lastX = sx;
      c.setPointerCapture(ev.pointerId);
      // Mobilde hedef yuva ekran dışındaysa: kenara yaklaşınca sayfa kendiliğinden kayar.
      const auto = setInterval(() => {
        if (!ghost) return;
        const top = Math.max(0, document.getElementById('bar')?.getBoundingClientRect().bottom || 0) + 70;
        const d = lastY < top ? -16 : lastY > innerHeight - 80 ? 16 : 0;
        if (d) { window.scrollBy(0, d); }
      }, 30);
      const move = (m) => {
        lastY = m.clientY; lastX = m.clientX;
        if (!ghost && Math.hypot(m.clientX - sx, m.clientY - sy) > 8) { ghost = c.cloneNode(true); ghost.classList.add('b1-ghost'); Object.assign(ghost.style, { width: r.width + 'px' }); document.body.append(ghost); }
        if (ghost) { ghost.style.left = m.clientX - ox + 'px'; ghost.style.top = m.clientY - oy + 'px'; }
      };
      const up = (u) => {
        c.removeEventListener('pointermove', move); c.removeEventListener('pointerup', up); c.removeEventListener('pointercancel', up); clearInterval(auto);
        if (!ghost) { bPick = bPick && bPick.id === id && bPick.kind === kind ? null : { kind, id }; render(); return; }
        ghost.remove();
        const sl = document.elementFromPoint(u.clientX, u.clientY)?.closest('[data-slot]');
        if (sl) place(kind, id, sl.dataset.slot);
      };
      c.addEventListener('pointermove', move); c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up);
    });
  });
}
function evaluate() {
  const bd = E().board, A = B.answer;
  const cats = new Set(bd.support.map((k) => item(k).cat));
  return {
    filled: !!(bd.person && bd.motive && bd.support.length),
    personOk: bd.person === A.person, motiveOk: bd.motive === A.motive,
    irrelevant: bd.support.filter((k) => item(k).cat === 'ilgisiz'),
    missing: A.cats.filter((c) => !cats.has(c)),
  };
}
function boardCheck() {
  const e = E();
  if (e.finalChecks >= GA.sum('finalCheck')) return;
  e.finalChecks++; persist();
  const r = evaluate();
  bMsg = `Gözden geçirme (mantık uzmanlığı, puanı etkilemez): sorumlu kişi ${r.personOk ? 'tutarlı' : 'delillerle uyuşmuyor'}, neden ${r.motiveOk ? 'tutarlı' : 'delillerle uyuşmuyor'}; ${r.irrelevant.length} ilgisiz kart; eksik delil türü: ${r.missing.map((c) => B.catName[c]).join(', ') || 'yok'}.`;
  render();
}
function boardSubmit() {
  const e = E();
  if (e.solved || boardReady().length) return;
  const r = evaluate();
  if (!r.filled) { bMsg = 'Üç yuvayı da doldur: sorumlu kişi, neden ve en az bir destekleyen delil.'; render(); return; }
  const lines = [];
  const bd = e.board;
  if (!r.personOk) {
    lose('pano:kisi:' + bd.person, 8);
    lines.push(...(DLG['pano_' + bd.person] || DLG.zorla));
    if (EXTRA_NAME[bd.person] && !e.extra.some((x) => x.k === bd.person)) { e.extra.push({ k: bd.person, done: false }); toast('Ek inceleme görevi açıldı.', 'warn'); }
  }
  if (!r.motiveOk) { lose('pano:neden:' + bd.motive, 6); lines.push(...DLG['pano_neden_' + bd.motive]); }
  if (r.irrelevant.length) { r.irrelevant.forEach((k) => lose('pano:ilgisiz:' + k, 3)); lines.push(...DLG.pano_ilgisiz); }
  if (lines.length) {
    bMsg = `Teori kabul edilmedi. ${!r.personOk ? 'Sorumlu kişi delillerle uyuşmuyor. ' : ''}${!r.motiveOk ? 'Neden delillerle uyuşmuyor. ' : ''}${r.irrelevant.length ? `${r.irrelevant.length} kart teoriyi desteklemiyor. ` : ''}Gerçek değişmedi; delilleri yeniden değerlendir.`;
    persist(); render(); say(lines); return;
  }
  if (r.missing.length) {
    e.wrong++; persist();
    bMsg = `Yön doğru ama destek yetersiz. ${GA.sum('boardDetail') ? 'Eksik delil türü: ' + r.missing.map((c) => B.catName[c]).join(', ') + '.' : 'Farklı türden delillerin birbirini desteklemesi gerekiyor.'}`;
    render(); say(DLG.pano_eksik); return;
  }
  e.solved = true; gain('pano', 8); xp(40, 'Mantık', 12); logEvent('Gerçeklik Panosu: teori kabul edildi.'); persist();
  GA.audio.sfx('gorev_tamam'); bMsg = '';
  render();
  say(DLG.pano_dogru, { done: () => go('b1final') });
}

// ---------------------------------------------------------------------------
// 13) FİNAL: yüzleşme → merkez, Rauf → karartma → sonuç ve ödüller
// ---------------------------------------------------------------------------
function finalView() {
  const e = E();
  if (!e.solved) return `<section class="e1-room b1-room"><div class="tag">FİNAL</div><h2>Henüz hazır değil</h2><p>Önce Gerçeklik Panosu’nda teorini kur ve Demir’e sun.</p><div class="e1-actions">${btn('Pano', 'b1board')}${btn('Tablet', 'tablet')}</div></section>`;
  if (e.ending) return resultView();
  if (e.confronted) return `<section class="e1-room b1-room"><div class="tag">MERKEZ</div><h2>Ekip seni bekliyor</h2><p>Depodan getirdiğin belgeler arşive işlenecek.</p><button class="e1-primary" onclick="b1.raufFinal()">Merkeze dön</button></section>`;
  const Q = D.FINAL_Q, n = Q.filter((q) => e.fq[q.id]).length, cur = Q.find((q) => !e.fq[q.id]);
  const answered = Q.filter((q) => e.fq[q.id]).map((q) => `<p class="e1-okline">✓ ${esc(q.t)} <b>${esc(q.o.find((o) => o[0] === q.a)[1])}</b></p>`).join('');
  return `<section class="b1-confront"><div class="b1-conf-art">${personArt('mkeskin', true)}</div><div class="e1-int-panel"><div class="tag">SON SORGU · GÖRÜŞME ODASI</div><h2>Murat Keskin</h2>
    <p>Demir dosyayı masaya bırakıyor: senet, defter, hesap dökümü, Ece’nin ifadesi, kumaş eşleşmesi ve adli tıp raporu. Gerekçeli hükmü sen kuracaksın: her soruyu delillere dayanarak cevapla.</p>
    ${answered}
    ${!flag('sorgu') ? '<div class="e1-actions"><button class="e1-primary" onclick="b1.confront()">Sorguyu başlat</button></div>'
      : cur ? `<div class="b1-fq"><small>SORU ${n + 1}/${Q.length}</small><h3>${esc(cur.t)}</h3>${cur.o.map(([k, t]) => `<button class="e1-q" onclick="b1.answer('${cur.id}','${k}')">${esc(t)}</button>`).join('')}<p class="e1-msg" id="b1-fqmsg"></p></div>`
      : '<div class="e1-actions"><button class="e1-primary" onclick="b1.verdict()">Hükmü açıkla</button></div>'}
    </div></section>`;
}
// Sorgu girişi: Demir’in satırından sonra oyuncu masaya ilk delili kendisi koyar, sonra İdil’in satırı gelir.
// Satırlar aynıdır; araya yalnız bir eylem girer. Yanlış seçim puan düşürmez, nedenini söyler.
const MASA_OK = ['cuzdan', 'kumas', 'b_kumas', 'belge', 'defter', 'mektup', 'b_para', 'b_celiski', 'b_krono'];
function confront() {
  if (flag('sorgu')) return;
  const L = DLG.sorgu_giris, start = () => { setFlag('sorgu'); persist(); render(); };
  if (L.length < 2) { say(L, { done: start }); return; }
  say([L[0]], { done: () => masa(() => say(L.slice(1), { done: start })) });
}
function masa(next) {
  modal(`<div class="tag">SON SORGU · MASAYA DELİL KOY</div><h2>Masaya ilk neyi koyuyorsun?</h2>
    <p>Murat iki şeyi inkâr ediyor: bu sabah Sami’yle görüşmediğini ve emanetin kapandığını. Bu inkârlardan birini çürüten delili seç.</p>
    <div class="e1-evpick b1-masa">${items().map((x) => `<button data-k="${x}">${evThumb(x)}<span>${esc(item(x).name)}</span></button>`).join('')}</div><p class="e1-msg" aria-live="polite"></p>`, (root) => {
    root.querySelectorAll('[data-k]').forEach((b) => b.onclick = () => {
      const x = b.dataset.k;
      if (MASA_OK.includes(x)) { logEvent(`Masaya ilk konan delil: ${item(x).name}`); persist(); GA.audio?.sfx?.('kagit'); closeModal(); next(); return; }
      b.classList.add('no');
      root.querySelector('.e1-msg').textContent = `${item(x).name}: Murat’ın iki inkârından birine dokunmuyor. Sabahki görüşmeyi ya da kapanmamış emaneti gösteren bir şey seç.`;
    });
  }, 'wide');
}
function answer(id, k) {
  const e = E(), q = D.FINAL_Q.find((x) => x.id === id);
  if (!q || e.fq[id]) return;
  if (k !== q.a) {
    lose('son:' + id + ':' + k, 3);
    const m = $('#b1-fqmsg'); if (m) m.textContent = q.no + ' (Gerçek değişmedi; yeniden seç.)';
    return;
  }
  e.fq[id] = true; gain('son:' + id, 2); xp(5, 'Mantık', 2); persist(); render();
  say(q.ok);
}
function verdict() {
  const e = E();
  if (e.confronted || D.FINAL_Q.some((q) => !e.fq[q.id])) return;
  say(DLG.itiraf.concat(DLG.aciklama), { done: () => {
    if (!e.confronted) { e.confronted = true; xp(20, 'Sorgulama', 5); logEvent('Son sorgu: gerekçeli hüküm kuruldu; Murat Keskin itiraf etti ve gözaltına alındı.'); persist(); }
    raufFinal();
  } });
}
function raufFinal() {
  const e = E();
  if (!e.confronted) return;
  go('center');
  setTimeout(() => say(DLG.rauf_final, { done: fadeOut }), 500);
}
function fadeOut() {
  document.getElementById('b1-black')?.remove();
  const ov = document.createElement('div');
  ov.id = 'b1-black';
  ov.innerHTML = `<p>${esc(D.ENDING)}</p>`;
  document.body.append(ov);
  requestAnimationFrame(() => ov.classList.add('on'));
  setTimeout(() => { complete(); ov.classList.add('out'); go('b1final'); setTimeout(() => ov.remove(), 1200); }, 5200);
}
function grade() { const p = E().perf; return p >= 85 ? 'Gerçeğe Çok Yakın' : p >= 65 ? 'Dikkatli Araştırmacı' : 'Dosya Kapandı'; }
// Ödüller yalnızca bir kez verilir (e.rewarded)
function complete() {
  const e = E();
  if (!e.ending) { e.ending = true; }
  if (!e.rewarded) {
    e.rewarded = true; gainUntil = Date.now() + 4000;
    const R = EP.rewards;
    s.gold += R.gold; s.credit += R.credit; s.xp = (s.xp || 0) + R.xp;
    if (!s.badges.includes('ilk-dosyam')) s.badges.push('ilk-dosyam');
    s.officePhoto = true;
    e.grade = grade();
    GA.caseDone(0, { grade: e.grade, score: e.perf, hints: e.hints, wrong: e.wrong, contra: e.contra.length });
    GA.addClue('saracoglu-tutanak');
    GA.rel(4, 5);
    // Ödüller ve sıradaki dosya notu sonuç ekranında zaten yazılı; ayrıca bildirim olarak yığılmaz
    setTimeout(() => GA.audio.sfx('bulmaca_tamam'), 300);
  }
  persist();
}
// Nihai açılış · 10: ilk dava sonu kariyer değerlendirmesi. Yalnız gerçekten hesaplanan değerler gösterilir
// (başarı yüzdesi, delil, çürütülen ifade/yanlış çıkarım, bulmaca, verilen ödüller); hesaplanmayan ölçüt yazılmaz.
function evaluation() {
  const e = E();
  if (!e.ending || !e.rewarded || e.evalShown || document.getElementById('ac-eval') || !GA.opening?.evaluation) return;
  e.evalShown = true; persist();
  const R = EP.rewards, ev = EV_ORDER.filter(has).length, puz = ['p1', 'p2', 'p3', 'p4', 'p5'].filter((k) => e.puz[k]).length;
  GA.opening.evaluation({
    title: EP.title, perf: e.perf, grade: e.grade || grade(),
    rows: [
      ['Soruşturma başarısı', `%${e.perf}`, e.grade || grade()],
      ['Deliller', `${ev}/${EV_ORDER.length}`, 'bulundu'],
      ['Analitik düşünme', `${e.contra.length}`, `çürütülen ifade · ${e.wrong} yanlış çıkarım`],
      ['Bulmacalar', `${puz}/5`, 'çözüldü'],
    ],
    rewards: [[R.xp, 'XP'], [R.gold, 'altın'], [R.credit, 'kriminal kredi']],
    hasSpec: !!s.spec,
    onSpec: () => { if (!s.spec) GA.specScreen(); else go('career'); },
    onCenter: () => { if (!s.spec && s.career) { s.career.specOffered = 1; persist(); } go('center'); },
  });
}
function resultView() {
  const e = E(), R = EP.rewards, pf = e.perf;
  if (e.nf && e.rewarded && !e.evalShown) setTimeout(evaluation, 2200);
  const tiles = [['Bulunan deliller', `${EV_ORDER.filter(has).length}/${EV_ORDER.length}`], ['Analizler', `${Object.keys(LAB).filter((k) => e.lab[k]?.read).length + (e.adli?.read ? 1 : 0)}/${Object.keys(LAB).length + 1}`],
    ['Bulmacalar', `${['p1', 'p2', 'p3', 'p4', 'p5'].filter((k) => e.puz[k]).length}/5`], ['Çürütülen ifadeler', String(e.contra.length)], ['Kullanılan ipuçları', String(e.hints)], ['Yanlış çıkarımlar', String(e.wrong)]];
  const rew = [[`${R.gold}`, 'altın'], [`${R.credit}`, 'kriminal kredi'], [`${R.xp}`, 'XP'], ['Rozet', '“İlk Dosyam”'], ['Ofis', 'çerçeveli İstanbul fotoğrafı']];
  return `<section class="e1-room b1-result b1-res2"><div class="tag">SEZON 01 · BÖLÜM 01 TAMAMLANDI</div>
    <div class="b1-reshero"><div class="b1-ring" style="--p:${pf}" role="img" aria-label="Soruşturma başarısı: gerçeğe yakınlık yüzde ${pf}"><b>%${pf}</b><small>Gerçeğe yakınlık</small></div>
      <div><h2>${esc(EP.title)}</h2><p class="b1-slogan">${esc(EP.slogan)}</p><p class="b1-grade"><small>SORUŞTURMA BAŞARISI</small>${esc(e.grade || grade())}</p>
      <p class="b1-rewst">${e.rewarded ? 'Ödüller hesabına aktarıldı' : 'Ödüller bekliyor'}</p>
      ${(e.gains || []).length || Date.now() < gainUntil ? `<ul class="b1-gains" aria-label="Bu dosyada kazandıkların" aria-live="polite">${(e.gains || []).map((g, i) => `<li style="--i:${i}">${esc(g)}</li>`).join('')}</ul>` : ''}</div></div>
    <div class="b1-tiles">${tiles.map(([a, b]) => `<div><b>${esc(b)}</b><span>${a}</span></div>`).join('')}</div>
    <div class="b1-rewards">${rew.map(([a, b]) => `<span><b>${esc(a)}</b> ${esc(b)}</span>`).join('')}</div>
    <h3>Gerçekte ne oldu?</h3><ol class="b1-timeline">${D.SUMMARY.olay.map(([a, b]) => `<li><time>${esc(a)}</time><p>${esc(b)}</p></li>`).join('')}</ol>
    <h3>Yanıltıcı izler ne anlama geliyordu?</h3><div class="b1-decoys">${D.SUMMARY.yaniltici.map(([a, b]) => `<p><b>${esc(a)}</b>${esc(b)}</p>`).join('')}</div>
    <h3>Dosyada açık kalanlar</h3><p><small>Bu sorular bilerek açık bırakıldı; sezon boyunca izlenecek.</small></p><ul class="b1-open">${D.SUMMARY.acik.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
    <p class="ga-note">Bölüm 02 haritada görünür; oynanabilir içeriği henüz yapım aşamasında.</p>
    <div class="e1-actions">${btn('Ofisim', 'office')}${btn('Dedektif Kariyerim', 'career')}<button onclick="b1.openMapCase()">Soruşturma haritası</button>${btn('Merkez', 'center')}</div></section>`;
}

// ---------------------------------------------------------------------------
// 14) TABLET: kademeli açılan dosya
// ---------------------------------------------------------------------------
const TABS = [['ozet', 'Dava özeti'], ['kurban', 'Kurban'], ['deliller', 'Deliller'], ['kisiler', 'Şüpheliler ve tanıklar'], ['ifadeler', 'Sorgulama geçmişi'], ['analiz', 'Analiz sonuçları'], ['gorevler', 'Görevler'], ['krono', 'Zaman çizelgesi'], ['notlar', 'Notlar'], ['pano', 'Gerçeklik Panosu']];
function victimFacts() {
  const e = E(), f = [];
  if (e.victim || has('cuzdan')) f.push(['Kimlik', `${D.VICTIM.name}, ${D.VICTIM.age} (d. ${D.VICTIM.dob}). Mahallede “Sami Abi”.${has('cuzdan') ? ' Kimlik nüfus kaydından teyit edildi.' : ''}`]);
  if (e.victim) f.push(['Bulunduğu yer', 'Asmalı Merdiven’in dibi; 18 Mart sabahı 08:15’te Nermin Aksoy buldu.'], ['İlk gözlem', 'Ağızda alkol kokusu yok; içki paltoya dökülmüş görünüyor. Başın arkasında köşeli bir yüzeye çarpma izi; yattığı yer temiz.']);
  if (flag('surukleme') || flag('esik')) f.push(['Gerçek olay yeri', `${flag('esik') ? 'Keskin Bakkal’ın arka kapısının taş eşiğinde yarayla uyumlu iz. ' : ''}${flag('surukleme') ? 'Avludan geçide sürükleme izleri: beden taşınmış.' : ''}`]);
  if (e.adli?.read) f.push(['Adli tıp raporu', 'Kanda alkol 0,00 promil. Taş yüzeye çarpmaya bağlı künt kafa travması; ayrı bir silah yok. Ölüm 07:45–08:15; beden ölümden kısa süre sonra taşınmış.']);
  if (has('kimlik')) f.push(['Geçmiş', 'Saraçoğlu Ticaret A.Ş. muhasebe arşivi memuru (1994–2005). 2005’ten sonra adına resmî kayıt yok.']);
  if (flag('kira')) f.push(['Barınma', 'Hamam Han, depo B-7; gece bekçiliği karşılığında. Kirayı N. Aksoy ödüyor.']);
  if (has('foto') || has('mektup')) f.push(['Ailesi', `Kızı Elif Aydın (d. 1998)${has('mektup') ? ', Karşıyaka, İzmir' : ''}.${e.contra.includes('n2') ? ' 17 Mart akşamı yirmi bir yıl sonra ilk kez telefonda konuştular.' : ' Fotoğrafın arkasında bir İzmir numarası.'}`]);
  if (e.puz.p3) f.push(['Emanet', '42.500 TL; 12.500 TL iade edilmiş; Murat Keskin’de kalan 30.000 TL.']);
  return f;
}
function victimPhotos() {
  return D.VICTIM.photos.filter(([id, , need]) => art(id) && (!need || cond(need))).map(([id, cap]) => `<figure class="b1-vphoto"><img src="${art(id)}" alt="${esc(cap)}"><figcaption>${esc(cap)}</figcaption></figure>`).join('');
}
function tabletBody(tab) {
  const e = E();
  const empty = (t, x) => `<div class="tablet-empty"><div class="tablet-symbol">?</div><h3>${t}</h3><p>${x}</p></div>`;
  if (tab === 'ozet') return `<div class="tablet-cover" style="background-image:linear-gradient(0deg,#142b35cc,transparent),url('${art('onizleme_beyoglu') || A.map}')"><small>SEZON 01 · İSTANBUL · BEYOĞLU</small><h3>${esc(EP.title)}</h3></div>
    <p>${esc(EP.summary)}</p><p><b>Zorluk:</b> ${EP.difficulty}</p>
    ${e.started ? `<p><b>Şu anki aşama:</b> ${esc(currentStage().name)}</p><p><b>Sıradaki adım:</b> ${esc(nextSteps(1)[0]?.t || 'tamamlandı')}</p><p><b>Dava ilerlemesi:</b> %${progress()} · <b>Kanıt desteği:</b></p>${perfBar()}
      <div class="tablet-counts">${[['deliller', 'Delil', e.ev.length], ['ifadeler', 'İfade', Object.values(e.talk).flat().length], ['kisiler', 'Kişi', e.met.length]].map(([k, n, c]) => `<button onclick="openTablet('${k}')"><strong>${c}</strong>${n}</button>`).join('')}</div>`
      : `<button class="e1-primary" onclick="closeTablet();b1.openMapCase()">Soruşturma haritasını aç</button>`}`;
  if (tab === 'kurban') { const f = victimFacts(); return `<h3>Kurban</h3>${f.length ? `<div class="b1-vphotos">${victimPhotos()}</div><div class="tablet-record">${f.map(([a, b]) => `<p><b>${a}:</b> ${esc(b)}</p>`).join('')}</div>` : empty('Kimliği bilinmiyor', 'Mahallede “Sami Abi” deniyor. Olay yerinde kurbanı incele.')}`; }
  if (tab === 'deliller') return `<h3>Deliller · ${EV_ORDER.filter(has).length}/${EV_ORDER.length}</h3>${window.b1?.mini?.quizBanner?.() || ''}${e.ev.length ? `<div class="e1-tgrid">${e.ev.map((k) => `<article class="tablet-record e1-trec">${evThumb(k)}<div><b>${esc(EV[k].name)}</b><p>${esc(EV[k].desc)}</p>${e.details.includes(k) ? `<p class="e1-detail">${esc(EV[k].detail)}</p>` : ''}<small>${esc(AREAS[EV[k].area].short)} · ${esc(evStatus(k))}</small></div></article>`).join('')}</div>` : empty('Henüz delil yok', 'Olay yerinden topladığın deliller burada görünür.')}
    ${Object.keys(FINDINGS).some((k) => cond(FINDINGS[k].need)) ? `<h3>Bulgular</h3>${Object.keys(FINDINGS).filter((k) => cond(FINDINGS[k].need)).map((k) => `<article class="tablet-record"><b>${esc(FINDINGS[k].name)}</b><p>${esc(FINDINGS[k].sub)}</p></article>`).join('')}` : ''}`;
  if (tab === 'kisiler') return `<h3>Şüpheliler ve tanıklar</h3>${e.met.length ? `<div class="e1-tgrid">${e.met.map((k) => { const P = PEOPLE[k]; return `<article class="tablet-record e1-trec">${personArt(k)}<div><b>${esc(P.name)}, ${P.age}</b><p>${P.role === 'tanik' ? 'Tanık' : 'Şüpheli'} · ${esc(P.job)}</p><small>${esc(P.look)}</small>${e.confronted && k === 'mkeskin' ? '<p class="e1-detail">Sorumlu: Sami Aydın’ın ölümü (itiraf etti, gözaltında).</p>' : ''}</div></article>`; }).join('')}</div>` : empty('Henüz kimseyle tanışmadın', 'Olay yerinde çay ocağına, şeride ve çevreye bak.')}<button onclick="closeTablet();go('suspects')">Görüşmelere git</button>`;
  if (tab === 'ifadeler') {
    e.extra.forEach((x) => { if (!x.done) { x.done = true; toast('Ek inceleme tamamlandı.'); } });
    persist();
    const rows = Object.entries(e.talk).flatMap(([k, ids]) => ids.map((id) => {
      const q = PEOPLE[k].q.find((x) => x.id === id), first = (q.aTam || q.a).filter((l) => l[0] === k).map((l) => l[1]).join(' ');
      const isC = e.contra.includes(id), mk = e.marks.includes(id);
      return `<article class="tablet-record${isC ? ' e1-contra' : ''}"><b>${esc(PEOPLE[k].name)} · ${esc(q.t)}</b><p>“${esc(first)}”</p>${isC ? `<p class="e1-detail">Çürütüldü: “${esc((q.revealTam || q.reveal).filter((l) => l[0] === k).map((l) => l[1]).join(' '))}”</p>` : ''}
        <div class="e1-actions"><button onclick="b1.reask('${k}','${id}')">Yeniden oku</button>${isC ? '' : `<button onclick="b1.mark('${id}')">${mk ? 'İşareti kaldır' : 'Çelişki olarak işaretle'}</button>`}${mk && !isC ? '<small>İşaretledin: delille sınanmalı</small>' : ''}</div></article>`;
    }));
    return `<h3>Sorgulama geçmişi</h3><div class="e1-actions"><button onclick="GA.showLog()">Bütün konuşmalar (atlananlar dahil)</button></div><p><small>Çelişki olarak işaretlemek kişisel nottur; ifadeyi resmî olarak çürütmek için görüşmede “delil göster”i kullan.</small></p>${rows.join('') || empty('Henüz ifade yok', 'Tanıklarla ve şüphelilerle görüştükçe ifadeler kaydedilir.')}`;
  }
  if (tab === 'analiz') return `<h3>Analiz sonuçları</h3>${[['Adli tıp raporu', e.adli ? { start: e.adli.at || 0, end: e.adli.end || 0, read: !!e.adli.read } : null, D.ADLI_SHORT], ...Object.entries(LAB).map(([k, L]) => [L.name, e.lab[k], L.short]), ...Object.entries(JOBS).map(([k, J]) => [J.name, e.jobs[k], J.short])].map(([n, j, r]) => { const l = tLeft(j); return `<article class="tablet-record"><b>${esc(n)}</b><p>${!j ? 'Başlatılmadı' : l > 0 ? 'Sürüyor · kalan ' + fmt(l) : !j.read ? 'Tamamlandı · sonucu incelemeyi bekliyor' : esc(r)}</p></article>`; }).join('')}`;
  if (tab === 'gorevler') { const nw = e.news.slice(0, 12), unread = e.newsN; seenNews(); return `${e.ending ? `<h3>Dosya kapandı</h3><p class="b1-closed">Bölüm 01 tamamlandı. Açık görev yok; aşağıda yaptığın her adımın kaydı duruyor. Sıradaki dosya (Bölüm 02) yapım aşamasında.</p>` : `<h3>Şimdi yapabileceklerin</h3><ol class="b1-steps">${nextSteps(4).map((x) => stepHtml(x)).join('')}</ol>`}
    ${nw.length ? `<h3>Yenilikler</h3><ul class="b1-news">${nw.map((n, i) => `<li class="${i < unread ? 'new' : ''}">${esc(n.t)}</li>`).join('')}</ul>` : ''}
    <h3>Tüm görevler</h3>${STAGES.map(([st, ts], i) => `<div class="e1-tstage"><small>AŞAMA ${i + 1} · ${esc(st).toUpperCase()}</small>${ts.map(([n, f]) => `<article class="tablet-record">${f(e) ? '✓' : '○'} ${esc(n)}</article>`).join('')}</div>`).join('')}${e.extra.length ? `<div class="e1-tstage"><small>EK İNCELEMELER</small>${extraTasks().map((t) => `<article class="tablet-record">${t.done ? '✓' : '○'} ${esc(t.name)}</article>`).join('')}</div>` : ''}`; }
  if (tab === 'krono') {
    if (e.puz.p5) return `<h3>Zaman çizelgesi · 17–18 Mart 2026</h3>${D.CHRONO.map((c) => `<article class="tablet-record${c[0] === 'k5' ? ' e1-contra' : ''}"><b>${c[3]}</b><p>${esc(c[1])}</p><small>${esc(c[2])}</small></article>`).join('')}`;
    const known = [[e.contra.includes('n2'), '17.03 · 19:30', 'Nermin, Sami’yi telefonda kızıyla konuşturuyor'], [asked('hasan', 'h2'), '17.03 · 20:40', 'Hasan: Emre ile Sami tartışıyor'], [has('cuzdan'), '07:24', 'Keskin Bakkal fişi (cüzdan)'], [asked('hasan', 'h1'), '07:35', 'Hasan: Sami kedileri besliyor, “Murat’la hesabı kapatacağız” diyor'],
      [asked('ece', 'c2'), '07:50', 'Ece: Sami arka avluya giriyor'], [asked('hasan', 'h3'), '07:50', 'Hasan: bakkal tarafından bağırış ve demir kapı'], [asked('ece', 'c5'), '08:05', 'Ece: Murat avlu kapısında, önlüksüz'], [asked('nermin', 'n1'), '08:15', 'Nermin cesedi buluyor'], [cond('job:D1'), '07:41–08:40', 'Emre Çukurcuma’daki dükkânında (Atlas)'], [cond('lab:L2'), '07:45–08:15', 'Adli tıp: tahmini ölüm saati']].filter((x) => x[0]);
    return `<h3>Zaman çizelgesi</h3><p><small>Kronoloji bulmacası (Bilişim masası) çözülünce doğrulanmış çizelge burada görünür.</small></p>${known.map((x) => `<article class="tablet-record"><b>${x[1]}</b><p>${esc(x[2])}</p></article>`).join('') || empty('Henüz zaman bilgisi yok', 'Saat içeren deliller ve ifadeler buraya düşer.')}`;
  }
  if (tab === 'notlar') return `<h3>Kişisel notlar</h3><textarea id="b1-notes" class="e1-notes" placeholder="Teorilerini ve sorularını buraya yaz. Otomatik kaydedilir.">${esc(e.notes)}</textarea><h3>Soruşturma günlüğü</h3>${e.log.slice().reverse().map((t) => `<p><small>· ${esc(t)}</small></p>`).join('')}`;
  return '';
}
function openB1Tablet(tab = 'ozet') {
  const e = E();
  if (!e.started && tab !== 'ozet') tab = 'ozet';
  document.getElementById('caseTablet')?.remove();
  const el = document.createElement('div');
  el.id = 'caseTablet'; el.className = 'e1-tablet-open';
  el.style.backgroundImage = `linear-gradient(#07141b66,#07141b99),url('${A.digital}')`;
  const p = progress(), myst = [['Kurban kim?', e.victim || has('cuzdan') ? 'Sami Aydın, 57' : null], ['Gerçek olay yeri', flag('esik') && flag('surukleme') ? 'Keskin Bakkal arka avlusu; bulunduğu yer Asmalı Merdiven' : null],
    ['Ölüm nasıl oldu?', e.adli?.read ? 'Taş eşiğe çarpma, künt kafa travması; ayrı silah yok' : null], ['Kalan emanet', e.puz.p3 ? '30.000 TL' : null], ['Kumaş', e.puz.p2 ? 'B · Murat Keskin’in önlüğü' : null], ['Sorumlu kim?', e.solved ? 'Murat Keskin' : null]];
  el.innerHTML = `<section class="tablet-shell" role="dialog" aria-modal="true" aria-label="Soruşturma tableti"><div class="tablet-camera"></div><div class="tablet-status21"><span>ÖSD · Güvenli dosya</span><span>▰ 100%</span></div>
    <header class="tablet-head"><div><small>ÖZEL SORUŞTURMALAR DAİRESİ · DOSYA 001 · BEYOĞLU</small><h2>${esc(EP.title)}</h2><span>${e.started ? (e.ending ? 'Dosya kapandı' : 'Soruşturma sürüyor · ' + esc(currentStage().name)) : 'Dava başlamadı'}</span></div><button onclick="closeTablet()" aria-label="Tableti kapat">×</button></header>
    <div class="tablet-layout"><nav class="tablet-nav">${TABS.map(([k, n]) => `<button class="${tab === k ? 'active' : ''}" ${e.started || k === 'ozet' ? '' : 'disabled'} onclick="${k === 'pano' ? "closeTablet();go('b1board')" : `openTablet('${k}')`}">${n}${(k === 'analiz' && (labReady() || jobReady())) || (k === 'gorevler' && e.newsN) ? ' •' : ''}</button>`).join('')}</nav>
    <main class="tablet-content">${tabletBody(tab)}</main>
    <aside class="tablet-side"><small>DAVA İLERLEMESİ</small><strong class="tablet-percent">%${p}</strong><progress max="100" value="${p}"></progress><p>${allTasks().filter((t) => t.done).length} / ${allTasks().length} görev</p>
    <small>KANIT DESTEĞİ</small><p class="b1-perfline">${perfBar()}</p>
    ${myst.map(([n, v]) => `<div class="tablet-mystery"><span>${v ? '✓' : '?'}</span><div><b>${n}</b><small>${v ? esc(v) : 'Henüz bilinmiyor'}</small></div></div>`).join('')}</aside></div>
    <footer class="tablet-foot">${e.started ? 'Bilgiler soruşturma ilerledikçe açılır.' : 'Soruşturma haritasında Beyoğlu’nu seçerek davayı başlat.'}</footer><div class="tablet-home21"></div></section>`;
  document.body.append(el);
  el.querySelector('header button').focus();
  const ta = el.querySelector('#b1-notes');
  if (ta) ta.addEventListener('input', () => { E().notes = ta.value.slice(0, 4000); persist(); });
}
function mark(id) { const e = E(); e.marks = e.marks.includes(id) ? e.marks.filter((x) => x !== id) : e.marks.concat(id); persist(); openB1Tablet('ifadeler'); }

// ---------------------------------------------------------------------------
// 15) MEVCUT EKRANLARA BAĞLANTI
// ---------------------------------------------------------------------------
const prevTablet = window.openTablet, prevData = window.caseData, prevProg = window.caseProgress;
window.openTablet = function (tab) { if (active()) { ensure(); openB1Tablet(TABS.some((t) => t[0] === tab) ? tab : 'ozet'); } else prevTablet(tab); };
window.caseData = function () {
  if (!active() || !s?.b1) return prevData();
  const e = E();
  return { started: e.started, evidence: e.ev.map((k) => ({ name: EV[k].name, description: evStatus(k) })), interviews: Object.keys(e.talk).map((k) => ({ name: PEOPLE[k].name })),
    suspects: e.met.filter((k) => PEOPLE[k].role === 'supheli').map((k) => ({ name: PEOPLE[k].name, description: PEOPLE[k].job, art: art(PEOPLE[k].img) })),
    tasks: allTasks().map((t) => ({ title: t.name, done: t.done })), victim: e.victim ? 'Sami Aydın, 57' : null, weapon: e.adli?.read ? 'Ayrı bir silah yok (taş eşik)' : null, culprit: e.solved ? 'Murat Keskin' : null };
};
window.caseProgress = function () { return active() && s?.b1 ? progress() : prevProg(); };
const prevArt = GA.speakerArt;
// Görüşme ve son sorguda kişi zaten büyük portreyle ekranda: konuşma kutusunda ikinci kez gösterilmez.
GA.speakerArt = (who) => {
  if (PEOPLE[who] && ((page === 'suspects' && talkWith === who) || (page === 'b1final' && who === 'mkeskin'))) return '';
  return (PEOPLE[who] && art(PEOPLE[who].img)) || (prevArt ? prevArt(who) : '');
};
// Ana menüdeki “Deliller”: akademi verisi değil, etkin dosyanın verisi (tablet, çanta, laboratuvar ile aynı kaynak)
function evidenceView() {
  const e = E(), F = Object.keys(FINDINGS).filter((k) => cond(FINDINGS[k].need));
  if (!e.started) return `<section class="e1-room b1-room"><div class="tag">DELİL ENVANTERİ · BEYOĞLU</div><h2>Henüz delil yok</h2><p>Beyoğlu dosyasını başlatınca topladığın deliller burada görünür.</p><div class="e1-actions"><button class="e1-primary" onclick="b1.openMapCase()">Soruşturma haritası</button>${btn('Merkez', 'center')}</div></section>`;
  return `<section class="e1-room b1-room b1-evroom"><div class="tag">DELİL ENVANTERİ · DOSYA 001 · BEYOĞLU</div><h2>Deliller · ${EV_ORDER.filter(has).length}/${EV_ORDER.length}</h2>${perfBar()}
    <p>Delil çantası, tablet, laboratuvar ve pano aynı kaydı kullanır. Bir delile dokunarak ayrıntısını aç.</p>
    ${e.ev.length ? `<div class="b1-evgrid">${e.ev.map((k) => `<button class="b1-evcard" onclick="b1.evModal('${k}')">${evThumb(k)}<b>${esc(EV[k].name)}</b><small>${esc(AREAS[EV[k].area].short)} · ${esc(evStatus(k))}</small></button>`).join('')}</div>` : '<p class="ga-note">Henüz delil toplamadın. Olay yerinde kurbanı incele.</p>'}
    ${F.length ? `<h3>Bulgular (analiz ve çıkarımlar)</h3><div class="b1-evgrid">${F.map((k) => `<div class="b1-evcard finding"><b>${esc(FINDINGS[k].name)}</b><small>${esc(FINDINGS[k].sub)}</small></div>`).join('')}</div>` : ''}
    </section>`;
}
function evModal(k) {
  const d = EV[k];
  modal(`<div class="tag">DELİL · ${esc(AREAS[d.area].name)}</div><h2>${esc(d.name)}</h2><div class="b1-evmodal">${evThumb(k, true)}<div><p>${esc(d.desc)}</p>${E().details.includes(k) ? `<p class="e1-detail">${esc(d.detail)}</p>` : ''}<p><small>Durum: ${esc(evStatus(k))}</small></p></div></div>
    <div class="e1-actions">${d.unit === 'puzzle:p1' ? '<button onclick="b1.puzzle(\'p1\')">Parçaları birleştir</button>' : ''}${k === 'defter' ? '<button onclick="b1.puzzle(\'p3\')">Hesabı yap</button>' : ''}${d.unit === 'lab' ? '<button onclick="b1.closeModal();go(\'lab\')">Laboratuvar</button>' : ''}${k === 'anahtar' && !flag('kira') ? '<button onclick="b1.closeModal();go(\'archive\')">Rauf’a götür</button>' : ''}<button onclick="b1.closeModal()">Kapat</button></div>`, null, 'wide');
}

const PAGES = { b1scene: sceneView, b1board: boardView, b1final: finalView, lab: labView, digital: digitalView, suspects: peopleView, interview: peopleView, archive: archiveView, evidence: evidenceView };
// Arka planlar: v26 görüşme görselinin sağ üstünde eski bir görev listesi yazısı gömülü → B01’de kırpılmış sürümü kullanılır.
const BGIMG = () => ({ b1adli: (E()?.adli ? art('adlitip_defne') : '') || art('oda_adlitip') || A.center, b1board: A.theory, theory: A.theory, b1final: art('arka_gorusme') || A.interview, suspects: 'oyuncu/olusturma_arka.webp', interview: art('arka_gorusme') || A.interview, evidence: A.lab });
const ALWAYS = ['evidence', 'suspects', 'interview'];
const GUIDE_V26 = ['inventory', 'office', 'profile', 'shop'];
const CHIP = ['lab', 'digital', 'archive', 'b1board', 'evidence'];
const baseGo = window.go, baseRender = window.render;
// Dosya tableti düğmesi v26’da “Yalıdaki Ölüm” yazısını sabit taşıyor: etiketi etkin dosyaya göre düzelt.
const baseLauncher = window.tabletLauncher;
if (typeof baseLauncher === 'function') window.tabletLauncher = function () {
  baseLauncher.apply(this, arguments);
  const sm = document.querySelector('#tabletLauncher small');
  if (sm && s && active()) sm.textContent = `Kimsenin Görmediği Adam · %${progress()}`;
};
window.go = function (p) {
  if (s && p.startsWith('b1')) s.activeCase = 'b1';
  // Eski v26 ekranları (analiz masası, gerçeklik panosu) etkin dosyada bölümün kendi ekranlarına yönlenir
  if (s && active() && s.b1?.started && ({ analysis: 1, theory: 1 })[p]) p = p === 'analysis' ? 'lab' : 'b1board';
  closeModal();
  if (p !== 'suspects' && p !== 'interview') talkWith = null;
  baseGo(p);
};
window.render = function () {
  if (s) { ensure(); if (GA.data.VOICES.oyuncu) GA.data.VOICES.oyuncu.name = s.name || 'Sen'; }
  baseRender();
  if (!s) return;
  const m = document.getElementById('main');
  document.body.classList.toggle('e1-in-scene', page === 'e1scene' || page === 'b1scene');
  document.body.classList.toggle('b1-play', isPlay());
  idleReset();
  if (!isPlay()) closeDrawer();
  const view = PAGES[page];
  const e = E();
  if (view && (page.startsWith('b1') || (active() && (e.started || ALWAYS.includes(page))))) {
    if (page.startsWith('b1') && !e.started) { page = 'center'; return window.render(); }
    scanNews();
    [...m.classList].filter((c) => c.startsWith('e1-') || c.startsWith('b1-')).forEach((c) => m.classList.remove(c));
    m.classList.add('e1-main', 'b1-main', 'b1-p-' + page);
    if (page === 'suspects' && talkWith) m.classList.add('b1-p-int');
    if (page === 'b1scene') m.classList.add('e1-p-e1scene');
    const sceneBg = page === 'b1scene' ? art(AREAS[e.area].img) : '';
    m.style.backgroundImage = sceneBg ? `linear-gradient(#06121ae8,#06121af2),url('${sceneBg}')` : `url('${BGIMG()[page] || A[page] || A.center}')`;
    m.innerHTML = page === 'b1scene' ? view() : isPlay() ? topStrip() + view() + bottomBar() : view() + (CHIP.includes(page) || (page === 'suspects' && !talkWith) ? guideChip() : '');
    fitMain();
    if (page === 'b1scene') { bindScene(); window.scrollTo(0, 0); }
    roomCast(m);
    if (page === 'b1board') bindBoard();
  } else [...m.classList].filter((c) => c.startsWith('b1-')).forEach((c) => m.classList.remove(c));
  if (page === 'center') decorateCenter();
  // Çekirdek oyunun diğer ekranlarında da (ekipman, ofis) sıradaki adım görünür kalır
  else if (active() && !e.ending && GUIDE_V26.includes(page)) m.insertAdjacentHTML('beforeend', guideChip(false, true));
  if (page === 'office' && s.officePhoto) decorateOffice();
  fitSoon();
};
// V5 görsel revizyon: ekip odalarında ilgili ekip üyesi sahnede durur (oyunun kendi tam boy görseli; yüz değişmez)
const ROOM_CAST = { lab: 'defne', digital: 'atlas', archive: 'rauf', b1adli: 'defne' };
function roomCast(m) {
  const k = ROOM_CAST[page]; if (!k) return;
  if (page === 'b1adli' && m.querySelector('.b1-adli .at-plate')) return; // GR3: Defne sahnede masasında oturuyor
  let src = ''; try { src = GA.speakerInfo(k).art; } catch (_) { /* */ }
  if (!src) return;
  m.insertAdjacentHTML('beforeend', `<img class="b1-cast b1-cast-${k} b1-cast-${page}" src="${src}" alt="" aria-hidden="true">`);
}
function fitMain() {
  const m = document.getElementById('main'), b = document.getElementById('bar');
  m.style.minHeight = (page === 'b1scene' ? innerHeight : Math.max(0, innerHeight - (b?.offsetHeight || 0))) + 'px';
  m.style.height = page === 'b1scene' ? m.style.minHeight : '';
}
window.addEventListener('resize', () => { if (page === 'b1scene') fitMain(); fitSoon(); });
// 2026-12-31: ekran tam sığsın, sayfa hiç kaymasın.
// Masaüstü/tablet: içerik pencereden uzunsa orantılı küçülür (en fazla %68'e).
// Telefon: yazı okunur kalsın diye en fazla %90'a küçülür; yine sığmazsa içerik sayfalara bölünür
// (‹ 1/2 › düğmeleri). Bölme yeri bir kutunun ya da satırın ortasına denk gelmez. Sürükleme ve kaydırma yok.
const FIT_MIN = 0.68, FIT_MIN_TEL = 0.9;
let fitKey = '', fitIdx = 0, fitN = 1;
const telefon = () => innerWidth <= 700 || innerHeight <= 500;
function fitReset(kids) {
  kids.forEach((el) => { el.style.zoom = ''; el.style.top = ''; el.style.clipPath = ''; el.style.visibility = ''; if (el.dataset.fitpos) { el.style.position = ''; delete el.dataset.fitpos; } });
  document.documentElement.classList.remove('fit-paged'); fitBr = null;
}
function fitPager(show, barH) {
  let pg = document.getElementById('fit-pager');
  if (!show) { pg?.remove(); return 0; }
  if (!pg) { pg = document.createElement('nav'); pg.id = 'fit-pager'; pg.setAttribute('aria-label', 'Sayfa'); document.body.append(pg); }
  const yan = innerHeight <= 500; pg.classList.toggle('yan', yan);
  pg.style.bottom = yan ? '' : (barH + 6) + 'px';
  pg.innerHTML = `<button type="button" aria-label="Önceki sayfa" ${fitIdx ? '' : 'disabled'} onclick="b1.fitGo(-1)">‹</button><span>${fitIdx + 1}/${fitN}</span><button type="button" aria-label="Sonraki sayfa" ${fitIdx < fitN - 1 ? '' : 'disabled'} onclick="b1.fitGo(1)">›</button>`;
  return yan ? 0 : pg.offsetHeight + 10;
}
function fitPage() {
  const hb = document.getElementById('bar'); document.documentElement.style.setProperty('--hdrh', (hb && getComputedStyle(hb).display !== 'none' ? hb.offsetHeight : 0) + 'px');
  const m = document.getElementById('main'); if (!m || !s) return;
  const kids = [...m.children].filter((el) => { const cs = getComputedStyle(el); return cs.display !== 'none' && ((cs.position !== 'fixed' && cs.position !== 'absolute') || el.dataset.fitpos); });
  fitReset(kids);
  const key = page + '|' + (typeof talkWith !== 'undefined' ? talkWith : '');
  if (key !== fitKey) { fitKey = key; fitIdx = 0; }
  if (page === 'b1scene' || !kids.length || document.getElementById('b1-ix')) { fitPager(false); return; }
  const bar = document.getElementById('b1-bar'), barH = bar && getComputedStyle(bar).position === 'fixed' && getComputedStyle(bar).display !== 'none' ? bar.getBoundingClientRect().height : 0;
  const se = document.scrollingElement; se.scrollTop = 0;
  const tops = () => Math.min(...kids.map((el) => el.getBoundingClientRect().top));
  const bots = () => Math.max(...kids.map((el) => el.getBoundingClientRect().bottom));
  const top = tops(), pad = parseFloat(getComputedStyle(m).paddingBottom) || 0;
  const avail = innerHeight - barH - pad - top, need = Math.max(bots(), se.scrollHeight - pad - barH) - top;
  if (need <= avail + 1) { fitPager(false); return; }
  const tel = telefon(), f = Math.floor((avail / need) * 1000) / 1000;
  if (f >= (tel ? FIT_MIN_TEL : FIT_MIN)) { kids.forEach((el) => { el.style.zoom = f; }); fitPager(false); return; }
  if (!tel) { kids.forEach((el) => { el.style.zoom = FIT_MIN; }); fitPager(false); return; }
  // Telefon: sayfalara böl. Yatay telefonda düğmeler sağ kenarda dikey durur; içerik ona yer açar.
  if (innerHeight <= 500) { document.documentElement.classList.add('fit-paged'); }
  const z = innerHeight <= 500 ? 0.76 : 1;
  if (z < 1) kids.forEach((el) => { el.style.zoom = z; });
  const total = (bots() - top);
  const pgH = fitPager(true, barH), win = Math.max(120, avail - pgH);
  // Bölünmez parçalar: yazı satırı taşıyan yaprak kutular, düğmeler, resimler, giriş alanları.
  // Yazısız boş kutular (yuva, çerçeve, arka plan) ortadan kesilebilir; böylece sayfa boş kalmaz.
  const ATOM = /^(IMG|BUTTON|INPUT|SELECT|TEXTAREA|CANVAS|SVG|VIDEO|LABEL|SUMMARY)$/i;
  const leaves = [];
  kids.forEach((k) => k.querySelectorAll('*').forEach((el) => {
    const cs = getComputedStyle(el); if (cs.display === 'none' || cs.position === 'fixed' || cs.visibility === 'hidden') return;
    if (el.closest('button,svg') && el.closest('button,svg') !== el) return; // düğmenin içi düğmeyle birlikte gider
    const atom = ATOM.test(el.tagName);
    if (!atom) {
      if (cs.display.startsWith('inline')) return;
      if ([...el.children].some((c) => !getComputedStyle(c).display.startsWith('inline') && getComputedStyle(c).display !== 'none')) return;
      if (!el.textContent.trim()) return; // yazısız kutu: kesilebilir
    }
    // büyük resim/harita yarım ekrandan uzunsa bölünebilir (yoksa önceki sayfa boş kalır); yazı satırı bölünmez
    const r = el.getBoundingClientRect(); if (r.height < 1 || r.height > win * (/^(IMG|CANVAS|SVG|VIDEO)$/i.test(el.tagName) ? 0.5 : 0.9)) return; leaves.push([r.top - top, r.bottom - top]);
  }));
  const safe = (y) => !leaves.some(([a, b]) => a < y - 1 && b > y + 1);
  const cands = [...new Set(leaves.flat().map((y) => Math.round(y)))].sort((a, b) => a - b);
  const br = [0];
  while (br[br.length - 1] + win < total - 1 && br.length < 30) {
    const s0 = br[br.length - 1], lim = s0 + win;
    const ok = cands.filter((y) => y > s0 + 40 && y <= lim && safe(y)); if (safe(Math.floor(lim))) ok.push(Math.floor(lim));
    // kesimden önceki boşluğu da al: bir sonraki sayfa kutunun üst kenarından başlar
    br.push(ok.length ? ok[ok.length - 1] : lim);
  }
  br.push(Math.ceil(total));
  fitN = br.length - 1; fitIdx = Math.min(fitIdx, fitN - 1);
  fitBr = br; fitTop = top;
  const a = br[fitIdx], b = br[fitIdx + 1];
  kids.forEach((el) => {
    const r = el.getBoundingClientRect(), ko = r.top - top, kh = r.height;
    if (getComputedStyle(el).position === 'static') { el.style.position = 'relative'; el.dataset.fitpos = '1'; }
    // zoom'lu öğede konum ve kırpma değerleri öğenin kendi (küçültülmemiş) biriminde verilir
    el.style.top = -a / z + 'px';
    const ct = Math.max(0, a - ko), cb = Math.max(0, ko + kh - b);
    if (ct >= kh || cb >= kh) el.style.visibility = 'hidden';
    else el.style.clipPath = `inset(${ct / z}px -40px ${cb / z}px -40px)`;
  });
  document.documentElement.classList.add('fit-paged');
  fitPager(true, barH);
}
function fitGo(d) { fitIdx = Math.max(0, Math.min(fitN - 1, fitIdx + d)); fitPage(); }
// Öğe başka bir sayfadaysa o sayfayı açar (klavye odağı, ipucu, test). true: sayfa değişti.
let fitBr = null, fitTop = 0;
function fitShow(el) {
  if (!fitBr || !el || !document.documentElement.classList.contains('fit-paged')) return false;
  const y = el.getBoundingClientRect().top + el.getBoundingClientRect().height / 2 - fitTop + fitBr[fitIdx];
  let i = fitBr.findIndex((b, k) => k > 0 && y < b) - 1;
  if (i < 0) i = fitN - 1;
  if (i === fitIdx) return false;
  fitIdx = i; fitPage(); return true;
}
document.addEventListener('focusin', (e) => { const m = document.getElementById('main'); if (m?.contains(e.target)) fitShow(e.target); });
let fitRaf = 0;
function fitSoon() { cancelAnimationFrame(fitRaf); fitRaf = requestAnimationFrame(fitPage); }
// görsel geç yüklenince yükseklik değişir: yeniden ölç
document.addEventListener('load', (e) => { if (e.target.tagName === 'IMG' && document.getElementById('main')?.contains(e.target)) fitSoon(); }, true);
new MutationObserver(fitSoon).observe(document.getElementById('main') || document.body, { childList: true, subtree: true, characterData: true });
let introAuto = false;
function decorateCenter() {
  const foot = document.querySelector('.center-footer p');
  if (!foot) return;
  const e = E();
  if (!active()) {
    foot.insertAdjacentHTML('afterend', `<button onclick="s.activeCase='b1';render()">Bölüm 01 dosyasına geç</button>`);
    return;
  }
  const st = document.querySelector('.center-stage');
  if (st && (labReady() || jobReady())) st.querySelectorAll('.room-hotspot').forEach((h, i) => { if (i === 0) h.insertAdjacentHTML('beforeend', '<i class="e1-dot" title="Sonuç hazır"></i>'); });
  const sw = s.e1?.started ? '<button onclick="s.activeCase=\'e1\';render()">Yalıdaki Ölüm dosyasına geç</button>' : '';
  const add = (h) => foot.insertAdjacentHTML('afterend', h + sw);
  if (!e.intro) {
    // Kimlik ekranı açıkken bekler; kapanınca merkez yeniden çizilir ve karşılama başlar
    if (!introAuto && !GA.dlg.active() && !document.getElementById('ac-id')) { introAuto = true; setTimeout(() => { if (page === 'center' && !document.getElementById('ac-id')) welcome(); else introAuto = false; }, 500); }
    foot.innerHTML = '<b>Yeni dosya</b> · Demir seni bekliyor.';
    add('<button class="e1-primary" onclick="b1.playIntro()">Demir ile görüş</button>');
    return;
  }
  if (e.ending) { foot.innerHTML = `<b>${esc(EP.title)}</b> · Dosya kapandı. Sıradaki dosya yapım aşamasında.`; add('<button class="e1-primary" onclick="go(\'b1final\')">Bölüm sonu</button>'); return; }
  if (e.confronted) { foot.innerHTML = `<b>${esc(EP.title)}</b> · Murat Keskin gözaltında. Rauf, depodan gelen belgelere bakıyor.`; add('<button class="e1-primary" onclick="b1.raufFinal()">Ekibin yanına git</button>'); return; }
  if (e.solved) { foot.innerHTML = `<b>${esc(EP.title)}</b> · Teori kabul edildi. Son sorgu bekliyor.`; add('<button class="e1-primary" onclick="go(\'b1final\')">Son sorguya geç</button>'); return; }
  const x = nextSteps(1)[0];
  // Merkez alt şeridi zaten ilerlemeyi, sıradaki adımı ve İpucu’nu gösterir: ayrıca rehber kutusu çizilmez (alt şeridi örtüyordu)
  foot.innerHTML = `<b>${esc(EP.title)}</b> · Dava ilerlemesi <b>%${progress()}</b><progress class="b1-cprog" max="100" value="${progress()}"></progress><br><small>Sıradaki: ${esc(x?.t || '')}</small>`;
  add(x ? `<button class="e1-primary" onclick="b1.run(${esc(JSON.stringify(x.act))})">${esc(x.btn)}</button>${e.started ? '<button onclick="go(\'b1scene\')">Olay yeri</button>' : ''}<button onclick="b1.hint()">İpucu</button>` : '');
}
function decorateOffice() {
  const w = document.getElementById('officeWorld20'), src = art('ofis_istanbul_fotografi');
  if (w && src) w.insertAdjacentHTML('beforeend', `<img class="b1-office-photo" src="${src}" alt="Çerçeveli İstanbul fotoğrafı (Bölüm 01 ödülü)">`);
  else document.querySelector('.office-top20')?.insertAdjacentHTML('beforeend', `<p><small>Bölüm 01 ödülü: çerçeveli İstanbul fotoğrafı kazanıldı. Duvar görseli bekleniyor (${ART}${esc(ASSET.ofis_istanbul_fotografi?.dosya || 'ofis_istanbul_fotografi.webp')}).</small></p>`);
}

window.b1 = { fitGo, fitShow, panStep, panToX, panBottom, toggleMusic, sayKey: (k, o) => say(DLG[k], o), canta, dosya, places, closeDrawer, mainGoal, setHelp: (v) => { GA.setHelp(v); dosya(); refreshAny(); }, han, reveal, run, goObj, evModal, plan, nextSteps, startCase, toArea, toggleTasks: () => { taskOpen = !taskOpen; refreshHud(); }, zoomBy, zoomReset, hint, scan, evInfo, closeCloseup, magnify, photo, bigger, collect, verifyVictim,
  labStart, labRead, speed, focusTask, _focusT: () => focusT, jobStart, jobRead, replay, raufKey, talkTo, ask, setAppr, reask, followUp, read, showEv, mark, puzzle, puzzleHint, closeModal, boardSubmit, boardCheck, confront, answer, verdict, raufFinal, pick: (id) => { if (matchMedia('(max-width:1000px)').matches) taskOpen = false; pickObj(id); refreshHud(); panTo(id); }, objList: (v) => { objListOpen = v; }, playIntro, openMapCase,
  _state: () => s?.b1, _plan: () => plan(), _progress: () => progress(), _data: D, _assets: () => ASSET, _grade: grade, stuckReset: () => stuckReset(true), _teamGap: (ms) => { TEAM_GAP = ms; teamLast = 0; }, get _stuck() { return stuck; } };
// Çekirdek API: bolum01-mekanik.js ve bolum01-zihin.js bu yüzeyi kullanır (motorun iç durumuna başka yoldan erişmezler).
window.b1._k = { meetFirst: (i) => { if (!unmet(i)) return ''; teamSeen([[i]]); persist(); return MEET[i]; }, UI, camTo, PAGES, isPlay: () => isPlay(), victimDone: () => victimDone(), flushSay, busy, E, has, flag, setFlag, persist, gain, lose, say, toast, xp, logEvent, art, esc, $, collectSilent, refreshAny, refreshHud, toArea, meet, AREAS, EV, DLG, D, PEOPLE, cond, stageToast, closeModal, complete, modal, solved, render: () => render() };
window.B1_ZIHIN.attach?.(window.b1);

if (s) { ensure(); lastStage = s.b1.started ? currentStage().name : null; render(); }
})();
