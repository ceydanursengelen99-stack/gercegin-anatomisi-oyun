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

  // ---- Ana menü (Revizyon 01): Beyoğlu'ndaki daire ofisi, yazısız arka plan + ayrı arayüz katmanı ----
  // Yazılar ve düğmeler HTML'dir; arka plan görseli yazı içermez. Görsel esnemez: ekranı örter, odak Galata Kulesi.
  let rainRaf = 0;
  const IC = {
    devam: '<path d="M3 7.5A1.5 1.5 0 0 1 4.5 6H9l2 2h8.5A1.5 1.5 0 0 1 21 9.5v8A1.5 1.5 0 0 1 19.5 19h-15A1.5 1.5 0 0 1 3 17.5z"/>',
    yeni: '<circle cx="10" cy="8" r="3.5"/><path d="M3.5 19.5c.8-3.4 3.4-5.5 6.5-5.5s5.2 1.6 6.1 3.9M18 11v6M15 14h6"/>',
    kilavuz: '<path d="M12 6.5C10 5.2 7 4.8 3.5 5.2v12.6C7 17.4 10 17.8 12 19.1c2-1.3 5-1.7 8.5-1.3V5.2C17 4.8 14 5.2 12 6.5zM12 6.5v12.6"/>',
    ayarlar: '<circle cx="12" cy="12" r="3"/><path d="M12 2.8v2.4M12 18.8v2.4M4.2 7.5l2.1 1.2M17.7 15.3l2.1 1.2M4.2 16.5l2.1-1.2M17.7 8.7l2.1-1.2M7.5 4.2l1.2 2.1M15.3 17.7l1.2 2.1M16.5 4.2l-1.2 2.1M8.7 17.7l-1.2 2.1"/>',
    jenerik: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="8" r="1.6"/><circle cx="12" cy="16" r="1.6"/><circle cx="8" cy="12" r="1.6"/><circle cx="16" cy="12" r="1.6"/><path d="M19 19l2.5 1.2"/>',
  };
  const ic = (k) => `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${IC[k]}</svg>`;
  // Ayarlardaki "Ana menü animasyonları" (varsayılan açık) ve sistemin azaltılmış hareket tercihi
  const menuAnim = () => GA.dset?.menuAnim !== false && !RM();
  // Yumuşak kararma ile ekran geçişi (animasyon kapalıysa doğrudan)
  function fadeGo(fn) {
    if (!menuAnim()) return fn();
    const v = document.createElement('div'); v.id = 'am-fade'; document.body.append(v);
    requestAnimationFrame(() => v.classList.add('on'));
    setTimeout(() => { fn(); setTimeout(() => { v.classList.remove('on'); setTimeout(() => v.remove(), 450); }, 60); }, 380);
  }
  function home() {
    const m = $('#main'), sec = $('section', m); if (!sec) return;
    m.classList.add('v46-home', 'am-home');
    document.documentElement.classList.toggle('am-still', !menuAnim());
    const kayit = !!S();
    const item = (k, label, on, primary) => `<li><button type="button" data-home="${k}" class="${primary ? 'am-primary' : ''}">${ic(k === 'basla' ? 'devam' : k)}<span>${label}</span>${primary ? '<b class="am-arrow" aria-hidden="true">→</b>' : ''}</button></li>`;
    // İlk kez oynayan (kayıt yok): "Kariyerime başla" öne çıkar; kayıt varsa "Soruşturmaya devam et"
    const list = kayit
      ? item('devam', 'Soruşturmaya devam et', 0, 1) + item('yeni', 'Yeni kariyer')
      : item('basla', 'Kariyerime başla', 0, 1);
    sec.className = 'hero am-hero';
    sec.innerHTML = `<img class="am-amblem" src="anamenu/amblem.webp" alt="Özel Soruşturmalar Dairesi amblemi" width="125" height="108">
      <div class="am-tag">ÖZEL SORUŞTURMALAR DAİRESİ</div><i class="am-rule" aria-hidden="true"></i>
      <h1>Gerçeğin<br>Anatomisi</h1>
      <p class="am-slogan">Her suç bir iz bırakır.</p>
      <ul class="stack am-menu">${list}${item('kilavuz', 'Oyun kılavuzu')}${item('ayarlar', 'Ayarlar')}${item('jenerik', 'Jenerik')}</ul>`;
    if (!$('.am-art', m)) m.insertAdjacentHTML('afterbegin', '<div class="am-art" aria-hidden="true"><canvas class="am-rain"></canvas><i class="am-lamp"></i></div><div class="am-shade" aria-hidden="true"></div>');
    const act = {
      devam: () => fadeGo(() => go('center')),
      basla: () => fadeGo(() => go('create')),
      yeni: () => v46confirm('Yeni kariyer başlatılsın mı?', 'Kayıtlı kariyerin (' + esc(s.name) + ') yeni kariyer oluşturulunca silinir. Devam etmek istersen “Soruşturmaya devam et”i seç.', 'Yeni kariyer başlat', () => fadeGo(() => go('create'))),
      kilavuz: () => fadeGo(() => go('guide')),
      ayarlar: () => fadeGo(() => go('settings')),
      jenerik: () => fadeGo(() => go('credits')),
    };
    sec.querySelectorAll('[data-home]').forEach((b) => { b.onclick = act[b.dataset.home]; });
    rain($('.am-rain', m));
  }
  // ---- Karakter oluşturma (Revizyon 02): ana menüyle ortak dil, yalnız arayüz ----
  // Görseller oyundaki orijinal görünüm dosyalarıdır (playerArts); görünüm verisi, sayılar ve mekanik değişmez.
  const CC_KISA = { 0: 'Kısa dalgalı saç', 2: 'Bakır saç', 6: 'Sarı saç', 7: 'Kıvırcık saç', 9: 'Uzun siyah saç', 11: 'Örgülü saç', 3: 'Kısa koyu saç', 5: 'Kumral saç', 15: 'Siyah kıvırcık saç', 16: 'Kızıl dalgalı saç', 17: 'Uzun toplu saç', 19: 'Kel ve sakallı' };
  const kisa = (i) => CC_KISA[i] || String(looks[i] || '').split(' · ')[0];
  function ccLabels() { document.querySelectorAll('#look-options .look-card').forEach((c) => { const sp = c.querySelector('span'); if (sp) sp.textContent = kisa(Number(c.dataset.look)); }); }
  function ccSync() {
    const i = typeof chosenLook === 'number' ? chosenLook : -1;
    const im = $('#avatar-preview-img'); if (im && i >= 0 && playerArts[i]) { im.onerror = null; if (im.getAttribute('src') !== playerArts[i]) im.src = playerArts[i]; im.alt = looks[i] || ''; }
    const ln = $('#am-selline'); if (ln) ln.innerHTML = i >= 0 ? `<i>Seçilen görünüm</i> ${esc(looks[i] || '')}` : '';
    ccLabels();
    const mini = $('#am-idmini');
    if (mini) { const mi = $('img', mini); if (i >= 0 && playerArts[i] && mi.getAttribute('src') !== playerArts[i]) mi.src = playerArts[i]; $('.cc-idname', mini).textContent = ($('.create-character input[name=name]')?.value || '').trim(); }
    const cn = $('#cc-card .cc-idname'); if (cn) cn.textContent = ($('.create-character input[name=name]')?.value || '').trim();
  }
  function createScreen() {
    const m = $('#main'); if (!m || !m.classList.contains('cc-v5')) return;
    m.classList.add('am-create');
    if (!$('.am-brand', m)) m.insertAdjacentHTML('afterbegin', '<div class="am-brand"><img src="anamenu/amblem.webp" alt="" width="125" height="108"><span>Gerçeğin<br>Anatomisi</span></div>');
    const form = $('.create-character form', m);
    if (form?.elements.name) form.elements.name.placeholder = 'Adını ve soyadını gir';
    const pv = $('.cc-prev', m);
    if (pv && !$('.am-pframe', pv)) {
      const im = $('#avatar-preview-img', pv), lb = $('#avatar-preview-label', pv);
      const fr = document.createElement('div'); fr.className = 'am-pframe'; im.before(fr); fr.append(im);
      const cap = document.createElement('div'); cap.className = 'am-pcap'; cap.innerHTML = '<i>Seçilen görünüm</i>'; fr.after(cap); if (lb) cap.append(lb);
    }
    if (form && !$('#am-selline', form)) $('.avatar-studio', form)?.insertAdjacentHTML('afterend', '<p id="am-selline" aria-hidden="true"></p>');
    // Revizyon 03: 2. adım araştırmacı kimliği. Geniş ekranda sağdaki çerçeve kimlik kartına dönüşür; dar ekranda panel içinde küçük kimlik.
    if (pv && !$('.am-idhead', pv)) $('.am-pframe', pv)?.insertAdjacentHTML('beforebegin', '<div class="am-idhead" aria-hidden="true"><img src="anamenu/amblem.webp" alt=""><span>Araştırmacı kimliği</span></div>');
    if (form && !$('#am-idmini', form)) $('#ga-idpath', form)?.insertAdjacentHTML('beforebegin', '<div id="am-idmini" aria-label="Araştırmacı kimliği"><div class="am-pframe"><img alt=""></div><div><small>Araştırmacı kimliği</small><b class="cc-idname"></b><i class="cc-idrole">Yeni araştırmacı</i></div></div>');
    const nm = form?.elements.name;
    if (nm && !nm._amId) { nm._amId = true; nm.addEventListener('input', ccSync); }
    if (!window._amLook && window.chooseLook) { const ol = window.chooseLook; window._amLook = true; window.chooseLook = (i) => { ol(i); if (page === 'create') ccSync(); }; }
    if (!window._amGender && window.chooseGender) { const og = window.chooseGender; window._amGender = true; window.chooseGender = (g) => { og(g); if (page === 'create') ccSync(); }; }
    ccSync();
  }
  // Ayarlar: ana menü animasyonları (kayıtlı kariyer olmasa da görünür)
  function menuAnimSetting() {
    const sec = $('#main section'); if (!sec || $('[data-menu-anim]', sec)) return;
    const on = GA.dset?.menuAnim !== false;
    sec.insertAdjacentHTML('beforeend', `<h3>Görüntü</h3><label><input type="checkbox" data-menu-anim ${on ? 'checked' : ''}> Ana menü animasyonları <small>· camda yağmur, hafif yakınlaşma, yumuşak geçişler</small></label>`);
    $('[data-menu-anim]', sec).addEventListener('change', (e) => { if (GA.dset) { GA.dset.menuAnim = e.target.checked; GA.saveDset?.(); } });
  }
  // Camda yağmur: yalnız pencere alanında, yavaş akan damlalar ve duran damlacıklar. 30 kare/sn; sekme gizliyken durur.
  function rain(c) {
    cancelAnimationFrame(rainRaf);
    if (!c || !menuAnim()) { if (c) c.style.display = 'none'; return; }
    const x = c.getContext('2d'); let W, H, last = 0; const drops = [], dots = [];
    const size = () => { const r = c.getBoundingClientRect(); W = c.width = Math.round(r.width); H = c.height = Math.round(r.height); };
    size();
    for (let i = 0; i < 46; i++) drops.push([Math.random() * W, Math.random() * H, 1 + Math.random() * 1.6, .35 + Math.random() * 1.1, 8 + Math.random() * 18]);
    for (let i = 0; i < 70; i++) dots.push([Math.random(), Math.random(), .6 + Math.random() * 1.2]);
    const step = (ts) => {
      if (!c.isConnected) return;
      rainRaf = requestAnimationFrame(step);
      if (ts - last < 33) return; last = ts;
      if (c.width !== Math.round(c.getBoundingClientRect().width)) size();
      x.clearRect(0, 0, W, H);
      x.fillStyle = 'rgba(220,232,240,.22)';
      for (const d of dots) { x.beginPath(); x.arc(d[0] * W, d[1] * H, d[2], 0, 6.283); x.fill(); }
      x.lineCap = 'round';
      for (const d of drops) {
        const g = x.createLinearGradient(d[0], d[1] - d[4], d[0], d[1]);
        g.addColorStop(0, 'rgba(220,232,240,0)'); g.addColorStop(1, 'rgba(230,240,246,.42)');
        x.strokeStyle = g; x.lineWidth = d[2]; x.beginPath(); x.moveTo(d[0], d[1] - d[4]); x.lineTo(d[0], d[1]); x.stroke();
        d[1] += d[3]; d[0] += Math.sin((d[1] + d[0]) / 40) * .15;
        if (d[1] - d[4] > H) { d[1] = -Math.random() * 40; d[0] = Math.random() * W; }
      }
    };
    rainRaf = requestAnimationFrame(step);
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
      if (page !== 'home') { cancelAnimationFrame(rainRaf); $('#main')?.classList.remove('v46-home', 'am-home'); }
      if (page === 'home') home();
      if (page !== 'create') $('#main')?.classList.remove('am-create'); else createScreen();
      if (page === 'settings') menuAnimSetting();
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
