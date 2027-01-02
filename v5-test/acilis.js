// Nihai açılış: kimlik (03A/B/C) → Demir’in karşılaması (04) → ilk görev brifingi (05) → isteğe bağlı ekipman (06)
// → sinematik bölüm açılışı (07) → yardım seviyesi (08). Olay akışı bolum01-beyoglu.js’te; burada yalnız ekranlar.
// Görseller mevcut varlıklar: ofis (anamenu), merkez, Demir’in onaylı portresi, görev çantası, açılış manzarası.
// Yazılar, düğmeler, portre ve arka planlar ayrı katmandır; referans ekran görüntüleri oyuna konmaz.
(() => {
  const $ = (q, r = document) => r.querySelector(q);
  const $$ = (q, r = document) => [...r.querySelectorAll(q)];
  const esc = (x) => String(x ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const RM = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const AMB = 'anamenu/amblem.webp';
  const O = (GA.opening = {});
  const ARROW = '<span aria-hidden="true">→</span>';
  const brand = (t) => `<div class="ac-brand"><img src="${AMB}" alt="" width="125" height="108"><span>${esc(t)}</span><i></i></div>`;
  const portrait = (look) => (typeof playerArts !== 'undefined' && playerArts[look]) || '';
  const idCard = (name, look, cls = '') => `<div class="ac-card ${cls}"><div class="ac-card-in">
    <div class="ac-card-ph"><img src="${portrait(look)}" alt=""></div>
    <div class="ac-card-tx"><div class="ac-card-org"><img src="${AMB}" alt=""><span>Özel Soruşturmalar<br>Dairesi</span></div>
      <div class="ac-card-lbl">Araştırmacı kimliği</div>
      <div class="ac-card-plate"><b class="ac-card-nm">${esc(name)}</b><i class="ac-card-rl">Yeni araştırmacı</i></div></div></div></div>`;
  const stored = () => { try { return JSON.parse(gaStorage.getItem('ga-save-v5test') || 'null'); } catch (e) { return null; } };

  // ---------------------------------------------------------------------------------------------
  // 03 · Araştırmacı kimliği. Kayıt gerçek: form gönderilir (v26 start), sonra yerel kayıttan okunarak doğrulanır.
  // Animasyon atlanabilir; kaydın tamamlanması atlanamaz. Başarısızsa “Tekrar dene”.
  // ---------------------------------------------------------------------------------------------
  O.identity = function (form, name, look) {
    $('#ac-id')?.remove();
    const root = document.createElement('div');
    root.id = 'ac-id'; root.className = 'ac-scr ac-office';
    root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-labelledby', 'ac-id-h');
    root.innerHTML = `<div class="ac-bg"></div><div class="ac-shade"></div>
      <button type="button" class="ac-skip">Atla</button>
      <section class="ac-side">${brand('Özel Soruşturmalar Dairesi')}
        <h1 id="ac-id-h">Kimliğin<br>hazırlanıyor</h1>
        <p class="ac-sub" aria-live="polite">Kayıt tamamlanıyor</p>
        <div class="ac-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" aria-label="Kayıt"><i></i></div>
        <div class="ac-err" hidden><p>Kayıt tamamlanamadı. Tarayıcının yerel kaydı kapalı ya da dolu olabilir.</p><button type="button" class="ac-ghost" data-retry>Tekrar dene</button></div>
        <div class="ac-ready"><button type="button" class="ac-gold" data-go>Merkeze giriş yap ${ARROW}</button></div>
      </section>
      <div class="ac-desk" aria-hidden="true"><div class="ac-file">
        <div class="ac-paper">${idCard(name, look, 'ac-card-sm')}</div>
        <div class="ac-cover"><div class="ac-cover-f"><img src="${AMB}" alt=""><b>Araştırmacı<br>Dosyası</b></div><div class="ac-cover-b"></div></div>
      </div></div>
      <div class="ac-idbig">${idCard(name, look, 'ac-card-lg')}</div>`;
    document.body.append(root);
    document.documentElement.classList.add('ac-lock');
    const bar = $('.ac-bar', root), fill = $('.ac-bar i', root), sub = $('.ac-sub', root);
    const setP = (v) => { fill.style.width = v + '%'; bar.setAttribute('aria-valuenow', String(Math.round(v))); };
    let saved = false, skip = false, minT = false, T = [];
    const at = (ms, f) => T.push(setTimeout(f, RM() ? 0 : ms));
    const ready = () => {
      if (!saved || root.classList.contains('p4')) return;
      if (!skip && !minT) return;
      T.forEach(clearTimeout); T = [];
      setP(100);
      root.classList.add('p1', 'p2', 'p3', 'p4');
      $('#ac-id-h', root).innerHTML = 'Kimliğin hazır.';
      sub.textContent = 'Özel Soruşturmalar Dairesi’ne hoş geldin.';
      $('.ac-skip', root).hidden = true;
      setTimeout(() => $('[data-go]', root)?.focus({ preventScroll: true }), RM() ? 0 : 500);
    };
    let created = null;
    const doSave = () => {
      $('.ac-err', root).hidden = true; sub.textContent = 'Kayıt tamamlanıyor';
      const before = typeof s !== 'undefined' ? s : null;
      // Tekrar dene: kariyer bellekte oluştu, yalnız kayıt yazılamadı → formu yeniden göndermeden kaydı tekrar yaz
      if (created && before === created) {
        try { if (typeof save === 'function') save(); } catch (e) { /* aşağıda doğrulanır */ }
        const st0 = stored(); saved = !!(st0 && st0.id === created.id && st0.name === created.name);
        if (!saved) { $('.ac-err', root).hidden = false; sub.textContent = 'Kayıt bekleniyor'; return; }
        setP(Math.max(70, parseFloat(fill.style.width) || 0)); ready(); return;
      }
      try { form.requestSubmit ? form.requestSubmit() : form.dispatchEvent(new Event('submit', { cancelable: true })); } catch (e) { /* aşağıda doğrulanır */ }
      const now = typeof s !== 'undefined' ? s : null;
      if (before && now === before) { close(); return; } // oyuncu mevcut kariyeri silmekten vazgeçti
      if (now) created = now;
      const st = stored();
      saved = !!(now && st && st.id === now.id && st.name === now.name);
      if (!saved) { $('.ac-err', root).hidden = false; sub.textContent = 'Kayıt bekleniyor'; setP(35); return; }
      setP(Math.max(70, parseFloat(fill.style.width) || 0));
      ready();
    };
    const close = () => { T.forEach(clearTimeout); root.remove(); document.documentElement.classList.remove('ac-lock'); };
    $('[data-retry]', root).onclick = doSave;
    $('.ac-skip', root).onclick = () => { skip = true; if (saved) ready(); };
    $('[data-go]', root).onclick = () => {
      close();
      if (typeof page !== 'undefined' && page !== 'center' && typeof go === 'function') go('center'); else if (typeof render === 'function') render();
    };
    root.addEventListener('keydown', (ev) => { if (ev.key === 'Escape' && !root.classList.contains('p4')) $('.ac-skip', root).click(); });
    // Zaman çizelgesi ≈ 3,6 sn: dosya → kapak açılır, kart belirir → ad, unvan → kimlik öne gelir
    requestAnimationFrame(() => { root.classList.add('on'); setP(8); });
    at(250, () => root.classList.add('p1'));
    at(700, doSave);
    at(1300, () => { root.classList.add('p2'); if (saved) setP(55); });
    at(2200, () => { root.classList.add('p3'); if (saved) setP(85); });
    at(3200, () => { minT = true; ready(); });
    if (RM()) { minT = true; }
    $('.ac-skip', root).focus({ preventScroll: true });
  };

  // ---------------------------------------------------------------------------------------------
  // 05 · İlk görev brifingi. Demir’in onaylı portresi (oturan portre yok), sağda görev paneli.
  // ---------------------------------------------------------------------------------------------
  O.briefing = function ({ title, place, facts, quote, motto, onStart }) {
    $('#ac-brief')?.remove();
    const sp = GA.speakerInfo ? GA.speakerInfo(0) : { name: 'Demir Karaca', role: 'Soruşturma yöneticisi', art: '' };
    const root = document.createElement('div');
    root.id = 'ac-brief'; root.className = 'ac-scr ac-center';
    root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-labelledby', 'ac-brief-h');
    const t = String(title).split(' '), h = t.length > 2 ? `${esc(t[0])}<br>${esc(t.slice(1).join(' '))}` : esc(title);
    root.innerHTML = `<div class="ac-bg"></div><div class="ac-shade"></div>
      <figure class="ac-demir">${sp.art ? `<img src="${sp.art}" alt="${esc(sp.name)}">` : ''}
        <figcaption><b>${esc(sp.name)}</b><i>${esc(sp.role)}</i><q>${esc(quote)}</q>${motto ? `<p class="ac-motto">${esc(motto)}</p>` : ''}</figcaption></figure>
      <section class="ac-panel"><div class="ac-tag"><i></i><span>İlk görev</span><i></i></div>
        <h2 id="ac-brief-h">${h}</h2><p class="ac-loc">${esc(place)}</p>
        <div class="ac-pquote"><b>${esc(sp.name)}</b><p>${esc(quote)}</p>${motto ? `<p class="ac-motto">${esc(motto)}</p>` : ''}</div>
        <h3>İlk bilgiler</h3><ul>${facts.map((f) => `<li>${esc(f)}</li>`).join('')}</ul>
        <p class="ac-order">Olay yerini incele.</p>
        <div class="ac-acts"><button type="button" class="ac-gold" data-start>Göreve başla ${ARROW}</button><button type="button" class="ac-ghost" data-equip>Ekipmanımı kontrol et</button></div>
      </section>`;
    document.body.append(root);
    document.documentElement.classList.add('ac-lock');
    requestAnimationFrame(() => root.classList.add('on'));
    let used = false;
    $('[data-start]', root).onclick = () => { if (used) return; used = true; O.closeBriefing(); onStart?.(); };
    $('[data-equip]', root).onclick = () => O.equipment(() => $('[data-equip]', root)?.focus({ preventScroll: true }));
    setTimeout(() => $('[data-start]', root)?.focus({ preventScroll: true }), RM() ? 0 : 350);
    return root;
  };
  O.closeBriefing = () => { $('#ac-brief')?.remove(); if (!$('.ac-scr')) document.documentElement.classList.remove('ac-lock'); };

  // ---------------------------------------------------------------------------------------------
  // 06 · Ekipman (isteğe bağlı). Kartlar görev çantası görselinin ilgili bölümünü gösterir (kırpma, esnetme yok).
  // ---------------------------------------------------------------------------------------------
  const BAG = [1376, 768];
  O.equipment = function (back) {
    $('#ac-eq')?.remove();
    const items = GA.kitItems ? GA.kitItems() : [];
    const root = document.createElement('div');
    root.id = 'ac-eq'; root.className = 'ac-scr ac-office ac-eqscr';
    root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-labelledby', 'ac-eq-h');
    const thumb = (x) => {
      const [l, t, w, h] = x.at, ar = (w * BAG[0]) / (h * BAG[1]);
      return `<span class="ac-eq-fr"><span class="ac-eq-im" style="aspect-ratio:${ar.toFixed(3)};width:min(100%,calc(var(--eqh) * ${ar.toFixed(3)}));background-size:${(10000 / w).toFixed(2)}% auto;background-position:${(l * 100 / (100 - w)).toFixed(2)}% ${(t * 100 / (100 - h)).toFixed(2)}%"></span></span>`;
    };
    root.innerHTML = `<div class="ac-bg"></div><div class="ac-shade"></div>
      <section class="ac-eqbox">${brand('Özel Soruşturmalar Dairesi')}
        <h2 id="ac-eq-h">Görev çantan hazır.</h2><p class="ac-sub">Sahaya çıkmadan önce ekipmanını kontrol et.</p>
        <ul class="ac-eqgrid">${items.map((x) => `<li title="${esc(x.d)}">${thumb(x)}<b>${esc(x.n)}</b></li>`).join('')}</ul>
        <p class="ac-note">Araçları olay yerinde gerektiğinde kullanabilirsin.</p>
        <div class="ac-acts"><button type="button" class="ac-gold" data-back>Göreve dön ${ARROW}</button><button type="button" class="ac-ghost" data-close>Kapat</button></div>
      </section>`;
    document.body.append(root);
    requestAnimationFrame(() => root.classList.add('on'));
    const done = () => { root.remove(); back?.(); };
    $('[data-back]', root).onclick = done; $('[data-close]', root).onclick = done;
    root.addEventListener('keydown', (ev) => { if (ev.key === 'Escape') done(); });
    setTimeout(() => $('[data-back]', root)?.focus({ preventScroll: true }), 60);
  };

  // ---------------------------------------------------------------------------------------------
  // 07 · Sinematik bölüm açılışı (≈4,5 sn, “Atla”). Manzara ve yazılar ayrı katman.
  // ---------------------------------------------------------------------------------------------
  O.cinema = function ({ bg, season, title, sub, done }) {
    $('#ac-cine')?.remove();
    const root = document.createElement('div');
    root.id = 'ac-cine'; root.className = 'ac-scr';
    const t = String(title).split(' '), h = t.length > 2 ? `<span>${esc(t[0])}</span><span>${esc(t.slice(1).join(' '))}</span>` : `<span>${esc(title)}</span>`;
    root.innerHTML = `<div class="ac-black"></div><div class="ac-cbg"${bg ? ` style="background-image:url('${bg}')"` : ''}></div><div class="b1-rain"></div><div class="b1-rain far"></div><div class="ac-cshade"></div>
      <div class="ac-ctitle"><small>${esc(season)}</small><h1>${h}</h1><i class="ac-cline"></i><p>${esc(sub)}</p></div>
      <button type="button" class="ac-cskip">Atla</button>`;
    document.body.append(root);
    document.documentElement.classList.add('ac-lock');
    GA.audio?.ambience?.('yagmur');
    let ended = false;
    const finish = () => {
      if (ended) return; ended = true;
      root.classList.add('out');
      setTimeout(() => { root.remove(); if (!$('.ac-scr')) document.documentElement.classList.remove('ac-lock'); done?.(); }, RM() ? 0 : 600);
    };
    requestAnimationFrame(() => root.classList.add('on'));
    $('.ac-cskip', root).onclick = finish;
    root.addEventListener('keydown', (ev) => { if (ev.key === 'Escape') finish(); });
    $('.ac-cskip', root).focus({ preventScroll: true });
    setTimeout(finish, RM() ? 2500 : 4700);
    return root;
  };

  // ---------------------------------------------------------------------------------------------
  // 10 · İlk dava değerlendirmesi. Değerler çağırandan gelir (gerçek kayıt); ödüller burada verilmez.
  // ---------------------------------------------------------------------------------------------
  O.evaluation = function ({ title, perf, grade, rows, rewards, hasSpec, onSpec, onCenter }) {
    $('#ac-eval')?.remove();
    const root = document.createElement('div');
    root.id = 'ac-eval'; root.className = 'ac-scr ac-office';
    root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-labelledby', 'ac-eval-h');
    root.innerHTML = `<div class="ac-bg"></div><div class="ac-shade"></div>
      <section class="ac-evbox">${brand('Kariyer değerlendirmesi')}
        <h2 id="ac-eval-h">İlk dosyan kapandı.</h2><p class="ac-sub">${esc(title)}</p>
        <div class="ac-evgrid"><div class="ac-ring" style="--p:${Number(perf) || 0}" role="img" aria-label="Soruşturma başarısı yüzde ${Number(perf) || 0}"><b>%${Number(perf) || 0}</b><small>${esc(grade)}</small></div>
          <dl class="ac-evrows">${rows.map(([a, b, c]) => `<div><dt>${esc(a)}</dt><dd><b>${esc(b)}</b><span>${esc(c)}</span></dd></div>`).join('')}</dl></div>
        <div class="ac-evrew"><small>Hesabına aktarıldı</small>${rewards.map(([n, l]) => `<span><b>+${esc(n)}</b> ${esc(l)}</span>`).join('')}</div>
        <div class="ac-acts"><button type="button" class="ac-gold" data-spec>${hasSpec ? 'Kariyerime git' : 'Uzmanlık alanını keşfet'} ${ARROW}</button><button type="button" class="ac-ghost" data-center>Şimdilik merkeze dön</button></div>
      </section>`;
    document.body.append(root);
    document.documentElement.classList.add('ac-lock');
    requestAnimationFrame(() => root.classList.add('on'));
    const close = () => { root.remove(); if (!$('.ac-scr')) document.documentElement.classList.remove('ac-lock'); };
    $('[data-spec]', root).onclick = () => { close(); onSpec?.(); };
    $('[data-center]', root).onclick = () => { close(); onCenter?.(); };
    setTimeout(() => $('[data-spec]', root)?.focus({ preventScroll: true }), 60);
  };

  // ---------------------------------------------------------------------------------------------
  // 08 · Yardım seviyesi. İç kimlikler (caylak/arastirmaci/uzman) ve davranışları aynı; yalnız adlar.
  // ---------------------------------------------------------------------------------------------
  const HELP_IC = {
    caylak: '<svg viewBox="0 0 48 48" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M24 6v36M24 12h13l4 4-4 4H24M24 24H11l-4 4 4 4h13"/></g></svg>',
    arastirmaci: '<svg viewBox="0 0 48 48" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M24 36s-10-9-10-17a10 10 0 0 1 20 0c0 8-10 17-10 17z"/><circle cx="24" cy="19" r="3.6"/><ellipse cx="24" cy="38" rx="14" ry="4"/></g></svg>',
    uzman: '<svg viewBox="0 0 48 48" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="14" cy="30" r="8"/><circle cx="34" cy="30" r="8"/><path d="M22 30h4M8 26l5-14h5l2 8M40 26l-5-14h-5l-2 8"/></g></svg>',
  };
  const HELP_SHORT = { caylak: 'Yön okları ve adım adım yardım.', arastirmaci: 'Bölge işaretleri ve gerektiğinde hatırlatma.', uzman: 'İpucu yalnızca sen istediğinde.' };
  O.helpLevel = function ({ current, done }) {
    $('#ac-help')?.remove();
    let pick = ['caylak', 'arastirmaci', 'uzman'].includes(current) ? current : 'arastirmaci';
    const root = document.createElement('div');
    root.id = 'ac-help'; root.className = 'ac-scr ac-modal';
    root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-labelledby', 'ac-help-h');
    root.innerHTML = `<section class="ac-helpbox">${brand('Gerçeğin Anatomisi')}
      <h2 id="ac-help-h"><i></i>Nasıl oynamak istersin?<i></i></h2><p class="ac-sub">Yardım seviyesi ödüllerini, puanını veya uzmanlığını değiştirmez.</p>
      <div class="ac-hgrid" role="radiogroup" aria-label="Yardım seviyesi">${['caylak', 'arastirmaci', 'uzman'].map((k) => `<button type="button" role="radio" class="ac-hcard" data-h="${k}">
        ${k === 'arastirmaci' ? '<em>Önerilen</em>' : ''}<i class="ac-hic">${HELP_IC[k]}</i><b>${esc(GA.HELP_NAMES[k])}</b><span>${esc(HELP_SHORT[k])}</span></button>`).join('')}</div>
      <p class="ac-note">Bu seçimi Dosya’dan değiştirebilirsin.</p>
      <div class="ac-acts"><button type="button" class="ac-ghost" data-later>Şimdilik geç</button><button type="button" class="ac-gold" data-ok>Soruşturmaya başla ${ARROW}</button></div></section>`;
    document.body.append(root);
    const sync = () => $$('.ac-hcard', root).forEach((b) => { const on = b.dataset.h === pick; b.classList.toggle('on', on); b.setAttribute('aria-checked', String(on)); });
    $$('.ac-hcard', root).forEach((b) => (b.onclick = () => { pick = b.dataset.h; sync(); }));
    root.addEventListener('keydown', (ev) => {
      if (!['ArrowLeft', 'ArrowRight'].includes(ev.key)) return;
      const ks = ['caylak', 'arastirmaci', 'uzman'], i = ks.indexOf(pick) + (ev.key === 'ArrowRight' ? 1 : -1);
      pick = ks[(i + 3) % 3]; sync(); $(`.ac-hcard[data-h="${pick}"]`, root).focus();
    });
    sync();
    const close = (v) => { root.remove(); done?.(v); };
    $('[data-ok]', root).onclick = () => close(pick);
    $('[data-later]', root).onclick = () => close(null);
    requestAnimationFrame(() => root.classList.add('on'));
    setTimeout(() => $('[data-ok]', root)?.focus({ preventScroll: true }), 60);
    return root;
  };
})();
