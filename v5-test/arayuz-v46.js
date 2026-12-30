// V4.6 arayüz katmanı: v26 + çekirdek + bölüm modüllerinin çizdiği ekranları en sonda düzeltir.
// Kayıt verisine dokunmaz (yalnız okur); her şey render sonrası DOM düzeltmesidir, geri almak için bu dosya çıkarılır.
(function () {
  'use strict';
  const $ = (q, r = document) => r.querySelector(q);
  const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const S = () => (typeof s !== 'undefined' ? s : null);
  const RM = () => matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('ga-rm') || !!S()?.settings?.reduceMotion;

  // Erken erişim (Bölüm 04) yalnız geliştirici adresinde ya da o dosyaya zaten başlamış kayıtta açık kalır:
  // oyuncu “Bölüm 02 yapım aşamasında” ile “Bölüm 04 oynanabilir” çelişkisini görmez.
  const EA0 = (window.GA?.EARLY_ACCESS || []).slice();
  function syncEarly() {
    const A = window.GA?.EARLY_ACCESS; if (!A) return;
    const keep = GA.devMode?.() || !!S()?.e1?.started;
    A.length = 0; if (keep) A.push(...EA0);
  }

  // ---- Üst çubuk: bölüm adı · güncel hedef · ilerleme; üç düğme (Merkez, Tablet, Menü) ----------------
  function b1Status() {
    if (!window.b1 || !S()?.b1 || GA.activeCase?.() !== 'b1') return null;
    const e = s.b1, EP = b1._data?.EP || {}, x = e.ending ? null : b1.mainGoal?.();
    return { title: EP.title || 'Bölüm 01', goal: e.ending ? 'Dosya kapandı' : (x?.t || ''), pct: b1._progress?.() ?? 0, act: x?.act || null };
  }
  function bar() {
    const b = $('#bar'); if (!b || !S()) return;
    const nav = $('nav', b); if (!nav) return;
    const keep = ['center', 'tablet'];
    [...nav.querySelectorAll('button')].forEach((x) => { const m = (x.getAttribute('onclick') || '').match(/go\('(\w+)'\)/); if (!m || !keep.includes(m[1])) x.remove(); });
    if (!$('[data-v46menu]', nav)) nav.insertAdjacentHTML('beforeend', '<button data-v46menu aria-haspopup="dialog" onclick="GA.v46menu()">Menü</button>');
    const st = b1Status();
    $('.v46-status', b)?.remove();
    if (st && !['home', 'create'].includes(page)) {
      b.querySelector('b')?.insertAdjacentHTML('afterend', `<div class="v46-status" role="status"><span class="v46-ep">${esc(st.title)}</span><button class="v46-goal" ${st.act ? '' : 'disabled'} title="Hedefe git">${esc(st.goal)}</button><span class="v46-pct" aria-label="Dava ilerlemesi">%${st.pct}<i style="width:${st.pct}%"></i></span></div>`);
      const g = $('.v46-goal', b); if (g && st.act) g.onclick = () => b1.run(st.act);
    }
    b.classList.add('v46-bar');
  }
  GA.v46menu = function () {
    $('#v46-menu')?.remove();
    const items = [['map', 'Soruşturma haritası'], ['team', 'Ekip'], ['career', 'Dedektif kariyerim'], ['guide', 'Oyun kılavuzu'], ['settings', 'Ayarlar'], ['home', 'Ana menü']];
    document.body.insertAdjacentHTML('beforeend', `<div id="v46-menu" role="dialog" aria-modal="true" aria-label="Menü"><div class="v46-menu-card"><button class="v46-x" aria-label="Kapat">×</button><small>MENÜ</small>${items.map(([p, t]) => `<button data-go="${p}">${t}</button>`).join('')}<p>Ofis ve mağaza: Merkez’de “Ofisim” odası.</p></div></div>`);
    const m = $('#v46-menu'), close = () => m.remove();
    m.onclick = (ev) => { if (ev.target === m) close(); };
    $('.v46-x', m).onclick = close;
    m.querySelectorAll('[data-go]').forEach((x) => x.onclick = () => { close(); go(x.dataset.go); });
    addEventListener('keydown', function k(ev) { if (ev.key === 'Escape') { close(); removeEventListener('keydown', k); } });
    $('[data-go]', m).focus();
  };

  // ---- Ana menü: kayıt varsa “Devam et” önde; hafif yağmur ve şehir ışıkları (azaltılmış harekette durağan) ----
  let rainRaf = 0;
  function home() {
    const m = $('#main'), st = $('.hero .stack', m) || $('.stack', m); if (!st) return;
    m.classList.add('v46-home');
    const btns = [...st.querySelectorAll('button')], cont = btns.find((x) => /devam/i.test(x.textContent)), neu = btns.find((x) => /Yeni kariyer/i.test(x.textContent));
    if (S() && cont && !cont.disabled) { st.prepend(cont); cont.classList.add('e1-primary'); neu?.classList.remove('e1-primary'); }
    else if (cont?.disabled) cont.remove();
    if (S() && neu) neu.onclick = () => v46confirm('Yeni kariyer başlatılsın mı?', 'Kayıtlı kariyerin (' + esc(s.name) + ') yeni kariyer oluşturulunca silinir. Devam etmek istersen “Kariyerime devam et”i seç.', 'Yeni kariyer başlat', () => go('create'));
    if (!$('.v46-lights', m)) m.insertAdjacentHTML('afterbegin', '<div class="v46-lights" aria-hidden="true">' + [[58, 52], [63, 47], [71, 40], [77, 55], [84, 44], [90, 60], [67, 62], [81, 33]].map(([x, y], i) => `<i style="left:${x}%;top:${y}%;animation-delay:${(i * 1.7) % 7}s"></i>`).join('') + '</div><canvas class="v46-rain" aria-hidden="true"></canvas>');
    rain($('.v46-rain', m));
  }
  function rain(c) {
    cancelAnimationFrame(rainRaf);
    if (!c || RM()) { if (c) c.style.display = 'none'; return; }
    const x = c.getContext('2d'); let W, H; const drops = [];
    const size = () => { W = c.width = c.offsetWidth; H = c.height = c.offsetHeight; };
    size(); for (let i = 0; i < 90; i++) drops.push([Math.random() * W, Math.random() * H, 6 + Math.random() * 10, 4 + Math.random() * 5]);
    const step = () => {
      if (!c.isConnected) return;
      if (c.width !== c.offsetWidth) size();
      x.clearRect(0, 0, W, H); x.strokeStyle = 'rgba(214,230,236,.16)'; x.lineWidth = 1; x.beginPath();
      for (const d of drops) { x.moveTo(d[0], d[1]); x.lineTo(d[0] - 1.5, d[1] + d[2]); d[1] += d[3]; d[0] -= .5; if (d[1] > H) { d[1] = -d[2]; d[0] = Math.random() * W * 1.05; } }
      x.stroke(); rainRaf = requestAnimationFrame(step);
    };
    step();
  }
  function v46confirm(title, body, ok, fn) {
    $('#v46-confirm')?.remove();
    document.body.insertAdjacentHTML('beforeend', `<div id="v46-confirm" role="alertdialog" aria-modal="true"><div class="v46-menu-card"><h3>${title}</h3><p>${body}</p><div class="e1-actions"><button data-no class="e1-primary">Vazgeç</button><button data-ok>${ok}</button></div></div></div>`);
    const m = $('#v46-confirm');
    $('[data-no]', m).onclick = () => m.remove();
    $('[data-ok]', m).onclick = () => { m.remove(); okUntil = Date.now() + 10 * 60e3; fn(); };
    $('[data-no]', m).focus();
  }
  GA.v46confirm = v46confirm;
  // Oyun içi onay verildiyse v26’nın tarayıcı onay kutusu ikinci kez sorulmaz
  let okUntil = 0; const natConfirm = window.confirm.bind(window);
  window.confirm = (msg) => (/Mevcut kariyer silinsin/.test(String(msg)) && Date.now() < okUntil ? true : natConfirm(msg));

  // ---- Ekip: arka plan grup görseli kaldırılır; tanışma ve rütbe kariyerle tutarlı ----------------
  function team() {
    const m = $('#main'); m.style.backgroundImage = 'none'; m.classList.add('v46-team');
    const pl = $('.player-member .cast-label span', m); if (pl && GA.rank) pl.textContent = GA.rank();
  }
  function center() {
    $$('.center-footer button').forEach((x) => { if (x.getAttribute('onclick') === "go('team')" && s.met.length >= 5) x.textContent = 'Ekip'; });
  }
  const $$ = (q, r = document) => [...r.querySelectorAll(q)];

  // ---- Harita: geliştirici yazıları gizli; İstanbul’da yalnız etkin/tamamlanmış/seçili dosyanın adı yazılı ----
  // Türkiye haritası: gerçek il sınırları (turkiye-harita.js); İstanbul etkin, diğerleri kilitli ve soluk
  function turkey() {
    const M = window.GA_TR_MAP, svg = $('.turkey23 svg'); if (!M || !svg || svg.dataset.v46) return;
    svg.dataset.v46 = 1; svg.setAttribute('viewBox', M.vb);
    svg.querySelectorAll(':scope > path, :scope > defs').forEach((x) => x.remove());
    const NS = 'http://www.w3.org/2000/svg', g = document.createElementNS(NS, 'g'); g.setAttribute('class', 'v46-tr');
    g.innerHTML = M.il.map((x) => `<path d="${x.d}" class="${x.n === 'İstanbul' ? 'v46-ist' : ''}"><title>${esc(x.n)}</title></path>`).join('');
    svg.prepend(g);
    const names = Object.keys(M.city);
    svg.querySelectorAll('g.pin23').forEach((p) => { const n = (p.getAttribute('aria-label') || '').replace(/ sezon.*/, ''); const c = M.city[n]; if (c) p.setAttribute('transform', `translate(${c[0]},${c[1]})`); const lb = p.querySelectorAll('text')[1]; if (lb && n === 'Çanakkale') { lb.setAttribute('x', '0'); lb.setAttribute('y', '27'); lb.setAttribute('text-anchor', 'middle'); } });
    if (!$('.v46-osm')) $('.turkey23')?.insertAdjacentHTML('beforeend', `<small class="v46-osm">${esc(M.kaynak)}</small>`);
  }
  function map() {
    turkey();
    const head = $('.istanbul23 header span');
    if (head && !GA.devMode?.()) head.textContent = `${GA.casesDone?.() ?? 0}/20 dosya tamamlandı`;
    $$('.casepin23').forEach((b, j) => {
      const named = b.classList.contains('active') || b.classList.contains('ga-done') || b.classList.contains('v46-sel');
      b.classList.toggle('v46-mini', !named);
      if (!b.dataset.v46) { b.dataset.v46 = 1; b.addEventListener('click', () => { $$('.casepin23').forEach((x) => x.classList.remove('v46-sel')); b.classList.add('v46-sel'); map(); }); }
    });
    $$('.casegrid23 > button span, .casegrid23 > button small').forEach((x) => { x.textContent = x.textContent.replace(/\s*·?\s*erken erişim/i, ''); });
  }

  // ---- Ofis: sahnede karşılığı olmayan “+” eşya noktaları gizli; ödül fotoğrafı duvarda küçük ----------------
  function office() {
    const w = $('#officeWorld20'); if (!w) return;
    $$('.office-hot20', w).forEach((x) => x.remove());
    $('.v46-office-note')?.remove();
    $('.office-top20')?.insertAdjacentHTML('beforeend', '<p class="v46-office-note"><small>Ofis eşyaları sahneye yerleştirilecek görselleri hazırlanınca açılacak. Kazandığın ödüller duvarda görünür.</small></p>');
  }

  // ---- Mağaza: yalnız gerçekten görünen ürünler satılır (karakter görünümü); ofis eşyaları “görseli hazırlanıyor” ----
  function shop() {
    const m = $('#main');
    const tabs = $$('.shop-tabs button', m);
    if (tabs.length && window.shopCat !== 7 && typeof shopCat !== 'undefined' && shopCat !== 7) { shopCat = 7; render(); return; }
    tabs.forEach((t, i) => { if (i < 7) { t.disabled = true; t.title = 'Görseli hazırlanıyor'; t.classList.add('v46-soon'); } });
    $$('p, small', m).forEach((x) => { if (/henüz görsel olarak değişmez/.test(x.textContent)) x.textContent = 'Karakter görünümü hemen değişir. Ofis eşyaları (aydınlatma, bitki, kitaplık, halı, masa, koltuk) sahneye yerleşecek görselleri hazırlanınca satışa açılacak; daha önce aldıkların kayıtlı.'; });
  }

  // ---- GR3 · Görev çantası: oyuncu gerçek eşyalara dokunarak araçları tanır. Satın alınan dekorlar Ofis'e taşındı ----
  // Her aracın kısa canlı örneği (yalnız tanıtım; oyun kaydına bir şey yazmaz). at: görseldeki yer [x, y, genişlik, yükseklik] yüzde
  const EQ = [
    { k: 'kimlik', n: 'Görev kimliği', d: 'Kuruma ait mesleki kimliğin. Tanıklarla görüşmede ve olay yerine girişte gösterilir.', w: 'Görüşmeler', at: [13, 49, 15, 12] },
    { k: 'defter', n: 'Not defteri', d: 'İfadeler, gözlemler ve kendi notların. Oyunda Dosya ve Zihin bu defterin karşılığıdır.', w: 'Dosya · Zihin', at: [7, 63, 19, 23] },
    { k: 'buyutec', n: 'Büyüteç', d: 'Küçük yazıları, çizikleri ve lifleri gösterir. Merceği yüzeyin üstünde tut.', w: 'İnceleme · araç tepsisi', demo: 'lens', at: [33, 64, 11, 26] },
    { k: 'kamera', n: 'Kamera', d: 'Önemli ayrıntıyı bulunduğu hâliyle belgeler. Kayıt ve görüntü karşılaştırmalarında kullanılır.', w: 'Kamera kayıtları', demo: 'flash', at: [50, 68, 15, 15] },
    { k: 'fener', n: 'El feneri', d: 'Karanlık köşelerdeki gizli nesneleri bulur. Işığı karanlık alanın üstünde gezdir.', w: 'Depo · avlu · sokak', demo: 'torch', at: [67.5, 45, 7, 18] },
    { k: 'uv', n: 'UV lambası', d: 'Gözle görülmeyen izleri (kan, silinmiş leke, ayak izi) gösterir.', w: 'İnceleme · araç tepsisi', demo: 'uv', at: [71, 64, 8, 22] },
    { k: 'torba', n: 'Delil torbaları', d: 'Toplanan her delil ayrı torbada, mühürlü saklanır. Oyunda Çanta bu torbaları tutar.', w: 'Çanta', at: [74, 41, 19, 22] },
    { k: 'telefon', n: 'Görev telefonu', d: 'Ekip bildirimleri ve laboratuvar sonuçları buraya gelir.', w: 'Ekip mesajları', at: [81, 66, 14, 20] },
  ];
  let eqSel = 'buyutec';
  function eqDemo(x) {
    if (x.demo === 'lens') return '<div class="eq-demo eq-lens" data-demo="lens"><p class="eq-tiny">Fiş no 0724 · Kasiyer: M.</p><i class="eq-glass"><b>Fiş no 0724 · Kasiyer: M.</b></i><small>Merceği yazının üstünde gezdir</small></div>';
    if (x.demo === 'torch') return '<div class="eq-demo eq-torch" data-demo="torch"><span class="eq-hid">🔑</span><small>Işığı karanlıkta gezdir</small></div>';
    if (x.demo === 'uv') return '<div class="eq-demo eq-uv" data-demo="uv"><span class="eq-trace"></span><small>Lambayı zeminde gezdir</small></div>';
    if (x.demo === 'flash') return '<div class="eq-demo eq-flash" data-demo="flash"><button type="button">Deklanşöre bas</button><small class="eq-shot" aria-live="polite"></small></div>';
    return '';
  }
  function inventory() {
    const sec = $('#main section') || $('#main'); if (!sec) return;
    const x = EQ.find((e) => e.k === eqSel) || EQ[0];
    sec.innerHTML = `<div class="eq-wrap"><header class="eq-head"><h2>Görev çantası</h2><p>Eşyalara dokun: her araç neyi gösterir, oyunda nerede kullanılır.</p></header>
      <div class="eq-bag"><img src="bolum01/gorev_cantasi.webp" alt="Açık görev çantası ve araçlar" draggable="false">${EQ.map((e) => `<button class="eq-hot${e.k === x.k ? ' on' : ''}" data-eq="${e.k}" style="left:${e.at[0]}%;top:${e.at[1]}%;width:${e.at[2]}%;height:${e.at[3]}%" aria-label="${esc(e.n)}" aria-pressed="${e.k === x.k}"><span>${esc(e.n)}</span></button>`).join('')}</div>
      <aside class="eq-info" aria-live="polite"><small>ARAÇ</small><h3>${esc(x.n)}</h3><p>${esc(x.d)}</p><p class="eq-where"><b>Kullanıldığı yer:</b> ${esc(x.w)}</p>${eqDemo(x)}</aside></div>`;
    $$('.eq-hot', sec).forEach((b) => b.addEventListener('click', () => { eqSel = b.dataset.eq; inventory(); }));
    const d = $('.eq-demo', sec); if (!d) return;
    const mv = (ev) => { const r = d.getBoundingClientRect(); d.style.setProperty('--x', (ev.clientX - r.left) + 'px'); d.style.setProperty('--y', (ev.clientY - r.top) + 'px'); d.classList.add('on'); };
    d.addEventListener('pointermove', mv); d.addEventListener('pointerdown', mv); d.addEventListener('pointerleave', () => d.classList.remove('on'));
    const fb = $('.eq-flash button', d);
    if (fb) fb.onclick = () => { d.classList.remove('shot'); void d.offsetWidth; d.classList.add('shot'); $('.eq-shot', d).textContent = 'Örnek kare çekildi (tanıtım; dosyaya eklenmez).'; };
  }
  function officeDecor() {
    const top = $('.office-top20') || $('#main section'); if (!top || $('.v46-decor')) return;
    const own = (S().owned || []).map((i) => (typeof products !== 'undefined' && products[i] ? products[i][0] : null)).filter(Boolean);
    top.insertAdjacentHTML('beforeend', `<div class="v46-decor"><b>Satın alınan dekorlar</b><p>${own.length ? esc(own.join(', ')) : 'Henüz dekor satın alınmadı.'}</p></div>`);
  }

  const base = window.render;
  window.render = function () {
    syncEarly();
    base.apply(this, arguments);
    try {
      document.documentElement.dataset.page = page;
      bar();
      if (page !== 'home') cancelAnimationFrame(rainRaf);
      if (page === 'home') home();
      if (page === 'credits' && !$('.v46-credit')) $('#main section')?.insertAdjacentHTML('beforeend', '<p class="v46-credit"><small>Türkiye haritası il sınırları: © OpenStreetMap katkıda bulunanlar, Open Database License (ODbL).</small></p>');
      if (!S()) return;
      if (page === 'team') team();
      if (page === 'center') { center(); scrollTo(0, 0); }
      if (page === 'map') map();
      if (page === 'office') { office(); officeDecor(); }
      if (page === 'inventory') inventory();
      if (page === 'shop') shop();
    } catch (err) { console.warn('arayuz-v46', err); }
  };
  syncEarly();
  // İlk ekran bu dosya yüklenmeden çizildi: bir kez yeniden çiz
  try { render(); } catch (err) { console.warn('arayuz-v46 ilk çizim', err); }
})();
