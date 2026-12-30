// ============================================================================
// Kalabalık arka avlu (Bölüm 01): süreli eşya bulma.
//  - Avluya ilk girişte arama duyurulur: 14 eşya, aynı anda 6'sı alttaki şeritte. Süre 3 dakika.
//  - Bulunan eşya sahneden kalkar (altında eski, boş avlunun aynı pikselleri var). Sıradaki ad şeride gelir.
//  - Süre dolarsa eşyalar yerine döner, arama baştan başlar. Ceza yok.
//  - Arama bitmeden avludaki deliller incelenemez, araçlar kapalıdır; dokununca delil olduğu söylenmez.
//  - Arama bitince avlu boşalır; kapı eşiğinin önündeki sürükleme izi açıkta kalır.
// Hikâye değişmez: eşyaların hiçbiri delil, şüpheli ya da bulgu değildir.
// Görseller: araclar/avlu_esyalar.py (sahne_avlu.webp boş zemin + avlu_e_<id>.webp eşya katmanları).
// Süreli delil avı (V5): sol üstte büyük sayaç (son 30 sn turuncu, son 10 sn kırmızı), üstte kombo, sağ üstte puan ve ilerleme.
//  - Art arda 4 sn içinde bulunan her eşya komboyu yükseltir (×2…×5, +100…+500); süre dolunca çarpan sıfırlanır.
//  - Listede olmayan eşyaya dokunmak: −2 sn, −50 puan. 3 ücretsiz ipucu: bulunmamış bir eşyanın bölgesi kısa süre aydınlanır.
//  - Bitince: kalan her sn +10, hatasız +500, ipucusuz +300; başarı seviyesi ve ödül yalnız ilk tamamlamada verilir (tekrar oynanıp çoğaltılamaz).
// Kayıt: s.b1.avlu = { bak: [bulunan], on: 1 (arama sürüyor), left: kalan sn, ok: 1 (arama bitti), kova: 1,
//   sc: puan, k: kombo, mx: en yüksek kombo, wr: yanlış, hu/hv: ipucu, res: { sc, sn, tier, ... } (sonuç), rs: 1 (sonuç kartı kapandı) }.
// ============================================================================
(function () {
  const b1 = window.b1, K = b1._k, Z = window.B1_ZIHIN;
  const E = () => K.E();
  const st = () => { const e = E(); e.avlu ||= {}; e.avlu.bak ||= []; return e.avlu; };
  const SURE = 180, IPUCU_SN = 10, KOMBO_MS = 4000, YANLIS_SN = 2, YANLIS_P = 50, IPUCU_HAK = 3, PARLA_MS = 2600;
  const KOMBO_AD = ['', 'Normal', 'Hızlı keşif', 'Keskin göz', 'Usta gözlemci', 'Kusursuz seri'];
  // Başarı seviyeleri (puan ve tamamlama süresi birlikte). Ödüller yalnız ilk tamamlamada.
  const TIERS = [
    { id: 'efsane', ad: 'Efsanevi Dedektif', p: 7000, sn: 60, xp: 150, g: 100, kr: 1, sk: [4, 3], not: 1 },
    { id: 'usta', ad: 'Usta Araştırmacı', p: 5000, sn: 90, xp: 100, g: 75, kr: 0, sk: [3, 2], not: 1 },
    { id: 'keskin', ad: 'Keskin Göz', p: 3000, sn: 120, xp: 60, g: 40, kr: 1, sk: [2, 2], not: 0 },
    { id: 'basarili', ad: 'Başarılı Araştırmacı', p: 1500, sn: 180, xp: 30, g: 20, kr: 0, sk: [2, 1], not: 0 },
    { id: 'tamam', ad: 'Arama tamamlandı', p: 0, sn: 99999, xp: 15, g: 10, kr: 0, sk: [1, 1], not: 0 },
  ];
  // Defne'nin ek gözlem notu: yeni bilgi değil, avluda zaten bulunan ize dikkat çeker (hikâye değişmez)
  const DEFNE_NOT = 'Defne’nin notu: Eşiğin önündeki zemin avlunun geri kalanından temiz. Kapıya doğru bir şey sürüklenmiş olabilir; izi fenerle takip et.';
  // Katman konumları (sahnenin yüzdesi; araclar/avlu_esyalar.py çıktısı) · ad · bulununca söylenen
  const IT = {
    karton: { box: [12.5, 47.57, 13.59, 28.54], w: 'Pencerenin altında, üst üste.', name: 'Karton koliler', t: 'Islak, boş koliler. Kaldırınca arkasından bir kedi fırlayıp kaçtı.' },
    meyvekasa: { box: [25.47, 53.19, 13.28, 13.61], w: 'Kolilerin sağında, tenekelerin üstünde.', name: 'Meyve kasası', t: 'Boş bir tahta meyve kasası; dibinde çürük yapraklar.' },
    teneke: { box: [23.12, 66.46, 15.35, 14.1], w: 'Kolilerin önünde, yerde.', name: 'Yağ tenekeleri', t: 'Boş, paslı zeytinyağı tenekeleri.' },
    cuval: { box: [37.89, 59.38, 9.41, 19.93], w: 'Kapı eşiğinin solunda.', name: 'Çuval', t: 'Ağır bir çuval kuru fasulye. Ağzı dikili.' },
    ekmek: { box: [10.12, 69.24, 7.11, 11.67], w: 'Konteynerin hemen yanında, yerde.', name: 'Ekmek poşeti', t: 'Poşette bayat ekmekler.' },
    gazete: { box: [6.33, 75.21, 23.67, 15.97], w: 'Sol altta, konteynerin dibinde.', name: 'Gazeteler', t: 'İple bağlı dünkü gazeteler; bayiye geri gidecek.' },
    supurge: { box: [65.08, 41, 4.65, 33.9], w: 'Oluğun solunda, duvara dayalı.', name: 'Süpürge', t: 'Saplı süpürge.' },
    paspas: { box: [69.1, 40.56, 4.61, 33.96], w: 'Süpürgenin hemen yanında.', name: 'Paspas', t: 'Paspasın sapı yosun tutmuş.' },
    bisiklet: { box: [74.77, 44.31, 8.98, 28.96], w: 'Sağda, kasaların önünde.', name: 'Bisiklet', t: 'Zinciri olmayan, paslı bir bisiklet.' },
    beyazposet: { box: [79.61, 58.89, 6.68, 17.5], w: 'Bisikletin dibinde.', name: 'Beyaz çöp poşeti', t: 'Poşette boş pet şişeler.' },
    sise: { box: [93.12, 59.79, 6.88, 13.19], w: 'En sağda, kasanın içinde.', name: 'Boş şişeler', t: 'Depozitolu boş şişeler.' },
    tup: { box: [85.86, 59.24, 6.37, 16.94], w: 'Sağda, kasaların önünde; gri ve iri.', name: 'Tüp', t: 'Dolu bir tüp; kenara yuvarladın.' },
    sandalye: { box: [81.48, 75.21, 18.52, 24.79], w: 'Sağ alt köşede, devrilmiş.', name: 'Devrik sandalye', t: 'Kırık bir sandalye.' },
    kova: { box: [73.52, 75.76, 8.91, 15.9], w: 'Kapının sağında, oluğun ızgarasının üstünde.', name: 'Kova', t: 'Kovayı ızgaranın üstünden kaldırdın. Izgara artık açıkta.' },
  };
  // V5 yeni eşya görselleri (kullanıcının verdiği şeffaf, tam silüetli dosyalar): görselin tam kutusu.
  // Görsel kendi oranıyla yerleşir (esnetilmez); görünür silüet eski kutuya sığar ve tabanı aynı zemin çizgisindedir.
  // Tüp, kasaların önünde zemine otursun diye 18 px (1,25%) aşağı indirildi.
  // Tıklama kutusu (IT.box) görünür silüettir. Diğer altı eşya eski katmanlarını ve kutularını korur.
  const IMG = {
    bisiklet: [74.44, 43.83, 9.61, 29.75],
    ekmek: [9.17, 69.05, 9.02, 12.02],
    gazete: [6.09, 74.92, 24.14, 16.56],
    teneke: [21.88, 66.15, 17.85, 14.58],
    beyazposet: [79.28, 57.82, 7.43, 19.13],
    tup: [84.38, 58.48, 9.4, 18.32],
    sandalye: [81.19, 73.15, 19.09, 28.28],
    kova: [72.35, 74.53, 11.49, 18.24],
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
  const fmt = (n) => { n = Math.max(0, n); return `${String(Math.floor(n / 60)).padStart(2, '0')}:${String(n % 60).padStart(2, '0')}`; };
  const nf = (n) => Math.round(n).toLocaleString('tr-TR');
  const sc = () => st().sc || 0;
  const tierOf = (p, sn) => TIERS.find((x) => p >= x.p && sn <= x.sn) || TIERS[TIERS.length - 1];
  const left = () => { const d = st(); if (typeof d.left !== 'number') d.left = SURE; return d.left; };

  function layers() {
    if (!on()) return '';
    const d = st(), gone = (id) => passed() || d.bak.includes(id) || (id === 'kova' && !kovaOn());
    return Z_ORDER.map((id) => `<img class="avl-e${gone(id) ? ' gone' : ''}" data-e="${id}" src="bolum01/avlu_e_${id}.webp" alt="" draggable="false" style="${pos(IMG[id] || IT[id].box)}">`).join('')
;
  }
  function hits() {
    if (!on() || passed()) return '';
    return Z_ORDER.filter((id) => !st().bak.includes(id)).map((id) => `<button class="avl-hit" data-avl="${id}" style="${pos(IT[id].box)}" aria-label="${K.esc(IT[id].name)}"></button>`).join('');
  }
  function introHtml() {
    const again = st().left === 0;
    return `<div class="avl-intro" role="dialog" aria-label="Avlu araması"><b>${again ? 'Süre doldu' : 'Avlu araması'}</b>
        <p>${again ? 'Eşyalar yerine kondu; arama baştan başlıyor. Soruşturma kilitlenmez, istediğin kadar deneyebilirsin.' : 'Önce avluyu boşalt. Altta aynı anda altı eşya görünür; bulduğunu sahneden kaldırırsın, sıradaki eşya gelir.'}</p>
        <p class="avl-rule"><span>14 eşya</span><span>Süre ${fmt(SURE)}</span><span>4 sn içinde art arda bul: kombo</span><span>${IPUCU_HAK} ücretsiz ipucu</span></p>
        <p class="avl-note">Listede olmayan eşyaya dokunmak −${YANLIS_SN} sn ve −${YANLIS_P} puan. Arama bitmeden avludaki izler incelenemez.</p>
        <button type="button" class="e1-primary" data-avl-start>${again ? 'Yeniden başla' : 'Aramayı başlat'}</button></div>`;
  }
  const hintsLeft = () => Math.max(0, IPUCU_HAK - (st().hu || 0));
  function stripHtml(fresh = []) {
    const d = st();
    if (passed()) return '';
    if (!d.on) return introHtml();
    return `<div class="avl-strip" role="status" aria-live="polite"><ul>${wanted().map((id) => `<li${fresh.includes(id) ? ' class="new"' : ''}><button type="button" data-avl="${id}" title="${K.esc(IT[id].name)} · Defne yerini tarif etsin (−${IPUCU_SN} sn)"><img src="bolum01/avlu_k_${id}.webp" alt="" draggable="false"><span>${K.esc(IT[id].name)}</span></button></li>`).join('')}</ul><button type="button" class="avl-hintbtn" data-avl-hint ${hintsLeft() ? '' : 'disabled'} title="Bulunmamış bir eşyanın bölgesi kısa süre aydınlanır"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.6.5 1 1.2 1 2V16h5.2v-.2c0-.8.4-1.5 1-2A6 6 0 0 0 12 3Z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg><span>İpucu ${hintsLeft()}/${IPUCU_HAK}</span></button></div>`;
  }
  const clockCls = (n) => (n <= 10 ? ' crit' : n <= 30 ? ' warn' : '');
  function hudHtml() {
    const d = st();
    if (passed() || !d.on) return '';
    const n = found(), k = d.k || 0, m = Math.min(k, 5);
    return `<div class="avl-clock${clockCls(left())}"><small>Kalan süre</small><b class="avl-time${left() <= 30 ? ' low' : ''}">${fmt(left())}</b><i><span style="width:${(left() / SURE) * 100}%"></span></i></div>
      <div class="avl-combo${k >= 2 ? ' on' : ''}" aria-live="polite"><b>×${m || 1}</b><span>${KOMBO_AD[m] || ''}</span><i><span></span></i><em>${k >= 2 ? '+' + 100 * m : ''}</em></div>
      <div class="avl-score"><small>Puan</small><b>${nf(sc())}</b><span class="avl-n">${n}/${ALL.length} bulundu</span><i><span style="width:${(n / ALL.length) * 100}%"></span></i></div>`;
  }
  function resultHtml() {
    const r = st().res; if (!r) return '';
    const T = TIERS.find((x) => x.id === r.tier) || TIERS[TIERS.length - 1];
    return `<div class="avl-res" role="dialog" aria-label="Avlu araması sonucu"><div class="avl-res-c avl-t-${T.id}"><div class="avl-res-a">
      <svg class="avl-cup" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 4h8v5a4 4 0 0 1-8 0V4Zm0 2H5a3 3 0 0 0 3 4m8-4h3a3 3 0 0 1-3 4M12 13v4m-4 3h8" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"/></svg>
      <h3>${K.esc(T.ad)}</h3><p class="avl-res-s">Arka avlu başarıyla incelendi.</p>
      <strong class="avl-res-p">${nf(r.sc)}</strong><small class="avl-res-pl">Toplam puan</small>
      <div class="avl-res-g"><div><b>${fmt(r.sn)}</b>Tamamlama süresi</div><div><b>${ALL.length}/${ALL.length}</b>Bulunan eşya</div><div><b>×${Math.min(r.mx || 1, 5)}</b>En yüksek kombo</div></div>
      </div><div class="avl-res-b"><ul class="avl-res-d"><li><span>Bulma ve kombo</span><b>${nf(r.base)}</b></li><li><span>Kalan süre (${r.left} sn × 10)</span><b>+${nf(r.left * 10)}</b></li><li><span>Hiç yanlış dokunmadan</span><b>${r.wr ? '—' : '+500'}</b></li><li><span>İpucu kullanmadan</span><b>${r.hint ? '—' : '+300'}</b></li></ul>
      <h4>Kazanılan ödüller</h4>
      <div class="avl-res-r"><div><b>+${r.xp} XP</b></div><div><b>+${r.g} altın</b></div>${r.kr ? `<div><b>+${r.kr} kriminal kredi</b></div>` : ''}${r.not ? '<div><b>Ek gözlem notu</b></div>' : ''}</div>
      ${r.not ? `<p class="avl-res-not">${K.esc(DEFNE_NOT)}</p>` : ''}
      <p class="avl-res-k">Kariyer: Gözlem +${r.sk[0]} · Saha araştırması +${r.sk[1]}</p>
      <button type="button" class="e1-primary" data-avl-close>Avluyu incele</button></div></div></div>`;
  }
  const ui = () => {
    if (!on()) return '';
    if (passed()) return st().res && !st().rs ? resultHtml() : '';
    return `<div class="avl-hud">${hudHtml()}</div><div class="avl-list">${stripHtml()}</div>`;
  };
  function refresh(fresh) {
    const c = document.querySelector('.avl-list'); if (c) c.innerHTML = stripHtml(fresh || []);
    const h = document.querySelector('.avl-hud'); if (h) { const on2 = (st().k || 0) >= 2; h.innerHTML = hudHtml(); if (on2) comboBar(); }
  }
  // Kombo çubuğu kalan pencereye göre akar (yeniden çizimde baştan başlamasın)
  function comboBar() {
    const bar = document.querySelector('.avl-combo i span'); if (!bar || !comboEnd) return;
    const rest = Math.max(0, comboEnd - Date.now());
    bar.style.transition = 'none'; bar.style.width = (rest / KOMBO_MS) * 100 + '%'; void bar.offsetWidth;
    bar.style.transition = `width ${rest}ms linear`; bar.style.width = '0%';
  }
  function scoreHud() {
    const h = document.querySelector('.avl-hud'); if (!h || !h.querySelector('.avl-score')) return;
    h.querySelector('.avl-score b').textContent = nf(sc()); h.querySelector('.avl-n').textContent = `${found()}/${ALL.length} bulundu`;
    h.querySelector('.avl-score i span').style.width = (found() / ALL.length) * 100 + '%';
  }
  function clockHud() {
    const d = st(), c = document.querySelector('.avl-clock'); if (!c) return;
    c.classList.toggle('warn', d.left <= 30 && d.left > 10); c.classList.toggle('crit', d.left <= 10);
    const bar = c.querySelector('i span'); if (bar) bar.style.width = (Math.max(0, d.left) / SURE) * 100 + '%';
  }

  function say(t, b) { const d = b1.depo; if (d?.say) d.say(t, b ? [b[0] + b[2] / 2, b[1] + b[3] / 2] : null); else K.toast(t); }
  function start() {
    const d = st();
    if (passed()) return;
    d.on = 1; d.left = SURE; d.bak = []; d.t0 = Date.now(); d.sc = 0; d.k = 0; d.mx = 0; d.wr = 0; d.hu = 0; d.hv = 0; comboOff();
    if (!kovaOn() && !d.kova) d.kova = 1;
    if (d.kova) d.bak.push('kova'); // ızgaradaki kova daha önce kaldırıldıysa listede bulunmuş sayılır
    K.persist(); b1.rerender?.() || K.render?.();
    say('Süre başladı. Alttaki eşyaları sahnede bul; art arda bulursan kombo yaparsın.', null);
  }
  function finish() {
    const d = st(); d.on = 0; comboOff();
    const sn = Math.max(0, SURE - left()), lf = Math.max(0, left()), base = d.sc || 0, hint = (d.hu || 0) + (d.hv || 0);
    const total = base + lf * 10 + (d.wr ? 0 : 500) + (hint ? 0 : 300);
    const T = tierOf(total, sn);
    if (!d.res) { // ödül yalnız ilk tamamlamada: aynı arama tekrar oynanıp ödül çoğaltılamaz
      const xpv = GA.addXp(T.xp, 'Gözlem', T.sk[0]);
      s.skills ||= {}; s.skills['Saha araştırması'] = (s.skills['Saha araştırması'] || 0) + T.sk[1];
      s.gold = (s.gold || 0) + T.g; if (T.kr) s.credit = (s.credit || 0) + T.kr;
      if (T.not) K.logEvent(DEFNE_NOT);
      d.res = { sc: total, base, left: lf, sn, tier: T.id, mx: d.mx || 1, wr: d.wr || 0, hint, xp: xpv, g: T.g, kr: T.kr, not: T.not, sk: T.sk };
    }
    d.ok = 1; K.persist();
    GA.audio?.sfx?.('bulmaca_tamam');
    K.render?.();
  }
  function closeRes() {
    const d = st(); d.rs = 1; K.persist(); K.render?.();
    setTimeout(() => b1.mek?.bark(1, 'Avlu boşaldı. Artık zemin açıkta; izleri kendin oku. Fener karanlığı, büyüteç küçük ayrıntıyı gösterir.'), 500);
  }
  // Kombo: her bulunan eşya 4 sn'lik pencereyi yeniler; pencere kapanınca çarpan sıfırlanır
  let comboT = null, comboEnd = 0;
  function comboOff() {
    clearTimeout(comboT); comboT = null; comboEnd = 0;
    const d = st(); d.k = 0;
    const c = document.querySelector('.avl-combo'); if (c) { c.classList.remove('on', 'pop'); c.querySelector('em').textContent = ''; }
  }
  function comboHit() {
    const d = st(); d.k = (d.k || 0) + 1; d.mx = Math.max(d.mx || 0, d.k);
    const m = Math.min(d.k, 5), p = 100 * m; d.sc = (d.sc || 0) + p;
    clearTimeout(comboT); comboEnd = Date.now() + KOMBO_MS; comboT = setTimeout(comboOff, KOMBO_MS);
    const c = document.querySelector('.avl-combo');
    if (c) {
      c.querySelector('b').textContent = '×' + m; c.querySelector('span').textContent = KOMBO_AD[m]; c.querySelector('em').textContent = d.k >= 2 ? '+' + p : '';
      c.classList.toggle('on', d.k >= 2);
      if (d.k >= 2) { c.classList.remove('pop'); void c.offsetWidth; c.classList.add('pop'); comboBar(); }
    }
    return p;
  }
  function popPts(b, txt, bad) {
    const w = document.getElementById('e1-world'); if (!w || !b) return;
    const el = document.createElement('div'); el.className = 'avl-pts' + (bad ? ' bad' : ''); el.textContent = txt;
    el.style.left = (b[0] + b[2] / 2) + '%'; el.style.top = (b[1] + b[3] * 0.3) + '%'; w.appendChild(el); setTimeout(() => el.remove(), 1100);
  }
  function timeUp() {
    const d = st(); d.on = 0; d.left = 0; d.bak = []; d.sc = 0; comboOff(); if (!(Z.stepOf(E(), 'oluk') > 0 || has('belge'))) d.kova = 0;
    K.persist(); GA.audio?.sfx?.('yanlis'); K.render?.();
    say('Süre doldu. Eşyalar yerine kondu.', null);
  }
  function mark(id) {
    const d = st(); if (d.bak.includes(id)) return false;
    const before = wanted();
    d.bak.push(id); if (id === 'kova') d.kova = 1;
    const p = comboHit(); popPts(IT[id].box, '+' + p, false);
    const nw = wanted().filter((x) => !before.includes(x));
    document.querySelector(`.avl-e[data-e="${id}"]`)?.classList.add('gone');
    document.querySelector(`.avl-hit[data-avl="${id}"]`)?.remove();
    const li = document.querySelector(`.avl-list [data-avl="${id}"]`)?.closest('li');
    if (li) li.classList.add('got');
    GA.audio?.sfx?.('bulundu');
    K.persist();
    scoreHud();
    if (done()) { setTimeout(finish, 600); return true; }
    setTimeout(() => refresh(nw), li ? 650 : 0);
    return true;
  }
  function tap(id) {
    if (!on() || !ALL.includes(id) || passed()) return;
    if (!st().on) { say('Önce aramayı başlat.', null); return; }
    const d = st(), b = IT[id].box;
    if (d.bak.includes(id)) return;
    if (!wanted().includes(id)) { wrong(id); return; }
    // Meyve kasası tenekelerin üstünde durur: önce kasa kalkar (havada kalmasın). Ceza yok, kombo bozulmaz.
    if (id === 'teneke' && !d.bak.includes('meyvekasa')) { GA.audio?.sfx?.('tik'); say('Tenekelerin üstünde meyve kasası duruyor; önce kasayı kaldır.', b); return; }
    mark(id); say(IT[id].t, b);
  }
  // Listede olmayan eşya: −2 sn, −50 puan (kombo bozulmaz)
  function wrong(id) {
    const d = st(), b = IT[id].box;
    d.wr = (d.wr || 0) + 1; d.left = Math.max(1, left() - YANLIS_SN); d.sc = Math.max(0, (d.sc || 0) - YANLIS_P);
    GA.audio?.sfx?.('yanlis'); popPts(b, `−${YANLIS_SN} sn`, true);
    const t = document.querySelector('.avl-time'); if (t) t.textContent = fmt(d.left);
    clockHud(); scoreHud();
    const c = document.querySelector('.avl-clock'); if (c) { c.classList.remove('hit'); void c.offsetWidth; c.classList.add('hit'); }
    K.persist();
    say(`${IT[id].name}: şu an listede yok. −${YANLIS_SN} sn, −${YANLIS_P} puan.`, b);
  }
  function panTo(b) {
    const sc2 = document.getElementById('b1-stage'), w = document.getElementById('e1-world'); if (!sc2 || !w || !b1.panToX) return;
    const W = sc2.getBoundingClientRect(), R2 = w.getBoundingClientRect(), c = R2.left + R2.width * (b[0] + b[2] / 2) / 100;
    if (c < W.left + 40 || c > W.right - 40) b1.panToX((b[0] + b[2] / 2) / 100);
  }
  // Ücretsiz ipucu (3 hak): listedeki ilk bulunmamış eşyanın bölgesi kısa süre aydınlanır. Normal oyunda hiçbir işaret yoktur.
  function glow() {
    if (!running() || !hintsLeft()) return;
    const id = wanted()[0]; if (!id) return;
    const d = st(); d.hu = (d.hu || 0) + 1; K.persist();
    const w = document.getElementById('e1-world'), b = IT[id].box; if (!w) return;
    w.querySelectorAll('.avl-glow').forEach((x) => x.remove());
    const el = document.createElement('div'); el.className = 'avl-glow'; el.setAttribute('style', pos(b)); w.appendChild(el);
    setTimeout(() => el.remove(), PARLA_MS); panTo(b);
    refresh(); GA.audio?.sfx?.('tik');
    say(`İpucu: ${IT[id].name} aydınlanan yerde.`, null);
  }
  // İpucu: listedeki ada dokununca Defne yerini sözle tarif eder (daire ya da ok yok); süreden düşer
  function hint(id) {
    if (!on() || !IT[id] || st().bak.includes(id) || !running()) return;
    const d = st(); d.hv = (d.hv || 0) + 1; d.left = Math.max(1, left() - IPUCU_SN); refresh(); K.persist();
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
      clockHud();
      if (d.left % 10 === 0) K.persist();
      if (d.left <= 0) { clearInterval(tick); timeUp(); }
    }, 1000);
  }
  function bind() {
    if (!on()) return;
    document.querySelector('[data-avl-close]')?.addEventListener('click', (ev) => { ev.stopPropagation(); closeRes(); });
    const ls = document.querySelector('.avl-list');
    ls?.addEventListener('click', (ev) => {
      if (ev.target.closest('[data-avl-start]')) { ev.stopPropagation(); start(); return; }
      if (ev.target.closest('[data-avl-hint]')) { ev.stopPropagation(); glow(); return; }
      const b = ev.target.closest('[data-avl]'); if (b) { ev.stopPropagation(); hint(b.dataset.avl); }
    });
    if (running()) clock();
    if (!passed()) requestAnimationFrame(() => b1.panBottom?.()); // arama sürerken yerdeki eşyalar görünür kalsın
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
  const _kombo = () => comboOff();
  b1.avlu = { layers, hits, ui, bind, tap, hint, glow, blocks, blocked, done, passed, running, wanted, start, closeRes, ids: ALL, SURE, _tick, _kombo, GATE, TIERS, tierOf, score: sc, hintsLeft };
})();
