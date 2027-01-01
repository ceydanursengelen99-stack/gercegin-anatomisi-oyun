// Bölüm 01 · oyuncu katmanı bağlamları: hangi ekranda dedektifin hangi eli (pozu) görünür.
// Ekran yapısını yalnız okur; hikâye, delil, bulmaca ve kayıt verisine dokunmaz.
// Pozlar: tut (parmak ucuyla tutma), el (açık el), buyutec, fener, uv, fare (bilgisayar).
(function () {
  if (!window.OYUNCU) return;
  const $ = (q) => document.querySelector(q);
  const PG = () => { try { return typeof page !== 'undefined' ? page : null; } catch (_) { return null; } };

  OYUNCU.ctx(() => {
    // Ekip konuşması (alt bant) sürerken el çekilir: konuşan kişi ve yazı örtülmez
    if ($('#ga-talk') || $('#b1-zihin')) return null; // konuşma ve Analitik Zihin açıkken el yok (kartların üstüne binmesin)
    // El yalnız iki yerde görünür (oyuncu isteği): kapıyı anahtarla açarken ve şifre girerken.
    // Küçüktür ve yerinde durur: imleci/dokunuşu izlemez. Seçerken, dokunurken, araçlarda, masalarda el yok.
    const ix = $('.b1-ix .ix-stage');
    if (!ix) return null;
    const kind = ([...ix.classList].find((c) => c.startsWith('k-')) || 'k-look').slice(2);
    const r = ix.getBoundingClientRect(), W = innerWidth, Hh = innerHeight;
    if (kind !== 'code' && kind !== 'use') return null;
    // tek, küçük el; sahnenin sağ alt köşesinde (telefonda ekranın en köşesinde: düğmeleri örtmez)
    const rest = W < 700 ? [0.97, 0.99] : [Math.min(0.97, (r.right - r.width * 0.04) / W), Math.min(0.97, (r.bottom - r.height * 0.02) / Hh)];
    // kapıda seçilen anahtar parmak ucunda görünür
    const tutan = kind === 'use' ? $('.b1-ix .ix-bag button.on img')?.getAttribute('src') || '' : '';
    return { poz: 'tut', mode: 'masa', kf: W < 700 ? 0.2 : 0.21, rest, yer: kind === 'use' ? 'kapi' : 'sifre', tutan };
  });
  // Görüşmeler: yalnız tanık/şüpheli sorgusu ve son sorgu ekranı (konuşanın görselinin içinde kalır)
  // GR3: tanık/şüpheli görüşmelerinde oyuncunun sırtı gösterilmez (sahne kişiye ait)
  OYUNCU.omuz('.b1-conf-art');
  // Ekip ve sahne içi konuşmalarda (Demir, Murat'ın avlu çıkışı…) omuz yok: konuşanın görselinin üstüne biniyordu
})();
