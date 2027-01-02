// ============================================================================
// GERÇEĞİN ANATOMİSİ · BÖLÜM 01 — SAHNE İÇİ İNCELEME VE ARAÇLAR
// Bir nesneye dokununca inceleme doğrudan sahnenin üstünde açılır; oyuncu
// nesneyi çeker, çevirir, büyüteç ya da UV ile tarar, bulduğunu çantaya atar.
// Bitince kendiliğinden sahneye döner. Durum s.b1.x / s.b1.obs içinde kalır.
// window.b1._k (beyoglu) ve window.B1_ZIHIN (zihin) kullanır.
// ============================================================================
(function () {
'use strict';
if (!window.b1 || !window.b1._k) return;
const K = window.b1._k, Z = window.B1_ZIHIN, D = K.D, X = D.X, OBS = D.OBS;
const mek = window.b1.mek = {};
const E = () => K.E();

// ---------------------------------------------------------------------------
// Görsel düzen: her inceleme ya bir delil görseli (img) ya da sahneden bir
// kesit (scene + focus, sahnenin yüzdesi) üzerinde açılır. z: adım bölgeleri
// (görselin yüzdesi), sp: adıma bağlı katmanlar, back: arka yüz (çevirme).
// ---------------------------------------------------------------------------
const AR_CROP = 4 / 3;
const VIS = {
  // Nihai açılış: geniş (16:9) inceleme. Arka plan olay yeri görselinin kurban çevresi (aynı ışık ve zemin), kurban sahnedeki
  // tam boy katmanın aynısı (kıyafet, duruş aynı; ayaklar dahil). Cüzdan ve kumaş sahnedeki konumlarından bu kadraja taşındı.
  kurban: { scene: 'sahne_sokak', focus: [27, 57, 34, 34], car: 16 / 9, wide: true, z: { bak: [17, 29, 65, 47], dugme: [28, 30, 30, 38] },
    sp: { _kurban: { img: 'nesne_kurban', at: [17.6, 29.4, 64.7, 47.1] }, cuzdan: { img: 'nesne_o_cuzdan', at: [47.6, 56.8, 7.35, 7.3] }, dugme: { img: 'delil_kumas', at: [37.6, 41.2, 5, 8.9], rot: 20, faint: true } } },
  // GR3: cüzdan yerde, ıslak kaldırımın üstünde (siyah kart yok). Fiş ve kimlik ayrı katman: incelenen parça cüzdandan çıkıp yanına konur.
  'ev:cuzdan': { img: 'cuzdan_bos', yerde: 'sahne_sokak', z: { fis: [8, 30, 36, 46], kimlik: [54, 26, 38, 52] },
    // A3: fiş okunur belge; oyuncu not alacağı satırı kendisi seçer (otomatik açıklama yok). need: gözlemi veren satır
    doc: { fis: { title: 'Buruşmuş fiş', lines: ['KESKİN BAKKAL', 'Beyoğlu · İstanbul', 'Tarih 18.03.2026 · Saat 07:24', 'Kedi maması · 1 adet · 45,00', 'TOPLAM 45,00 TL', 'Kasiyer: MURAT', 'Teşekkür ederiz'], need: [2] } },
    sp: { foto: { img: 'delil_foto', at: [60, 9, 26, 26], rot: 6, behind: true },
      fis: { img: 'cuzdan_fis', at: [0, 0, 100, 100], piece: true, pull: [-15, 16, -9] },
      kimlik: { img: 'cuzdan_kimlik', at: [0, 0, 100, 100], piece: true, pull: [15, 14, 8] } } },
  'ev:foto': { img: 'delil_foto', yerde: 'sahne_sokak', z: { yazi: [4, 4, 92, 92] }, back: 'foto' },
  o_sise: { img: 'delil_sise', yerde: 'sahne_sokak', lie: true, z: { etiket: [41, 34, 17, 19], al: [4, 33, 94, 34] }, ink: [{ at: [52, 47.5, 9, 4.5], rot: -9, t: 'KESKİN BKL.', cls: 'h-murat tiny' }] },
  merdiven: { scene: 'sahne_sokak', focus: [50, 52, 22, 29.33], z: { tara: [0, 35, 100, 65] } },
  oluk: { scene: 'sahne_avlu', focus: [64, 62, 22, 29.33], z: {}, cover: { izgara: [32, 35, 48, 14] } },
  esik: { scene: 'sahne_avlu', focus: [42, 56, 20, 26.67], z: { uv: [0, 42, 42, 24] }, uvTrace: { uv: { img: 'nesne_esik', at: [2, 48, 34, 12] } } },
  izler: { scene: 'sahne_avlu', focus: [43, 62, 24, 32], z: { bak: [20, 25, 60, 40] }, sp: { _base: { img: 'nesne_izler', at: [12, 18, 76, 36], faint: true } } },
  birikinti: { scene: 'sahne_avlu', focus: [20, 72, 22, 29.33], z: { ara: [20, 20, 65, 65] } },
  'ev:anahtar': { img: 'delil_anahtar', z: { etiket: [55, 50, 38, 34] } },
  yatak: { scene: 'sahne_depo', focus: [0, 44, 36, 48], z: {}, sp: { defter: { img: 'nesne_o_defter', at: [44, 80, 26, 15], rot: -6, clip: true } } },
  'ev:defter': { img: 'delil_defter', back: 'defter' },
  kutu: { img: 'nesne_kutu', ar: 564 / 288, z: { kimlik: [36, 38, 26, 30] }, sp: { kimlik: { img: 'nesne_o_kimlik', at: [37, 40, 20, 26], rot: 14, under: true } } },
  takvim: { img: 'delil_takvim', z: { bak: [10, 45, 80, 45] } },
  radyo: { scene: 'sahne_depo', focus: [40, 40, 22, 29.33], z: { tara: [20, 22, 60, 30] }, dust: [26, 30, 48, 18] },
  // V4.4b: gerçek kapalı/açık sandık görseli (A2). Açık görselde zarf ve evrak zaten çizili: üstlerine sprite çizilmez,
  // yalnız görünmez dokunma alanları konur; alınan delilin yeri boşalır ve bir daha dokunulmaz.
  sandik: { img: 'ix_sandik_kapali', imgOpen: 'ix_sandik_acik', imgTaken: 'ix_sandik_bos', ar: 4 / 3, z: { mektup: [21, 39, 29, 23], arsiv: [47, 40, 26, 27] }, sp: { mektup: { hit: true, fly: 'nesne_o_mektup', at: [21, 39, 29, 23], after: 'kod', name: 'Pullu zarf' }, arsiv: { hit: true, fly: 'nesne_o_arsiv', at: [47, 40, 26, 27], after: 'kod', name: 'İple bağlı evrak' } } },
  // Kapı aralığından sızan ışık: depo görüntüsünün kendisi dar bir yarıktan görünür, kilit açılınca yarık genişler
  kilit: { scene: 'sahne_depo', focus: [28, 8, 44, 58.67], slit: true, title: 'Hamam Han · B-7' },
};
// Arka yüzler: gerçek kâğıt dokusu üzerinde karakterlerin el yazısı (fontlar: fontlar/OFL.txt).
const BACK = {
  foto: `<div class="ix-paper photo"><p class="h-sami big">Elif’im doğdu · 1998</p><p class="h-sami">Eminönü, 2005</p><p class="h-nermin num">${D.HAND.target.split('  ').map((x) => x.replace(/ /g, '')).join(' ')}</p></div>`,
  defter: '<div class="ix-paper cover"><p class="h-sami">Emre’ye bıraktıklarım:</p><p class="h-sami">— radyo</p><p class="h-sami">— daktilo</p><p class="h-sami">— kışlık palto</p></div>',
};
// Kısa, karar vermeyen ekip yorumları (diyalog penceresi açmaz, kontrolü almaz).
const BARK = {
  kurban: [1, 'Ağzında alkol kokusu yok; koku paltoda. Başın arkasında köşeli bir darbe var. Basamağa bakmadan bir şey söylemeyelim.'],
  merdiven: [1, 'Bu taramada belirgin bir iz çıkmadı. Başın yattığı basamak, düşülen yer gibi durmuyor.'],
  esik: [1, 'UV organik bir şey olabilir der; ne olduğunu laboratuvar söyler.'],
  izler: [1, 'İki paralel çizgi. Kendin bak; yönleri nereye gidiyor?'],
  takvim: [3, '18 Mart… Bugün.'],
  oluk: [2, 'Islak kâğıt. Kurumadan birleştirmeye çalışma, yırtılır.'],
};

// ---------------------------------------------------------------------------
// Durum yardımcıları
// ---------------------------------------------------------------------------
const known = (k) => (E().obs || []).includes(k);
function learn(k) {
  const e = E();
  if (!e.obs) e.obs = [];
  if (e.obs.includes(k)) return false;
  e.obs.push(k); K.xp(3, 'Gözlem', 1); K.logEvent(`Gözlem: ${OBS[k].name}.`);
  return true;
}
// Uzmanlık ek araştırması: isteğe bağlı gözlem (zorunlu sayaca, çelişkiye ve çözüme bağlı değil)
mek.extra = function (fx) {
  const x = D.SPX[fx]; if (!x || !GA.sum(fx)) return false;
  if (!learn(x.obs)) return false;
  K.xp(4, x.skill, 1); K.persist(); GA.audio?.sfx?.('tik');
  if (!cur) K.toast(`Yeni gözlem: ${OBS[x.obs].name}`);
  K.refreshAny?.();
  return true;
};
function areaObj(id) { for (const a of Object.values(K.AREAS)) { const o = a.objects.find((x) => x.id === id); if (o) return o; } return null; }
function titleOf(id) {
  if (VIS[id]?.title) return VIS[id].title;
  if (id.startsWith('ev:')) return K.EV[id.slice(3)].name;
  const o = areaObj(id); return o ? (o.name || (o.ev ? K.EV[o.ev].name : id)) : id;
}
function finish(id) {
  // Nesne bitti: eski bayraklar (hikâye kilitleri) ve kısa yorum
  const o = areaObj(id);
  if (o?.sets && !K.flag(o.sets)) K.setFlag(o.sets);
  if (BARK[id]) mek.bark(...BARK[id]);
  if (id === 'kilit') { cur?.root.classList.add('opened'); K.logEvent('Depo B-7 anahtarla açıldı.'); setTimeout(() => K.say(K.DLG[K.AREAS.depo.dlg] || []), 900); }
  K.persist();
}

// ---------------------------------------------------------------------------
// Konuşma satırı (bark): ekranın altında 4 sn, dokunmayı engellemez.
// ---------------------------------------------------------------------------
// Mesaj şeridi (pencere çakışması düzeltmesi): ekip satırları ve bildirimler tek şeritte, sırayla, birer birer.
// Dokunuşu yutmaz (alttaki nesneye geçer), kısa sürede kendiliğinden kaybolur; aynı anda iki balon üst üste binmez. Uyarı ve aşama bildirimleri öne geçer.
let barkT = 0, lane = [], laneOn = false;
const laneMs = (x) => x.toast ? 2400 : 2400 + Math.min(3000, x.text.length * 35);
function laneNext() {
  let el = document.getElementById('b1-bark');
  if (!el) {
    el = document.createElement('div'); el.id = 'b1-bark'; el.setAttribute('role', 'status'); el.setAttribute('aria-live', 'polite'); document.body.append(el);
  }
  // Ekip satırı bağlamına bağlıdır: yazıldığı sayfadan çıkılmışsa (ör. sahneden sorguya) gösterilmez
  let x = lane.shift(); while (x && stale(x)) x = lane.shift();
  if (!x) { laneOn = false; return; }
  const host = document.querySelector('#b1-ix .ix-side, #b1-ixv .ix-side') || document.body; if (el.parentNode !== host) host.append(el);
  laneOn = true; cur_ = x;
  el.className = x.think ? 'th' : x.toast ? 'lt ' + (x.kind || '') : '';
  el.innerHTML = x.toast ? K.esc(x.text) : `<b>${K.esc(x.name || '')}</b> ${K.esc(x.text)}`; el.dataset.k = x.text;
  void el.offsetWidth; el.classList.add('on');
  clearTimeout(barkT); barkT = setTimeout(laneOff, laneMs(x));
}
// Ekip satırı hangi ekranda söylendiyse orada geçerlidir; açık inceleme de ayrı bir ekran sayılır (sahnede “önce kurbana bak” denmişse, kurban açılınca satır düşer)
// İnceleme içinde söylenen tepki ise pencere kapanınca da sahnede geçerli kalır.
const ixOpen = () => typeof cur !== 'undefined' && !!cur;
const curPage = () => (typeof page !== 'undefined' ? page : '');
const stale = (x) => !x.toast && !x.urgent && x.pg && (x.pg !== curPage() || (!x.ix && ixOpen()));
let cur_ = null;
// Sayfa değişince ekrandaki bağlamı geçmiş ekip satırı hemen kalkar
setInterval(() => { if (laneOn && cur_ && stale(cur_)) laneOff(); }, 400);
function laneOff() { const el = document.getElementById('b1-bark'); if (el) el.classList.remove('on'); laneOn = false; clearTimeout(barkT); barkT = setTimeout(laneNext, 220); }
function lanePush(x) {
  if (lane.some((y) => y.text === x.text) || document.getElementById('b1-bark')?.dataset.k === x.text && laneOn) return;
  if (x.urgent) lane.unshift(x); else lane.push(x);
  while (lane.length > 3) lane.splice(lane.findIndex((y) => !y.urgent), 1);
  if (!laneOn) laneNext();
}
// now: oyuncunun doğrudan isteğine cevap (ipucu): sırayı beklemez, ekrandakinin yerine hemen çıkar
mek.bark = function (who, text, now) {
  // Yeni kayıtta tanışılmamış ekip üyesinin ilk kısa yorumundan önce kendini tanıtması (bolum01-beyoglu.js MEET)
  const mi = K.meetFirst?.(who); if (mi) mek.bark(who, mi, now);
  const sp = GA.speakerInfo ? GA.speakerInfo(who) : { name: '' };
  if (now) { lane = lane.filter((y) => y.text !== text); lane.unshift({ name: sp.name, text, urgent: true }); clearTimeout(barkT); document.getElementById('b1-bark')?.classList.remove('on'); laneNext(); return; }
  lanePush({ name: sp.name, text, pg: curPage(), ix: ixOpen() });
};
mek.toast = function (text, kind) { GA.audio?.sfx?.(kind === 'stage' ? 'gorev_tamam' : 'bildirim'); lanePush({ toast: true, text, kind, urgent: kind === 'warn' || kind === 'stage' }); };
mek.laneBusy = () => laneOn || lane.length > 0;
// Sahnedeki düşünce satırı (avlu, depo, sokak): sahnenin üstüne değil, konuşma şeridine hemen çıkar
mek.think = function (text) { lane = lane.filter((y) => y.text !== text); lane.unshift({ toast: true, think: true, text, urgent: true }); clearTimeout(barkT); document.getElementById('b1-bark')?.classList.remove('on'); laneNext(); };
// Keşif anı (keyif): yeni delil ya da çelişki bulununca ekranın ortasında kısa bir damga. Oyunu durdurmaz, dokunmayı engellemez.
mek.stamp = function (kind, title, img) {
  document.getElementById('b1-stamp')?.remove();
  const el = document.createElement('div'); el.id = 'b1-stamp'; el.className = 'k-' + kind; el.setAttribute('aria-hidden', 'true');
  el.innerHTML = `${img ? `<span class="st-img">${img}</span>` : ''}<span class="st-tx"><small>${kind === 'celiski' ? 'ÇELİŞKİ' : kind === 'gozlem' ? 'YENİ GÖZLEM' : 'YENİ DELİL'}</small><b>${K.esc(title)}</b></span>`;
  document.body.append(el); GA.audio?.sfx?.(kind === 'celiski' ? 'celiski' : kind === 'gozlem' ? 'gozlem' : 'yeni_delil');
  if (navigator.vibrate && kind === 'celiski') try { navigator.vibrate(40); } catch (e) { /* */ }
  setTimeout(() => el.classList.add('out'), 1300); setTimeout(() => el.remove(), 1750);
};
// Delil başına konuşma: kontrolü almayan kısa satırlar art arda; hepsi tabletteki günlüğe yazılır.
let seqT = [];
mek.barkSeq = function (lines) {
  seqT.forEach(clearTimeout); seqT = [];
  let at = 0;
  lines.forEach(([who, text]) => {
    const sp = GA.speakerInfo ? GA.speakerInfo(who) : { name: '' };
    K.logEvent(`${sp.name ? sp.name + ': ' : ''}${text}`);
    seqT.push(setTimeout(() => mek.bark(who, text), at));
    at += 2600 + Math.min(4000, text.length * 45);
  });
};

// ---------------------------------------------------------------------------
// İnceleme katmanı
// ---------------------------------------------------------------------------
let cur = null; // { id, stack, root, inner, stage, flipped }
const stack = [];
function src(id) { return K.art(id); }
function visHtml(id, v) {
  let base;
  if (v.scene) {
    const f = v.focus, fh = f[2] * 16 / 9 / (v.car || AR_CROP);
    base = `<img class="ix-bg" src="${src(v.scene)}" alt="" draggable="false" style="width:${10000 / f[2]}%;left:${-f[0] * 100 / f[2]}%;top:${-f[1] * 100 / fh}%">`;
  } else base = `<img class="ix-img" src="${src(v.img)}" alt="" draggable="false">${v.imgOpen ? `<img class="ix-img ix-open" src="${src(v.imgOpen)}" alt="" draggable="false">` : ''}`;
  const sp = Object.entries(v.sp || {}).map(([k, x]) => spHtml(k, x.hit && v.imgTaken ? { ...x, taken: v.imgTaken } : x)).join('');
  const ink = (v.ink || []).map((x) => `<span class="ix-ink ${x.cls || ''}" style="${box(x.at)};transform:rotate(${x.rot || 0}deg)">${K.esc(x.t)}</span>`).join('');
  const dust = v.dust ? `<span class="ix-dust" style="${box(v.dust)}"></span>` : '';
  const ob = v.openBox ? `<span class="ix-openbox" style="${box(v.openBox)}" aria-hidden="true"><i class="lid"></i><i class="rim"></i><i class="in"></i></span>` : '';
  return base + dust + ink + ob + sp;
}
const box = (b) => `left:${b[0]}%;top:${b[1]}%;width:${b[2]}%;height:${b[3]}%`;
function spHtml(k, x) {
  // alındıktan sonra alanda boş sandık katmanının aynı parçası görünür (background konumu görselin tamamına göre)
  if (x.hit) { const a = x.at, bg = x.taken ? `;--taken:url(${src(x.taken)});background-size:${10000 / a[2]}% ${10000 / a[3]}%;background-position:${a[0] * 100 / (100 - a[2])}% ${a[1] * 100 / (100 - a[3])}%` : '';
    return `<span class="ix-sp ix-hit${x.after ? ' after' : ''}" data-sp="${k}" data-fly="${x.fly ? src(x.fly) : ''}" role="img" aria-label="${K.esc(x.name || '')}" style="${box(a)}${bg}"></span>`; }
  const pull = x.pull ? `;--px:${x.pull[0]}%;--py:${x.pull[1]}%;--pr:${x.pull[2]}deg` : '';
  return `<img class="ix-sp${x.piece ? ' piece' : ''}${x.after ? ' after' : ''}${x.faint ? ' faint' : ''}${x.behind ? ' behind' : ''}${x.under ? ' under' : ''}${x.clip ? ' clip' : ''}" data-sp="${k}" src="${src(x.img)}" alt="" draggable="false" style="${box(x.at)};--r:${x.rot || 0}deg${pull}">`;
}
mek.isOpen = () => !!cur;
// Yakın bakış (adım içermeyen nesneler: kedi kapları, şerit ve kalabalık). İnceleme çerçevesiyle aynı düzen;
// sahne görselinden kırpılmış görüntü + nesne katmanı sahnedeki konumunda. Kayıt değişmez; yalnız görüntüler.
mek.view = function (o) {
  mek.viewClose(true);
  const f = o.focus, fh = f[2] * 16 / 9 / AR_CROP;
  const at = (b) => [(b[0] - f[0]) * 100 / f[2], (b[1] - f[1]) * 100 / fh, b[2] * 100 / f[2], b[3] * 100 / fh].map((x) => +x.toFixed(2));
  const sp = (o.sp || []).map((x) => `<img class="ix-sp ix-vsp ${x.cls || ''}" src="${src(x.img)}" alt="" draggable="false" style="${box(x.crop || at(x.box))}">`).join('');
  const root = document.createElement('div');
  root.id = 'b1-ixv'; root.className = 'b1-ix ix-frame ix-viewonly' + (o.cls ? ' ' + o.cls : '');
  root.innerHTML = `<div class="ix-top"><small class="ix-crumb">${LENS_I}<span>Olay yeri incelemesi</span><i aria-hidden="true">›</i></small><b>${K.esc(o.title)}</b><button class="ix-x" aria-label="Sahneye dön">×</button></div>
    <div class="ix-view"><div class="ix-stage" style="--ar:${AR_CROP}"><div class="ix-card"><div class="ix-face ix-front"><div class="ix-inner">${visHtml('', { scene: 'sahne_sokak', focus: f })}${sp}</div></div></div></div></div>
    <aside class="ix-side" aria-label="Araştırmacının notları"><h4>${BOOK_I}<span>Araştırmacının notları</span></h4>
      <div class="ix-note on"><article><small>GÖZLEM</small><b>${K.esc(o.name)}</b><p>${K.esc(o.text)}</p></article></div>${o.foot ? `<p class="ix-foot">${K.esc(o.foot)}</p>` : ''}${o.side || ''}</aside>
    <button type="button" class="ix-goback">${BACK_I}<span>Olay yerine dön</span></button>
    <div class="ix-bottom">${o.act || ''}</div>`;
  document.body.append(root);
  const close = () => mek.viewClose();
  root.querySelector('.ix-x').onclick = close; root.querySelector('.ix-goback').onclick = close;
  root.querySelectorAll('[data-vgo]').forEach((b) => { b.onclick = () => { mek.viewClose(true); o.go?.(); }; });
  root._key = (ev) => { if (ev.key === 'Escape') close(); };
  document.addEventListener('keydown', root._key);
  { const bk = document.getElementById('b1-bark'); if (bk) root.querySelector('.ix-side').append(bk); }
  requestAnimationFrame(() => root.classList.add('on'));
  root.querySelector('.ix-goback').focus({ preventScroll: true });
};
mek.viewClose = function (quiet) {
  const r = document.getElementById('b1-ixv'); if (!r) return;
  document.removeEventListener('keydown', r._key);
  const bk = r.querySelector('#b1-bark'); if (bk) document.body.append(bk); // satır sahnede sürer
  r.id = ''; r.classList.remove('on'); setTimeout(() => r.remove(), 220);
  if (!quiet) K.refreshHud?.();
};
// GDD V5: 2.5D sahnede (depo) yapılan bir hareket, inceleme penceresi açılmadan aynı adımı tamamlar.
// Kurallar aynı: yalnız beklenen adım ilerler; gözlem, delil, bayrak ve kısa yorum inceleme penceresindeki gibi işlenir.
mek.step = function (id, stId) {
  const e = E(), st = X[id]?.steps.find((x) => x.id === stId);
  if (!st) return 'stale';
  const r = Z.advance(e, id, stId);
  if (r === 'stale') return r;
  if (st.obs && learn(st.obs)) K.toast(`Yeni gözlem: ${OBS[st.obs].name}`);
  if (st.ev && K.collectSilent(st.ev) && K.DLG[st.ev] && !BARK[id]) setTimeout(() => mek.barkSeq(K.DLG[st.ev]), 700);
  if (st.ev) K.toast(`Delil eklendi: ${K.EV[st.ev].name}`);
  if (r === 'done') finish(id);
  K.persist();
  if (!st.ev) GA.audio?.sfx?.(st.obs ? 'bulundu' : 'tik'); // delilde sesi damga çalar (çift ses olmasın)
  return r;
};
// Depo kapısı (kilit incelemesi): iki ahşap kanat, demir lama ve asma kilit (CSS çizimi, görsel dosyası yok).
// Kanatlar arasındaki aralıktan depo görünür; kilit açılınca kilit düşer, kanatlar içeri açılır.
const DOOR = '<div class="ix-door" aria-hidden="true"><i class="l"></i><i class="r"></i><span class="ix-hasp"></span><b class="ix-padlock"><u></u></b></div>';
mek.inspect = function (id, sub) {
  if (!X[id]) return false;
  if (!sub) stack.length = 0;
  closeDom();
  const v = VIS[id] || {};
  const ar = v.scene ? (v.car || AR_CROP) : (v.ar || 1);
  const root = document.createElement('div');
  root.id = 'b1-ix'; root.className = 'b1-ix';
  if (v.slit) root.classList.add('slit');
  if (id === 'ev:foto' && known('ikiYazi')) root.classList.add('yazi-ok'); // numara bulunduktan sonra okunur kalır
  if (known('siseEtiket')) root.classList.add('etiket-ok'); // şişe etiketindeki el yazısı da öyle
  if (v.yerde) { root.classList.add('ix-yerde'); root.style.setProperty('--yer', `url(${src(v.yerde)})`); }
  if (v.wide) root.classList.add('ix-wide');
  if (v.lie) root.classList.add('ix-lie');
  root.classList.add('ix-frame');
  if (v.back) root.classList.add('ix-hasback');
  const parent = stack[stack.length - 1];
  root.innerHTML = `<div class="ix-top"><small class="ix-crumb">${LENS_I}<span>Olay yeri incelemesi</span><i aria-hidden="true">›</i></small><b>${K.esc(titleOf(id))}</b><button class="ix-x" aria-label="Sahneye dön">×</button></div>
    <div class="ix-view"><div class="ix-stage" style="--ar:${ar}"><div class="ix-card"><div class="ix-face ix-front"><div class="ix-inner">${visHtml(id, v)}</div>${v.slit ? DOOR : ''}</div>${v.back ? `<div class="ix-face ix-back">${BACK[v.back]}</div>` : ''}</div><div class="ix-fx"></div></div></div>
    <aside class="ix-side" aria-label="Araştırmacının notları"><h4>${BOOK_I}<span>Araştırmacının notları</span></h4><p class="ix-prompt" aria-live="polite"></p><div class="ix-note" aria-live="polite"></div><div class="ix-prog"></div></aside>
    <button type="button" class="ix-goback">${BACK_I}<span>${K.esc(BACK_TO[parent] || 'Olay yerine dön')}</span></button>
    <div class="ix-bottom"><button class="ix-kb">Uygula</button><button type="button" class="ix-end">İncelemeyi bitir</button></div>`;
  document.body.append(root);
  cur = { id, root, tray: root.querySelector('.ix-tools'), stage: root.querySelector('.ix-stage'), card: root.querySelector('.ix-card'), inner: root.querySelector('.ix-inner'), flipped: false, off: [] };
  root.querySelector('.ix-x').onclick = () => mek.close();
  root.addEventListener('pointerdown', (ev) => { if (ev.target === root) mek.close(); });
  root.querySelector('.ix-kb').onclick = () => kbDo();
  root.querySelector('.ix-end').onclick = (ev) => { ev.stopPropagation(); mek.close(); };
  root.querySelector('.ix-goback').onclick = (ev) => { ev.stopPropagation(); goBack(); };
  if (v.back) {
    // Fotoğraf: ön ve arka yüz aynı ölçek ve konumda; çevirme düğmesi (kaydırmaya ek). Arka yüz çevirme adımından sonra serbestçe çevrilir.
    const fb = document.createElement('button'); fb.type = 'button'; fb.className = 'ix-flipbtn';
    fb.onclick = (ev) => { ev.stopPropagation(); flipBtn(); };
    root.querySelector('.ix-end').before(fb);
  }
  // Nihai açılış: her incelemede aynı araç sırası (El · Fener · Büyüteç; gerekiyorsa UV). Araç adımında doğru araç
  // seçilir (H.tool); diğer adımlarda El etkin, Fener görüntüyü aydınlatır, gereksiz araç nazik bir not verir.
  const usesUv = X[id].steps.some((x) => x.kind === 'tool'); // araç adımında büyüteç ve UV birlikte sunulur (doğru aracı oyuncu seçer)
  const tray = document.createElement('div'); tray.className = 'ix-tray ix-tools'; tray.setAttribute('role', 'toolbar'); tray.setAttribute('aria-label', 'Araçlar');
  tray.innerHTML = [['el', 'El'], ['fener', 'Fener'], ['buyutec', 'Büyüteç'], ...(usesUv ? [['uv', 'UV lambası']] : [])]
    .map(([k, n]) => `<button type="button" data-tool="${k}"${k === 'el' ? ' class="on"' : ''}>${({ el: K.UI?.hand, fener: K.UI?.torch, buyutec: K.UI?.lens })[k] || `<i class="ix-ti ti-${k}" aria-hidden="true"></i>`}<span>${n}</span></button>`).join('');
  root.querySelector('.ix-bottom').before(tray);
  cur.tray = tray;
  tray.addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-tool]'); if (!b || !cur) return;
    ev.stopPropagation();
    const st = curStep();
    tray.querySelectorAll('.no').forEach((x) => x.classList.remove('no'));
    if (b.dataset.tool === 'fener') { const lit = cur.root.classList.toggle('ix-lit'); b.classList.toggle('on', lit); prompt(lit ? 'Fener açık: görüntü aydınlandı.' : (st?.label || '')); return; }
    tray.querySelectorAll('[data-tool]:not([data-tool=fener])').forEach((x) => x.classList.remove('on'));
    if (b.dataset.tool === 'el') { b.classList.add('on'); prompt(st?.label || ''); return; }
    b.classList.add('no'); tray.querySelector('[data-tool=el]').classList.add('on');
    prompt(`${b.textContent.trim()}: şimdilik gerek yok. ${st?.label || ''}`);
  });
  document.addEventListener('keydown', onKey);
  // Bitmiş adımların kalıcı izleri (çekilmiş cüzdan, alınmış fotoğraf, çevrilmiş kâğıt)
  const at = Z.stepOf(E(), id), steps = X[id].steps;
  steps.forEach((st, i) => { if (at < 0 || i < at) applyDone(st, true); });
  requestAnimationFrame(() => root.classList.add('on'));
  { const bk = document.getElementById('b1-bark'); if (bk) root.querySelector('.ix-side').append(bk); } // ekrandaki satır panelde sürer
  renderNotes(); renderProg(); flipLabel();
  if (at < 0) showSummary(); else arm();
  return true;
};
// Çerçeve yardımcıları
const LENS_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M15.5 15.5 21 21" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
const BOOK_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5.5c3-1.3 6-1.3 9 .6 3-1.9 6-1.9 9-.6V19c-3-1.3-6-1.3-9 .6-3-1.9-6-1.9-9-.6Z M12 6.1v13.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>';
const BACK_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12H5m6-6-6 6 6 6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const BACK_TO = { kurban: 'Kurbana dön', 'ev:cuzdan': 'Cüzdana dön' };
// Geri: açık belge (fiş) varsa yalnız onu kapatır; alt incelemeden üst incelemeye; yoksa olay yerine
function goBack() {
  if (!cur) return;
  const doc = cur.root.querySelector('.ix-doc'); if (doc) { closeDocUi(); return; }
  const prev = stack.pop();
  if (prev) mek.inspect(prev, true); else mek.close();
}
function backLabel(t) { const b = cur?.root.querySelector('.ix-goback span'); if (b) b.textContent = t || BACK_TO[stack[stack.length - 1]] || 'Olay yerine dön'; }
// Not paneli: bu incelemede bulunan gözlemler (bulunmayan gösterilmez); en yenisi vurgulu
function renderNotes(latest) {
  const n = cur?.root.querySelector('.ix-note'); if (!n) return;
  const found = X[cur.id].steps.map((st) => st.obs).filter((k) => k && known(k));
  n.innerHTML = found.length ? found.map((k) => `<article class="${k === latest ? 'new' : ''}"><small>GÖZLEM</small><b>${K.esc(OBS[k].name)}</b><p>${K.esc(OBS[k].text)}</p></article>`).join('')
    : '<p class="ix-empty">Henüz bir ayrıntı incelenmedi.</p>';
  n.classList.toggle('on', !!found.length);
}
// İlerleme gerçek görev verisinden: biten adım sayısı / toplam
function renderProg() {
  const g = cur?.root.querySelector('.ix-prog'); if (!g) return;
  const steps = X[cur.id].steps, at = Z.stepOf(E(), cur.id);
  if (steps.length < 2) { g.innerHTML = ''; return; }
  const done = at < 0 ? steps.length : X[cur.id].free ? Z.got(E(), cur.id).length : at;
  g.innerHTML = `<span>${done}/${steps.length} incelendi</span><span class="ix-dots" aria-hidden="true">${steps.map((_, i) => `<i class="${i < done ? 'on' : ''}"></i>`).join('')}</span>`;
}
function rotDone() { const at = Z.stepOf(E(), cur.id), i = X[cur.id].steps.findIndex((x) => x.kind === 'rotate'); return i >= 0 && (at < 0 || at > i); }
function flipLabel() { const b = cur?.root.querySelector('.ix-flipbtn'); if (b) b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12a8 8 0 0 1 13.7-5.7L20 8.5M20 4v4.5h-4.5M20 12a8 8 0 0 1-13.7 5.7L4 15.5M4 20v-4.5h4.5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg><span>${cur.flipped ? 'Ön yüze dön' : 'Fotoğrafı çevir'}</span>`; }
function flipBtn() {
  const st = curStep();
  if (st?.kind === 'rotate' && !cur.flipped) { kbDo(); return; }
  if (!rotDone()) return;
  // Çevirme adımı bitti: yalnız görünüm değişir (kayıt değişmez)
  cur.flipped = !cur.flipped; cur.card.classList.remove('instant'); cur.card.classList.toggle('flipped', cur.flipped); flipLabel();
  if (st?.kind === 'tool' && cur.toolOn) { cur.toolOn = false; arm(); }
}
function onKey(ev) { if (ev.key === 'Escape' && cur) mek.close(); else if (ev.key === 'Enter' && cur && document.activeElement === cur.root.querySelector('.ix-kb')) { /* düğmenin kendi tıklaması çalışır */ } }
function closeDom() {
  if (!cur) return;
  cur.off.forEach((f) => f());
  document.removeEventListener('keydown', onKey);
  const r = cur.root; cur = null;
  const bk = r.querySelector('#b1-bark'); if (bk) document.body.append(bk); // satır sahnede sürer
  r.id = ''; // kapanış animasyonu sürerken artık “açık inceleme” sayılmaz
  r.classList.remove('on'); setTimeout(() => r.remove(), 220);
}
mek.close = function () {
  mek.viewClose?.(true);
  closeDom();
  stack.length = 0;
  K.refreshHud();
  K.stageToast?.();
  K.flushSay?.(); // inceleme sırasında bekleyen seçenekli konuşma şimdi gelir
};
function back() {
  // Alt incelemeden (ör. cüzdan) ana incelemeye (kurban) dön
  // V4.2: bitmiş üst incelemeleri (ör. cüzdan) atla; sıradaki işi olan ilk üst incelemeye (ör. kurban) dön
  let prev;
  while ((prev = stack.pop())) if (Z.stepOf(E(), prev) >= 0) { mek.inspect(prev, true); return; }
  mek.close();
}
function curStep() { const at = Z.stepOf(E(), cur.id); return at < 0 ? null : X[cur.id].steps[at]; }
function prompt(t) { const p = cur.root.querySelector('.ix-prompt'); p.textContent = t; }
function note(k) { renderNotes(k); }
function showSummary() {
  const found = X[cur.id].steps.map((st) => st.obs).filter((k) => k && known(k));
  prompt('Bu inceleme tamamlandı.');
  cur.root.querySelector('.ix-fx')?.classList.add('clear'); // tarama sonucu varsayılan görünümle aynı zeminde
  cur.root.querySelector('.ix-kb').remove();
  renderNotes(); renderProg(); flipLabel();
  if (!found.length) cur.root.querySelector('.ix-note').innerHTML = '';
  const sx = Object.entries(D.SPX).find(([fx, x]) => x.obj === cur.id && GA.sum(fx) && !known(x.obs));
  if (sx) {
    const b = document.createElement('button'); b.className = 'ix-spx'; b.textContent = sx[1].label + ' · uzmanlık';
    b.onclick = () => { if (mek.extra(sx[0])) { note(sx[1].obs); b.remove(); } };
    cur.root.querySelector('.ix-bottom').append(b);
  }
  // V4.6b: incelemesi biten ceset Adli Tıp’a gönderilir
  if (cur.id === 'kurban') {
    const e = E(), fin = (k) => Z.stepOf(e, k) < 0 && Z.got(e, k).length > 0;
    const rows = [['Kurban incelemesi', !!e.victim], ['Cüzdan incelemesi', fin('ev:cuzdan')], ['Aile fotoğrafı', fin('ev:foto')],
      ['Gözlemler kaydedildi', ['kumasDugme', 'fis0724', 'kimlik2005', 'fotoArka'].some(known)]];
    cur.root.querySelector('.ix-side h4 span').textContent = 'İnceleme tamamlandı';
    cur.root.querySelector('.ix-prompt').insertAdjacentHTML('afterend', `<ul class="ix-checks">${rows.map(([n, ok]) => `<li class="${ok ? 'ok' : ''}"><i aria-hidden="true"></i>${K.esc(n)}</li>`).join('')}</ul>`);
  }
  if (cur.id === 'kurban' && window.b1.adli && (window.b1.adli.sent() || window.b1.adli.ready())) {
    const b = document.createElement('button'); b.className = 'ix-adli e1-primary';
    b.textContent = window.b1.adli.sent() ? 'Adli Tıp raporunu aç' : 'Adli Tıp’a gönder';
    b.onclick = () => window.b1.adli.send();
    cur.root.querySelector('.ix-bottom').append(b);
  }
  const subs = X[cur.id].steps.filter((st) => st.chain && X[st.chain] && Z.stepOf(E(), st.chain) >= 0).map((st) => st.chain);
  if (subs.length) {
    const b = document.createElement('div'); b.className = 'ix-subs';
    b.innerHTML = subs.map((sid) => `<button data-sub="${sid}">${K.esc(titleOf(sid))}</button>`).join('');
    b.querySelectorAll('button').forEach((x) => { x.onclick = () => { stack.push(cur.id); mek.inspect(x.dataset.sub, true); }; });
    cur.root.querySelector('.ix-bottom').append(b);
  }
}
// Adım bitti: durumu ilerlet, görseli güncelle, sıradakine geç ya da kapan
function complete(st) {
  const id = cur.id, e = E();
  const r = Z.advance(e, id, st.id);
  if (r === 'stale') return;
  if (st.kind === 'tool' && st.tool === 'uv') cur.root.querySelector('.ix-fx')?.classList.add('clear'); // sonuç aynı zeminde okunur
  if (st.victim && !e.victim) { e.victim = true; K.xp(15, 'Gözlem', 3); K.gain('victim', 2); K.logEvent('Kurban incelendi: Sami Aydın.'); K.meet('nermin'); }
  if (st.obs && learn(st.obs)) note(st.obs);
  if (st.ev && K.collectSilent(st.ev) && K.DLG[st.ev] && !BARK[id]) setTimeout(() => mek.barkSeq(K.DLG[st.ev]), 700); // delilin kısa ekip yorumu, akışı durdurmaz
  K.persist();
  renderProg();
  applyDone(st, false);
  if (!st.ev) GA.audio?.sfx?.(st.obs ? 'bulundu' : 'tik'); // delilde sesi damga çalar (çift ses olmasın)
  if (cur) { cur.stage.classList.remove('ok'); void cur.stage.offsetWidth; cur.stage.classList.add('ok'); } // kısa başarı parıltısı
  if (st.chain && X[st.chain] && Z.stepOf(e, st.chain) >= 0) {
    setTimeout(() => { if (!cur || cur.id !== id) return; stack.push(id); mek.inspect(st.chain, true); }, 320);
    return;
  }
  if (r === 'done' && id === 'kurban' && window.b1.adli && !window.b1.adli.sent() && window.b1.adli.ready()) {
    // Kurbanın incelemesi bitti: kapanmaz, özet ve “Adli Tıp’a gönder” düğmesi görünür
    finish(id);
    setTimeout(() => { if (cur && cur.id === id) arm(); }, 300);
    return;
  }
  if (r === 'done') {
    // Donma düzeltmesi: eskiden “Tamam.” yazıp 1,6–5,2 sn hiçbir düğme olmadan bekliyordu. Şimdi hemen “Devam” düğmesi
    // çıkar; ilerleyen çubuk otomatik geçişi gösterir; ekrana dokunmak da geçer. Gözlemsizse kısa bir anda geçer.
    finish(id);
    const wait = st.obs ? Math.min(4000, 1800 + OBS[st.obs].text.length * 14) : 450;
    prompt(st.obs ? 'Bulundu. Notu oku ya da devam et.' : 'Tamam.');
    cur.root.querySelector('.ix-kb')?.setAttribute('disabled', '');
    let gone = false; const go = () => { if (gone) return; gone = true; clearTimeout(t); if (cur && cur.id === id) back(); };
    const t = setTimeout(go, wait);
    if (st.obs) {
      const b = document.createElement('button'); b.className = 'ix-next e1-primary'; b.style.setProperty('--ms', wait + 'ms'); b.innerHTML = 'Devam <span aria-hidden="true">›</span><i aria-hidden="true"></i>';
      b.onclick = (ev) => { ev.stopPropagation(); go(); };
      cur.root.querySelector('.ix-bottom')?.append(b); b.focus({ preventScroll: true });
    }
    cur.root.addEventListener('pointerdown', (ev) => { if (ev.target.closest('.ix-x')) return; go(); }, { once: true });
    return;
  }
  setTimeout(() => { if (cur && cur.id === id) arm(); }, st.obs ? 260 : 120);
}
// Bitmiş adımın görünür sonucu (yeniden açınca da aynı görünür)
function applyDone(st, instant) {
  const q = (s) => cur.root.querySelector(s);
  if (st.obs === 'ikiYazi') cur.root.classList.add('yazi-ok');
  if (st.obs === 'siseEtiket') cur.root.classList.add('etiket-ok');
  if (st.kind === 'code') cur.root.classList.add('unlocked');
  if (st.kind === 'rotate') { cur.flipped = true; cur.card.classList.add('flipped'); if (instant) cur.card.classList.add('instant'); flipLabel(); }
  if (st.ev || st.kind === 'drag' || st.kind === 'take') { const sp = q(`[data-sp="${st.id}"]`); if (sp) sp.classList.add('gone'); }
  if (VIS[cur.id]?.sp?.[st.id]?.pull) { const sp = q(`[data-sp="${st.id}"]`); if (sp) { sp.classList.add('out'); if (instant) sp.classList.add('instant'); } } // GR3: parça cüzdandan çıkıp yana konur
  if (st.kind === 'drag' && VIS[cur.id]?.cover?.[st.id]) openCover(st.id, true);
  if (st.kind === 'tool' && st.tool === 'uv' && VIS[cur.id]?.uvTrace?.[st.id]) {
    // UV ile bulunan iz bir kez bulununca normal ışıkta işaretli kalır (fotoğraflandı)
    const t = VIS[cur.id].uvTrace[st.id];
    if (!q('.ix-mark')) q('.ix-inner').insertAdjacentHTML('beforeend', `<span class="ix-mark" style="${box(t.at)}"></span>`);
  }
}

// ---------------------------------------------------------------------------
// Adım işleyicileri: her biri olayları bağlar, bitince complete(st)
// ---------------------------------------------------------------------------
const H = {};
function arm() {
  if (!cur) return;
  cur.off.forEach((f) => f()); cur.off = [];
  cur.stage.className = 'ix-stage';
  if (cur.tray) { cur.tray.classList.remove('picked'); cur.tray.querySelectorAll('[data-tool]:not([data-tool=fener])').forEach((x) => x.classList.remove('on', 'no')); cur.tray.querySelector('[data-tool=el]')?.classList.add('on'); }
  cur.root.querySelector('.ix-fx').innerHTML = '';
  const st = curStep();
  if (!st) { showSummary(); return; }
  if (X[cur.id].free) { armFree(); return; }
  prompt(st.label || '');
  cur.stage.classList.add('k-' + st.kind);
  // Bir adımı bitiren parmak kalkışı (ör. büyüteçle taramanın sonu) yeni adımı kendiliğinden yapmasın
  // (dokunuş bu adım açılmadan önce başladıysa, bitişindeki tıklama yutulur)
  const armedAt = performance.now();
  on(cur.stage, 'click', (ev) => { if (mek._downAt < armedAt) { ev.stopPropagation(); ev.preventDefault(); } }, true);
  // Yönlendirme oku her hareketin (büyüteç ve UV ayrı ayrı) ilk kullanımında bir kez çıkar
  const gk = st.kind === 'tool' ? 'tool:' + st.tool : st.kind, firstUse = GA.help() === 'caylak' || (GA.help() !== 'uzman' && !(E().guided || []).includes(gk));
  (H[st.kind] || H.look)(st);
  tut(st.kind);
  if (firstUse) { guide(st); cur.off.push(() => { if (cur && curStep()?.id !== st.id) { const c = E(); if (!(c.guided || []).includes(gk)) { c.guided = (c.guided || []).concat(gk); K.persist(); } } }); }
  // V4.2: üç sonuçsuz dokunuştan sonra neden ilerlemediği açıklanır (cevabı söylemez, nasıl yapılacağını söyler)
  let misses = 0;
  on(cur.stage, 'click', () => { const at = st.id; setTimeout(() => { if (!cur || curStep()?.id !== at) return; if (++misses >= 3) { misses = 0; prompt(`${st.label}. ${why(st)}`); GA.audio?.sfx?.('yanlis'); } }, 350); });
  // Saha uzmanlığı: adımda 10 sn ilerleme yoksa etkileşim bölgesi hafifçe belirir (neyin bulunacağını söylemez)
  if (GA.sum('zoneAid')) {
    const at = st.id, tm = setTimeout(() => {
      if (!cur || curStep()?.id !== at || cur.root.querySelector('.ix-aid')) return;
      cur.inner.insertAdjacentHTML('beforeend', `<span class="ix-aid" style="${box(zoneOf(st))}"></span>`);
    }, mek._aidMs || 10000);
    cur.off.push(() => { clearTimeout(tm); cur?.root.querySelector('.ix-aid')?.remove(); });
  }
}
// V4.4: bir hareketin ilk kullanımında küçük, zıplayan bir ok hedef bölgeyi gösterir; büyüteç ve UV'de bölge
// ayrıca hafifçe parlar ve tepside doğru araç işaretlenir. Hareketi öğretir; gizli delilin kendisini göstermez.
function guide(st) {
  const z = zoneOf(st), whole = z[2] >= 90 && z[3] >= 90;
  if (!whole && st.kind !== 'code') cur.inner.insertAdjacentHTML('beforeend', `<span class="ix-arrow" style="left:${z[0] + z[2] / 2}%;top:${Math.max(4, z[1])}%" aria-hidden="true"></span>`);
  if (st.kind === 'tool') {
    if (!whole) cur.inner.insertAdjacentHTML('beforeend', `<span class="ix-aid first" style="${box(z)}"></span>`);
    const tb = cur.root.querySelector(`.ix-tray [data-tool="${st.tool}"]`); if (tb) tb.classList.add('ix-point');
  }
  if (st.kind === 'use') cur.root.querySelector('.ix-bag')?.classList.add('ix-point');
  cur.off.push(() => { cur?.root.querySelectorAll('.ix-arrow,.ix-aid.first').forEach((x) => x.remove()); cur?.root.querySelectorAll('.ix-point').forEach((x) => x.classList.remove('ix-point')); });
}
function why(st) {
  const t = (a, b) => GA.dv(a, b);
  if (st.kind === 'tool') return cur.root.querySelector('.ix-tray.picked') ? t('Merceği parmağınla yavaşça gezdir; doğru yerde mercek parlar, orada bir an bekle.', 'Fareyi yavaşça gezdir; doğru yerde mercek parlar, orada bir an bekle.') : 'Önce alttaki tepsiden doğru aracı seç.';
  return ({
    look: 'Burada değil: istenen ayrıntı görüntünün başka bir yerinde.',
    take: t('Eşyanın kendisine dokun.', 'Eşyanın kendisine tıkla.'),
    drag: t('İşaretli eşyayı tutup çek ya da ona bir kez dokun.', 'İşaretli eşyayı fareyle çek ya da ona bir kez tıkla.'),
    rotate: t('Yana kaydır ya da bir kez dokun.', 'Yana sürükle ya da bir kez tıkla.'),
    search: t('Aynı yere birkaç kez dokun ya da basılı tut.', 'Aynı yere birkaç kez tıkla ya da basılı tut.'),
    use: t('Önce alttaki çantadan bir eşya seç, sonra hedefe dokun.', 'Önce alttaki çantadan bir eşya seç, sonra hedefe tıkla.'),
    code: 'Çarkları ▲ ▼ düğmeleriyle çevir, sonra “Kilidi çek”.',
  })[st.kind] || '';
}
// --- V4.1 hareket öğreticisi: her hareketin ilk kullanımında, yarı saydam bir el izi hareketi bir kez gösterir.
// Uzman seviyesinde gösterilmez. Dokununca kapanır; görüldüğü kayda geçer. Gizli delili değil, hareketi öğretir.
const TUT = {
  look: 'Dikkat çeken yere dokun: görüntü oraya yaklaşır.',
  drag: 'Parmağınla tut ve çek. İstersen yalnızca dokunman da yeterli.',
  take: 'Eşyaya dokun: delil torbasına girer.',
  rotate: 'Parmağını yana kaydırarak çevir; ya da bir kez dokun.',
  tool: 'Alttaki tepsiden aracı seç, sonra parmağını yüzeyin üstünde gezdir. Mercek parmağının biraz üstünde görünür; doğru yerde bir an bekle.',
  search: 'Parmağınla karıştır; ya da aynı yere birkaç kez dokun.',
  use: 'Çantadaki eşyayı hedefe sürükle; ya da önce eşyaya, sonra hedefe dokun.',
  code: 'Çarkları ▲ ▼ ile çevir, sonra “Kilidi çek”e dokun.',
};
// V4.2: fare ile oynayana ayrı öğretici (parmak/dokunma demez)
const TUT_M = {
  look: 'Dikkat çeken yere tıkla: görüntü oraya yaklaşır.',
  drag: 'Fareyle basılı tutup çek. İstersen yalnızca tıklaman da yeterli.',
  take: 'Eşyaya tıkla: delil torbasına girer.',
  rotate: 'Fareyle yana sürükleyerek çevir; ya da bir kez tıkla.',
  tool: 'Alttaki tepsiden aracı seç, sonra fareyi yüzeyin üstünde gezdir; doğru yerde bir an bekle.',
  search: 'Fareyle basılı tutup karıştır; ya da aynı yere birkaç kez tıkla.',
  use: 'Çantadaki eşyayı hedefe sürükle; ya da önce eşyaya, sonra hedefe tıkla.',
  code: 'Çarkları ▲ ▼ ile çevir, sonra “Kilidi çek”e tıkla.',
};
// Tekrarlanan öğretici olmasın: aynı aileden hareket (ör. bak/al ikisi de "dokun") bir kez öğretilir.
// Yalnız ilk öğretici ekranı kaplar; sonrakiler köşede küçük, kendiliğinden kaybolan bir nottur (oyunu durdurmaz).
// Gösterildiği anda kayda geçer: incelemeden erken çıkılsa da aynı hareket yeniden anlatılmaz.
const TUT_FAM = { look: 'dokun', take: 'dokun', drag: 'cek', rotate: 'cek', search: 'cek', use: 'tasi', tool: 'arac', code: 'kod' };
const famOf = (k) => TUT_FAM[k] || k;
function tut(kind) {
  const c = E();
  const seen = c.tut || [];
  if (!cur || !TUT[kind] || GA.help() === 'uzman' || seen.includes(kind) || seen.some((k) => famOf(k) === famOf(kind))) return;
  const big = !seen.length;
  c.tut = seen.concat(kind); K.persist();
  const el = document.createElement('div');
  el.className = 'ix-tut g-' + kind + (big ? '' : ' mini');
  el.setAttribute('role', 'status');
  el.innerHTML = `${big ? '<div class="ix-tut-hand" aria-hidden="true"><i></i></div>' : ''}<p>${K.esc(GA.dv(TUT[kind], TUT_M[kind]))}</p>${big ? `<small>${GA.dv('Devam etmek için dokun', 'Devam etmek için tıkla')}</small>` : ''}`;
  (cur.root.querySelector('.ix-view') || cur.root).append(el);
  // V4.2: kapatan dokunuşun “click” olayı alttaki nesneye geçip adımı kendiliğinden yapmasın: öğretici ilk dokunuşta
  // görünmez olur ama aynı dokunuşun tıklamasını yutana kadar (en çok 500 ms) yerinde kalır.
  const swallow = (ev) => { ev.preventDefault(); ev.stopPropagation(); };
  const close = (ev) => { if (ev) swallow(ev); el.classList.add('closing'); setTimeout(() => el.remove(), 500); };
  el.addEventListener('pointerdown', close, { once: true });
  ['pointerup', 'click'].forEach((t) => el.addEventListener(t, (ev) => { swallow(ev); if (t === 'click') el.remove(); }));
  if (!big) setTimeout(() => { if (el.isConnected) close(); }, 5000);
}
mek.tut = tut;
mek._downAt = 0;
document.addEventListener('pointerdown', () => { mek._downAt = performance.now(); }, true);
// Görsel içindeki yüzde konum
function pct(ev) {
  const r = (cur.flipped ? cur.root.querySelector('.ix-back') : cur.inner).getBoundingClientRect();
  return [(ev.clientX - r.left) / r.width * 100, (ev.clientY - r.top) / r.height * 100];
}
const inZone = (p, z) => !!z && p[0] >= z[0] && p[0] <= z[0] + z[2] && p[1] >= z[1] && p[1] <= z[1] + z[3];
function on(el, type, fn, opt) { el.addEventListener(type, fn, opt); cur.off.push(() => el.removeEventListener(type, fn, opt)); }
function zoneOf(st) { return VIS[cur.id]?.z?.[st.id] || [0, 0, 100, 100]; }

// Bak: bölgeye dokun → görüntü oraya yaklaşır, gözlem notu düşer
H.look = function (st) {
  const z = zoneOf(st);
  on(cur.stage, 'click', (ev) => {
    const p = pct(ev);
    if (!inZone(p, z)) { cur.stage.classList.remove('nope'); void cur.stage.offsetWidth; cur.stage.classList.add('nope'); return; }
    focusOn(z);
    lookDone(st);
  });
};
// Bakılan şey okunur bir belgeyse (fiş) satırlar açılır; gözlem oyuncunun seçtiği satırdan gelir
function lookDone(st) { const d = VIS[cur.id]?.doc?.[st.id]; if (d) readDoc(st, d); else complete(st); }
function closeDocUi() {
  if (!cur) return;
  cur.root.querySelector('.ix-doc')?.remove(); cur.root.querySelector('.ix-doc-side')?.remove();
  cur.root.classList.remove('ix-reading');
  const h = cur.root.querySelector('.ix-side h4 span'); if (h) h.textContent = 'Araştırmacının notları';
  const t = cur.root.querySelector('.ix-top b'); if (t) t.textContent = titleOf(cur.id);
  backLabel();
}
function readDoc(st, d) {
  closeDocUi();
  const box = document.createElement('div'); box.className = 'ix-doc'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', d.title);
  box.innerHTML = `<small>${K.esc(d.title)}</small><p class="ix-doc-hint">${GA.dv('Not alacağın satırlara dokun.', 'Not alacağın satırlara tıkla.')}</p><div class="ix-doc-lines">${d.lines.map((l, i) => `<button data-l="${i}" aria-pressed="false"><span>${K.esc(l)}</span><i aria-hidden="true">›</i></button>`).join('')}</div>`;
  cur.root.querySelector('.ix-view').append(box);
  const side = document.createElement('div'); side.className = 'ix-doc-side';
  side.innerHTML = `<p class="ix-doc-h">Seçilen satır: <b>—</b></p><label class="ix-doc-t"><span class="sr">Not</span><textarea rows="5" maxlength="240" placeholder="Bu satırla ilgili notlarını buraya yaz."></textarea></label><button type="button" class="e1-primary" data-take>${PEN_I}Not al</button>`;
  cur.root.querySelector('.ix-prompt').after(side);
  cur.root.classList.add('ix-reading');
  cur.root.querySelector('.ix-side h4 span').textContent = 'Araştırmacının notları';
  cur.root.querySelector('.ix-top b').textContent = d.title;
  backLabel('Cüzdana dön');
  const sum = () => { const p = [...box.querySelectorAll('[data-l].on')].map((b) => d.lines[+b.dataset.l]); side.querySelector('.ix-doc-h').innerHTML = `Seçilen satır: <b>${K.esc(p.length ? p.map((l) => (l.match(/\d{2}:\d{2}/) || [l])[0]).join(' · ') : '—')}</b>`; };
  box.querySelectorAll('[data-l]').forEach((b) => { b.onclick = (ev) => { ev.stopPropagation(); const on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', on); b.classList.toggle('on', on); sum(); }; });
  side.querySelector('[data-take]').onclick = (ev) => {
    ev.stopPropagation();
    const picked = [...box.querySelectorAll('[data-l].on')].map((b) => +b.dataset.l);
    if (!picked.length) { side.querySelector('.ix-doc-h').textContent = 'Önce bir satıra dokun.'; return; }
    const e = E(), key = cur.id + ':' + st.id, txt = side.querySelector('textarea').value.trim();
    e.notes ||= {}; e.notes[key] = picked.map((i) => d.lines[i]);
    if (txt) { e.notes[key + ':metin'] = txt; K.logEvent?.(`Not (fiş): ${txt}`); }
    K.persist();
    closeDocUi();
    if (d.need.every((i) => picked.includes(i))) complete(st);
    else prompt('Not aldın. Bu satırlar bu sabah hakkında ne söylüyor? Fişe istediğin zaman yeniden bakabilirsin.');
  };
  [box, side].forEach((x) => x.addEventListener('click', (ev) => ev.stopPropagation()));
}
const PEN_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m4 20 4.5-1 10-10a2.1 2.1 0 0 0-3-3l-10 10Zm9.5-12.5 3 3" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/></svg>';
// GDD V5 · A3: serbest sıralı inceleme (cüzdan). Kalan bütün adımlar aynı anda açık; dokunulan yer hangisiyse o.
function armFree() {
  const open = Z.open(E(), cur.id), looks = open.filter((s) => s.kind === 'look');
  prompt(X[cur.id].prompt || 'İstediğin sırayla bak.');
  tut('look');
  open.filter((s) => s.kind !== 'look').forEach((s) => (H[s.kind] || H.look)(s));
  if (looks.length) on(cur.stage, 'click', (ev) => {
    if (cur.root.querySelector('.ix-doc')) return;
    const p = pct(ev), s = looks.find((x) => inZone(p, zoneOf(x)));
    if (!s) { cur.stage.classList.remove('nope'); void cur.stage.offsetWidth; cur.stage.classList.add('nope'); return; }
    focusOn(zoneOf(s)); lookDone(s);
  });
  cur.kb = looks.length ? () => lookDone(looks[0]) : cur.kb;
}
function focusOn(z) {
  const cx = z[0] + z[2] / 2, cy = z[1] + z[3] / 2, k = Math.min(2.2, 70 / Math.max(z[2], z[3]));
  if (k <= 1.05) return;
  cur.inner.style.transformOrigin = `${cx}% ${cy}%`;
  cur.inner.style.transform = `scale(${k})`;
  setTimeout(() => { if (cur) cur.inner.style.transform = ''; }, 1500);
}

// Çek / kaldır: katman parmağı izler; yeterince uzağa gidince bırakılır
H.drag = function (st) {
  const v = VIS[cur.id] || {};
  let el = cur.root.querySelector(`[data-sp="${st.id}"]`);
  if (!el && v.cover?.[st.id]) el = makeCover(st.id);
  if (!el) { H.look(st); return; }
  el.classList.add('grab');
  dragEl(el, st, () => {
    if (v.cover?.[st.id]) openCover(st.id, false);
    if (st.ev) flyFrom(el);
    complete(st);
  });
};
function dragEl(el, st, done) {
  let d = null;
  const need = st.heavy ? 0.3 : 0.24;
  on(el, 'pointerdown', (ev) => { ev.preventDefault(); ev.stopPropagation(); el.setPointerCapture?.(ev.pointerId); d = { x: ev.clientX, y: ev.clientY, t: performance.now(), far: 0 }; el.classList.add('held'); });
  on(el, 'pointermove', (ev) => {
    if (!d) return;
    let dx = ev.clientX - d.x, dy = ev.clientY - d.y;
    d.far = Math.max(d.far, Math.hypot(dx, dy));
    if (st.dir === 'up') { dx *= 0.15; dy = Math.min(0, dy); }
    if (st.heavy) { dx *= 0.6; dy *= 0.7; }
    el.style.translate = `${dx}px ${dy}px`;
    const r = cur.stage.getBoundingClientRect();
    if (Math.hypot(dx, dy) > need * Math.min(r.width, r.height)) { d = null; el.classList.remove('held'); el.classList.add('free'); done(); }
  });
  // Dokunma karşılığı: sürüklemeden kısa bir dokunuş, çekme hareketini canlandırarak tamamlar
  const up = () => { if (!d) return; const tap = d.far < 10 && performance.now() - d.t < 450; d = null; el.classList.remove('held'); el.style.translate = '';
    if (tap) { el.classList.add('tapped'); setTimeout(() => { el.classList.add('free'); done(); }, 260); } };
  on(el, 'pointerup', up); on(el, 'pointercancel', up);
  // Klavye/erişilebilir yol: düğmeyle doğrudan
  cur.kb = () => { el.classList.add('free'); done(); };
}
function makeCover(k) {
  // Sahne görüntüsünün bir parçası (ör. ızgara) gerçek katman olarak ayrılır; altı karanlık oluk
  const c = VIS[cur.id].cover[k];
  const inner = cur.inner;
  inner.insertAdjacentHTML('beforeend', `<div class="ix-hole" style="${box(c)}"></div><div class="ix-cover" data-cover="${k}" style="${box(c)}"><div class="ix-cover-in"></div></div>`);
  const cov = inner.querySelector(`[data-cover="${k}"]`), ci = cov.querySelector('.ix-cover-in');
  // Katmanın içi, ana görselin aynısı; konumu kapağın yerine hizalanır
  const bg = inner.querySelector('.ix-bg').cloneNode();
  bg.style.width = `${10000 / c[2] * parseFloat(inner.querySelector('.ix-bg').style.width) / 100}%`;
  bg.style.left = `${(-c[0] * 100 / c[2]) + parseFloat(inner.querySelector('.ix-bg').style.left) * 100 / c[2]}%`;
  bg.style.top = `${(-c[1] * 100 / c[3]) + parseFloat(inner.querySelector('.ix-bg').style.top) * 100 / c[3]}%`;
  ci.append(bg);
  return cov;
}
function openCover(k, instant) {
  let cov = cur.root.querySelector(`[data-cover="${k}"]`);
  if (!cov) { cov = makeCover(k); }
  cov.classList.add('free'); if (instant) cov.classList.add('instant');
  cur.root.querySelector('.ix-hole')?.classList.add('open');
}

// Al: görünen eşyaya dokun ya da çek → çantaya uçar
H.take = function (st) {
  const el = cur.root.querySelector(`[data-sp="${st.id}"]`);
  const z = zoneOf(st);
  const done = (from) => { if (from) flyFrom(from); complete(st); };
  if (el) {
    el.classList.add('grab');
    if (st.drag) { dragEl(el, { ...st, dir: 'out' }, () => done(el)); return; }
    on(el, 'click', (ev) => { ev.stopPropagation(); el.classList.add('free'); done(el); });
    cur.kb = () => { el.classList.add('free'); done(el); };
    return;
  }
  on(cur.stage, 'click', (ev) => { if (!inZone(pct(ev), z)) return; done(cur.inner); });
  cur.kb = () => done(cur.inner);
};
function flyFrom(el) {
  const to = document.getElementById('e1-evbar'); if (!el || !to) return;
  const a = el.getBoundingClientRect(), b = to.getBoundingClientRect();
  let c = el.cloneNode(true);
  if (el.dataset.fly) { c = document.createElement('img'); c.src = el.dataset.fly; c.alt = ''; } // görseldeki dokunma alanı: delilin kendi resmi uçar
  c.className = 'ix-fly'; c.removeAttribute('data-sp');
  Object.assign(c.style, { left: a.left + 'px', top: a.top + 'px', width: a.width + 'px', height: a.height + 'px', translate: '', transform: '' });
  document.body.append(c);
  requestAnimationFrame(() => { Object.assign(c.style, { left: (b.left + b.width / 2 - 20) + 'px', top: (b.top + 4) + 'px', width: '40px', height: '40px', opacity: '0.2' }); });
  setTimeout(() => c.remove(), 700);
}

// Çevir: kartı yana sürükle (ya da dokun) → arka yüz
H.rotate = function (st) {
  let d = null, ang = 0;
  const card = cur.card;
  const flip = () => { card.style.transform = ''; complete(st); };
  on(cur.stage, 'pointerdown', (ev) => { d = { x: ev.clientX, t: Date.now() }; card.classList.add('turning'); cur.stage.setPointerCapture?.(ev.pointerId); });
  on(cur.stage, 'pointermove', (ev) => {
    if (!d) return;
    const r = cur.stage.getBoundingClientRect();
    ang = Math.max(-180, Math.min(180, (ev.clientX - d.x) / r.width * 260));
    card.style.transform = `rotateY(${ang}deg)`;
  });
  on(cur.stage, 'pointerup', () => {
    if (!d) return;
    const quick = Date.now() - d.t < 260 && Math.abs(ang) < 8;
    d = null; card.classList.remove('turning');
    if (Math.abs(ang) > 70 || quick) flip(); else card.style.transform = '';
    ang = 0;
  });
  cur.kb = flip;
};

// Araçlar: büyüteç merceği ve UV lambası. Bölge gösterilmez; oyuncu tarar.
const TOOLS = [['buyutec', 'Büyüteç'], ['uv', 'UV lambası']];
H.tool = function (st) {
  // V4.1: araç tepsiden seçilir; doğru araç seçilmeden tarama başlamaz. Yanlış araç cezasız, nazik bir not.
  let tray = cur.tray;
  if (!tray) {
    tray = document.createElement('div'); tray.className = 'ix-tray';
    tray.innerHTML = TOOLS.map(([k, n]) => `<button data-tool="${k}"><i class="ix-ti ti-${k}" aria-hidden="true"></i>${n}</button>`).join('');
    cur.root.querySelector('.ix-bottom').after(tray);
    cur.off.push(() => tray.remove());
  } else tray.querySelectorAll('[data-tool]:not([data-tool=fener])').forEach((x) => x.classList.remove('on'));
  const stepId = st.id;
  tray.querySelectorAll('[data-tool]').forEach((b) => on(b, 'click', (ev) => {
    if (b.dataset.tool === 'fener') return; // fener ışığı sıranın kendi işidir (olay yukarı geçer)
    ev.stopPropagation();
    if (!cur || curStep()?.id !== stepId) return;
    tray.querySelectorAll('[data-tool]:not([data-tool=fener])').forEach((x) => x.classList.remove('on'));
    if (b.dataset.tool !== st.tool) { b.classList.add('no'); prompt(`${b.textContent.trim()}: bu yüzeyde bir şey göstermiyor. Başka bir araç dene.`); return; }
    b.classList.add('on'); tray.classList.add('picked'); prompt(st.label || '');
    if (!cur.toolOn) { cur.toolOn = true; toolScan(st); }
  }));
  cur.toolOn = false;
  cur.kb = () => { complete(st); };
};
function toolScan(st) {
  const z = zoneOf(st), uv = st.tool === 'uv';
  const fx = cur.root.querySelector('.ix-fx');
  const face = cur.flipped ? cur.root.querySelector('.ix-back') : cur.inner;
  cur.stage.classList.add(uv ? 'uv' : 'lens');
  let lens;
  if (uv) {
    fx.innerHTML = '<div class="ix-dark"></div><div class="ix-uv"><div class="ix-uv-in"></div></div>';
    const uin = fx.querySelector('.ix-uv-in');
    uin.append(face.cloneNode(true));
    const t = VIS[cur.id]?.uvTrace?.[st.id];
    if (t) uin.firstChild.insertAdjacentHTML('beforeend', `<img class="ix-trace" src="${src(t.img)}" alt="" style="${box(t.at)}">`);
    lens = fx.querySelector('.ix-uv');
  } else {
    fx.innerHTML = '<div class="ix-lens"><div class="ix-lens-in"></div></div>';
    lens = fx.querySelector('.ix-lens');
    const li = lens.firstChild, cl = face.cloneNode(true);
    cl.style.transform = ''; li.append(cl);
  }
  // V4.2: süre tabanlı algılama. Mercek doğru bölgede durduğu sürece (kıpırdatmak gerekmez) dolar; dolunca bulunur.
  let held = 0, done = false, touch = false, inside = false, active = false;
  const need = uv ? 900 : 650;
  const R = () => cur.stage.getBoundingClientRect();
  const tick = setInterval(() => {
    if (done || !cur) return;
    held = inside && active ? held + 50 : Math.max(0, held - 30);
    lens.style.setProperty('--p', Math.min(1, held / need).toFixed(2));
    if (held >= need) { done = true; lens.classList.add('found'); setTimeout(() => complete(st), uv ? 320 : 200); }
  }, 50);
  cur.off.push(() => clearInterval(tick));
  const move = (ev) => {
    if (done) return;
    touch = ev.pointerType === 'touch';
    if (touch && ev.buttons === 0 && ev.type === 'pointermove') return;
    active = true;
    const r = R(), x = ev.clientX - r.left, y = ev.clientY - r.top - (touch ? 70 : 0);
    const p = [x / r.width * 100, y / r.height * 100];
    if (uv) { lens.style.setProperty('--x', x + 'px'); lens.style.setProperty('--y', y + 'px'); lens.classList.add('lit'); }
    else {
      const L = lens.offsetWidth / 2, k = 2.4, li = lens.firstChild;
      lens.style.left = (x - L) + 'px'; lens.style.top = (y - L) + 'px'; lens.classList.add('lit');
      li.style.width = r.width + 'px'; li.style.height = r.height + 'px';
      li.style.transform = `translate(${L - x * k}px,${L - y * k}px) scale(${k})`;
    }
    inside = inZone(p, z);
    lens.classList.toggle('focus', inside);
  };
  on(cur.stage, 'pointermove', move); on(cur.stage, 'pointerdown', move);
  on(cur.stage, 'pointerleave', () => { lens.classList.remove('lit'); active = false; });
  const lift = (ev) => { if (ev.pointerType === 'touch') active = false; };
  on(cur.stage, 'pointerup', lift); on(cur.stage, 'pointercancel', lift);
  cur.kb = () => { if (!done) { done = true; complete(st); } };
}

// Ara: parçaları topla (oluk) ya da bulanık suyu karıştır (birikinti)
H.search = function (st) {
  if (st.pieces) return pieces(st);
  const z = zoneOf(st), fx = cur.root.querySelector('.ix-fx');
  fx.innerHTML = '<div class="ix-murk"></div><div class="ix-ripples"></div>';
  const murk = fx.querySelector('.ix-murk'), rip = fx.querySelector('.ix-ripples');
  let path = 0, lp = null, out = false, lastRip = 0;
  const reveal = () => {
    if (out) return; out = true;
    cur.off.forEach((f) => f()); cur.off = [];
    murk.classList.add('clear');
    const v = VIS[cur.id];
    cur.inner.insertAdjacentHTML('beforeend', `<img class="ix-sp rise wet" data-sp="${st.id}" src="${src('delil_' + st.ev)}" alt="" style="left:${z[0] + z[2] / 2 - 8}%;top:${z[1] + z[3] / 2 - 10}%;width:16%;height:22%;--r:-24deg">`);
    const el = cur.root.querySelector(`[data-sp="${st.id}"]`);
    prompt('Bir şey parladı. Çıkar.');
    // Ortaya çıkaran dokunuşun tıklaması yeni beliren eşyaya düşüp onu aynı anda almasın: “parladı” anı görünsün
    const shownAt = performance.now();
    on(el, 'click', (ev) => { ev.stopPropagation(); if (performance.now() - shownAt < 300) return; el.classList.add('free'); flyFrom(el); complete(st); });
    cur.kb = () => { flyFrom(el); complete(st); };
    void v;
  };
  const move = (ev) => {
    if (out || !(ev.buttons || ev.pointerType === 'mouse')) { lp = null; return; }
    const r = cur.stage.getBoundingClientRect(), x = ev.clientX - r.left, y = ev.clientY - r.top;
    const p = [x / r.width * 100, y / r.height * 100];
    if (!inZone(p, z)) { lp = null; return; }
    if (lp) path += Math.hypot(x - lp[0], y - lp[1]) * (ev.pointerType === 'mouse' && !ev.buttons ? 0.5 : 1);
    lp = [x, y];
    murk.style.opacity = String(Math.max(0.15, 1 - path / st.stir));
    const now = performance.now();
    if (now - lastRip > 120) { lastRip = now; const c = document.createElement('i'); c.style.left = x + 'px'; c.style.top = y + 'px'; rip.append(c); setTimeout(() => c.remove(), 900); }
    if (path > st.stir) reveal();
  };
  // Dokunma karşılığı: bölgeye üç dokunuş ya da basılı tutma (karıştırmak zorunlu değil)
  let taps = 0, hold = 0;
  on(cur.stage, 'pointermove', move);
  on(cur.stage, 'pointerdown', (ev) => {
    cur.stage.setPointerCapture?.(ev.pointerId); lp = null; move(ev);
    const r = cur.stage.getBoundingClientRect();
    if (inZone([(ev.clientX - r.left) / r.width * 100, (ev.clientY - r.top) / r.height * 100], z)) {
      taps++; murk.style.opacity = String(Math.max(0.15, 1 - taps / 3)); if (taps >= 3) reveal();
      clearTimeout(hold); hold = setTimeout(() => reveal(), 700);
    }
  });
  on(cur.stage, 'pointerup', () => clearTimeout(hold)); on(cur.stage, 'pointercancel', () => clearTimeout(hold));
  cur.off.push(() => clearTimeout(hold));
  cur.kb = () => reveal();
};
function pieces(st) {
  const n = st.pieces, got = new Set();
  const spots = [[38, 40, -20], [47, 45, 15], [56, 39, -8], [65, 44, 24], [74, 39, 32], [58, 50, -30]];
  cur.inner.insertAdjacentHTML('beforeend', spots.slice(0, n).map((p, i) => `<img class="ix-piece" data-i="${i}" src="${src('bulmaca_senet4_parca_' + (i + 1))}" alt="Kâğıt parçası" style="left:${p[0]}%;top:${p[1]}%;--r:${p[2]}deg">`).join(''));
  const take = (el) => {
    const i = el.dataset.i; if (got.has(i)) return;
    got.add(i); el.classList.add('free'); flyFrom(el);
    prompt(`${st.label} · ${got.size}/${n}`);
    if (got.size >= n) complete(st);
  };
  cur.root.querySelectorAll('.ix-piece').forEach((el) => {
    on(el, 'pointerdown', (ev) => { ev.stopPropagation(); take(el); });
  });
  prompt(`${st.label} · 0/${n}`);
  cur.kb = () => cur.root.querySelectorAll('.ix-piece').forEach(take);
}

// Kullan: çantadaki bir eşyayı hedefe sürükle (ya da eşyaya, sonra hedefe dokun). Yanlış eşya reddedilir, çantadan düşmez.
H.use = function (st) {
  const bag = document.createElement('div'); bag.className = 'ix-bag';
  // V5 görsel revizyon: envanter yuvaları (adıyla) ve seçili eşyayı gerçekten deneyen "Kullan" düğmesi
  bag.innerHTML = `<small class="ix-bag-t">Envanter</small>${E().ev.map((k) => `<button data-k="${k}" aria-label="${K.esc(K.EV[k].name)}"><img src="${src('delil_' + k)}" alt="" draggable="false"><i>${K.esc(K.EV[k].name)}</i></button>`).join('')}<button class="ix-use" disabled>Bir eşya seç</button>`;
  cur.root.querySelector('.ix-bottom').after(bag);
  const useB = bag.querySelector('.ix-use');
  cur.off.push(() => bag.remove());
  let pick = null;
  const tryK = (k) => {
    if (!cur) return;
    if (k === st.item) { bag.querySelectorAll('button').forEach((b) => { b.disabled = true; }); prompt(st.ok || ''); complete(st); return; }
    K.lose('use:' + cur.id + ':' + k, 1);
    prompt(`${K.EV[k].name}: ${st.wrong}`);
    cur.stage.classList.remove('nope'); void cur.stage.offsetWidth; cur.stage.classList.add('nope');
    bag.querySelector(`[data-k="${k}"]`)?.classList.add('no');
    pick = null; bag.querySelectorAll('.on').forEach((b) => b.classList.remove('on')); useB.disabled = true; useB.textContent = 'Bir eşya seç';
  };
  on(useB, 'click', () => { if (pick) tryK(pick); });
  bag.querySelectorAll('button[data-k]').forEach((b) => {
    let g = null, sx = 0, sy = 0;
    on(b, 'pointerdown', (ev) => { ev.preventDefault(); b.setPointerCapture?.(ev.pointerId); sx = ev.clientX; sy = ev.clientY; g = null; });
    on(b, 'pointermove', (ev) => {
      if (!b.hasPointerCapture?.(ev.pointerId) && !ev.buttons) return;
      if (!g && Math.hypot(ev.clientX - sx, ev.clientY - sy) > 8) { g = b.querySelector('img').cloneNode(); g.className = 'ix-ghost'; document.body.append(g); }
      if (g) { g.style.left = ev.clientX + 'px'; g.style.top = ev.clientY + 'px'; }
    });
    on(b, 'pointerup', (ev) => {
      if (g) {
        g.remove(); g = null;
        const r = cur.stage.getBoundingClientRect();
        if (ev.clientX > r.left && ev.clientX < r.right && ev.clientY > r.top && ev.clientY < r.bottom) tryK(b.dataset.k);
        return;
      }
      pick = b.dataset.k; bag.querySelectorAll('.on').forEach((x) => x.classList.remove('on')); b.classList.add('on'); useB.disabled = false; useB.textContent = `Kullan · ${K.EV[pick].name}`;
      prompt(`${K.EV[pick].name} elinde. ${GA.dv('Hedefe dokun.', 'Hedefe tıkla.')}`);
    });
  });
  on(cur.stage, 'click', () => { if (pick) tryK(pick); });
  cur.kb = () => tryK(st.item);
};

// Şifre: dört çarklı valiz kilidi. Çarkı yukarı/aşağı sürükle ya da oklara dokun; "Kilidi çek" dener.
H.code = function (st) {
  const d = (cur.code = cur.code || Array(st.len).fill(0));
  const pan = document.createElement('div'); pan.className = 'ix-lock';
  // V4.4b: gerçek kilit görseli (A2) yüklenirse çarklar onun yuvalarına oturur; yüklenemezse eski CSS kilit kalır
  const li = new Image(); li.onload = () => pan.classList.add('img'); li.src = src('ix_valiz_kilidi');
  pan.innerHTML = `<div class="ix-plate"><div class="ix-wheels">${d.map((n, i) => `<div class="ix-wheel" data-i="${i}"><button class="up" aria-label="${i + 1}. çarkı artır">▲</button><span class="dg" aria-live="polite">${n}</span><button class="dn" aria-label="${i + 1}. çarkı azalt">▼</button></div>`).join('')}</div><button class="ix-pull">Kilidi çek</button></div>`;
  if (st.peek && K.has?.(st.peek.ev)) { // ilgili delile tek dokunuşla bak (bulmaca sırasında)
    pan.insertAdjacentHTML('beforeend', `<button class="ix-peek">${K.esc(st.peek.btn)}</button><div class="ix-peekbox" hidden>${BACK[st.peek.back] || ''}</div>`);
    on(pan.querySelector('.ix-peek'), 'click', (ev) => { ev.stopPropagation(); const bx = pan.querySelector('.ix-peekbox'); bx.hidden = !bx.hidden; });
  }
  cur.stage.append(pan); cur.off.push(() => pan.remove());
  const show = () => pan.querySelectorAll('.ix-wheel').forEach((w, i) => { w.querySelector('.dg').textContent = d[i]; });
  const turn = (i, k) => { d[i] = (d[i] + k + 10) % 10; show(); GA.audio?.sfx?.('tik'); };
  pan.querySelectorAll('.ix-wheel').forEach((w) => {
    const i = +w.dataset.i;
    on(w.querySelector('.up'), 'click', (ev) => { ev.stopPropagation(); turn(i, 1); });
    on(w.querySelector('.dn'), 'click', (ev) => { ev.stopPropagation(); turn(i, -1); });
    let y0 = null;
    const dg = w.querySelector('.dg');
    on(dg, 'pointerdown', (ev) => { ev.stopPropagation(); dg.setPointerCapture?.(ev.pointerId); y0 = ev.clientY; });
    on(dg, 'pointermove', (ev) => { if (y0 == null) return; const dy = ev.clientY - y0; if (Math.abs(dy) > 22) { turn(i, dy < 0 ? 1 : -1); y0 = ev.clientY; } });
    on(dg, 'pointerup', () => { y0 = null; });
  });
  on(pan.querySelector('.ix-pull'), 'click', (ev) => {
    ev.stopPropagation();
    const c = d.join('');
    if (c === st.answer) { pan.classList.add('open'); prompt('Kilit açıldı.'); complete(st); return; } // V4.4b: animasyon beklenmeden kayda geçer
    // V4.4 (Bölüm 01): yanlış şifre puan düşürmez; ekip yön gösterir, cevabı söylemez
    cur.codeWrong = (cur.codeWrong || 0) + 1;
    pan.classList.remove('nope'); void pan.offsetWidth; pan.classList.add('nope');
    prompt(`${c}: kilit açılmadı. Sami bu sandığı neyle kilitlemiş olabilir?`);
    if (st.peek && c === st.peek.near) mek.bark(1, st.peek.nearTxt);
    else if (cur.codeWrong >= 2) mek.bark(1, st.peek ? st.peek.help : 'Bu kilidi Sami kurdu. Ona ait bir tarihe bak.');
  });
  // V5 görsel revizyon: eylemler sandığın altında tek sıra (Fotoğrafın arkasına bak · Kilidi dene · İpucu); İpucu oyunun kendi kademeli ipucunu açar
  const row = document.createElement('div'); row.className = 'ix-actrow';
  const pk = pan.querySelector('.ix-peek'), pl = pan.querySelector('.ix-pull');
  if (pk) row.append(pk);
  pl.textContent = 'Kilidi dene'; pl.classList.add('ana'); row.append(pl);
  row.insertAdjacentHTML('beforeend', '<button class="ix-hint">İpucu</button>');
  on(row.querySelector('.ix-hint'), 'click', (ev) => { ev.stopPropagation(); window.b1?.hint?.(); });
  cur.root.querySelector('.ix-bottom').after(row); cur.off.push(() => row.remove());
  cur.kb = null;
};

// Z8 · Kamera kaydı (Bilişim · D1): oyuncu zaman çubuğunda kaydı tarar, giriş/çıkış ve kart kaydını kendisi işaretler.
const hm = (t) => +t.slice(0, 2) * 60 + +t.slice(3, 5);
const tm = (m) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
// Geçici çizimli kamera karesi (A3 görselleri gelene kadar): sahne saate göre değişir (kepenk, ışık, kişi).
const FIG = {
  emre: '<svg viewBox="0 0 40 90"><circle cx="20" cy="12" r="8" fill="#2a1f17"/><path d="M8 26q12-6 24 0l3 34h-6l-1 28h-8l-1-20-1 20h-8l-1-28h-5z" fill="#5a3a22"/><path d="M12 28h16l-2 30h-12z" fill="#3f2816" opacity=".7"/></svg>',
  pass: '<svg viewBox="0 0 60 90"><path d="M8 18q22-22 44 0z" fill="#20262b"/><line x1="30" y1="18" x2="30" y2="40" stroke="#20262b" stroke-width="2"/><circle cx="30" cy="26" r="7" fill="#3a4148"/><path d="M19 38q11-5 22 0l2 28h-5l-1 22h-6l-1-16-1 16h-6l-1-22h-5z" fill="#4a535b"/></svg>',
  courier: '<svg viewBox="0 0 50 90"><circle cx="20" cy="12" r="8" fill="#2b2b2b"/><path d="M8 26q12-6 24 0l3 34h-6l-1 28h-8l-1-20-1 20h-8l-1-28h-5z" fill="#c47a2a"/><rect x="26" y="40" width="20" height="16" fill="#a8865a" stroke="#6e5536"/></svg>',
  cust: '<svg viewBox="0 0 40 90"><path d="M10 14q10-14 20 0v8h-20z" fill="#3b4a3f"/><circle cx="20" cy="16" r="7" fill="#2a2f2b"/><path d="M8 26q12-6 24 0l3 34h-6l-1 28h-8l-1-20-1 20h-8l-1-28h-5z" fill="#46574a"/></svg>' };
function camScene(cam, m, ev) {
  const C = D.CAM, open = m >= hm(C.enter) && m < hm(C.leave);
  const k = ev && ev[0];
  if (cam === 'kapi') {
    const sh = k === 'enter' ? 45 : k === 'leave' ? 60 : open ? 8 : 100;
    const fig = k === 'enter' ? `<span class="fg at-door">${FIG.emre}</span>` : k === 'leave' ? `<span class="fg at-door out">${FIG.emre}</span>` : k === 'pass' ? `<span class="fg walk">${FIG.pass}</span>` : k === 'courier' ? `<span class="fg at-door out">${FIG.courier}</span>` : '';
    return `<div class="cs kapi${open ? ' lit' : ''}"><i class="wall"></i><i class="sign">ANTİKA · DUMAN</i><i class="win"></i><i class="door"><i class="glow"></i><i class="shut" style="height:${sh}%"></i></i>${k === 'courier' || (m > hm('08:26') && m < hm(C.leave)) ? '<i class="parcel"></i>' : ''}<i class="walk-y"></i>${fig}</div>`;
  }
  const fig = k === 'pos' ? `<span class="fg clerk">${FIG.emre}</span>` : k === 'browse' ? `<span class="fg shopper">${FIG.cust}</span>` : '';
  return `<div class="cs kasa${open ? ' lit' : ''}"><i class="shelf"></i><i class="shelf s2"></i><i class="cnt"></i><i class="pos"><b>${k === 'pos' ? '350,00 TL ✓' : open ? 'HAZIR' : ''}</b></i>${fig}</div>`;
}
// V4.4b: gerçek kamera kareleri (A3). Olay anında olay karesi, yoksa dükkânın açık/kapalı boş karesi.
function camFrame(cam, m, k) {
  const C = D.CAM, open = m >= hm(C.enter) && m < hm(C.leave), n = cam === 'kapi' ? 1 : 2;
  const t = k && Object.keys(C.cams[cam].ev).find((x) => C.cams[cam].ev[x][0] === k);
  return t ? `ix_kam${n}_${t.replace(':', '')}` : `ix_kam${n}_bos_${open ? 'acik' : 'kapali'}`;
}
mek.camFrame = camFrame;
mek.camera = function () {
  const C = D.CAM, a = hm(C.from), b = hm(C.to), e = E();
  // İlerleme kayıtta: seçili kamera, saat ve işaretler (kapatıp açınca korunur)
  const st = (e.cam = e.cam || { cam: 'kapi', t: a, marks: {} });
  const NAME = { enter: 'Giriş', leave: 'Çıkış', pos: 'Kart satışı' };
  const evAt = (cam, m) => { const ks = Object.keys(C.cams[cam].ev).find((t) => Math.abs(hm(t) - m) <= 1); return ks ? [ks, C.cams[cam].ev[ks]] : null; };
  K.modal(`<div class="tag">BİLİŞİM · ATLAS ERGİN</div><h3>Çukurcuma · Emre’nin dükkânı · 18.03.2026</h3>
    <p><small>İki kamera var: kapı ve kasa. Çubuğu sürükle ya da “sonraki hareket”e bas. Emre’nin dükkâna <b>girdiği</b>, <b>çıktığı</b> ve <b>kartlı satışın</b> yapıldığı anı bul, o an ekrandayken ilgili düğmeye bas.</small></p>
    <div class="b1-cam"><div class="b1-cam-tabs" role="tablist">${Object.entries(C.cams).map(([k, c]) => `<button role="tab" data-cam="${k}">${c.name}</button>`).join('')}</div>
      <div class="b1-cam-view"><div class="b1-cam-scene"></div><img class="b1-cam-photo" alt="" draggable="false"><span class="b1-cam-rec"></span><b class="b1-cam-t"></b><span class="b1-cam-tmp">geçici çizim · kamera görüntüsü yüklenemedi</span></div><p class="b1-cam-log" aria-live="polite"></p>
      <div class="b1-cam-bar"><div class="b1-cam-ticks"></div><input type="range" min="${a}" max="${b}" value="${st.t}" step="1" aria-label="Kayıt zamanı" id="b1-camr"><div class="b1-cam-pins"></div>${GA.sum('camLane') ? `<div class="b1-cam-lane" title="İki kameradaki tüm hareketler">${C.marks.map((t) => `<i style="left:${(hm(t) - a) / (b - a) * 100}%"></i>`).join('')}</div>` : ''}</div>
      <div class="b1-cam-jump"><button data-j="-1">‹ önceki hareket</button><button data-j="1">sonraki hareket ›</button></div>
      <div class="b1-cam-marks">${Object.entries(NAME).map(([k, n]) => `<button data-m="${k}">${n}: <b>--:--</b></button>`).join('')}</div></div>
    <p class="e1-msg" aria-live="polite"></p><div class="e1-actions"><button class="b1-cam-help">Atlas’a sor</button><button class="e1-primary" id="b1-camok">Zaman çizelgesini doğrula</button></div>`, (root) => {
    const r = root.querySelector('#b1-camr'), q = (x) => root.querySelector(x), msg = q('.e1-msg');
    // Bütün kareleri önceden yükle; yüklenemeyen karede çizim yedeği ve “geçici çizim” notu görünür
    const bad = new Set(), ph0 = q('.b1-cam-photo');
    ph0.addEventListener('load', () => q('.b1-cam-view').classList.remove('fb'));
    ph0.addEventListener('error', () => { bad.add(ph0.dataset.k); q('.b1-cam-view').classList.add('fb'); });
    ['kapi', 'kasa'].forEach((c) => [...Object.values(C.cams[c].ev).map((x) => camFrame(c, hm(C.from), x[0])), camFrame(c, hm(C.from)), camFrame(c, hm(C.enter) + 5)].forEach((id) => { const u = src(id); if (u) { const i = new Image(); i.onerror = () => bad.add(id); i.src = u; } }));
    const pins = () => { q('.b1-cam-pins').innerHTML = Object.entries(st.marks).map(([k, v]) => `<i class="${v.cam === st.cam ? '' : 'other'}" style="left:${(v.t - a) / (b - a) * 100}%">${NAME[k]}</i>`).join('');
      root.querySelectorAll('[data-m]').forEach((bt) => { const v = st.marks[bt.dataset.m]; bt.querySelector('b').textContent = v ? `${tm(v.t)} · ${v.cam === 'kasa' ? 'kasa' : 'kapı'}` : '--:--'; bt.classList.toggle('set', !!v); }); };
    const upd = () => {
      const m = +r.value, ev = evAt(st.cam, m); st.t = m;
      q('.b1-cam-scene').innerHTML = camScene(st.cam, m, ev && ev[1]);
      const id = camFrame(st.cam, m, ev && ev[1][0]), ph = q('.b1-cam-photo'), u = src(id);
      if (!u || bad.has(id)) { ph.removeAttribute('src'); ph.dataset.k = ''; q('.b1-cam-view').classList.add('fb'); }
      else if (ph.dataset.k !== id) { ph.dataset.k = id; ph.alt = `${C.cams[st.cam].name} · ${tm(m)}`; ph.src = u; }
      q('.b1-cam-rec').textContent = '● KAYIT · ' + C.cams[st.cam].name; q('.b1-cam-t').textContent = tm(m) + ':00';
      q('.b1-cam-log').textContent = ev ? `${ev[0]} · ${ev[1][1]}` : 'Hareket yok.';
      q('.b1-cam-log').classList.toggle('ev', !!ev);
      q('.b1-cam-ticks').innerHTML = Object.keys(C.cams[st.cam].ev).map((t) => `<i style="left:${(hm(t) - a) / (b - a) * 100}%"></i>`).join('');
      root.querySelectorAll('[data-cam]').forEach((bt) => { bt.classList.toggle('on', bt.dataset.cam === st.cam); bt.setAttribute('aria-selected', bt.dataset.cam === st.cam); });
      pins();
    };
    let sv = null; const save = () => { clearTimeout(sv); sv = setTimeout(() => K.persist(), 300); };
    r.addEventListener('input', () => { upd(); save(); }); upd();
    root.querySelectorAll('[data-cam]').forEach((bt) => bt.addEventListener('click', () => { st.cam = bt.dataset.cam; upd(); save(); }));
    root.querySelectorAll('[data-j]').forEach((bt) => bt.addEventListener('click', () => {
      const m = +r.value, d = +bt.dataset.j, ts = Object.keys(C.cams[st.cam].ev).map(hm).sort((x, y) => x - y);
      const nx = d > 0 ? ts.find((x) => x > m + 1) : [...ts].reverse().find((x) => x < m - 1);
      if (nx != null) { r.value = nx; upd(); save(); } else msg.textContent = d > 0 ? 'Bu kamerada daha sonra hareket yok.' : 'Bu kamerada daha önce hareket yok.';
    }));
    root.querySelectorAll('[data-m]').forEach((bt) => bt.addEventListener('click', () => {
      const k = bt.dataset.m; st.marks[k] = { t: +r.value, cam: st.cam }; pins(); K.persist();
      msg.textContent = `${NAME[k]} işareti: ${tm(+r.value)} (${st.cam === 'kasa' ? 'kasa' : 'kapı'} kamerası). İstersen başka bir ana taşıyabilirsin.`;
    }));
    let hl = 0;
    q('.b1-cam-help').addEventListener('click', () => { msg.textContent = 'Atlas: ' + C.hints[hl % C.hints.length]; hl++; });
    q('#b1-camok').addEventListener('click', () => {
      const miss = Object.keys(NAME).filter((k) => !st.marks[k]);
      if (miss.length) { msg.textContent = `Önce ${miss.map((k) => NAME[k]).join(', ')} işaretini koy.`; return; }
      const bad = Object.keys(NAME).find((k) => st.marks[k].cam !== C.want[k] || Math.abs(st.marks[k].t - hm(C[k])) > 1);
      if (bad) { // V4.4: Bölüm 01'de yanlış işaret puan düşürmez; Atlas neden yanlış olduğunu anlatır
        const v = st.marks[bad], ev = evAt(v.cam, v.t);
        msg.textContent = `Atlas: ${NAME[bad]} işaretin ${tm(v.t)}, ${v.cam === 'kasa' ? 'kasa' : 'kapı'} kamerası. ` + (ev ? `O anda: “${ev[1][1]}” ${bad === 'pos' ? 'Bu bir ödeme mi?' : 'Bu kişi dükkâna mı giriyor, dükkândan mı çıkıyor?'}` : 'O dakikada kayıtta hareket yok.') + ' İşareti doğru ana taşıyıp yeniden dene.';
        q('.b1-cam-marks').classList.remove('nope'); void q('.b1-cam-marks').offsetWidth; q('.b1-cam-marks').classList.add('nope');
        return;
      }
      const j = e.jobs.D1; j.read = true; K.xp(10, 'Dijital araştırma', 3); K.gain('cam', 2);
      ['cam0741', 'pos0758', 'cam0840'].forEach(learn);
      K.logEvent('Kamera kaydı tarandı: giriş 07:41, kart 07:58, çıkış 08:40.'); K.persist();
      msg.textContent = 'Zaman çizelgesi kayda geçti: 07:41 giriş · 07:58 kart satışı · 08:40 çıkış. Tablete ve Analitik Zihin’e işlendi.';
      q('#b1-camok').disabled = true;
      setTimeout(() => { K.closeModal(); mek.bark(2, 'Saatleri sen koydun. Neyi kanıtladığına Zihin’de bak.'); K.refreshAny(); K.stageToast?.(); }, 1600);
    });
  }, 'wide');
};
// Klavye: sıradaki adımı doğrudan uygula (erişilebilirlik; fare/dokunma şart değil)
function kbDo() { if (cur?.kb) { const f = cur.kb; cur.kb = null; f(); } else { const st = cur && curStep(); if (st && (st.kind === 'look')) { focusOn(zoneOf(st)); lookDone(st); } } }
// Henüz bağlanmamış türler (kullan, şifre) sonraki katmanlarda tanımlanır
mek.H = H;
mek._t = { lookDone, readDoc, complete, arm, curStep, VIS, known, learn, prompt, note, cur: () => cur, on, flyFrom, box, src, back, why, zoneOf };
})();
