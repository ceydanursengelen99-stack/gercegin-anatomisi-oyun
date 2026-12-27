// ============================================================================
// GERÇEĞİN ANATOMİSİ · SESLENDİRME STÜDYOSU (geliştirici ekranı)
// cekirdek.js'den SONRA yüklenir. Oyuncu akışının parçası değildir:
// Ayarlar > “Seslendirme stüdyosu” düğmesinden ya da adresin sonuna
// #gelistirici yazarak açılır.
// Sekmeler: Karakter sesleri · Sinematik / prova · Üretim envanteri ·
//           Eksik dosyalar · Dosya yükle · Efekt kütüphanesi
// Hiçbir sekme ses üretmez ve hiçbir API'ye bağlanmaz.
// ============================================================================
(function () {
'use strict';
const GA = window.GA, AU = GA.audio, D = window.GA_DATA;
const $ = (q, r = document) => r.querySelector(q);
const esc = AU.esc;
const ST = (GA.studio = {});
const TEAM = D.TEAM;
const fmt = (t) => (isFinite(t) ? `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}` : '0:00');
const testSrc = (key) => AU.fileSrc(`ses/test/${key}_test.mp3`) || (AU.reg.index?.testler?.[key] ? AU.reg.index.testler[key].dosya : `ses/test/${key}_test.mp3`);
const portrait = (i) => { try { return A.portraits[i]; } catch (e) { return GA.speakerInfo(i).art; } };
const download = (name, text, type) => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; document.body.append(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500); };
const copy = (t, btn) => { (navigator.clipboard?.writeText(t) || Promise.reject()).then(() => { if (btn) { const o = btn.textContent; btn.textContent = 'Kopyalandı'; setTimeout(() => (btn.textContent = o), 1200); } }).catch(() => window.prompt('Kopyala:', t)); };

// ---------------------------------------------------------------------------
// 1) TEK DOSYA OYNATICI (karakter test kayıtları)
// ---------------------------------------------------------------------------
// Aynı anda tek test kaydı çalar; konuşma veya sinematik başlarsa durur.
const testEl = (ST.el = new Audio());
testEl.preload = 'metadata';
let testOwner = null;
testEl.addEventListener('play', () => AU.duck(true));
['pause', 'ended'].forEach((ev) => testEl.addEventListener(ev, () => AU.duck(!AU.voiceEl.paused || !AU.cineEl.paused)));
ST.stopTest = () => { try { testEl.pause(); } catch (e) { /* */ } testOwner = null; document.querySelectorAll('.ga-player').forEach(syncPlayer); };
function syncPlayer(p) {
  const mine = testOwner === p.dataset.src;
  const b = p.querySelector('[data-pp]');
  if (b) b.textContent = mine && !testEl.paused ? 'Duraklat' : 'Dinle';
  const r = p.querySelector('[data-seek]'), t = p.querySelector('[data-t]');
  if (mine) { r.max = testEl.duration || 0; r.value = testEl.currentTime; t.textContent = `${fmt(testEl.currentTime)} / ${fmt(testEl.duration)}`; }
  p.classList.toggle('playing', mine && !testEl.paused);
}
['timeupdate', 'play', 'pause', 'ended', 'loadedmetadata'].forEach((ev) => testEl.addEventListener(ev, () => document.querySelectorAll('.ga-player').forEach(syncPlayer)));
ST.player = (key, opts = {}) => {
  const src = opts.src || testSrc(key);
  const p = document.createElement('div');
  p.className = 'ga-player';
  p.dataset.src = src;
  p.dataset.key = key;
  p.innerHTML = `<div class="ga-player-row"><button class="e1-primary" data-pp>Dinle</button><button data-again title="Baştan dinle">Tekrar</button>
    <input type="range" data-seek min="0" max="0" step="0.1" value="0" aria-label="Konum"><small data-t>0:00</small></div>
    <div class="ga-player-row"><label class="ga-player-vol"><span>Ses</span><input type="range" data-vol min="0" max="1" step="0.05" value="${opts.vol ?? 1}" aria-label="Ses düzeyi"></label>
    <small class="ga-player-note">${esc(opts.note || 'Test kaydı · kesin senaryo değil')}</small></div>`;
  const vol = p.querySelector('[data-vol]');
  const apply = () => { if (testOwner === src) testEl.volume = Math.min(1, AU.vol('voice') * +vol.value); };
  const start = (from0) => {
    if (GA.dlg?.active()) GA.dlg.end();
    if (GA.cine?.active()) GA.cine.stop(false);
    if (testOwner !== src) { testOwner = src; testEl.src = src; }
    if (from0) testEl.currentTime = 0;
    apply();
    testEl.play().catch(() => { p.querySelector('[data-t]').textContent = 'Dosya açılamadı'; p.classList.add('ga-player-missing'); });
  };
  p.querySelector('[data-pp]').onclick = () => { if (testOwner === src && !testEl.paused) testEl.pause(); else start(false); };
  p.querySelector('[data-again]').onclick = () => start(true);
  p.querySelector('[data-seek]').oninput = (ev) => { if (testOwner === src) testEl.currentTime = +ev.target.value; };
  vol.oninput = apply;
  // Süreyi oynatmadan göster
  const probe = new Audio(); probe.preload = 'metadata';
  probe.onloadedmetadata = () => { if (testOwner !== src) p.querySelector('[data-t]').textContent = `0:00 / ${fmt(probe.duration)}`; p.querySelector('[data-seek]').max = probe.duration; probe.removeAttribute('src'); };
  probe.onerror = () => { p.classList.add('ga-player-missing'); p.querySelector('[data-t]').textContent = 'Dosya yok'; p.querySelector('[data-pp]').disabled = true; p.querySelector('[data-again]').disabled = true; };
  probe.src = src;
  syncPlayer(p);
  return p;
};

// ---------------------------------------------------------------------------
// 2) STÜDYO PENCERESİ
// ---------------------------------------------------------------------------
const TABS = [['karakter', 'Karakter sesleri'], ['sinematik', 'Sinematik / prova'], ['envanter', 'Üretim envanteri'], ['eksik', 'Eksik dosyalar'], ['yukle', 'Dosya yükle'], ['efekt', 'Efekt kütüphanesi']];
let cur = 'karakter';
ST.open = (tab) => {
  cur = tab || cur;
  GA.dlg?.active() && GA.dlg.end();
  let el = $('#ga-studio');
  if (!el) {
    el = document.createElement('div');
    el.id = 'ga-studio';
    el.innerHTML = `<div class="ga-studio-box" role="dialog" aria-label="Seslendirme stüdyosu">
      <header><div><div class="tag">Geliştirici</div><h2>Seslendirme stüdyosu</h2></div><button data-close aria-label="Kapat">Kapat</button></header>
      <nav>${TABS.map(([k, n]) => `<button data-tab="${k}">${n}</button>`).join('')}</nav>
      <div class="ga-studio-body" data-body></div></div>`;
    el.querySelector('[data-close]').onclick = ST.close;
    el.addEventListener('click', (ev) => { if (ev.target === el) ST.close(); });
    el.querySelectorAll('[data-tab]').forEach((b) => (b.onclick = () => { cur = b.dataset.tab; draw(); }));
    document.body.append(el);
  }
  el.hidden = false;
  draw();
};
ST.close = () => { ST.stopTest(); stopMark(); $('#ga-studio')?.remove(); if (location.hash === '#gelistirici') history.replaceState(null, '', location.pathname + location.search); };
ST.isOpen = () => !!$('#ga-studio');
// Diyalog ya da sinematik bitene kadar stüdyoyu gizle, sonra geri getir
function hideWhile(active) {
  const el = $('#ga-studio'); if (!el) return;
  el.hidden = true;
  const iv = setInterval(() => { if (!active()) { clearInterval(iv); if ($('#ga-studio')) { el.hidden = false; draw(); } } }, 250);
}
function draw() {
  const el = $('#ga-studio'); if (!el) return;
  el.querySelectorAll('[data-tab]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.tab === cur));
  const body = el.querySelector('[data-body]');
  body.innerHTML = '';
  return ({ karakter, sinematik, envanter, eksik, yukle, efekt })[cur](body);
}

// --- Karakter sesleri ------------------------------------------------------
function karakter(body) {
  body.innerHTML = `<p class="ga-studio-note">Yüklenen tek kişilik ElevenLabs test kayıtları. Bunlar yalnızca ses kimliği testidir; oyunun kesin senaryosu değildir. Ses kimliği (Voice ID) yalnızca not olarak bu cihazda saklanır; oyun hiçbir API'ye bağlanmaz.</p><div class="ga-studio-chars"></div>`;
  const box = body.querySelector('.ga-studio-chars');
  TEAM.forEach((t, i) => {
    const a = document.createElement('article');
    a.className = 'ga-studio-char';
    a.dataset.key = t.key;
    a.innerHTML = `<img src="${portrait(i)}" alt=""><div><b>${esc(t.name)}</b><small>${esc(t.role)}</small>
      <p>${esc(t.voice)}</p><div data-pl></div>
      <label class="ga-studio-field"><span>ElevenLabs Voice ID (not)</span><input data-vid value="${esc(AU.studio.voiceIds[t.key] || '')}" placeholder="ör. 21m00Tcm4TlvDq8ikWAM" autocomplete="off"></label>
      <label class="ga-studio-field"><span>Diyalog ekranında denenecek metin (test kaydının ilk cümlesini yazabilirsin)</span><textarea data-txt rows="2">${esc(AU.studio.testText?.[t.key] || '')}</textarea></label>
      <button data-try>Diyalog ekranında dene</button></div>`;
    a.querySelector('[data-pl]').append(ST.player(t.key));
    a.querySelector('[data-vid]').onchange = (ev) => { AU.studio.voiceIds[t.key] = ev.target.value.trim(); AU.saveStudio(); };
    a.querySelector('[data-try]').onclick = () => {
      const txt = a.querySelector('[data-txt]').value.trim() || `${t.name} · ses testi (metin girilmedi)`;
      AU.studio.testText = Object.assign(AU.studio.testText || {}, { [t.key]: a.querySelector('[data-txt]').value.trim() });
      AU.saveStudio();
      ST.stopTest();
      const ctx = 'test.' + t.key;
      AU.addTemp(GA.lineKey(ctx, i, txt), testSrc(t.key), { konusan: t.key, metin: txt });
      GA.dlg.say([[i, txt, 'notr']], { id: ctx });
      hideWhile(() => GA.dlg.active());
    };
    box.append(a);
  });
}

// --- Sinematik / prova -------------------------------------------------------
let mark = null; // { id, cues, el }
function stopMark() { if (mark) { try { mark.el.pause(); } catch (e) { /* */ } mark = null; } }
async function sinematik(body) {
  const ids = AU.reg.index?.sinematik || ['test_ekip_prova'];
  body.innerHTML = `<p class="ga-studio-note">Çok konuşmacılı tek dosya + zamanlı altyazı. Prova kaydının konuşmacı sırası ses analiziyle <b>otomatik tahmin</b> edildi ve metinleri girilmedi. Aşağıdan metni yapıştırıp konuşmacı geçişlerini dinleyerek işaretleyebilirsin; kayıt bu cihazda saklanır ve JSON olarak dışa aktarılabilir.</p>
    <label class="ga-studio-field"><span>Sahne</span><select data-cid>${ids.map((id) => `<option value="${id}">${id}</option>`).join('')}</select></label><div data-cbody></div>`;
  const sel = body.querySelector('[data-cid]');
  sel.value = mark?.id || ST.cineId || (ids.includes('test_ekip_prova') ? 'test_ekip_prova' : ids[0]);
  sel.onchange = () => { stopMark(); ST.cineId = sel.value; drawCine(body.querySelector('[data-cbody]'), sel.value); };
  drawCine(body.querySelector('[data-cbody]'), sel.value);
}
async function drawCine(box, id) {
  const def = await AU.loadCine(id);
  if (!def) { box.innerHTML = '<p>Sahne dosyası bulunamadı.</p>'; return; }
  const cues = AU.cineCues(def).map((c) => Object.assign({}, c));
  const src = AU.cineSrc(def), edited = !!AU.studio.cine[id]?.length;
  const keys = TEAM.map((t) => t.key).concat(Object.keys(D.VOICES).filter((k) => !TEAM.some((t) => t.key === k)));
  box.innerHTML = `<div class="ga-studio-cinehead"><div><b>${esc(def.baslik)}</b><small>${src ? 'Ses dosyası var' : 'Ses dosyası yok · tahmini sürelerle altyazı'} · ${cues.length} replik · ${edited ? 'zamanlama bu cihazda düzenlendi' : esc(def.zamanlama_notu || '')}</small>${def.uyari ? `<p class="ga-studio-warn">${esc(def.uyari)}</p>` : ''}</div>
      <div class="e1-actions"><button class="e1-primary" data-cplay>Sinematik ekranda oynat</button></div></div>
    ${src ? `<details class="ga-studio-mark" ${mark?.id === id ? 'open' : ''}><summary>Dinleyerek konuşmacı işaretle</summary>
      <p><small>Kaydı başlat; her yeni konuşmacı başladığında onun düğmesine bas. Önceki replik o anda kapanır. Bitirince “İşaretlemeyi bitir”. Metinler sırayla korunur.</small></p>
      <div class="e1-actions"><button data-mstart>Baştan başlat</button><button data-mpause>Duraklat</button><button data-mend>İşaretlemeyi bitir</button><small data-mt>0:00</small></div>
      <div class="ga-studio-who">${(def.katilimcilar || TEAM.map((t) => t.key)).map((k) => `<button data-mk="${k}">${esc(GA.speakerInfo(k).name)}</button>`).join('')}</div></details>` : ''}
    <details class="ga-studio-paste"><summary>Metni toplu yapıştır</summary><p><small>Her satıra bir replik: <code>Demir: Metin…</code> Satırlar sırayla replik kutularına dağıtılır; isim yazıldıysa konuşmacı da güncellenir.</small></p><textarea data-paste rows="6" placeholder="Demir: …&#10;Defne: …"></textarea><button data-pasteok>Uygula</button></details>
    <div class="ga-studio-tablewrap"><table class="ga-studio-table"><thead><tr><th>#</th><th>Başlangıç</th><th>Bitiş</th><th>Konuşan</th><th>Metin</th><th></th></tr></thead><tbody>${cues.map((c, j) => `<tr data-j="${j}"><td>${j + 1}</td><td><input type="number" step="0.01" min="0" data-f="bas" value="${c.bas}"></td><td><input type="number" step="0.01" min="0" data-f="bit" value="${c.bit}"></td><td><select data-f="konusan">${keys.map((k) => `<option value="${k}" ${k === c.konusan ? 'selected' : ''}>${esc(D.VOICES[k]?.name || k)}</option>`).join('')}</select></td><td><input data-f="metin" value="${esc(c.metin)}"></td><td><button data-del title="Sil">×</button>${src ? `<button data-at title="Bu andan dinle">▶</button>` : ''}</td></tr>`).join('')}</tbody></table></div>
    <div class="e1-actions"><button data-add>Replik ekle</button><button class="e1-primary" data-save>Kaydet (bu cihaz)</button><button data-export>JSON indir</button>${edited ? '<button data-reset>Tahmine dön</button>' : ''}<small data-msg></small></div>`;
  const msg = (t) => { box.querySelector('[data-msg]').textContent = t; };
  const readTable = () => [...box.querySelectorAll('tbody tr')].map((tr) => { const o = {}; tr.querySelectorAll('[data-f]').forEach((f) => { o[f.dataset.f] = f.type === 'number' ? +f.value : f.value; }); o.ifade = cues[+tr.dataset.j]?.ifade || 'notr'; return o; }).sort((a, b) => a.bas - b.bas);
  const saveCues = (list) => { AU.studio.cine[id] = list; AU.saveStudio(); };
  box.querySelector('[data-cplay]').onclick = () => { stopMark(); ST.stopTest(); const list = readTable(); GA.cine.play(Object.assign({}, def, { ipuclari: list, kimlik: id + (edited ? '' : '') }), {}); hideWhile(() => GA.cine.active()); };
  box.querySelector('[data-save]').onclick = () => { const list = readTable(); const bad = list.find((c) => !(c.bit > c.bas)); if (bad) { msg('Her replikte bitiş, başlangıçtan büyük olmalı.'); return; } saveCues(list); drawCine(box, id); };
  box.querySelector('[data-export]').onclick = () => { const out = Object.assign({}, def, { ipuclari: readTable(), zamanlama_elle: true, zamanlama_notu: 'Elle ayarlandı (stüdyo)' }); download(`${id}.json`, JSON.stringify(out, null, 1), 'application/json'); };
  box.querySelector('[data-reset]')?.addEventListener('click', () => { delete AU.studio.cine[id]; AU.saveStudio(); drawCine(box, id); });
  box.querySelector('[data-add]').onclick = () => { const list = readTable(); const last = list[list.length - 1]; list.push({ bas: last ? last.bit : 0, bit: (last ? last.bit : 0) + 2, konusan: last?.konusan || 'demir', metin: '', ifade: 'notr' }); saveCues(list); drawCine(box, id); };
  box.querySelectorAll('[data-del]').forEach((b) => (b.onclick = () => { const list = readTable(); list.splice(+b.closest('tr').dataset.j, 1); saveCues(list); drawCine(box, id); }));
  box.querySelector('[data-pasteok]').onclick = () => {
    const rows = box.querySelector('[data-paste]').value.split('\n').map((x) => x.trim()).filter(Boolean);
    const list = readTable();
    const byName = (n) => keys.find((k) => { const v = (D.VOICES[k]?.name || k).toLocaleLowerCase('tr'); n = n.toLocaleLowerCase('tr'); return v === n || v.split(' ')[0] === n || k === n; });
    rows.forEach((r, j) => { const m = r.match(/^([^:]{2,24}):\s*(.+)$/); const who = m && byName(m[1].trim()); if (!list[j]) { const last = list[list.length - 1]; list.push({ bas: last ? last.bit : 0, bit: (last ? last.bit : 0) + 2, konusan: who || 'demir', metin: '', ifade: 'notr' }); } list[j].metin = m && who ? m[2] : r; if (who) list[j].konusan = who; });
    saveCues(list); drawCine(box, id);
  };
  if (src) {
    box.querySelectorAll('[data-at]').forEach((b) => (b.onclick = () => { ST.stopTest(); GA.cine.play(Object.assign({}, def, { ipuclari: readTable() })); setTimeout(() => GA.cine.seek(+b.closest('tr').querySelector('[data-f=bas]').value), 60); hideWhile(() => GA.cine.active()); }));
    if (!mark || mark.id !== id) { stopMark(); const el = new Audio(src); el.preload = 'metadata'; mark = { id, cues: null, el }; el.ontimeupdate = () => { const t = box.isConnected && box.querySelector('[data-mt]'); if (t) t.textContent = `${fmt(el.currentTime)} / ${fmt(el.duration)}${mark?.cues ? ` · ${mark.cues.length} işaret` : ''}`; }; }
    const el = mark.el;
    box.querySelector('[data-mstart]').onclick = () => { ST.stopTest(); el.currentTime = 0; el.volume = AU.vol('voice'); mark.cues = []; el.play().catch(() => msg('Ses başlatılamadı.')); };
    box.querySelector('[data-mpause]').onclick = () => { if (el.paused) el.play().catch(() => {}); else el.pause(); };
    box.querySelectorAll('[data-mk]').forEach((b) => (b.onclick = () => { if (!mark.cues) { msg('Önce “Baştan başlat”.'); return; } const t = +el.currentTime.toFixed(2); const prev = mark.cues[mark.cues.length - 1]; if (prev && !prev.bit) prev.bit = t; mark.cues.push({ bas: t, bit: 0, konusan: b.dataset.mk }); msg(`${GA.speakerInfo(b.dataset.mk).name} · ${fmt(t)}`); }));
    box.querySelector('[data-mend]').onclick = () => {
      if (!mark.cues?.length) { msg('İşaret yok.'); return; }
      const t = +(el.ended || !isFinite(el.duration) ? el.currentTime : el.currentTime).toFixed(2);
      const last = mark.cues[mark.cues.length - 1]; if (!last.bit) last.bit = Math.max(t, last.bas + 0.5);
      el.pause();
      const old = readTable();
      const list = mark.cues.map((c, j) => ({ bas: c.bas, bit: c.bit, konusan: c.konusan, metin: old[j]?.metin || '', ifade: old[j]?.ifade || 'notr' }));
      mark.cues = null; saveCues(list); drawCine(box, id);
    };
  }
}

// --- Üretim envanteri -------------------------------------------------------
const ORDER = AU.STATUSES;
// Kural: senaryo onaylanmadan seslendirme aşamalarına geçilmez; dosyası olmayan
// replik “Oyuna eklendi / Test edildi” olamaz.
ST.canSet = (e, to) => {
  const from = AU.status(e), fi = ORDER.indexOf(from), ti = ORDER.indexOf(to);
  if (to === 'Revizyon gerekli' || to === 'Taslak' || to === 'Senaryo onaylandı') return true;
  if (fi < 1 || from === 'Revizyon gerekli') return `Önce “Senaryo onaylandı” olmalı (şu an: ${from}).`;
  if ((to === 'Oyuna eklendi' || to === 'Test edildi') && !AU.srcFor(e)) return 'Ses dosyası oyunda yok; önce dosyayı ekle veya yükle.';
  if (ti < 0) return 'Bilinmeyen durum.';
  return true;
};
ST.setStatus = (e, to) => { const ok = ST.canSet(e, to); if (ok !== true) return ok; if (to === (e.durum || 'Taslak')) delete AU.studio.durum[e.id]; else AU.studio.durum[e.id] = to; AU.saveStudio(); return true; };
const filt = { q: '', who: '', grup: '', durum: '', page: 0 };
function allEntries() { return [...AU.reg.byId.values()]; }
function loadAll() { return AU.ready.then(() => Promise.all((AU.reg.index?.gruplar || []).map((g) => AU.loadGroup(g)))); }
const CSV_COLS = [['id', 'Diyalog ID'], ['sezon', 'Sezon'], ['bolum', 'Bölüm'], ['sahne', 'Sahne'], ['karakter', 'Karakter'], ['tur', 'Tür'], ['metin', 'Konuşma metni'], ['duygu', 'Duygu'], ['elevenlabs_etiket', 'ElevenLabs etiketi'], ['elevenlabs_metin', 'ElevenLabs metni'], ['ton', 'Hız ve tonlama'], ['dosya_adi', 'MP3 dosya adı'], ['dosya', 'MP3 dosya yolu'], ['sure', 'Süre (sn)'], ['ifade', 'Yüz ifadesi'], ['hareket', 'Hareket'], ['tetik', 'Tetiklenme koşulu'], ['sonraki', 'Sonraki diyalog'], ['durum', 'Durum']];
async function envanter(body) {
  body.innerHTML = '<p>Kayıt defteri yükleniyor…</p>';
  await loadAll();
  const all = allEntries();
  const groups = [...new Set(all.map((e) => e.grup))], whos = [...new Set(all.map((e) => e.konusan))];
  const counts = ORDER.map((st) => [st, all.filter((e) => AU.status(e) === st).length]);
  body.innerHTML = `<p class="ga-studio-note">Her replik ayrı bir MP3'tür ve tek başına değiştirilebilir. Durum değişiklikleri bu cihazda saklanır; “Durumları indir” ile <code>ses/kayit/durum.json</code> olarak projeye eklenince araç bunları kayıt defterine işler. <b>Senaryo onaylanmadan seslendirme aşamasına geçilemez.</b></p>
    <div class="ga-studio-counts">${counts.map(([st, n]) => `<button data-fst="${esc(st)}" aria-pressed="${filt.durum === st}">${esc(st)} <b>${n}</b></button>`).join('')}</div>
    <div class="ga-studio-filters"><input data-q placeholder="Ara: kimlik, metin…" value="${esc(filt.q)}"><select data-who><option value="">Bütün konuşanlar</option>${whos.map((w) => `<option value="${w}" ${filt.who === w ? 'selected' : ''}>${esc(D.VOICES[w]?.name || w)}</option>`).join('')}</select><select data-grup><option value="">Bütün gruplar</option>${groups.map((g) => `<option ${filt.grup === g ? 'selected' : ''}>${g}</option>`).join('')}</select>
      <button data-csv>CSV indir</button><button data-durumjson>Durumları indir (durum.json)</button><button data-approve>Görünen taslakları onayla</button></div>
    <div data-list></div>`;
  const list = body.querySelector('[data-list]');
  const view = () => all.filter((e) => (!filt.who || e.konusan === filt.who) && (!filt.grup || e.grup === filt.grup) && (!filt.durum || AU.status(e) === filt.durum) && (!filt.q || `${e.id} ${e.metin} ${e.sahne}`.toLocaleLowerCase('tr').includes(filt.q.toLocaleLowerCase('tr'))));
  const PAGE = 40;
  const drawList = () => {
    const v = view(), pages = Math.max(1, Math.ceil(v.length / PAGE)); filt.page = Math.min(filt.page, pages - 1);
    list.innerHTML = `<p><small>${v.length} replik · sayfa ${filt.page + 1}/${pages}</small> <button data-prev ${filt.page ? '' : 'disabled'}>‹</button><button data-next ${filt.page < pages - 1 ? '' : 'disabled'}>›</button></p>
      ${v.slice(filt.page * PAGE, filt.page * PAGE + PAGE).map((e) => { const st = AU.status(e), has = !!AU.srcFor(e); return `<article class="ga-studio-line" data-id="${e.id}"><header><code>${e.id}</code><span class="ga-studio-who-tag">${esc(e.karakter || e.konusan)}</span><small>${esc(e.sahne || '')} · ${esc(e.tur || '')}</small><span class="ga-studio-file ${has ? 'ok' : ''}">${has ? 'MP3 var' : 'MP3 yok'}</span></header>
        <p>${esc(e.metin)}</p>${e.onceki_metin ? `<p class="ga-studio-warn">Metin değişti. Önceki: ${esc(e.onceki_metin)}</p>` : ''}${e.not ? `<p class="ga-studio-warn">${esc(e.not)}</p>` : ''}
        <div class="ga-studio-el"><code>${esc(e.elevenlabs_metin || e.metin)}</code><button data-copy>Kopyala</button></div>
        <footer><small>${esc(e.duygu || '')} · ${esc(e.ton || '')}<br>Dosya: <code>${esc(e.dosya)}</code> · Tetik: ${esc(e.tetik || '')}${e.sonraki ? ` · Sonraki: ${e.sonraki}` : ''}</small>
        <label><span>Durum</span><select data-st>${ORDER.map((x) => `<option ${x === st ? 'selected' : ''}>${x}</option>`).join('')}</select></label>${has ? '<button data-play>Dinle</button>' : ''}<small data-err class="ga-studio-warn"></small></footer></article>`; }).join('')}`;
    list.querySelector('[data-prev]').onclick = () => { filt.page--; drawList(); };
    list.querySelector('[data-next]').onclick = () => { filt.page++; drawList(); };
    list.querySelectorAll('.ga-studio-line').forEach((art) => {
      const e = AU.reg.byId.get(art.dataset.id);
      art.querySelector('[data-copy]').onclick = (ev) => copy(e.elevenlabs_metin || e.metin, ev.currentTarget);
      art.querySelector('[data-st]').onchange = (ev) => { const r = ST.setStatus(e, ev.target.value); if (r !== true) { art.querySelector('[data-err]').textContent = r; ev.target.value = AU.status(e); } else art.querySelector('[data-err]').textContent = 'Kaydedildi'; };
      art.querySelector('[data-play]')?.addEventListener('click', () => { const i = TEAM.findIndex((t) => t.key === e.konusan); const ctx = e.ctx; ST.stopTest(); GA.dlg.say([[i >= 0 ? i : e.konusan, e.metin, e.ifade]], { id: ctx }); hideWhile(() => GA.dlg.active()); });
    });
  };
  drawList();
  body.querySelector('[data-q]').oninput = (ev) => { filt.q = ev.target.value; filt.page = 0; drawList(); };
  body.querySelector('[data-who]').onchange = (ev) => { filt.who = ev.target.value; filt.page = 0; drawList(); };
  body.querySelector('[data-grup]').onchange = (ev) => { filt.grup = ev.target.value; filt.page = 0; drawList(); };
  body.querySelectorAll('[data-fst]').forEach((b) => (b.onclick = () => { filt.durum = filt.durum === b.dataset.fst ? '' : b.dataset.fst; filt.page = 0; draw(); }));
  body.querySelector('[data-csv]').onclick = () => {
    const q = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const rows = view().map((e) => CSV_COLS.map(([k]) => q(k === 'durum' ? AU.status(e) : e[k])).join(','));
    download('seslendirme-envanteri.csv', '\ufeff' + [CSV_COLS.map((c) => q(c[1])).join(','), ...rows].join('\n'), 'text/csv');
  };
  body.querySelector('[data-durumjson]').onclick = () => download('durum.json', JSON.stringify(AU.studio.durum, null, 1), 'application/json');
  body.querySelector('[data-approve]').onclick = () => {
    const v = view().filter((e) => AU.status(e) === 'Taslak');
    if (!v.length) return;
    if (!window.confirm(`${v.length} taslak replik “Senaryo onaylandı” yapılsın mı? Bu, metnin son hâli olduğu anlamına gelir.`)) return;
    v.forEach((e) => ST.setStatus(e, 'Senaryo onaylandı')); draw();
  };
}

// --- Eksik dosyalar -----------------------------------------------------------
async function eksik(body) {
  await loadAll();
  const all = allEntries(), noFile = all.filter((e) => !AU.srcFor(e));
  const rt = [...AU.missing.values()];
  const cineIds = AU.reg.index?.sinematik || [];
  const cines = (await Promise.all(cineIds.map((id) => AU.loadCine(id)))).filter(Boolean);
  const lib = Object.entries(AU.lib);
  body.innerHTML = `<p class="ga-studio-note">Eksik ses dosyası oyunu durdurmaz: replik altyazıyla devam eder, yerine sentez ses çalınmaz.</p>
    <div class="ga-studio-counts"><span>Kayıt defteri: <b>${all.length}</b> replik</span><span>Dosyası olan: <b>${all.length - noFile.length}</b></span><span>Dosyası olmayan: <b>${noFile.length}</b></span><span>Sinematik dosyası olmayan: <b>${cines.filter((c) => !AU.cineSrc(c)).length}/${cines.length}</b></span><span>Efekt dosyası olmayan: <b>${lib.filter(([k]) => !AU.libSrc(k)).length}/${lib.length}</b></span></div>
    <h3>Bu oturumda çalınmak istenip bulunamayanlar (${rt.length})</h3>
    ${rt.length ? `<div class="ga-studio-tablewrap"><table class="ga-studio-table"><thead><tr><th>Saat</th><th>Kimlik</th><th>Konuşan</th><th>Neden</th><th>Beklenen dosya</th><th>Metin</th></tr></thead><tbody>${rt.map((m) => `<tr><td>${m.zaman}</td><td><code>${esc(m.id)}</code></td><td>${esc(m.konusan)}</td><td>${esc(m.neden)}</td><td><code>${esc(m.dosya)}</code></td><td>${esc(m.metin)}</td></tr>`).join('')}</tbody></table></div>` : '<p><small>Henüz yok. Oyunda konuştukça burada listelenir.</small></p>'}
    <h3>Sinematik sahneler</h3><ul>${cines.map((c) => `<li><code>${esc(c.ses)}</code> · ${AU.cineSrc(c) ? 'var' : '<b>yok</b>'} · ${esc(c.baslik)}</li>`).join('')}</ul>
    <h3>Dosyası olmayan replikler (ilk 150)</h3><ul class="ga-studio-mlist">${noFile.slice(0, 150).map((e) => `<li><code>${esc(e.dosya)}</code> · ${esc(AU.status(e))}</li>`).join('')}</ul>
    <button data-dl>Eksik listesini indir (txt)</button>`;
  body.querySelector('[data-dl]').onclick = () => download('eksik-ses-dosyalari.txt', [...noFile.map((e) => `${e.dosya}\t${AU.status(e)}\t${e.metin}`), ...cines.filter((c) => !AU.cineSrc(c)).map((c) => `${c.ses}\tsinematik\t${c.baslik}`), ...lib.filter(([k]) => !AU.libSrc(k)).map(([k, v]) => `${v.dosya}\tefekt\t${v.ad}`)].join('\n'), 'text/plain');
}

// --- Dosya yükle ------------------------------------------------------------
function matchName(name) {
  const n = name.toLowerCase(), base = n.replace(/\.(mp3|wav|ogg|m4a|json)$/, '');
  const e = AU.reg.byId.get(base); if (e) return `Replik: ${e.id} (${e.karakter})`;
  const tk = TEAM.find((t) => n === `${t.key}_test.mp3`); if (tk) return `Karakter testi: ${tk.name}`;
  if (n === 'ekip_konusma_test.mp3') return 'Prova: test_ekip_prova';
  if ((AU.reg.index?.sinematik || []).includes(base)) return `Sinematik: ${base}`;
  const lk = Object.keys(AU.lib).find((k) => (AU.lib[k].dosya || '').toLowerCase().endsWith('/' + n)); if (lk) return `Efekt: ${AU.lib[lk].ad}`;
  return null;
}
async function yukle(body) {
  await loadAll();
  body.innerHTML = `<p class="ga-studio-note">Kod değiştirmeden ses denemek için: dosya adını kayıt defterindeki adla aynı yap (ör. <code>s01_e04_sc02_demir_001.mp3</code>) ve buraya bırak. Dosya yalnızca bu cihazın tarayıcısında saklanır ve oyundaki boş yerin yerine çalar. Kalıcı olması için aynı dosyayı proje klasöründe <code>ses/tr/&lt;grup&gt;/</code> altına koy. ElevenLabs zaman damgası JSON'u da aynı adla (<code>.json</code>) yüklenebilir.</p>
    <label class="ga-studio-drop" data-drop><input type="file" multiple accept=".mp3,.wav,.ogg,.m4a,.json,audio/*,application/json" data-file><span>MP3 dosyalarını buraya bırak ya da seç</span></label>
    <div data-res></div><h3>Bu cihaza yüklenmiş dosyalar (${AU.uploads.size})</h3>
    <ul class="ga-studio-mlist">${[...AU.uploads.keys()].map((n) => `<li><code>${esc(n)}</code> · ${esc(matchName(n) || 'eşleşmedi')} <button data-rm="${esc(n)}">Kaldır</button></li>`).join('') || '<li><small>Yok</small></li>'}</ul>`;
  const go = async (files) => {
    const r = await AU.upload([...files]);
    await draw();
    const res = $('#ga-studio [data-res]');
    if (res) res.innerHTML = `<h3>Son yükleme</h3><ul>${r.map(([n, st]) => `<li><code>${esc(n)}</code> · ${st === 'ok' ? esc(matchName(n) || 'Yüklendi ama hiçbir kayıtla eşleşmedi (dosya adını kontrol et)') : esc(st)}</li>`).join('')}</ul>`;
  };
  body.querySelector('[data-file]').onchange = (ev) => go(ev.target.files);
  const dz = body.querySelector('[data-drop]');
  dz.addEventListener('dragover', (ev) => { ev.preventDefault(); dz.classList.add('over'); });
  dz.addEventListener('dragleave', () => dz.classList.remove('over'));
  dz.addEventListener('drop', (ev) => { ev.preventDefault(); dz.classList.remove('over'); go(ev.dataTransfer.files); });
  body.querySelectorAll('[data-rm]').forEach((b) => (b.onclick = async () => { await AU.removeUpload(b.dataset.rm); draw(); }));
}

// --- Efekt kütüphanesi --------------------------------------------------------
async function efekt(body) {
  await AU.libReady;
  const ents = Object.entries(AU.lib);
  body.innerHTML = `<p class="ga-studio-note">Ortak efekt, ortam ve müzik dosyaları (konuşma değildir). Dosyası olmayan arayüz efektleri kısa bir bip sesiyle, diğerleri sessiz geçer. Dosyalar <code>ses/kutuphane/&lt;kanal&gt;/&lt;anahtar&gt;.mp3</code> yoluna konur.</p>
    <div class="ga-studio-tablewrap"><table class="ga-studio-table"><thead><tr><th>Anahtar</th><th>Ad</th><th>Kanal</th><th>Dosya</th><th>ElevenLabs SFX istemi</th><th></th></tr></thead><tbody>${ents.map(([k, v]) => `<tr><td><code>${k}</code></td><td>${esc(v.ad)}</td><td>${esc(v.kanal)}</td><td>${AU.libSrc(k) ? 'var' : 'yok'}</td><td><small>${esc(v.elevenlabs_istem || '')}</small></td><td>${v.dongu ? `<button data-bg="${k}" data-ch="${v.kanal === 'muzik' ? 'music' : 'ambient'}">Başlat/Durdur</button>` : `<button data-sfx="${k}">Çal</button>`}<small data-r></small></td></tr>`).join('')}</tbody></table></div>`;
  body.querySelectorAll('[data-sfx]').forEach((b) => (b.onclick = () => { const r = AU.sfx(b.dataset.sfx); b.nextElementSibling.textContent = { dosya: ' dosya', bip: ' bip (dosya yok)', yok: ' dosya yok' }[r]; }));
  body.querySelectorAll('[data-bg]').forEach((b) => (b.onclick = () => { const el = AU.bg[b.dataset.ch]; const on = el.dataset.key === b.dataset.bg && !el.paused; const r = on ? AU.playBg(b.dataset.ch, null) : AU.playBg(b.dataset.ch, b.dataset.bg); b.nextElementSibling.textContent = on ? ' durdu' : r ? ' çalıyor' : ' dosya yok'; }));
}

// Adres #gelistirici ise stüdyoyu aç
const fromHash = () => { if (location.hash === '#gelistirici') setTimeout(() => ST.open(), 300); };
window.addEventListener('hashchange', fromHash);
fromHash();
// Ekran değişince test kaydı da durur
const _go = window.go;
if (typeof _go === 'function') window.go = function (...a) { ST.stopTest(); return _go.apply(this, a); };
})();
