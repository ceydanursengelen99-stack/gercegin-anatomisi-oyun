// ============================================================================
// GERÇEĞİN ANATOMİSİ · BÖLÜM 01 · ADLİ TIP (V4.6b)
// Kurbanın incelemesi bitince ceset Adli Tıp’a gönderilir: kısa bir nakil geçişi,
// sonra otopsi raporu. Oyuncu raporun satırlarıyla iki iddiayı çürütür
// (devriyenin “sarhoştu” notu, “şişeyle vuruldu” tahmini). Rapor okununca
// dosyaya eklenir; bulgular eski “adli tıp ön raporu”yla aynıdır.
// Durum: s.b1.adli = { at, read, q: [çürütülen iddialar] }
// ============================================================================
(function () {
  'use strict';
  const K = window.b1?._k;
  if (!K) return;
  const A = K.D.ADLI, E = K.E, esc = K.esc;
  let picked = null, wrongAt = null, fb = '', hintRow = null;

  const claimNow = (e) => A.claims.find((c) => !(e.adli.q || []).includes(c.id));
  // V5: otopsi süreli (laboratuvar gibi; uzmanlık süreyi kısaltır). Eski kayıtlarda `end` yok: rapor hazır sayılır.
  const SEC = 20;
  const adliSec = () => Math.max(8, Math.round(SEC * (GA.mul?.('lab') || 1)));
  const left = (e) => (e.adli?.end ? Math.max(0, Math.ceil((e.adli.end - Date.now()) / 1000)) : 0);
  const fmt = (n) => `${String(Math.floor(n / 60)).padStart(2, '0')}:${String(n % 60).padStart(2, '0')}`;
  const PLATE = () => (K.art('adlitip_defne') ? '<div class="at-plate"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>Defne Saran · <span>Adli bilimler uzmanı</span></div>' : '');
  // Sonuç satırları: rapor iddiayı desteklemiyorsa “desteklenmedi” (kesinlik iddia etmez)
  const CLAIM_LABEL = { alkol: 'Sarhoşluğa bağlı düşme', silah: 'Şişeyle vurulma' };
  const CHECK_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.5" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="m7.5 12.2 3 3 6-6.4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  function send() {
    const e = E();
    if (e.adli) { go('b1adli'); return; }
    if (!K.victimDone()) { K.toast('Önce kurbanın üstündekileri incele: cüzdan ve içindekiler bitmeden ceset gönderilmez.', 'info'); return; }
    e.adli = { at: Date.now(), end: Date.now() + adliSec() * 1000, read: false, q: [] };
    K.logEvent('Ceset Adli Tıp’a gönderildi.');
    K.xp(5, 'Gözlem', 1);
    K.persist();
    window.b1.mek?.close?.();
    K.closeModal?.();
    transfer(() => go('b1adli'));
  }

  // Nakil geçişi: görsel üretilmedi; karartılmış ekran, rota ve ilerleme çizgisi (atlanabilir)
  function transfer(done) {
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) { done(); return; }
    let el = document.getElementById('b1-nakil');
    if (el) el.remove();
    el = document.createElement('div');
    el.id = 'b1-nakil'; el.setAttribute('role', 'status');
    el.innerHTML = `<div class="nk-box"><small>NAKİL</small><b>Asmalı Merdiven → Adli Tıp</b>
      <div class="nk-road"><i></i></div><p>Ceset sedyeyle cenaze aracına alınıyor. Defne araçla birlikte gidiyor.</p>
      <button type="button">Atla</button></div>`;
    document.body.append(el);
    let fin = false;
    const end = () => { if (fin) return; fin = true; el.remove(); done(); };
    el.querySelector('button').onclick = end;
    setTimeout(end, 3200);
  }

  function rowHtml(r, e, c) {
    const okRow = (e.adli.q || []).map((id) => A.claims.find((x) => x.id === id)).some((x) => x && rightRow(x) === r.id);
    const bad = wrongAt === r.id, hint = c && hintRow === r.id;
    return `<button type="button" class="at-row${okRow ? ' ok' : ''}${bad ? ' bad' : ''}${hint ? ' hint' : ''}" data-row="${r.id}" ${c ? '' : 'disabled'}><i class="at-radio" aria-hidden="true"></i><span>${esc(r.k)}</span><em>${esc(r.v)}</em></button>`;
  }
  const rightRow = (c) => (c.id === 'alkol' ? 'alkol' : 'neden');

  function view() {
    const e = E();
    if (!e.adli) {
      return `<section class="e1-room b1-room b1-adli"><div class="tag">ADLİ TIP</div><h2>Henüz bir ceset gelmedi</h2>
        <p>Kurbanın olay yerindeki incelemesi bitince cesedi buraya gönderebilirsin.</p><button class="e1-primary" onclick="go('b1scene')">Olay yerine dön</button></section>`;
    }
    const l = left(e);
    if (l > 0 && !e.adli.read) {
      const dur = Math.max(1, Math.round((e.adli.end - e.adli.at) / 1000));
      // İlk dava: krediyle hızlandırma yok; süre arka planda işler, bitince bildirim gelir
      return `<section class="e1-room b1-room b1-adli at-waitv"><div class="at-wait" role="status">
          <small class="at-tag">ADLİ TIP · MORG ŞUBESİ · DEFNE SARAN</small><h2>Otopsi sürüyor</h2>
          <p>Rapor hazır olduğunda bildirim alacaksın.</p>
          <div class="at-bar"><i data-adli-bar style="width:${Math.round(100 * (1 - l / dur))}%"></i></div><p class="at-left">Kalan süre: <b data-adli-t>${fmt(l)}</b></p>
          <p class="at-cont">Bu sırada soruşturmaya devam edebilirsin.</p>
          <div class="e1-actions"><button class="e1-primary at-gold" onclick="go('b1scene')">Olay yerine dön</button></div></div>${PLATE()}</section>`;
    }
    const c = e.adli.read ? null : claimNow(e);
    const port = K.art('kurban_guncel') || K.art('kurban_portre');
    const solved = (e.adli.q || []).length;
    return `<section class="e1-room b1-room b1-adli"><div class="tag">ADLİ TIP · MORG ŞUBESİ · DEFNE SARAN</div>
      <h2>Otopsi raporu</h2>
      <div class="at-wrap">
        <article class="at-doc" aria-label="Adli tıp raporu">
          <header><div><small>ÖN OTOPSİ RAPORU</small><b>Dosya ${esc(A.no)}</b><small>18.03.2026 · Beyoğlu</small></div>${port ? `<img src="${port}" alt="Sami Aydın">` : ''}</header>
          <div class="at-rows">${A.rows.map((r) => rowHtml(r, e, c)).join('')}</div>
          ${e.adli.read ? '<footer class="at-foot"><p class="at-stamp">DOSYAYA EKLENDİ</p></footer>' : ''}
        </article>
        <aside class="at-side">
          ${c ? `<div class="at-claim"><header><b>İddiayı sına</b><span>${solved + 1}/${A.claims.length}</span></header><q>${esc(c.text.replace(/[“”]/g, ''))}</q><small class="at-by">${esc(c.by)}</small>
              <p class="at-ask">Bu iddiayı değerlendiren rapor satırını seç.</p><p class="at-fb" aria-live="polite">${esc(fb)}</p></div>`
            : `<div class="at-claim done"><header>${CHECK_I}<b>Değerlendirme tamamlandı</b></header>
              <ul class="at-res">${A.claims.map((x) => `<li>${CHECK_I}<span>${esc(CLAIM_LABEL[x.id] || x.text)}: <b>${(e.adli.q || []).includes(x.id) ? 'desteklenmedi' : 'değerlendirilmedi'}</b></span></li>`).join('')}</ul>
              <p class="at-note"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h8l4 4v14H6Z M14 3v4h4 M9 12h6M9 16h6" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>Bedenin yer değiştirmiş olabileceğine ilişkin bulgu.</p>
              <div class="e1-actions"><button class="e1-primary at-gold" onclick="go('b1scene')">Olay yerine dön</button><button onclick="openTablet('kurban')">Kurban dosyasını aç</button></div></div>`}
        </aside>
      </div>${PLATE()}</section>`;
  }

  function pick(id) {
    const e = E(), c = claimNow(e);
    if (!c || e.adli.read) return;
    if (id === rightRow(c)) {
      e.adli.q.push(c.id); wrongAt = null; fb = ''; hintRow = null;
      K.gain('adli:' + c.id, 2); K.xp(8, 'Adli analiz', 2);
      K.logEvent(`Adli tıp raporu: “${c.text.replace(/[“”]/g, '')}” iddiası çürütüldü.`);
      window.b1.mek?.bark?.(...c.ok);
      GA.audio?.sfx?.('bulundu');
      if (!claimNow(e)) finish(e);
    } else {
      wrongAt = id;
      // Rehberli: açıklama + doğru satır hafifçe işaretlenir · Dengeli: açıklama · Bağımsız: yalnız kısa uyarı
      const h = GA.help?.() || 'arastirmaci';
      fb = h === 'uzman' ? 'Bu satır iddiayı doğrudan sınamıyor. Başka bir satır dene.' : (c.no[id] || c.no._);
      hintRow = h === 'caylak' ? rightRow(c) : null;
      if (h !== 'uzman') window.b1.mek?.bark?.(1, c.no[id] || c.no._);
      GA.audio?.sfx?.('tik');
      setTimeout(() => { if (wrongAt === id) { wrongAt = null; if (page === 'b1adli') render(); } }, 1400);
    }
    K.persist(); render();
  }
  function finish(e) {
    e.adli.read = true;
    K.xp(15, 'Adli analiz', 4); K.gain('adli', 2);
    K.logEvent('Adli tıp raporu dosyaya eklendi: kanda alkol yok; ölüm taş yüzeye çarpmadan.');
    K.toast('Adli tıp raporu dosyaya eklendi.', 'stage');
    setTimeout(() => window.b1.mek?.barkSeq?.(A.done), 2600);
    K.stageToast?.();
  }

  K.PAGES.b1adli = view;
  // Satırlara dokunma (render sonrası bağlanır)
  document.addEventListener('click', (ev) => {
    const b = ev.target.closest?.('.b1-adli .at-row[data-row]');
    if (b && !b.disabled) pick(b.dataset.row);
  });
  const baseGo = window.go;
  window.go = function (p) {
    baseGo(p);
    if (p === 'b1adli') {
      window.scrollTo(0, 0);
      const e = E();
      if (e.adli && !e.adli.read && !left(e) && !e.adli.q.length && !e.adli.greeted) { e.adli.greeted = true; K.persist(); setTimeout(() => window.b1.mek?.barkSeq?.(A.arrive), 400); }
    }
  };
  // Süre sayacı ve bitince bildirim (laboratuvardaki gibi)
  function speed() {
    const e = E(), c = GA.speedCost?.(1) || 1;
    if (!e?.adli || !left(e)) return;
    if (s.credit < c) { K.toast('Kriminal kredin yetersiz. Otopsi kendiliğinden tamamlanacak.', 'warn'); return; }
    s.credit -= c; e.adli.end = Date.now(); K.persist(); render();
  }
  setInterval(() => {
    const e = typeof s !== 'undefined' && s?.b1 && E(); if (!e?.adli || e.adli.read || !e.adli.end) return;
    const l = left(e), el = document.querySelector('[data-adli-t]');
    if (el) { if (l === 0) render(); else { el.textContent = fmt(l); const bar = document.querySelector('[data-adli-bar]'), dur = Math.max(1, (e.adli.end - e.adli.at) / 1000); if (bar) bar.style.width = Math.round(100 * (1 - l / dur)) + '%'; } }
    if (l === 0 && !e.adli.told) {
      e.adli.told = true; K.persist();
      K.toast('Adli Tıp: otopsi raporu hazır. Raporu incelemek için Adli Tıp’a git.', 'stage');
      GA.audio?.sfx?.('tablet_bildirim');
      if (page === 'b1adli') { render(); if (!e.adli.greeted) { e.adli.greeted = true; K.persist(); setTimeout(() => window.b1.mek?.barkSeq?.(A.arrive), 400); } }
      else if (['center', 'b1scene'].includes(page)) K.refreshHud?.();
    }
  }, 1000);
  window.b1.adli = { send, pick, speed, left: () => left(E() || {}), ready: () => K.victimDone(), sent: () => !!E()?.adli, read: () => !!E()?.adli?.read };
})();
