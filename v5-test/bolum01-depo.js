// =============================================================================
// GERÇEĞİN ANATOMİSİ · Bölüm 01 · GDD V5 · Sami'nin deposu (2.5D prototip)
// Katmanlı sahne: arka plan levhası + ayrı nesneler (şilte, yastık, battaniye, sandık, klasörler).
// Bütün katmanlar mevcut sahne_depo görselinden ayrıştırıldı (araclar/depo_*.py); yeni görsel üretilmedi.
// Oyuncu odayı kendisi arar: kaldırır, çeker, fenerle ve büyüteçle tarar. Boş aramalar boştur.
// Kanıt ve ilerleme mevcut kimliklerle tutulur (X.yatak / X.kutu / X.takvim / X.radyo / X.sandik),
// böylece görevler, Zihin ve eski kayıtlar değişmeden çalışır.
// =============================================================================
(function () {
  const K = window.b1._k, Z = window.B1_ZIHIN, X = window.B1_DATA.X;
  const E = () => K.E(), esc = K.esc, art = (k) => K.art(k) || `bolum01/${k}.webp`;
  const RM = () => matchMedia('(prefers-reduced-motion: reduce)').matches || document.body.classList.contains('ga-calm');

  // --- Yerleşim (sahnenin yüzdesi; temel görsel 2560 × 1440) -----------------
  const L = {
    silte: [0, 57.29, 32.30, 23.54], sandik: [63.87, 64.10, 30.66, 35.90], toz: [44.53, 46.53, 13.28, 10.56],
    sari: [49.53, 33.82, 1.99, 11.81], gri: [62.73, 33.82, 2.19, 11.81], mavi: [39.34, 58.82, 1.99, 11.25],
    takvim: [76, 17, 9.2, 18],
  };
  // Şilte grubunun içindeki katmanlar (grubun yüzdesi)
  const G = { yastik: [56.6, -25.7, 41.2, 38.9], battaniye: [9.31, 15.34, 60.34, 46.9], defter: [27.8, 77.6, 13.9, 18.3] };
  const CLIP = {
    silte: '0% 47.2%,10.9% 36.9%,30.2% 20.6%,39.9% 12.1%,56.8% 4.4%,99.2% 0.9%,99.9% 4.4%,99.6% 23.6%,96.7% 29.5%,84.6% 44.2%,72.6% 60.5%,64.1% 73.7%,61.1% 91.4%,56.8% 96.5%,0% 96.5%',
    yastik: '0% 63.6%,9.4% 39.4%,22.6% 7.6%,38.7% 1.5%,68% 7.6%,94.4% 18.2%,100% 30.3%,97.4% 62.1%,90% 86.4%,81.2% 89.4%,38.7% 81.8%,9.4% 74.2%',
    battaniye: '0.6% 33.3%,3.6% 14.5%,9.6% 3.8%,50.7% 0%,78.8% 4.4%,96.8% 12.6%,100% 34.6%,99.2% 69.8%,94.4% 79.2%,75.2% 97.5%,63.7% 96.2%,42.7% 86.8%,16.6% 80.5%,2.2% 76.1%,0.2% 61.6%',
  };
  // Sandık grubunun içinde teneke kutu ve kutudaki kart
  const KUTU = [36.3, 4, 22.2, 17.2], KART = [50, 42, 22, 27];
  // Dokunma bölgeleri (sahnenin yüzdesi)
  const Z_ = {
    bolme: [44.8, 47, 12.7, 9.6], raf: [32.5, 13.8, 37, 59], ocak: [79, 40, 15, 17], pencere: [5.5, 1.5, 13, 34],
  };
  // Fener ve büyüteç ile taranan bölgeler: imleç burada yeterince kalınca bulunur
  const SCAN = {
    alt: { tool: 'fener', box: [0, 80.5, 33, 14], ms: 900 },
    arka: { tool: 'fener', box: [68.6, 14, 3.4, 58], ms: 900 },
    toz: { tool: 'buyutec', box: [45.3, 53.6, 12.2, 3.6], ms: 750 },
  };
  // A2: sokak ve avluda aynı araçlar. Her taramanın bir sonucu var ama çoğu boş ya da yalnız gözlem;
  // kanıt veren tek tarama mevcut inceleme adımını tamamlar (avlu · izler · büyüteç).
  const AREA_SCAN = {
    sokak: {
      merdiven: { tool: 'buyutec', box: [53, 58, 16, 10], ms: 800, obj: 'merdiven', flag: 'merdiven', t: 'Basamak kenarlarındaki yosun bozulmamış; taşta ne kan var ne sürtünme izi.' },
      kedi: { tool: 'buyutec', box: [14, 66.5, 9, 8.5], ms: 700, obj: 'kedi', flag: 'kedi', t: 'Mama taze görünüyor, henüz şişmemiş: yakın zamanda biri burayı beslemiş olabilir.' },
      gecit: { tool: 'fener', box: [73, 46, 8, 26], ms: 900, t: 'Dar, karanlık bir aralık. Yerdeki ıslak ayak izleri birbirine karışmış.' },
      afis: { tool: 'fener', box: [16, 9, 17, 38], ms: 900, t: 'Islak afişlerin ardında taş duvardan başka bir şey yok.' },
    },
    avlu: {
      izler: { tool: 'buyutec', box: [46, 77, 18, 7.5], ms: 800, obj: 'izler', flag: 'surukleme', step: ['izler', 'bak'], dlg: 'izler', t: 'Çamurda iki paralel, sığ çizgi; avludan geçide doğru gidiyor.' },
      esik: { tool: 'buyutec', box: [44, 67.8, 14.5, 5], ms: 800, obj: 'esik', t: 'Eşiğin köşesinde yağmurun tam silemediği koyu bir iz. Ne olduğu çıplak gözle anlaşılmıyor.' },
      oluk: { tool: 'fener', box: [70, 55, 10, 18], ms: 900, obj: 'oluk', t: 'Izgaranın dibinde ıslak kâğıt parçaları sıkışmış. Izgarayı kaldırmak gerek.' },
      birikinti: { tool: 'fener', box: [29, 83, 11, 8], ms: 900, obj: 'birikinti', t: 'Işık bulanık suyun dibine inmiyor.' },
      cop: { tool: 'fener', box: [0, 38, 14, 50], ms: 900, t: 'Konteynerin dibi karanlık; üstteki poşetlerden başka bir şey seçilmiyor.' },
    },
  };
  const scanSet = () => (E()?.area === 'depo' ? SCAN : AREA_SCAN[E()?.area] || {});
  // Klasör içerikleri: gündelik; garanti belgeleri defterdeki “radyo, daktilo” satırını ve raftaki izi destekler
  const KLASOR = {
    sari: { t: 'Faturalar', p: ['Elektrik ve su faturaları, 2019’dan bugüne.', 'Her birinin üstünde kurşun kalemle “ödendi” ve bir tarih.', 'Sami borç bırakmayı sevmezmiş.'] },
    gri: { t: 'Garanti belgeleri', p: ['Bir radyonun garanti belgesi, 2009.', 'Bir daktilonun tamir fişi, 2014.', 'Bir ütü, bir çaydanlık. Sami her makbuzu saklamış.'] },
    mavi: { t: 'Gazete kupürleri', p: ['Beyoğlu’nun eski sinemaları üzerine kesilmiş yazılar.', 'Kenarlarına tarih düşülmüş: 1994, 1996, 1999.', 'Soruşturmayla bir ilgisi yok; bir hayatın izi.'] },
  };
  // --- Yedi fark: Rauf'un verdiği kira dosyasındaki eski oda fotoğrafı -------------------
  // Eski fotoğraf aynı katmanlardan kurulur (yeni görsel yok): yedi kontrollü değişiklik.
  // Dört fark gerçek aramaya yön verir (takvim, kutu, gri klasör, bölmedeki toz); üçü zararsız.
  // Hiçbiri inceleme adımını kendiliğinden tamamlamaz. Yedisi süre içinde bulunmadan oda aranamaz;
  // oyun sürerken yalnız sayı söylenir, farkların anlamı bitince işaretlere dokununca okunur.
  const GE = { yastik: [44, -16, 41.2, 38.9], battaniye: [30, 6, 60.34, 46.9] };
  const FARK = [
    { id: 'takvim', imp: 1, obj: 'takvim', box: [[75, 15, 11.5, 22]] },
    { id: 'kutu', imp: 1, obj: 'kutu', box: [[73, 62.5, 10, 10]] },
    { id: 'gri', imp: 1, obj: 'raflar', box: [[61.2, 32, 5.2, 15]] },
    { id: 'toz', imp: 1, obj: 'radyo', box: [[44.5, 46.5, 13.3, 10.6]] },
    { id: 'klasor', obj: 'raflar', box: [[48, 32, 5, 15], [37.8, 57, 5, 15]] },
    { id: 'yastik', obj: 'yatak', box: [[14, 49, 18, 10]] },
    { id: 'battaniye', obj: 'yatak', box: [[2, 60, 27, 13]] },
  ];
  const FSAY = {
    takvim: 'Fotoğrafta duvar boş, çivi açıkta. Takvim sonradan asılmış.',
    kutu: 'Fotoğrafta sandığın üstü boş. Bisküvi kutusu oraya sonradan konmuş.',
    gri: 'Gri klasör fotoğrafta yok; rafta boş bir yuva var. Sami onu sonradan getirmiş.',
    toz: 'Fotoğrafta bölmenin tabanı tozsuz. Şimdi tozlu, ortasında temiz bir dikdörtgen var.',
    klasor: 'Sarı ve mavi klasörün yeri değişmiş. Sami raflarını yeniden dizmiş; olayla ilgisi yok.',
    yastik: 'Yastık o zaman biraz daha ortadaymış. Önemli değil.',
    battaniye: 'Battaniye o zaman yatağın ortasında duruyormuş. Önemli değil.',
    yok: 'Burada bir fark görmüyorsun.', ilk: 'Rauf’un verdiği kira dosyasında bu odanın eski bir fotoğrafı var. Çizgiyi kaydır; değişen yere dokun.',
    ilkTel: 'Rauf’un verdiği kira dosyasında bu odanın eski bir fotoğrafı var. Düğmeyle fotoğraf ve oda arasında geç; değişen yere dokun.',
    tamam: 'Yedi farkın hepsini buldun.', sonra: 'İşaretlere dokunarak neyin değiştiğine bakabilir, sonra odayı arayabilirsin.',
    gate: 'Önce yedi farkı bul.', gate0: 'Önce karşılaştırmayı başlat: yedi farkı bul.', doldu: 'Süre doldu. Karşılaştırma baştan başlıyor.',
  };
  // Önemli farkta, ilgili arama hâlâ yapılmadıysa oyuncuya nereye bakacağı söylenir (cevap değil)
  const FNEXT = {
    takvim: () => (stepAt('takvim') >= 0 ? ' Takvime yakından bak.' : ''),
    kutu: () => (has('kimlik') ? '' : ' İçine bak.'),
    gri: () => (st().k.gri ? '' : ' İçinde ne var?'),
    toz: () => (stepAt('radyo') >= 0 ? ' Büyüteçle bak.' : ''),
  };
  const SAY = {
    yastik: 'Yastığın altı boş.', battaniye: 'Battaniyenin altında bir şey yok; katları bozulmamış.',
    silte0: 'Şilte ağır. Bir kenarından kaldırmak gerekiyor.', silte: 'Şiltenin altında, paletin üstünde bir şey var.',
    alt: 'Paletin altı boş; yalnız toz.', arka: 'Rafla duvar arasında toz ve örümcek ağından başka bir şey yok.',
    bolme: 'Rafın ortasındaki bölme boş. Tabanına yakından bakmak gerek.', toz: 'Tozda temiz bir dikdörtgen: burada radyo boyutunda bir şey durmuş.',
    tekrar: 'Burayı zaten aradın.', takvim: 'Bir bakkal takvimi. Hangi gün işaretli?', gunYok: 'O gün işaretsiz.',
    ocak: 'Tek gözlü bir gaz ocağı, temiz bir çaydanlık. Bardaklar yıkanıp kurumaya bırakılmış.',
    pencere: 'Demir parmaklıklı pencereden Galata Kulesi görünüyor.', raf: 'Klasör sırtları renklerine göre dizilmiş. Bazılarını çekip bakabilirsin.',
    fenerIlk: 'Feneri karanlık yerlerde gezdir. Işığı bir yerde tutarsan ayrıntı seçilir.',
    buyutecIlk: 'Büyüteci yüzeyin üstünde gezdir; bir yerde tutarsan inceden incele.',
    kart: 'Yağlı kâğıdın altından plastik bir kartın köşesi görünüyor.',
  };

  // --- Durum (kayıtta: E().depo) ------------------------------------------------
  const D0 = () => ({ y: 0, b: 0, s: 0, a: 0, r: 0, k: {}, p: null, f: [] });
  const st = () => { const e = E(); if (!e.depo || typeof e.depo !== 'object') e.depo = D0(); return e.depo; };
  const has = (ev) => (E().ev || []).includes(ev);
  const stepAt = (id) => Z.stepOf(E(), id);
  const ff = () => { const d = st(); if (!Array.isArray(d.f)) d.f = []; return d.f; };
  const fotoOk = () => !!K.flag('kira');
  // Süreli yedi fark: depoda kira dosyası alınmış ve farklar bitmemişse oda kilitli
  const FSURE = 120;
  const fdone = () => !!st().fx;
  const gated = () => E()?.area === 'depo' && fotoOk() && !fdone();
  const frun = () => gated() && !!st().fon;
  const fleft = () => { const d = st(); if (typeof d.fleft !== 'number') d.fleft = FSURE; return d.fleft; };
  const fmt = (n) => `${Math.floor(Math.max(0, n) / 60)}:${String(Math.max(0, n) % 60).padStart(2, '0')}`;
  const phone = () => matchMedia('(max-width: 700px)').matches;
  let cut = 50;
  let mode = 'el', focus = null, ptr = null, dwell = {}, sayT = 0, lifted = null, lastPx = 0;
  let toolsOpen = false; // telefonda araç listesi açık mı

  const box = (b) => `left:${b[0]}%;top:${b[1]}%;width:${b[2]}%;height:${b[3]}%`;
  const inBox = (p, b) => p && p[0] >= b[0] && p[0] <= b[0] + b[2] && p[1] >= b[1] && p[1] <= b[1] + b[3];
  const $ = (s) => document.querySelector(s);
  const world = () => $('#e1-world');
  const active = () => page === 'b1scene' && !!$('#e1-world.dp-world') && (E()?.area === 'depo' ? !!$('#e1-world .dp-layers') : !!AREA_SCAN[E()?.area]);

  // --- Görünüm -----------------------------------------------------------------
  function layers() {
    const d = st(), e = E();
    const defterIn = !has('defter');
    const kartIn = !has('kimlik');
    const kl = (k) => `<button class="dp-klasor${d.p === k ? ' out' : ''}${d.k[k] ? ' seen' : ''}" data-dp="klasor:${k}" style="${box(L[k])}" aria-label="${esc(KLASOR[k].t)} klasörü"><img src="${art('depo_klasor_' + k)}" alt="" draggable="false"></button>`;
    // Takvim günleri: Mart 2026 (1 Mart pazar). Hücreler takvim görselinin yüzdesinde
    const cols = [24.1, 31.6, 39.1, 46.8, 54.5, 62.3, 70.0], rows = [58.0, 64.2, 70.4, 76.6, 82.8, 89.0];
    const days = []; for (let n = 1; n <= 31; n++) { const i = n + 5, r = Math.floor(i / 7), c = i % 7; days.push(`<button class="dp-gun" data-dp="gun:${n}" style="left:${cols[c] - 3.6}%;top:${rows[r] - 3}%;width:7.2%;height:6%" aria-label="${n} Mart" tabindex="${focus === 'takvim' ? 0 : -1}"></button>`); }
    return `<div class="dp-layers">
      <img class="e1-bg dp-plate" src="${art('depo_levha')}" alt="Hamam Han, Depo B-7" draggable="false">
      <img class="dp-toz" src="${art('depo_toz')}" alt="" style="${box(L.toz)}" draggable="false">
      <button class="dp-zone" data-dp="raf" style="${box(Z_.raf)}" aria-label="Klasör rafları"></button>
      <button class="dp-zone" data-dp="bolme" style="${box(Z_.bolme)}" aria-label="Raftaki boş bölme"></button>
      <button class="dp-zone" data-dp="ocak" style="${box(Z_.ocak)}" aria-label="Gaz ocağı"></button>
      <button class="dp-zone" data-dp="pencere" style="${box(Z_.pencere)}" aria-label="Pencere"></button>
      ${kl('sari')}${kl('gri')}${kl('mavi')}
      <div class="dp-takvim${focus === 'takvim' ? ' on' : ''}" style="${box(L.takvim)}"><img src="${art('nesne_takvim')}" alt="" draggable="false"><button class="dp-tk" data-dp="takvim" aria-label="Duvar takvimi"></button>${days.join('')}</div>
      <div class="dp-g dp-bed" data-d="1" style="${box(L.silte)}">
        ${defterIn ? `<button class="dp-defter${d.s ? ' on' : ''}" data-dp="defter" style="${box(G.defter)}" aria-label="Paletin üstündeki defter" ${d.s ? '' : 'tabindex="-1" aria-hidden="true"'}><img src="${art('nesne_o_defter')}" alt="" draggable="false"></button>` : ''}
        <div class="dp-silte${d.s ? ' up' : ''}"><img src="${art('depo_silte')}" alt="" draggable="false"><button class="dp-hit" data-dp="silte" style="clip-path:polygon(${CLIP.silte})" aria-label="Şilte"></button>
          <div class="dp-obj dp-battaniye" style="${box(G.battaniye)}"><img src="${art('depo_battaniye')}" alt="" draggable="false"><button class="dp-hit" data-dp="battaniye" style="clip-path:polygon(${CLIP.battaniye})" aria-label="Battaniye"></button></div>
          <div class="dp-obj dp-yastik" style="${box(G.yastik)}"><img src="${art('depo_yastik')}" alt="" draggable="false"><button class="dp-hit" data-dp="yastik" style="clip-path:polygon(${CLIP.yastik})" aria-label="Yastık"></button></div>
        </div>
      </div>
      <div class="dp-g dp-chest" data-d="1.7" style="${box(L.sandik)}">
        <img src="${art('depo_sandik')}" alt="" draggable="false"><button class="dp-hit" data-dp="sandik" aria-label="Kilitli sandık" style="clip-path:polygon(0% 18%,30% 0%,88% 4%,100% 14%,99% 79%,67% 100%,8% 82%,0% 79%)"></button>
        <div class="dp-kutu" style="${box(KUTU)}"><img src="${art('nesne_kutu')}" alt="" draggable="false"><button class="dp-hit" data-dp="kutu" aria-label="Bisküvi kutusu"></button>
          ${kartIn ? `<button class="dp-kart" data-dp="kart" style="${box(KART)}" aria-label="Kâğıdın altındaki kart"><img src="${art('nesne_o_kimlik')}" alt="" draggable="false"></button>` : ''}</div>
      </div>
      <div class="dp-glow" aria-hidden="true"></div>
      ${fotoOk() ? eskiHtml() : ''}
    </div>`;
  }
  // Eski fotoğraf: aynı katmanlar, yedi kontrollü değişiklik; sabit (paralaks yok), sepya baskı
  function eskiHtml() {
    const im = (k, b, extra = '') => `<div class="dp-e" style="${box(b)}${extra}"><img src="${art(k)}" alt="" draggable="false"></div>`;
    return `<div class="dp-eski" aria-hidden="true">
      <img class="dp-plate" src="${art('depo_levha')}" alt="" draggable="false">
      ${im('depo_klasor_sari', L.mavi)}${im('depo_klasor_mavi', L.sari)}
      <div class="dp-e" style="${box(L.silte)}"><img src="${art('depo_silte')}" alt="" draggable="false">
        ${im('depo_battaniye', GE.battaniye)}${im('depo_yastik', GE.yastik, ';transform:rotate(-5deg)')}</div>
      <div class="dp-e" style="${box(L.sandik)}"><img src="${art('depo_sandik')}" alt="" draggable="false"></div>
      <span class="dp-e-tag">Kira dosyası · eski fotoğraf</span>
    </div>
    <div class="dp-cut" aria-hidden="true"><i></i><b>Fotoğraf</b><b>Şimdi</b></div>
    <button class="dp-fhit" aria-label="Fotoğrafla odayı karşılaştır: değişen yere dokun" tabindex="-1"></button>
    <div class="dp-fmarks">${marksHtml()}</div>`;
  }
  function marksHtml() {
    return ff().map((id) => { const f = FARK.find((x) => x.id === id); if (!f) return ''; const b = f.box[0]; return `<i class="dp-fmark${f.imp ? ' imp' : ''}" data-f="${id}" style="left:${b[0] + b[2] / 2}%;top:${b[1] + b[3] / 2}%"></i>`; }).join('');
  }
  function note() {
    const k = st().p; if (!k) return '';
    return `<div class="dp-paper ${k}"><small>Klasör</small><b>${esc(KLASOR[k].t)}</b>${KLASOR[k].p.map((x) => `<p>${esc(x)}</p>`).join('')}<button data-dp="klasor:${k}">Yerine koy</button></div>`;
  }
  // sceneView'un dünyası (e1-world içi)
  function worldHtml() {
    return `${layers()}<div class="dp-dark" aria-hidden="true"></div><div class="dp-beam" aria-hidden="true"></div><div class="dp-lens" aria-hidden="true"><div class="dp-lens-in"></div></div><div class="dp-cap" aria-hidden="true"></div>`;
  }
  // Sahnenin üstündeki araç çubuğu (e1-world dışı)
  function uiHtml() { return `${gateHtml()}${toolsHtml()}<div class="dp-notes">${note()}</div><div class="dp-say" aria-hidden="true"></div>`; }
  function gateHtml() {
    if (!gated() || st().fon) return '';
    const again = st().fleft === 0;
    return `<div class="dp-gate"><div class="avl-intro" role="dialog" aria-label="Yedi fark"><b>${again ? 'Süre doldu' : 'Eski fotoğraf'}</b>
      <p>${again ? 'Bulduğun işaretler silindi; karşılaştırma baştan başlıyor.' : 'Rauf’un verdiği kira dosyasında bu odanın eski bir fotoğrafı var. Odayı aramadan önce fotoğrafla karşılaştır.'}</p>
      <p class="avl-rule"><span>7 fark</span><span>Süre ${fmt(FSURE)}</span><span>Süre dolarsa baştan</span></p>
      <p class="avl-note">Farklar bitmeden oda aranamaz. Neyin değiştiğini karşılaştırma bitince okursun.</p>
      <button type="button" class="e1-primary" data-dp-start>${again ? 'Yeniden başla' : 'Karşılaştırmayı başlat'}</button></div></div>`;
  }
  function fStart() {
    if (!gated()) return;
    const d = st(); d.fon = 1; d.fleft = FSURE; d.f = [];
    K.persist();
    $('.dp-gate')?.remove(); const fm = $('.dp-fmarks'); if (fm) fm.innerHTML = '';
    mode = 'el'; setMode('foto'); fClock();
  }
  let fT = null, keepFoto = 0; // bitişte sahne yeniden çizilirse fotoğraf açık kalsın
  function fClock() {
    clearInterval(fT);
    fT = setInterval(() => {
      if (!frun() || page !== 'b1scene' || !active()) { clearInterval(fT); return; }
      if (document.hidden || document.querySelector('#e1-modal, #b1-ix') || GA.dlg?.active?.()) return;
      fTickN(1);
    }, 1000);
  }
  function fTickN(n) {
    const d = st(); d.fleft = fleft() - n;
    const c = $('.dp-ftime'); if (c) { c.textContent = fmt(d.fleft); c.classList.toggle('low', d.fleft <= 20); }
    if (d.fleft % 10 === 0) K.persist();
    if (d.fleft <= 0) fTimeUp();
  }
  function fTimeUp() {
    clearInterval(fT);
    const d = st(); d.fon = 0; d.fleft = 0; d.f = [];
    K.persist(); GA.audio?.sfx?.('yanlis');
    K.render?.();
    setTimeout(() => say(FSAY.doldu), 50);
  }
  function gateSay() { GA.audio?.sfx?.('tik'); say(st().fon ? FSAY.gate : FSAY.gate0); }
  function toolsHtml() {
    const KEYN = { el: 1, fener: 2, buyutec: 3, foto: 4 }, ICN = { el: 'hand', fener: 'torch', buyutec: 'lens', foto: 'photo' };
    const tool = (k, t, d) => `<button class="dp-t${mode === k ? ' on' : ''}" data-tool="${k}" aria-pressed="${mode === k}" title="${d} (kısayol ${KEYN[k]})">${K.UI?.[ICN[k]] || ''}<span>${t}</span><kbd aria-hidden="true">${KEYN[k]}</kbd></button>`;
    if (gated() && !st().fon) return '<div class="dp-tools" style="display:none"></div>';
    const foto = fotoOk() && E()?.area === 'depo' && !gated() ? tool('foto', 'Fotoğraf', 'Kira dosyasındaki eski fotoğrafla karşılaştır') : '';
    const fbar = mode === 'foto' ? `<button class="dp-flip" data-tool="flip">${cut >= 50 ? 'Odayı göster' : 'Fotoğrafı göster'}</button><span class="dp-fcount" role="status">Fark ${ff().length}/${FARK.length}</span>${frun() ? `<span class="dp-ftime${fleft() <= 20 ? ' low' : ''}" title="Kalan süre">${fmt(fleft())}</span>` : ''}` : '';
    // A3 (telefon): araçlar tek bir katlanır düğmede; açık kaldığında sahnenin sol kenarındaki nesneleri (ör. şerit) örtmez
    const NAMES = { el: 'El', fener: 'Fener', buyutec: 'Büyüteç', foto: 'Fotoğraf' };
    const fold = `<button class="dp-tfold" data-tool="fold" aria-expanded="${toolsOpen}" aria-label="Araçlar: ${NAMES[mode] || 'El'}">${NAMES[mode] || 'El'} ${toolsOpen ? '▴' : '▾'}</button>`;
    return `<div class="dp-tools${toolsOpen ? ' open' : ''}" role="toolbar" aria-label="Araçlar">${gated() ? '' : fold + tool('el', 'El', 'Dokun, kaldır, çek') + tool('fener', 'Fener', 'Karanlık yerleri aydınlat') + tool('buyutec', 'Büyüteç', 'Yüzeyi yakından incele')}${foto}${fbar}${focus ? '<button class="dp-back" data-tool="geri">Odaya dön</button>' : ''}</div>`;
  }

  // --- Söz ---------------------------------------------------------------------
  function say(t, at) {
    const el = $('.dp-say'); if (!el) { K.toast(t); return; }
    el.textContent = t; el.classList.add('on'); clearTimeout(sayT);
    window.b1.mek?.think?.(t); // görünen ve okunan yer: alt şerit (sahneyi örtmez); .dp-say gizli kopya
    sayT = setTimeout(() => el.classList.remove('on'), Math.min(5200, 1800 + t.length * 38));
    if (at) { const c = $('.dp-cap'); if (c) { c.style.left = at[0] + '%'; c.style.top = at[1] + '%'; c.classList.remove('on'); void c.offsetWidth; c.classList.add('on'); } }
  }
  function seeObj(id) { const e = E(); if (!e.seen.includes(id)) { e.seen.push(id); K.xp(2, 'Gözlem', 1); } }
  const av = (id) => !!window.b1.mini?.avTap?.(id);

  // --- Kamera --------------------------------------------------------------------
  const FOCUS = { yatak: [16, 72, 2.1], takvim: [80.6, 26, 2.4], raf: [50, 44, 1.7], kutu: [79.5, 68.5, 3.4], bolme: [51, 51, 2.2], radyo: [51, 51, 2.2] };
  function camTo(k) { const f = FOCUS[k]; if (!f) return; focus = k; K.camTo(f[0], f[1], f[2]); refreshUi(); if (k === 'takvim') $('.dp-takvim')?.classList.add('on'); }
  function camOut() { focus = null; K.camTo(50, 50, 1); $('.dp-takvim')?.classList.remove('on'); refreshUi(); }
  function refreshUi() {
    const u = $('.dp-tools'); if (u) u.outerHTML = toolsHtml();
    bindTools();
    document.querySelectorAll('.dp-gun').forEach((b) => b.setAttribute('tabindex', focus === 'takvim' ? '0' : '-1'));
  }
  // Görev düğmesi, nesne listesi ve ipucu buraya gelir: yalnız kamerayı yöneltir, işi oyuncuya bırakır
  // Alınmış bir eşyanın yarım kalan incelemesi (ör. defterin arkası) varsa onu yeniden açar
  function pendingChain(id) { const r = Z.resume(E(), id); return r && r !== id && Z.stepOf(E(), r) >= 0 ? r : null; }
  function focusObj(id) {
    if (gated()) { gateSay(); return; }
    const ch = pendingChain(id); if (ch) { window.b1.mek.inspect(ch, false); return; }
    if (id === 'sandik') { window.b1.mek.inspect(Z.resume(E(), 'sandik'), false); return; }
    if (id === 'ocak' || id === 'raflar') { camTo('raf'); return; }
    camTo(id === 'radyo' ? 'bolme' : id);
  }
  const handles = (id) => ['yatak', 'kutu', 'takvim', 'radyo', 'raflar', 'ocak', 'sandik', 'o_defter', 'o_kimlik'].includes(id);

  // --- Adımlar: mevcut inceleme adımlarını sahneden tamamlar ---------------------
  function step(id, sid) {
    const r = window.b1.mek.step(id, sid);
    K.refreshHud?.();
    return r;
  }

  // --- Eylemler --------------------------------------------------------------------
  function tap(key, ev) {
    if (gated()) { gateSay(); return; }
    const d = st();
    const [k, arg] = key.split(':');
    const avId = { silte: 'yatak', yastik: 'yatak', battaniye: 'yatak', bolme: 'radyo', raf: 'raflar', klasor: 'raflar', ocak: 'ocak', takvim: 'takvim', gun: 'takvim' }[k];
    if (avId && av(avId)) return;
    if (mode !== 'el') return;
    switch (k) {
      case 'yastik': seeObj('yatak'); liftPeek('.dp-yastik', 'y', SAY.yastik); break;
      case 'battaniye': seeObj('yatak'); liftPeek('.dp-battaniye', 'b', SAY.battaniye); break;
      case 'silte': seeObj('yatak'); if (pendingChain('yatak')) { window.b1.mek.inspect(pendingChain('yatak'), false); say('Defterin arkasına daha bakmadın.'); break; } if (focus !== 'yatak') camTo('yatak'); toggleSilte(); break;
      case 'defter': takeDefter(); break;
      case 'klasor': seeObj('raflar'); klasor(arg); break;
      case 'raf': seeObj('raflar'); if (!K.flag('raflar')) K.setFlag('raflar'); say(SAY.raf); break;
      case 'bolme': seeObj('radyo'); if (focus !== 'bolme') camTo('bolme'); say(stepAt('radyo') < 0 ? SAY.toz : SAY.bolme); break;
      case 'ocak': seeObj('ocak'); say(SAY.ocak); break;
      case 'pencere': say(SAY.pencere); break;
      case 'takvim': seeObj('takvim'); if (focus !== 'takvim') camTo('takvim'); say(stepAt('takvim') < 0 ? 'Takvimde 18 Mart daire içinde: “18 · görüşme”. Bugün.' : SAY.takvim); break;
      case 'gun': if (focus !== 'takvim') { camTo('takvim'); return; } gun(+arg); break;
      case 'kutu': seeObj('kutu'); if (focus !== 'kutu') camTo('kutu'); say(has('kimlik') ? 'Kutuda düğmeler ve bir saat kayışı kaldı.' : SAY.kart); break;
      case 'kart': if (focus !== 'kutu') { camTo('kutu'); say(SAY.kart); return; } takeKart(); break;
      case 'sandik': seeObj('sandik'); window.b1.mek.inspect(Z.resume(E(), 'sandik'), false); break;
    }
    void ev; void d;
  }
  // Yastık / battaniye: kaldır, altına bak, yerine bırak (fiziksel olarak orada kalır)
  function liftPeek(sel, key, msg, drag) {
    const el = $(sel); if (!el) return;
    const d = st(), again = !!d[key];
    if (!drag) { el.classList.remove('peek'); void el.offsetWidth; el.classList.add('peek'); setTimeout(() => el.classList.remove('peek'), RM() ? 50 : 1500); }
    d[key] = 1; K.persist();
    setTimeout(() => say(again ? SAY.tekrar + ' ' + msg : msg), RM() ? 0 : 450);
    GA.audio?.sfx?.('tik');
  }
  function toggleSilte(force) {
    const d = st(), el = $('.dp-silte'); if (!el) return;
    d.s = force != null ? force : d.s ? 0 : 1; K.persist();
    el.classList.toggle('up', !!d.s);
    const df = $('.dp-defter'); if (df) { df.classList.toggle('on', !!d.s); if (d.s) { df.removeAttribute('tabindex'); df.removeAttribute('aria-hidden'); } else { df.setAttribute('tabindex', '-1'); df.setAttribute('aria-hidden', 'true'); } }
    GA.audio?.sfx?.('tik');
    if (d.s) say(has('defter') ? 'Şiltenin altı artık boş.' : SAY.silte);
    else say('Şilteyi yerine bıraktın.');
  }
  function takeDefter() {
    const d = st(); if (!d.s || has('defter')) return;
    const el = $('.dp-defter'); el?.classList.add('fly');
    const r = step('yatak', 'defter');
    if (r === 'stale') return;
    setTimeout(() => { el?.remove(); if (Z.stepOf(E(), 'ev:defter') >= 0) window.b1.mek.inspect('ev:defter', true); }, RM() ? 0 : 650);
  }
  function takeKart() {
    if (has('kimlik')) return;
    const el = $('.dp-kart'); el?.classList.add('fly');
    const r = step('kutu', 'kimlik'); if (r === 'stale') return;
    setTimeout(() => el?.remove(), RM() ? 0 : 650);
  }
  function gun(n) {
    if (n !== 18) { say(`${n} Mart: ${SAY.gunYok}`); return; }
    if (stepAt('takvim') < 0) { say('18 Mart daire içinde: “18 · görüşme”.'); return; }
    step('takvim', 'bak');
    say('18 Mart daire içine alınmış: “18 · görüşme”. Bugün.');
  }
  function klasor(k) {
    const d = st();
    if (d.p === k) { d.p = null; } else { d.p = k; d.k[k] = 1; }
    K.persist();
    document.querySelectorAll('.dp-klasor').forEach((b) => b.classList.toggle('out', b.dataset.dp === 'klasor:' + d.p));
    const n = $('.dp-notes'); if (n) { n.innerHTML = note(); n.querySelector('button')?.addEventListener('click', (ev) => { ev.stopPropagation(); if (st().p) klasor(st().p); }); }
    GA.audio?.sfx?.('tik');
  }

  // --- Sürükleme: yastık/battaniye yukarı (kaldır), şilte yukarı, defter ve kart dışarı ---
  function bindDrag(el, opt) {
    let s0 = null;
    el.addEventListener('pointerdown', (ev) => {
      if (mode !== 'el' || ev.button > 0) return;
      ev.stopPropagation(); s0 = { x: ev.clientY, y: ev.clientY, cx: ev.clientX, moved: false, t: Date.now() };
      el.setPointerCapture?.(ev.pointerId);
    });
    el.addEventListener('pointermove', (ev) => {
      if (!s0) return;
      const dy = ev.clientY - s0.y, dx = ev.clientX - s0.cx;
      if (Math.hypot(dx, dy) > 8) s0.moved = true;
      if (s0.moved && opt.move) opt.move(dx, dy);
    });
    const up = (ev) => {
      if (!s0) return; ev.stopPropagation();
      const dy = ev.clientY - s0.y, dx = ev.clientX - s0.cx, moved = s0.moved; s0 = null;
      lastPx = Date.now();
      if (moved && opt.end) opt.end(dx, dy); else opt.tap();
    };
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', (ev) => { if (s0) { s0 = null; opt.cancel?.(); } void ev; });
    el.addEventListener('click', (ev) => { ev.stopPropagation(); if (Date.now() - lastPx < 400) return; opt.tap(); }); // klavye (Enter/Boşluk)
  }
  function liftDrag(sel, key, msg) {
    const el = $(sel);
    return {
      move: (dx, dy) => { const h = Math.max(-42, Math.min(0, dy)); el.style.transform = `translateY(${h}px) rotate(${h / 14}deg) scale(${1 - h / 900})`; el.classList.add('held'); },
      end: (dx, dy) => { el.style.transform = ''; el.classList.remove('held'); if (dy < -14) liftPeek(sel, key, msg, true); else say('Biraz daha yukarı kaldır.'); },
      cancel: () => { el.style.transform = ''; el.classList.remove('held'); },
      tap: () => tap(key === 'y' ? 'yastik' : 'battaniye'),
    };
  }
  function bind() {
    const w = world(); if (!w || !w.querySelector('.dp-layers')) return;
    mode = 'el'; ptr = null; dwell = {};
    w.classList.add('dp-world');
    bindTools();
    // Yedi fark bitmeden odadaki hiçbir şeye dokunulmaz (fotoğraf modundaki karşılaştırma dışında)
    const block = (ev) => { if (!gated() || (mode === 'foto' && st().fon && ev.target.closest('.dp-fhit, .dp-cut'))) return; ev.stopPropagation(); if (ev.type === 'click') gateSay(); };
    ['pointerdown', 'click'].forEach((tp) => w.addEventListener(tp, block, true));
    document.querySelector('[data-dp-start]')?.addEventListener('click', (ev) => { ev.stopPropagation(); fStart(); });
    if (frun()) { setTimeout(() => { if (mode !== 'foto') { mode = 'el'; setMode('foto'); } }, 0); fClock(); }
    else if (Date.now() - keepFoto < 3000) setTimeout(() => { if (mode !== 'foto') setMode('foto'); }, 0);
    // Basit dokunuşlar (bölgeler, klasörler, takvim, kutu, sandık, günler). Bunların üstünden başlayan
    // sürükleme sahneyi kaydırır (telefonda sahnenin çoğu dokunma alanı); kaydırmadan sonra gelen tıklama yok sayılır.
    let pd = null, panned = 0;
    w.addEventListener('pointerdown', (ev) => { pd = [ev.clientX, ev.clientY]; }, true);
    w.addEventListener('pointerup', (ev) => { if (pd && Math.hypot(ev.clientX - pd[0], ev.clientY - pd[1]) > 8) panned = Date.now(); pd = null; }, true);
    w.querySelectorAll('[data-dp]').forEach((b) => {
      const k = b.dataset.dp;
      if (['yastik', 'battaniye', 'silte', 'defter', 'kart'].includes(k)) return;
      b.addEventListener('click', (ev) => { ev.stopPropagation(); if (Date.now() - panned < 350) return; tap(k, ev); });
    });
    document.querySelector('.dp-notes button')?.addEventListener('click', (ev) => { ev.stopPropagation(); if (st().p) klasor(st().p); });
    const yb = w.querySelector('[data-dp="yastik"]'), bb = w.querySelector('[data-dp="battaniye"]'), sb = w.querySelector('[data-dp="silte"]');
    if (yb) bindDrag(yb, liftDrag('.dp-yastik', 'y', SAY.yastik));
    if (bb) bindDrag(bb, liftDrag('.dp-battaniye', 'b', SAY.battaniye));
    if (sb) bindDrag(sb, {
      move: (dx, dy) => { const el = $('.dp-silte'); if (st().s) return; const h = Math.max(-60, Math.min(0, dy)); el.style.transform = `translateY(${h * 0.5}px) rotate(${h / 60}deg)`; el.classList.add('held'); },
      end: (dx, dy) => { const el = $('.dp-silte'); el.style.transform = ''; el.classList.remove('held'); seeObj('yatak'); if (st().s) { if (dy > 14) toggleSilte(0); return; } if (dy < -24) toggleSilte(1); else say(SAY.silte0); },
      cancel: () => { const el = $('.dp-silte'); el.style.transform = ''; el.classList.remove('held'); },
      tap: () => tap('silte'),
    });
    const df = w.querySelector('[data-dp="defter"]');
    if (df) bindDrag(df, { move: (dx, dy) => { df.style.transform = `translate(${dx * 0.6}px,${Math.max(0, dy) * 0.6}px)`; }, end: (dx, dy) => { df.style.transform = ''; if (Math.hypot(dx, dy) > 20) takeDefter(); }, tap: () => takeDefter() });
    const kt = w.querySelector('[data-dp="kart"]');
    if (kt) bindDrag(kt, { move: (dx, dy) => { if (focus !== 'kutu') return; kt.style.transform = `translate(${dx * 0.5}px,${dy * 0.5}px) rotate(14deg)`; }, end: (dx, dy) => { kt.style.transform = ''; if (focus !== 'kutu') { camTo('kutu'); return; } if (Math.hypot(dx, dy) > 16) takeKart(); }, tap: () => tap('kart') });
    // Paralaks + araçlar: imleç dünyanın üstünde
    bindFoto(w);
    const sc = $('#b1-stage');
    sc.addEventListener('pointermove', onMove);
    sc.addEventListener('pointerdown', (ev) => { if (mode !== 'el' && mode !== 'foto' && ev.target.closest('#e1-world')) { ev.stopPropagation(); onMove(ev); } }, true);
    sc.addEventListener('keydown', onKey);
    clearInterval(bind.t); bind.t = setInterval(tick, 100);
    if (focus) { const f = focus; focus = null; camTo(f); }
  }
  function bindTools() {
    document.querySelectorAll('.dp-tools [data-tool]').forEach((b) => { b.onclick = (ev) => { ev.stopPropagation(); setMode(b.dataset.tool); }; });
  }
  function setMode(m) {
    if (gated() && m !== 'foto' && m !== 'flip') { gateSay(); return; }
    if (m === 'fold') { toolsOpen = !toolsOpen; refreshUi(); return; }
    toolsOpen = false;
    if (m === 'geri') { if (mode === 'foto') setMode('el'); camOut(); return; }
    if (m === 'flip') { setCut(cut >= 50 ? 0 : 100); refreshUi(); return; }
    mode = gated() ? 'foto' : mode === m && m !== 'el' ? 'el' : m;
    const w = world(); if (!w) return;
    w.classList.toggle('dp-foto', mode === 'foto'); $('#b1-stage')?.classList.toggle('dp-fotoing', mode === 'foto');
    if (mode === 'foto') { fotoOn(); refreshUi(); return; }
    refreshUi();
    w.classList.toggle('dp-fener', mode === 'fener'); w.classList.toggle('dp-buyutec', mode === 'buyutec');
    $('#b1-stage')?.classList.toggle('dp-tooling', mode !== 'el' && mode !== 'foto');
    document.querySelectorAll('.dp-tools [data-tool]').forEach((b) => { b.classList.toggle('on', b.dataset.tool === mode); b.setAttribute('aria-pressed', b.dataset.tool === mode); });
    if (mode === 'buyutec') { const li = w.querySelector('.dp-lens-in'); li.innerHTML = ''; const c = (w.querySelector('.dp-layers') || w.querySelector('.e1-bg')).cloneNode(true); c.querySelectorAll('button').forEach((b) => b.setAttribute('tabindex', '-1')); li.append(c); w.querySelectorAll(':scope > .avl-img').forEach((x) => li.append(x.cloneNode(true))); }
    if (mode !== 'el') {
      ptr = ptr || [50, 55]; place();
      const g = E().guided || (E().guided = []), key = 'dp:' + mode;
      if (!g.includes(key)) { g.push(key); K.persist(); say(mode === 'fener' ? SAY.fenerIlk : SAY.buyutecIlk); }
      else say(mode === 'fener' ? 'Fener açık. Ok tuşlarıyla da gezdirebilirsin.' : 'Büyüteç elinde. Ok tuşlarıyla da gezdirebilirsin.');
    }
  }
  // --- Yedi fark: karşılaştırma ---------------------------------------------------
  function setCut(v) { cut = Math.max(0, Math.min(100, v)); world()?.style.setProperty('--cut', cut + '%'); }
  function fotoOn() {
    if (focus) camOut();
    const d = st();
    if (d.s) toggleSilte(0); // karşılaştırma odanın olağan hâliyle yapılır
    if (d.p) klasor(d.p);
    const w = world(); w.style.setProperty('--px', 0); w.style.setProperty('--py', 0);
    setCut(phone() ? 100 : 50);
    const g = E().guided || (E().guided = []);
    if (gated()) { say(`Fark ${ff().length}/${FARK.length}. Süre başladı; değişen yere dokun.`); return; }
    if (!g.includes('dp:foto')) { g.push('dp:foto'); K.persist(); say(phone() ? FSAY.ilkTel : FSAY.ilk); }
    else say(`Fark ${ff().length}/${FARK.length}. Değişen yere dokun.`);
  }
  function fotoTap(p) {
    if (mode !== 'foto' || !p) return;
    const f = FARK.find((x) => x.box.some((b) => inBox(p, b)));
    if (!f) { say(FSAY.yok, p); return; }
    const playing = gated();
    if (playing && !st().fon) return;
    const list = ff(), again = list.includes(f.id);
    if (!again) { list.push(f.id); seeObj(f.obj); }
    const m = $('.dp-fmarks'); if (m && !again) m.innerHTML = marksHtml(); // yalnız yeni işaret canlanır
    if (m && !again) m.querySelectorAll('.dp-fmark').forEach((x) => { if (x.dataset.f !== f.id) x.style.animation = 'none'; });
    const c = $('.dp-fcount'); if (c) c.textContent = `Fark ${list.length}/${FARK.length}`;
    // Oyun sürerken yalnız sayı; anlamı bitince
    let t = playing ? (again ? 'Bunu zaten işaretledin.' : `Fark ${list.length}/${FARK.length}.`) : (again ? SAY.tekrar + ' ' : '') + FSAY[f.id] + (FNEXT[f.id]?.() || '');
    const d = st();
    if (!again && list.length >= FARK.length && !d.fx) {
      d.fx = 1; d.fon = 0; clearInterval(fT); keepFoto = Date.now(); K.xp(10, 'Gözlem', 2); K.toast(FSAY.tamam + ' · Gözlem +2');
      K.persist(); GA.audio?.sfx?.('bulmaca_tamam'); refreshUi(); say(FSAY.tamam + ' ' + FSAY.sonra, p); K.refreshHud?.(); return;
    }
    K.persist(); GA.audio?.sfx?.(again ? 'tik' : 'bulundu');
    say(t, p);
  }
  function bindFoto(w) {
    const hit = w.querySelector('.dp-fhit'); if (!hit) return;
    let pd = null;
    hit.addEventListener('pointerdown', (ev) => { pd = [ev.clientX, ev.clientY]; });
    hit.addEventListener('click', (ev) => { ev.stopPropagation(); const moved = pd && ev.clientX != null && Math.hypot(ev.clientX - pd[0], ev.clientY - pd[1]) > 8; pd = null; if (moved) return; fotoTap(toWorld(ev)); });
    const h = w.querySelector('.dp-cut'); if (!h) return;
    h.addEventListener('pointerdown', (ev) => {
      ev.stopPropagation(); ev.preventDefault(); h.setPointerCapture?.(ev.pointerId);
      const x0 = ev.clientX, y0 = ev.clientY; let moved = false;
      const mv = (e) => { if (!moved && Math.hypot(e.clientX - x0, e.clientY - y0) < 6) return; moved = true; const p = toWorld(e); if (p) setCut(p[0]); };
      // Çizgiye kaydırmadan dokunmak altındaki yere dokunmaktır (çizgi ortadaki farkın üstüne denk gelebilir)
      const up = (e) => { h.removeEventListener('pointermove', mv); h.removeEventListener('pointerup', up); h.removeEventListener('pointercancel', up); if (!moved && e?.type === 'pointerup') fotoTap(toWorld(e)); refreshUi(); };
      h.addEventListener('pointermove', mv); h.addEventListener('pointerup', up); h.addEventListener('pointercancel', up);
    });
  }
  function toWorld(ev) {
    const w = world(); if (!w) return null; const r = w.getBoundingClientRect();
    return [(ev.clientX - r.left) / r.width * 100, (ev.clientY - r.top) / r.height * 100];
  }
  function onMove(ev) {
    const p = toWorld(ev); if (!p) return;
    const w = world();
    if (mode === 'foto') return; // fotoğraf sabit: karşılaştırırken paralaks yok
    if (!RM() && ev.pointerType !== 'touch') { w.style.setProperty('--px', ((p[0] - 50) / 50).toFixed(3)); w.style.setProperty('--py', ((p[1] - 50) / 50).toFixed(3)); }
    if (mode === 'el') return;
    if (ev.pointerType === 'mouse' || ev.buttons || ev.type === 'pointerdown') { ptr = p; place(); }
  }
  // GR3: araç kısayolları 1–4 (araç çubuğunda yazan rakamlar). Yalnız çubuk görünürken ve yazı alanında değilken.
  if (!window.__dpToolKeys) {
    window.__dpToolKeys = true;
    document.addEventListener('keydown', (ev) => {
      if (ev.ctrlKey || ev.metaKey || ev.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test(ev.target?.tagName || '') || ev.target?.isContentEditable) return;
      const k = { 1: 'el', 2: 'fener', 3: 'buyutec', 4: 'foto' }[ev.key]; if (!k) return;
      const b = document.querySelector(`.dp-tools [data-tool="${k}"]`); if (!b || !b.offsetParent) return;
      ev.preventDefault(); b.click();
    });
  }
  function onKey(ev) {
    if (mode === 'el' || !['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(ev.key)) return;
    ev.preventDefault(); ptr = ptr || [50, 55];
    const s = 2.2; if (ev.key === 'ArrowLeft') ptr[0] -= s; if (ev.key === 'ArrowRight') ptr[0] += s; if (ev.key === 'ArrowUp') ptr[1] -= s; if (ev.key === 'ArrowDown') ptr[1] += s;
    ptr = [Math.max(0, Math.min(100, ptr[0])), Math.max(0, Math.min(100, ptr[1]))]; place();
  }
  // Işık ve mercek konumu (dünyanın yüzdesi)
  function place() {
    const w = world(); if (!w || !ptr) return;
    w.style.setProperty('--fx', ptr[0] + '%'); w.style.setProperty('--fy', ptr[1] + '%');
    if (mode === 'buyutec') {
      const lens = w.querySelector('.dp-lens'), inn = w.querySelector('.dp-lens-in'), W = w.offsetWidth, H = w.offsetHeight, R = Math.max(54, W * 0.075), k = 2.4;
      lens.style.cssText = `left:${ptr[0]}%;top:${ptr[1]}%;width:${R * 2}px;height:${R * 2}px`;
      inn.style.cssText = `width:${W}px;height:${H}px;transform:translate(${R - ptr[0] / 100 * W * k}px,${R - ptr[1] / 100 * H * k}px) scale(${k})`;
    }
  }
  // Bekleme: ışık ya da mercek bir bölgede yeterince kalınca o bölge “arandı”
  // Ekip konuşma satırı açıksa düşünce satırı onun hemen üstüne çıkar (üst üste binmez)
  function placeSay() {
    const sy = $('.dp-say'), bk = document.getElementById('b1-bark'), sg = $('#b1-stage'); if (!sy || !sg) return;
    if (bk?.classList.contains('on')) { const r = bk.getBoundingClientRect(), s = sg.getBoundingClientRect(); sy.style.bottom = Math.max(64, Math.round(s.bottom - r.top + 8)) + 'px'; }
    else sy.style.bottom = '';
  }
  function tick() {
    if (!active()) { clearInterval(bind.t); return; }
    placeSay();
    if (mode === 'el' || !ptr) { dwell = {}; return; }
    const SC = scanSet();
    for (const [k, z] of Object.entries(SC)) {
      if (z.tool !== mode || !inBox(ptr, z.box)) { dwell[k] = 0; continue; }
      dwell[k] = (dwell[k] || 0) + 100;
      if (dwell[k] >= z.ms && !dwell[k + ':done']) { dwell[k + ':done'] = true; found(k); }
    }
    Object.keys(SC).forEach((k) => { if (!dwell[k]) dwell[k + ':done'] = false; });
  }
  function found(k) {
    if (E().area !== 'depo') { foundArea(k, AREA_SCAN[E().area]?.[k]); return; }
    const d = st();
    if (k === 'alt') { seeObj('yatak'); const a = d.a; d.a = 1; K.persist(); say(a ? SAY.tekrar + ' ' + SAY.alt : SAY.alt); return; }
    if (k === 'arka') { seeObj('raflar'); const a = d.r; d.r = 1; K.persist(); say(a ? SAY.tekrar + ' ' + SAY.arka : SAY.arka); return; }
    if (k === 'toz') {
      seeObj('radyo');
      if (stepAt('radyo') < 0) { say(SAY.toz); return; }
      step('radyo', 'tara'); say(SAY.toz);
    }
  }

  // Sokak / avlu taraması: gözlem, gerekiyorsa bayrak (yakından bakmakla aynı) ve mevcut inceleme adımı
  function foundArea(k, z) {
    if (!z) return;
    if (window.b1.avlu?.blocked(k)) return; // avlu: ızgaranın üstünde kova
    const e = E(), sk = 'tw:' + e.area + ':' + k, again = (e.guided || []).includes(sk);
    if (!again) { (e.guided ||= []).push(sk); }
    if (z.obj) seeObj(z.obj);
    if (z.flag && !K.flag(z.flag)) { K.setFlag(z.flag); if (z.dlg && K.DLG[z.dlg]) setTimeout(() => K.say(K.DLG[z.dlg]), 600); }
    if (z.step && stepAt(z.step[0]) >= 0 && Z.stepOf(e, z.step[0]) === X[z.step[0]].steps.findIndex((x) => x.id === z.step[1])) step(z.step[0], z.step[1]);
    K.persist();
    say((again ? SAY.tekrar + ' ' : '') + z.t, [z.box[0] + z.box[2] / 2, z.box[1] + z.box[3] / 2]);
  }
  // Sokak ve avlu: aynı araç çubuğu ve ışık/mercek katmanları (sahne görseli değişmez)
  function twWorld() { return '<div class="dp-dark" aria-hidden="true"></div><div class="dp-beam" aria-hidden="true"></div><div class="dp-lens" aria-hidden="true"><div class="dp-lens-in"></div></div><div class="dp-cap" aria-hidden="true"></div>'; }
  function twUi() { return `${toolsHtml()}<div class="dp-say" aria-hidden="true"></div>`; }
  function bindTw() {
    const w = world(); if (!w || !AREA_SCAN[E()?.area]) return;
    mode = 'el'; ptr = null; dwell = {}; focus = null;
    w.classList.add('dp-world');
    bindTools();
    const sc = $('#b1-stage');
    sc.addEventListener('pointermove', onMove);
    sc.addEventListener('pointerdown', (ev) => { if (mode !== 'el' && ev.target.closest('#e1-world')) { ev.stopPropagation(); onMove(ev); } }, true);
    sc.addEventListener('keydown', onKey);
    clearInterval(bind.t); bind.t = setInterval(tick, 100);
  }

  // --- Dış bağlantılar ------------------------------------------------------------
  window.b1.depo = {
    world: worldHtml, ui: uiHtml, bind, handles, focus: focusObj, mode: () => mode, state: st,
    // testler ve erişilebilirlik için: aynı eylemler, aynı kurallar
    tap, setMode, point: (x, y) => { ptr = [x, y]; place(); }, camOut,
    foto: (x, y) => fotoTap([x, y]), say, gated, fStart, _ftick: (n) => fTickN(n), twAreas: Object.keys(AREA_SCAN), twWorld, twUi, bindTw, fark: FARK, cut: (v) => (v == null ? cut : setCut(v)),
  };
})();
