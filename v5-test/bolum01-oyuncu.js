// Bölüm 01 · oyuncu katmanı bağlamları: hangi ekranda dedektifin hangi eli (pozu) görünür.
// Ekran yapısını yalnız okur; hikâye, delil, bulmaca ve kayıt verisine dokunmaz.
// Pozlar: tut (parmak ucuyla tutma), el (açık el), buyutec, fener, uv, fare (bilgisayar).
(function () {
  if (!window.OYUNCU) return;
  const $ = (q) => document.querySelector(q);
  const PG = () => { try { return typeof page !== 'undefined' ? page : null; } catch (_) { return null; } };
  const KIND = { use: 'tut', drag: 'tut', take: 'tut', pieces: 'tut', code: 'tut', look: 'el', search: 'el', rotate: 'el', cam: 'fare' };
  const TOOL = { buyutec: 'buyutec', uv: 'uv', fener: 'fener', el: 'el', foto: 'tut' };

  OYUNCU.ctx(() => {
    // Ekip konuşması (alt bant) sürerken el çekilir: konuşan kişi ve yazı örtülmez
    if ($('#ga-talk') || $('#b1-zihin')) return null; // konuşma ve Analitik Zihin açıkken el yok (kartların üstüne binmesin)
    // 1) Nesne inceleme (anahtar/kapı, şifreli sandık, kaldır-çevir, araçla tarama, delil alma)
    const ix = $('.b1-ix .ix-stage');
    if (ix) {
      const kind = ([...ix.classList].find((c) => c.startsWith('k-')) || 'k-look').slice(2);
      const tool = $('.b1-ix .ix-tray [data-tool].on')?.dataset.tool;
      if (kind === 'tool') return { poz: tool ? TOOL[tool] : 'el', mode: 'dokun', yer: 'inceleme' };
      if (kind === 'rotate') return { poz: 'el', sol: 'el', mode: 'dokun', yer: 'inceleme' };
      // Şifreli kilit: iki eldiven çarkların iki yanında (sağ ve sol el), çarkları çevirirken yerinde kalır
      const wh = kind === 'code' && innerWidth >= 700 && $('.b1-ix .ix-wheels'); // dar ekranda düğmeleri örtmesin diye tek el
      if (wh) { const r = wh.getBoundingClientRect(), W = innerWidth, Hh = innerHeight, y = Math.min(0.97, (r.bottom - r.height * 0.15) / Hh);
        return { poz: 'tut', sol: 'tut', mode: 'masa', rest: [(r.right - r.width * 0.06) / W, y], solRest: [(r.left + r.width * 0.06) / W, y], yer: 'inceleme' }; }
      // Kullan adımında seçilen eşya (ör. anahtar) eldivenin parmaklarında görünür
      const tutan = kind === 'use' ? $('.b1-ix .ix-bag button.on img')?.getAttribute('src') : '';
      return { poz: KIND[kind] || 'el', mode: 'dokun', yer: 'inceleme', tutan };
    }
    // 2) Pencereler: kamera kaydı (fare), belge birleştirme, kumaş karşılaştırma, defter
    const m = $('#e1-modal');
    if (m) {
      if (m.querySelector('.b1-cam')) return { poz: 'fare', mode: 'masa', rest: [0.92, 0.95], yer: 'kamera' };
      if (m.querySelector('#b1-docgrid')) return { poz: 'tut', mode: 'dokun', yer: 'belge' };
      const fab = m.querySelector('#b1-fab');
      if (fab) return fab.classList.contains('lens') ? { poz: 'buyutec', mode: 'dokun', yer: 'kumas' } : { poz: 'tut', sol: 'el', mode: 'dokun', yer: 'kumas' };
      if (m.querySelector('.b1-money, [data-p3], .b1-ledger')) return { poz: 'tut', mode: 'dokun', yer: 'defter' };
      return null;
    }
    const pg = PG();
    // 3) Laboratuvar: iki el tezgâhta (mikroskop ve numune başında); 4) Bilişim masası: fare
    if (pg === 'lab') return { poz: 'el', sol: 'el', mode: 'masa', rest: [0.7, 0.9], solRest: [0.3, 0.9], yer: 'lab' };
    if (pg === 'digital') return { poz: 'fare', mode: 'masa', rest: [0.84, 0.9], yer: 'bilisim' };
    // 5) Olay yeri: depo/sokak/avlu araç çubuğu (El, Fener, Büyüteç, Fotoğraf)
    if (pg === 'b1scene' && $('#e1-world')) {
      const t = $('.dp-tools .dp-t.on[data-tool]')?.dataset.tool || 'el';
      return { poz: TOOL[t] || 'el', mode: 'dokun', yer: 'sahne' };
    }
    return null; // görüşmeler: el yok, omuz üstü görünüm var
  });
  // Görüşmeler: yalnız tanık/şüpheli sorgusu ve son sorgu ekranı (konuşanın görselinin içinde kalır)
  // GR3: tanık/şüpheli görüşmelerinde oyuncunun sırtı gösterilmez (sahne kişiye ait)
  OYUNCU.omuz('.b1-conf-art');
  // Ekip ve sahne içi konuşmalarda (Demir, Murat'ın avlu çıkışı…) omuz yok: konuşanın görselinin üstüne biniyordu
})();
