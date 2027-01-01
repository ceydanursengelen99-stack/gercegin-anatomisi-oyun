// ============================================================================
// V4.5 MİNİ OYUNLAR (Bölüm 01, isteğe bağlı)
//  1) Yalanı yakala  — görüşmede: kişinin üç sözünden doğru olmayanı seç.
//  2) Ayrıntı avı    — olay yerinde: bilmeceyi oku, sahnedeki ayrıntıya dokun (5 ayrıntı/mekân).
//  3) Delil sorusu   — tablette: toplanan delil ne söylüyor? Üç seçenek.
// Hiçbiri bölümün ilerlemesine, Gerçeğe yakınlık puanına, altına ya da %100 tamamlanmaya sayılmaz.
// Yanlış seçim ceza vermez. Ödül (küçük XP + beceri puanı) her oyun için bir kez verilir.
// Kayıt: s.b1.mini = { yalan: {kişi: 1}, av: {mekân: [bulunan nesneler]}, soru: {delil: 1} }.
// ============================================================================
(function () {
  const b1 = window.b1, K = b1._k, D = window.B1_DATA, M = D.MINI;
  const esc = K.esc;
  const st = () => { const e = K.E(); e.mini ||= {}; e.mini.yalan ||= {}; e.mini.av ||= {}; e.mini.soru ||= {}; return e.mini; };
  const ok = (need) => (need || []).every((c) => K.cond(c));
  const mini = {};

  // --- 1) YALANI YAKALA ----------------------------------------------------
  // Kanıt tabanlı: önce doğru olmayan sözü bul, sonra onu çürüten delili kendi kartlarından seç.
  // Delil doğrulaması Analitik Zihin'deki ifade–bilgi eşleşmesiyle aynıdır (B1_ZIHIN.link); doğru delil hiç gösterilmez.
  const Z = () => window.B1_ZIHIN;
  const infoCards = () => (Z()?.cards(K.E()) || []).filter((x) => /^[og]:/.test(x.id) && x.kind !== 'acik');
  const refutes = (L, id) => !!Z()?.link(K.E(), 'q:' + L.claim, id).ok;
  const canRefute = (L) => infoCards().some((x) => refutes(L, x.id));
  mini.lieBtn = (k) => {
    const L = M.yalan[k]; if (!L || !ok(L.need) || !canRefute(L)) return '';
    if (st().yalan[k]) return '<p class="b1-mini-done">Yalanı yakaladın ✓</p>';
    return `<button class="b1-mini-btn" data-mini="yalan" onclick="b1.mini.lie('${k}')">Yalanı yakala <small>Doğru olmayan sözü bul, çürüten delili göster</small></button>`;
  };
  mini.lie = (k) => {
    const L = M.yalan[k], P = K.PEOPLE[k]; if (!L || !ok(L.need)) return;
    const done = !!st().yalan[k], first = esc(P.name.split(' ')[0]);
    K.modal(`<div class="tag">YALANI YAKALA · ${esc(P.name)}</div><h2>Hangisi doğru değil?</h2><p>${first} sorularına verdiği cevaplarda bunları söyledi. Delillerine göre biri doğru değil.</p>
      <div class="b1-lie">${L.says.map((x, i) => { const q = P.q.find((y) => y.id === (L.from || [])[i]); return `<button data-say="${i}">“${esc(x)}”${q ? `<small class="b1-lie-q">Soru: ${esc(q.t)}</small>` : ''}</button>`; }).join('')}</div>
      <div class="b1-lie-ev" hidden><h3>Bunu hangi delil çürütüyor?</h3><p class="b1-lie-help">Kendi bulduğun bilgilerden birini seç.</p><div class="b1-lie">${infoCards().map((x) => `<button data-kanit="${esc(x.id)}"><b>${esc(x.name)}</b><small class="b1-lie-q">${esc(x.text)}</small></button>`).join('')}</div></div>
      <p class="b1-mini-msg" role="status" aria-live="polite"></p>`, (root) => {
      const msg = root.querySelector('.b1-mini-msg'), evBox = root.querySelector('.b1-lie-ev');
      root.querySelectorAll('[data-say]').forEach((bt) => bt.onclick = () => {
        const i = +bt.dataset.say;
        if (i !== L.lie) { bt.classList.add('wrong'); bt.disabled = true; msg.textContent = 'Bu söz elindeki delillerle çelişmiyor. Diğer ikisine bak.'; return; }
        root.querySelectorAll('[data-say]').forEach((x) => { x.disabled = true; if (x !== bt) x.classList.add('dim'); });
        bt.classList.add('right'); msg.textContent = 'Doğru söz bu değil gibi duruyor. Şimdi kanıtla.';
        evBox.hidden = false; evBox.querySelector('[data-kanit]')?.focus();
      });
      root.querySelectorAll('[data-kanit]').forEach((bt) => bt.onclick = () => {
        if (!refutes(L, bt.dataset.kanit)) {
          bt.classList.add('wrong'); bt.disabled = true;
          const r = Z().link(K.E(), 'q:' + L.claim, bt.dataset.kanit);
          msg.textContent = 'Bu bilgi o sözü çürütmüyor. ' + (r.msg || ''); return;
        }
        root.querySelectorAll('[data-kanit]').forEach((x) => { x.disabled = true; });
        bt.classList.add('right'); msg.textContent = 'Yakaladın. ' + L.why;
        if (!done && !st().yalan[k]) {
          st().yalan[k] = 1;
          const e = K.E(); if (L.claim && !e.contra.includes(L.claim) && !e.marks.includes(L.claim)) e.marks.push(L.claim);
          K.xp(10, 'Sorgulama', 2); K.persist(); K.toast('Yalanı yakaladın · Sorgulama +2'); K.render();
        }
      });
    });
  };

  // --- 2) AYRINTI AVI --------------------------------------------------------
  let avOn = null; // aktif mekân
  const area = () => K.E().area;
  const avList = (a) => M.av[a] || [];
  const avFound = (a) => st().av[a] || [];
  const avDone = (a) => avFound(a).length >= avList(a).length;
  const avOpen = () => page === 'b1scene' && !!avList(area()).length && !document.querySelector('#e1-scene.b1-locked');
  mini.avBtn = () => {
    if (!avOpen()) return '';
    const a = area(), n = avFound(a).length, all = avList(a).length;
    return `<button data-bar="av" class="${avOn === a ? 'on' : ''}" onclick="b1.mini.av()" aria-label="Ayrıntı avı ${n}/${all}">${window.b1?._k?.UI?.eye || ''}<span>Ayrıntı</span><i class="b1-badge${avDone(a) ? ' ok' : ''}">${avDone(a) ? '✓' : n + '/' + all}</i></button>`;
  };
  function card() {
    let c = document.getElementById('b1-av');
    if (!c) { c = document.createElement('div'); c.id = 'b1-av'; c.className = 'b1-av'; c.setAttribute('role', 'status'); c.setAttribute('aria-live', 'polite'); document.body.append(c); }
    return c;
  }
  function drawCard(note) {
    const c = card(), a = avOn;
    if (!a || page !== 'b1scene' || area() !== a) { c.classList.remove('on'); return; }
    const f = avFound(a), x = avList(a).find(([id]) => !f.includes(id));
    if (!x) { c.classList.remove('on'); return; }
    c.innerHTML = `<small>AYRINTI AVI · ${f.length + 1}/${avList(a).length}</small><b>${esc(x[1])}</b>${note ? `<em>${esc(note)}</em>` : ''}<button onclick="b1.mini.avStop()">Bırak</button>`;
    c.classList.add('on');
  }
  mini.av = () => {
    if (!avOpen()) return;
    const a = area();
    if (avDone(a)) { K.toast('Bu mekânın ayrıntılarını buldun.'); return; }
    avOn = avOn === a ? null : a; drawCard(); K.refreshHud();
    const bar = document.querySelector('[data-bar="av"]'); if (bar) bar.outerHTML = mini.avBtn();
  };
  mini.avStop = () => { avOn = null; drawCard(); const bar = document.querySelector('[data-bar="av"]'); if (bar) bar.outerHTML = mini.avBtn(); };
  // Sahnedeki nesneye dokunuş: av açıkken dokunuşu alır (inceleme açılmaz). true → dokunuş tüketildi.
  mini.avTap = (id) => {
    const a = area();
    if (!avOn || avOn !== a || page !== 'b1scene') { if (avOn && avOn !== a) avOn = null; return false; }
    const f = avFound(a), x = avList(a).find(([oid]) => !f.includes(oid));
    if (!x) { avOn = null; drawCard(); return false; }
    if (id !== x[0]) { drawCard('Bu değil. Bilmeceyi yeniden oku.'); return true; }
    (st().av[a] ||= []).push(id);
    if (avDone(a)) {
      avOn = null; K.xp(10, 'Gözlem', 2); K.persist(); drawCard();
      K.toast('Ayrıntı avı tamam · Gözlem +2');
    } else { K.persist(); drawCard('Buldun!'); }
    const bar = document.querySelector('[data-bar="av"]'); if (bar) bar.outerHTML = mini.avBtn();
    return true;
  };
  // Sayfa ya da mekân değişince kartı kapat
  setInterval(() => { if (avOn && (page !== 'b1scene' || area() !== avOn)) { avOn = null; drawCard(); } }, 400);

  // --- 3) DELİL SORUSU -------------------------------------------------------
  const soruList = () => Object.keys(M.soru).filter((k) => !st().soru[k] && ok(M.soru[k].need));
  mini._soruList = soruList;
  mini.quizBanner = () => {
    const n = soruList().length;
    const doneN = Object.keys(st().soru).length;
    if (!n) return doneN ? `<p class="b1-mini-done" data-mini="soru">Delil soruları: ${doneN} doğru ✓ <small>Yeni delil topladıkça yeni soru gelir.</small></p>` : '';
    return `<div class="b1-mini-q" data-mini="soru"><div><b>Delil sorusu</b><small>${n} soru hazır · delillerin ne söylüyor?</small></div><button onclick="b1.mini.quiz()">Başla</button></div>`;
  };
  mini.quiz = () => {
    const list = soruList(); if (!list.length) return;
    let i = 0, right = 0;
    const show = () => {
      const k = list[i], Q = M.soru[k], ev = K.EV[k];
      K.modal(`<div class="tag">DELİL SORUSU · ${i + 1}/${list.length}</div><h2>${esc(Q.q)}</h2><p><b>${esc(ev?.name || k)}</b></p>
        <div class="b1-quiz">${Q.opts.map((o, j) => `<button data-opt="${j}">${esc(o)}</button>`).join('')}</div><p class="b1-mini-msg" role="status" aria-live="polite"></p><div class="e1-actions b1-quiz-next"></div>`, (root) => {
        const msg = root.querySelector('.b1-mini-msg');
        root.querySelectorAll('[data-opt]').forEach((bt) => bt.onclick = () => {
          if (+bt.dataset.opt === Q.a) {
            root.querySelectorAll('[data-opt]').forEach((x) => { x.disabled = true; });
            bt.classList.add('right'); msg.textContent = 'Doğru. ' + Q.why;
            if (!st().soru[k]) { st().soru[k] = 1; right++; K.xp(4, 'Gözlem', 1); K.persist(); }
            root.querySelector('.b1-quiz-next').innerHTML = `<button class="e1-primary" data-next>${i + 1 < list.length ? 'Sıradaki' : 'Bitir'}</button>`;
            root.querySelector('[data-next]').onclick = () => { i++; if (i < list.length) show(); else { K.closeModal(); K.toast(`Delil soruları: ${right} doğru · Gözlem +${right}`); K.render(); } };
          } else { bt.classList.add('wrong'); bt.disabled = true; msg.textContent = 'Bu değil. Delilin üstünde ne yazıyor, ne görünüyor? Bir daha bak.'; }
        });
      });
    };
    show();
  };

  b1.mini = mini;
})();
