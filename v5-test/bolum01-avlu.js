// ============================================================================
// Kalabalık arka avlu (Bölüm 01): listeden eşya bulma.
//  - Sahnede bakkalın ıvır zıvırı var. Listede birkaç eşya adı görünür; oyuncu sahnede onlara dokunur.
//    Bulunan eşya listeden düşer, yerine sıradaki gelir. Yanlış eşya ceza vermez.
//  - Kova: oluğun ızgarasının üstünde durur; kenara çekilmeden oluk incelemesi açılmaz (her zaman çekilebilir).
// Hikâye değişmez: hiçbir eşya yeni delil, yeni şüpheli ya da yeni bulgu vermez.
// Görseller: araclar/avlu_katman.py (sahne_avlu.webp tek parça zemin + avlu_kova.webp).
// Kayıt: s.b1.avlu = { bak: [bulunan eşyalar], kova: 1 (kenarda), ok: 1 (ödül verildi) }.
// ============================================================================
(function () {
  const b1 = window.b1, K = b1._k, Z = window.B1_ZIHIN;
  const E = () => K.E();
  const st = () => { const e = E(); e.avlu ||= {}; e.avlu.bak ||= []; return e.avlu; };
  const KOVA_IZGARA = [72.6, 62.1, 8.69, 13.99], KOVA_KENAR = [63.4, 73.2, 8.69, 13.99];
  // [sol, üst, genişlik, yükseklik] (sahnenin yüzdesi) · ad · bulununca söylenen
  const IT = {
    kova: { w: 'Kapının sağında, oluğun dibinde.', name: 'Kova', t: 'Kovayı ızgaranın üstünden çektin. Yarısına kadar yağmur suyu dolmuş. Izgara artık açıkta.' },
    gazete: { w: 'Sol altta, çöp konteynerinin dibinde.', box: [6.9, 79.9, 11.7, 10.4], name: 'Gazete destesi', t: 'İple bağlı dünkü gazeteler; bayiye geri gidecek.' },
    ekmek: { w: 'Konteynerin hemen yanında, yerde.', box: [10, 70.1, 7.2, 11.8], name: 'Ekmek poşeti', t: 'Poşette bayat ekmekler. Bakkal atmamış, ayırmış.' },
    cuval: { w: 'Kapı eşiğinin solunda.', box: [37.7, 60.4, 9.2, 17.4], name: 'Çuval', t: 'Ağır bir çuval kuru fasulye. Ağzı dikili.' },
    karton: { w: 'Pencerenin altında, üst üste.', box: [13.4, 47.9, 12.4, 28.5], name: 'Karton koliler', t: 'Islak, boş koliler. Dokununca arkasından bir kedi fırlayıp kaçtı.' },
    meyvekasa: { w: 'Kolilerin sağında, tenekelerin arkasında.', box: [26.4, 54.4, 11.6, 12.5], name: 'Meyve kasası', t: 'Boş bir tahta meyve kasası; dibinde çürük yapraklar.' },
    teneke: { w: 'Kolilerin önünde, yerde.', box: [22.8, 67.4, 15.6, 11.8], name: 'Yağ tenekeleri', t: 'Boş, paslı zeytinyağı tenekeleri. Aylardır burada.' },
    supurge: { w: 'Oluğun solunda, duvara dayalı.', box: [65.5, 41, 3.9, 32.6], name: 'Süpürge', t: 'Saplı süpürge duvara dayalı.' },
    paspas: { w: 'Süpürgenin hemen yanında.', box: [69.4, 41, 4, 32.6], name: 'Paspas', t: 'Paspasın sapı yosun tutmuş.' },
    bisiklet: { w: 'Sağda, kasaların önünde.', box: [80.1, 44.7, 3.5, 27.5], name: 'Bisiklet', t: 'Zinciri olmayan, paslı bir bisiklet.' },
    beyazposet: { w: 'Bisikletin dibinde.', box: [80.1, 60, 6.2, 15.3], name: 'Beyaz çöp poşeti', t: 'Poşette boş pet şişeler; tıngırdıyor.' },
    tup: { w: 'Sağda, kasaların önünde; gri ve iri.', box: [85.3, 58.3, 7.4, 22.2], name: 'Tüp', t: 'Dolu bir tüp. Kımıldamıyor bile.' },
    sise: { w: 'En sağda, kasanın içinde.', box: [92.8, 61.1, 7.2, 12.5], name: 'Boş şişeler', t: 'Depozitolu boş şişeler; toptancıya gidecek.' },
    sandalye: { w: 'Sağ alt köşede, devrilmiş.', box: [82.8, 74.3, 17.2, 25.7], name: 'Devrik sandalye', t: 'Kırık bir sandalye; devrileli çok olmuş.' },
    lamba: { w: 'Kapının tam üstünde.', box: [50, 0.7, 7.2, 12.8], name: 'Duvar lambası', t: 'Kapının üstündeki lamba yanıyor.' },
    askilik: { w: 'Pencerenin ardında, solda.', box: [18, 19.4, 4.7, 11.1], name: 'Askılık', t: 'Pencerenin ardında boş bir askılık.' },
    kule: { w: 'Sağ üstte, duvarın ardında, uzakta.', box: [79.1, 0, 4.1, 15.3], name: 'Galata Kulesi', t: 'Yağmurun ardında Galata Kulesi.' },
    parmaklik: { w: 'Sağ üstte, duvarın üstünde.', box: [88.3, 6.9, 11.7, 15.3], name: 'Demir parmaklık', t: 'Duvarın üstünde sivri uçlu demir parmaklık.' },
  };
  // Sıra sabit: herkes aynı listeyi görür (kova en başta, çünkü oluğun önünü o kapatıyor)
  const ORDER = ['kova', 'gazete', 'lamba', 'tup', 'askilik', 'cuval', 'bisiklet', 'ekmek', 'kule', 'meyvekasa', 'paspas', 'sandalye', 'teneke', 'beyazposet', 'supurge', 'karton', 'sise', 'parmaklik'];
  const ALL = ORDER;
  const SHOW = () => (matchMedia('(max-width:700px)').matches ? 4 : 6);
  const BLOCK = 'Izgaranın üstünde bir kova duruyor. Önce kovayı kenara çek.';
  const has = (k) => E().ev.includes(k);
  const kovaOn = () => !st().kova && Z.stepOf(E(), 'oluk') === 0 && !has('belge');
  const boxOf = (id) => (id === 'kova' ? (kovaOn() ? KOVA_IZGARA : KOVA_KENAR) : IT[id].box);
  const pos = (b) => `left:${b[0]}%;top:${b[1]}%;width:${b[2]}%;height:${b[3]}%`;
  const on = () => E()?.area === 'avlu';
  const found = () => st().bak.filter((x) => ALL.includes(x)).length;
  const done = () => found() >= ALL.length;
  const wanted = () => ORDER.filter((id) => !st().bak.includes(id)).slice(0, SHOW());

  function layers() {
    if (!on()) return '';
    return `<img class="avl-img${kovaOn() ? '' : ' moved'}" data-avl="kova" src="bolum01/avlu_kova.webp" alt="" draggable="false" style="${pos(boxOf('kova'))}">`;
  }
  function hits() {
    if (!on()) return '';
    return ALL.map((id) => `<button class="avl-hit${st().bak.includes(id) ? ' seen' : ''}" data-avl="${id}" style="${pos(boxOf(id))}" aria-label="${K.esc(IT[id].name)}"></button>`).join('');
  }
  function listHtml() {
    if (done()) return `<b>Avluda bul</b><span class="avl-n">${ALL.length}/${ALL.length} ✓</span><p class="avl-done">Hepsini buldun.</p>`;
    return `<b>Avluda bul</b><span class="avl-n">${found()}/${ALL.length}</span><ul>${wanted().map((id) => `<li><button type="button" data-avl="${id}" title="Nerede?">${K.esc(IT[id].name)}</button></li>`).join('')}</ul><small>Bulamadığın ada dokun.</small>`;
  }
  const ui = () => (on() ? `<div class="avl-list avl-count${done() ? ' ok' : ''}" role="status" aria-live="polite">${listHtml()}</div>` : '');
  function refresh() { const c = document.querySelector('.avl-list'); if (c) { c.innerHTML = listHtml(); c.classList.toggle('ok', done()); } }

  function say(t, b) { const d = b1.depo; if (d?.say) d.say(t, b ? [b[0] + b[2] / 2, b[1] + b[3] / 2] : null); else K.toast(t); }
  function moveKova() {
    const im = document.querySelector('.avl-img[data-avl="kova"]'), bt = document.querySelector('.avl-hit[data-avl="kova"]');
    [im, bt].forEach((el) => { if (el) el.style.cssText = pos(KOVA_KENAR); });
    im?.classList.add('moved');
  }
  function mark(id) {
    const d = st(); if (d.bak.includes(id)) return false;
    d.bak.push(id);
    document.querySelector(`.avl-hit[data-avl="${id}"]`)?.classList.add('seen');
    const li = document.querySelector(`.avl-list [data-avl="${id}"]`)?.closest('li');
    if (li) li.classList.add('got');
    GA.audio?.sfx?.('bulundu');
    if (done() && !d.ok) {
      d.ok = 1; K.xp(10, 'Gözlem', 1); K.toast('Avludaki eşyaları buldun · Gözlem +1');
      setTimeout(() => b1.mek?.bark(1, 'Çoğu bakkalın ıvır zıvırı. Asıl soru hâlâ aynı: bu sabah burada ne oldu?'), 900);
    }
    setTimeout(refresh, li ? 450 : 0);
    return true;
  }
  function tap(id) {
    if (!on() || !ALL.includes(id)) return;
    const d = st(), b = boxOf(id);
    if (id === 'kova') { // kova her zaman çekilebilir (oluğun önünü açar)
      const was = kovaOn(); d.kova = 1; if (was) moveKova();
      mark('kova'); K.persist(); say(was ? IT.kova.t : 'Kova kenarda duruyor; içinde yağmur suyu.', b); return;
    }
    if (d.bak.includes(id)) { say(`${IT[id].name}: bunu zaten buldun.`, b); return; }
    if (!wanted().includes(id)) { GA.audio?.sfx?.('tik'); say(`${IT[id].name}. Şu an listede bu yok.`, b); return; }
    mark(id); K.persist(); say(IT[id].t, b);
  }
  // İpucu: listedeki ada dokununca Defne yerini sözle tarif eder (daire, ok ya da ceza yok); eşya ekran dışındaysa sahne o yöne kayar
  function hint(id) {
    if (!on() || !IT[id] || st().bak.includes(id)) return;
    const el = document.querySelector(`.avl-hit[data-avl="${id}"]`), sc = document.getElementById('b1-stage'), b = boxOf(id);
    if (el && sc && b1.panToX) {
      const r = el.getBoundingClientRect(), W = sc.getBoundingClientRect(), c = r.left + r.width / 2;
      if (c < W.left + 30 || c > W.right - 30) b1.panToX((b[0] + b[2] / 2) / 100);
    }
    say(`${IT[id].name}: ${IT[id].w}`, null);
  }
  // Oluk incelemesi ve fener taraması kovaya takılır
  const blocks = (id) => on() && id === 'oluk' && kovaOn();
  function blocked(id) { if (!blocks(id)) return false; say(BLOCK, KOVA_IZGARA); GA.audio?.sfx?.('tik'); return true; }
  function bind() {
    if (!on()) return;
    document.querySelector('.avl-list')?.addEventListener('click', (ev) => { const b = ev.target.closest('[data-avl]'); if (b) { ev.stopPropagation(); hint(b.dataset.avl); } });
    let pd = null, panned = 0;
    const w = document.getElementById('e1-world'); if (!w) return;
    w.querySelectorAll('.avl-hit').forEach((bt) => {
      bt.addEventListener('pointerdown', (ev) => { pd = [ev.clientX, ev.clientY]; });
      bt.addEventListener('pointerup', (ev) => { if (pd && Math.hypot(ev.clientX - pd[0], ev.clientY - pd[1]) > 8) panned = Date.now(); pd = null; });
      bt.addEventListener('click', (ev) => { ev.stopPropagation(); if (Date.now() - panned < 350) return; if (b1.depo?.mode?.() && b1.depo.mode() !== 'el') return; tap(bt.dataset.avl); });
    });
  }
  b1.avlu = { layers, hits, ui, bind, tap, hint, blocks, blocked, done, wanted, BLOCK, ids: ALL };
})();
