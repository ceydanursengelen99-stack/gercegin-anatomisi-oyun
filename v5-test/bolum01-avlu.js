// ============================================================================
// Kalabalık arka avlu (Bölüm 01): bakkalın ıvır zıvırı arasında arama.
//  - Gazete desteleri, ekmek poşeti, çuval: kaldırılıp altına bakılır (yerine bırakılır).
//  - Kova: oluğun ızgarasının üstünde durur; kenara çekilmeden oluk incelemesi açılmaz.
//  - Yerinden oynamayan eşyalar (kartonlar, kasa, tenekeler, tüp, bisiklet ...) dokunulunca anlatılır.
// Hikâye değişmez: hiçbir eşya yeni delil, yeni şüpheli ya da yeni bulgu vermez.
// Görseller: araclar/avlu_katman.py (sahne_avlu.webp zemini + avlu_<eşya>.webp katmanları).
// Kayıt: s.b1.avlu = { bak: [aranan eşyalar], kova: 1 (kenarda), ok: 1 (ödül verildi) }.
// ============================================================================
(function () {
  const b1 = window.b1, K = b1._k, Z = window.B1_ZIHIN;
  const E = () => K.E();
  const st = () => { const e = E(); e.avlu ||= {}; e.avlu.bak ||= []; return e.avlu; };
  // Kaldırılabilen eşyalar: [sol, üst, genişlik, yükseklik] (sahnenin yüzdesi)
  const KOVA_IZGARA = [72.6, 62.1, 8.69, 13.99], KOVA_KENAR = [63.4, 73.2, 8.69, 13.99];
  const MOV = {
    gazete1: { box: [4.5, 86.4, 14.06, 12.22], name: 'Gazete destesi', t: 'İple bağlı bir deste gazete: dünün, 17 Mart’ın gazeteleri. Bayiye geri gidecek. Altında ıslak taştan başka bir şey yok.' },
    gazete2: { box: [19.2, 84.8, 13.09, 11.74], name: 'Gazete destesi', t: 'İkinci gazete destesi de dünün. Islanmış ama ipi çözülmemiş.' },
    posetek: { box: [6.8, 69.3, 8.2, 12.29], name: 'Ekmek poşeti', t: 'Poşette bayat ekmekler. Bakkal atmamış, ayırmış.' },
    cuval: { box: [37.07, 60.35, 10.12, 18.82], name: 'Çuval', t: 'Ağır bir çuval kuru fasulye. Ağzı dikili; açılmamış.' },
    kova: { name: 'Kova', t: 'Kovayı ızgaranın üstünden çektin. Yarısına kadar yağmur suyu dolmuş. Izgara artık açıkta.', t2: 'Kova kenarda duruyor; içinde yağmur suyu.' },
  };
  // Yerinden oynamayan eşyalar: yalnız dokunma alanı
  const FIX = {
    kartonlar: { box: [13.6, 48, 12, 28], name: 'Islak kartonlar', t: 'Islak, boş kartonlar. Dokununca arkasından bir kedi fırlayıp duvarın üstünden kaçtı.' },
    tahtakasa: { box: [26.8, 54.4, 11.4, 11.8], name: 'Tahta kasa', t: 'Boş bir meyve kasası; dibinde birkaç çürük yaprak.' },
    tenekeler: { box: [23, 67, 9, 12.6], name: 'Tenekeler', t: 'Boş zeytinyağı tenekeleri. Paslanmışlar; burada aylardır duruyorlar.' },
    kagit: { box: [29.2, 77.4, 7.4, 4.4], name: 'Kâğıt parçaları', t: 'Yağmurdan hamur olmuş peçete parçaları. Üstlerinde yazı yok.' },
    supurge: { box: [65.2, 41.5, 4.6, 32], name: 'Süpürge ve paspas', t: 'Süpürge ve paspas duvara dayalı. Sapları yosun tutmuş.' },
    bisiklet: { box: [80.2, 44.5, 3.6, 16], name: 'Bisiklet', t: 'Zinciri olmayan, paslı bir bisiklet. Uzun zamandır yerinden oynamamış.' },
    beyazposet: { box: [80.2, 60.6, 5.8, 14.2], name: 'Beyaz poşet', t: 'Poşette boş pet şişeler; dokununca tıngırdıyor.' },
    tup: { box: [86, 58.6, 6.6, 21.6], name: 'Tüp', t: 'Dolu bir tüp. Kımıldatamıyorsun bile.' },
    sisekasa: { box: [92.8, 61.2, 7.2, 10.2], name: 'Şişe kasası', t: 'Depozitolu boş şişeler; toptancıya geri gidecek.' },
    sandalye: { box: [84, 76, 15.5, 22.5], name: 'Devrik sandalye', t: 'Kırık bir sandalye; bir ayağı yok. Devrileli çok olmuş; altına yaprak dolmuş.' },
  };
  const ALL = [...Object.keys(MOV), ...Object.keys(FIX)];
  const BLOCK = 'Izgaranın üstünde bir kova duruyor. Önce kovayı kenara çek.';
  const has = (k) => E().ev.includes(k);
  const kovaOn = () => !st().kova && Z.stepOf(E(), 'oluk') === 0 && !has('belge');
  const kovaBox = () => (kovaOn() ? KOVA_IZGARA : KOVA_KENAR);
  const boxOf = (id) => (id === 'kova' ? kovaBox() : (MOV[id] || FIX[id]).box);
  const pos = (b) => `left:${b[0]}%;top:${b[1]}%;width:${b[2]}%;height:${b[3]}%`;
  const on = () => E()?.area === 'avlu';
  const found = () => st().bak.filter((x) => ALL.includes(x)).length;
  const done = () => found() >= ALL.length;
  const countTxt = () => (done() ? 'Avlu arandı ✓' : `Avlu araması ${found()}/${ALL.length}`);

  function layers() {
    if (!on()) return '';
    return Object.keys(MOV).map((id) => `<img class="avl-img${id === 'kova' && !kovaOn() ? ' moved' : ''}" data-avl="${id}" src="bolum01/avlu_${id}.webp" alt="" draggable="false" style="${pos(boxOf(id))}">`).join('');
  }
  function hits() {
    if (!on()) return '';
    const d = st();
    return ALL.map((id) => { const x = MOV[id] || FIX[id]; return `<button class="avl-hit${d.bak.includes(id) ? ' seen' : ''}" data-avl="${id}" style="${pos(boxOf(id))}" aria-label="${K.esc(x.name)}"></button>`; }).join('');
  }
  const ui = () => (on() ? `<div class="avl-count${done() ? ' ok' : ''}" role="status">${countTxt()}</div>` : '');

  function say(t, b) { const d = b1.depo; if (d?.say) d.say(t, b ? [b[0] + b[2] / 2, b[1] + b[3] / 2] : null); else K.toast(t); }
  function moveKova() {
    const im = document.querySelector('.avl-img[data-avl="kova"]'), bt = document.querySelector('.avl-hit[data-avl="kova"]');
    [im, bt].forEach((el) => { if (el) el.style.cssText = pos(KOVA_KENAR); });
    im?.classList.add('moved');
  }
  function tap(id) {
    if (!on() || !ALL.includes(id)) return;
    const d = st(), first = !d.bak.includes(id), b = boxOf(id);
    let t;
    if (id === 'kova') {
      if (kovaOn()) { d.kova = 1; moveKova(); t = MOV.kova.t; } else { d.kova = 1; t = MOV.kova.t2; }
      GA.audio?.sfx?.('tik');
    } else {
      const im = document.querySelector(`.avl-img[data-avl="${id}"]`);
      if (im) { im.classList.remove('lift'); void im.offsetWidth; im.classList.add('lift'); setTimeout(() => im.classList.remove('lift'), 1400); }
      t = (MOV[id] || FIX[id]).t;
      if (!first) t = 'Buraya zaten baktın. ' + t;
      GA.audio?.sfx?.('tik');
    }
    if (first) d.bak.push(id);
    document.querySelector(`.avl-hit[data-avl="${id}"]`)?.classList.add('seen');
    if (first && done() && !d.ok) {
      d.ok = 1; K.xp(10, 'Gözlem', 1);
      K.toast('Avlu arandı · Gözlem +1');
      setTimeout(() => b1.mek?.bark(1, 'Çoğu bakkalın ıvır zıvırı. Asıl soru hâlâ aynı: bu sabah burada ne oldu?'), 900);
    }
    K.persist();
    const c = document.querySelector('.avl-count'); if (c) { c.textContent = countTxt(); c.classList.toggle('ok', done()); }
    say(t, b);
  }
  // Oluk incelemesi ve fener taraması kovaya takılır
  const blocks = (id) => on() && id === 'oluk' && kovaOn();
  function blocked(id) { if (!blocks(id)) return false; say(BLOCK, KOVA_IZGARA); GA.audio?.sfx?.('tik'); return true; }
  function bind() {
    if (!on()) return;
    let pd = null, panned = 0;
    const w = document.getElementById('e1-world'); if (!w) return;
    w.querySelectorAll('.avl-hit').forEach((bt) => {
      bt.addEventListener('pointerdown', (ev) => { pd = [ev.clientX, ev.clientY]; });
      bt.addEventListener('pointerup', (ev) => { if (pd && Math.hypot(ev.clientX - pd[0], ev.clientY - pd[1]) > 8) panned = Date.now(); pd = null; });
      bt.addEventListener('click', (ev) => { ev.stopPropagation(); if (Date.now() - panned < 350) return; if (b1.depo?.mode?.() && b1.depo.mode() !== 'el') return; tap(bt.dataset.avl); });
    });
  }
  b1.avlu = { layers, hits, ui, bind, tap, blocks, blocked, done, BLOCK, ids: ALL };
})();
