// ============================================================================
// Kalabalık arka avlu (Bölüm 01): süreli eşya bulma.
//  - Avluya ilk girişte arama duyurulur: 14 eşya, aynı anda 6'sı alttaki şeritte. Süre 3 dakika.
//  - Bulunan eşya sahneden kalkar (altında eski, boş avlunun aynı pikselleri var). Sıradaki ad şeride gelir.
//  - Süre dolarsa eşyalar yerine döner, arama baştan başlar. Ceza yok.
//  - Arama bitmeden avludaki deliller incelenemez, araçlar kapalıdır; dokununca delil olduğu söylenmez.
//  - Arama bitince avlu boşalır; kapı eşiğinin önündeki sürükleme izi açıkta kalır.
// Hikâye değişmez: eşyaların hiçbiri delil, şüpheli ya da bulgu değildir.
// Görseller: araclar/avlu_esyalar.py (sahne_avlu.webp boş zemin + avlu_e_<id>.webp eşya katmanları).
// Kayıt: s.b1.avlu = { bak: [bulunan], on: 1 (arama sürüyor), left: kalan sn, ok: 1 (arama bitti), kova: 1 }.
// ============================================================================
(function () {
  const b1 = window.b1, K = b1._k, Z = window.B1_ZIHIN;
  const E = () => K.E();
  const st = () => { const e = E(); e.avlu ||= {}; e.avlu.bak ||= []; return e.avlu; };
  const SURE = 180, IPUCU_SN = 10;
  // Katman konumları (sahnenin yüzdesi; araclar/avlu_esyalar.py çıktısı) · ad · bulununca söylenen
  const IT = {
    karton: { box: [12.5, 47.57, 13.59, 28.54], w: 'Pencerenin altında, üst üste.', name: 'Karton koliler', t: 'Islak, boş koliler. Kaldırınca arkasından bir kedi fırlayıp kaçtı.' },
    meyvekasa: { box: [25.47, 53.19, 13.28, 13.61], w: 'Kolilerin sağında, tenekelerin üstünde.', name: 'Meyve kasası', t: 'Boş bir tahta meyve kasası; dibinde çürük yapraklar.' },
    teneke: { box: [22.19, 66.39, 17.27, 14.1], w: 'Kolilerin önünde, yerde.', name: 'Yağ tenekeleri', t: 'Boş, paslı zeytinyağı tenekeleri.' },
    cuval: { box: [37.89, 59.38, 9.41, 19.93], w: 'Kapı eşiğinin solunda.', name: 'Çuval', t: 'Ağır bir çuval kuru fasulye. Ağzı dikili.' },
    ekmek: { box: [9.3, 69.17, 8.67, 11.67], w: 'Konteynerin hemen yanında, yerde.', name: 'Ekmek poşeti', t: 'Poşette bayat ekmekler.' },
    gazete: { box: [6.29, 74.86, 23.67, 16.25], w: 'Sol altta, konteynerin dibinde.', name: 'Gazeteler', t: 'İple bağlı dünkü gazeteler; bayiye geri gidecek.' },
    supurge: { box: [65.08, 41, 4.65, 33.9], w: 'Oluğun solunda, duvara dayalı.', name: 'Süpürge', t: 'Saplı süpürge.' },
    paspas: { box: [69.1, 40.56, 4.61, 33.96], w: 'Süpürgenin hemen yanında.', name: 'Paspas', t: 'Paspasın sapı yosun tutmuş.' },
    bisiklet: { box: [74.61, 44.31, 9.22, 28.96], w: 'Sağda, kasaların önünde.', name: 'Bisiklet', t: 'Zinciri olmayan, paslı bir bisiklet.' },
    beyazposet: { box: [79.49, 58.82, 6.84, 17.5], w: 'Bisikletin dibinde.', name: 'Beyaz çöp poşeti', t: 'Poşette boş pet şişeler.' },
    sise: { box: [93.12, 59.79, 6.88, 13.19], w: 'En sağda, kasanın içinde.', name: 'Boş şişeler', t: 'Depozitolu boş şişeler.' },
    tup: { box: [84.69, 57.99, 8.67, 16.94], w: 'Sağda, kasaların önünde; gri ve iri.', name: 'Tüp', t: 'Dolu bir tüp; kenara yuvarladın.' },
    sandalye: { box: [81.48, 72.57, 18.52, 27.43], w: 'Sağ alt köşede, devrilmiş.', name: 'Devrik sandalye', t: 'Kırık bir sandalye.' },
    kova: { box: [72.93, 75.76, 10.04, 15.9], w: 'Kapının sağında, oluğun ızgarasının üstünde.', name: 'Kova', t: 'Kovayı ızgaranın üstünden kaldırdın. Izgara artık açıkta.' },
  };
  // Çizim sırası arkadan öne (araclar/avlu_esyalar.py ile aynı)
  const Z_ORDER = ['karton', 'meyvekasa', 'teneke', 'cuval', 'ekmek', 'gazete', 'supurge', 'paspas', 'bisiklet', 'beyazposet', 'sise', 'tup', 'sandalye', 'kova'];
  // Liste sırası sabit: herkes aynı listeyi görür
  const ORDER = ['kova', 'gazete', 'tup', 'cuval', 'bisiklet', 'ekmek', 'meyvekasa', 'paspas', 'sandalye', 'teneke', 'beyazposet', 'supurge', 'karton', 'sise'];
  const ALL = ORDER, SHOW = 6;
    const has = (k) => E().ev.includes(k);
  const on = () => E()?.area === 'avlu';
  const found = () => st().bak.filter((x) => ALL.includes(x)).length;
  const done = () => found() >= ALL.length;
  const passed = () => !!st().ok || done();
  const running = () => !passed() && !!st().on;
  const wanted = () => ORDER.filter((id) => !st().bak.includes(id)).slice(0, SHOW);
  const kovaOn = () => !st().bak.includes('kova') && !st().kova && Z.stepOf(E(), 'oluk') === 0 && !has('belge');
  const pos = (b) => `left:${b[0]}%;top:${b[1]}%;width:${b[2]}%;height:${b[3]}%`;
  const fmt = (n) => `${Math.floor(n / 60)}:${String(Math.max(0, n) % 60).padStart(2, '0')}`;
  const left = () => { const d = st(); if (typeof d.left !== 'number') d.left = SURE; return d.left; };

  function layers() {
    if (!on()) return '';
    const d = st(), gone = (id) => passed() || d.bak.includes(id) || (id === 'kova' && !kovaOn());
    return Z_ORDER.map((id) => `<img class="avl-e${gone(id) ? ' gone' : ''}" data-e="${id}" src="bolum01/avlu_e_${id}.webp" alt="" draggable="false" style="${pos(IT[id].box)}">`).join('')
;
  }
  function hits() {
    if (!on() || passed()) return '';
    return Z_ORDER.filter((id) => !st().bak.includes(id)).map((id) => `<button class="avl-hit" data-avl="${id}" style="${pos(IT[id].box)}" aria-label="${K.esc(IT[id].name)}"></button>`).join('');
  }
  function stripHtml() {
    const d = st();
    if (passed()) return '';
    if (!d.on) {
      const again = d.left === 0;
      return `<div class="avl-intro" role="dialog" aria-label="Avlu araması"><b>${again ? 'Süre doldu' : 'Avlu araması'}</b>
        <p>${again ? 'Eşyalar yerine kondu; arama baştan başlıyor.' : 'Önce avluyu boşalt. Altta aynı anda altı eşyanın adı görünür; bulduğunu sahneden kaldırırsın, sıradaki ad gelir.'}</p>
        <p class="avl-rule"><span>14 eşya</span><span>Süre ${fmt(SURE)}</span><span>Süre dolarsa baştan</span></p>
        <p class="avl-note">Arama bitmeden avludaki izler incelenemez. Bir ada dokunursan Defne yerini tarif eder (−${IPUCU_SN} sn).</p>
        <button type="button" class="e1-primary" data-avl-start>${again ? 'Yeniden başla' : 'Aramayı başlat'}</button></div>`;
    }
    return `<div class="avl-strip" role="status" aria-live="polite"><span class="avl-time${left() <= 30 ? ' low' : ''}" title="Kalan süre">${fmt(left())}</span><ul>${wanted().map((id) => `<li><button type="button" data-avl="${id}" title="Nerede? (−${IPUCU_SN} sn)">${K.esc(IT[id].name)}</button></li>`).join('')}</ul><span class="avl-n">${found()}/${ALL.length}</span></div>`;
  }
  const ui = () => (on() && !passed() ? `<div class="avl-list">${stripHtml()}</div>` : '');
  function refresh() { const c = document.querySelector('.avl-list'); if (c) c.innerHTML = stripHtml(); }

  function say(t, b) { const d = b1.depo; if (d?.say) d.say(t, b ? [b[0] + b[2] / 2, b[1] + b[3] / 2] : null); else K.toast(t); }
  function start() {
    const d = st();
    if (passed()) return;
    d.on = 1; d.left = SURE; d.bak = []; d.t0 = Date.now();
    if (!kovaOn() && !d.kova) d.kova = 1;
    if (d.kova) d.bak.push('kova'); // ızgaradaki kova daha önce kaldırıldıysa listede bulunmuş sayılır
    K.persist(); b1.rerender?.() || K.render?.();
    say('Süre başladı. Alttaki adları sahnede bul.', null);
  }
  function finish() {
    const d = st(); d.ok = 1; d.on = 0;
    K.xp(10, 'Gözlem', 1); K.toast('Avluyu boşalttın · Gözlem +1'); K.persist();
    GA.audio?.sfx?.('bulmaca_tamam');
    K.render?.();
    setTimeout(() => b1.mek?.bark(1, 'Avlu boşaldı. Artık zemin açıkta; izleri kendin oku. Fener karanlığı, büyüteç küçük ayrıntıyı gösterir.'), 700);
  }
  function timeUp() {
    const d = st(); d.on = 0; d.left = 0; d.bak = []; if (!(Z.stepOf(E(), 'oluk') > 0 || has('belge'))) d.kova = 0;
    K.persist(); GA.audio?.sfx?.('yanlis'); K.render?.();
    say('Süre doldu. Eşyalar yerine kondu.', null);
  }
  function mark(id) {
    const d = st(); if (d.bak.includes(id)) return false;
    d.bak.push(id); if (id === 'kova') d.kova = 1;
    document.querySelector(`.avl-e[data-e="${id}"]`)?.classList.add('gone');
    document.querySelector(`.avl-hit[data-avl="${id}"]`)?.remove();
    const li = document.querySelector(`.avl-list [data-avl="${id}"]`)?.closest('li');
    if (li) li.classList.add('got');
    GA.audio?.sfx?.('bulundu');
    K.persist();
    if (done()) { setTimeout(finish, 500); return true; }
    setTimeout(refresh, li ? 400 : 0);
    return true;
  }
  function tap(id) {
    if (!on() || !ALL.includes(id) || passed()) return;
    if (!st().on) { say('Önce aramayı başlat.', null); return; }
    const d = st(), b = IT[id].box;
    if (d.bak.includes(id)) return;
    if (!wanted().includes(id)) { GA.audio?.sfx?.('tik'); say(`${IT[id].name}. Şu an listede bu yok.`, b); return; }
    mark(id); say(IT[id].t, b);
  }
  // İpucu: listedeki ada dokununca Defne yerini sözle tarif eder (daire ya da ok yok); süreden düşer
  function hint(id) {
    if (!on() || !IT[id] || st().bak.includes(id) || !running()) return;
    const d = st(); d.left = Math.max(1, left() - IPUCU_SN); refresh(); K.persist();
    const el = document.querySelector(`.avl-hit[data-avl="${id}"]`), sc = document.getElementById('b1-stage'), b = IT[id].box;
    if (el && sc && b1.panToX) {
      const r = el.getBoundingClientRect(), W = sc.getBoundingClientRect(), c = r.left + r.width / 2;
      if (c < W.left + 30 || c > W.right - 30) b1.panToX((b[0] + b[2] / 2) / 100);
    }
    say(`${IT[id].name}: ${IT[id].w} (−${IPUCU_SN} sn)`, null);
  }
  // Arama bitmeden avludaki deliller ve araçlar kapalı. Mesaj neyin delil olduğunu söylemez.
  const GATE = 'Önce avludaki aramayı bitir: alttaki eşyaları bul.';
  const GATE0 = 'Önce avlu aramasını başlat.';
  const blocks = (id) => on() && !passed();
  function blocked(id) {
    if (!blocks(id)) return false;
    GA.audio?.sfx?.('tik'); say(st().on ? GATE : GATE0, null); return true;
  }
  // Sayaç: yalnız avlu ekrandayken ve pencere, inceleme ya da konuşma açık değilken akar
  let tick = null;
  function clock() {
    clearInterval(tick);
    tick = setInterval(() => {
      if (!running() || !on() || page !== 'b1scene' || document.hidden) { if (!on() || page !== 'b1scene') clearInterval(tick); return; }
      if (document.querySelector('#e1-modal, #b1-ix') || GA.dlg?.active?.()) return;
      const d = st(); d.left = left() - 1;
      const t = document.querySelector('.avl-time'); if (t) { t.textContent = fmt(d.left); t.classList.toggle('low', d.left <= 30); }
      if (d.left % 10 === 0) K.persist();
      if (d.left <= 0) { clearInterval(tick); timeUp(); }
    }, 1000);
  }
  function bind() {
    if (!on()) return;
    const ls = document.querySelector('.avl-list');
    ls?.addEventListener('click', (ev) => {
      if (ev.target.closest('[data-avl-start]')) { ev.stopPropagation(); start(); return; }
      const b = ev.target.closest('[data-avl]'); if (b) { ev.stopPropagation(); hint(b.dataset.avl); }
    });
    if (running()) clock();
    let pd = null, panned = 0;
    const w = document.getElementById('e1-world'); if (!w) return;
    w.querySelectorAll('.avl-hit').forEach((bt) => {
      bt.addEventListener('pointerdown', (ev) => { pd = [ev.clientX, ev.clientY]; });
      bt.addEventListener('pointerup', (ev) => { if (pd && Math.hypot(ev.clientX - pd[0], ev.clientY - pd[1]) > 8) panned = Date.now(); pd = null; });
      bt.addEventListener('click', (ev) => { ev.stopPropagation(); if (Date.now() - panned < 350) return; tap(bt.dataset.avl); });
    });
  }
  // Test ve hata ayıklama: süreyi elle ilerletmek için
  const _tick = (n) => { const d = st(); d.left = left() - n; if (d.left <= 0) timeUp(); else refresh(); };
  b1.avlu = { layers, hits, ui, bind, tap, hint, blocks, blocked, done, passed, running, wanted, start, ids: ALL, SURE, _tick, GATE };
})();
