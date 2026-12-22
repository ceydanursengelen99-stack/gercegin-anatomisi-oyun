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
  let picked = null, wrongAt = null;

  const claimNow = (e) => A.claims.find((c) => !(e.adli.q || []).includes(c.id));

  function send() {
    const e = E();
    if (e.adli) { go('b1adli'); return; }
    if (!K.victimDone()) { K.toast('Önce kurbanın üstündekileri incele: cüzdan ve içindekiler bitmeden ceset gönderilmez.', 'info'); return; }
    e.adli = { at: Date.now(), read: false, q: [] };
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
    const bad = wrongAt === r.id;
    return `<button type="button" class="at-row${okRow ? ' ok' : ''}${bad ? ' bad' : ''}" data-row="${r.id}" ${c ? '' : 'disabled'}><span>${esc(r.k)}</span><em>${esc(r.v)}</em></button>`;
  }
  const rightRow = (c) => (c.id === 'alkol' ? 'alkol' : 'neden');

  function view() {
    const e = E();
    if (!e.adli) {
      return `<section class="e1-room b1-room b1-adli"><div class="tag">ADLİ TIP</div><h2>Henüz bir ceset gelmedi</h2>
        <p>Kurbanın olay yerindeki incelemesi bitince cesedi buraya gönderebilirsin.</p><button class="e1-primary" onclick="go('b1scene')">Olay yerine dön</button></section>`;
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
          ${e.adli.read ? '<p class="at-stamp">DOSYAYA EKLENDİ</p>' : ''}
        </article>
        <aside class="at-side">
          ${c ? `<div class="at-claim"><small>${esc(c.by)} · ${solved + 1}/${A.claims.length}</small><q>${esc(c.text.replace(/[“”]/g, ''))}</q><p>${esc(c.ask)}</p></div>`
            : `<div class="at-claim done"><small>SONUÇ</small><p><b>Sarhoşluğa bağlı düşme bulgusu yok.</b> Kanda alkol 0,00 promil; içki paltoya dökülmüş. Ölüm köşeli taş bir yüzeye çarpmadan; ayrı silah yok. Beden ölümden sonra taşınmış.</p></div>`}
          <ul class="at-list">${A.claims.map((x) => `<li class="${(e.adli.q || []).includes(x.id) ? 'ok' : ''}">${esc(x.by)}: ${esc(x.text)}${(e.adli.q || []).includes(x.id) ? ' <b>Çürütüldü</b>' : ''}</li>`).join('')}</ul>
          <div class="e1-actions">${e.adli.read ? `<button class="e1-primary" onclick="go('b1scene')">Olay yerine dön</button><button onclick="openTablet('kurban')">Tablette kurban dosyası</button>` : ''}</div>
        </aside>
      </div></section>`;
  }

  function pick(id) {
    const e = E(), c = claimNow(e);
    if (!c || e.adli.read) return;
    if (id === rightRow(c)) {
      e.adli.q.push(c.id); wrongAt = null;
      K.gain('adli:' + c.id, 2); K.xp(8, 'Adli analiz', 2);
      K.logEvent(`Adli tıp raporu: “${c.text.replace(/[“”]/g, '')}” iddiası çürütüldü.`);
      window.b1.mek?.bark?.(...c.ok);
      GA.audio?.sfx?.('bulundu');
      if (!claimNow(e)) finish(e);
    } else {
      wrongAt = id;
      window.b1.mek?.bark?.(1, c.no[id] || c.no._);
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
      if (e.adli && !e.adli.read && !e.adli.q.length && !e.adli.greeted) { e.adli.greeted = true; K.persist(); setTimeout(() => window.b1.mek?.barkSeq?.(A.arrive), 400); }
    }
  };
  window.b1.adli = { send, pick, ready: () => K.victimDone(), sent: () => !!E()?.adli, read: () => !!E()?.adli?.read };
})();
