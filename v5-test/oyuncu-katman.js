// Oyuncu katmanı (bütün bölümler için ortak): oyuncunun kendi elleri, kolları ve omzu.
// Kariyer oluştururken seçilen görünüm (s.look) cinsiyeti, ten rengini, saçı ve kıyafeti belirler; burada
// ayrı bir seçim yoktur, var olan kayıt aynen okunur. Mekân görselleri ortaktır; oyuncuya ait her şey
// bağımsız katmandır:
//  - El pozları (oyuncu/el_<k|e>_<poz>.webp): eldiven ve araç olduğu gibi; kol kumaşı ve bilekteki ten,
//    maskeyle (…_m.png: R = kol, G = ten) tarayıcıda görünümün renklerine boyanır.
//  - Omuz üstü (oyuncu/omuz_<görünüm>.webp): görüşmelerde arkadan saç, ense ve omuz; yüz görünmez.
// Bölümler yalnız hangi ekranda hangi pozun kullanılacağını bildirir: OYUNCU.ctx(fn) (bkz. bolum01-oyuncu.js).
(function () {
  'use strict';
  const DIR = 'oyuncu/';
  // Görünüm profilleri: v26 görünüm listesindeki sırayla (playerArts / looks). Ten ve kıyafet renkleri
  // görünüm portrelerinden alındı; cinsiyet v26'daki kuralla aynı (0–2 ve 6–13 kadın).
  const P = [
    ['k', '#d6a487', '#cfc2a9', 'Fildişi gömlek'], ['k', '#c79673', '#5b5a38', 'Adaçayı ceket'], ['k', '#e2b398', '#23272f', 'Lacivert blazer'],
    ['e', '#c48f6c', '#21252d', 'Lacivert iş gömleği'], ['e', '#bf8a66', '#6a5e3e', 'Haki ceket'], ['e', '#d6a588', '#38383b', 'Antrasit palto'],
    ['k', '#e8c0a4', '#1d2538', 'Lacivert blazer'], ['k', '#6b4330', '#4e4a33', 'Haki saha ceketi'], ['k', '#e6b89a', '#cdc2ab', 'Fildişi gömlek'],
    ['k', '#c9966f', '#1c1b1b', 'Siyah deri ceket'], ['k', '#e2b49a', '#3a3840', 'Antrasit blazer'], ['k', '#9a6646', '#8a7656', 'Bej kanvas ceket'],
    ['k', '#c08e6c', '#1f1d1d', 'Siyah gömlek'], ['k', '#7a4c34', '#dcd2c0', 'Fildişi gömlek ve yelek'], ['e', '#d2a183', '#3e2a20', 'Kahverengi deri ceket'],
    ['e', '#5e3b2a', '#1a1a1c', 'Siyah gömlek'], ['e', '#e0ad92', '#4a3426', 'Kahverengi deri trençkot'], ['e', '#b98563', '#1b1a1a', 'Siyah deri ceket'],
    ['e', '#dcae94', '#202022', 'Siyah ceket'], ['e', '#5a3828', '#262b36', 'Lacivert takım'], ['e', '#c08c6a', '#2e2e32', 'Koyu gri gömlek'],
    ['e', '#c79a76', '#18181a', 'Siyah ceket ve kapüşonlu'],
  ];
  // Poz uç noktaları: [genişlik, yükseklik, uç x, uç y] (parmak ucu / fener ağzı / büyüteç merkezi / fare)
  const POZ = {
    k_tut: [783, 728, 20, 40], k_el: [885, 889, 72, 41], k_buyutec: [802, 766, 231, 231], k_fener: [727, 672, 61, 44], k_uv: [715, 692, 52, 35], k_fare: [812, 621, 42, 63],
    e_tut: [727, 672, 28, 62], e_el: [850, 834, 57, 30], e_buyutec: [686, 730, 159, 160], e_fener: [839, 817, 33, 69], e_uv: [751, 766, 28, 19], e_fare: [784, 709, 41, 56],
  };
  const S = () => { try { return typeof s !== 'undefined' ? s : window.s; } catch (_) { return null; } };
  function look() {
    const s = S(); if (Number.isInteger(s?.look) && P[s.look]) return s.look;
    return s?.avatar === 'Erkek araştırmacı' ? 3 : 0;
  }
  function profile() { const i = look(), p = P[i]; return { look: i, g: p[0], ten: p[1], kiyafet: p[2], kiyafetAd: p[3], omuz: `${DIR}omuz_${i}.webp` }; }
  const on = () => { try { return localStorage.getItem('ga-oyuncu') !== '0'; } catch (_) { return true; } };

  // --- Boyama: kol kumaşı ve ten, görünümün renklerine (önbellekli) ------------------------------------
  const cache = new Map(), imgs = new Map();
  const load = (src) => imgs.get(src) || imgs.set(src, new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; })).get(src);
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  function handSrc(poz) {
    const p = profile(), key = `${p.g}_${poz}`, ck = key + p.look;
    if (!POZ[key]) return Promise.resolve(null);
    if (!cache.has(ck)) cache.set(ck, Promise.all([load(`${DIR}el_${key}.webp`), load(`${DIR}el_${key}_m.png`)]).then(([im, mk]) => {
      const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight;
      const x = c.getContext('2d', { willReadFrequently: true });
      x.drawImage(mk, 0, 0); const M = x.getImageData(0, 0, c.width, c.height).data;
      x.clearRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0);
      const D = x.getImageData(0, 0, c.width, c.height), d = D.data;
      // ten için kaynak parlaklık ortalaması (renk oranı korunarak hedef tene taşınır)
      let ls = 0, ln = 0, lk = 0, kn = 0;
      for (let i = 0; i < d.length; i += 4) {
        if (M[i + 1] > 128) { ls += (d[i] + d[i + 1] + d[i + 2]) / 3; ln++; }
        if (M[i] > 128) { lk += d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11; kn++; }
      }
      // kumaşın ortalama tonu tam olarak kıyafet rengine oturur; gölge ve kıvrımlar bu ortalamaya oranla korunur
      const lsk = ln ? ls / ln : 150, lmk = kn ? lk / kn / 255 : 0.5, K = rgb(p.kiyafet), T = rgb(p.ten);
      // açık kumaşta (fildişi) parlak kıvrımlar beyaza kaçmasın
      const rmax = K[0] * 0.3 + K[1] * 0.59 + K[2] * 0.11 > 150 ? 1.1 : 1.3;
      for (let i = 0; i < d.length; i += 4) {
        const a = M[i] / 255, b = M[i + 1] / 255; if (!a && !b) continue;
        const L = (d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11) / 255, av = (d[i] + d[i + 1] + d[i + 2]) / 3;
        for (let j = 0; j < 3; j++) {
                    const r = Math.max(0.3, Math.min(rmax, L / lmk)), cl = Math.min(255, K[j] * r);
          const sk = Math.min(255, T[j] * av / lsk);
          d[i + j] = d[i + j] * (1 - a - b) + cl * a + sk * b;
        }
      }
      x.putImageData(D, 0, 0);
      return c.toDataURL('image/webp', 0.9);
    }).catch(() => null));
    return cache.get(ck);
  }

  // --- El katmanı: ekran dışındaki omuzdan uzanan kol, ucu imlecin/dokunuşun olduğu yerde -------------
  let layer = null, hand = null, left = null, cur = null, ptr = null, touchT = 0, raf = 0, mouse = false;
  // Işık ya da mercek tutan el imleci izler (oyunun ışığı/merceği de imleçte); diğer eller yalnız tıklarken uzanır
  const IZLE = { fener: 1, buyutec: 1, uv: 1 };
  const RM = () => matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('ga-rm');
  function ensure() {
    if (layer) return;
    layer = document.createElement('div'); layer.id = 'oy-katman'; layer.setAttribute('aria-hidden', 'true');
    layer.innerHTML = '<div class="oy-el oy-sol"><img alt=""></div><div class="oy-el oy-sag"><img alt=""></div>';
    document.body.append(layer);
    left = layer.querySelector('.oy-sol'); hand = layer.querySelector('.oy-sag');
  }
  // Eli konumla: ucu (tx,ty) noktasına, kolun dibi ekranın sağ-alt dışındaki omuza
  function aim(el, poz, tx, ty, mirror, kf = 0.46) {
    const p = profile(), z = POZ[`${p.g}_${poz}`]; if (!z) return;
    const vw = innerWidth, vh = innerHeight, [W, H, ax, ay] = z;
    // aynalanmış (sol) elde görsel içte çevrilir: uç (W-ax, ay), kol dibi sol-alt köşe
    const ux = mirror ? W - ax : ax, kx = mirror ? 0 : W;
    const sx = mirror ? -0.08 * vw : vw * 1.08, sy = vh * 1.12;   // ekran dışındaki omuz
    const vx = kx - ux, vy = H - ay, dx = sx - tx, dy = sy - ty;
    // boy: el, ekranın kısa kenarının en çok ~%46'sı (sahneyi kapatmasın); kol ucu ön planda kararır (CSS maskesi)
    const k = Math.max(Math.min(0.22, kf * Math.min(vw, vh) / H), Math.min(kf * Math.min(vw, vh) / H, Math.hypot(dx, dy) / Math.hypot(vx, vy)));
    const ang = Math.atan2(dy, dx) - Math.atan2(vy, vx);
    el.style.width = W + 'px'; el.style.height = H + 'px';
    el.style.transformOrigin = `${ux}px ${ay}px`;
    el.style.transform = `translate(${tx - ux}px,${ty - ay}px) rotate(${ang}rad) scale(${k})`;
    el.classList.toggle('ayna', !!mirror);
    el.style.setProperty('--ux', ux + 'px'); el.style.setProperty('--uy', ay + 'px'); el.style.setProperty('--uh', H + 'px');
  }
  // Elde tutulan eşya: bağlam `tutan` (görsel adresi) verirse parmak ucunda gösterilir (eşyanın kendi delil görseli)
  function holdItem(el, src) {
    let im = el.querySelector('.oy-tutan');
    if (!src) { im?.remove(); return; }
    if (!im) { im = document.createElement('img'); im.className = 'oy-tutan'; im.alt = ''; el.append(im); }
    if (im.getAttribute('src') !== src) im.src = src;
  }
  async function setPose(el, poz) {
    if (el.dataset.poz === poz + profile().look) return;
    el.dataset.poz = poz + profile().look;
    const src = await handSrc(poz); const img = el.querySelector('img');
    if (src && el.dataset.poz === poz + profile().look) img.src = src;
  }
  function frame() {
    raf = 0; if (!layer) return;
    const c = cur;
    layer.classList.toggle('on', !!c && on());
    if (!c || !on()) return;
    layer.dataset.mod = c.mode || 'izle'; layer.dataset.yer = c.yer || '';
    setPose(hand, c.poz);
    const vw = innerWidth, vh = innerHeight;
    // dinlenme yeri: bağlamın verdiği nokta (yüzde) ya da sağ alt
    // dar ekranda masa başı eller küçülür ve alta iner (düğmeleri örtmesin)
    const dar = vw < 700, masa = c.mode === 'masa', kf = c.kf || (masa ? (dar ? 0.34 : 0.4) : 0.46), dy = masa && dar ? 0.05 : 0;
    const rest = c.rest || [0.78, 0.86];
    let tx = rest[0] * vw, ty = Math.min(0.97, rest[1] + dy) * vh;
    // masa başı eller yerinde durur: imleci izlemez
    const uzan = !!ptr && (Date.now() < touchT || (mouse && IZLE[c.poz]));
    if (!masa && uzan) { tx = ptr[0]; ty = ptr[1]; }
    // el yalnız tıklayınca/dokununca (ya da sürüklerken) uzanır, sonra köşeye çekilir: sahne açık kalır
    const dinlen = !masa && !uzan;
    layer.classList.toggle('dinlen', dinlen);
    if (dinlen) { tx = vw * 0.94; ty = vh * 0.95; }
    aim(hand, c.poz, tx, ty, false, kf);
    holdItem(hand, c.tutan || '');
    if (c.sol) { left.hidden = false; setPose(left, c.sol); const sr = c.solRest || (dinlen ? [0.06, 0.95] : [0.22, 0.9]); aim(left, c.sol, sr[0] * vw, Math.min(0.97, sr[1] + dy) * vh, true, kf); }
    else left.hidden = true;
  }
  const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };

  // --- Bağlamlar: bölümler ekranı okuyup {poz, mode, rest, sol} döndüren işlev kaydeder ----------------
  const finders = [];
  function detect() {
    let c = null;
    for (const f of finders) { try { c = f(); } catch (_) { c = null; } if (c) break; }
    const k = c ? JSON.stringify(c) : '';
    if (k !== (cur ? JSON.stringify(cur) : '')) { cur = c; ensure(); kick(); }
    shoulders();
  }
  // en çok 60 ms'de bir (sürekli değişen ekranlarda da çalışır; erteleme ile aç kalmaz)
  let dT = 0; const soon = () => { if (!dT) dT = setTimeout(() => { dT = 0; detect(); }, 60); };

  // --- Omuz üstü: görüşme sahnelerinde konuşulan kişinin önünde oyuncunun arkadan görünüşü --------------
  const omuzSel = [];
  function shoulders() {
    const want = on();
    omuzSel.forEach((sel) => document.querySelectorAll(sel).forEach((box) => {
      let o = box.querySelector(':scope > .oy-omuz');
      if (!want) { o?.remove(); return; }
      const src = profile().omuz;
      if (!o) { if (getComputedStyle(box).position === 'static') box.style.position = 'relative'; /* var olan yerleşime dokunma */ o = document.createElement('img'); o.className = 'oy-omuz'; o.alt = ''; o.setAttribute('aria-hidden', 'true'); o.draggable = false; box.append(o); }
      if (o.getAttribute('src') !== src) o.src = src;
    }));
  }

  // --- Olaylar ----------------------------------------------------------------------------------------
  addEventListener('pointermove', (ev) => {
    if (ev.pointerType === 'mouse') mouse = true; else if (!ev.buttons) return;
    ptr = [ev.clientX, ev.clientY]; if (ev.buttons) touchT = Date.now() + 700;
    if (cur) kick();
  }, { passive: true });
  addEventListener('pointerdown', (ev) => {
    ptr = [ev.clientX, ev.clientY];
    mouse = ev.pointerType === 'mouse'; touchT = Date.now() + 750;
    if (!cur || !layer || cur.mode === 'masa') return;
    hand.classList.remove('bas'); void hand.offsetWidth; hand.classList.add('bas');
    kick(); setTimeout(kick, 800);
  }, { passive: true, capture: true });
  // Klavye: odaklanan denetimin üstüne uzanır (fareyle aynı geri bildirim)
  addEventListener('focusin', (ev) => {
    if (!cur || !ev.target?.getBoundingClientRect || ev.target === document.body) return;
    const r = ev.target.getBoundingClientRect(); if (!r.width) return;
    ptr = [r.left + r.width / 2, r.top + r.height / 2]; touchT = Date.now() + 1500; kick(); setTimeout(kick, 1550);
  });
  addEventListener('resize', kick);
  // katmanın kendi değişiklikleri (el sınıfları, omuz görseli) yeniden taramayı tetiklemez
  new MutationObserver((ms) => { if (ms.some((m) => !(m.target.closest?.('#oy-katman') || m.target.classList?.contains('oy-omuz') || [...m.addedNodes].every((n) => n.classList?.contains('oy-omuz'))))) soon(); }).observe(document.documentElement, { subtree: true, childList: true, attributes: true, attributeFilter: ['class', 'aria-pressed', 'data-poz-ipucu'] });

  window.OYUNCU = {
    profile, handSrc, POZ, PROFILLER: P,
    ctx(fn) { finders.push(fn); soon(); },       // bağlam bulucu ekle (bölüm modülleri)
    omuz(sel) { omuzSel.push(sel); soon(); },    // omuz üstü görüntünün ekleneceği kutular
    current: () => cur, refresh: () => { cache.clear(); document.querySelectorAll('.oy-el').forEach((e) => delete e.dataset.poz); detect(); kick(); },
    enabled: on,
    setEnabled(v) { try { localStorage.setItem('ga-oyuncu', v ? '1' : '0'); } catch (_) {} detect(); kick(); },
    settingsHtml: () => `<label><input type="checkbox" data-oyuncu ${on() ? 'checked' : ''} onchange="OYUNCU.setEnabled(this.checked)"> Dedektifin elleri ve omzu <small>· inceleme, araç ve görüşmelerde seçtiğin görünümle</small></label>`,
  };
})();
