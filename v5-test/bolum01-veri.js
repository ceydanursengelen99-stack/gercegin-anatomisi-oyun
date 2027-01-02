// ============================================================================
// GERÇEĞİN ANATOMİSİ · SEZON 01 · BÖLÜM 01 — KİMSENİN GÖRMEDİĞİ ADAM
// Yalnızca veri: deliller, mekânlar, kişiler, bütün diyaloglar, bulmaca verileri.
// Oynanış motoru: bolum01-beyoglu.js · Senaryo: bolum01/BOLUM01-SENARYO.md
// Kanon: B01-CANON-v2.1 (birleşik). Olay 18 Mart 2026 Çarşamba sabahı; emanet
// 42.500 TL, iade 12.500 TL, kalan 30.000 TL. Bütün metinler bu tek kanondan türer.
// Diyalog satırı biçimi: [konuşan, 'metin', 'duygu'] — konuşan 0–4 ekip
// (Demir, Defne, Atlas, İdil, Rauf) ya da kişi kodu (mkeskin, nermin, emre,
// hasan, ece, oyuncu). Seslendirme kimlikleri araclar/seslendirme-kayit.cjs
// ile üretilir (s01_e01_...); metin değişirse kimlik korunur.
// Nesne kutuları [x, y, genişlik, yükseklik] sahne görselinin yüzdesidir ve
// görsel paketinin yerleşim önerisinden (yerlesim_onerisi.json) alınmıştır.
// Dokunma alanı ekranda en az 44 CSS px olacak şekilde motor tarafından büyütülür.
// ============================================================================
window.B1_DATA = (function () {
'use strict';

const EP = {
  id: 'kimseninGormedigiAdam', season: 1, no: 1, index: 0, city: 'İstanbul', place: 'Beyoğlu', title: 'Kimsenin Görmediği Adam',
  seasonTitle: 'İstanbul, Gerçeğin Peşinde', difficulty: 'Kolay · 1/5 · 20–25 dk',
  slogan: 'Bazı insanlar öldüklerinde değil, unutulduklarında kaybolurlar.',
  summary: 'Yağmurlu bir sabah, Beyoğlu’nda merdivenli bir sokakta “Sami Abi” ölü bulundu. Devriye madde kullanımı diyor; yanında boş bir şişe var. Ama mahallede herkesin her sabah gördüğü bu adamı aslında kimse tanımıyordu.',
  rewards: { gold: 250, credit: 3, xp: 100 },
  date: '18 Mart 2026, Çarşamba · 08:50',
};

// Kurbanın kimliği ve fotoğraf tarihleri (tablet ve kimlik teyidi)
const VICTIM = {
  name: 'Sami Aydın', dob: '10.01.1969', age: 57,
  photos: [
    ['kurban_guncel', '2026 · güncel portre (57 yaşında)'],
    ['kurban_portre', '2004 · eski vesikalık (35 yaşında)'],
    ['delil_kimlik', '2004 · Saraçoğlu Ticaret personel kartı', 'ev:kimlik'],
    ['delil_foto', '2005 · Sami (36) ve kızı Elif (7)', 'ev:foto'],
  ],
};

// Delil kategorileri (Gerçeklik Panosu): fiziksel · mali · zaman · neden · notr · ilgisiz
const EV = {
  cuzdan: { name: 'Eski cüzdan', area: 'sokak', cat: 'zaman',
    desc: 'Sürüklenirken paltonun iç cebinden kayıp elinin yanına düşmüş, dikişleri sökülmüş kahverengi deri cüzdan.',
    detail: 'İçinde süresi çoktan dolmuş eski bir nüfus cüzdanı: Sami Aydın, d. 10.01.1969; fotoğraf yirmi yıl öncesinden. Buruşmuş bir termal fiş: KESKİN BAKKAL · 18.03.2026 · 07:24 · Kedi maması 1 · 45,00 TL. Anahtar cebi boş.' },
  sise: { name: 'Şüpheli şişe', area: 'sokak', cat: 'notr', unit: 'lab',
    desc: 'Basamağın kenarında, kapağı olmayan boş bir rakı şişesi. Devriyenin “madde kullanımı” notunun sebebi.',
    detail: 'Şişenin arkasında el yazısıyla fiyatı yazılmış küçük bir etiket: “KESKİN BKL.” Şişenin içi hâlâ ıslak; ama kurbanın ağzında içki kokusu yok.' },
  foto: { name: 'Aile fotoğrafı', area: 'sokak', cat: 'ilgisiz',
    desc: 'Cüzdanın arkasından kayan, naylon kılıfa özenle sarılmış eski bir fotoğraf: Sami ve elini tuttuğu küçük bir kız, yağmurlu bir sahil yolunda.',
    detail: 'Arkasında solmuş mürekkeple: “Elif’im doğdu · 1998 — Eminönü, 2005”. Altında yeni bir mürekkeple ve başka bir el yazısıyla bir İzmir telefon numarası.' },
  kumas: { name: 'Kumaş parçası', area: 'sokak', cat: 'notr', unit: 'lab',
    desc: 'Paltonun düğmesine takılı kalmış, avuç içi büyüklüğünde haki bir kumaş parçası. Paltonun kendi kumaşı değil; kenarları taze yırtılmış.',
    detail: 'Kahverengi bir dikiş hattı; liflerin arasında ince, beyaz bir toz: un ya da şeker gibi.' },
  anahtar: { name: 'Eski anahtar', area: 'avlu', cat: 'zaman', unit: 'archive',
    desc: 'Bakkalın arka kapısının taş eşiği yanında, su birikintisinin içinde eski, uzun dişli bir anahtar.',
    detail: 'Halkasına iple bağlı karton etikette: “H.H. B-7”. Kurbanın cüzdanındaki boş anahtar cebine uyuyor.' },
  belge: { name: 'Yırtılmış belge', area: 'avlu', cat: 'mali', unit: 'puzzle:p1',
    desc: 'Yağmur oluğunun ızgarasına sıkışmış altı ıslak kâğıt parçası. El yazısı ve bir imza seçiliyor.',
    detail: 'Parçalardan birinde “…emaneten teslim aldım” sözcükleri okunuyor. Biri bu kâğıdı yırtıp suya bırakmış; ızgara tutmuş.' },
  kimlik: { name: 'Eski şirket kimliği', area: 'depo', cat: 'ilgisiz',
    desc: 'Paslı bir bisküvi kutusunun içinde, plastik kılıfı sararmış bir personel kartı.',
    detail: 'SARAÇOĞLU TİCARET A.Ş. · Muhasebe Arşivi · Sami Aydın · Sicil 0417 · Kart tarihi: 2004. Fotoğraftaki adam otuzlu yaşlarında, kravatlı.' },
  defter: { name: 'Emanet defteri', area: 'depo', cat: 'mali', unit: 'puzzle:p3',
    desc: 'Yatağın paletinin altına saklanmış, kareli sayfalı küçük bir defter. Sol sayfada “Emanet defteri”, sağ sayfada “Murat Keskin” başlığı.',
    detail: '21.01.2026: emanet toplamı 42.500 TL. Kısmi iadeler: 28.01 5.000 · 12.02 2.500 · 10.03 5.000. Sağ sayfada: toplam 42.500, geri ödenen 12.500, kalan emanet 30.000 TL; en altta “18.03.2026 · görüşme”. Arka kapağın içinde ayrı bir liste: “Emre’ye bıraktıklarım: radyo, daktilo, kışlık palto.”' },
  mektup: { name: 'Gönderilmemiş mektup', area: 'depo', cat: 'neden',
    desc: 'Pulu yapıştırılmış ama posta damgası olmayan bir zarf: “Elif Aydın — Karşıyaka, İzmir”. Yanında katlanmış bir mektup.',
    detail: '“Elif’im, yıllardır söyleyemediklerimi bu kâğıda döküyorum. Senin için biriktirdiğim emanet parayı geri alıp yanına gelmek istiyorum. Bir gün neden gittiğimi de anlatacağım. Seni unutmadım. Baban, Sami.” Mektupta tarih yok.' },
  arsiv: { name: 'Şirket sembollü arşiv belgesi', area: 'depo', cat: 'ilgisiz',
    desc: 'Mektubun altındaki karton dosyada, kenarları sararmış tek bir sayfa.',
    detail: '“Saraçoğlu Ticaret A.Ş. — Muhasebe Arşivi · İmha Tutanağı · Dosya 117 · 2004”. Üstte iç içe iki halka ve bir anahtardan oluşan mor bir damga. “İmha edildi” satırı karalanmış; yanına el yazısıyla: “Etmedim. S.A.”' },
};
const EV_ORDER = ['cuzdan', 'sise', 'foto', 'kumas', 'anahtar', 'belge', 'kimlik', 'defter', 'mektup', 'arsiv'];

// Analizlerden ve bulmacalardan doğan bulgular (delil gösterme ve panoda kart olarak kullanılır)
const FINDINGS = {
  b_rapor: { name: 'Adli tıp raporu', sub: 'Kanda alkol 0,00 ‰ · taş yüzeye çarpma · ayrı silah yok · 07:45–08:15', cat: 'fiziksel', need: 'adli' },
  b_sise: { name: 'Sahnelenmiş şişe', sub: 'İçilmemiş, paltoya dökülmüş · etiket Keskin Bakkal’ın', cat: 'fiziksel', need: 'lab:L2' },
  b_kumas: { name: 'Kumaş eşleşmesi', sub: 'C · Murat Keskin’in önlüğü', cat: 'fiziksel', need: 'p2' },
  b_para: { name: 'Para hesabı', sub: 'Kalan 30.000 TL · para toptancı borcuna gitmiş', cat: 'mali', need: 'p3' },
  b_celiski: { name: 'Çelişki eşleşmesi', sub: 'Murat ↔ Ece · fiş ve senet', cat: 'zaman', need: 'p4' },
  b_krono: { name: 'Kronoloji', sub: '07:50–08:05 · bakkalın arka avlusu', cat: 'zaman', need: 'p5' },
  b_mazeret: { name: 'Emre’nin mazereti', sub: '07:41–08:40 Çukurcuma’daki dükkânı', cat: 'notr', need: 'job:D1' },
};

// ---------------------------------------------------------------------------
// MEKÂNLAR. box: görsel üzerindeki % konum [x, y, genişlik, yükseklik].
// needs: nesnenin görünmesi için gereken koşul (delil doğal yollarla ortaya çıkar)
// sets: incelenince açılan bayrak · meet: tanışılan kişi · to: geçilen mekân
// stay: fiziksel iz/nesne; incelenir ama sahneden kalkmaz · img: yakın planda gösterilecek görsel
// ---------------------------------------------------------------------------
const AREAS = {
  sokak: {
    name: 'Asmalı Merdiven', short: 'Sokak', img: 'sahne_sokak', light: 'rain', dlg: 'sokak',
    objects: [
      { id: 'kurban', name: 'Kurban', box: [33, 67, 22, 16], kind: 'victim', stay: true, text: 'Elli yaşlarının sonunda bir adam; eski, lacivert bir palto. Merdivenin dibindeki sahanlıkta yüzüstü yatıyor. Paltodan keskin bir rakı kokusu yükseliyor.' },
      // Nihai açılış: şişe ıslak zeminde yatay (katman + temas gölgesi); kedi kapları sol duvarın dibinde
      { id: 'o_sise', ev: 'sise', box: [61.25, 74.1, 3.47, 2.13] },
      { id: 'o_cuzdan', ev: 'cuzdan', in: 'kurban', box: [43.2, 76.1, 2.5, 2.9], needs: 'victim' },
      { id: 'o_kumas', ev: 'kumas', in: 'kurban', hide: true, box: [39.7, 71.3, 1.9, 2.4], needs: 'victim' },
      { id: 'o_foto', ev: 'foto', in: 'kurban', hide: true, box: [41.3, 78.1, 2.4, 3.0], needs: 'ev:cuzdan' },
      { id: 'kedi', name: 'Kedi kapları', box: [16, 69.5, 4.9, 4.1], sets: 'kedi', stay: true, text: 'Duvarın dibinde iki temiz kap; biri mamayla dolu. Mama taze görünüyor, henüz şişmemiş: yakın zamanda biri burayı beslemiş olabilir.' },
      { id: 'merdiven', name: 'Taş basamaklar', box: [53, 58, 16, 10], sets: 'merdiven', text: 'Yüz yıllık taş basamaklar. Sabahtan beri yağmur yağıyor; ama Sami’nin başının olduğu yerde ne kan var ne sürtünme izi. Basamak kenarlarındaki yosun bozulmamış.' },
      { id: 'cayocagi', name: 'Çay ocağı', box: [86, 22, 13, 38], meet: 'hasan', text: 'Hasan Yıldız’ın küçük çay ocağı. Camı buğulu; Hasan içeride ellerini ısıtıyor, seninle konuşmayı bekliyor.' },
      { id: 'serit', name: 'Şerit ve kalabalık', box: [0, 12, 10, 16], meet: 'ece', text: 'Güvenlik şeridinin ötesinde birkaç meraklı. Aralarında, devriyeye “bu sabah onu gördüm” diyen sırt çantalı bir öğrenci var: Ece Acar.' },
      { id: 'afis', name: 'Islak afişler', box: [16, 9, 17, 38], text: 'Üst üste yapıştırılmış eski konser ve vapur afişleri. Yağmurdan sökülmüş. Olayla ilgili bir şey yok.' },
      { id: 'lamba', name: 'Sokak lambası', box: [27, 2, 8, 11], text: 'Eski duvar lambası. Zamanlayıcısı bozuk; sabah hâlâ yanıyor. Olayla ilgili bir şey yok.' },
      { id: 'gecit', name: 'Bakkala giden geçit', box: [73, 46, 8, 26], to: 'avlu', needs: 'q:ece.c2', text: 'Keskin Bakkal’ın arka avlusuna açılan dar geçit. Merdivenin dibine yalnızca yirmi adım.' },
    ],
  },
  avlu: {
    name: 'Keskin Bakkal · arka avlu', short: 'Arka avlu', img: 'sahne_avlu', light: 'rain', dlg: 'avlu', need: 'q:ece.c2',
    objects: [
      { id: 'kapi', name: 'Demir arka kapı', box: [43, 12, 19, 54], text: 'Bakkalın arka kapısı. Ağır, demir; kapanırken bütün avluda yankılanacak kadar sert çarpıyor. Bu sokakta böyle bir kapı başka yok.' },
      { id: 'esik', name: 'Taş eşik', box: [44, 67.8, 14.5, 5], sets: 'esik', dlg: 'esik', stay: true, text: 'Kapının taş eşiği. Köşesinde yağmurun tam silemediği koyu bir iz var.' },
      { id: 'o_anahtar', ev: 'anahtar', in: 'birikinti', hide: true, box: [58.3, 73.2, 3.2, 3.7] },
      { id: 'oluk', name: 'Yağmur oluğu', box: [70, 40, 10, 33], sets: 'oluk', text: 'Çatıdan inen yağmur oluğu. Dibindeki ızgaraya ıslak kâğıt parçaları sıkışmış; su onları götürememiş.' },
      { id: 'o_belge', ev: 'belge', in: 'oluk', hide: true, box: [73.5, 70.4, 4.7, 5.3] }, // V4.6b: kâğıtlar ızgara kaldırılmadan görünmez
      { id: 'izler', name: 'Çamurdaki izler', box: [46, 77, 18, 7.5], sets: 'surukleme', dlg: 'izler', stay: true, text: 'Avludan geçide doğru giden iki paralel, sığ çizgi.' },
      { id: 'kasalar', name: 'Plastik kasalar', box: [83, 36, 17, 40], text: 'İstiflenmiş boş plastik kasalar. Toptancı salı günleri topluyor. Önemli bir şey yok.' },
      { id: 'pencere', name: 'Arka pencere', box: [16, 4, 21, 34], text: 'Buğulu camın ardında arka odadaki askılık seçiliyor. Askılar boş.' },
      { id: 'birikinti', name: 'Su birikintisi', box: [29, 83, 11, 8], text: 'Kapının önündeki bulanık su birikintisi. Dibini görmek mümkün değil.' },
      { id: 'cop', name: 'Çöp konteyneri', box: [0, 38, 14, 50], sets: 'cop', text: 'Ekmek poşetleri, karton kutular. En üstte ağzı sıkıca bağlanmış bir poşetten haki bir kumaş ucu görünüyor. Savcılık izni olmadan açamazsın; not alındı.' },
    ],
  },
  depo: {
    name: 'Hamam Han · Depo B-7', short: 'Sami’nin deposu', img: 'sahne_depo', light: 'lamp', dlg: 'depo', need: 'flag:kira',
    objects: [
      { id: 'yatak', name: 'Yatak', box: [2, 52, 30, 28], sets: 'yatak', text: 'Tahta paletlerin üzerinde bir şilte; başucunda yastık, ayakucunda askerdeki gibi katlanmış bir battaniye.' },
      { id: 'o_defter', ev: 'defter', in: 'yatak', box: [18.8, 83, 4, 4.2], needs: 'flag:yatak' },
      { id: 'raflar', name: 'Klasör rafları', box: [33, 15, 35, 30], sets: 'raflar', text: 'Tahta raflarda sırtları renklerine göre dizilmiş eski klasörler, iple bağlanmış gazeteler. Sami burada da arşivini kurmuş; her şeyin bir yeri var.' },
      { id: 'radyo', name: 'Raftaki boşluk', box: [44, 47, 14, 10], sets: 'radyo', text: 'Rafın ortasındaki bölme boş. Tozda dikdörtgen, temiz bir iz: burada uzun süre radyo boyutunda bir şey durmuş; yakın zamanda kaldırılmış.' },
      { id: 'takvim', name: 'Duvar takvimi', box: [76, 17, 9.2, 18], sets: 'takvim', dlg: 'takvim', stay: true, img: 'delil_takvim', text: 'Bir bakkal takvimi: Mart 2026. 18 Mart daire içine alınmış; altında “18 · görüşme”. Bugün 18 Mart.' },
      { id: 'kutu', name: 'Bisküvi kutusu', box: [75, 64.5, 6.8, 8], sets: 'kutu', stay: true, text: 'Paslı, eski bir bisküvi kutusu. Kapağını açınca: düğmeler, bir saat kayışı ve plastiği sararmış bir kart.' },
      { id: 'o_kimlik', ev: 'kimlik', in: 'kutu', hide: true, box: [77.1, 68.5, 3, 3], needs: 'flag:kutu' },
      { id: 'o_mektup', ev: 'mektup', in: 'sandik', hide: true, box: [66.7, 66.3, 5.1, 3.8] },
      { id: 'o_arsiv', ev: 'arsiv', in: 'sandik', hide: true, box: [66.7, 66.3, 5.1, 3.8], needs: 'ev:mektup' },
      { id: 'sandik', name: 'Kilitli sandık', box: [64, 74, 30, 20], text: 'Büyük, eski bir ahşap sandık; yüzeyi silinmiş, tozsuz. Önünde dört haneli bir valiz kilidi var.' },
      { id: 'ocak', name: 'Gaz ocağı', box: [80, 41, 14, 16], text: 'Tek gözlü küçük bir gaz ocağı, üzerinde temiz bir çaydanlık. İnce belli bardaklar yıkanıp kurumaya bırakılmış.' },
    ],
  },
};

// ---------------------------------------------------------------------------
// LABORATUVAR (Defne) ve BİLİŞİM (Atlas). Süreler saniye; uzmanlık çarpanı uygulanır.
// ---------------------------------------------------------------------------
const LAB = {
  L1: { name: 'Kumaş analizi', needs: ['kumas'], sec: 10, skill: 'Adli analiz',
    result: [
      [1, 'Kumaş: haki renkli pamuklu kanvas, sık bezayağı dokuma, kahverengi dikiş ipliği. Liflerde un ve pudra şekeri tozu var. Yırtık taze; yağmurda birkaç saatten fazla kalmamış.', 'ciddi'],
      [1, 'Bir iş önlüğüne benziyor. Karşılaştırma için ekip şüphelilerden ve tanıklardan kıyafet örneği topluyor. Üç şüpheliyle de görüşünce örnekleri mikroskopta yan yana koyarız.', 'dusunme'],
    ], short: 'Haki pamuklu kanvas, bezayağı dokuma, kahverengi dikiş, un ve şeker tozu; taze yırtık. İş önlüğüne benziyor.' },
  L2: { name: 'Şişe analizi', needs: ['sise'], sec: 15, skill: 'Adli analiz',
    result: [
      [1, 'Şişe boş ama içi kurumamış. İçki şişeden içilmemiş; paltonun yakasına dökülmüş.', 'ciddi'],
      [1, 'Şişede Sami’nin parmak izi yok; boynu silinmiş. Fiyat etiketi Keskin Bakkal’ın.', 'ciddi'],
      [3, 'Biri bu şişeyi oraya “sarhoştu” densin diye koymuş. Adli tıp raporuyla yan yana koy.', 'dusunme'],
    ], short: 'İçki şişeden içilmemiş, paltoya dökülmüş; şişe silinmiş, etiket Keskin Bakkal’ın. Biri sahne kurmuş.' },
};
const JOBS = {
  F1: { name: 'Mali inceleme: Murat Keskin’in hesabı', kind: 'finance', needs: 'p1', needText: 'Önce yırtılmış belgeyi birleştir', sec: 15, skill: 'Mali analiz',
    result: [
      [2, 'Savcılık onayıyla Murat Keskin’in hesap dökümü geldi. 22 Ocak: şubeye tam 42.500 TL nakit yatırılmış; senetten bir gün sonra.', 'ciddi'],
      [2, 'Ertesi gün Yıldız Toptan Gıda’ya 38.000 TL havale; açıklaması “eski borç kapama”. Sonra üç ATM çekimi: 28 Ocak 5.000, 12 Şubat 2.500, 10 Mart 5.000.', 'ciddi'],
      [2, '17 Mart gün sonu bakiye eksi 2.340 TL. Yani bu sabah ödeyecek parası yoktu. Sami’nin defteri elimize geçince rakamları yan yana koyarız.', 'dusunme'],
    ], short: '22.01.2026: 42.500 TL nakit yatırma; 23.01: toptancıya 38.000 TL “eski borç kapama”; üç ATM çekimi (5.000 · 2.500 · 5.000); 17.03 bakiye −2.340 TL.' },
  D1: { name: 'Mazeret doğrulama: Emre Duman', kind: 'digital', needs: 'q:emre.e3', needText: 'Önce Emre Duman’a bu sabahı sor', sec: 12, skill: 'Dijital araştırma',
    result: [
      [2, 'Emre’nin dükkânının kapı kamerası: 07:41’de kepengi açıyor, 08:40’a kadar dükkândan çıkmıyor. 07:58’de kartla bir satış yapmış.', 'ciddi'],
      [2, 'Çukurcuma ile Asmalı Merdiven arası yürüyerek on iki dakika.', 'dusunme'],
    ], short: 'Kapı kamerası: 07:41 açılış, 08:40’a kadar dükkânda; 07:58 kartlı satış. Emre olay saatinde Çukurcuma’da.' },
};

// ---------------------------------------------------------------------------
// KİŞİLER. Soru: id, t (soru), needs (koşullar), a (cevap satırları),
// claim+contra (ifade çürütülebilir; contra: delil/bulgu kodları), reveal.
// Koşullar: ev:<delil> · flag:<bayrak> · q:<kişi>.<soru> · lab:L1 · job:F1 · p1..p5 · contra:<soru>
// Her yalanın ya da susuşun bir nedeni vardır; nedenler reveal satırlarında ve finalde açıklanır.
// ---------------------------------------------------------------------------
const PEOPLE = {
  hasan: { name: 'Hasan Yıldız', reask: 'Bir de… Sami o sabah her zamankinden erken çıktı; elinde katlanmış bir kâğıt vardı.', age: 64, job: 'Çaycı', role: 'tanik', img: 'karakter_hasan',
    look: 'Kır bıyıklı, yün yelekli, kasketli; elinde ince belli bir çay bardağı',
    money: 'Küçük, düzenli gelir. Olayla bir mali bağı yok.',
    q: [
      { id: 'h1', t: 'Sami’yi bu sabah gördünüz mü?', meet: ['mkeskin', 'nermin'], a: [['hasan', 'Her sabah görürüm; yedi buçukta kedilere mama koyar. Bugün çayı bile içmedi, “Murat’la işim var Hasan Abi, bugün hesabı kapatıyoruz” dedi.', 'endise'], ['hasan', 'Cesedi Nermin Hanım buldu. Ben aşağıdaki fırına simide inmiştim; dönerken çığlığını duydum.', 'endise']] },
      { id: 'h2', t: 'Dün akşam olağan dışı bir şey gördünüz mü?', meet: 'emre', a: [['hasan', 'Sekiz kırk gibi ikinci elci Emre’yle Sami’yi burada tartışırken gördüm. Emre bağırıyordu; bir radyodan, bir daktilodan söz ediyorlardı.', 'dusunme']] },
      { id: 'h3', t: 'Bu sabah bir ses duydunuz mu?', needs: ['q:hasan.h2'], claim: true, contra: ['b_mazeret'],
        a: [['hasan', 'Fırına inerken, sekize on kala, bakkal tarafından bir bağırış duydum, sonra bir gürültü. Emre’ydi, eminim; dün akşam da kavga etmişlerdi.', 'ciddi'], [3, 'Bir ses duymakla birini görmek aynı şey değil. Bunu not edelim.', 'dusunme']],
        reveal: [['hasan', 'Görmedim aslında… Sırtım dönüktü, sesi duydum sadece. Dünkü kavga aklımdaydı, Emre sandım. Bir de demir bir kapı çarptı; bu sokakta öyle ağır kapı bir tek bakkalın arka kapısında var.', 'endise']] },
      { id: 'h4', t: 'Sami içki içer miydi?', needs: ['lab:L2'], a: [['hasan', 'Sami mi? Tanıdığım üç yılda ağzına koymadı; şişeyi duyunca ben de şaştım.', 'sasirma']] },
      { id: 'h5', t: 'Sami ile bakkal Murat’ın arası nasıldı?', needs: ['ev:belge'], a: [['hasan', 'Sami parasını Murat’a emanet ederdi; mahallede herkes bilir. Ama ocaktan beri “Murat beni oyalıyor Hasan Abi, azar azar veriyor” deyip duruyordu.', 'dusunme']] },
    ] },
  ece: { name: 'Ece Acar', reask: 'Tramvaydan inince saatime baktım, eminim. Merdivende telefonum hep elimdeydi.', age: 22, job: 'Üniversite öğrencisi', role: 'tanik', img: 'karakter_ece',
    look: 'Sırt çantalı, haki parkalı; yorgun ama dikkatli',
    money: 'Yarı zamanlı kafe çalışanı. Olayla bir mali bağı yok.',
    q: [
      { id: 'c1', t: 'Sami’yi tanır mıydın?', a: [['ece', 'Adını bilmezdim. Sabahları merdivenin dibinde kedileri beslerken görürdüm; selam verirdi, o kadar.', 'notr']] },
      { id: 'c2', t: 'Bu sabah onu gördün mü?', a: [['ece', 'Yedi elli gibi merdivenden çıkarken gördüm: bakkalın yan geçidinden arka avluya girdi. Göğsüne katlanmış bir kâğıt bastırıyordu.', 'dusunme'], [3, 'Arka avlu. Oraya bakmamız gerekiyor.', 'ciddi']] },
      { id: 'c3', t: 'Saatten nasıl eminsin?', needs: ['q:ece.c2'], a: [['ece', 'Karaköy’den 07:45 tramvayıyla geldim; merdiven beş dakika. Bir de telefonuma bak: annemle konuşmam 07:58’de başlıyor.', 'notr'], [2, 'Arama kaydı tutuyor: 07:58–08:05.', 'notr']] },
      { id: 'c4', t: 'Avludan bir şey duydun mu?', needs: ['q:ece.c2'], a: [['ece', 'İki erkek sesi: biri “Bugün dedin Murat, bugün!” diye bağırdı, öteki “Bağırma!” dedi. Sonra demir bir kapı çarptı; darbeyi görmedim.', 'dusunme']] },
      { id: 'c5', t: 'Sonra ne gördün?', needs: ['q:ece.c4'], a: [['ece', 'Merdivenin başında annemle telefonda konuştum. Kapatınca, sekizi beş geçe, Murat Bey’i avlu kapısında gördüm: önlüksüz, sırılsıklam; etrafına bakıp içeri girdi.', 'dusunme']] },
      { id: 'c6', t: 'O sırada merdivenin dibinde birini gördün mü?', needs: ['q:ece.c5', 'flag:surukleme'], a: [['ece', '…Gördüm. Biri yerde yatıyordu; sarhoş sandım, dersime geç kalıyordum, inip bakmadım.', 'endise'], ['ece', 'Eğer inseydim… belki daha erken yardım gelirdi.', 'endise'], [3, 'Doğruyu şimdi söyledin Ece. Bu önemli.', 'gulumseme']] },
    ] },
  mkeskin: { name: 'Murat Keskin', reask: 'Sabahları kasayı ben açarım; yardımcım dokuzdan önce gelmez.', age: 43, job: 'Bakkal', role: 'supheli', img: 'karakter_murat_keskin',
    look: 'Kıvırcık kısa saçlı, haki iş önlüğü; elindeki bezle sürekli ellerini siliyor',
    money: 'Dükkânın toptancıya birikmiş borcu var; 17 Mart akşamı hesabı eksi bakiyede.',
    q: [
      { id: 'm1', t: 'Sami’yi tanır mıydınız?', a: [['mkeskin', 'Tanırım; arada bir ekmek verirdim, hayrına. Ama içkiyi bırakamamıştı, yazık.', 'notr'], [3, 'Sami’yi tanıyanlar başka şey anlatabilir; şimdilik yalnızca not.', 'dusunme']] },
      { id: 'm2', t: 'Bu sabah dükkânı ne zaman açtınız?', claim: true, contra: ['cuzdan'],
        a: [['mkeskin', 'Dükkânda yalnız çalışırım; kepengi sekiz buçukta açtım, ondan önce aşağı inmedim. Sami’yi bu sabah hiç görmedim.', 'notr']],
        reveal: [['mkeskin', 'Tamam, erken indim. Yedi buçuk gibi mama aldı, gitti. Bir şey konuşmadık.', 'endise'], [3, 'Fiş 07:24’te kesilmiş. Dükkânda yalnız çalıştığınızı kendiniz söylediniz.', 'ciddi']] },
      { id: 'm3', t: 'Sami arka avlunuza geldi mi?', claim: true, contra: ['belge', 'anahtar'],
        a: [['mkeskin', 'Hayır. Arka avluma bu sabah kimse girmedi; onunla görüşmedim.', 'notr']],
        reveal: [['mkeskin', 'Geldi… kapıyı çaldı. “Akşam gel” dedim, gitti. O kadar.', 'endise'], [3, 'Anahtarını eşiğinizin dibinde, yırtılmış kâğıdını oluğunuzda bulduk. Gitmemiş.', 'ciddi']] },
      { id: 'm4', t: 'Sami’nin yanındaki şişe sizin dükkândan mı?', needs: ['lab:L2'], a: [['mkeskin', 'Bizim sattığımız marka. Biri benden alıp ona vermiştir, ne bileyim.', 'endise']] },
      { id: 'm5', t: 'Bu emanet senedi sizin imzanız mı?', needs: ['p1'], claim: true, contra: ['defter', 'b_para'],
        a: [['mkeskin', 'Evet, benim imzam. Ama o iş kapandı; Sami’nin bütün parasını geri verdim.', 'notr']],
        reveal: [['mkeskin', 'Dükkân batıyordu. Toptancıya borcum vardı, kapıma dayandılar. Azar azar ödüyordum… Kalanını verecektim, yemin ederim.', 'endise']] },
      { id: 'm6', t: 'Kumaş parçası önlüğünüzle eşleşti.', needs: ['p2'], a: [['mkeskin', 'Önlük her gün kasaya, kapıya takılır, yırtılır. Bu neyi kanıtlar?', 'endise'], [3, 'Tek başına bir şey kanıtlamaz. Ama parça kapıda değil, Sami’nin paltosunun düğmesindeydi.', 'dusunme']] },
    ] },
  nermin: { name: 'Nermin Aksoy', reask: 'Sami son günlerde bir zarfı hep göğüs cebinde taşıyordu; kimseye göstermedi.', age: 48, job: 'Komşu', role: 'supheli', img: 'karakter_nermin',
    look: 'Desenli başörtüsü, omzunda gri yün şal, elinde boş bir yemek kabı; gözleri ağlamaktan şiş',
    money: 'Ev hanımı; el işi satarak kazandığı parayla her ay elden 1.500 TL ödüyor. Kocası bilmiyor.',
    q: [
      { id: 'n1', t: 'Sami’yi nasıl buldunuz?', a: [['nermin', 'Her sabah kahvaltısını götürürdüm. Sekizi çeyrek geçe geldiğimde yerde yatıyordu; önce uyuyor sandım…', 'endise'], ['nermin', 'Hemen 112’yi aradım, bağırdım. Hasan Efendi de koşup geldi.', 'endise']] },
      { id: 'n2', t: 'Sami’nin ailesi var mıydı?', claim: true, contra: ['foto', 'mektup'],
        a: [['nermin', 'Bilmiyorum. Kimsesi yoktu; ailesinden hiç söz etmezdi.', 'endise']],
        reveal: [['nermin', 'Vardı… Kızı Elif. Adresini ve numarasını kışın ben buldum, dernekten bir hanım yardım etti; numarayı fotoğrafın arkasına ben yazdım. Sami mektup yazdı ama göndermeye cesaret edemedi, “gidip yüzüne söyleyeceğim” dedi. Dün akşam yedi buçukta telefonumdan aradık. Yirmi bir yıl sonra ilk kez konuştular. Sami ağladı.', 'endise'],
          ['nermin', '“Yarın Murat’tan paramı alıp Elif’e gidiyorum” dedi. Ben de “hakkını iste, bırakma” dedim. Kocam bilmiyor, mahalle dedikodu eder diye sakladım. Bir de… ya ölümüne ben sebep olduysam?', 'endise'],
          [3, 'Sizi şüpheli gösteren şey sakladığınız şeydi. Ama anlattığınız, Sami’nin bu sabah neden Murat’a gittiğini söylüyor.', 'gulumseme']] },
      { id: 'n3', t: 'Sami neden parasını bankaya değil Murat’a bırakırdı?', needs: ['ev:belge'], a: [['nermin', 'Kimliği yoktu ki; eski nüfus cüzdanının süresi çoktan dolmuştu, “devlet kapısına gitmem” derdi. Murat mahallenin esnafıydı; ona güvendi.', 'dusunme']] },
      { id: 'n4', t: 'Hamam Han’daki deponun kirasını siz mi ödüyorsunuz?', needs: ['flag:kira'], a: [['nermin', 'Evet, ayda bin beş yüz lira, kendi el işi paramdan. Sami orada gece bekçisiydi; kira bende olunca kazandığını Elif için biriktirebildi.', 'endise'], [3, 'Bir sırrı saklamak, bir suçu saklamak demek değildir. Ama nedenini anlamamız gerekiyordu.', 'dusunme']] },
    ] },
  emre: { name: 'Emre Duman', reask: 'Kapıdaki kamerayı geçen ay taktırdım. Kayıtları isteyen olursa veririm.', age: 35, job: 'İkinci el eşya dükkânı', role: 'supheli', img: 'karakter_emre',
    look: 'Kahverengi fitilli kadife ceketli, kollarını kavuşturmuş; elinde dükkânının anahtarları',
    money: 'Dükkânda nakit ağırlıklı alım satım; kayıtları düzensiz.',
    q: [
      { id: 'e1', t: 'Sami’yi tanır mıydınız?', a: [['emre', 'Eski eşya getirirdi; bazılarını alırdım, bazılarını bana emanet bırakırdı.', 'notr']] },
      { id: 'e2', t: 'Dün akşam Sami’yle tartıştınız mı?', needs: ['q:hasan.h2'], a: [['emre', 'Tartışma değil, laf dalaşı. Bir şeyi yanlış anlamıştı; açıkladım, gitti.', 'notr']] },
      { id: 'e3', t: 'Bu sabah yedi buçukla sekiz buçuk arası neredeydiniz?', a: [['emre', 'Çukurcuma’daki dükkânımda; her sabah yediyi kırk geçe açarım. Kapıda kamera var, bakın.', 'notr'], [2, 'Kamera ve kart kayıtlarını isteyebilirim. Bilişim masasından başlatırsın.', 'notr']] },
      { id: 'e4', t: 'Sami’nin size emanet bıraktığı eşyalar nerede?', needs: ['ev:defter'], claim: true, contra: ['defter'],
        a: [['emre', 'Hangi eşyalar? Bana bir şey bırakmadı.', 'notr']],
        reveal: [['emre', 'Tamam… Radyoyu, daktiloyu, bir de paltoyu sattım. Daktilo bir koleksiyoncuya dört bine gitti. Dün akşam geri istedi; “kızıma götüreceğim, ilk yazılarını onunla yazardı” dedi. Kavga ettik.', 'endise'], ['emre', 'Hırsız diye anılmaktan korktum, o yüzden inkâr ettim. Ama ona el kaldırmadım; bu sabah dükkânımdaydım.', 'endise'], [3, 'Sakladığı şey ayıp; ama cinayet değil. Mazeretini kayıtlar söyleyecek.', 'dusunme']] },
      { id: 'e5', t: 'Depodaki rafta bir radyonun izi var.', needs: ['flag:radyo'], a: [['emre', 'Radyo her evde var. Ben nereden bileyim?', 'notr'], [3, 'Gözlerini kaçırdı. Ama beden dili kanıt değildir; yazılı bir kayıt bulmalıyız.', 'dusunme']] },
      { id: 'e6', t: 'Bu eski anahtar sizin mi?', needs: ['ev:anahtar'], a: [['emre', 'B-7 bana ait değil. Eski anahtar alıp satarım ama bu etiketi ilk kez görüyorum.', 'notr'], [3, 'Anahtar onu bağlamıyor. Etiketin nereyi gösterdiğini Rauf çözebilir.', 'dusunme']] },
    ] },
};

// ---------------------------------------------------------------------------
// DİYALOGLAR (sahne kimlikleri seslendirme kimliklerinin parçasıdır)
// ---------------------------------------------------------------------------
const DLG = {
  merkez: [
    [0, 'Karaca. Asmalı Merdiven’de, bakkalın yanındaki merdivenli sokakta bir adam ölü bulunmuş. Devriye ilk bakışta madde kullanımı demiş; yanında boş bir şişe varmış.', 'ciddi'],
    [1, '“İlk bakışta” en sevdiğim tıbbi terimdir. Genellikle ikinci bakışta değişir.', 'dusunme'],
    [0, 'Kimliği belli değil; mahallede “Sami Abi” diyorlarmış. Bu senin ilk dosyan: önce bak, sonra topla, sonra sor.', 'ciddi'],
    [4, 'Eski bir anahtar ya da adres bulursan bana getir; Beyoğlu’nun hanlarını ezbere bilirim.', 'gulumseme'],
  ],
  // Brifingin tam metni: seslendirme altyazısı ve tablet arşivi için korunur (oyunda kısa hâli oynar).
  merkez_tam: [
    [0, 'Karaca. …Evet. Asmalı Merdiven’de mi? Tamam, ekibi gönderiyorum. Kimse hiçbir şeye dokunmasın.', 'ciddi'],
    [2, 'Sabah sabah telefon. Bu hiç iyiye işaret değil.', 'endise'],
    [0, 'Beyoğlu’nda, bir bakkalın yanındaki merdivenli sokakta bir adam ölü bulunmuş. Devriye ilk bakışta madde kullanımı demiş; yanında boş bir şişe varmış.', 'ciddi'],
    [1, '“İlk bakışta” en sevdiğim tıbbi terimdir. Genellikle ikinci bakışta değişir.', 'dusunme'],
    [3, 'Kimliği belli mi?', 'dusunme'],
    [0, 'Değil. Mahallede “Sami Abi” diyorlarmış. Kimsenin soyadını bilmediği ama herkesin her sabah gördüğü biri.', 'ciddi'],
    [4, 'Herkesin her gün gördüğü insanlar, en az görülenlerdir.', 'dusunme'],
    [0, 'Bu senin ilk dosyan. Önce bak, sonra topla, sonra sor. Gördüğün her şey delil değildir; ama hiçbir şeyi ilk bakışta da eleme.', 'ciddi'],
    [1, 'Kumaş, şişe, toz… ne bulursan getir. Laboratuvar sabırlıdır ama yalan söylemez.', 'gulumseme'],
    [3, 'İfadeleri dinle, sonra delillerle karşılaştır. Tavır kanıt değildir.', 'dusunme'],
    [4, 'Eski bir anahtar ya da adres bulursan bana getir; Beyoğlu’nun hanlarını ezbere bilirim.', 'gulumseme'],
    [0, 'Tableti al. Beyoğlu haritada açık. Yağmur izleri silmeden yola çık.', 'ciddi'],
  ],
  merkez_hazir: [['oyuncu', 'Hazırım. Beyoğlu’na gidiyorum.', 'notr'], [0, 'Güzel. Defne ve İdil seninle geliyor; Atlas ve Rauf buradan destek verecek.', 'gulumseme']],
  merkez_ekipman: [['oyuncu', 'Önce ekipmanımı kontrol edeyim.', 'notr'], [1, 'Eldiven, delil poşeti, büyüteç, kamera. İyi bir alışkanlık; olay yerinde bir şey eksik olursa geri dönemezsin.', 'gulumseme']],
  sokak: [
    [1, 'Sabahtan beri yağmur yağıyor; izler silinmeden çalışmalıyız. Önce kurbana bak. Dokunmadan önce gözlerinle incele.', 'ciddi'],
    [0, 'Bir şeye dokun, yakından bak. Takılırsan ipucu iste; bu dosyada ipucu ücretsiz.', 'notr'],
  ],
  kurban: [
    [1, 'Paltonun yakası rakı kokuyor ama ağzında koku yok. İçen biri böyle kokmaz; içki üstüne dökülmüş gibi.', 'dusunme'],
    [1, 'Başının arkasında sert, köşeli bir yüzeye çarpmayla uyumlu bir yara var. Ama yattığı sahanlık temiz: ne kan var ne sürtünme izi.', 'ciddi'],
    [1, 'Ölüm bu sabah olmuş. Yara ile bu temiz sahanlık birbirini tutmuyor; not ediyorum. Elindeki cüzdana ve paltosuna bakalım.', 'ciddi'],

    [0, 'Cesedi bulan komşu Nermin Aksoy şeridin yanında bekliyor. Onunla da konuşacağız; Görüşmeler listesine ekledim.', 'notr'],
  ],
  kurban_soru: [['oyuncu', 'Yani madde kullanımı değil mi?', 'dusunme'], [1, 'Söylemek için erken. Ama “ilk bakışı” şimdilik bir kenara koyuyoruz. Deliller karar versin.', 'notr']],
  cuzdan: [
    [2, 'Nüfus kaydından teyit ettim: Sami Aydın, doğum 10 Ocak 1969. Kimliği 2005’ten beri yenilenmemiş; o yıldan sonra adına tek bir resmî kayıt yok.', 'dusunme'],
    [0, 'Yirmi yıl kayıt dışı bir hayat… Not al. Önce bu sabahı çözelim: fişte 07:24, Keskin Bakkal.', 'ciddi'],
  ],
  // V4.1: mekân girişleri en çok iki kutu; tam metin *_tam alanında (seslendirme altyazısı için korunur)
  avlu: [
    ['mkeskin', 'Arka avlumda ne arıyorsunuz? Bu sabah buraya kimse gelmedi. Sami Abi için mi? Zaten içerdi, herkes bilir.', 'endise'],
    [3, 'İçki teorisini en yüksek sesle o savunuyor. Kanıt değil; ama not edelim.', 'dusunme'],
  ],
  avlu_tam: [
    ['mkeskin', 'Arka avlumda ne arıyorsunuz? Bu sabah buraya kimse gelmedi.', 'endise'],
    [1, 'Adli inceleme. Lütfen kapıdan uzak durun.', 'ciddi'],
    ['mkeskin', 'Sami Abi için mi? Yazık… Zaten içerdi, herkes bilir. Bir gün böyle olacaktı.', 'endise'],
    [3, 'İçki teorisini en yüksek sesle o savunuyor. Bu bir kanıt değil; ama not edelim. Bakalım deliller ne diyecek.', 'dusunme'],
  ],
  esik: [
    [1, 'İz koyu ve köşeye sinmiş; yağmur seyreltmiş. Örnek alıyorum.', 'ciddi'],
    [1, 'Bunun neyin izi olduğunu, kurbandaki yarayla karşılaştırınca sen söyleyeceksin.', 'dusunme'],
  ],
  izler: [[1, 'İki paralel, sığ çizgi; yönü geçide doğru. Bunları neyin bıraktığını düşün.', 'ciddi']],
  takvim: [[3, '18 Mart daire içinde: “görüşme”. Bugün.', 'dusunme']],
  rauf_anahtar: [
    [4, '“H.H. B-7”… Hamam Han. Galata’nın yukarısında, Şahkulu’na inen yokuşta. Bodrumundaki depolar eskiden matbaalara kiralanırdı.', 'dusunme'],
    [4, 'Hanın yöneticisi eski bir tanıdık. Kira defterleri hâlâ elle tutulur, bir bakayım.', 'notr'],
    [4, 'B-7’de bekçi olarak Sami kalıyormuş. Kirası her ay elden, nakit ödeniyor; defterde “N. Aksoy” yazıyor. Depo açık; anahtar sende.', 'ciddi'],
    [0, 'Nermin Aksoy… Sami’yi bulan komşu. Bunu ona sormamız gerekecek.', 'dusunme'],
  ],
  depo: [
    [1, 'Burada yaşamış… Battaniyesi askerî düzende katlanmış, klasörler renklerine göre dizilmiş.', 'endise'],
    [3, 'İnsanın odası, kim olduğunu anlatır. Acele etme.', 'dusunme'],
  ],
  depo_tam: [
    [4, 'Hamam Han’ın bodrumu. Eskiden matbaaların kâğıt deposuydu.', 'dusunme'],
    [1, 'Burada yaşamış… Bak, battaniyesi askerî düzende katlanmış. Klasörler renklerine göre dizilmiş.', 'endise'],
    [3, 'İnsanın odası, kim olduğunu anlatır. Acele etme.', 'dusunme'],
  ],
  depo_secim: [['oyuncu', 'Eşyalarına dikkatle dokunacağım. Ailesine teslim edilecekler.', 'notr'], [3, 'Doğru. Delil topluyoruz; ama bir hayatın içindeyiz.', 'gulumseme']],
  defter: [[2, 'Emanet defteri! 42.500 emanet, üç kısmi iade… ve en altta bugünün tarihi: “18.03.2026 · görüşme”. Sami bu sabah Murat’la hesap görüşmesine gidiyormuş.', 'sasirma']],
  mektup: [[3, 'Gönderilmemiş bir mektup; pulu var, posta damgası yok. “Senin için biriktirdiğim emanet parayı geri alıp yanına gelmek istiyorum.”', 'dusunme'], [3, 'Pul var, damga yok. Bu sabah göndermeyi düşünüyormuş.', 'endise']],
  arsiv: [
    [1, 'Bu sayfa diğerlerinden farklı. Eski bir şirket tutanağı; “imha edildi” satırı karalanmış.', 'dusunme'],
    [2, 'Altında “Etmedim. S.A.” yazıyor. Sami bir şeyi yok etmemiş; saklamış.', 'sasirma'],
    [0, 'Not al, dosyaya koy. Bu sabahki ölümle bir bağı görünmüyor; odağımız bugün.', 'ciddi'],
  ],
  kimlik: [
    [2, 'Saraçoğlu Ticaret A.Ş.… 2005’te tasfiye edilmiş. Sami 1994’ten kapanışa kadar muhasebe arşivinde çalışmış. Şirket kapanınca izi kaybolmuş; kimliğinin yenilenmediği yıl da 2005.', 'dusunme'],
    [2, 'Bunun bu sabahla bir ilgisi var mı, bilmiyorum. Ama bir adam yirmi yıl boyunca bu kartı saklamış.', 'endise'],
  ],
  lab_ilk: [[1, 'Aldım. Analiz sürerken boş durma: tanıklarla konuş, avluya bak. Hazır olunca haber veririm.', 'gulumseme']],
  atlas_ilk: [[2, 'Hoş geldin! Burada gizli sistemlere sızmıyoruz; elimizdeki belgeleri ve izinle aldığımız kayıtları inceliyoruz. Bir şey getirdiysen masaya bırak.', 'gulumseme']],
  idil_ilk: [[3, 'Burada konuşacağız. Bir ifade delille çelişiyorsa “delil göster” de. Sinirlenen ya da ağlayan biri suçlu değildir; tavır kanıt değildir.', 'dusunme']],
  p1: [
    [2, 'Bir emanet senedi! “Sami Aydın’dan bugüne dek elden toplam 42.500 TL emaneten teslim aldım… Beyoğlu, 21.01.2026. Teslim alan: Murat Keskin.”', 'sasirma'],
    [0, 'Sami bunu göğsüne bastırarak taşıyormuş; parçaları bakkalın arka avlusunda çıktı. Atlas, Murat’ın hesap dökümünü iste.', 'ciddi'],
  ],
  p2: [
    [1, 'B örneği: Murat Keskin’in iş önlüğü. Renk, dokuma, dikiş ve toz birebir.', 'ciddi'],
    [3, 'Önlük her gün o dükkânda. Bu eşleşme önemli ama tek başına yetmez; neden Sami’nin düğmesinde olduğunu açıklamalıyız.', 'dusunme'],
  ],
  p3: [
    [2, 'Senet 42.500. Üç iadeyle 12.500 dönmüş; kalan 30.000. Murat “kapandı” diyor ama defter, senet ve banka aynı şeyi söylüyor.', 'ciddi'],
    [2, 'Senetten bir gün sonra Murat’ın hesabına tam 42.500 TL nakit yatmış, ertesi gün toptancıya gitmiş. 17 Mart akşamı hesabı eksideymiş.', 'ciddi'],
    [0, 'Sami bu sabah kalan 30.000’i istedi. Murat’ta para yoktu. İşte neden.', 'ciddi'],
  ],
  p4: [[3, 'İki çelişki, ikisi de delille destekli. Murat bu sabah hem dükkândaydı hem de Sami’yle arka avluda karşılaştı.', 'ciddi']],
  p5: [
    [2, 'Zaman çizelgesi oturdu. 07:50 Sami arka avluda; 08:05 Murat avlu kapısında, önlüksüz; 08:15 Nermin cesedi buluyor. Emre o saatlerde Çukurcuma’da.', 'ciddi'],
    [0, 'Gerçeklik Panosu’na geçelim. Teorini kur; ben değerlendireceğim.', 'notr'],
  ],
  pano_dogru: [[0, 'Sorumlu kişi, neden ve birbirini destekleyen üç ayrı türde delil. Bu teori sağlam. Murat Keskin’i sorgu odasına getirin.', 'ciddi']],
  pano_eksik: [[0, 'Yön doğru ama bu hâliyle dosya mahkemede dağılır. Tek tür delille bir insanı suçlayamayız: fiziksel, mali ve zaman ya da ifade delillerinin birbirini desteklemesi gerekir.', 'ciddi']],
  pano_nermin: [[3, 'Nermin Hanım bir şey sakladı, evet. Ama sakladığı şey Sami’ye yaptığı iyilikti. Hangi delil onu bu sabah o avluya koyuyor?', 'dusunme'], [0, 'Teori tutmuyor. Nermin Aksoy’la ilgili ifadeleri ve delilleri yeniden gözden geçir.', 'ciddi']],
  pano_emre: [[2, 'Emre’nin mazereti var: 07:41 ile 08:40 arası Çukurcuma’daki dükkânında. Kamera ve kart kaydı.', 'ciddi'], [0, 'Eşyaları satması ayıp, cinayet değil. Emre Duman’la ilgili ifadeleri ve delilleri yeniden gözden geçir.', 'ciddi']],
  pano_kaza: [[1, 'Kaza mı? Şişeden içilmemiş, kanında alkol yok, beden taşınmış. Kaza kendi sahnesini kurmaz.', 'ciddi']],
  pano_neden_madde: [[1, 'Madde kullanımı teorisini laboratuvar çürüttü. Neden bu olamaz.', 'ciddi']],
  pano_neden_esya: [[3, 'Satılan eşyalar, Emre ile Sami arasındaki bir kavgaydı ve dün akşam 20:40’taydı. Sorumlu kişiyle nedenin aynı hikâyeyi anlatması gerekir.', 'dusunme']],
  pano_neden_sirket: [[0, 'O belge ilginç ama bu sabahki olayla bir bağı yok. Kanıtlar bize başka bir neden gösteriyor.', 'ciddi']],
  pano_ilgisiz: [[3, 'Bu delil Sami’nin hayatını anlatıyor; ama Murat’ın bu sabah ne yaptığını değil. Panodan çıkar.', 'dusunme']],
  // Son sorgu: oyuncu dört soruya delillerle cevap verir; sonra itiraf, hüküm ve açıklamalar gelir.
  sorgu_giris: [
    [0, 'Murat Keskin. Bu sabah olanları önce biz anlatacağız.', 'ciddi'],
    [3, 'İlk ifadenizde iki şeyi inkâr ettiniz: Sami’yle bu sabah görüşmediğinizi ve emanetin kapandığını. İkisi de çöktü. Fiş, Ece’nin ifadesi, senet ve Sami’nin defteri.', 'ciddi'],
  ],
  itiraf: [
    ['mkeskin', 'Parayı istedi. Kalanın hepsini, bu sabah. “Bugün Elif’e gidiyorum” dedi. Yoktu bende; ocakta toptancıya gitmişti.', 'endise'],
    ['mkeskin', 'Senedi yüzüme salladı, “herkese göstereceğim” dedi. Elinden çekip yırttım. Yakama yapıştı… İttim. Yalnızca ittim. Eşiğe düştü, kalkmadı.', 'endise'],
    ['mkeskin', 'Kimse görmesin diye geçitten merdivene çektim. Rafımdan bir şişe aldım, paltosuna döktüm, yanına koydum. Kâğıtları oluğa tıktım. Önlük yırtılmıştı; çıkarıp çöpe attım, yedeğini giydim.', 'endise'],
    [0, 'Savcılık arama izni verdi. Avludaki çöp poşetinden yırtık önlüğünüz çıktı; Sami’nin düğmesindeki parça yırtığa birebir oturuyor.', 'ciddi'],
    [0, 'Yardım çağırmak yerine onu yirmi adım sürüklediniz, sahneyi kurdunuz ve herkese “içerdi” dediniz. Bu panik değil Murat Bey; bu bir adamı ikinci kez yok saymak.', 'ciddi'],
    [0, 'Murat Keskin, Sami Aydın’ın ölümüne neden olmaktan ve delilleri karartmaktan gözaltına alınıyorsunuz.', 'ciddi'],
  ],
  aciklama: [
    [3, 'Hasan Efendi bağırışı duyunca Emre’yi suçladı; dün akşamki kavga aklında kalmıştı. Oysa çarpan kapı bakkalın arka kapısıydı.', 'dusunme'],
    [2, 'Emre, Sami’nin emanet eşyalarını satmış; ayıp ama cinayet değil. Daktiloyu koleksiyoncudan geri alıp Elif’e teslim edecek.', 'notr'],
    [3, 'Nermin Hanım’ın sakladığı, Sami’ye yaptığı iyilikti: deponun kirası ve dün akşamki telefon. Kocasından ve mahalleden çekindi; bir de ölümüne kendisinin yol açtığını sandı.', 'endise'],
    [1, 'Ece’nin parkası aynı renkteydi ama dokuması başka. Renk tek başına delil değildir.', 'notr'],
    [3, 'Ece onu merdivenin dibinde gördü ve sarhoş sandı. Devriye de öyle sandı. Murat’ın kurduğu sahne buna dayanıyordu.', 'endise'],
    [3, 'Elif’e ve Nermin Hanım’a haber vermek bize düşüyor. Mektubu da götürelim; babasının ona yazdığı son şey.', 'endise'],
  ],
  rauf_final: [
    [0, 'İyi iş çıkardın. Dosyayı kapatmadan önce depodaki belgeleri arşive işleyelim.', 'gulumseme'],
    [2, 'Rauf Abi? İyi misin?', 'endise'],
    [4, 'Bu belgeyi nerede buldunuz?', 'sasirma'],
    ['oyuncu', 'Sami’nin kaldığı depoda.', 'notr'],
    [4, 'Sami Aydın... Demek hâlâ hayattaymış.', 'dusunme'],
    [0, 'Rauf, sen bu adamı tanıyor muydun?', 'ciddi'],
    [4, 'Yirmi yıl önce kapatılan bir dosya vardı. Bazı şeylerin kapandığını sanırsın Demir...', 'dusunme'],
  ],
  ipucu_bos: [[0, 'Şu an yapılacak bir şey kalmadı. Dosyayı tablette gözden geçirebilirsin.', 'notr']],
  zorla: [[3, 'Bu kişiyi suçlamak için elimizde yeterli delil yok. Önce ifadeleri delillerle karşılaştıralım.', 'dusunme']],
};
const ENDING = 'Bazı dosyalar kapanmaz. Sadece unutulur.';

// ---------------------------------------------------------------------------
// SON SORGU: gerekçeli hüküm. Yanlış cevap gerçeği değiştirmez; geri bildirim verir, oyuncu yeniden seçer.
// ---------------------------------------------------------------------------
const FINAL_Q = [
  { id: 'yer', t: 'Sami nerede düştü?', o: [['merdiven', 'Asmalı Merdiven’de, bulunduğu yerde'], ['avlu', 'Keskin Bakkal’ın arka avlusunda, taş eşikte'], ['depo', 'Hamam Han’daki deposunda']], a: 'avlu',
    ok: [[1, 'Eşikteki iz yarayla uyumlu; avludan geçide sürükleme izleri var; bulunduğu sahanlık tertemiz. Sami avluda düştü, merdivene sonradan taşındı.', 'ciddi']],
    no: 'Defne: “Bulunduğu sahanlıkta ne kan var ne sürtünme izi. Eşiğe ve çamurdaki izlere yeniden bak.”' },
  { id: 'nasil', t: 'Ölüm nasıl oldu? Ayrı bir silah var mı?', o: [['sise', 'Rakı şişesiyle başına vuruldu'], ['itme', 'Tartışmada itildi, başını taş eşiğe çarptı; ayrı bir silah yok'], ['alkol', 'Sarhoşken kendi düştü']], a: 'itme',
    ok: [[1, 'Adli tıp: başın arkasında köşeli taş yüzeye çarpmaya bağlı künt travma. Şişede darbe izi yok, kanda alkol yok. Silah diye bir şey yok; eşiğin kendisi.', 'ciddi']],
    no: 'Defne: “Adli tıp ön raporunu yeniden oku: kanda alkol yok, yara köşeli taş bir yüzeyle uyumlu.”' },
  { id: 'sise', t: 'Şişe neden oradaydı?', o: [['sami', 'Sami o sabah içmişti'], ['murat', 'Sahne kurulmuştu: Keskin Bakkal etiketli şişe, içilmemiş, içki paltoya dökülmüş'], ['emre', 'Emre gece bırakmıştı']], a: 'murat',
    ok: [[0, 'Şişe içilmemiş, paltoya dökülmüş; etiketi sizin dükkânınızın. Herkes “sarhoştu” desin diye koydunuz. Avluda da ilk sözünüz “içerdi” oldu.', 'ciddi']],
    no: 'İdil: “Şişenin etiketine ve laboratuvar sonucuna bak. Kim bundan çıkar sağlar?”' },
  { id: 'neden', t: 'Sami bu sabah Murat’a neden gitti?', o: [['para', 'Kalan 30.000 TL emanetini alıp kızı Elif’e gitmek için'], ['esya', 'Emre’ye sattırılan eşyalarını geri istemek için'], ['ekmek', 'Yalnızca alışveriş için']], a: 'para',
    ok: [[3, 'Takvimde ve defterde bugünün tarihi: “görüşme”. Mektupta: “Emanet parayı geri alıp yanına gelmek istiyorum.” Sami kızına gitmek için parasını istedi; Murat’ta para yoktu.', 'endise']],
    no: 'İdil: “Takvim, defter ve mektup aynı günü gösteriyor. O gün ne için ayrılmıştı?”' },
];

// Bölüm sonu dosya özeti: gerçekte ne oldu, yanıltıcı deliller ne anlama geliyordu, bilerek açık bırakılanlar
const SUMMARY = {
  olay: [
    ['21.01.2026', 'Nermin’in bulduğu adresle Elif’e gitmeye karar veren Sami, yıllardır Murat’a elden bıraktığı birikimi için senet ister. Murat 42.500 TL’lik emanet senedini imzalar; ertesi gün bu nakdi kendi hesabına yatırır, bir gün sonra toptancı borcuna verir.'],
    ['28.01 – 10.03', 'Sami yol hazırlığı için parasını ister; Murat oyalar, üç kez ATM’den çekip kısmi iade yapar: 5.000 + 2.500 + 5.000. Kalan 30.000 TL için 18 Mart sabahına söz verir (takvimdeki “18 · görüşme”).'],
    ['17.03 · 19:30', 'Nermin, Sami’yi telefonda kızıyla konuşturur. Yirmi bir yıl sonra ilk konuşma.'],
    ['17.03 · 20:40', 'Sami, emanet bıraktığı daktiloyu Emre’den geri ister; Emre onu satmıştır. Tartışırlar.'],
    ['18.03 · 07:24', 'Sami Keskin Bakkal’dan kedi maması alır; fişi Murat keser.'],
    ['07:35', 'Sami kedileri besler, Hasan’a “Murat’la hesabı kapatacağız” der.'],
    ['07:50', 'Sami senetle arka avluya girer. Tartışma büyür; Murat senedi yırtar, Sami onun yakasına yapışır, Murat iter. Sami başını taş eşiğe çarpar.'],
    ['07:55 – 08:03', 'Murat bedeni geçitten merdivenin dibine sürükler; önlüğünden bir parça Sami’nin düğmesine takılır. Rafından bir şişe alıp paltoya döker, kâğıtları oluğa tıkar, yırtık önlüğü çöpe atar.'],
    ['08:05', 'Ece, Murat’ı avlu kapısında önlüksüz görür; merdivenin dibindeki adamı sarhoş sanar.'],
    ['08:15', 'Nermin, Sami’yi bulur ve 112’yi arar. Devriye şişeye bakıp “madde kullanımı” yazar.'],
  ],
  yaniltici: [
    ['Rakı şişesi', 'Murat koydu. İçilmemiş, paltoya dökülmüş; etiketi Keskin Bakkal’ın; kanda alkol yok.'],
    ['Hasan’ın “Emre’ydi” sözü', 'Hasan yalnızca sesi duydu; dün akşamki kavga yüzünden Emre sandı. Çarpan kapı bakkalın arka kapısıydı.'],
    ['Emre’nin inkârı ve raftaki boşluk', 'Emre emanet eşyaları sattığı için yalan söyledi; olay saatinde kendi dükkânındaydı (kamera ve kart kaydı).'],
    ['Nermin’in inkârı ve kira kaydı', 'Nermin deponun kirasını ve dünkü telefonu kocasından ve mahalleden sakladı; Sami’nin ölümüne kendisinin yol açtığını sandı.'],
    ['Ece’nin haki parkası (örnek C)', 'Renk aynı, dokuma çapraz, dikiş yeşil, toz yok. Renk tek başına eşleşme değildir.'],
    ['Murat’ın “içerdi” sözleri', 'Kurduğu sahneyi desteklemek içindi. Sami’yi tanıyanlar onun içki içmediğini söyledi.'],
    ['Kedi kapları', 'Sami’nin her sabahki alışkanlığı. Herkes onu orada görmeye alışkındı; Murat bedeni bu yüzden merdivene taşıdı.'],
  ],
  acik: [
    'Sami 2005’te neden ailesini bıraktı ve neden yirmi yıl kayıt dışı yaşadı?',
    'Saraçoğlu Ticaret’in Dosya 117’sinde ne vardı ve Sami onu neden imha etmedi?',
    'Rauf, Sami Aydın’ı nereden tanıyor?',
  ],
};

// ---------------------------------------------------------------------------
// BULMACA VERİLERİ
// ---------------------------------------------------------------------------
// 1) Senet (3 sütun × 2 satır; parça i: satır = i/3, sütun = i%3). Parçalar karışık gelir, döndürme yok.
const SENET = {
  head: 'EMANET SENEDİ',
  body: 'Sami Aydın’dan, bugüne dek elden toplam 42.500 TL (kırk iki bin beş yüz Türk lirası) emaneten teslim aldım. Kendisi istediğinde tamamını geri ödeyeceğim. Geri ödenenler Sami’nin defterindedir.',
  place: 'Beyoğlu, 21.01.2026', sign: 'Teslim alan: Murat Keskin',
};
// 2) Kumaş örnekleri (V4.4: Bölüm 01'de üç seçenek; Nermin'in yün şalı çıkarıldı)
const FABRICS = [
  { id: 'A', who: 'Emre Duman · kadife ceket', renk: 'Koyu kahverengi', dokuma: 'Fitilli (dikey kabarık çizgiler)', dikis: 'Kahverengi', toz: 'Yok', css: 'kadife' },
  { id: 'C', who: 'Murat Keskin · iş önlüğü', renk: 'Haki', dokuma: 'Sık bezayağı (küçük kareler)', dikis: 'Kahverengi', toz: 'Beyaz toz (un, şeker)', css: 'kanvas', match: true },
  { id: 'D', who: 'Ece Acar · parka', renk: 'Haki', dokuma: 'Çapraz dokuma (eğik çizgiler)', dikis: 'Yeşil', toz: 'Yok', css: 'parka' },
];
const FABRIC_REF = { renk: 'Haki', dokuma: 'Sık bezayağı (küçük kareler)', dikis: 'Kahverengi', toz: 'Beyaz toz (un, şeker)', css: 'kanvas' };
const FABRIC_WHY = {
  A: 'Renk ve dokuma tutmuyor: fitilli kadifenin kabarık dikey çizgileri referansta yok.',
  B: 'Yün örgü; ne renk ne dokuma tutuyor.',
  D: 'Renk aynı ama dokuma çapraz; referanstaki küçük kareler yok, dikiş yeşil, toz da yok. Renk tek başına yetmez.',
};
// 3) Emanet defteri (görseldeki satırların birebir aynısı) ve Murat’ın hesap dökümü
const LEDGER = [
  ['21.01.2026', 'Emanet toplamı (senet)', 42500, 'in'],
  ['28.01.2026', 'Kısmi iade', 5000, 'out'],
  ['12.02.2026', 'Kısmi iade', 2500, 'out'],
  ['10.03.2026', 'Kısmi iade', 5000, 'out'],
  ['18.03.2026', 'Görüşme', 0, 'note'],
];
const BANK = [
  ['15.01.2026', 'Dükkân kirası', -9000],
  ['22.01.2026', 'Nakit yatırma (şube)', 42500, true],
  ['23.01.2026', 'Havale: Yıldız Toptan Gıda · “eski borç kapama”', -38000],
  ['28.01.2026', 'ATM nakit çekme', -5000],
  ['12.02.2026', 'ATM nakit çekme', -2500],
  ['10.03.2026', 'ATM nakit çekme', -5000],
];
const BANK_NOTE = '17.03.2026 gün sonu bakiye: −2.340 TL';
const MONEY = { opts: [37500, 30000, 12500], iade: 12500, kalan: 30000, row: 1 };
// 4) Çelişen ifadeler
const P4 = {
  left: { who: 'mkeskin', lines: [['M1', 'Sami’yi tanırım; arada ekmek verirdim.'], ['M2', 'Kepengi sekiz buçukta açtım; ondan önce aşağı inmedim.'], ['M3', 'Sami bu sabah arka avluma hiç gelmedi; onunla görüşmedim.'], ['M4', 'Emanet konusu çoktan kapanmıştı.']] },
  right: { who: 'ece', lines: [['E1', 'Karaköy’den 07:45 tramvayıyla geldim.'], ['E2', 'Sami bakkalın geçidinden arka avluya girdi.'], ['E3', 'Avludan iki erkeğin tartıştığını duydum.'], ['E4', 'Sekizi beş geçe Murat Bey’i avlu kapısında gördüm.'], ['E5', 'Merdivenin başında annemle telefonda konuştum.']] },
  pairs: [{ l: 'M3', r: ['E2', 'E3'], ev: ['belge', 'anahtar'] }, { l: 'M2', r: ['E4'], ev: ['cuzdan'] }],
};
// 5) Kronoloji (doğru sıra)
const CHRONO = [
  ['k1', 'Nermin, Sami’yi telefonda kızı Elif’le konuşturur.', 'Nermin · telefon kaydı', '17.03 · 19:30'],
  ['k2', 'Sami ile Emre, satılan eşyalar yüzünden sokakta tartışır.', 'Hasan', '17.03 · 20:40'],
  ['k3', 'Sami, Keskin Bakkal’dan kedi maması alır; fişi Murat keser.', 'Cüzdandaki fiş', '18.03 · 07:24'],
  ['k4', 'Sami kedileri besler; Hasan’a “Murat’la hesabı kapatacağız” der.', 'Hasan', '07:35'],
  ['k5', 'Ece, Sami’nin bakkalın arka avlusuna girdiğini görür; tartışma duyulur.', 'Ece', '07:50'],
  ['k6', 'Ece, Murat’ı önlüksüz ve ıslak hâlde avlu kapısında görür.', 'Ece · arama kaydı', '08:05'],
  ['k7', 'Nermin, Sami’yi merdivenin dibinde bulur ve yardım çağırır.', 'Nermin · 112 kaydı', '08:15'],
];
// V4.4 (Bölüm 01): bulmacada yalnız bu sabahın dört olayı sıralanır; tam çizelge (önceki akşam dahil) çözümden sonra tablette görünür
const CHRONO_PUZ = ['k3', 'k5', 'k6', 'k7'];
// Kronoloji kartında "incele": kartın kaynağı (görüşme cevabı ya da gözlem). Oyuncu duymadıysa içerik gösterilmez.
const CHRONO_SRC = { k1: ['q:nermin.n2'], k2: ['q:hasan.h2'], k3: ['o:fis0724'], k4: ['q:hasan.h1'], k5: ['q:ece.c2', 'q:ece.c4'], k6: ['q:ece.c5'], k7: ['q:nermin.n1'] };

// ---------------------------------------------------------------------------
// GERÇEKLİK PANOSU
// ---------------------------------------------------------------------------
const BOARD = {
  people: [['mkeskin', 'Murat Keskin'], ['nermin', 'Nermin Aksoy'], ['emre', 'Emre Duman'], ['kaza', 'Kimse: kaza']],
  motives: [
    ['madde', 'Madde kullanımı sonucu kaza'],
    ['esya', 'Satılan eşyalar yüzünden çıkan kavga'],
    ['emanet', 'Emanet paranın izinsiz kullanılması ve geri istenmesi'],
    ['sirket', 'Eski şirketin arşiv belgesi'],
  ],
  // Aşamalı: neden kartı, koşullarından biri bilinince panoya gelir (madde: başlangıçtaki söylenti)
  motiveOpen: { madde: [], esya: ['defterListe', 'rafBosluk', 'met:emre'], emanet: ['p1', 'p3', 'F1', 'mektup'], sirket: ['ev:arsiv'] },
  answer: { person: 'mkeskin', motive: 'emanet', cats: ['fiziksel', 'mali', 'zaman'] },
  catName: { fiziksel: 'Fiziksel', mali: 'Mali', zaman: 'Zaman / ifade' },
};

// İpuçları (bu bölümde ücretsiz ve öğretici)
const PHINT = {
  p1: ['Yazı satırlarının bir parçadan ötekine devam ettiği kenarları eşle.', 'Üst sırada başlık ve metnin başı, alt sırada tarih, yer ve imza var. Başlık üst satırın ortasından başlıyor.', 'Seçili parçanın gideceği yuva bir an parlıyor. Önce köşeleri, sonra ortaları yerleştir.'],
  p2: ['Renk tek başına yetmez; dokumaya, dikişe ve liflerdeki toza bak.', 'Referansta dokuma küçük kareler oluşturuyor (bezayağı). Eğik çizgiler başka bir dokuma.', 'Referansla dört özelliği tek tek karşılaştır: renk, dokuma, dikiş rengi, liflerdeki toz. Dördü birden tutan tek bir örnek var.'],
  p3: ['Senetteki toplamdan defterdeki kısmi iadeleri çıkar.', 'Defterde “iade” yazan satırları topla; senetteki tutardan çıkar. Dökümde senetteki tutarın aynısını ara.', 'Aradığın döküm satırı senetten hemen sonraki günlerde ve tutarı senetle kuruşu kuruşuna aynı.'],
  p4: ['Önce Murat’ın kontrol edilebilir bir iddiasını seç: bir saat ya da bir yer.', 'Saat iddiası için cüzdandakilere, yer iddiası için avluda bulduklarına bak.', 'Zihin’de Murat’ın ifadesini seç, sonra o saati ya da o yeri gösteren bilgi kartını seç.'],
  p5: ['Dört olayın hepsi 18 Mart sabahı. Saati yazılı olan fişten başla.', 'Sami avluya girmeden önce bakkaldan alışveriş yapıyor. Ece önce Sami’yi, sonra Murat’ı görüyor.', 'Sıra fişle başlar, Nermin’in Sami’yi bulmasıyla biter. Ortadaki iki kart Ece’nin gördükleri: önce Sami avluya girer, sonra Murat kapıda görünür.'],
  board: ['Önce sorumlu kişiyi seç: kimin o saatte avluda olduğu, parayı kullandığı ve önlüğü delillerle gösteriliyor?', 'Neden, Sami’nin bu sabah ne istediğiyle ilgili. Mektubu ve para hesabını hatırla.', 'Destek için üç türden birer kart: fiziksel (kumaş eşleşmesi, adli tıp raporu ya da sahnelenmiş şişe), mali (senet, defter ya da para hesabı), zaman/ifade (cüzdan fişi, eski anahtar, çelişki ya da kronoloji).'],
};


// ---------------------------------------------------------------------------
// v4 · SAHNE İÇİ ETKİLEŞİMLER (X), GÖZLEMLER (OBS) VE ANALİTİK ZİHİN (MIND)
// Her adım oyuncunun kendi eliyle yaptığı bir iştir; bulgu yalnızca adım tamamlanınca gelir.
// kind: look (bak/dokun) · drag (sürükle-aç/kaldır) · rotate (çevir) · tool (büyüteç/uv ile tara)
//       take (çantaya al) · search (karıştırarak ara) · use (çantadan nesne kullan) · code (şifre) · choose (çıkarım seçimi)
// ---------------------------------------------------------------------------
const OBS = {
  fis0724: { name: 'Bakkal fişi 07:24', text: 'KESKİN BAKKAL · 18.03.2026 · 07:24 · Kedi maması · 45,00 TL. Fişi kasada Murat kesmiş.', cat: 'zaman', time: '07:24' },
  kimlik2005: { name: 'Süresi dolmuş nüfus cüzdanı', text: 'Sami Aydın, d. 10.01.1969. Fotoğraf yirmi yıllık; 2005’ten beri yenilenmemiş.', cat: 'notr' },
  fotoArka: { name: 'Fotoğrafın arkası', text: '“Elif’im doğdu · 1998 — Eminönü, 2005.” Solmuş mürekkep, Sami’nin el yazısı.', cat: 'neden' },
  ikiYazi: { name: 'İkinci el yazısı', text: 'Fotoğrafın arkasındaki İzmir numarası yeni mürekkeple ve başka bir el yazısıyla eklenmiş. Numarayı Sami yazmamış.', cat: 'neden' },
  siseEtiket: { name: 'Şişenin etiketi', text: 'Şişenin arkasında el yazısıyla fiyat etiketi: “KESKİN BKL.”', cat: 'fiziksel' },
  siseIz: { name: 'Silinmiş şişe', text: 'Camda tek bir parmak izi yok; boynu silinmiş. İçki ağızda değil, paltonun önünde.', cat: 'fiziksel' },
  merdivenKan: { name: 'Temiz basamak', text: 'Bu taramada belirgin bir iz saptanmadı. Başın yattığı basamakta kan ya da sürtünme izi görünmüyor; yosun bozulmamış.', cat: 'fiziksel' },
  kumasDugme: { name: 'Düğmeye takılı kumaş', text: 'Paltonun düğmesine haki bir kumaş parçası takılmış; paltonun kendi kumaşı değil.', cat: 'fiziksel' },
  esikUV: { name: 'Eşikte silinmiş iz', text: 'UV altında eşiğin köşesinde silinmiş, koyu bir leke parlıyor. Organik olabilir; ne olduğunu laboratuvar söyler.', cat: 'fiziksel' },
  izler: { name: 'Sürükleme izleri', text: 'Çamurda geçide doğru iki paralel, sığ çizgi: iki topuk aynı anda sürüklenmiş gibi.', cat: 'fiziksel' },
  etiketHH: { name: 'Anahtar etiketi', text: 'Karton etikette solmuş harfler: “H.H. B-7”.', cat: 'zaman' },
  takvim18: { name: 'Takvimde 18 Mart', text: 'Bakkal takvimi, Mart 2026: 18 Mart daire içinde, altında “18 · görüşme”.', cat: 'zaman' },
  rafBosluk: { name: 'Raftaki boşluk', text: 'Rafın ortasında tozda dikdörtgen, temiz bir iz: radyo boyutunda bir şey yakın zamanda kaldırılmış.', cat: 'notr' },
  defterListe: { name: 'Defterin arka kapağı', text: '“Emre’ye bıraktıklarım: radyo, daktilo, kışlık palto.”', cat: 'notr' },
  makbuzYazi: { name: 'Kira makbuzları', text: 'Hamam Han kira defteri, B-7: her ay 1.500 TL, elden. Makbuzlarda “N. Aksoy” imzası ve el yazısıyla yazılmış tarihler.', cat: 'neden' },
  yaziEslesme: { name: 'El yazısı eşleşti', text: 'Fotoğrafın arkasındaki numara ile kira makbuzlarındaki yazı aynı elden çıkmış: Nermin Aksoy.', cat: 'neden' },
  cam0741: { name: 'Kamera 07:41', text: 'Çukurcuma, Emre’nin dükkânının kapı kamerası: 07:41’de kepengi açıp içeri giriyor.', cat: 'zaman', time: '07:41' },
  pos0758: { name: 'Kart kaydı 07:58', text: 'Dükkânın POS kaydı: 07:58’de 350 TL kartlı satış; fişi Emre kesmiş.', cat: 'zaman', time: '07:58' },
  // Uzmanlık ek gözlemleri (isteğe bağlı: sayaçlara, çelişkilere ve çözüme bağlı değil)
  onTest: { name: 'Saha ön testi', text: 'Reaktif damlası lekede hemen renk verdi: büyük olasılıkla kan. Kime ait olduğunu ve nasıl oluştuğunu laboratuvar söyler.', cat: 'fiziksel', opt: true },
  fotoDamga: { name: 'Fotoğraf kâğıdının damgası', text: 'Kenarda eski bir stüdyo baskı damgası var; kâğıt yıllanmış. Arkadaki numaranın mürekkebi ise kâğıttan çok daha yeni.', cat: 'neden', opt: true },
  avluTur: { name: 'Avlunun çevresi', text: 'Avlunun iki çıkışı var: bakkalın ağır demir kapısı ve merdivene açılan dar yan geçit. Geçidin zemini merdivene doğru hafif eğimli.', cat: 'fiziksel', opt: true },
  odemeAkis: { name: 'Ödeme akışı', text: 'Ocaktan bu yana Murat’tan Sami’ye giden ödemeler küçük ve düzensiz; büyük para ise tek seferde, senedin ertesi günü hesaba girmiş.', cat: 'mali', opt: true },
  cam0840: { name: 'Kamera 08:40', text: 'Aynı kamera: Emre 08:40’ta dükkândan çıkıyor; arada arka kapı yok.', cat: 'zaman', time: '08:40' },
};
// Uzmanlık ek araştırmaları: fx anahtarı → nerede (bitmiş inceleme, mekân ya da iş) ve hangi isteğe bağlı gözlem
const SPX = {
  fieldTest: { obj: 'esik', obs: 'onTest', label: 'Saha ön testi yap', skill: 'Adli bilimler' },
  metaRead: { obj: 'ev:foto', obs: 'fotoDamga', label: 'Kâğıdın üst verisini oku', skill: 'Dijital araştırma' },
  tour: { area: 'avlu', obs: 'avluTur', label: 'Çevre turu at', skill: 'Gözlem' },
  flow: { job: 'F1', obs: 'odemeAkis', label: 'Ödeme akışını çıkar', skill: 'Finansal analiz' },
};
// Sahne nesnesi (ya da çantadaki delil, 'ev:' öneki) → etkileşim adımları
const X = {
  kurban: { steps: [
    { id: 'bak', kind: 'look', label: 'Kurbana yakından bak', victim: true },
    { id: 'cuzdan', kind: 'drag', dir: 'out', label: 'Elinin yanındaki cüzdanı çek', ev: 'cuzdan', chain: 'ev:cuzdan' },
    { id: 'dugme', kind: 'tool', tool: 'buyutec', label: 'Paltoyu büyüteçle tara', obs: 'kumasDugme', ev: 'kumas' },
  ] },
  // GDD V5 · A3: cüzdanın görünen üç parçası serbest sırada incelenir (fotoğrafın köşesi kartların ardından görünüyor)
  'ev:cuzdan': { free: true, prompt: 'Cüzdanda neler var? İstediğin sırayla bak.', steps: [
    { id: 'fis', kind: 'look', label: 'Buruşmuş fişe bak', obs: 'fis0724' },
    { id: 'kimlik', kind: 'look', label: 'Nüfus cüzdanına bak', obs: 'kimlik2005' },
    { id: 'foto', kind: 'take', drag: true, label: 'Kartların arkasındaki fotoğrafı çek', ev: 'foto', chain: 'ev:foto' },
  ] },
  'ev:foto': { steps: [
    { id: 'cevir', kind: 'rotate', label: 'Fotoğrafı çevir', obs: 'fotoArka' },
    { id: 'yazi', kind: 'tool', tool: 'buyutec', label: 'Arka yüzü büyüteçle incele', obs: 'ikiYazi' },
  ] },
  o_sise: { steps: [
    { id: 'etiket', kind: 'tool', tool: 'buyutec', label: 'Şişeyi büyüteçle tara', obs: 'siseEtiket' },
    { id: 'al', kind: 'take', label: 'Şişeyi delil torbasına koy', ev: 'sise' },
  ] },
  merdiven: { steps: [
    { id: 'tara', kind: 'tool', tool: 'uv', label: 'Basamakları UV lambasıyla tara', obs: 'merdivenKan' },
  ] },
  oluk: { steps: [
    { id: 'izgara', kind: 'drag', dir: 'up', heavy: true, label: 'Izgarayı kaldır' },
    { id: 'parca', kind: 'search', pieces: 4, label: 'Sıkışan kâğıtları topla', ev: 'belge' },
  ] },
  esik: { steps: [
    { id: 'uv', kind: 'tool', tool: 'uv', label: 'Eşiği UV lambasıyla tara', obs: 'esikUV' },
  ] },
  izler: { steps: [
    { id: 'bak', kind: 'tool', tool: 'buyutec', label: 'Çamuru büyüteçle incele', obs: 'izler' },
  ] },
  birikinti: { steps: [
    { id: 'ara', kind: 'search', stir: 900, label: 'Bulanık suyun dibini yokla', ev: 'anahtar', chain: 'ev:anahtar' },
  ] },
  'ev:anahtar': { steps: [
    { id: 'etiket', kind: 'look', label: 'Karton etikete bak', obs: 'etiketHH' },
  ] },
  kilit: { steps: [
    { id: 'ac', kind: 'use', item: 'anahtar', label: 'Kapıda paslı bir asma kilit var. Çantandan uygun olanı kilide sürükle.', wrong: 'kilide uymuyor.', ok: 'Kilit paslı ama döndü.' },
  ] },
  yatak: { steps: [
    { id: 'defter', kind: 'drag', dir: 'out', label: 'Şiltenin altındaki defteri çek', ev: 'defter', chain: 'ev:defter' },
  ] },
  'ev:defter': { steps: [
    { id: 'arka', kind: 'rotate', label: 'Defteri çevir: arka kapak', obs: 'defterListe' },
  ] },
  kutu: { steps: [
    { id: 'kimlik', kind: 'take', label: 'Yağlı kâğıdın altındaki kartı al', ev: 'kimlik' },
  ] },
  takvim: { steps: [{ id: 'bak', kind: 'look', label: 'Takvime bak', obs: 'takvim18' }] },
  radyo: { steps: [{ id: 'tara', kind: 'tool', tool: 'buyutec', label: 'Raftaki tozu büyüteçle incele', obs: 'rafBosluk' }] },
  sandik: { steps: [
    { id: 'kod', kind: 'code', len: 4, answer: '1998', label: 'Sandığın valiz kilidi', peek: { ev: 'foto', back: 'foto', btn: 'Fotoğrafın arkasına bak', near: '2005', nearTxt: '2005, fotoğrafın çekildiği yıl. Arkada Sami için daha önemli bir tarih daha var.', help: 'Sami’nin en değerli günü neydi? Fotoğrafın arkasındaki tarihlere bir daha bak.' } },
    { id: 'mektup', kind: 'take', label: 'Pullu zarfı al', ev: 'mektup' },
    { id: 'arsiv', kind: 'take', label: 'İple bağlı evrak demetini al', ev: 'arsiv' },
  ] },
};
// [EK] Rauf'un bildiği H.H. baş harfli hanlar (kurgusal). Etiket “B-7”: bodrum, depo.
const HANS = { answer: 'hamam', opts: [
  ['hamam', 'Hamam Han', 'Bodrum katı numaralı depolara bölünmüş; B koridoru bodrumda.'],
  ['husnu', 'Hacı Hüsnü Han', 'Yalnızca üst katlarda yazıhaneler var; deposu yok.'],
  ['hasir', 'Hasırcılar Han', '2019’da kapandı; kapısı mühürlü.'],
], wrong: { husnu: 'Rauf: “Hüsnü Han’da depo yok, hepsi yazıhane. Etikete bir daha bak.”', hasir: 'Rauf: “Hasırcılar’ın kapısı yıllardır mühürlü. Orada kimse kalamaz.”' } };
// Bilişim D1: Çukurcuma, Emre’nin dükkânı. V4.4: iki kamera (kapı, kasa), az ve belirgin kayıt; ikisi dikkat dağıtıcı.
// V4.4: aynı bulmacada ikinci yanlışta ekipten bir kez gelen öğretici cümle (cevap söylemez)
const TEACH = {
  p1: [4, 'Acele etme. Yazı satırlarını takip et: bir parçada yarım kalan kelime komşusunda devam ediyor.'],
  p2: [1, 'Renge kanma. Önce referanstaki dokumaya bak, sonra seçeneklerdeki dokumayla tek tek karşılaştır.'],
  p3: [3, 'Defterde “iade” yazan satırları işaretle, tablet toplar. Senetteki toplamdan onu çıkar.'],
  p4: [3, 'Önce Murat’ın bir cümlesini seç, sonra Ece’nin aynı konudan bahseden cümlesini.'],
  p5: [0, 'Saati yazılı olanları önce koy. Sonra kim kimi gördü, ona göre sırala.'],
  han: [4, 'Etikette hanın adı yarım kalmış. Kartlardaki adlarla harf harf karşılaştır.'],
  use: [1, 'Çantadaki eşyalara bak: kilide uyacak bir şey olmalı.'],
  zihin: [2, 'Bir ifadeyi, onu doğrudan sınayan bir bilgiyle eşleştir: aynı saat ya da aynı yer.'],
  el: [4, 'Harflerin ve rakamların biçimine bak: aynı el aynı şekli her seferinde aynı yazar.'] };
const CAM = { from: '07:30', to: '08:45', enter: '07:41', leave: '08:40', pos: '07:58',
  cams: {
    kapi: { name: 'KAM-1 · ÖN KAPI', ev: { '07:33': ['pass', 'Şemsiyeli biri kaldırımdan geçiyor, dükkâna bakmıyor.'], '07:41': ['enter', 'Kadife ceketli bir adam kepengi kaldırıp dükkâna giriyor.'], '08:26': ['courier', 'Bir kurye kapının önüne paket bırakıp gidiyor.'], '08:40': ['leave', 'Kadife ceketli adam dışarı çıkıyor, kepengi indirip kilitliyor.'] } },
    kasa: { name: 'KAM-2 · KASA', ev: { '07:58': ['pos', 'Kasada kartla ödeme: POS ekranında 350,00 TL. Fişi kadife ceketli adam kesiyor.'], '08:12': ['browse', 'Kapüşonlu bir müşteri vitrine bakıyor, bir şey almadan çıkıyor.'] } } },
  want: { enter: 'kapi', leave: 'kapi', pos: 'kasa' },
  hints: ['Giriş ve çıkış kapı kamerasında: kepengin kalktığı ve indiği anlara bak. Kepengi kaldıran kişinin kıyafetine dikkat et.', 'Kart satışı kapıda görünmez; üstteki düğmeyle kasa kamerasına geç.', '“Sonraki hareket” ile kayıtları tek tek gez. Yoldan geçen, kurye ve vitrine bakan müşteri dükkâna bir şey yapmıyor; kalanlar senin üç anın.'] };
CAM.marks = [...new Set(Object.values(CAM.cams).flatMap((c) => Object.keys(c.ev)))].sort();
// [EK] El yazısı karşılaştırması: fotoğrafın arkasındaki numara kimin elinden?
const HAND = { answer: 'nermin', target: '0 5 3 2  4 1 7  8 9 4 6', samples: [
  // Üçü de aynı biçimde kısa, rakamlı satır; yalnız el (font) farklı, mürekkep rengi aynı.
  ['sami', 'Mektubun zarfı · Sami Aydın', 'Karşıyaka 35 · 2026 · Elif’e'],
  ['nermin', 'Kira makbuzu · N. Aksoy', 'B-7 · 03/2026 · 1.500 TL'],
  ['murat', 'Emanet senedi · Murat Keskin', '21.01.2026 · 42.500 TL'],
], wrong: 'Harf eğimlerine ve rakamların biçimine bak: bu el yazısı numarayla aynı değil.' };
// Analitik Zihin: iddialar PEOPLE[*].q[claim] içinde; MIND.extra, her iddiayı çürüten gözlemleri ekler.
const MIND = {
  assume: {
    sarhos: { name: 'Sarhoş düştü', by: 'Devriye notu', text: '“Madde kullanımı; sarhoşken merdivenden düşmüş.”', need: ['AT'], weak: ['L2', 'siseIz', 'siseEtiket', 'merdivenKan'] },
  },
  extra: { m2: ['fis0724'], m3: ['etiketHH', 'esikUV', 'izler'], n2: ['yaziEslesme', 'fotoArka'], e4: ['defterListe', 'rafBosluk'], h3: ['cam0741', 'cam0840'], m5: [] },
  // İfade kartlarında görünen kısa alıntı (tam cevap görüşme arşivinde durur)
  claims: { h3: 'Bağıran Emre’ydi, eminim.', m2: 'Kepengi sekiz buçukta açtım; ondan önce aşağı inmedim.', m3: 'Sami bu sabah arka avluma gelmedi.', m5: 'O iş kapandı; Sami’nin bütün parasını geri verdim.', n2: 'Kimsesi yoktu; ailesinden hiç söz etmezdi.', e4: 'Bana bir şey bırakmadı.' },
  // Açık soru: gözlem, açıklayan bilgi gelene dek "açık" karttır; sonra gerçek olur. (q: oyuncuya sorulan soru, cevap değil)
  open: {
    ikiYazi: { by: 'o:yaziEslesme', q: 'Numarayı fotoğrafa kim ekledi?' },
    kumasDugme: { by: 'g:L1', q: 'Bu kumaş nereden geliyor?' },
    esikUV: { by: 'g:L2', q: 'Eşikteki silinmiş leke ne?' },
    siseIz: { by: 'g:L2', q: 'İçki gerçekten içildi mi?' },
    rafBosluk: { by: 'o:defterListe', q: 'Raftan ne kaldırıldı?' },
    takvim18: { by: 'g:mektup', q: '18 Mart’taki görüşme kiminle, ne için?' },
  },
  // Stratejik Araştırmacı: bir açık sorunun/cevapsız sorunun düşme koşulunun araştırılabileceği YER (cevap değil).
  // 'c:' koşulları (çürütülecek iddia) Zihin'de bir bilgiyle eşleştirilerek düşer.
  lead: { 'o:yaziEslesme': 'Analitik Zihin · el yazısı karşılaştırması', 'g:L1': 'Laboratuvar', 'g:L2': 'Laboratuvar', 'g:AT': 'Adli Tıp', 'o:defterListe': 'Depo',
    'g:mektup': 'Depo', 'o:makbuzYazi': 'Arşiv', 'o:cam0741': 'Bilişim', 'g:D1': 'Bilişim', 'g:F1': 'Bilişim', 'g:p1': 'Analitik Zihin', 'g:p2': 'Laboratuvar', 'g:p3': 'Bilişim' },
  // Kişi dosyaları: kesin bilinenler (bilindikçe görünür) ve henüz cevapsız sorular ([soru, düşme koşulu]). "Suçlu" kararı yoktur.
  people: {
    nermin: { sure: ['o:makbuzYazi', 'o:yaziEslesme', 'o:ikiYazi', 'o:fotoArka', 'g:mektup'], missing: [
      ['Fotoğraftaki numarayı kim yazdı?', 'o:yaziEslesme'],
      ['Sami’nin ailesi hakkında söyledikleri doğru mu?', 'c:n2'],
      ['Deponun kirasını kim, nasıl ödüyor?', 'o:makbuzYazi'],
    ] },
    emre: { sure: ['o:cam0741', 'o:pos0758', 'o:cam0840', 'g:D1', 'o:defterListe', 'o:rafBosluk'], missing: [
      ['Sabah yedi buçukla sekiz buçuk arası nerede olduğu bir kayıtla doğrulandı mı?', 'o:cam0741'],
      ['Sami’nin bıraktığı eşyalar hakkında söyledikleri doğru mu?', 'c:e4'],
      ['Hasan’ın duyduğu ses gerçekten onun muydu?', 'c:h3'],
    ] },
    mkeskin: { sure: ['o:fis0724', 'o:siseEtiket', 'o:etiketHH', 'g:p1', 'g:p2', 'g:p3', 'g:F1', 'g:L1'], missing: [
      ['Kepengi açtığını söylediği saat bir kayıtla uyuşuyor mu?', 'c:m2'],
      ['Sami bu sabah onun avlusuna girdi mi?', 'c:m3'],
      ['Emanet parasının ne kadarı geri verildi?', 'g:p3'],
      ['Hesabındaki para hareketleri ne anlatıyor?', 'g:F1'],
    ] },
  },
  // Yakın ama yanlış eşleşme: neden yetmediğini söyler, doğru kartı söylemez.
  near: {
    'm2:o:pos0758': 'Yakın, ama bu kayıt başka bir dükkâna ait. Murat’ın kendi kasasından çıkan bir kayıt ara.',
    'h3:o:pos0758': 'Doğru yöndesin, ama bu tek bir anı gösteriyor. Bağırışın duyulduğu zamanı baştan sona kapsayan bir kayıt daha güçlü olur.',
    'm3:o:merdivenKan': 'Basamak temiz; ama bu, Sami’nin avluya girip girmediğini söylemiyor. Avlunun kendisinden gelen bir iz ara.',
    'm5:g:p1': 'Senet borcun varlığını kanıtlıyor; ne kadarının geri ödendiğini değil. Ödemelerin kaydını hesaba kat.',
    'n2:o:kimlik2005': 'Kimlik Sami’nin geçmişini anlatıyor ama bir aile bağı göstermiyor. Onun birine yazdığı ya da biri için sakladığı bir şey ara.',
    'e4:o:cam0840': 'Kamera Emre’nin sabahını anlatıyor; bu ifade ise emanet eşyalarla ilgili.',
  },
  // Doğrulanmış gerçekler (laboratuvar, bilişim, çözülmüş bulmaca, belge) ve hangi ifadeyle çeliştikleri
  facts: { m5: ['p3', 'F1'], n2: ['mektup'], h3: ['D1'] },
  factText: {
    L1: ['Kumaş analizi', 'Haki pamuklu kanvas, un ve şeker tozu; iş önlüğüne benziyor.'],
    L2: ['Şişe analizi', 'İçki paltoya dökülmüş, şişeden içilmemiş; şişe silinmiş, etiket Keskin Bakkal’ın.'],
    AT: ['Adli tıp raporu', 'Kanda alkol 0,00 promil. Ölüm: köşeli taş yüzeye çarpma, ayrı silah yok; 07:45–08:15, beden sonra taşınmış.'],
    F1: ['Murat’ın hesap dökümü', '22.01: 42.500 TL nakit yatırma; ertesi gün toptancıya 38.000 TL. 17.03 bakiye eksi.'],
    D1: ['Kamera ve kart kaydı', 'Emre 07:41–08:40 arası Çukurcuma’daki dükkânında; 07:58 kartlı satış.'],
    p1: ['Emanet senedi', '21.01.2026 · 42.500 TL · Murat Keskin imzalı.'],
    p2: ['Kumaş eşleşmesi', 'Düğmedeki parça Murat’ın önlüğündeki yırtıkla eşleşti.'],
    p3: ['Kalan emanet', 'Defterdeki iadeler düşülünce Murat’ta 30.000 TL kalıyor.'],
    mektup: ['Postalanmamış mektup', '“Elif’im…” Alıcı: Elif Aydın, Karşıyaka, İzmir.'],
  },
  // Aşamalı teoriler: başta yalnız genel ihtimaller (gen) ve delil gerektirmeyen seçenekler; ayrıntılı seçenek,
  // açılış koşullarından (open) biri bilinince eklenir. Soru, `need` koşullarından biri bilinene dek görünmez.
  // Dayanak (for): oyuncunun bir teoriyi savunmak için gösterebileceği, onu destekleyen bilgiler. Doğru cevabı göstermez.
  // Koşul anahtarları: bilinen bilgi (gözlem ya da doğrulanmış gerçek), 'ev:' delil, 'met:' görüşülen kişi, 'area:' açılan bölge.
  theories: {
    yer: { fq: 'yer', against: { merdiven: ['merdivenKan', 'esikUV', 'izler', 'AT'], depo: ['merdivenKan', 'izler'] },
      gen: [['baska', 'Başka bir yerde düştü, sonra taşındı']],
      open: { merdiven: [], avlu: ['esikUV', 'izler'], depo: ['etiketHH', 'area:depo'] },
      for: { avlu: ['esikUV', 'izler', 'AT'], baska: ['merdivenKan', 'izler', 'AT'], depo: ['etiketHH'] } },
    nasil: { fq: 'nasil', against: { sise: ['AT'], alkol: ['AT'] },
      gen: [['kaza', 'Bir kazaydı'], ['biri', 'Ölümde birinin payı var']],
      open: { alkol: [], itme: ['AT', 'esikUV'], sise: ['ev:sise', 'siseIz', 'siseEtiket'] },
      for: { itme: ['AT', 'esikUV'], biri: ['izler', 'siseIz'], kaza: [] } },
    sise: { fq: 'sise', against: { sami: ['L2', 'siseIz'], emre: ['siseEtiket'] }, need: ['ev:sise', 'siseIz', 'siseEtiket'],
      gen: [],
      open: { sami: [], murat: ['L2', 'siseEtiket'], emre: ['met:emre'] },
      for: { murat: ['L2', 'siseEtiket', 'siseIz'] } },
    // zt: Zihin'deki başlık (son sorgudaki soru kişiyi adıyla anar; burada başta kimse ele verilmez)
    neden: { fq: 'neden', zt: 'Sami bu sabah ne için yola çıktı?', against: { esya: ['takvim18', 'mektup'], ekmek: ['takvim18', 'defter'] },
      gen: [['g_para', 'Parayla ilgili bir mesele'], ['g_esya', 'Eşyalarıyla ilgili bir mesele'], ['g_kisi', 'Kişisel bir mesele']],
      open: { ekmek: [], esya: ['defterListe', 'rafBosluk', 'met:emre'], para: ['p1', 'p3', 'F1', 'mektup'] },
      for: { para: ['p1', 'p3', 'F1', 'mektup', 'takvim18'], esya: ['defterListe', 'rafBosluk'], g_para: ['p1', 'F1'], g_kisi: ['fotoArka', 'mektup'], g_esya: ['defterListe', 'rafBosluk'] } },
  },
};

Object.values(MIND.theories).forEach((th) => { const q = FINAL_Q.find((x) => x.id === th.fq); th.t = q.t; th.opts = q.o; th.answer = q.a; });
// ---------------------------------------------------------------------------
// YAŞAYAN EKİP (V4.3): oyun durumuna bağlı, bir kez çıkan kısa satırlar. Oyunu durdurmaz, cevap vermez.
// Konuşmacı: 0 Demir · 1 Defne · 2 Atlas · 3 İdil · 4 Rauf. need(e): bölüm kaydı üzerinde koşul.
// Karakter kartları: cekirdek-veri.js TEAM (Demir otoriter/korumacı, Defne titiz bilim insanı, Atlas dağınık dâhi,
// İdil sakin gözlemci, Rauf eski usul arşivci).
// ---------------------------------------------------------------------------
const TEAMTALK = [
  { id: 'ilkDelil', need: (e) => e.ev.length >= 1, lines: [[1, 'İlk delil torbada. Etiketi düzgün yaz; mahkemede ilk bakılan şey etikettir.']] },
  { id: 'labBekle', need: (e) => Object.keys(e.lab).length >= 1, lines: [[1, 'Numune sırada. Sonucu bekleme; sahada yapacak işin var, laboratuvar seni çağırır.']] },
  { id: 'avlu', need: (e) => (e.areas || []).includes('avlu') || e.area === 'avlu', lines: [[0, 'Avluda acele etme. Sahne konuşur ama bir kez konuşur.']] },
  { id: 'notlar', need: (e) => (e.obs || []).length >= 4, lines: [[2, 'Bu kadar not tutuyorsun, sana bir uygulama yazayım mı?'], [1, 'Yazma Atlas. Son uygulaman laboratuvarın yazıcısını kilitledi.']] },
  { id: 'ilkSonuc', need: (e) => Object.values(e.lab).some((j) => j.read), lines: [[0, 'Sonuç bir veri. Hikâyeyi hâlâ sen kuracaksın.'], [1, 'Ve veriyi hikâyeye uydurmayacaksın.']] },
  { id: 'bilisim', need: (e) => Object.keys(e.jobs).length >= 1, lines: [[2, 'Kayıtları çekiyorum. Bu arada bana simit almayı düşünebilirsin. Düşünebilirsin diyorum, emir değil.']] },
  { id: 'ilkCeliski', need: (e) => e.contra.length >= 1, lines: [[3, 'Biri sana yalan söylediğinde öfkelenme. Neden söylediğini merak et.'], [0, 'Merak et ama tutanağa da geçir.']] },
  { id: 'mazeret', need: (e) => e.contra.length >= 2, lines: [[1, 'Mazeretleri bırak, kanıta bak.'], [3, 'Mazeret de bir veridir Defne. Neyi saklamaya çalıştığını gösterir.'], [1, 'Ölçülemeyen veri, veri değildir.']] },
  { id: 'yanlis', need: (e) => e.wrong >= 3, lines: [[0, 'Yanlış deneme ayıp değil. Aynı yanlışı ikinci kez yapmak ayıp. Bir adım geri çekil, elindekine yeniden bak.']] },
  { id: 'teori', need: (e) => !!e.mind && Object.values(e.mind.theory || {}).some(Boolean), lines: [[3, 'Bir teorin var, güzel. Şimdi onu çürütmeye çalış; ayakta kalırsa sağlamdır.'], [2, 'Ben teorilerimi hiç çürütmem.'], [1, 'Biliyoruz Atlas.']] },
  { id: 'arsiv', need: (e) => Object.keys(e.puz).length >= 2, lines: [[4, 'Bu mahallede kayıtlar hep elden tutulur evlat. Kâğıda güven, söze değil. Kâğıt da yalan söyler ama daha yavaş.']] },
  { id: 'yedi', need: (e) => e.ev.length >= 7, lines: [[4, 'Eskiden bu kadar delille üç dosya kapatırdık. Sen bir tanesini doğru kapat, yeter.']] },
  { id: 'ovgu', need: (e) => e.perf >= 65 && e.ev.length >= 5, lines: [[0, 'Defne notlarını okudu, bir şey demedi.'], [1, 'Bu benim dilimde övgüdür. Alışırsın.']] },
  { id: 'guven', need: (e) => Object.keys(e.puz).length >= 4, lines: [[3, 'Demir sana güveniyor. Bunu ona sorma, söylemez.'], [0, 'İdil.'], [3, 'Gördün mü?']] },
  { id: 'final', need: (e) => !!e.board?.person, lines: [[0, 'Bir isim koymak kolay. Arkasında durmak zor. Panoyu bir kez daha baştan oku.']] },
];
// ---------------------------------------------------------------------------
// V4.5 MİNİ OYUNLAR (isteğe bağlı; ilerlemeyi ve puanı etkilemez, ödül bir kez)
// yalan: kişinin söylediği üç söz, biri doğru değil. need: hepsi sağlanınca açılır. lie: yanlış sözün sırası.
// from: her sözün geldiği soru; söz o sorunun cevabında gerçekten geçer ve soru sorulmadan oyun açılmaz.
// av: mekânda bilmeceyle aranan beş ayrıntı (sahnedeki mevcut nesneler; delil değil).
// soru: toplanan delil ne söylüyor? Üç seçenek; a: doğru seçenek. Bulmaca cevabını önceden söylememek için
// ilgili bulmaca ya da analiz bitince açılır.
// ---------------------------------------------------------------------------
const MINI = {
  yalan: {
    mkeskin: { need: ['q:mkeskin.m1', 'q:mkeskin.m2', 'ev:cuzdan'], claim: 'm2', lie: 1, from: ['m2', 'm2', 'm1'], says: ['Dükkânda yalnızım.', 'Kepengi sekiz buçukta açtım.', 'Sami’ye arada ekmek verirdim.'], why: 'Cüzdandaki fiş: Keskin Bakkal, bu sabah 07:24. Kasayı da kendisi açıyor.' },
    nermin: { need: ['q:nermin.n1', 'q:nermin.n2', 'ev:foto'], claim: 'n2', lie: 2, from: ['n1', 'n1', 'n2'], says: ['Sekizi çeyrek geçe Sami’yi yerde buldum.', 'Hemen 112’yi aradım.', 'Sami’nin kimsesi yoktu.'], why: 'Fotoğrafın arkasında “Elif’im doğdu” yazıyor; altına yeni bir numara eklenmiş.' },
    emre: { need: ['q:emre.e3', 'q:emre.e4'], claim: 'e4', lie: 0, from: ['e4', 'e3', 'e3'], says: ['Bana bir şey bırakmadı.', 'Dükkânımı yediyi kırk geçe açarım.', 'Kapıda kamera var.'], why: 'Defterin arka kapağı: “Emre’ye bıraktıklarım: radyo, daktilo, kışlık palto.”' },
    hasan: { need: ['q:hasan.h1', 'q:hasan.h2', 'q:hasan.h3'], claim: 'h3', lie: 2, from: ['h1', 'h2', 'h3'], says: ['Sami’yi her sabah görürüm.', 'Dün akşam Emre’yle Sami burada tartıştı.', 'Sekize on kala bağıran Emre’ydi.'], why: 'Hasan yalnızca bir ses duydu; Ece’nin duyduğu ad “Murat”.' },
  },
  av: {
    sokak: [['kedi', 'Mama taze görünüyor; biri burayı yakın zamanda beslemiş olabilir.'], ['serit', 'Şeridin ötesinde meraklılar bekliyor.'], ['afis', 'Yağmur onları duvardan söküyor: vapur, konser.'], ['cayocagi', 'Camı buğulu; içeride biri ellerini ısıtıyor.'], ['merdiven', 'Yüz yaşında taş; ama bir başın düştüğü yer lekesiz.']],
    avlu: [['pencere', 'Ardında askılar var; hepsi boş.'], ['kasalar', 'Salı günü toptancı gelip götürür.'], ['birikinti', 'Bulanık; dibini göstermiyor.'], ['kapi', 'Kapanınca bütün avlu yankılanır; sokakta bir eşi yok.'], ['oluk', 'Çatıdan inen suyu taşır; ızgarası bir şey tutmuş.']],
    depo: [['ocak', 'Tek göz; ince belli bardaklar kurumaya bırakılmış.'], ['takvim', 'Bir gün daire içine alınmış.'], ['yatak', 'Battaniye asker düzeninde katlanmış.'], ['radyo', 'Tozda temiz bir dikdörtgen: bir şey yakın zamanda gitmiş.'], ['raflar', 'Sırtlar renk renk; her şeyin bir yeri var.']],
  },
  soru: {
    cuzdan: { need: ['ev:cuzdan'], q: 'Cüzdandaki fiş ne söylüyor?', opts: ['Sami dün akşam alışveriş yapmış.', 'Keskin Bakkal bu sabah 07:24’te açıktı.', 'Fişi Emre kesmiş.'], a: 1, why: 'Fiş: KESKİN BAKKAL · 18.03.2026 · 07:24.' },
    sise: { need: ['ev:sise'], q: 'Şişe ne anlatıyor?', opts: ['İçki üstüne dökülmüş; biri sahne kurmuş olabilir.', 'Sami sarhoştu.', 'Şişe Sami’nin deposundan.'], a: 0, why: 'Yaka rakı kokuyor ama ağzında koku yok.' },
    foto: { need: ['ev:foto'], q: 'Fotoğrafın arkası ne söylüyor?', opts: ['Sami İzmir’de yaşıyordu.', 'Fotoğraf Emre’nin dükkânından.', 'Sami’nin bir kızı var; numarayı başka biri eklemiş.'], a: 2, why: '“Elif’im doğdu”; numara yeni mürekkeple, başka bir el yazısıyla.' },
    kumas: { need: ['ev:kumas', 'lab:L1'], q: 'Kumaş parçası neyin olabilir?', opts: ['Bir iş önlüğünün.', 'Paltonun kendi astarının.', 'Ece’nin parkasının.'], a: 0, why: 'Haki kanvas, bezayağı dokuma, un ve şeker tozu.' },
    anahtar: { need: ['ev:anahtar'], q: 'Anahtarın etiketi nereyi gösteriyor?', opts: ['Bakkalın arka kapısını.', 'Hamam Han, B-7.', 'Emre’nin dükkânını.'], a: 1, why: 'Etiket: “H.H. B-7”.' },
    belge: { need: ['ev:belge', 'p1'], q: 'Birleştirdiğin belge ne?', opts: ['Bir kira makbuzu.', 'Bir mektup.', 'Bir emanet senedi.'], a: 2, why: '“…42.500 TL emaneten teslim aldım. Murat Keskin.”' },
    mektup: { need: ['ev:mektup'], q: 'Mektup ne söylüyor?', opts: ['Sami kızına gitmeye hazırlanıyordu.', 'Sami Murat’ı tehdit ediyordu.', 'Mektup Nermin’e yazılmış.'], a: 0, why: '“Emanet parayı geri alıp yanına gelmek istiyorum.”' },
    defter: { need: ['ev:defter', 'p3'], q: 'Defter neyi gösteriyor?', opts: ['Murat borcunu kapatmış.', 'Sami Emre’ye borçlu.', 'Kalan emanet 30.000 TL; bugün görüşme var.'], a: 2, why: 'Geri ödenen 12.500, kalan 30.000; “18.03.2026 · görüşme”.' },
    kimlik: { need: ['ev:kimlik'], q: 'Şirket kimliği bu sabahla bağlantılı mı?', opts: ['Hayır; Sami’nin geçmişini anlatıyor.', 'Evet; katil o şirketten.', 'Kimlik Murat’ın.'], a: 0, why: 'Saraçoğlu Ticaret 2005’te kapanmış; bu sabahla bağı yok.' },
  },
};
// ---------------------------------------------------------------------------
// V4.5 KISA METİN: oyunda kısa hâl oynar. Tam metin silinmez; seslendirme altyazısı ve tablet arşivi için
// DLG.<sahne>_tam, PEOPLE soru.aTam / soru.revealTam, LAB/JOBS .resultTam alanlarında korunur.
// İpucu bilgisi (saat, tutar, ad, yer) kısa hâlde de vardır; olay, saat ve bulmaca cevapları değişmedi.
// ---------------------------------------------------------------------------
const KISA_DLG = {
  merkez_hazir: [['oyuncu', 'Hazırım. Beyoğlu’na gidiyorum.', 'notr'], [0, 'Güzel. Defne ve İdil seninle; Atlas ve Rauf buradan destek verecek.', 'gulumseme']],
  pano_kaza: [[1, 'Kaza mı? Şişeden içilmemiş, kanda alkol yok, beden taşınmış.', 'ciddi']],
  merkez_ekipman: [['oyuncu', 'Önce ekipmanımı kontrol edeyim.', 'notr'], [1, 'Eldiven, poşet, büyüteç, kamera. İyi alışkanlık.', 'gulumseme']],
  sokak: [[0, 'Yağmur izleri siliyor. Önce kurbana bak.', 'ciddi'], [0, 'Takılırsan ipucu iste; bu dosyada ücretsiz.', 'notr']],
  kurban: [
    [1, 'Yaka rakı kokuyor ama ağzında koku yok. İçki üstüne dökülmüş.', 'dusunme'],
    [1, 'Başın arkasında köşeli bir darbe var; ama sahanlık tertemiz. Bu tutmuyor. Cüzdanına bak.', 'ciddi'],
    [0, 'Cesedi bulan komşu Nermin Aksoy şeridin yanında. Görüşmelere ekledim.', 'notr'],
  ],
  kurban_soru: [['oyuncu', 'Yani madde kullanımı değil mi?', 'dusunme'], [1, 'Erken. Deliller karar versin.', 'notr']],
  cuzdan: [[2, 'Sami Aydın, 1969 doğumlu. Kimliği 2005’ten beri yenilenmemiş; o yıldan sonra hiç kaydı yok.', 'dusunme'], [0, 'Önce bu sabah: fişte 07:24, Keskin Bakkal.', 'ciddi']],
  esik: [[1, 'Koyu iz, köşeye sinmiş. Örnek alıyorum; kurbandaki yarayla sen karşılaştır.', 'ciddi']],
  rauf_anahtar: [
    [4, '“H.H. B-7”: Hamam Han, Şahkulu yokuşunda. Bodrumunda eski depolar var.', 'dusunme'],
    [4, 'B-7’de bekçi olarak Sami kalıyormuş. Kira her ay elden; defterde “N. Aksoy”. Anahtar sende.', 'ciddi'],
    [0, 'Nermin Aksoy… Sami’yi bulan komşu. Ona soracağız.', 'dusunme'],
  ],
  defter: [[2, 'Emanet defteri! 42.500 emanet, üç kısmi iade; en altta bugün: “18.03.2026 · görüşme”. Murat’la hesap günüymüş.', 'sasirma']],
  mektup: [[3, 'Gönderilmemiş mektup; pul var, damga yok. “Senin için biriktirdiğim emanet parayı geri alıp yanına gelmek istiyorum.”', 'dusunme']],
  arsiv: [[1, 'Eski bir şirket tutanağı; “imha edildi” satırı karalanmış, altında “Etmedim. S.A.”', 'dusunme'], [0, 'Dosyaya koy. Bugünle bağı yok; odağımız bu sabah.', 'ciddi']],
  kimlik: [[2, 'Saraçoğlu Ticaret 2005’te kapanmış. Sami orada arşivdeymiş; izi de o yıl kaybolmuş.', 'dusunme']],
  lab_ilk: [[1, 'Aldım. Sonuç gelene kadar tanıklarla konuş.', 'gulumseme']],
  atlas_ilk: [[2, 'Hoş geldin! Gizli sisteme sızmayız; izinli kayıtlara bakarız. Getirdiğini masaya bırak.', 'gulumseme']],
  idil_ilk: [[3, 'Bir ifade delille çelişiyorsa “delil göster”. Tavır kanıt değildir.', 'dusunme']],
  p1: [[2, 'Emanet senedi! “Sami Aydın’dan elden 42.500 TL emaneten teslim aldım. 21.01.2026 · Murat Keskin.”', 'sasirma'], [0, 'Atlas, Murat’ın hesap dökümünü iste.', 'ciddi']],
  p2: [[1, 'B örneği, Murat Keskin’in önlüğü: renk, dokuma, dikiş, toz birebir.', 'ciddi'], [3, 'Önemli ama tek başına yetmez.', 'dusunme']],
  p3: [[2, 'Senet 42.500; iade 12.500; kalan 30.000. “Kapandı” sözü yalan.', 'ciddi'], [0, 'Sami bu sabah kalan 30.000’i istedi. Murat’ta para yoktu. İşte neden.', 'ciddi']],
  p4: [[3, 'İki çelişki de delilli: Murat bu sabah Sami’yle arka avluda karşılaştı.', 'ciddi']],
  p5: [[2, 'Çizelge oturdu: 07:50 Sami avluda, 08:05 Murat önlüksüz, 08:15 Nermin cesedi buluyor.', 'ciddi'], [0, 'Panoya geç; teorini kur.', 'notr']],
  pano_dogru: [[0, 'Kişi, neden ve üç tür delil. Sağlam. Murat Keskin’i sorguya getirin.', 'ciddi']],
  pano_eksik: [[0, 'Yön doğru ama tek tür delil yetmez. Fiziksel, mali ve zaman ya da ifade delili birbirini desteklemeli.', 'ciddi']],
  pano_nermin: [[3, 'Nermin bir iyiliği sakladı. Hangi delil onu avluya koyuyor?', 'dusunme'], [0, 'Teori tutmuyor; Nermin’le ilgili delillere yeniden bak.', 'ciddi']],
  pano_emre: [[2, 'Emre’nin mazereti var: 07:41–08:40 Çukurcuma’da. Kamera ve kart kaydı.', 'ciddi'], [0, 'Eşya satmak ayıp, cinayet değil. Emre’nin delillerine yeniden bak.', 'ciddi']],
  pano_neden_esya: [[3, 'Eşya kavgası dün akşam 20:40’taydı. Kişi ile neden aynı hikâyeyi anlatmalı.', 'dusunme']],
  pano_ilgisiz: [[3, 'Bu delil Sami’nin hayatını anlatıyor, Murat’ın bu sabahını değil. Çıkar.', 'dusunme']],
  sorgu_giris: [[0, 'Murat Keskin. Bu sabahı önce biz anlatacağız.', 'ciddi'], [3, 'İki inkârınız çöktü: Sami’yle görüşmediniz ve emanet kapandı. Fiş, Ece, senet ve defter aksini söylüyor.', 'ciddi']],
  itiraf: [
    ['mkeskin', 'Parayı istedi, hepsini, bu sabah. “Bugün Elif’e gidiyorum” dedi. Bende yoktu.', 'endise'],
    ['mkeskin', 'Senedi salladı; elinden çekip yırttım. Yakama yapıştı… Yalnızca ittim. Eşiğe düştü, kalkmadı.', 'endise'],
    ['mkeskin', 'Merdivene sürükledim. Paltosuna rakı döküp yanına bir şişe koydum. Önlük yırtılmıştı; çöpe attım.', 'endise'],
    [0, 'Yırtık önlüğünüz avludaki çöpten çıktı; düğmedeki parça birebir oturuyor.', 'ciddi'],
    [0, 'Yardım çağırmak yerine sahne kurdunuz. Bu, bir adamı ikinci kez yok saymak.', 'ciddi'],
    [0, 'Murat Keskin, ölüme neden olmaktan ve delil karartmaktan gözaltındasınız.', 'ciddi'],
  ],
  aciklama: [
    [3, 'Hasan bağırışı duyup Emre sandı; çarpan kapı bakkalın arka kapısıydı.', 'dusunme'],
    [2, 'Emre eşyaları satmış; ayıp ama cinayet değil. Daktiloyu Elif’e geri getirecek.', 'notr'],
    [3, 'Nermin’in sakladığı bir iyilikti: deponun kirası ve dünkü telefon.', 'endise'],
    [3, 'Elif’e haber verelim. Mektubu da götürelim; babasının ona son yazdığı şey.', 'endise'],
  ],
};
const KISA_Q = {
  'hasan.h4': { a: [['hasan', 'Sami mi? Tanıdığım üç yılda ağzına koymadı.', 'sasirma']] },
  'ece.c1': { a: [['ece', 'Adını bilmezdim. Sabahları kedileri beslerdi, selam verirdi.', 'notr']] },
  'ece.c3': { a: [['ece', '07:45 tramvayıyla geldim. Telefonuma bak: annemle konuşmam 07:58’de başlıyor.', 'notr'], [2, 'Arama kaydı: 07:58–08:05.', 'notr']] },
  'mkeskin.m2': { a: [['mkeskin', 'Dükkânda yalnızım; kepengi sekiz buçukta açtım. Sami’yi bu sabah görmedim.', 'notr']],
    reveal: [['mkeskin', 'Tamam, erken indim. Mama aldı, gitti. Konuşmadık.', 'endise'], [3, 'Fiş 07:24’te kesilmiş; dükkânda yalnızdınız.', 'ciddi']] },
  'mkeskin.m4': { a: [['mkeskin', 'Bizim sattığımız marka. Biri alıp ona vermiştir.', 'endise']] },
  'mkeskin.m5': { reveal: [['mkeskin', 'Dükkân batıyordu; toptancıya borcum vardı. Kalanını verecektim, yemin ederim.', 'endise']] },
  'nermin.n3': { a: [['nermin', 'Kimliğinin süresi çoktan dolmuştu. Murat mahallenin esnafıydı; ona güvendi.', 'dusunme']] },
  'emre.e2': { a: [['emre', 'Laf dalaşıydı. Yanlış anlamıştı; açıkladım, gitti.', 'notr']] },
  'hasan.h1': { a: [['hasan', 'Her sabah görürüm. Bugün çayı bile içmedi: “Murat’la işim var, bugün hesabı kapatıyoruz” dedi.', 'endise'], ['hasan', 'Cesedi Nermin Hanım buldu; ben fırındaydım.', 'endise']] },
  'hasan.h2': { a: [['hasan', 'Dün akşam sekiz kırkta Emre’yle Sami burada tartıştı. Radyo, daktilo diyorlardı.', 'dusunme']] },
  'hasan.h3': { a: [['hasan', 'Sekize on kala bakkal tarafından bir bağırış, sonra gürültü duydum. Emre’ydi, eminim.', 'ciddi'], [3, 'Duymak, görmek değildir. Not edelim.', 'dusunme']],
    reveal: [['hasan', 'Görmedim aslında; sırtım dönüktü. Bir de demir kapı çarptı. Öyle ağır kapı bir tek bakkalın arka kapısında var.', 'endise']] },
  'hasan.h5': { a: [['hasan', 'Sami parasını Murat’a emanet ederdi. Ocaktan beri “beni oyalıyor, azar azar veriyor” diyordu.', 'dusunme']] },
  'ece.c2': { a: [['ece', 'Yedi elli gibi gördüm: bakkalın yan geçidinden arka avluya girdi, göğsünde katlı bir kâğıt.', 'dusunme'], [3, 'Arka avlu. Oraya bakalım.', 'ciddi']] },
  'ece.c4': { a: [['ece', 'İki erkek sesi: “Bugün dedin Murat, bugün!” “Bağırma!” Sonra demir bir kapı çarptı.', 'dusunme']] },
  'ece.c5': { a: [['ece', 'Telefonu kapatınca, sekizi beş geçe, Murat Bey’i avlu kapısında gördüm: önlüksüz, sırılsıklam.', 'dusunme']] },
  'ece.c6': { a: [['ece', '…Gördüm. Biri yerde yatıyordu; sarhoş sandım, inmedim.', 'endise'], [3, 'Doğruyu şimdi söyledin. Bu önemli.', 'gulumseme']] },
  'mkeskin.m1': { a: [['mkeskin', 'Tanırım; arada ekmek verirdim. İçkiyi bırakamamıştı, yazık.', 'notr']] },
  'mkeskin.m6': { a: [['mkeskin', 'Önlük her gün bir yere takılır. Bu neyi kanıtlar?', 'endise'], [3, 'Parça kapıda değil, Sami’nin düğmesindeydi.', 'dusunme']] },
  'nermin.n1': { a: [['nermin', 'Her sabah kahvaltısını götürürdüm. Sekizi çeyrek geçe yerde yatıyordu… Hemen 112’yi aradım.', 'endise']] },
  'nermin.n2': { reveal: [
    ['nermin', 'Vardı… Kızı Elif. Numarasını ben buldum, fotoğrafın arkasına ben yazdım. Dün akşam telefonumdan konuştular.', 'endise'],
    ['nermin', '“Yarın Murat’tan paramı alıp Elif’e gidiyorum” dedi. Kocam bilmesin diye sakladım.', 'endise'],
    [3, 'Sakladığınız şey, Sami’nin neden Murat’a gittiğini söylüyor.', 'gulumseme']] },
  'nermin.n4': { a: [['nermin', 'Evet, ayda bin beş yüz lira, el işi paramdan. Sami orada bekçiydi; kazancını Elif için biriktirdi.', 'endise'], [3, 'Bir sırrı saklamak, suç saklamak değildir.', 'dusunme']] },
  'emre.e3': { a: [['emre', 'Çukurcuma’daki dükkânımdaydım; yediyi kırk geçe açarım. Kapıda kamera var.', 'notr'], [2, 'Kayıtları bilişim masasından isterim.', 'notr']] },
  'emre.e4': { reveal: [['emre', 'Tamam… Radyoyu, daktiloyu, paltoyu sattım. Dün akşam daktiloyu geri istedi, kızına götürecekti. Kavga ettik.', 'endise'], ['emre', 'Hırsız denmesin diye inkâr ettim. Ama bu sabah dükkânımdaydım.', 'endise']] },
  'emre.e5': { a: [['emre', 'Radyo her evde var.', 'notr'], [3, 'Gözlerini kaçırdı; ama yazılı kayıt lazım.', 'dusunme']] },
  'emre.e6': { a: [['emre', 'B-7 bana ait değil; bu etiketi ilk kez görüyorum.', 'notr'], [3, 'Etiketi Rauf çözebilir.', 'dusunme']] },
};
// ---------------------------------------------------------------------------
// ADLİ TIP (V4.6b): kurbanın incelemesi bitince ceset Adli Tıp’a gönderilir. Rapor satırları
// ve oyuncunun raporla çürüteceği iki iddia. Bulgular eski “adli tıp ön raporu”yla aynıdır.
// ---------------------------------------------------------------------------
const ADLI = {
  no: 'AT-2026/0318-114',
  rows: [
    { id: 'kimlik', k: 'Kimlik', v: 'Sami Aydın, 57 (d. 10.01.1969). Parmak izi ve nüfus kaydıyla teyit edildi.' },
    { id: 'alkol', k: 'Kanda alkol', v: '0,00 promil (negatif). Midede alkol yok.' },
    { id: 'koku', k: 'Giysi', v: 'Paltonun yakası ve göğsü rakıyla ıslak; ağız ve solunum yolunda alkol izi yok. İçki dışarıdan dökülmüş.' },
    { id: 'neden', k: 'Ölüm nedeni', v: 'Başın arkasında, köşeli taş bir yüzeye çarpmaya bağlı künt kafa travması. Yarada cam kırığı yok; ayrı bir alet ya da silah izi yok.' },
    { id: 'saat', k: 'Ölüm saati', v: '07:45 ile 08:15 arası.' },
    { id: 'leke', k: 'Ölü lekeleri', v: 'Bulunduğu pozisyonla tam uyuşmuyor: beden, ölümden kısa süre sonra yer değiştirmiş.' },
  ],
  claims: [
    { id: 'alkol', by: 'Devriye notu', text: '“Sarhoşken merdivenden düşmüş.”', ask: 'Bu notu çürüten satıra dokun.',
      ok: [1, 'Kanda alkol sıfır. Sarhoş bir adam değil; birisi öyle görünsün istemiş.'],
      no: { koku: 'Giysideki içki dökülmüş, içilmemiş; ama sarhoşluğu kesin çürüten şey kandaki değer.', _: 'Bu satır sarhoşluk hakkında bir şey söylemiyor. Kana bak.' } },
    { id: 'silah', by: 'Olay yerindeki tahmin', text: '“Rakı şişesiyle başına vurulmuş olabilir.”', ask: 'Bu tahmini yanıtlayan satıra dokun.',
      ok: [1, 'Yara köşeli taşa çarpmadan; yarada cam yok, ayrı silah yok. Şişe bir dekor.'],
      no: { leke: 'Bu satır bedenin taşındığını söylüyor; darbenin neyle olduğunu değil. Ölüm nedenine bak.', _: 'Bu satır darbenin neyle olduğunu söylemiyor. Ölüm nedenine bak.' } },
  ],
  // V4.6b öncesi şişe analizinde okunan tam metin (seslendirme ve tablet için korunur)
  tam: [
    [1, 'Adli tıbbın ön raporu da geldi: kanında alkol yok. Ölüm nedeni, başın arkasının köşeli taş bir yüzeye çarpmasıyla oluşan künt travma. Ayrı bir silah yok.', 'ciddi'],
    [1, 'Ölüm saati 07:45 ile 08:15 arası. Beden, ölümden kısa süre sonra yer değiştirmiş.', 'ciddi'],
    [3, 'Devriyenin notuyla bu rapor aynı şeyi söylemiyor. Hangisine dayanacağına sen karar ver.', 'dusunme'],
  ],
  arrive: [[1, 'Cesedi teslim ettim, ön otopsi yapıldı. Rapor önünde; iki iddiayı onunla sına.', 'ciddi']],
  done: [[1, 'Rapor dosyada. Bedenin yer değiştirdiğini de unutma: gerçek olay yeri başka bir yer.', 'dusunme']],
};
const ADLI_SHORT = 'Kanda alkol 0,00 promil; içki paltoya dökülmüş. Ölüm: köşeli taş yüzeye çarpma, ayrı silah yok; 07:45–08:15. Beden ölümden sonra taşınmış.';
const KISA_R = {
  L1: [[1, 'Haki pamuklu kanvas, sık bezayağı dokuma, kahverengi dikiş. Liflerde un ve şeker tozu; yırtık taze.', 'ciddi'], [1, 'Bir iş önlüğüne benziyor. Şüphelilerin kıyafet örnekleriyle karşılaştıracağız.', 'dusunme']],
  L2: [[1, 'İçki şişeden içilmemiş, paltoya dökülmüş. Şişe silinmiş; etiket Keskin Bakkal’ın.', 'ciddi'], [3, 'Biri sahne kurmuş. Adli tıp raporuyla yan yana koy.', 'dusunme']],
  F1: [[2, 'Murat’ın hesabı: senetten bir gün sonra 42.500 TL nakit yatmış, ertesi gün toptancıya 38.000 gitmiş.', 'ciddi'], [2, 'Sonra üç ATM çekimi: 5.000 · 2.500 · 5.000. 17 Mart akşamı bakiye eksi 2.340 TL.', 'dusunme']],
  D1: [[2, 'Emre’nin kapı kamerası: 07:41’de açıyor, 08:40’a kadar çıkmıyor; 07:58’de kartlı satış.', 'ciddi']],
};
Object.entries(KISA_DLG).forEach(([k, L]) => { if (!DLG[k + '_tam']) DLG[k + '_tam'] = DLG[k]; DLG[k] = L; });
Object.entries(KISA_Q).forEach(([id, o]) => { const [pk, qid] = id.split('.'), q = PEOPLE[pk].q.find((x) => x.id === qid);
  if (o.a) { q.aTam = q.a; q.a = o.a; } if (o.reveal) { q.revealTam = q.reveal; q.reveal = o.reveal; } });
Object.entries(KISA_R).forEach(([k, L]) => { const X = LAB[k] || JOBS[k]; X.resultTam = X.result; X.result = L; });
// GDD V5 · A3 (§18): kişi başına 2–4 temel soru; gerisi isteğe bağlı. Sıra serbest.
// Yaklaşım (sakin / empatik / şüpheci) yalnız tanığın tepkisini değiştirir; cevaptaki bilgi her yaklaşımda aynıdır.
// Şüpheci yaklaşım kanıtsız bir suçlamaya dönüşemez: itirazı kayda geçer, hiçbir ifadeyi çürütmez.
const INTERVIEW = {
  core: { hasan: ['h1', 'h2', 'h3'], ece: ['c2', 'c3', 'c4', 'c5'], mkeskin: ['m1', 'm2', 'm3'], nermin: ['n1', 'n2'], emre: ['e3', 'e4'] },
  appr: [['sakin', 'Sakin', 'Açık ve kısa sorar.'], ['empatik', 'Empatik', 'Kişinin derdini önce dinler.'], ['supheci', 'Şüpheci', 'Cevabı sorgular; kanıt yerine geçmez.']],
  react: {
    hasan: { empatik: ['Sağ ol evladım. Kırk yıldır bu sokaktayım; böylesini görmedim.', 'endise'], supheci: ['Benden ne şüphen var? Ben çay ocağındaydım, herkes gördü.', 'kizgin'] },
    ece: { empatik: ['Teşekkürler… Hâlâ ellerim titriyor.', 'endise'], supheci: ['Bana inanmıyor musunuz? Gördüğümü söylüyorum.', 'kizgin'] },
    mkeskin: { empatik: ['Hepimiz sarsıldık. Sor, bildiğimi söylerim.', 'notr'], supheci: ['Bu ne tavır? Ben esnafım, saklayacak bir şeyim yok.', 'kizgin'] },
    nermin: { empatik: ['Sağ olun… Her sabah kahvaltısını ben götürürdüm.', 'endise'], supheci: ['Beni mi suçluyorsunuz? Cesedi ben buldum!', 'kizgin'] },
    emre: { empatik: ['Kötü bir sabah. Ne bilmek istiyorsunuz?', 'notr'], supheci: ['Avukatım olmadan bu tonla konuşmam. Ama sorun bakalım.', 'kizgin'] },
  },
  doubt: 'Şüpheci tavrın kayda geçti. Ama itiraz kanıt değildir: bir ifadeyi çürütmek için çelişen bilgiyi Zihin’de göster.',
};
return { INTERVIEW, ADLI, ADLI_SHORT, MINI, CHRONO_PUZ, TEACH, TEAMTALK, EP, VICTIM, EV, EV_ORDER, FINDINGS, AREAS, LAB, JOBS, PEOPLE, DLG, ENDING, FINAL_Q, SUMMARY, SENET, FABRICS, FABRIC_REF, FABRIC_WHY, LEDGER, BANK, BANK_NOTE, MONEY, P4, CHRONO, CHRONO_SRC, SPX, BOARD, PHINT, OBS, X, HANS, CAM, HAND, MIND };
})();
