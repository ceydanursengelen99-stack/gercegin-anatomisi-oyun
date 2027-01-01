// Telefonda yatay oyun.
// - Telefon yatay tutulunca oyun masaüstü düzeninde (YATAY_GEN CSS piksel genişlik) çizilir ve ekrana sığdırılır:
//   görüşme, sahne ve brifing geniş yerleşimi kullanır; dar-dikey telefon kuralları devreye girmez.
// - Telefon dikey tutulunca "yan çevir" perdesi çıkar. Android'de (Chrome) dokununca tam ekran + yatay kilit denenir;
//   iOS Safari yön kilidine izin vermez, orada yalnız perde kalır.
// - Yerel uygulama (Capacitor) zaten yalnız yatay açılır (AndroidManifest sensorLandscape, iOS Info.plist yalnız Landscape).
// Tablet ve bilgisayar etkilenmez (kısa kenarı 500 CSS pikselden büyük ya da fare kullanan cihazlar).
(function () {
  var YATAY_GEN = 1100;
  var meta = document.querySelector('meta[name=viewport]');
  var DEF = 'width=device-width,initial-scale=1';
  function phone() {
    var coarse = window.matchMedia && matchMedia('(pointer:coarse)').matches;
    return !!coarse && Math.min(screen.width, screen.height) <= 500;
  }
  function landscape() {
    var t = screen.orientation && screen.orientation.type;
    if (t) return t.indexOf('landscape') === 0;
    if (typeof window.orientation === 'number') return Math.abs(window.orientation) === 90;
    return screen.width > screen.height;
  }
  // Otomatik testler dikey telefon düzenini de sınar; perdeyi yalnız açıkça isteyen test görür.
  function curtainOn() { return !navigator.webdriver || window.__gaYonTest === true; }
  function apply() {
    var ph = phone(), land = landscape();
    var want = ph && land ? 'width=' + YATAY_GEN : DEF;
    if (meta && meta.getAttribute('content') !== want) meta.setAttribute('content', want);
    var root = document.documentElement;
    root.classList.toggle('ga-yatay-tel', ph && land);
    root.classList.toggle('ga-dik-tel', ph && !land && curtainOn());
  }
  apply();
  window.addEventListener('orientationchange', function () { setTimeout(apply, 60); });
  if (screen.orientation && screen.orientation.addEventListener) screen.orientation.addEventListener('change', apply);
  window.addEventListener('resize', apply);

  function curtain() {
    if (document.getElementById('ga-cevir')) return;
    var st = document.createElement('style');
    st.textContent = '#ga-cevir{display:none}' +
      'html.ga-dik-tel #ga-cevir{display:flex;position:fixed;inset:0;z-index:100000;flex-direction:column;align-items:center;justify-content:center;gap:18px;padding:28px;text-align:center;' +
      'background:radial-gradient(circle at 50% 40%,#0f2a2b,#050c10 70%);color:#e9f0ee;font:16px/1.45 system-ui,sans-serif}' +
      'html.ga-dik-tel body{overflow:hidden}' +
      '#ga-cevir svg{width:84px;height:84px;color:#6fd3c4;animation:gaCevir 2.4s ease-in-out infinite}' +
      '#ga-cevir h2{margin:0;font:400 24px/1.2 Georgia,serif;color:#f3efe5}#ga-cevir p{margin:0;max-width:300px;color:#a9bcb9}' +
      '#ga-cevir button{margin-top:6px;padding:11px 18px;border-radius:9px;border:1px solid #6fd3c4;background:#0b1a20;color:#e9f0ee;font:600 15px system-ui}' +
      '@keyframes gaCevir{0%,25%{transform:rotate(0)}50%,75%{transform:rotate(-90deg)}100%{transform:rotate(0)}}' +
      '@media(prefers-reduced-motion:reduce){#ga-cevir svg{animation:none;transform:rotate(-90deg)}}';
    document.head.appendChild(st);
    var el = document.createElement('div');
    el.id = 'ga-cevir'; el.setAttribute('role', 'alertdialog'); el.setAttribute('aria-label', 'Telefonu yan çevir');
    var canLock = !!(document.documentElement.requestFullscreen && screen.orientation && screen.orientation.lock);
    el.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="7" y="2.5" width="10" height="19" rx="2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M11 18.5h2" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>' +
      '<h2>Telefonunu yan çevir</h2><p>Gerçeğin Anatomisi telefonda yatay oynanır. Ekranı yatay tuttuğunda oyun kaldığı yerden sürer.</p>' +
      (canLock ? '<button type="button">Tam ekran ve yatay aç</button>' : '');
    document.body.appendChild(el);
    var b = el.querySelector('button');
    if (b) b.addEventListener('click', function () {
      document.documentElement.requestFullscreen({ navigationUI: 'hide' }).then(function () { return screen.orientation.lock('landscape'); })
        .then(apply).catch(function () { b.textContent = 'Bu tarayıcı yönü kilitleyemiyor; telefonu elle çevir.'; b.disabled = true; });
    });
  }
  if (document.body) curtain(); else document.addEventListener('DOMContentLoaded', curtain);
})();
