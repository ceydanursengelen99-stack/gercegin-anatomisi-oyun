// ============================================================================
// GERÇEĞİN ANATOMİSİ · ÇEKİRDEK VERİ
// Uzmanlıklar, yetenek ağaçları, rütbeler, eğitimler, ekip, seslendirme
// kimlikleri ve Sezon 1 planı. Kod (cekirdek.js) bu verileri okur; içerik
// değiştirmek için çoğu zaman yalnızca bu dosya düzenlenir.
// ============================================================================
window.GA_DATA = (function () {
'use strict';

// ---------------------------------------------------------------------------
// 1) UZMANLIKLAR — görünüşten bağımsız. Etkiler gerçek oyun kurallarına bağlıdır
//    (cekirdek.js > GA.fx). Hiçbir uzmanlık bir davayı kilitlemez.
// ---------------------------------------------------------------------------
const SPECS = {
  adli: {
    name: 'Adli Bilimler Uzmanı', short: 'Adli bilimler', skill: 'Adli bilimler', mentor: 1,
    desc: 'Numuneler, izler ve laboratuvar sonuçları senin dilin. Defne ile aynı masada çalışırsın.',
    perks: ['Olay yerinde “saha ön testi”: bir izi laboratuvardan önce yerinde sınama seçeneği (ek gözlem kartı)', 'Kumaş ve iz karşılaştırmalarında yakın büyüteç modu (dokuma ve dikiş ayrıntısı)', 'Laboratuvar analizleri %20 daha hızlı', 'Adli bilimler deneyimi +%15'],
    fx: { mul: { lab: 0.8 }, fieldTest: 1, lensPlus: 1, freeHint: ['p3', 'p4'], xp: { 'Adli bilimler': 0.15 } },
    lite: { fieldTest: 1 },
  },
  dijital: {
    name: 'Dijital Analist', short: 'Dijital analiz', skill: 'Dijital araştırma', mentor: 2,
    desc: 'Kayıtlar, zaman damgaları, mesajlar ve kameralar. Atlas’ın sistemleri sana açık.',
    perks: ['Kamera kayıtlarında hareket yoğunluğu şeridi (hangi anın ne olduğunu sen bulursun)', 'Fotoğraf ve belgelerde üst veri okuma: ek gözlem kartı', 'Dijital incelemeler %25 daha hızlı', 'Dijital araştırma deneyimi +%15'],
    fx: { mul: { digital: 0.75 }, camLane: 1, metaRead: 1, freeHint: ['p5', 'p6'], xp: { 'Dijital araştırma': 0.15 } },
    lite: { camLane: 1 },
  },
  davranis: {
    name: 'Davranış Analisti', short: 'Davranış analizi', skill: 'Sorgulama', mentor: 3,
    desc: 'İnsanların ne söylediği kadar nasıl söylediğine bakarsın. İdil’in sorgu odası senin sahan.',
    perks: ['Sorguda “Davranışı oku”: tedirgin bir ifadeyi Analitik Zihin’de “sınanmaya değer” diye işaretler', 'Sorguda “Yeniden sor”: tanıktan kısa, tamamlayıcı bir ayrıntı', 'Kişi tanımlama bulmacasında ilk ipucu ücretsiz', 'Sorgulama deneyimi +%15'],
    fx: { insight: 1, reask: 1, freeHint: ['ids'], xp: { Sorgulama: 0.15 } },
    lite: { insight: 1 },
  },
  saha: {
    name: 'Gözlem Uzmanı', short: 'Gözlem', skill: 'Gözlem', mentor: 0,
    desc: 'Olay yeri senin laboratuvarın. Işığı, gölgeyi ve yerinde durmayan şeyi ilk sen fark edersin.',
    perks: ['Her olay yerinde bir kez “Alan taraması” (delil bölgelerini kısa süre gösterir)', 'Yakın incelemede takılınca etkileşim bölgeleri hafifçe belirir', 'Mekânda “Çevre turu”: ek gözlem kartı', 'Dikkat cezası daha geç ve daha kısa', 'Gözlem deneyimi +%15'],
    fx: { scan: 1, zoneAid: 1, tour: 1, lock: { at: 7, ms: 2000 }, xp: { 'Gözlem': 0.15 } },
    lite: { zoneAid: 1 },
  },
  mantik: {
    name: 'Mantıksal Analist', short: 'Mantıksal analiz', skill: 'Mantık', mentor: 0,
    desc: 'Tümdengelim ve eleme. Parçaları birleştirir, teoriyi kendi bildiklerinle sınarsın. Demir’in rekonstrüksiyon masasında sana yer var.',
    perks: ['Analitik Zihin’de “Teoriyi sına”: olası teorilerinden kaçının hâlâ ayakta olduğunu sayar (hangisi olduğunu söylemez)', 'Gerçeklik panosunda desteklenmeyen bağlantılar işaretlenir', 'Final raporundan önce bir kez “Teoriyi gözden geçir”', 'Mantık deneyimi +%15'],
    fx: { theoryTest: 1, boardDetail: 1, finalCheck: 1, freeHint: ['p6', 'p8'], xp: { 'Mantık': 0.15 } },
    lite: { theoryTest: 1 },
  },
  strateji: {
    name: 'Stratejik Araştırmacı', short: 'Stratejik araştırma', skill: 'Belge inceleme', mentor: 4,
    desc: 'Soruşturmayı plan gibi okursun: hangi soru açık, cevabı hangi kapının ardında olabilir? Rauf’un arşiv düzeni sana tanıdık gelir.',
    perks: ['Açık sorularda ve kişi dosyalarındaki cevapsız sorularda “Nerede:” etiketi: araştırılabilecek mekân ya da yöntem (yalnızca yer; bulunacak şeyi söylemez)', 'Kişi dosyalarında sınanmamış iddia sayacı', 'Belge inceleme deneyimi +%15'],
    fx: { leads: 1, missingCount: 1, freeHint: ['p1'], xp: { 'Belge inceleme': 0.15 } },
    lite: { leads: 1 },
  },
  finansal: {
    name: 'Finansal Araştırma Uzmanı', short: 'Finansal araştırma', skill: 'Finansal analiz', mentor: 0,
    desc: 'Para iz bırakır. Dekontlar, borç kayıtları ve şirket geçmişleri senin alanın.',
    perks: ['Sorguda “Mali profil” notu', 'Hesap dökümlerini tutara göre sıralama ve iade satırlarını vurgulama (toplamı sen yaparsın)', 'Mali incelemede “Ödeme akışı”: ek gözlem kartı', 'Mali incelemeler %20 daha hızlı', 'Finansal analiz deneyimi +%15'],
    fx: { mul: { finance: 0.8 }, moneyNote: 1, ledgerSort: 1, flow: 1, freeHint: ['p7'], xp: { 'Finansal analiz': 0.15 } },
    lite: { ledgerSort: 1 },
  },
};

// ---------------------------------------------------------------------------
// 2) YETENEK AĞACI — ortak dal + uzmanlık dalı. Puan: her seviye 1, her
//    sertifika 1. Her düğümün etkisi GA.fx içinde gerçekten uygulanır.
// ---------------------------------------------------------------------------
const TREE_COMMON = [
  { id: 'g1', tier: 1, cost: 1, name: 'Düzenli not tutma', desc: 'Bütün deneyim kazançları +%5.', fx: { xpAll: 0.05 } },
  { id: 'g2', tier: 2, cost: 1, name: 'Kaynak yönetimi', desc: 'Kriminal kredi ile hızlandırma 1 kredi daha ucuz (en az 1).', fx: { speedDiscount: 1 } },
  { id: 'g3', tier: 2, cost: 1, name: 'Sezgi', desc: 'Her davada 1 ipucu performans puanını düşürmez.', fx: { freeHints: 1 } },
];
const TREES = {
  adli: [
    { id: 'a1', tier: 1, cost: 1, name: 'Numune önceliği', desc: 'Laboratuvar süreleri ek %10 kısalır.', fx: { mul: { lab: 0.9 } } },
    { id: 'a2', tier: 2, cost: 1, name: 'Karşılaştırma ustası', desc: 'Davada 1 ek ücretsiz ipucu.', fx: { freeHints: 1 } },
    { id: 'a3', tier: 2, cost: 1, name: 'Laboratuvar dostu', desc: 'Hızlandırma 1 kredi daha ucuz.', fx: { speedDiscount: 1 } },
    { id: 'a4', tier: 3, cost: 2, name: 'Hızlı protokol', desc: 'Laboratuvar süreleri ek %15 kısalır.', fx: { mul: { lab: 0.85 } } },
  ],
  dijital: [
    { id: 'd1', tier: 1, cost: 1, name: 'Önbellek kurtarma', desc: 'Dijital incelemeler ek %10 kısalır.', fx: { mul: { digital: 0.9 } } },
    { id: 'd2', tier: 2, cost: 1, name: 'Zaman damgası', desc: 'Davada 1 ek ücretsiz ipucu.', fx: { freeHints: 1 } },
    { id: 'd3', tier: 2, cost: 1, name: 'Kayıt okuma', desc: 'Dijital araştırma deneyimi ek +%10.', fx: { xp: { 'Dijital araştırma': 0.1 } } },
    { id: 'd4', tier: 3, cost: 2, name: 'Paralel işlem', desc: 'Dijital incelemeler ek %15 kısalır.', fx: { mul: { digital: 0.85 } } },
  ],
  davranis: [
    { id: 'b1', tier: 1, cost: 1, name: 'Doğru soru', desc: 'Sorgulama deneyimi ek +%10.', fx: { xp: { Sorgulama: 0.1 } } },
    { id: 'b2', tier: 2, cost: 1, name: 'Çelişki avcısı', desc: 'Sorguda her ifade için ilk yanlış delil performans puanını düşürmez.', fx: { evGrace: 1 } },
    { id: 'b3', tier: 2, cost: 1, name: 'Empati', desc: 'Ekip ilişkilerinden kazanılan puan +%50.', fx: { relMul: 1.5 } },
    { id: 'b4', tier: 3, cost: 2, name: 'Profil uzmanı', desc: '“Davranışı oku” hangi tür delilin ifadeyi çürüteceğini de söyler.', fx: { insightPlus: 1 } },
  ],
  saha: [
    { id: 's1', tier: 1, cost: 1, name: 'Sakin göz', desc: 'Dikkat cezası 1 saniyeye iner.', fx: { lock: { at: 8, ms: 1000 } } },
    { id: 's2', tier: 2, cost: 1, name: 'Ek tarama', desc: 'Her olay yerinde 1 ek alan taraması.', fx: { scan: 1 } },
    { id: 's3', tier: 2, cost: 1, name: 'Çanta düzeni', desc: 'Gözlem deneyimi ek +%10.', fx: { xp: { 'Gözlem': 0.1 } } },
    { id: 's4', tier: 3, cost: 2, name: 'İz sürücü', desc: 'Olay yeri ipuçları doğrudan vurgulama aşamasından başlar.', fx: { hintStart: 2 } },
  ],
  mantik: [
    { id: 'm1', tier: 1, cost: 1, name: 'Çapraz kontrol', desc: 'Final öncesi 1 ek “Teoriyi gözden geçir”.', fx: { finalCheck: 1 } },
    { id: 'm2', tier: 2, cost: 1, name: 'Kronoloji', desc: 'Davada 1 ek ücretsiz ipucu.', fx: { freeHints: 1 } },
    { id: 'm3', tier: 2, cost: 1, name: 'Tümdengelim', desc: 'Mantık deneyimi ek +%10.', fx: { xp: { 'Mantık': 0.1 } } },
    { id: 'm4', tier: 3, cost: 2, name: 'Stratejist', desc: 'Yanlış çıkarımlar performans puanından yarı yarıya düşer.', fx: { wrongHalf: 1 } },
  ],
  strateji: [
    { id: 's1', tier: 1, cost: 1, name: 'Dosya düzeni', desc: 'Belge inceleme deneyimi ek +%10.', fx: { xp: { 'Belge inceleme': 0.1 } } },
    { id: 's2', tier: 2, cost: 1, name: 'Öncelik sırası', desc: 'Davada 1 ek ücretsiz ipucu.', fx: { freeHints: 1 } },
    { id: 's3', tier: 2, cost: 1, name: 'Paralel iş', desc: 'Laboratuvar ve dijital incelemeler ek %5 kısalır.', fx: { mul: { lab: 0.95, digital: 0.95 } } },
    { id: 's4', tier: 3, cost: 2, name: 'Uzun vadeli plan', desc: 'Yanlış çıkarımlar performans puanından yarı yarıya düşer.', fx: { wrongHalf: 1 } },
  ],
  finansal: [
    { id: 'f1', tier: 1, cost: 1, name: 'Hesap takibi', desc: 'Mali incelemeler ek %10 kısalır.', fx: { mul: { finance: 0.9 } } },
    { id: 'f2', tier: 2, cost: 1, name: 'Sözleşme okuma', desc: 'Davada 1 ek ücretsiz ipucu.', fx: { freeHints: 1 } },
    { id: 'f3', tier: 2, cost: 1, name: 'Para izi', desc: 'Finansal analiz deneyimi ek +%10.', fx: { xp: { 'Finansal analiz': 0.1 } } },
    { id: 'f4', tier: 3, cost: 2, name: 'Adli muhasebe', desc: 'Mali incelemeler ek %15 kısalır.', fx: { mul: { finance: 0.85 } } },
  ],
};

// ---------------------------------------------------------------------------
// 3) RÜTBELER — seviye + sertifika + tamamlanan dava birlikte gerekir.
//    (Seviye: 100 XP = 1 seviye; v26 ile aynı formül, mağaza kilitleri bozulmaz.)
// ---------------------------------------------------------------------------
const RANKS = [
  { name: 'Yeni Mezun Araştırmacı', level: 1, certs: 0, cases: 0 },
  { name: 'Araştırmacı', level: 3, certs: 1, cases: 0 },
  { name: 'Kıdemli Araştırmacı', level: 6, certs: 3, cases: 2 },
  { name: 'Baş Araştırmacı', level: 10, certs: 5, cases: 5 },
  { name: 'Müfettiş', level: 15, certs: 6, cases: 10, specCert: true },
  { name: 'Baş Müfettiş', level: 20, certs: 7, cases: 18, specCert: true },
];
const SKILLS = ['Gözlem', 'Mantık', 'Adli bilimler', 'Sorgulama', 'Dijital araştırma', 'Finansal analiz', 'Belge inceleme', 'Saha araştırması'];

// ---------------------------------------------------------------------------
// 4) EĞİTİMLER VE SINAVLAR — her sınav 3 soru; en az 2 doğru = sertifika.
//    Sertifika: +1 yetenek puanı, rütbe koşulu, ilgili becerinin gelişimi.
// ---------------------------------------------------------------------------
const TRAININGS = [
  { id: 'olay-yeri', title: 'Olay Yeri İnceleme Temelleri', skill: 'Gözlem', teacher: 1, open: { level: 1 },
    cards: ['Olay yerine girmeden önce bütün alanı bir kez, dokunmadan gözden geçir.', 'Bir nesne yerinde durmuyorsa nedenini sor; ama her tuhaflık delil değildir.', 'Önce fotoğrafla, sonra topla. Toplanan her delilin yeri ve saati kayda geçer.'],
    exam: [
      ['Olay yerine ilk girdiğinde ne yaparsın?', ['Hemen delil toplarım', 'Alanı dokunmadan gözden geçiririm', 'Şüphelileri çağırırım'], 1],
      ['Bir delili toplamadan önce ne yapılmalı?', ['Fotoğraflanmalı ve yeri kaydedilmeli', 'Temizlenmeli', 'Laboratuvara telefonla bildirilmeli'], 0],
      ['Odada yerinde durmayan bir vazo gördün. Doğru yaklaşım hangisi?', ['Kesin delildir, toplanır', 'Neden orada olduğu sorulur; bağlamla değerlendirilir', 'Görmezden gelinir'], 1],
    ] },
  { id: 'sorgu', title: 'Görüşme ve Sorgu Teknikleri', skill: 'Sorgulama', teacher: 3, open: { level: 1 },
    cards: ['Açık uçlu sorularla başla; kişinin kendi anlatımını dinle.', 'Bir ifadeyi ancak onunla doğrudan çelişen bir delil çürütür.', 'Gerginlik suçluluk değildir. Duyguyu değil, tutarsızlığı kaydet.'],
    exam: [
      ['Görüşmeye nasıl başlamak daha doğru?', ['Suçlayarak', 'Açık uçlu sorularla', 'Delilleri hemen göstererek'], 1],
      ['Bir şüpheli çok gergin. Bu ne anlama gelir?', ['Kesinlikle suçludur', 'Tek başına bir şey kanıtlamaz', 'Yalan söylüyordur'], 1],
      ['“22:00’de ayrıldım” ifadesini hangisi çürütür?', ['22:48 tarihli otopark çıkış kaydı', 'Kişinin gergin olması', 'Başka bir tanığın onu sevmemesi'], 0],
    ] },
  { id: 'dijital-iz', title: 'Dijital İz ve Zaman Damgası', skill: 'Dijital araştırma', teacher: 2, open: { level: 1 },
    cards: ['Her cihaz kendi saatini tutar; saatler arasındaki farkı not et.', 'Bir kaydın yokluğu da bilgidir: kör noktalar ve kayıt boşlukları.', 'Yalnızca yasal olarak erişilen cihaz kayıtlarıyla çalışırız.'],
    exam: [
      ['Kamera 22:05–22:35 arası kayıt yapmamış. Bu ne demek?', ['Önemsizdir', 'Bir boşluk vardır; nedenini araştırmak gerekir', 'Kamera hiç çalışmıyordur'], 1],
      ['İki cihazın saati 3 dakika farklı. Ne yaparsın?', ['Farkı not eder, sıralamayı buna göre düzeltirim', 'Birini çöpe atarım', 'Farkı önemsemem'], 0],
      ['Hangisi bizim çalışma yöntemimize uygundur?', ['İzinsiz sisteme girmek', 'Elimizdeki cihazın kendi kayıtlarını incelemek', 'Şüphelinin hesabına şifre tahmin etmek'], 1],
    ] },
  { id: 'delil-zinciri', title: 'Delil Zinciri ve Kayıt', skill: 'Adli bilimler', teacher: 1, open: { unlock: 'delil-zinciri' },
    cards: ['Delil kimden kime, ne zaman geçti? Her el değiştirme kayda geçer.', 'Mühürlü poşet açılırsa yeniden mühürlenir ve tutanak tutulur.', 'Zinciri kopan delil mahkemede değerini kaybedebilir.'],
    exam: [
      ['Delil zinciri neyi gösterir?', ['Delilin fiyatını', 'Delilin kimden kime ne zaman geçtiğini', 'Delilin rengini'], 1],
      ['Mühürlü poşet açıldı. Ne yapılmalı?', ['Hiçbir şey', 'Yeniden mühürlenir, tutanak tutulur', 'Delil atılır'], 1],
      ['Zinciri kopan bir delil için hangisi doğru?', ['Değeri tartışmalı hâle gelir', 'Daha güvenilir olur', 'Hiç fark etmez'], 0],
    ] },
  { id: 'mali-kayit', title: 'Mali Kayıt Okuma', skill: 'Finansal analiz', teacher: 0, open: { level: 2 },
    cards: ['Dekontta önce gönderen, alıcı ve açıklama satırına bak.', 'Sözleşmede “iade” ve “cezai şart” maddeleri motivasyon taşır.', 'Tek bir ödeme değil, tekrar eden ödemeler örüntü oluşturur.'],
    exam: [
      ['Bir dekontta ilk hangi satırlara bakarsın?', ['Banka logosu', 'Gönderen, alıcı, açıklama', 'Kâğıt rengi'], 1],
      ['Bir sözleşmede motivasyon açısından en önemli madde hangisi olabilir?', ['İade ve cezai şart maddeleri', 'Yazı tipi', 'Sayfa numarası'], 0],
      ['Altı ayda üç benzer “avans” ödemesi ne gösterir?', ['Tesadüf', 'Bir örüntü; araştırılmalı', 'Bankanın hatası'], 1],
    ] },
  { id: 'mantik', title: 'Mantıksal Çıkarım ve Teori Kurma', skill: 'Mantık', teacher: 0, open: { level: 3 },
    cards: ['Her bağlantı bir delille desteklenmeli; “olabilir” bir kanıt değildir.', 'Teoriyi çürütmeye çalış: çürütülemiyorsa güçlüdür.', 'Bir fırsat, bir araç ve bir motivasyon birlikte bir şüpheli yapar; tek başına hiçbiri yetmez.'],
    exam: [
      ['Panoda bir bağlantı kurmak için ne gerekir?', ['Önsezi', 'Onu destekleyen bir delil', 'Ekibin onayı'], 1],
      ['Güçlü bir teori nasıl sınanır?', ['Onu çürütmeye çalışarak', 'Sadece destekleyen delillere bakarak', 'Hiç sınanmaz'], 0],
      ['Bir kişinin motivasyonu var ama fırsatı yok. Hangisi doğru?', ['Kesin faildir', 'Tek başına fail sayılamaz', 'Masumdur'], 1],
    ] },
  { id: 'uzmanlik', title: 'Uzmanlık Sertifikası', skill: null, teacher: 0, open: { level: 4, spec: true }, spec: true,
    cards: ['Uzmanlık alanındaki bulguları ekibe açık ve sınırlarıyla birlikte aktar.', 'Bir uzmanın en güçlü cümlesi “bu kanıt bunu gösterir, şunu göstermez”dir.', 'Uzmanlık, ekibin diğer alanlarını küçümsemek değil, onlara doğru veri sağlamaktır.'],
    exam: [
      ['Bir uzman bulgusunu nasıl sunmalı?', ['Kesin ve sınırsız konuşarak', 'Sınırlarını da belirterek', 'Yalnızca Demir’e söyleyerek'], 1],
      ['Parmak izi eşleşmesi neyi göstermez?', ['Kişinin nesneye dokunduğunu', 'Ne zaman dokunduğunu', 'İzin kime ait olduğunu'], 1],
      ['Uzmanlığın ekipteki rolü nedir?', ['Diğer alanlara doğru veri sağlamak', 'Diğer alanların yerine geçmek', 'Kararı tek başına vermek'], 0],
    ] },
];

// ---------------------------------------------------------------------------
// 5) EKİP — kişilik, geçmiş, ilişkiler, ses kimliği, açılan geçmiş bölümleri,
//    kişisel görevler. Bütün karakterler ve diyaloglar özgündür.
// ---------------------------------------------------------------------------
const TEAM = [
  { key: 'demir', name: 'Demir Karaca', age: 46, role: 'Soruşturma yöneticisi', room: 'director',
    areas: ['Soruşturma yönetimi', 'Liderlik', 'Suç rekonstrüksiyonu'],
    trait: 'Otoriter, korumacı, disiplinli',
    background: 'Yirmi iki yıllık polis. Cinayet büroda başladı, Özel Soruşturmalar Dairesi kurulunca ilk çağrılanlardan oldu. Akıl hocası emekli Komiser Nail Tekin’dir; ondan “önce sahne, sonra insan” kuralını öğrendi.',
    habits: 'Sabah herkesten önce gelir, dava panosunu tek başına baştan okur. Kalemi hep kulağının arkasındadır. Çayı demli ve şekersiz içer.',
    fear: 'Ekibinden birini kendi kararı yüzünden kaybetmek.',
    strengths: 'Kriz anında sakin; olay anını adım adım yeniden kurabilir; ekibini dışarıya karşı korur.',
    weaknesses: 'Yetki devretmekte zorlanır; kurallara takılıp sezgiyi küçümseyebilir; geçmişteki bir dosyayı kendine dert eder.',
    rel: { defne: 'Yıllardır birlikte çalışıyorlar; birbirlerinin sessizliğini okurlar.', atlas: 'Atlas’ın dağınıklığına söylenir ama yeteneğine güvenir.', idil: 'İdil’in sakinliği onu dengeler; sorgu kararlarında ona danışır.', rauf: 'Rauf’a saygı duyar ama ondan bir şeyler sakladığını hisseder.' },
    voice: 'Tok, derin, otoriter bariton. Yavaş ve net; cümle sonlarını bastırır. 45–50 yaş. Az konuşur, gereksiz sözcük kullanmaz.',
    lines: { greet: 'Hoş geldin. Dosyalar masada, sorular kafanda olsun.', expert: 'Ben olayı baştan kurarım: kim nerede, ne zaman, neden. Senin işin bana boşlukları göstermek.', idle: ['Panoda bir boşluk varsa, oraya biri bir şey saklamıştır.', 'Kuralları ben koymadım ama hepsini ben savunurum.'] },
    chapters: [
      { at: 10, title: 'Kulağın arkasındaki kalem', lines: [[0, 'Bu kalemi ilk günümde Nail Komiser vermişti. “Rapor yazmayan polis, olmamış iş yapmıştır” derdi.'], [0, 'Hâlâ her raporu önce elle yazarım. Eski usul ama yanılmadığı oldu mu bilmiyorum.']] },
      { at: 30, title: 'İlk dava', lines: [[0, 'İlk cinayet dosyamda yanlış adamı suçladık. Üç gün sonra gerçek fail kendi ayağıyla geldi.'], [0, 'O üç gün o adamın ailesi için üç yıl gibi geçti. O günden beri bir teoriyi kanıtlanmadan dışarı çıkarmam.']] },
      { at: 55, title: 'Korumacı', lines: [[0, 'Defne bir keresinde laboratuvarda zehirlendi; bir numune kabı çatlamıştı. Bir hafta yoğun bakımda kaldı.'], [1, 'Ve Demir bir hafta hastane koridorunda uyudu. Bunu kimseye söylemez.'], [0, '…Defne.']] },
      { at: 80, title: 'Kapanan dosya', lines: [[0, 'Rauf’un baktığı o eski mühürlü dosya… 2004’te ben henüz komiser yardımcısıydım. Dosyayı kapatan ekipte akıl hocam vardı.'], [0, 'Onun yanlış bir şey yaptığına inanmak istemiyorum. Ama sen de ben de biliyoruz: istemek kanıt değildir.']] },
    ],
    task: { id: 'demir-rapor', title: 'Eski usul rapor', need: 20,
      intro: [[0, 'Bir soru: delil zinciri kopmuş ama sonucu doğru gösteren bir rapor. İmzalar mısın?']],
      choices: [['Hayır. Doğru sonuç, yanlış yolla savunulamaz.', 15, [[0, 'Güzel. Nail Komiser de böyle derdi. Bu masada o cevabı vereni kaybetmek istemem.']]], ['Duruma göre; sonuç doğruysa imzalarım.', 5, [[0, 'Anlıyorum. Ama mahkeme “duruma göre” demez. Bunu bir gün kendin göreceksin.']]]] } },
  { key: 'defne', name: 'Defne Saran', age: 34, role: 'Adli bilimler uzmanı', room: 'lab',
    areas: ['Adli bilimler', 'Toksikoloji', 'DNA', 'Parmak izi', 'Kriminal analiz'],
    trait: 'Bilimsel, titiz, mükemmeliyetçi',
    background: 'Biyokimya doktorası, adli tıpta toksikoloji uzmanlığı. Akademide kalmasını isteyen hocalarını üzüp sahaya çıktı. Laboratuvarı bir orkestra gibi yönetir.',
    habits: 'Her numuneye kendi kodunu verir, masasındaki kalemler renklerine göre dizilidir. Stres anında periyodik tabloyu içinden sayar.',
    fear: 'Kendi hatası yüzünden masum birinin suçlanması.',
    strengths: 'Ölçülebilen her şeyi ölçer; bulgunun sınırını açıkça söyler; uzun analizlerde sabırlıdır.',
    weaknesses: 'Belirsizliğe tahammülü azdır; sezgiye dayalı tahminleri “bilim dışı” bulup tartışmaya girer; yardım istemez.',
    rel: { demir: 'Demir’e güvenir; aynı zamanda onu en çok eleştiren kişidir.', atlas: 'Atlas’ı küçük kardeşi gibi görür; laboratuvara yiyecekle girmesine kızar.', idil: 'İdil’le “sezgi mi veri mi” tartışması hiç bitmez; ikisi de bundan keyif alır.', rauf: 'Rauf’un eski dosyalarındaki el yazısı tutanaklara bayılır.' },
    voice: 'Net, kendinden emin, orta tonlu kadın sesi. Hızlı ama anlaşılır; terimleri doğal kullanır. 30–35 yaş. Gülerken kısa ve içten.',
    lines: { greet: 'Eldivenler orada. Hiçbir şeye çıplak elle dokunma, lütfen.', expert: 'İzler yalan söylemez; ama yanlış okunabilir. Ben ne gösterdiklerini ve ne göstermediklerini söylerim.', idle: ['Numune sayısı az, sorular çok. Her zamanki gibi.', 'Atlas, laboratuvarda simit yok. Kırk dokuzuncu kez.'] },
    chapters: [
      { at: 10, title: 'Renkli kalemler', lines: [[1, 'Kalemleri renge göre dizdiğim için benimle dalga geçiyorlar. Ama hiçbir raporu yanlış renkle imzalamadım.'], [1, 'Kırmızı kesin bulgu, mavi olası, yeşil sonraki analiz. Sen de bir sistem kur. Kafan hafifler.']] },
      { at: 30, title: 'Akademiden kaçış', lines: [[1, 'Hocalarım doktoradan sonra kürsüye geçmemi istiyordu. Bir gün adli tıpta bir annenin elinde kızının dosyasını gördüm.'], [1, 'Makale yazmak yerine o dosyanın cevabını bulmak istedim. Hiç pişman olmadım. Yorgun oldum ama pişman değil.']] },
      { at: 55, title: 'Çatlak kap', lines: [[1, 'Bir numune kabı çatlamıştı. Fark ettiğimde iş işten geçmişti. Bir hafta hastanede kaldım.'], [1, 'O günden beri her kabı iki kez kontrol ediyorum. İnsanlar buna titizlik diyor; ben hayatta kalma diyorum.']] },
      { at: 80, title: 'Yanlış eşleşme', lines: [[1, 'Kariyerimin başında bir parmak izini yanlış okudum. Başka bir uzman fark etti, kimse suçlanmadan.'], [1, 'Kimse bilmiyor ama o raporu hâlâ çekmecemde saklıyorum. Ne zaman kendimden fazla emin olsam açıp okurum.']] },
    ],
    task: { id: 'defne-kalibrasyon', title: 'Kalibrasyon gecesi', need: 20,
      intro: [[1, 'Tarayıcının kalibrasyonu kaymış. Yarınki analizlerden önce düzeltmem lazım. Bu gece kalıp ölçümleri okuyabilir misin?']],
      choices: [['Kalırım. Okumaları sen söyle, ben kaydedeyim.', 15, [[1, 'Teşekkür ederim. Sessiz bir gece, düzgün bir ölçüm. Benim için en güzel ikili budur.']]], ['Bu gece olmaz ama yarın sabah erken gelirim.', 8, [[1, 'Olur. Sabah yedide burada ol; bir dakika gecikirsen ölçümü kendim yaparım, haberin olsun.']]]] } },
  { key: 'atlas', name: 'Atlas Ergin', age: 28, role: 'Dijital araştırma uzmanı', room: 'digital',
    areas: ['Dijital araştırma', 'Veri analizi', 'Kamera kayıtları', 'Şifreler ve cihaz kayıtları'],
    trait: 'Genç, esprili, yaratıcı, dağınık',
    background: 'Bilgisayar mühendisliğini bırakıp bir güvenlik firmasında çalıştı. Bir siber dolandırıcılık davasında polise gönüllü yardım edince Demir onu daireye çağırdı.',
    habits: 'Masası kablo, kupa ve yapışkan notla doludur. Çalışırken eski oyun müzikleri dinler. Her şeye takma ad koyar.',
    fear: 'Yanlış bir veri yüzünden bir insanın hayatının mahvolması; ve bunu “sistem öyle dedi” diye savunmak.',
    strengths: 'Hızlı öğrenir; görünmeyen örüntüleri bulur; ekip gerildiğinde ortamı yumuşatır.',
    weaknesses: 'Dağınık; kurallardan sıkılıp kestirme yollar arar; ciddi anlarda bile şaka yapabilir.',
    rel: { demir: 'Demir’in onayını ister ama bunu belli etmemeye çalışır.', defne: 'Defne’ye takılır, en zor anında da yanında olur.', idil: 'İdil’e sırlarını anlatır; İdil onun dağınıklığının altındaki kaygıyı görür.', rauf: 'Rauf’a “Arşivbaba” der; Rauf buna gizlice güler.' },
    voice: 'Genç, enerjik, parlak erkek sesi. Hızlı, esprili, cümle sonlarında yükselen tonlama. 25–30 yaş. Ciddi anlarda hızını düşürür, sesi alçalır.',
    lines: { greet: 'Selam! Kahve sende mi bende mi? Şaka şaka, iş sende.', expert: 'Kayıtlar, zaman damgaları, kameralar. Bir veri tek başına yalan söyleyebilir; ama yüz veri birden söyleyemez.', idle: ['Sunucu odası benim sahilim. Güneşi yok ama fanları var.', 'Defne’ye söyleme, masamda bir simit daha var.'] },
    chapters: [
      { at: 10, title: 'Takma adlar', lines: [[2, 'Bütün kameralara isim veririm. Teras kamerası “Martı”, otopark kapısı “Bekçi”.'], [2, 'Saçma mı? Belki. Ama yüzlerce kaydın içinde hangisinin kim olduğunu bir saniyede hatırlıyorum.']] },
      { at: 30, title: 'Bırakılan okul', lines: [[2, 'Üniversiteyi son sınıfta bıraktım. Annem hâlâ “o diplomayı ne zaman alacaksın” diye sorar.'], [2, 'Bir gün belki. Şimdilik dava çözüyorum; bu da bir çeşit tez, değil mi?']] },
      { at: 55, title: 'Gönüllü', lines: [[2, 'Bir dolandırıcı yüzlerce yaşlı insanın birikimini çaldı. Kendi kendime izini sürdüm, polise götürdüm.'], [0, 'Ve ben ona “izinsiz tek satır kod yazarsan seni geri gönderirim” dedim.'], [2, 'Hâlâ yazmadım. Gerçi çok istedim.']] },
      { at: 80, title: 'Silinen veri', lines: [[2, 'Firmada çalışırken bir müdür benden bir kaydı silmemi istedi. Sildim. Ne olduğunu bilmeden.'], [2, 'Sonra o kaydın bir işçinin kazasıyla ilgili olduğunu öğrendim. Bu yüzden buradayım. Artık hiçbir şeyi bilmeden silmiyorum.']] },
    ],
    task: { id: 'atlas-yedek', title: 'Gece yedeği', need: 20,
      intro: [[2, 'Bu gece arşiv sunucusunun yedeğini alıyorum. Sıkıcı iş. Biri bana eşlik etse, belki müzik listemi de beğenir…']],
      choices: [['Kalırım. Ama müziği ben seçerim.', 15, [[2, 'Anlaştık! Bak, ilk kez biri yedeğe gönüllü kaldı. Bunu kayda geçiyorum: “Martı, Bekçi ve yeni ortak.”']]], ['Yedeği sabaha bırakmak daha güvenli olmaz mı?', 6, [[2, 'Haklı olabilirsin… Defne de aynısını söylerdi. Tamam, sabaha. Ama bu konuşmayı ondan saklayalım.']]]] } },
  { key: 'idil', name: 'İdil Vural', age: 37, role: 'Suç psikolojisi ve sorgu uzmanı', room: 'interview',
    areas: ['Suç psikolojisi', 'Sorgulama', 'İfade karşılaştırma', 'Suç motivasyonu'],
    trait: 'Sakin, empatik, gözlemci',
    background: 'Klinik psikolog. Yıllarca cezaevinde terapist olarak çalıştı, sonra adli psikolojiye geçti. Konuşmaktan çok dinlemeyi bilir.',
    habits: 'Sorgu öncesi beş dakika gözlerini kapatıp oturur. Not defterine sözcük değil, insanların duraksadığı anları yazar.',
    fear: 'Birinin acısını anlamaya çalışırken suçunu hafife almak.',
    strengths: 'İfadeler arasındaki küçük kaymaları yakalar; insanları konuşturur; ekipteki gerilimi fark eder.',
    weaknesses: 'Kendi duygularını saklar; tükenene kadar çalışır; sezgisini kanıtlamakta bazen geç kalır.',
    rel: { demir: 'Demir’e “dur” diyebilen birkaç kişiden biridir.', defne: 'Defne’yle tartışmaları ekibin en sevdiği gösteridir.', atlas: 'Atlas’ın esprilerinin altındaki kaygıyı görür, ona alan tanır.', rauf: 'Rauf’un sessizliğinin bir yas olduğunu düşünür.' },
    voice: 'Sakin, olgun, sıcak ve alçak tonlu kadın sesi. Yavaş, anlamlı duraksamalar. 35–40 yaş. Asla bağırmaz.',
    lines: { greet: 'Otur lütfen. Acele etme; ilk izlenimler çoğu zaman sabırsızlıktan doğar.', expert: 'İnsanlar ne söylediklerini seçer, nasıl söylediklerini seçemez. Ben o farkı dinlerim.', idle: ['Sessizlik de bir cevaptır. Bazen en dürüstüdür.', 'Bugün kimseyi suçlamadık. Güzel bir gün.'] },
    chapters: [
      { at: 10, title: 'Duraksamalar', lines: [[3, 'Defterime sözcükleri değil duraksamaları yazarım. Bir insan nerede durduysa, orada bir kapı vardır.'], [3, 'Sen de dene. İlk başta saçma gelir. Sonra bırakamazsın.']] },
      { at: 30, title: 'Cezaevi yılları', lines: [[3, 'Yedi yıl cezaevinde terapist olarak çalıştım. Orada şunu öğrendim: kimse kendini kötü adam olarak görmez.'], [3, 'Bu, kimsenin suçsuz olduğu anlamına gelmez. Sadece hikâyeyi anlamadan gerçeğe ulaşamazsın demek.']] },
      { at: 55, title: 'Tükenme', lines: [[3, 'Geçen yıl iki ay izin aldım. Herkese tatil dedim.'], [2, 'Tatil değildi, değil mi?'], [3, 'Değildi, Atlas. Bazen dinleyen kişinin de dinlenmesi gerekir. Bunu sana da söylüyorum, genç araştırmacı.']] },
      { at: 80, title: 'Kardeş', lines: [[3, 'Ağabeyim yıllar önce kayboldu. Dosyası “kendi isteğiyle ayrıldı” diye kapandı.'], [3, 'Belki öyledir. Ama sorgu odasında her kayıp yakını gördüğümde o dosya aklıma gelir. Bu yüzden kimseyi aceleyle kapatmam.']] },
    ],
    task: { id: 'idil-tanik', title: 'Korkan tanık', need: 20,
      intro: [[3, 'Eski bir dosyanın tanığı benimle konuşmak istiyor ama karakola gelmekten korkuyor. Nasıl yaklaşalım?']],
      choices: [['Onun seçtiği sakin bir yerde, kısa bir görüşme yapalım.', 15, [[3, 'Evet. Güveni biz istemeyiz; o verir. Doğru yerden başladın.']]], ['Resmî çağrı gönderelim; gelmek zorunda.', 5, [[3, 'Gelir belki. Ama konuşmaz. Zorunluluk ifade getirir, gerçeği getirmez.']]]] } },
  { key: 'rauf', name: 'Rauf Taner', age: 59, role: 'Arşiv ve eski dosyalar uzmanı', room: 'archive',
    areas: ['Arşiv', 'Eski suçlar', 'Faili meçhul dosyalar', 'Tarihsel bağlantılar'],
    trait: 'Gizemli, tecrübeli, eski usul',
    background: 'Otuz beş yıllık meslek hayatının ilk yarısı sahada geçti. 2004’te bir dosyanın kapatılmasına itiraz edince arşive gönderildi. Gitmeyi değil kalmayı seçti.',
    habits: 'Her sabah arşivin tozunu kendi alır. Dosyalara değil kutulara isim verir. Cebinde hep bir mercek taşır, kimseye ödünç vermez.',
    fear: 'Ölmeden önce bazı cevapların arşivde kaybolması.',
    strengths: 'Hafızası olağanüstü; eski bağlantıları kurar; sabırlıdır.',
    weaknesses: 'Bildiklerini paylaşmakta gecikir; kurumlara güvenmez; geçmişe takılıp bugünü kaçırabilir.',
    rel: { demir: 'Demir’i genç bir polisken tanır; ona tam güvenip güvenemeyeceğini hâlâ tartar.', defne: 'Defne’nin titizliğini kendi gençliğine benzetir.', atlas: '“Arşivbaba” lakabına kızıyormuş gibi yapar.', idil: 'İdil’in onu çözdüğünü bilir; bu yüzden ondan biraz kaçar.' },
    voice: 'Ağır, tecrübeli, hafif pürüzlü erkek sesi. Yavaş tempolu, uzun duraksamalar; eski İstanbul Türkçesi. 55–60 yaş.',
    lines: { greet: 'Gel bakalım. Toza alışırsan burası şehrin en dürüst odasıdır.', expert: 'Eski dosyalar ölmez, uyur. Doğru soruyu sorarsan uyanırlar.', idle: ['Bir mührü unutmak için yirmi yıl yetmez.', 'Kutular konuşmaz; ama sıralanışları çok şey söyler.'] },
    chapters: [
      { at: 10, title: 'Mercek', lines: [[4, 'Bu merceği ilk amirim verdi. “Bir gün göremeyeceğin bir şey çıkacak karşına, o zaman bu yetmeyecek” dedi.'], [4, 'Haklıydı. Ama hâlâ cebimde.']] },
      { at: 30, title: 'Kutuların adları', lines: [[4, 'Dosyalara değil kutulara isim veririm. “Kış 1998”, “Sessiz Yalılar”, “Unutulanlar”.'], [4, 'Numaralar unutulur. Hikâyeler unutulmaz. Arşiv bir hikâyeler sözlüğüdür, genç araştırmacı.']] },
      { at: 55, title: 'Arşive gönderilmek', lines: [[4, '2004’te bir dosyanın kapatılmasına imza atmadım. Ertesi hafta buraya “görevlendirildim”.'], [4, 'Gidebilirdim. Kalmayı seçtim. Çünkü o dosya da buradaydı.']] },
      { at: 80, title: 'Dosya 117', lines: [[4, '117 numaralı kutunun içi yarı boş. Bir kısmını ben, yıllar önce başka bir yere sakladım.'], [4, 'Kime güveneceğimi bilmiyordum. Hâlâ tam bilmiyorum. Ama sana bunu söylüyorsam… bir yere varıyoruz demektir.']] },
    ],
    task: { id: 'rauf-kutu', title: 'Islak kutular', need: 20,
      intro: [[4, 'Bodrumdaki boru sızdırmış. On iki kutu ıslandı. Kurutmak için sayfaları tek tek ayırmak gerekiyor; sabır ister.']],
      choices: [['Birlikte yapalım. Sayfaları sen sıralarsın, ben sererim.', 15, [[4, 'Sabırlı bir genç. Nadir bulunur. Bu kutulardan birinde ilk çalıştığım dava var; sana bir gün anlatırım.']]], ['Teknik ekip yapamaz mı?', 5, [[4, 'Yapar. Ama sayfaların hangi sırada durduğunu bilmezler. Sıra da delildir, unutma.']]]] } },
];

// Ekip içi sohbetler (merkezde “Ekip sohbeti”). Koşul: GA.cond ile değerlendirilir.
const BANTER = [
  { id: 'b-simit', need: { met: 3 }, title: 'Laboratuvarda simit', lines: [[1, 'Atlas. Laboratuvarda. Simit. Yok.'], [2, 'Teknik olarak bu bir simit değil, “susamlı halka biçimli numune”.'], [1, 'O zaman numune kodunu yaz ve buzdolabına koy.'], [2, 'Buzdolabına mı? Simit soğuk yenmez ki!'], [0, 'İkiniz de. Brifinge. Simitle birlikte.']] },
  { id: 'b-sezgi', need: { met: 5 }, title: 'Sezgi mi veri mi', lines: [[3, 'Şüphelinin ellerini gördün mü? Bardağı bırakırken titredi.'], [1, 'Titremek bir veri değil İdil. Soğuk olabilir, kahve olabilir, kan şekeri olabilir.'], [3, 'Haklısın. Ama bana nereye bakacağını söyledi. Sen de oraya baktığında bir şey bulacaksın.'], [1, '…Bulursam bunu kabul etmeyeceğim.'], [3, 'Biliyorum. Bu yüzden seninle çalışmayı seviyorum.']] },
  { id: 'b-kural', need: { met: 5 }, title: 'Kestirme yol', lines: [[2, 'Şirketin sunucusuna bir dakikalığına baksam, her şey…'], [0, 'Hayır.'], [2, 'Daha cümlemi bitirmedim!'], [0, 'Bitirmene gerek yok. İzin, belge, kayıt. Sıra bu.'], [2, 'Tamam, tamam. Talep formunu yazıyorum. El yazısıyla mı olsun, onu da söyle bari.'], [0, 'Olabilir. Güzel olur.']] },
  { id: 'b-arsiv', need: { met: 5 }, title: 'Arşivbaba', lines: [[2, 'Arşivbaba! Bugün hangi kutu konuştu?'], [4, 'Bugün senin doğduğun yılın kutusu konuştu, Atlas. Çok gürültülü bir yılmış.'], [2, 'Bu bir hakaret miydi?'], [4, 'Bir arşiv bilgisiydi.']] },
  { id: 'b-yali', need: { flag: 'yaliCozuldu' }, title: 'Yalıdan sonra', lines: [[1, 'Murat’ın ceketi geldi. Kumaşın koptuğu yer astarın hemen üstünde. Yüzde yüz.'], [3, 'Gözaltında bir kez bile Vedat’ın adını söylemedi. Hep “tablo” dedi.'], [0, 'İnsan bazen kendi yaptığına bakamaz. Ama bakmak zorunda kalacak.'], [4, 'Tablo müzeye gidecek mi?'], [0, 'Gidecek. Önce mührünü inceleyeceğiz. Senin bir şey söyleyeceğin var mı, Rauf?'], [4, '…Henüz değil.']] },
  { id: 'b-demir-idil', need: { flag: 'yaliCozuldu' }, title: 'Biraz dinlen', lines: [[3, 'Demir, üç gecedir buradasın.'], [0, 'Dosya kapanmadan gitmem.'], [3, 'Dosya kapandı. Sen hâlâ açıksın.'], [0, '…Kahve?'], [3, 'Çay. Ve sonra eve.']] },
  { id: 'b-yeni', need: { cases: 0, met: 5 }, title: 'Yeni gelen', lines: [[2, 'Yeni araştırmacı hakkında bahis açtım: ilk hafta Defne’den kaç azar yer?'], [1, 'Sıfır. Çünkü eldivenlerini giyiyor. Senin aksine.'], [3, 'Bahis kumar sayılır mı Demir?'], [0, 'Sayılır. Kapat onu Atlas.'], [2, 'Kapattım. Ama tahminim üçtü, kayda geçsin.']] },
  // Taslak sohbetler (senaryo onayı bekliyor; seslendirilmedi)
  { id: 'b-kahve', need: { met: 3 }, title: 'Kahve makinesi', lines: [[2, 'Defne, kahve makinesine yine şifre koymuşsun.'], [1, 'Şifre değil, kullanım kaydı. Kim kaç fincan içiyor, ölçüyorum.'], [2, 'Bunu neden ölçüyorsun?'], [1, 'Çünkü dün sekiz fincan içen biri raporuna “şüpheli muhtemelen kedi” yazdı.'], [2, 'O bir mizah denemesiydi!'], [1, 'Raporun ekinde kedi fotoğrafı da vardı Atlas.']] },
  { id: 'b-saat', need: { met: 4 }, title: 'Brifing saati', lines: [[0, 'Brifing dokuzda. Saat dokuzu dört geçiyor.'], [2, 'Vapur rötar yaptı, Başkomiser. Martıların yüzünden.'], [0, 'Martılar seni vapura geç mi bindirdi?'], [2, '…Simit aldım. Martılar da istedi.'], [3, 'En azından dürüst. Bunu bir puan sayalım.'], [0, 'Sayalım. Yarın sekiz buçukta buradasın Atlas.']] },
  { id: 'b-yontem', need: { met: 5 }, title: 'Eski yöntem, yeni yöntem', lines: [[2, 'Rauf Bey, o kartları hâlâ elle mi dosyalıyorsunuz? Tarayıcıya koysak bir saatte biter.'], [4, 'Biter. Ama kenara düşülen notlar taranmaz, evlat.'], [2, 'Notlar da taranır, yazılım okur.'], [4, 'Yazılım kimin kızgınken yazdığını okur mu? Kalem bastırmış, kâğıt yırtılmış.'], [2, '…Tamam, bu iyiydi. Ama yine de tarayalım.'], [4, 'Tarayalım. Kartlar da yerinde kalsın.']] },
  { id: 'b-ara', need: { met: 5 }, title: 'Arada kalan', lines: [[1, 'Demir, laboratuvar sırasını yine Atlas’ın telefon dökümüne verdin.'], [0, 'Dava onu gerektiriyor.'], [1, 'Benim kan örneğim de bekliyor. Ve kan beklemez.'], [3, 'İkiniz de haklısınız. Döküm otomatik çalışıyor; gece başlasın, cihaz sabah boş olur.'], [0, 'Olur.'], [1, '…Olur. Ama sabah yedide oradayım.']] },
  { id: 'b-raufdava', need: { met: 5 }, title: 'Eski bir dava', lines: [[4, '1991’de Balat’ta bir saatçi vardı. Dükkânındaki bütün saatler aynı dakikada durmuştu.'], [2, 'Bir saniye. Hepsi mi?'], [4, 'Hepsi. Biri durdurmuştu ki biz o dakikaya bakalım. Asıl şey başka yerdeydi.'], [3, 'Dikkati dağıtmak için mi?'], [4, 'Dikkati toplamak için. En kolay bakılan yer, en çok saklayan yerdir.'], [0, 'Yeni gelen bunu ilk günden bilsin.']] },
  { id: 'b-muhur', need: { clue: 'muhur-117' }, title: 'İki halka bir anahtar', lines: [[4, 'Bu mührü 2004’te bir gazetecinin dosyasında görmüştüm.'], [0, 'Dosya 117. Kaza diye kapandı.'], [3, 'Siz ikiniz bu konuyu hep yarım bırakıyorsunuz. Neden?'], [4, 'Çünkü yarısı kayıp, İdil. Kalan yarısını bulana kadar konuşmak, bulmayı zorlaştırır.']] },
];

// ---------------------------------------------------------------------------
// 6) SESLENDİRME KİMLİKLERİ — profesyonel Türkçe seslendirme için oyuncu
//    seçim (casting) notları. Dosya yolu: ses/tr/<konusan>/<satır-id>.mp3
// ---------------------------------------------------------------------------
const VOICES = {
  demir: { name: 'Demir Karaca', who: 0 }, defne: { name: 'Defne Saran', who: 1 }, atlas: { name: 'Atlas Ergin', who: 2 }, idil: { name: 'İdil Vural', who: 3 }, rauf: { name: 'Rauf Taner', who: 4 },
  selin: { name: 'Selin Arslan', desc: 'Kontrollü, mesafeli, yorgun kadın sesi; 30’lu yaşlar. Öfkesini bastırarak konuşur.' },
  kerem: { name: 'Kerem Arslan', desc: 'Genç, huzursuz, hızlı konuşan erkek sesi; 25–30 yaş. Savunmaya geçince cümleleri yarım kalır.' },
  murat: { name: 'Murat Soyer', desc: 'İkna edici, pürüzsüz, kendinden emin bariton; 45–50 yaş. Baskı altında ton yükselmez, tempo hızlanır.' },
  leyla: { name: 'Leyla Demir', desc: 'Zarif, ölçülü, profesyonel kadın sesi; 40’lı yaşlar. Kısa ve kesin cümleler.' },
  hakan: { name: 'Hakan Yücel', desc: 'Disiplinli ama tedirgin erkek sesi; 40’lı yaşlar. Resmî hitap, sık yutkunma.' },
  // Bölüm 01 · Beyoğlu
  mkeskin: { name: 'Murat Keskin', desc: 'Yorgun, aceleci, mahalle esnafı erkek sesi; 40’lı yaşlar. Savunmaya geçince cümleleri kısalır, sonunda çöker.' },
  nermin: { name: 'Nermin Aksoy', desc: 'Sıcak, endişeli kadın sesi; 45–50 yaş. Ağlamaklı, suçluluk duyan; cümle ortasında duraksar.' },
  emre: { name: 'Emre Duman', desc: 'Rahat görünmeye çalışan, hafif alaycı erkek sesi; 30’lu yaşlar. Köşeye sıkışınca hızlanır.' },
  hasan: { name: 'Hasan Yıldız', desc: 'Kalın, yaşlı, babacan İstanbul esnafı sesi; 60’lı yaşlar. Ağır tempo, eski mahalle ağzı.' },
  ece: { name: 'Ece Acar', desc: 'Genç, net, dikkatli kadın sesi; 20’li yaşlar. Yorgun ama gözlemci; kısa cümleler.' },
  oyuncu: { name: 'Sen', desc: 'Oyuncu karakteri. Seslendirilmez; yalnızca altyazı.' },
  anlatici: { name: 'Anlatıcı', desc: 'Nötr, sinematik anlatım sesi. Yalnızca bölüm açılışları ve sezon geçişleri.' },
};
TEAM.forEach((t, i) => { VOICES[t.key].desc = t.voice; VOICES[t.key].who = i; });

// ---------------------------------------------------------------------------
// 7) DAVA TÜRLERİ ve SEZON 1 · İSTANBUL (20 bölüm) — “Kara Arşiv”
// ---------------------------------------------------------------------------
const CASE_TYPES = {
  mini: { name: 'Mini dava', min: [10, 20] },
  kucuk: { name: 'Küçük dava', min: [20, 35] },
  orta: { name: 'Orta dava', min: [35, 60] },
  buyuk: { name: 'Büyük dava', min: [60, 120] },
  cok: { name: 'Çok bölümlü soruşturma', min: [40, 70], note: 'Her bölüm' },
  final: { name: 'Sezon finali', min: [90, 150] },
};
// link: bagimsiz | karakter:<anahtar> | kara-arsiv
// status: oynanabilir | tasarim (tasarımı yazıldı, içerik yok) | plan
const SEASON = [
  { d: 'Beyoğlu', t: 'Kimsenin Görmediği Adam', type: 'kucuk', link: 'kara-arsiv', status: 'oynanabilir', pin: [39, 36],
    teach: 'Olay yeri inceleme, delil toplama, laboratuvar, ifade karşılaştırma, Gerçeklik Panosu',
    sum: 'Yağmurlu bir sabah Beyoğlu’nda “Sami Abi” ölü bulunur. Devriye madde kullanımı der; ama Defne’nin bulguları bunu desteklemez. Eşyaları, adamın eski bir şirketin arşiv memuru olduğunu ortaya çıkarır.' },
  { d: 'Fatih', t: 'Yan Daire', type: 'kucuk', link: 'bagimsiz', status: 'tasarim', pin: [18, 42],
    teach: 'Tanık görüşmeleri, ifade karşılaştırma, temel sorgulama',
    sum: 'Eski bir apartmanda yalnız yaşayan emekli bir öğretmen dairesinde ölü bulunur. Kapı içeriden kilitli. Komşuların her biri o gece başka bir ses duymuştur.' },
  { d: 'Kadıköy', t: 'Son Mesaj', type: 'orta', link: 'kara-arsiv', status: 'tasarim', pin: [77, 62],
    teach: 'Dijital araştırma, mesaj inceleme, zaman çizelgesi',
    sum: 'Genç bir belgesel fotoğrafçısı kaybolur. Son mesajı yarım kalmış bir cümledir. Telefonunun konum kaydı, Moda sahilinde üç saat boyunca hareketsiz görünür.' },
  { d: 'Sarıyer', t: 'Yalıdaki Ölüm', type: 'buyuk', link: 'kara-arsiv', status: 'oynanabilir', pin: [65, 12],
    teach: 'Öğrenilen bütün mekanikleri birleştiren ilk büyük dava',
    sum: 'Boğaz’a bakan tarihi bir yalıda bir koleksiyoner ölü bulunur; değerli bir tablo kayıptır. Tablonun arkasındaki mühür, yirmi yıllık bir dosyayı uyandırır.' },
  { d: 'Karaköy', t: 'Kayıp Konteyner', type: 'orta', link: 'bagimsiz', status: 'plan', pin: [54, 43],
    teach: 'Lojistik kayıtları, mali inceleme', sum: 'Limanda bir konteyner kayıtlardan silinir; içindeki yük değil, bir gümrük memurunun ifadesi kaybolmuştur.' },
  { d: 'Üsküdar', t: 'Kayıp Mektup', type: 'mini', link: 'karakter:rauf', status: 'plan', pin: [61, 54],
    teach: 'Belge inceleme, el yazısı karşılaştırma', sum: 'Rauf’un eski bir dosyasından çıkan, hiç gönderilmemiş bir mektup. Alıcısı hâlâ yaşıyor.' },
  { d: 'Beşiktaş', t: 'Son Davet', type: 'orta', link: 'kara-arsiv', status: 'plan', pin: [72, 31],
    teach: 'Çok tanıklı ortam, ifade karşılaştırma', sum: 'Saygın bir kültür vakfının galasında bir garson zehirlenir. Ev sahibi Haluk Saraçoğlu soruşturmaya her türlü desteği verir.' },
  { d: 'Adalar', t: 'Sessiz Tanık', type: 'kucuk', link: 'bagimsiz', status: 'plan', pin: [87, 86],
    teach: 'İşitme engelli bir tanıkla görüşme; görsel ifade', sum: 'Büyükada’da kış mevsiminde bir köşkte yangın. Tek tanık, işaret diliyle konuşan bir çocuk.' },
  { d: 'Şişli', t: 'Görünmez Servet', type: 'buyuk', link: 'kara-arsiv', status: 'plan', pin: [42, 20],
    teach: 'Paravan şirketler, para akışı', sum: 'Bir muhasebecinin intiharı sanılan ölümü, bir vakfın bağış hesaplarına uzanan görünmez bir servetin kapısını aralar.' },
  { d: 'Balat', t: 'Tarihi Hanın Sırrı', type: 'orta', link: 'karakter:defne', status: 'plan', pin: [12, 27],
    teach: 'Toksikoloji, eski yapı incelemesi', sum: 'Restorasyondaki bir handa bulunan iskelet. Defne’nin akademiden hocası bilirkişi olarak dosyaya atanmıştır.' },
  { d: 'Bakırköy', t: 'Oda 307', type: 'mini', link: 'bagimsiz', status: 'plan', pin: [15, 69],
    teach: 'Kilitli oda mantığı', sum: 'Bir otel odasında içeriden kilitli bir ölüm. Cevap odanın kendisinde.' },
  { d: 'Beykoz', t: 'Ormandaki İz · Bölüm 1', type: 'cok', link: 'kara-arsiv', status: 'plan', pin: [86, 18], arc: 'Anahtar Halkası 1/3',
    teach: 'Açık alan incelemesi, iz sürme', sum: 'Beykoz korusunda emekli bir noterin cesedi. Cebinde 2004 tarihli bir tapu suretinin yarısı.' },
  { d: 'Eyüpsultan', t: 'Unutulan Dosya · Bölüm 2', type: 'cok', link: 'kara-arsiv', status: 'plan', pin: [24, 10], arc: 'Anahtar Halkası 2/3',
    teach: 'Arşiv çalışması, eski dosya karşılaştırma', sum: 'Tapunun diğer yarısı bir türbe vakfının deposunda. Dosya 117’nin eksik sayfalarından biri onunla birlikte.' },
  { d: 'Zeytinburnu', t: 'Sahte İmparatorluk · Bölüm 3', type: 'cok', link: 'kara-arsiv', status: 'plan', pin: [34, 61], arc: 'Anahtar Halkası 3/3',
    teach: 'Sahtecilik analizi, çok bölümlü teori panosu', sum: 'Bir tekstil deposunun altında sahte tablo atölyesi. Çalınan eserlerin yerine konan kopyalar buradan çıkmış.' },
  { d: 'Tuzla', t: 'Gece Sevkiyatı', type: 'orta', link: 'karakter:demir', status: 'plan', pin: [88, 73],
    teach: 'Takip, araç kayıtları', sum: 'Tersanede bir gece bekçisinin ölümü. Olay yerindeki eski polis düdüğü Demir’in akıl hocasına aittir.' },
  { d: 'Maltepe', t: 'Kayıp Yolcu', type: 'kucuk', link: 'karakter:idil', status: 'plan', pin: [61, 84],
    teach: 'Kayıp kişi profili', sum: 'Sahil yolunda terk edilmiş bir araç. Sürücünün kayboluş biçimi, İdil’in ağabeyinin dosyasına benzemektedir.' },
  { d: 'Ataşehir', t: 'Dijital Gölge', type: 'orta', link: 'karakter:atlas', status: 'plan', pin: [87, 48],
    teach: 'Erişim kayıtları, iç tehdit analizi', sum: 'Dairenin arşiv sistemine içeriden erişildiği ortaya çıkar. Kayıtlar Rauf’u gösterir.' },
  { d: 'Çengelköy', t: 'Son Gelin', type: 'buyuk', link: 'bagimsiz', status: 'plan', pin: [73, 44],
    teach: 'Bütün mekaniklerin bağımsız bir büyük davada sınanması', sum: 'Bir düğün gecesi yalı iskelesinde kaybolan gelin. Herkesin bir sırrı, hiç kimsenin bir yalanı yok gibi görünmektedir.' },
  { d: 'Arnavutköy', t: 'Kırık Saat', type: 'orta', link: 'kara-arsiv', status: 'plan', pin: [10, 9],
    teach: 'Olay anı rekonstrüksiyonu', sum: '2004 gecesinin yeniden kurulması. Durmuş bir kadın saati, yıllardır ortada olan bir delile dönüşür.' },
  { d: 'Galata', t: 'Büyük Ağ', type: 'final', link: 'kara-arsiv', status: 'plan', pin: [39, 81],
    teach: 'Sezon boyunca toplanan Kara Arşiv ipuçlarının birleştirilmesi', sum: 'Anahtar Halkası’nın son düğümü. Bir zamanlar şehrin vicdanı sayılan bir adam ve onu koruyan sessizlik.' },
];
// Kara Arşiv ipuçları: sezon boyunca bölümlere yerleştirilen, finalde anlam kazanan izler.
const CLUES = [
  { id: 'saracoglu-tutanak', ep: 1, name: 'İmha edilmemiş tutanak', hint: 'Sami Aydın’ın deposundan: Saraçoğlu Ticaret, Dosya 117 imha tutanağı, 26 Kasım 2004. İki halka ve bir anahtar damgası; altında “Etmedim. S.A.” Rauf: “Demek hâlâ hayattaymış.”' },
  { id: 'gala-fotografi', ep: 3, name: 'Gala fotoğrafı', hint: 'Kayıp fotoğrafçının son karelerinden biri: bir vakıf galasında el sıkışan iki adam.' },
  { id: 'muhur-117', ep: 4, name: 'İki halka ve bir anahtar', hint: '“Boğaz’da Sabah” tablosunun arkasındaki mühür. Rauf: “Dosya 117.”' },
  { id: 'vakif-davetiye', ep: 7, name: 'Saraçoğlu Vakfı davetiyesi', hint: 'Gala davetiyesinin filigranında aynı iki halka.' },
  { id: 'bagis-hesabi', ep: 9, name: 'Bağış hesabı hareketi', hint: '2004 kasımında vakfa yapılan ve aynı gün geri çekilen büyük bir bağış.' },
  { id: 'tapu-yarisi', ep: 12, name: 'Tapunun yarısı', hint: 'Emekli noterin cebindeki, 2004 tarihli yırtık tapu sureti.' },
  { id: 'dosya-117-sayfa', ep: 13, name: 'Dosya 117’nin eksik sayfası', hint: 'Gazeteci Ece Tanrıöver’in son notları.' },
  { id: 'sahte-tablo', ep: 14, name: 'Sahte tablo envanteri', hint: 'Atölyede çıkan, müzelerdeki kopyaların listesi.' },
  { id: 'polis-duduk', ep: 15, name: 'Eski polis düdüğü', hint: 'Demir’in akıl hocası Nail Tekin’in adı kazınmış.' },
  { id: 'erisim-kaydi', ep: 17, name: 'Arşiv erişim kaydı', hint: 'Rauf’un kimliğiyle yapılmış ama Rauf’un o saatte arşivde olmadığı bir giriş.' },
  { id: 'saat-2340', ep: 19, name: '23:40', hint: 'Arnavutköy’de bulunan kırık kadın saati, 2004 gecesinin dakikasını gösteriyor.' },
];

// Oyuna eklenmiş isteğe bağlı karakter katmanları (ifade görselleri, göz kırpma / ağız kare setleri).
// Yalnızca burada listelenen dosyalar denenir; böylece olmayan dosyalar için hata (404) oluşmaz.
// Örnek: 'assets/A_kalici/ekip/demir/ifade/demir_tam_dusunme.webp'
const ART_FILES = [];

return { ART_FILES, SPECS, TREE_COMMON, TREES, RANKS, SKILLS, TRAININGS, TEAM, BANTER, VOICES, CASE_TYPES, SEASON, CLUES };
})();
