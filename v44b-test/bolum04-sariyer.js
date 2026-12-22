// ============================================================================
// GERÇEĞİN ANATOMİSİ · SEZON 1 İSTANBUL · BÖLÜM 04 — YALIDAKİ ÖLÜM
// İlk büyük dava: Bölüm 01–03'te öğretilen mekanikleri birleştirir.
// v26 + cekirdek.js üzerine yüklenen, veri tabanlı bölüm modülü. Diyalog,
// uzmanlık etkileri, kariyer ve sezon sırası çekirdekten (window.GA) okunur.
// ============================================================================
(function () {
'use strict';

// ---------------------------------------------------------------------------
// 1) BÖLÜM VERİSİ
// ---------------------------------------------------------------------------
const ART = 'bolum04/'; // görsel klasörü (index.html'in yanında)

const EP = {
  id: 'yalidakiOlum', season: 1, no: 4, index: GA.SARIYER, city: 'İstanbul', place: 'Sarıyer', title: 'Yalıdaki Ölüm',
  difficulty: 'Büyük dava · 60–120 dk',
  summary: "Sarıyer'de Boğaz'a bakan tarihi bir yalıda, sanat koleksiyoneri bir iş insanı özel bir davetin ertesi sabahı ölü bulundu. İlk rapor doğal ölümden söz ediyor; ama salondaki değerli tablo kayıp.",
  rewards: { gold: 500, xp: 250, credit: 5 },
};

// Delil kayıtları: ad, yer, açıklama, büyüteçle görülen ayrıntı, analiz birimi
const EV = {
  E01: { name: 'Kırık kadeh', scene: 'salon', desc: 'Kurbanın yanında kırılmış kristal kadeh. Dibinde az miktarda kırmızı şarap.', detail: 'Kadehin sapında tek, net bir parmak izi var.', unit: 'lab', aim: 'İlk olay yeri değerlendirmesi' },
  E02: { name: 'Bronz heykel', scene: 'salon', desc: 'Konsolun yanında yerde duran bronz dekoratif heykel. Yeri boş kalan bir kaide izine uymuyor.', detail: 'Kaidenin köşesinde silinmeye çalışılmış koyu bir leke ve tek bir saç teli var.', unit: 'lab', aim: 'Olası suç aletinin incelenmesi' },
  E03: { name: 'Boş tablo çerçevesi', scene: 'salon', desc: 'Duvardaki yaldızlı çerçeve boş. Tuval kesilmemiş; çıtalar özenle sökülmüş.', detail: 'Çerçevenin arkasındaki etikette “Boğaz’da Sabah · 1911 · Koleksiyon no. 41” yazıyor.', unit: null, aim: 'Kayıp sanat eserinin belirlenmesi' },
  E04: { name: 'Davet fotoğrafı', scene: 'salon', desc: 'Kerem’in akşam çektiği fotoğraflardan biri, saat damgası 21:52. Kurban dört konukla birlikte.', detail: 'Fotoğrafın kenarında kurban ile kızı yüz yüze; ikisinin de ifadesi gergin.', unit: null, aim: 'Davetlilerin tespit edilmesi' },
  E05: { name: 'Kumaş parçası', scene: 'salon', desc: 'Kurbanın yakınında, halının saçağına takılmış küçük bir kumaş parçası.', detail: 'Koyu lacivert yün, ince açık renkli çizgili; bir ceket astarından kopmuş gibi.', unit: 'lab', aim: 'Karşılaştırmalı inceleme' },
  E06: { name: 'Yırtılmış bağış belgesi', scene: 'calisma', desc: 'Çöp kutusunda parçalanmış bir belge. Antetli kâğıt.', detail: 'Parçalardan birinde “...müzesine bağışlanmasına...” sözcükleri seçiliyor.', unit: 'puzzle:p2', aim: 'Tablo hakkındaki kararın öğrenilmesi' },
  E07: { name: 'Bilgisayar yazışmaları', scene: 'calisma', desc: 'Kurbanın masaüstü bilgisayarı açık kalmış. Mesaj uygulamasında karışmış bir konuşma.', detail: 'Son yazışma Murat Soyer ile; mesajların sırası bozulmuş görünüyor.', unit: 'digital', aim: 'Çelişkili ifadelerin değerlendirilmesi' },
  E08: { name: 'Banka işlem kaydı', scene: 'calisma', desc: 'Masadaki dosyada bir banka dekontu ve bir satış sözleşmesi taslağı.', detail: 'Dekontta 800.000 TL tutarında bir “avans” ödemesi var.', unit: 'finance', aim: 'Mali motivasyonun belirlenmesi' },
  E09: { name: 'Kişisel ajanda', scene: 'calisma', desc: 'Kurbanın deri ajandası, dün akşamın sayfası açık.', detail: '“21:30 L.D. – tablo” ve “21:40 Kerem – para meselesi, odama gelsin” notları.', unit: null, aim: 'Olay zaman çizelgesinin kurulması' },
  E10: { name: 'Unutulmuş telefon', scene: 'teras', desc: 'Teras merdiveninde ekranı çatlamış bir telefon. Kurbana ait.', detail: 'Son arama 21:58’de Murat Soyer’e yapılmış, 2 dakika sürmüş.', unit: 'digital', aim: 'Görüşme kayıtlarının incelenmesi' },
  E11: { name: 'Teras kamerası kaydı', scene: 'teras', desc: 'Teras kapısına bakan kameranın kendi hafıza kartı. Ana sistemden bağımsız kayıt yapıyor.', detail: 'Kart 22:00–23:00 arasını kesintisiz içeriyor.', unit: 'digital', aim: 'İfadelerin doğrulanması' },
  E12: { name: 'Kayıp tablo', scene: 'teras', desc: 'Bahçe deposunda, bir araç örtüsüne sarılmış halde bulunan “Boğaz’da Sabah”.', detail: 'Tuvalin arkasında küçük, eski bir mühür: iç içe geçmiş iki halka ve bir anahtar.', unit: 'archive', aim: 'Dava ve sezon bağlantısının ortaya çıkması' },
  // dijital kayıt (12 ana delile dahil değil; Atlas'ın incelemesiyle eklenir)
  D01: { name: 'Ana güvenlik sistemi kayıtları', scene: null, desc: 'Hakan Yücel’in verdiği ana sistem dökümü: kamera ve otopark kapısı kayıtları.', detail: 'Ana salon kamerası 22:05–22:35 arası kayıt yapmamış. Otopark kapısı: Murat Soyer’in aracı 22:48’de çıkış yapmış.', unit: null, aim: 'Ek dijital kayıt', extra: true },
};
const MAIN_EV = Object.keys(EV).filter((k) => !EV[k].extra);

// Mekânlar ve incelenebilir nesneler (konumlar sahne görselinin %’si: x, y, w, h)
const SCENES = {
  salon: {
    name: 'Yalının büyük salonu', short: 'Salon', img: 'salon.webp', light: 'warm',
    intro: [[1, 'Kurban salonun ortasında bulunmuş. Önce kimliğini doğrulayalım, sonra yerinde olmayan şeylere bakalım.']],
    find: ['E01', 'E02', 'E03', 'E04', 'E05'],
    objects: [
      { id: 'kurban', name: 'Kurbanın bulunduğu alan', box: [40, 60, 22, 14], kind: 'victim', text: 'Ceketinin iç cebinde cüzdan var. Kimlik: Vedat Arslan, 58. Görünür bir yara yok; başının arkasındaki saçlar kanla kararmış.' },
      { id: 'kadeh', ev: 'E01', box: [58, 74, 5, 6] },
      { id: 'heykel', ev: 'E02', box: [79, 50, 5, 12] },
      { id: 'cerceve', ev: 'E03', box: [66, 12, 13, 22] },
      { id: 'fotograf', ev: 'E04', box: [80, 32, 6, 7] },
      { id: 'kumas', ev: 'E05', box: [33, 76, 4, 4] },
      { id: 'piyano', name: 'Kuyruklu piyano', box: [14, 46, 16, 20], text: 'Kapağı kapalı, notalar düzgün. Bu akşam çalınmış ama olayla ilgisi görünmüyor.' },
      { id: 'somine', name: 'Şömine', box: [67, 36, 12, 18], text: 'Yakılmamış. Izgarada yalnızca dünden kalma kül var. Önemli bir şey yok.' },
      { id: 'kitaplik', name: 'Kitaplık', box: [2, 50, 10, 28], text: 'Sanat tarihi kitapları ve müzayede katalogları. Raflar tozsuz ve düzenli.' },
      { id: 'icki', name: 'İçecek masası', box: [24, 52, 10, 10], text: 'Davetten kalan kadehler. Hepsi yıkanmak üzere toplanmış; biri eksik.' },
    ],
  },
  calisma: {
    name: 'Çalışma odası', short: 'Çalışma odası', img: 'calisma.webp', light: 'lamp',
    intro: [[0, 'Burası Vedat Bey’in çalışma odası. Davet sırasında birileri buraya girip çıkmış. Belgelere dikkat et.']],
    find: ['E06', 'E07', 'E08', 'E09'],
    objects: [
      { id: 'belge', ev: 'E06', box: [70, 70, 8, 10] },
      { id: 'bilgisayar', ev: 'E07', box: [44, 34, 14, 16] },
      { id: 'banka', ev: 'E08', box: [30, 58, 10, 8] },
      { id: 'ajanda', ev: 'E09', box: [56, 58, 8, 7] },
      { id: 'katalog', name: 'Sanat eseri kataloğu', box: [16, 62, 10, 8], text: '2004 tarihli bir müzayede kataloğu. “Boğaz’da Sabah” sayfası işaretlenmiş: tablo o yıl el değiştirmiş. Rauf bu kaydı arşivde karşılaştırabilir.', flag: 'katalog' },
      { id: 'kasa', name: 'Kasa', box: [74, 30, 9, 20], text: 'Kapalı ve zorlanmamış. Şifreyi yalnızca kurban biliyormuş.' },
      { id: 'cekmece', name: 'Çekmecedeki eski fotoğraf', box: [48, 72, 8, 6], text: 'Yirmi yıllık bir fotoğraf: genç Vedat, “Boğaz’da Sabah”ın önünde iki adamla. Arkasında aynı mühür: iki halka ve bir anahtar.', flag: 'eskiFoto' },
      { id: 'lamba', name: 'Masa lambası', box: [60, 26, 6, 14], text: 'Gece boyunca açık kalmış.' },
    ],
  },
  teras: {
    name: 'Yalı terası ve bahçesi', short: 'Teras ve bahçe', img: 'teras.webp', light: 'day',
    intro: [[2, 'Ana kamera kör noktadaydı ama teras kamerası kendi kartına kayıt yapıyormuş. O kartı bul, gerisini bana bırak.']],
    find: ['E10', 'E11', 'E12'],
    objects: [
      { id: 'telefon', ev: 'E10', box: [36, 70, 5, 5] },
      { id: 'kamera', ev: 'E11', box: [27, 6, 6, 8] },
      { id: 'izler', name: 'Ayak izi', box: [56, 74, 10, 8], text: 'Nemli toprakta deri tabanlı ayakkabı izleri, bahçe deposuna doğru gidip geri dönüyor. Bir davetlinin şık ayakkabısı.', flag: 'izler' },
      { id: 'depo', ev: 'E12', box: [70, 42, 13, 28], needs: 'izler', dark: true, lockText: 'Depo karanlık ve düzensiz. Önce bu yöne giden bir iz bulmalısın.' },
      { id: 'davetkarti', name: 'Davet kartı', box: [26, 60, 6, 5], text: 'Kabartmalı davet kartı: “Koleksiyonun geleceği üzerine bir akşam.” Vedat Bey duyuruyu davette yapmayı planlamış.' },
      { id: 'kumas2', name: 'Şüpheli kumaş parçası', box: [66, 34, 5, 6], text: 'Sarmaşığa takılmış kırmızı bir atkı lifi. Kerem’in atkısıyla aynı renk; teras korkuluğunda oturup fotoğraf çektiğini söylemişti. Cinayetle bağlantısı yok.', flag: 'kumas2' },
      { id: 'masa', name: 'Bahçe masası', box: [40, 50, 14, 12], text: 'Dört sandalye, iki boş kahve fincanı. Selin ve Leyla burada oturmuş.' },
    ],
  },
};

// Laboratuvar: süreler gerçek zaman üzerinden (dakika)
const LAB = {
  L1: { name: 'Bronz heykel incelemesi', minutes: 3, needs: ['E02'], result: 'Kaide köşesindeki koyu leke kan. Saç teli kurbana ait. Kaidenin kenar profili, başın arkasındaki yaranın şekliyle uyumlu. Yüzey bir bezle silinmeye çalışılmış.', skill: 'Adli bilimler' },
  L2: { name: 'Parmak izi karşılaştırması', minutes: 5, needs: ['E01', 'E02'], result: 'Kadehteki iz kurbana ait. Heykelin gövdesinde, silinmeden kalan kısmi bir iz var. Şüphelilerin örnekleriyle karşılaştırmayı sen yapacaksın.', puzzle: 'p3', skill: 'Adli bilimler' },
  L3: { name: 'Kumaş incelemesi', minutes: 5, needs: ['E05'], result: 'Lif: yün ve ipek karışımı, koyu lacivert, ince tebeşir çizgili. Ceket astarı değil, ceketin kendisinden. Davetlilerin kıyafetleriyle karşılaştır.', puzzle: 'p4', skill: 'Adli bilimler' },
  L4: { name: 'Adli değerlendirme', minutes: 10, needs: ['E01'], flag: 'victim', result: 'Kadehte ve kanda zehirli bir madde yok. Ölüm nedeni, başın arkasına alınan tek ve sert bir darbe. Tahmini ölüm zamanı: 22:10 ile 22:40 arası.', skill: 'Adli bilimler' },
};

// Dijital ve mali incelemeler: süreli işler (uzmanlık süreyi kısaltır)
const JOBS = {
  D1: { kind: 'digital', name: 'Hafıza kartı kurtarma', minutes: 3, needs: ['E11'], who: 2, result: 'Kartın dosya sistemi bozulmuştu; 22:00–23:00 arası kayıt eksiksiz kurtarıldı. İzlemeye hazır.', skill: 'Dijital araştırma' },
  F1: { kind: 'finance', name: 'Hesap hareketleri incelemesi', minutes: 3, needs: ['E08'], who: 0, result: 'Banka, dekont ve hesap hareketlerini doğruladı. Avansın alıcısı ve sözleşme maddeleri artık karşılaştırılabilir.', skill: 'Finansal analiz' },
};

// Şüpheliler ve sorgu
const SUSPECTS = {
  selin: { money: 'Mimarlık bürosu kârlı; borç kaydı yok. Mirastan beklentisi olduğuna dair bir işaret görünmüyor.', name: 'Selin Arslan', age: 31, job: 'Mimar · kurbanın kızı', look: 'Koyu kumral saç, ela göz, krem blazer', img: 'supheli_selin.webp',
    q: [
      { id: 's1', t: 'Kurbanla ilişkiniz', a: 'Babamdı. Son yıllarda pek konuşmuyorduk ama… yine de babamdı.' },
      { id: 's2', t: 'Davete katılma nedeniniz', a: 'Koleksiyonun geleceğini açıklayacağını söyledi. Israr etti.' },
      { id: 's3', t: 'O akşam babanızla konuştunuz mu?', a: 'Kısa bir sohbetimiz oldu. Her şey yolundaydı.', claim: true, contra: 'E04', reveal: 'Tamam… tartıştık. Tabloyu müzeye bağışlayacağını bana son anda söyledi. Miras meselesi değildi; bana sormamıştı bile. Sonra terasa çıktım ve onu bir daha görmedim.' },
      { id: 's4', t: 'Olay saatinde neredeydiniz?', a: '22:15 gibi terastaydım. Leyla Hanım da oradaydı, uzun süre konuştuk.' },
      { id: 's5', t: 'Diğer davetliler hakkında', a: 'Murat Bey bütün akşam gergindi. Telefonuna bakıp durdu.', needs: ['ids'] },
    ] },
  kerem: { money: 'Kredi kartı borçları gecikmede; son iki ayda üç kez amcasından borç istemiş.', name: 'Kerem Arslan', age: 27, job: 'Serbest fotoğrafçı · kurbanın yeğeni', look: 'Dalgalı saç, günlük şık kıyafet, boynunda fotoğraf makinesi', img: 'supheli_kerem.webp',
    q: [
      { id: 'k1', t: 'Kurbanla ilişkiniz', a: 'Amcamdı. İlk fotoğraf makinemi o almıştı.' },
      { id: 'k2', t: 'Davette ne yapıyordunuz?', a: 'Davetin fotoğraflarını ben çekiyordum. Bahçede, terasta, her yerde.' },
      { id: 'k3', t: 'Çalışma odasına girdiniz mi?', a: 'Hayır. Oraya hiç girmedim.', claim: true, contra: 'E09', reveal: 'Girdim. Borç istemek için… Vermedi. Masadaki belge o sırada bütündü, altında imzası vardı. Yemin ederim, sonra bahçeye çıktım.', needs: ['calisma'] },
      { id: 'k4', t: 'Mali durumunuz', a: 'Borçlarım var, saklamıyorum. Ama amcamın ölümü borçlarımı kapatmaz; vasiyette adım yok.', needs: ['E08'] },
      { id: 'k5', t: 'Diğer davetliler hakkında', a: 'Hakan abi bütün akşam kameralarla uğraştı. Bir şey bozulmuştu galiba.', needs: ['ids'] },
    ] },
  murat: { money: 'Ortaklık hesabıyla kişisel hesabı arasında düzensiz büyük transferler var. Ayrıntı için banka kaydı gerekir.', name: 'Murat Soyer', age: 49, job: 'Sanat yatırımcısı · iş ortağı', look: 'Kırlaşmış saç, koyu lacivert tebeşir çizgili takım', img: 'supheli_murat.webp',
    q: [
      { id: 'm1', t: 'Kurbanla ilişkiniz', a: 'Vedat on beş yıllık ortağımdı. Ortaktan öte, dosttuk.' },
      { id: 'm2', t: 'Davete katılma nedeniniz', a: 'Yeni yatırımları konuşacaktık. Olağan bir akşamdı.' },
      { id: 'm3', t: 'Davetten ne zaman ayrıldınız?', a: 'Saat 22:00 gibi çıktım. Yorgundum, bir daha da dönmedim.', claim: true, contra: ['D01', 'E11'], reveal: '…Paltomu unutmuşum, geri döndüm. Teras kapısından girdim, çünkü ana kapı kalabalıktı. Vedat’ı görmedim.' },
      { id: 'm4', t: 'Tablo için aldığınız avans', a: 'Avans mı? Olağan bir ticari işlem. Alıcı hazırdı, satış kesindi.', needs: ['E08'] },
      { id: 'm5', t: 'Bağış kararını biliyor muydunuz?', a: 'Bağış mı? İlk kez sizden duyuyorum.', claim: true, contra: 'E07', needs: ['p2'], reveal: '…Bana yazmıştı, evet. Ama bunu ciddi bir karar sanmadım. Vedat her şeyi bir gecede değiştirirdi.' },
      { id: 'm6', t: 'Bronz heykel hakkında', a: 'Heykel mi? Ona hiç dokunmadım.', claim: true, contra: 'E02', needs: ['p3'], reveal: 'Akşamın başında hayranlıkla bakmış olabilirim. Bu bir suç mu?' },
    ] },
  leyla: { money: 'Galeri gelirinin büyük kısmı komisyona dayanıyor; büyük bir satışın iptali ciddi kayıp demek.', name: 'Leyla Demir', age: 42, job: 'Sanat galerisi yöneticisi', look: 'Kısa kızıl-kahverengi saç, modern profesyonel kıyafet', img: 'supheli_leyla.webp',
    q: [
      { id: 'l1', t: 'Kurbanla ilişkiniz', a: 'Galerim Vedat Bey’in koleksiyonunun bir kısmını temsil ediyordu.' },
      { id: 'l2', t: 'Kayıp tabloyla ilginiz', a: 'Özel bir ilgim yok. Güzel bir eser, o kadar.', claim: true, contra: 'E09', needs: ['calisma'], reveal: 'Görüştük, 21:30’da. Bağış kararını bana söyledi; satıştan alacağım komisyon yandı. Ama bir tablo için kimseyi öldürmem.' },
      { id: 'l3', t: 'Olay saatinde neredeydiniz?', a: '22:15’ten sonra terastaydım, Selin Hanım’la. 22:40’a kadar birlikteydik.' },
      { id: 'l4', t: 'Diğer davetliler hakkında', a: 'Murat Bey ile Vedat Bey çalışma odasının kapısında sert konuştular. Sesler yükselmişti.', needs: ['ids'] },
    ] },
  hakan: { money: 'Düzenli maaş; belirgin bir mali baskı izi yok.', name: 'Hakan Yücel', age: 45, job: 'Yalının güvenlik sorumlusu', look: 'Kısa saç, koyu güvenlik üniforması', img: 'supheli_hakan.webp',
    q: [
      { id: 'h1', t: 'Görev tanımınız', a: 'Üç yıldır yalının güvenliğinden sorumluyum. Giriş çıkışları ben tutarım.' },
      { id: 'h2', t: 'O akşam neredeydiniz?', a: 'Ana kapıdaydım. Davetlilerin hepsini gördüm.' },
      { id: 'h3', t: 'Güvenlik sistemi çalışıyor muydu?', a: 'Bütün sistemler sorunsuz çalışıyordu.', claim: true, contra: 'D01', reveal: 'Ana salon kamerası bir haftadır arızalıydı. Bildirmedim… işimi kaybetmekten korktum. Ama teras kamerası kendi kartına kayıt yapar, o çalışıyordu.' },
      { id: 'h4', t: 'Sistem kayıtlarını verir misiniz?', a: 'Tabii. Dökümü Atlas Bey’e gönderiyorum.', gives: 'logs' },
    ] },
};

const PEOPLE = ['Demir Karaca', 'Defne Saran', 'Atlas Ergin', 'İdil Vural', 'Rauf Taner'];

// Görev akışı: her görevin tamamlanma koşulu gerçek oyun durumundan hesaplanır
const STAGES = [
  ['İlk görev', [['Demir ile görüş', (e) => e.intro], ['Ekipmanlarını kontrol et', (e) => e.equip], ['Sarıyer’e git', (e) => e.started]]],
  ['İlk inceleme', [['Salonu araştır', (e) => SCENES.salon.find.every((k) => e.ev.includes(k))], ['İlk delilleri topla', (e) => e.ev.length >= 3], ['Kurbanın kimliğini doğrula', (e) => e.victim]]],
  ['Kriminal araştırma', [['Delilleri Defne’ye teslim et', (e) => Object.keys(e.lab).length >= 1], ['İlk analizleri başlat', (e) => Object.keys(e.lab).length >= 2], ['Davet fotoğrafını incele', (e) => e.ids]]],
  ['Şüpheliler', [['Davetlilerin kimliklerini belirle', (e) => e.ids], ['İlk ifadeleri al', (e) => Object.keys(e.talk).filter((k) => e.talk[k].length).length >= 3], ['Çelişkileri tablete kaydet', (e) => e.contra.length >= 1]]],
  ['Yeni olay yeri', [['Çalışma odasını aç', (e) => sceneOpen('calisma')], ['Yırtılmış belgeyi birleştir', (e) => e.puz.p2], ['Bilgisayar ve mali kayıtları incele', (e) => e.puz.p7 && e.ev.includes('E07')]]],
  ['Dijital araştırma', [['Atlas ile görüş', (e) => e.atlas], ['Mesajları ve güvenlik kayıtlarını incele', (e) => e.puz.p5 && e.ev.includes('D01')], ['Zaman çizelgesini oluştur', (e) => e.puz.p6]]],
  ['Son araştırma', [['Teras ve bahçeyi incele', (e) => sceneOpen('teras') && e.ev.includes('E10') && e.ev.includes('E11')], ['Kayıp tabloyu bul', (e) => e.ev.includes('E12')], ['Tamamlanan analizleri değerlendir', (e) => Object.keys(LAB).every((k) => e.lab[k]?.read)], ['Şüphelilerin ek ifadelerini al', (e) => e.contra.length >= 4]]],
  ['Gerçeğe ulaş', [['Gerçeklik panosunu tamamla', (e) => e.puz.p8], ['Suç aletini, motivasyonu ve faili belirle', (e) => e.solved]]],
  ['Bölüm finali', [['Demir’e raporunu sun ve ödülünü al', (e) => e.rewarded], ['Rauf’un sahnesini izle', (e) => e.rauf]]],
];

// ---------------------------------------------------------------------------
// 2) KAYIT: sürüm geçişi, onarım, dışa / içe aktarma
// ---------------------------------------------------------------------------
const SAVE_VERSION = 28; // çekirdek kayıt sürümüyle aynı
function freshE1() {
  return { v: 1, intro: false, equip: false, started: false, ev: [], seen: [], photos: [], details: [], victim: false, ids: false,
    lab: {}, puz: {}, talk: {}, contra: [], flags: [], atlas: false, logs: false, notes: '', board: [], wrong: 0, hints: 0,
    solved: false, rewarded: false, rauf: false, grade: null, scene: 'salon', newScenes: [],
    jobs: {}, freeUsed: [], scans: {}, finalChecks: 0, reads: [], grace: [] };
}
function migrate() {
  if (!s) return;
  if (typeof s !== 'object') { s = null; return; }
  s.gold = Number.isFinite(s.gold) ? s.gold : 250;
  s.credit = Number.isFinite(s.credit) ? s.credit : 5;
  s.xp = Number.isFinite(s.xp) ? s.xp : 0;
  s.owned = Array.isArray(s.owned) ? s.owned : [];
  s.met = Array.isArray(s.met) ? s.met : [];
  s.skills = s.skills && typeof s.skills === 'object' ? s.skills : {};
  s.completedCases = Array.isArray(s.completedCases) ? s.completedCases : [];
  s.badges = Array.isArray(s.badges) ? s.badges : [];
  const base = freshE1();
  const cur = s.e1 && typeof s.e1 === 'object' ? s.e1 : {};
  for (const k of Object.keys(base)) {
    if (cur[k] === undefined || (Array.isArray(base[k]) && !Array.isArray(cur[k])) || (base[k] && typeof base[k] === 'object' && !Array.isArray(base[k]) && (typeof cur[k] !== 'object' || Array.isArray(cur[k])))) cur[k] = base[k];
  }
  cur.ev = cur.ev.filter((k) => EV[k]);
  s.e1 = cur;
  GA.migrateCore();
  s.saveVersion = SAVE_VERSION;
}
let saveWarning = '';
(function checkSave() {
  const raw = gaStorage.getItem('ga-save-v44btest');
  if (raw && !s) {
    saveWarning = 'Kayıt dosyası okunamadı (bozuk olabilir). Eski kayıt “ga-save-yedek” adıyla saklandı; yeni kariyer başlatabilir veya ayarlardan kayıt içe aktarabilirsin.';
    try { gaStorage.setItem('ga-save-v44btest-yedek', raw); } catch (e) { /* yoksay */ }
  }
  try { migrate(); } catch (e) { saveWarning = 'Kayıt onarılamadı; yeni kariyer başlatman gerekebilir.'; s = null; }
  if (s) save();
})();
const E = () => s.e1;
function persist() { try { gaStorage.setItem('ga-save-v44btest', JSON.stringify(s)); } catch (e) { toast('Kayıt yapılamadı: tarayıcı depolaması kullanılamıyor. İlerlemen bu oturumla sınırlı.'); } }
function exportSave() {
  const blob = new Blob([JSON.stringify(s, null, 1)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'gercegin-anatomisi-kayit.json';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
function importSave(input) {
  const f = input.files && input.files[0];
  if (!f) return;
  f.text().then((t) => {
    let d;
    try { d = JSON.parse(t); } catch (e) { toast('Bu dosya geçerli bir kayıt değil.'); return; }
    if (!d || typeof d !== 'object' || typeof d.name !== 'string') { toast('Bu dosya geçerli bir kayıt değil.'); return; }
    if (!confirm('Mevcut kariyer içe aktarılan kayıtla değiştirilsin mi?')) return;
    s = d; migrate(); persist(); toast('Kayıt içe aktarıldı.'); go('center');
  });
}

// ---------------------------------------------------------------------------
// 3) YARDIMCILAR
// ---------------------------------------------------------------------------
const $ = (q, r = document) => r.querySelector(q);
const has = (k) => E().ev.includes(k);
const flag = (k) => E().flags.includes(k);
function setFlag(k) { if (!flag(k)) E().flags.push(k); }
function sceneOpen(id) {
  const e = E();
  if (id === 'salon') return e.started;
  if (id === 'calisma') return e.started && Object.keys(e.talk).filter((k) => e.talk[k].length).length >= 3 && Object.keys(e.lab).length >= 1;
  if (id === 'teras') return !!(e.puz.p5 && e.puz.p6);
  return false;
}
function cond(c) { // soru kilidi koşulu
  if (c === 'ids') return E().ids;
  if (c === 'calisma') return sceneOpen('calisma');
  if (/^p\d$/.test(c)) return !!E().puz[c];
  return has(c);
}
function condText(c) {
  if (c === 'ids') return 'Davetlilerin kimlikleri belirlenince açılır';
  if (c === 'calisma') return 'Çalışma odası açılınca sorulabilir';
  if (c === 'p2') return 'Yırtılmış belge birleştirilince açılır';
  if (c === 'p3') return 'Parmak izi karşılaştırması tamamlanınca açılır';
  return `“${EV[c]?.name || c}” bulununca açılır`;
}
function skill(name, n) { s.skills[name] = (s.skills[name] || 0) + n; }
function xp(n, sk, sn) { GA.addXp(n, sk, sn); } // uzmanlık ve yetenek deneyim bonusları dahil
function toast(t, kind) {
  const el = document.createElement('div');
  el.className = 'e1-toast' + (kind ? ' ' + kind : '');
  el.textContent = t;
  let box = document.getElementById('e1-toasts');
  if (!box) { box = document.createElement('div'); box.id = 'e1-toasts'; document.body.append(box); }
  box.append(el);
  setTimeout(() => el.classList.add('out'), 2600);
  setTimeout(() => el.remove(), 3100);
}
function img(name) { return ART + name; }
// Görsel yuvası: dosya varsa yüklenir; yoksa açıkça "görsel bekleniyor" yazar.
const artOk = {};
function probe(name) {
  if (name in artOk) return artOk[name];
  artOk[name] = null;
  const i = new Image();
  i.onload = () => { artOk[name] = true; if (s && page.startsWith('e1')) render(); };
  i.onerror = () => { artOk[name] = false; };
  i.src = img(name);
  return null;
}
function evThumb(k, big) {
  const name = 'delil_' + k.toLowerCase() + '.webp';
  probe(name);
  return artOk[name]
    ? `<img class="e1-evimg" src="${img(name)}" alt="${esc(EV[k].name)}">`
    : `<span class="e1-evcode${big ? ' big' : ''}" title="Görsel bekleniyor: ${ART}${name}"><b>${k}</b><small>${esc(EV[k].name)}</small></span>`;
}
function suspectArt(id) {
  const n = SUSPECTS[id].img;
  probe(n);
  return artOk[n]
    ? `<img class="e1-sus-img" src="${img(n)}" alt="${esc(SUSPECTS[id].name)}">`
    : `<div class="e1-sus-slot" title="Görsel bekleniyor: ${ART}${n}"><span>Portre bekleniyor</span><small>${ART}${n}</small></div>`;
}
const fmt = (sec) => `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;

// ---------------------------------------------------------------------------
// 4) SES: Türkçe seslendirme (tarayıcı sesi), ortam sesi
// ---------------------------------------------------------------------------
let ambient = null;
function ambientStart(kind) {
  ambientStop();
  if (gaStorage.getItem('ga-sound') !== '1') return;
  try {
    const c = new (window.AudioContext || window.webkitAudioContext)();
    const len = c.sampleRate * 2, buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    const src = c.createBufferSource(); src.buffer = buf; src.loop = true;
    const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = kind === 'lamp' ? 250 : 520;
    const g = c.createGain(); g.gain.value = 0.012;
    const lfo = c.createOscillator(), lg = c.createGain(); lfo.frequency.value = 0.12; lg.gain.value = 0.01;
    lfo.connect(lg); lg.connect(g.gain);
    src.connect(f); f.connect(g); g.connect(c.destination); src.start(); lfo.start();
    ambient = c;
    if (kind !== 'lamp') setTimeout(() => horn(c), 2500);
  } catch (e) { ambient = null; }
}
function horn(c) {
  if (!ambient || c !== ambient) return;
  const o = c.createOscillator(), o2 = c.createOscillator(), g = c.createGain();
  o.frequency.value = 110; o2.frequency.value = 165; o.type = o2.type = 'sawtooth';
  const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 400;
  g.gain.setValueAtTime(0.0001, c.currentTime);
  g.gain.exponentialRampToValueAtTime(0.02, c.currentTime + 0.6);
  g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + 2.6);
  o.connect(f); o2.connect(f); f.connect(g); g.connect(c.destination);
  o.start(); o2.start(); o.stop(c.currentTime + 2.7); o2.stop(c.currentTime + 2.7);
}
function ambientStop() { if (ambient) { try { ambient.close(); } catch (e) { /* */ } ambient = null; } }

// ---------------------------------------------------------------------------
// 5) DİYALOG: çekirdek motor (harf harf yazı, ses dosyası eşlemesi, geçmiş)
// ---------------------------------------------------------------------------
function say(lines, opts = {}) { GA.dlg.say(lines, Object.assign({ id: 's1b04' }, opts)); }
function endTalk() { GA.dlg.end(); }

// ---------------------------------------------------------------------------
// 6) AÇILIŞ: Boğaz sahnesi → merkez → ekip konuşmaları → iki seçenek
// ---------------------------------------------------------------------------
function playIntro() {
  const ov = document.createElement('div');
  ov.id = 'e1-cine';
  ov.innerHTML = `<div class="e1-cine-img" style="background-image:url('${A.map}')"></div><div class="e1-cine-water"></div><div class="e1-cine-ferry"></div>
    <div class="e1-cine-title"><small>SEZON 1 · İSTANBUL</small><h1>Yalıdaki Ölüm</h1><p>Bölüm 04 · Sarıyer</p></div>
    <button class="e1-cine-skip">Geç</button>`;
  document.body.append(ov);
  ambientStart('day');
  let ended = false;
  const finish = () => {
    if (ended) return;
    ended = true;
    ov.classList.add('out');
    setTimeout(() => { ov.remove(); ambientStop(); go('center'); setTimeout(introTalk, 400); }, 700);
  };
  ov.querySelector('.e1-cine-skip').onclick = finish;
  setTimeout(finish, 6500);
}
function introTalk() {
  say([
    [0, 'Masamda büyük bir dosya var. Sarıyer’de bir yalıdan şüpheli ölüm ihbarı geldi. İlk rapor doğal bir ölüm olabileceğini söylüyor. Ama bazı ayrıntılar birbirini tutmuyor.'],
    [0, 'Bu dosyada bütün ekip birlikte çalışacak; sana her şeyi hazır vermeyeceğiz. Bakacak, sorgulayacak ve düşüneceksin. Unutma, gördüğün her şey bir delil değildir. Ama küçük bir ayrıntı bütün soruşturmayı değiştirebilir.'],
    [1, 'Ekipmanlarını kontrol ettim. Olay yerinde bulduğun delilleri bana getir. Birlikte inceleyeceğiz.'],
    [2, 'Tabletini yanına al. Topladığın bilgiler, ifadeler ve görevler orada olacak. Dijital bir iz bulursan beni ara.'],
    [3, 'İnsanların söyledikleri kadar söylemedikleri de önemli. Ama kimseyi kanıt olmadan suçlama.'],
    [4, 'Yeni bir dosya bazen çok eski bir hikâyenin devamıdır. Gözünü açık tut, genç araştırmacı.'],
  ], { choices: [
    ['Hazırım, göreve başlayalım.', () => { markIntro(); openMapCase(); }],
    ['Ekipmanlarımı kontrol etmek istiyorum.', () => { markIntro(); go('inventory'); }],
  ] });
}
function markIntro() { if (!E().intro) { E().intro = true; xp(10); persist(); } }

// ---------------------------------------------------------------------------
// 7) HARİTA: Sarıyer önizlemesi
// ---------------------------------------------------------------------------
GA.registerEpisode(GA.SARIYER, { select: function (el) {
  probe('yali_dis.webp');
  const e = E();
  el.innerHTML = `<div class="e1-preview">
    ${artOk['yali_dis.webp'] ? `<img src="${img('yali_dis.webp')}" alt="Sarıyer yalısı">` : `<div class="e1-slot small"><b>Görsel bekleniyor</b><small>${ART}yali_dis.webp</small></div>`}
    <div><small>SEZON 1 · BÖLÜM 04 · SARIYER${GA.caseStatus(GA.SARIYER).includes('erken') ? ' · ERKEN ERİŞİM' : ''}</small><h3>${EP.title}</h3>
    <p>${EP.summary}</p>
    <p><b>Zorluk:</b> ${EP.difficulty} · <b>Olası ödüller:</b> ${EP.rewards.gold} altın, ${EP.rewards.xp} XP, ${EP.rewards.credit} kriminal kredi, rozet, ofis tablosu</p>
    ${GA.caseStatus(GA.SARIYER).includes('erken') ? '<p class="ga-note">Geliştirme sürümü: Bölüm 01–03 yapım aşamasında olduğu için bu bölüm erken erişimle açık. Normal sırada önceki üç bölümde öğretilen mekanikleri kullanır.</p>' : ''}
    <button class="e1-primary" onclick="e1.startCase()">${e.started ? (e.rewarded ? 'Olay yerlerine dön' : 'Soruşturmaya devam et') : 'Soruşturmaya başla'}</button></div></div>`;
  el.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
} });
function openMapCase() { go('map'); setTimeout(() => { mapOpen23(0); window.caseSelect23(GA.SARIYER); }, 30); }
let introAuto = false;
function startCase() {
  const e = E();
  s.activeCase = 'e1'; // ortak ekranlar bu dosyaya geçer (Bölüm 01 ilerlemesi korunur)
  if (!e.started) {
    e.started = true;
    if (!e.intro) e.intro = true;
    xp(10);
    persist();
  }
  e.scene = 'salon';
  go('e1scene');
  if (!e.seen.length) setTimeout(() => say(SCENES.salon.intro.concat([[0, 'Ekranın sol üstünde görevlerin, altta topladığın deliller var. Bir nesneye dokun, sonra ne yapacağını seç.']])), 500);
}

// ---------------------------------------------------------------------------
// 8) OLAY YERİ
// ---------------------------------------------------------------------------
let scanUntil = 0;
function scan() {
  const e = E();
  if ((e.scans[e.scene] || 0) >= GA.sum('scan')) return;
  e.scans[e.scene] = (e.scans[e.scene] || 0) + 1; persist();
  scanUntil = Date.now() + 4000;
  const left = SCENES[e.scene].objects.filter((o) => o.ev && !has(o.ev)).length;
  toast(left ? `Alan taraması: ${left} delil bölgesi işaretlendi.` : 'Alan taraması: bu mekânda toplanacak delil kalmadı.');
  refreshHud();
  setTimeout(refreshHud, 4100);
}
let sel = null, zoom = 1, panX = 0, panY = 0, miss = [], lockUntil = 0, hintLevel = {}, taskOpen = !matchMedia('(max-width:700px)').matches;
function sceneView() {
  const e = E(), sc = SCENES[e.scene];
  probe(sc.img);
  const art = artOk[sc.img];
  const found = sc.find.filter(has).length;
  const tasks = currentStage();
  return `<div class="e1-scene ${art ? 'has-art' : 'no-art'} light-${sc.light}" id="e1-scene">
    <div class="e1-world" id="e1-world" style="transform:translate(${panX}px,${panY}px) scale(${zoom})">
      ${art ? `<img class="e1-bg" src="${img(sc.img)}" alt="${esc(sc.name)}" draggable="false">` : `<div class="e1-slot"><b>Görsel bekleniyor</b><span>${esc(sc.name)}</span><small>${ART}${sc.img} · 2560×1440</small><em>Nesneler görsel gelince bu konumlarda görünmez etkileşim alanı olur. Şimdilik adlarıyla işaretli.</em></div>`}
      <div class="e1-ambient"></div>
      ${sc.objects.map((o) => {
        const done = o.ev ? has(o.ev) : e.seen.includes(o.id);
        const hint = (hintLevel.target === o.id && hintLevel.lv >= 2) || (scanUntil > Date.now() && o.ev && !has(o.ev) && (!o.needs || flag(o.needs)));
        return `<button class="e1-obj${sel === o.id ? ' sel' : ''}${done ? ' done' : ''}${hint ? ' hint' : ''}" style="left:${o.box[0]}%;top:${o.box[1]}%;width:${o.box[2]}%;height:${o.box[3]}%" data-obj="${o.id}" aria-label="${esc(objName(o))}"><span>${esc(objName(o))}</span></button>`;
      }).join('')}
    </div>
    <div class="e1-scene-title"><small>${EP.place.toUpperCase()} · BÖLÜM 04</small><b>${esc(sc.name)}</b></div>
    <div class="e1-tasks${taskOpen ? '' : ' closed'}">
      <button class="e1-tasks-head" onclick="e1.toggleTasks()">Görevler · ${esc(tasks.name)} <span>${tasks.items.filter((t) => t.done).length}/${tasks.items.length}</span></button>
      ${taskOpen ? `<ul>${tasks.items.map((t) => `<li class="${t.done ? 'done' : ''}">${esc(t.name)}</li>`).join('')}</ul>
      <div class="e1-findlist"><small>Bulunacaklar ${found}/${sc.find.length}</small>${sc.find.map((k) => `<span class="${has(k) ? 'ok' : ''}">${esc(EV[k].name)}</span>`).join('')}</div>
      <div class="e1-scenes">${Object.keys(SCENES).map((k) => `<button ${sceneOpen(k) ? '' : 'disabled'} class="${e.scene === k ? 'active' : ''}" onclick="e1.toScene('${k}')">${esc(SCENES[k].short)}${sceneOpen(k) ? '' : ' · kilitli'}</button>`).join('')}</div>` : ''}
    </div>
    <nav class="e1-quick" aria-label="Hızlı erişim">
      ${[['center', 'Merkez'], ['tablet', 'Tablet'], ['lab', 'Laboratuvar'], ['digital', 'Bilişim'], ['suspects', 'Şüpheliler'], ['archive', 'Arşiv']].map(([p, t]) => `<button onclick="go('${p}')">${t}${p === 'lab' && labReady() ? '<i class="e1-dot"></i>' : ''}</button>`).join('')}
      <button onclick="e1.hint()">İpucu</button>
      ${GA.sum('scan') ? `<button onclick="e1.scan()" ${(e.scans[e.scene] || 0) >= GA.sum('scan') ? 'disabled' : ''}>Alan taraması ${GA.sum('scan') - (e.scans[e.scene] || 0)}</button>` : ''}
    </nav>
    <div class="e1-zoom"><button onclick="e1.zoomBy(1.25)" aria-label="Yakınlaştır">+</button><button onclick="e1.zoomBy(0.8)" aria-label="Uzaklaştır">−</button><button onclick="e1.zoomReset()">Ortala</button></div>
    <div class="e1-evbar" id="e1-evbar">${e.ev.length ? e.ev.map((k) => `<button onclick="e1.evInfo('${k}')" title="${esc(EV[k].name)}">${evThumb(k)}</button>`).join('') : '<small>Toplanan deliller burada görünecek.</small>'}</div>
    <div id="e1-closeup"></div>
  </div>`;
}
function objName(o) { return o.ev ? EV[o.ev].name : o.name; }
function bindScene() {
  const sc = $('#e1-scene'), w = $('#e1-world');
  if (!sc) return;
  let drag = null;
  sc.addEventListener('pointerdown', (ev) => {
    if (ev.target.closest('button,#e1-closeup,.e1-tasks,.e1-evbar,.e1-quick')) return;
    drag = { x: ev.clientX, y: ev.clientY, px: panX, py: panY, moved: false };
  });
  sc.addEventListener('pointermove', (ev) => {
    if (!drag) return;
    const dx = ev.clientX - drag.x, dy = ev.clientY - drag.y;
    if (Math.hypot(dx, dy) > 6) drag.moved = true;
    if (drag.moved) { setPan(drag.px + dx, drag.py + dy); w.style.transform = `translate(${panX}px,${panY}px) scale(${zoom})`; }
  });
  sc.addEventListener('pointerup', (ev) => {
    if (drag && !drag.moved && ev.target.closest('.e1-world')) misClick();
    drag = null;
  });
  sc.addEventListener('wheel', (ev) => { ev.preventDefault(); zoomBy(ev.deltaY < 0 ? 1.1 : 0.9); }, { passive: false });
  sc.querySelectorAll('[data-obj]').forEach((b) => b.addEventListener('click', (ev) => { ev.stopPropagation(); pickObj(b.dataset.obj); }));
}
function setPan(x, y) {
  const sc = $('#e1-scene');
  const mx = sc ? (sc.clientWidth * (zoom - 1)) / 2 + sc.clientWidth * 0.03 : 0, my = sc ? (sc.clientHeight * (zoom - 1)) / 2 + sc.clientHeight * 0.03 : 0;
  panX = Math.max(-mx, Math.min(mx, x));
  panY = Math.max(-my, Math.min(my, y));
}
function zoomBy(k) { zoom = Math.max(1, Math.min(2.2, zoom * k)); setPan(panX, panY); const w = $('#e1-world'); if (w) w.style.transform = `translate(${panX}px,${panY}px) scale(${zoom})`; }
function zoomReset() { zoom = 1; panX = panY = 0; zoomBy(1); }
function misClick() {
  // Rastgele tıklama koruması: kısa sürede çok sayıda boş tıklama dikkat cezası getirir
  const now = Date.now();
  miss = miss.filter((t) => now - t < 4000);
  miss.push(now);
  const L = GA.lock(); // saha uzmanlığı cezayı geciktirir ve kısaltır
  if (miss.length >= L.at) { lockUntil = now + L.ms; miss = []; toast('Dikkatini topla. Rastgele dokunmak yerine ortamı incele.', 'warn'); }
}
function pickObj(id) {
  if (Date.now() < lockUntil) { toast('Birkaç saniye bekle ve ortama yeniden bak.', 'warn'); return; }
  const e = E(), sc = SCENES[e.scene], o = sc.objects.find((x) => x.id === id);
  if (!o) return;
  sel = id;
  if (hintLevel.target === id) hintLevel = {};
  if (!e.seen.includes(id)) { e.seen.push(id); skill('Gözlem', 1); persist(); }
  if (o.flag) setFlag(o.flag);
  openCloseup(o);
  document.querySelectorAll('.e1-obj').forEach((b) => b.classList.toggle('sel', b.dataset.obj === id));
}
function openCloseup(o) {
  const e = E(), box = $('#e1-closeup');
  if (!box) return;
  box.classList.toggle('left', o.box[0] + o.box[2] / 2 > 50); // panel nesnenin karşı tarafında açılır
  if (o.needs && !flag(o.needs)) {
    box.innerHTML = closeupShell(o, `<p>${esc(o.lockText)}</p>`, '');
    return;
  }
  if (o.kind === 'victim') {
    box.innerHTML = closeupShell(o, `<p>${esc(o.text)}</p>`, e.victim ? '<span class="e1-okline">Kimlik doğrulandı: Vedat Arslan</span>' : '<button class="e1-primary" onclick="e1.verifyVictim()">Kimliği doğrula</button>');
    return;
  }
  if (!o.ev) {
    box.innerHTML = closeupShell(o, `<p>${esc(o.text)}</p>`, '<small>Bu nesne kayda geçti; delil olarak toplanmadı.</small>');
    persist();
    return;
  }
  const d = EV[o.ev], got = has(o.ev), det = e.details.includes(o.ev), photo = e.photos.includes(o.ev);
  const unit = d.unit;
  const send = got && unit ? (unit === 'lab' ? `<button onclick="go('lab')">Laboratuvara gönder</button>` : unit === 'digital' ? `<button onclick="go('digital')">Atlas’a gönder</button>` : unit === 'archive' ? `<button onclick="go('archive')">Rauf’a götür</button>` : unit === 'finance' ? `<button onclick="go('digital')">Mali incelemeye gönder</button>` : `<button onclick="e1.puzzle('${unit.split(':')[1]}')">Şimdi incele</button>`) : '';
  box.innerHTML = closeupShell(o, `
    <div class="e1-close-art${box.dataset.big === o.id ? ' big' : ''}" id="e1-close-art">${evThumb(o.ev, true)}</div>
    <p>${esc(d.desc)}</p>
    ${det ? `<p class="e1-detail">Büyüteç: ${esc(d.detail)}</p>` : ''}
    ${o.ev === 'E04' && got && !e.ids ? '<p class="e1-detail">Fotoğraftaki kişileri tanımlaman gerekiyor.</p>' : ''}`,
  `<button onclick="e1.magnify('${o.ev}')" ${det ? 'disabled' : ''}>Büyüteçle incele</button>
   <button onclick="e1.photo('${o.ev}')" ${photo ? 'disabled' : ''}>${photo ? 'Fotoğraflandı' : 'Fotoğraf çek'}</button>
   <button onclick="e1.bigger('${o.id}')">Büyüt</button>
   ${got ? '<span class="e1-okline">Delil çantasında</span>' : `<button class="e1-primary" onclick="e1.collect('${o.ev}')">Delil olarak topla</button>`}
   ${send}
   ${o.ev === 'E04' && got && !e.ids ? '<button class="e1-primary" onclick="e1.identify()">Kişileri tanımla</button>' : ''}`);
}
function closeupShell(o, body, actions) {
  return `<div class="e1-close" role="dialog" aria-label="${esc(objName(o))}"><button class="e1-x" onclick="e1.closeCloseup()" aria-label="Kapat">×</button>
    <div class="tag">YAKIN İNCELEME${o.ev ? ' · ' + o.ev : ''}</div><h3>${esc(objName(o))}</h3>${body}<div class="e1-actions">${actions}</div></div>`;
}
function closeCloseup() { sel = null; const b = $('#e1-closeup'); if (b) b.innerHTML = ''; document.querySelectorAll('.e1-obj.sel').forEach((x) => x.classList.remove('sel')); }
function reopen() { const e = E(); const o = SCENES[e.scene].objects.find((x) => x.id === sel); if (o) openCloseup(o); }
function magnify(k) { const e = E(); if (!e.details.includes(k)) { e.details.push(k); skill('Gözlem', 2); persist(); } reopen(); }
function photo(k) { const e = E(); if (!e.photos.includes(k)) { e.photos.push(k); persist(); flash(); } reopen(); }
function bigger(id) { const b = $('#e1-closeup'); b.dataset.big = b.dataset.big === id ? '' : id; reopen(); }
function flash() { const f = document.createElement('div'); f.className = 'e1-flash'; document.body.append(f); setTimeout(() => f.remove(), 400); }
function verifyVictim() {
  const e = E();
  if (e.victim) return;
  e.victim = true; xp(15, 'Gözlem', 3); persist();
  toast('Kurbanın kimliği doğrulandı: Vedat Arslan');
  reopen(); refreshHud();
  checkStageToast();
}
function collect(k) {
  const e = E();
  if (has(k)) { toast('Bu delil zaten çantanda.'); return; }
  e.ev.push(k);
  xp(10, 'Gözlem', 2);
  if (SCENES.salon.find.every(has) && !e.puz.p1) { e.puz.p1 = true; xp(20, 'Gözlem', 5); toast('Bulmaca 1 tamamlandı: olay yeri keşfi'); }
  persist();
  flyToBar(k);
  GA.audio.sfx('yeni_delil');
  toast(`${EV[k].name} delil çantasına eklendi`);
  reopen();
  setTimeout(refreshHud, 650);
  checkStageToast();
}
function flyToBar(k) {
  const from = $('#e1-close-art'), to = $('#e1-evbar');
  if (!from || !to) return;
  const a = from.getBoundingClientRect(), b = to.getBoundingClientRect();
  const c = from.cloneNode(true);
  c.className = 'e1-fly';
  Object.assign(c.style, { left: a.left + 'px', top: a.top + 'px', width: a.width + 'px', height: a.height + 'px' });
  document.body.append(c);
  c.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${b.left + b.width / 2 - a.left - a.width / 2}px,${b.top - a.top}px) scale(.2)`, opacity: 0.2 }], { duration: 600, easing: 'cubic-bezier(.5,0,.3,1)' }).onfinish = () => c.remove();
}
function refreshHud() {
  if (page !== 'e1scene') return;
  const keep = $('#e1-closeup')?.innerHTML, big = $('#e1-closeup')?.dataset.big;
  render();
  const b = $('#e1-closeup');
  if (b && keep) { b.innerHTML = keep; b.dataset.big = big || ''; reopen(); }
}
function toScene(k) {
  if (!sceneOpen(k)) return;
  const e = E();
  e.scene = k; sel = null; zoom = 1; panX = panY = 0;
  const first = !e.newScenes.includes(k);
  if (first) e.newScenes.push(k);
  persist();
  go('e1scene');
  if (first && SCENES[k].intro) setTimeout(() => say(SCENES[k].intro), 400);
}
function evInfo(k) {
  const d = EV[k];
  const box = $('#e1-closeup');
  if (!box) return;
  box.innerHTML = `<div class="e1-close"><button class="e1-x" onclick="e1.closeCloseup()" aria-label="Kapat">×</button><div class="tag">DELİL · ${k}</div><h3>${esc(d.name)}</h3>
    <div class="e1-close-art">${evThumb(k, true)}</div><p>${esc(d.desc)}</p>${E().details.includes(k) ? `<p class="e1-detail">${esc(d.detail)}</p>` : ''}<p><small>Yer: ${d.scene ? esc(SCENES[d.scene].name) : 'Dijital kayıt'} · Amaç: ${esc(d.aim)} · Durum: ${esc(evStatus(k))}</small></p></div>`;
}
function evStatus(k) {
  const e = E();
  const labs = Object.keys(LAB).filter((l) => LAB[l].needs.includes(k));
  if (labs.length) {
    const st = labs.map((l) => (e.lab[l]?.read ? 'analiz tamam' : e.lab[l] ? 'analizde' : 'analiz bekliyor'));
    return st.join(', ');
  }
  if (k === 'E06') return e.puz.p2 ? 'birleştirildi' : 'birleştirilmeyi bekliyor';
  if (k === 'E07') return e.puz.p5 ? 'yazışmalar düzenlendi' : 'Atlas’ı bekliyor';
  if (k === 'E08') return e.puz.p7 ? 'incelendi' : e.jobs.F1?.read ? 'mali inceleme tamam, karşılaştırma bekliyor' : e.jobs.F1 ? 'mali incelemede' : 'mali incelemeyi bekliyor';
  if (k === 'E11') return e.flags.includes('kamera') ? 'kayıt incelendi' : e.jobs.D1?.read ? 'kart kurtarıldı, izlenmeyi bekliyor' : e.jobs.D1 ? 'kart kurtarılıyor' : 'Atlas’ı bekliyor';
  if (k === 'E10') return e.flags.includes('telefon') ? 'arama kaydı incelendi' : 'Atlas’ı bekliyor';
  if (k === 'E12') return e.rauf ? 'Rauf inceledi' : 'bulundu';
  return 'kayıtta';
}

// Davet fotoğrafındaki kişileri tanımlama
function identify() {
  const figs = [
    ['A', 'Krem renkli blazer, koyu kumral saç; kurbanla yüz yüze, gergin.', 'selin'],
    ['B', 'Boynunda fotoğraf makinesi, dalgalı saç; karenin kenarında, bulanık.', 'kerem'],
    ['C', 'Kırlaşmış saç, koyu tebeşir çizgili takım; elinde telefon.', 'murat'],
    ['D', 'Kısa kızıl-kahverengi saç, modern siyah elbise.', 'leyla'],
  ];
  const names = ['selin', 'kerem', 'murat', 'leyla'];
  modal(`<div class="tag">DAVET FOTOĞRAFI · 21:52</div><h2>Fotoğraftaki kişileri tanımla</h2>
    <p>Davetli listesi ve kişilerin tarifleri tablette. Her figürü doğru kişiyle eşleştir.</p>
    <div class="e1-idgrid">${figs.map(([f, t]) => `<label class="e1-idrow"><span class="e1-idfig">${f}</span><span>${esc(t)}</span><select data-f="${f}"><option value="">Seç</option>${names.map((n) => `<option value="${n}">${esc(SUSPECTS[n].name)}</option>`).join('')}</select></label>`).join('')}</div>
    <p class="e1-msg" id="e1-idmsg"></p><div class="e1-actions"><button class="e1-primary" id="e1-idok">Kontrol et</button>${hintBtn('ids')}</div>`, (root) => {
    root.querySelector('#e1-idok').onclick = () => {
      const pick = [...root.querySelectorAll('select')].map((x) => x.value);
      const ok = pick.every((v, i) => v === figs[i][2]);
      if (ok) {
        E().ids = true; xp(20, 'Gözlem', 4); persist(); closeModal(); toast('Davetlilerin kimlikleri belirlendi. Şüpheliler odası güncellendi.');
        say([[3, 'Dört davetli ve güvenlik sorumlusu Hakan Yücel. Şüpheliler odasında onları tek tek dinleyelim. Gerginlik suçluluk değildir; ifadeleri delillerle karşılaştıracağız.']]);
        refreshHud();
      } else { wrong(); root.querySelector('#e1-idmsg').textContent = 'Eşleştirmelerden en az biri tutmuyor. Kıyafet ve meslek ipuçlarını yeniden düşün: fotoğrafı kim çekiyor olabilir?'; }
    };
  });
}

// İpucu sistemi: 1) yönlendirme 2) vurgulama 3) açık destek
function hint() {
  const e = E();
  if (page !== 'e1scene') return;
  const sc = SCENES[e.scene];
  let target = sc.objects.find((o) => o.ev && !has(o.ev) && (!o.needs || flag(o.needs))) || sc.objects.find((o) => o.needs && !flag(o.needs) && !has(o.ev)) && sc.objects.find((o) => o.id === 'izler');
  if (!target && !e.victim && e.scene === 'salon') target = sc.objects.find((o) => o.kind === 'victim');
  if (!target) { say([[0, 'Bu mekânda şimdilik bulunacak önemli bir şey kalmadı. Görev listene ve tablete bak.']]); return; }
  const lv = hintLevel.target === target.id ? Math.min(3, hintLevel.lv + 1) : Math.min(3, GA.hintStart());
  hintLevel = { target: target.id, lv };
  const free = GA.useHint(e, 'sahne:' + e.scene);
  if (!free) e.hints++; else toast(`Bu ipucu performans puanını etkilemedi (${free}).`);
  persist();
  const name = objName(target);
  if (lv === 1) say([[1, target.ev ? `Bu mekânda yerinde durmayan bir şey daha var. ${EV[target.ev].aim} için önemli olabilir.` : 'Henüz incelemediğin bir ayrıntı var. Işığın ve gölgelerin düştüğü yerlere bak.']]);
  if (lv >= 2) { refreshHud(); toast(lv === 2 ? 'İlgili bölge vurgulandı.' : `Aradığın: ${name}`); }
  if (lv === 3) say([[1, `Açık söyleyeyim: “${name}”. Vurgulanan alana dokun.`]]);
}
function hintBtn(key) { return `<button onclick="e1.puzzleHint('${key}')">İpucu</button>`; }
const PHINT = {
  ids: ['Fotoğrafı çeken kişi karenin içinde olamaz… ya da kenarda bulanık görünür.', 'Krem blazer bir mimarın, tebeşir çizgili takım bir yatırımcının kıyafeti olabilir.', 'A: Selin, B: Kerem, C: Murat, D: Leyla.'],
  p2: ['Önce kenarları düz olan parçaları köşelere yerleştir.', 'Antetli başlık üst sıraya, imza alt sıraya gider.', 'Parçaların arkasındaki küçük numaralar satır sırasını gösterir: parçaya dokununca alt köşede görünür.'],
  p3: ['Önce desen tipine bak: halka, döngü ya da kemer.', 'Kısmi izde sağa açılan bir döngü ve döngünün altında bir çatallanma var.', 'Doğru aday “C”. İşaretli üç noktanın karşılığını adayda bul.'],
  p4: ['Renk tek başına yetmez; dokuma tipine ve çizgiye bak.', 'Örnekte ince, açık renkli dikey çizgiler var.', 'Koyu lacivert tebeşir çizgili yün: Murat Soyer’in takımı.'],
  p5: ['Her mesaj bir öncekine cevap veriyor. Selamlaşmayla başla.', 'Bağıştan söz eden mesaj, avansı soran mesajdan önce gelir.', 'Doğru sıra: Vedat’ın daveti, Murat’ın cevabı, bağış kararı, avans sorusu, iade cevabı, tehdit.'],
  p6: ['Saatleri olan kayıtları önce sırala.', 'Ajanda 21:30 ve 21:40, fotoğraf 21:52, arama 21:58.', 'Murat’ın “22:00’de ayrıldım” ifadesi, 22:48’deki otopark kaydıyla çelişiyor; onu işaretle.'],
  p7: ['Avansı kimin aldığına dekonttan bak.', 'Sözleşmenin 4. maddesi: satış gerçekleşmezse avans iade edilir.', 'Bağış satışı iptal eder; Murat 800.000 TL’yi iade etmek zorunda kalır.'],
  p8: ['Önce suç aletini kurbana bağla.', 'Her çelişkili ifade, onu çürüten delile bağlanmalı.', 'Bağlantılar: Heykel–Kurban, Kumaş–Murat, Bağış belgesi–Mali kayıt, Mali kayıt–Murat, Yazışmalar–“Bağışı bilmiyordum”, Teras kamerası–“22:00’de ayrıldım”.'],
};
const phLevel = {};
function puzzleHint(key) {
  const lv = Math.min(3, (phLevel[key] || 0) + 1);
  phLevel[key] = lv;
  const free = GA.useHint(E(), key);
  if (!free) E().hints++;
  persist();
  const t = PHINT[key][lv - 1];
  const m = $('#e1-modal .e1-msg');
  if (m) { m.textContent = `İpucu ${lv}/3: ${t}${free ? ` (performans puanını etkilemedi: ${free})` : ''}`; m.classList.add('hint'); }
  if (key === 'p2' && lv === 3) document.querySelectorAll('.e1-piece').forEach((p) => p.classList.add('numbered'));
}
function wrong() { E().wrong++; persist(); tone && tone(180); }

// ---------------------------------------------------------------------------
// 9) MODAL ve BULMACALAR
// ---------------------------------------------------------------------------
function modal(html, bind, cls) {
  closeModal();
  const m = document.createElement('div');
  m.id = 'e1-modal';
  m.innerHTML = `<div class="e1-modal-card ${cls || ''}" role="dialog" aria-modal="true"><button class="e1-x" onclick="e1.closeModal()" aria-label="Kapat">×</button>${html}</div>`;
  document.body.append(m);
  bind && bind(m);
}
function closeModal() { $('#e1-modal')?.remove(); }
function done(key, x, sk, sn, msg) {
  if (!E().puz[key]) GA.audio.sfx('bulmaca_tamam');
  const e = E();
  if (e.puz[key]) return false;
  e.puz[key] = true; xp(x, sk, sn); persist();
  toast(msg || 'Bulmaca tamamlandı');
  checkStageToast();
  return true;
}
function puzzle(key) {
  ({ p2: puzzleDoc, p3: puzzlePrint, p4: puzzleFabric, p5: puzzleMessages, p6: puzzleTimeline, p7: puzzleMoney, p8: () => go('e1board') })[key]?.();
}

// --- Bulmaca 2: yırtılmış belge (sürükle-bırak, 3×3)
const DOC_HTML = `<div class="e1-doc"><div class="e1-doc-head">ARSLAN KOLEKSİYONU<br><small>Yeniköy Cad. · Sarıyer / İstanbul</small></div>
  <h4>BAĞIŞ BEYANI</h4>
  <p>Koleksiyonumda 41 numarayla kayıtlı “Boğaz’da Sabah” (1911) adlı yağlıboya tablonun, herhangi bir satış ya da devir işlemine konu edilmeksizin İstanbul Resim ve Heykel Müzesi’ne bağışlanmasına karar verdim.</p>
  <p>Bu karar, daha önce görüşülen tüm satış girişimlerini geçersiz kılar. Ortağım Murat Soyer’e karar yazılı olarak bildirilmiştir.</p>
  <div class="e1-doc-sign"><span>Tarih: 14 Mart</span><span><i>V. Arslan</i><br>Vedat Arslan</span></div></div>`;
function puzzleDoc() {
  if (!has('E06')) { toast('Önce çalışma odasında belgeyi bulmalısın.'); return; }
  const e = E();
  const order = [...Array(9).keys()].sort(() => Math.random() - 0.5);
  modal(`<div class="tag">BULMACA 2 · BELGE BİRLEŞTİRME</div><h2>Yırtılmış belge</h2>
    <p>${e.puz.p2 ? 'Belge birleştirildi.' : 'Parçaları sürükleyip doğru yerlerine bırak. Doğru yere gelen parça yerine oturur.'}</p>
    <div class="e1-docwrap"><div class="e1-docgrid" id="e1-docgrid">${[...Array(9).keys()].map((i) => `<div class="e1-cell" data-cell="${i}">${e.puz.p2 ? piece(i, true) : ''}</div>`).join('')}</div>
    <div class="e1-tray" id="e1-tray">${e.puz.p2 ? '' : order.map((i) => piece(i)).join('')}</div></div>
    <p class="e1-msg"></p><div class="e1-actions">${e.puz.p2 ? '' : hintBtn('p2')}</div>`, (root) => bindDoc(root), 'wide');
}
function piece(i, placed) {
  const r = Math.floor(i / 3), c = i % 3;
  return `<div class="e1-piece${placed ? ' placed' : ''}" data-p="${i}" style="--r:${(((i * 37) % 9) - 4) * 1.6}deg"><div class="e1-piece-in" style="left:${-c * 100}%;top:${-r * 100}%">${DOC_HTML}</div><em>${i + 1}</em></div>`;
}
function bindDoc(root) {
  const grid = root.querySelector('#e1-docgrid');
  root.querySelectorAll('.e1-tray .e1-piece').forEach((p) => {
    p.addEventListener('pointerdown', (ev) => {
      ev.preventDefault();
      const r = p.getBoundingClientRect(), ox = ev.clientX - r.left, oy = ev.clientY - r.top;
      p.setPointerCapture(ev.pointerId);
      p.classList.add('drag');
      Object.assign(p.style, { position: 'fixed', left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px', zIndex: 3000 });
      const move = (m) => { p.style.left = m.clientX - ox + 'px'; p.style.top = m.clientY - oy + 'px'; };
      const up = (u) => {
        p.removeEventListener('pointermove', move);
        p.removeEventListener('pointerup', up);
        p.classList.remove('drag');
        p.style.display = 'none';
        const under = document.elementFromPoint(u.clientX, u.clientY)?.closest('[data-cell]');
        p.style.display = '';
        Object.assign(p.style, { position: '', left: '', top: '', width: '', height: '', zIndex: '' });
        if (under && under.dataset.cell === p.dataset.p && !under.children.length) {
          under.innerHTML = piece(+p.dataset.p, true);
          p.remove();
          tone && tone(640);
          if (grid.querySelectorAll('.e1-piece').length === 9) {
            done('p2', 30, 'Belge inceleme', 10, 'Belge birleştirildi: tablo müzeye bağışlanmış!');
            root.querySelector('.e1-msg').textContent = 'Belge tamam: Vedat Arslan tabloyu müzeye bağışlamış ve kararı Murat Soyer’e yazılı bildirmiş.';
            setTimeout(() => { closeModal(); say([[0, 'Bağış kararı satışı geçersiz kılıyor. Bu belgeyi yırtan kişi, bu kararın gün yüzüne çıkmasını istemedi. Mali kayıtlara bak.']]); refreshHud(); }, 1800);
          }
        } else if (under) { wrong(); root.querySelector('.e1-msg').textContent = 'Bu parça oraya uymuyor: kenar çizgileri ve yazı satırları devam etmiyor.'; }
      };
      p.addEventListener('pointermove', move);
      p.addEventListener('pointerup', up);
    });
  });
}

// --- Bulmaca 3: parmak izi karşılaştırması (SVG desenler, nokta eşleştirme)
function printSVG(type, marks, id, clickable) {
  // Basit sırt çizgisi deseni: türüne göre eğriler (halka / döngü sağ / döngü sol / kemer)
  let paths = '';
  for (let i = 0; i < 13; i++) {
    const r = 8 + i * 5.2;
    if (type === 'whorl') paths += `<ellipse cx="60" cy="66" rx="${r * 0.8}" ry="${r}" />`;
    else if (type === 'arch') paths += `<path d="M${4} ${110 - i * 6} Q60 ${70 - i * 6 - 18} 116 ${110 - i * 6}" />`;
    else {
      const dir = type === 'loopR' ? 1 : -1, cx = 60 - dir * 8;
      paths += `<path d="M${cx + dir * (r * 0.9)} 118 L${cx + dir * (r * 0.9)} ${70} A${r * 0.9} ${r} 0 0 ${dir > 0 ? 0 : 1} ${cx - dir * (r * 0.9)} 70 L${cx - dir * (r * 0.9)} ${88 + i * 2}" />`;
    }
  }
  const m = marks.map((p, i) => `<g class="e1-mk${clickable ? ' click' : ''}" data-m="${i}" transform="translate(${p[0]},${p[1]})"><circle r="${clickable ? 9 : 6}"/>${clickable ? '' : `<text y="-9">${i + 1}</text>`}</g>`).join('');
  return `<svg viewBox="0 0 120 130" class="e1-print" id="${id}"><defs><clipPath id="c${id}"><ellipse cx="60" cy="66" rx="52" ry="62"/></clipPath></defs><g clip-path="url(#c${id})" class="ridges">${paths}</g>${m}</svg>`;
}
function puzzlePrint() {
  const e = E();
  if (!e.lab.L2?.read) { go('lab'); return; }
  const cands = [['A', 'whorl', 'Selin Arslan'], ['B', 'arch', 'Kerem Arslan'], ['C', 'loopR', 'Murat Soyer'], ['D', 'loopL', 'Hakan Yücel']];
  const latentMarks = [[52, 52], [70, 84], [40, 96]];
  let cand = null, hits = [];
  modal(`<div class="tag">BULMACA 3 · PARMAK İZİ</div><h2>Heykeldeki kısmi iz</h2>
    <p>Defne: “Önce desen tipine bak, sonra işaretli üç ayrıntının karşılığını adayda bul. Eşleşme, heykele dokunulduğunu gösterir; ne zaman dokunulduğunu göstermez.”</p>
    <div class="e1-prints"><div><small>Heykeldeki iz</small>${printSVG('loopR', latentMarks, 'lat', false)}</div>
    <div><small id="e1-candname">Bir aday seç</small><div id="e1-candbox" class="e1-candbox"></div></div></div>
    <div class="e1-candlist">${cands.map(([k, t, n]) => `<button data-c="${k}">${printSVG(t, [], 'mini' + k, false)}<span>Örnek ${k} · ${esc(n)}</span></button>`).join('')}</div>
    <p class="e1-msg">${e.puz.p3 ? 'Karşılaştırma tamamlandı: kısmi iz Murat Soyer’e ait.' : ''}</p><div class="e1-actions">${hintBtn('p3')}</div>`, (root) => {
    root.querySelectorAll('[data-c]').forEach((b) => b.onclick = () => {
      const c = cands.find((x) => x[0] === b.dataset.c);
      cand = c; hits = [];
      root.querySelector('#e1-candname').textContent = `Örnek ${c[0]} · ${c[2]} — işaretli noktaların karşılığına dokun`;
      root.querySelectorAll('[data-c]').forEach((x) => x.classList.toggle('active', x === b));
      const marks = c[1] === 'loopR' ? latentMarks : [[30, 40], [80, 50], [60, 100]];
      root.querySelector('#e1-candbox').innerHTML = printSVG(c[1], marks, 'cand', true);
      root.querySelectorAll('#cand .e1-mk').forEach((g) => g.addEventListener('click', () => {
        if (hits.includes(g.dataset.m)) return;
        if (c[1] !== 'loopR') { wrong(); root.querySelector('.e1-msg').textContent = 'Bu nokta izdeki ayrıntıyla örtüşmüyor; desen tipi de farklı. Başka bir adayı dene.'; g.classList.add('bad'); return; }
        hits.push(g.dataset.m); g.classList.add('ok');
        if (hits.length === 3) {
          root.querySelector('.e1-msg').textContent = 'Üç ayrıntı da örtüşüyor: heykeldeki kısmi iz Murat Soyer’e ait. Bu tek başına suçluluğu kanıtlamaz; diğer delillerle birlikte değerlendirilecek.';
          if (done('p3', 30, 'Adli bilimler', 8, 'Parmak izi eşleşti: Murat Soyer')) setTimeout(() => say([[1, 'Murat heykele dokunmuş. Ama akşam boyunca salondaydı; ona bunu sormadan önce zamanı ve diğer delilleri düşün.']]), 900);
        }
      }));
    });
  }, 'wide');
}

// --- Bulmaca 4: kumaş eşleştirme (CSS dokular)
const FABRICS = [
  { id: 'murat', name: 'Murat Soyer · takım ceketi', css: 'background:repeating-linear-gradient(90deg,#1e2a3f 0 9px,#c9cfd6 9px 10px),repeating-linear-gradient(45deg,#0000 0 2px,#0003 2px 3px);background-blend-mode:multiply', ok: true, why: '' },
  { id: 'selin', name: 'Selin Arslan · krem blazer', css: 'background:repeating-linear-gradient(45deg,#e9dfc8 0 3px,#d9ccb0 3px 5px)', why: 'Renk bambaşka: örnek koyu lacivert, bu krem rengi dimi dokuma.' },
  { id: 'hakan', name: 'Hakan Yücel · üniforma', css: 'background:repeating-linear-gradient(0deg,#1f2c3a 0 2px,#243344 2px 4px)', why: 'Renk yakın ama düz gabardin: örnekteki açık renkli dikey çizgiler yok.' },
  { id: 'leyla', name: 'Leyla Demir · siyah elbise', css: 'background:repeating-linear-gradient(135deg,#17171b 0 2px,#222228 2px 4px)', why: 'Siyah krep kumaş; ne lacivert ne de çizgili.' },
];
function puzzleFabric() {
  const e = E();
  if (!e.lab.L3?.read) { go('lab'); return; }
  const list = [...FABRICS].sort(() => Math.random() - 0.5);
  modal(`<div class="tag">BULMACA 4 · KUMAŞ EŞLEŞTİRME</div><h2>Halıya takılan kumaş</h2>
    <p>Büyütülmüş örneği davetlilerin kıyafetlerinden alınan referanslarla karşılaştır: renk, dokuma ve desen.</p>
    <div class="e1-fabrics"><div class="e1-fab sample"><div class="e1-swatch" style="${FABRICS[0].css}"></div><small>Olay yeri örneği · ×40</small></div>
    ${list.map((f) => `<button class="e1-fab" data-f="${f.id}"><div class="e1-swatch" style="${f.css}"></div><small>${esc(f.name)}</small></button>`).join('')}</div>
    <p class="e1-msg">${e.puz.p4 ? 'Eşleşti: Murat Soyer’in ceketi.' : ''}</p><div class="e1-actions">${hintBtn('p4')}</div>`, (root) => {
    root.querySelectorAll('[data-f]').forEach((b) => b.onclick = () => {
      const f = FABRICS.find((x) => x.id === b.dataset.f);
      if (f.ok) {
        b.classList.add('ok');
        root.querySelector('.e1-msg').textContent = 'Renk, karışım ve tebeşir çizgisi örtüşüyor: kumaş Murat Soyer’in ceketinden kopmuş. Ceketini incelemek için izin istenecek.';
        done('p4', 25, 'Adli bilimler', 6, 'Kumaş eşleşti: Murat Soyer');
      } else { wrong(); b.classList.add('bad'); root.querySelector('.e1-msg').textContent = f.why; }
    });
  }, 'wide');
}

// --- Bulmaca 5: dijital mesajları sıraya koyma
const MSGS = [
  ['V', 'Murat, yarın akşamki davette koleksiyonla ilgili bir açıklama yapacağım. Önce senin bilmeni istedim.'],
  ['M', 'Açıklama mı? Satış için alıcıyla son görüşmeyi cuma yapıyoruz, unutmadın değil mi?'],
  ['V', '“Boğaz’da Sabah” satılmayacak. Müzeye bağışlıyorum. Belgeyi imzaladım.'],
  ['M', 'Avansı aldık Vedat. 800.000. Bunu biliyorsun.'],
  ['V', 'Avansı iade edersin. Sözleşmenin 4. maddesi açık.'],
  ['M', 'Bunu yapamazsın. Yarın konuşacağız, yüz yüze.'],
];
function puzzleMessages() {
  if (!has('E07')) { toast('Önce çalışma odasındaki bilgisayarı bulmalısın.'); return; }
  const e = E();
  let picked = [];
  const shuffled = [...MSGS.keys()].sort(() => Math.random() - 0.5);
  modal(`<div class="tag">BULMACA 5 · DİJİTAL YAZIŞMALAR</div><h2>Karışmış mesajlar</h2>
    <p>Atlas: “Uygulamanın önbelleği bozulmuş, zaman damgaları gitmiş. Konuşmanın akışından sırayı sen kur. Mesajlara sırayla dokun.”</p>
    <div class="e1-chat" id="e1-chat"></div>
    <div class="e1-msgpool">${shuffled.map((i) => `<button data-i="${i}" class="${MSGS[i][0] === 'V' ? 'v' : 'm'}"><b>${MSGS[i][0] === 'V' ? 'Vedat' : 'Murat'}</b>${esc(MSGS[i][1])}</button>`).join('')}</div>
    <p class="e1-msg">${e.puz.p5 ? 'Konuşma düzenlendi.' : ''}</p><div class="e1-actions"><button id="e1-reset">Baştan</button>${hintBtn('p5')}</div>`, (root) => {
    const draw = () => { root.querySelector('#e1-chat').innerHTML = picked.map((i) => `<div class="e1-bubble ${MSGS[i][0] === 'V' ? 'v' : 'm'}">${esc(MSGS[i][1])}</div>`).join('') || '<small>Seçtiğin mesajlar burada sırayla dizilecek.</small>'; };
    draw();
    root.querySelector('#e1-reset').onclick = () => { picked = []; root.querySelectorAll('[data-i]').forEach((b) => b.disabled = false); draw(); };
    root.querySelectorAll('[data-i]').forEach((b) => b.onclick = () => {
      const i = +b.dataset.i;
      if (i !== picked.length) { wrong(); root.querySelector('.e1-msg').textContent = 'Bu mesaj burada akışı bozuyor: bir önceki mesaja cevap vermiyor.'; return; }
      picked.push(i); b.disabled = true; draw();
      if (picked.length === MSGS.length) {
        root.querySelector('.e1-msg').textContent = 'Konuşma tamam: Murat bağış kararını davetten önce biliyordu ve avansı iade etmesi gerekiyordu.';
        if (done('p5', 30, 'Dijital araştırma', 10, 'Yazışmalar düzenlendi')) { skill('Mantık', 3); persist(); }
      }
    });
  }, 'wide');
}

// --- Bulmaca 6: zaman çizelgesi + çelişki işaretleme
const TL = [
  ['t1', '21:30', 'Ajanda: “L.D. – tablo” görüşmesi (Leyla)', 'E09'],
  ['t2', '21:40', 'Ajanda: Kerem çalışma odasında, para meselesi', 'E09'],
  ['t3', '21:52', 'Davet fotoğrafı: Vedat ile Selin gergin', 'E04'],
  ['t4', '21:58', 'Vedat, Murat’ı arıyor (2 dakika)', 'E10'],
  ['t5', '22:00', 'Murat’ın ifadesi: “Ayrıldım, bir daha dönmedim”', 'stmt', true],
  ['t6', '22:15', 'Selin ve Leyla terasta (iki ifade birbirini doğruluyor)', 'stmt'],
  ['t7', '22:48', 'Otopark kapısı: Murat’ın aracı çıkış yapıyor', 'D01'],
];
function puzzleTimeline() {
  const e = E();
  if (!e.logs) { toast('Önce güvenlik sistemi kayıtlarını incele.'); return; }
  let order = [...TL.keys()].sort(() => Math.random() - 0.5);
  let flagged = new Set();
  const draw = (root) => {
    root.querySelector('#e1-tl').innerHTML = order.map((i, pos) => `<li class="${flagged.has(TL[i][0]) ? 'flag' : ''}">
      <span class="e1-tl-time">${pos + 1}.</span><span class="e1-tl-text">${esc(TL[i][2])}</span>
      <span class="e1-tl-btns"><button data-up="${pos}" aria-label="Yukarı" ${pos ? '' : 'disabled'}>↑</button><button data-dn="${pos}" aria-label="Aşağı" ${pos < order.length - 1 ? '' : 'disabled'}>↓</button><button data-fl="${TL[i][0]}" aria-pressed="${flagged.has(TL[i][0])}">Çelişki</button></span></li>`).join('');
    root.querySelectorAll('[data-up]').forEach((b) => b.onclick = () => { const p = +b.dataset.up; [order[p - 1], order[p]] = [order[p], order[p - 1]]; draw(root); });
    root.querySelectorAll('[data-dn]').forEach((b) => b.onclick = () => { const p = +b.dataset.dn; [order[p + 1], order[p]] = [order[p], order[p + 1]]; draw(root); });
    root.querySelectorAll('[data-fl]').forEach((b) => b.onclick = () => { const k = b.dataset.fl; flagged.has(k) ? flagged.delete(k) : flagged.add(k); draw(root); });
  };
  modal(`<div class="tag">BULMACA 6 · ZAMAN ÇİZELGESİ</div><h2>O akşam ne oldu?</h2>
    <p>Kayıtları en erkenden en geçe sırala. Saatler yalnızca kayıtların kendi içinde yazıyor. Diğer kayıtlarla çelişen ifadeyi “Çelişki” ile işaretle.</p>
    <ol class="e1-tl" id="e1-tl"></ol><p class="e1-msg">${e.puz.p6 ? 'Zaman çizelgesi tamam.' : ''}</p><div class="e1-actions"><button class="e1-primary" id="e1-tlok">Kontrol et</button>${hintBtn('p6')}</div>`, (root) => {
    draw(root);
    root.querySelector('#e1-tlok').onclick = () => {
      const okOrder = order.every((v, i) => v === i);
      const okFlag = flagged.size === 1 && flagged.has('t5');
      const msg = root.querySelector('.e1-msg');
      if (okOrder && okFlag) {
        msg.textContent = 'Doğru. Murat 22:00’de ayrıldığını söylüyor ama aracı 22:48’de çıkıyor. Ölüm 22:10–22:40 arasında. Teras kamerasının kaydı bu boşluğu doldurabilir.';
        if (done('p6', 30, 'Mantık', 10, 'Zaman çizelgesi kuruldu')) { if (!E().contra.includes('tl-m3')) E().contra.push('tl-m3'); persist(); setTimeout(() => { closeModal(); say([[2, 'Teras ve bahçe artık incelemeye açık. Teras kamerasının kendi kartı olmalı; onu bul.']]); }, 2200); }
      } else { wrong(); msg.textContent = !okOrder ? 'Sıralamada en az bir kayıt yerinde değil. Saatleri yeniden kontrol et.' : 'Sıra doğru, ama işaretlediğin çelişki tutmuyor. Hangi ifade, başka bir kayıtla açıkça çelişiyor?'; }
    };
  }, 'wide');
}

// --- Bulmaca 7: mali kayıt incelemesi (mantık soruları)
function puzzleMoney() {
  if (!has('E08')) { toast('Önce çalışma odasında banka kaydını bulmalısın.'); return; }
  if (!E().jobs.F1?.read) { toast('Önce banka kaydını mali incelemeye gönder (Bilişim > Mali inceleme).'); go('digital'); return; }
  const e = E();
  const Q = [
    ['Dekonta göre 800.000 TL avansı kim aldı?', ['Vedat Arslan', 'Murat Soyer', 'Leyla Demir’in galerisi'], 1, 'Dekontun “alıcı” satırına tekrar bak: para ortaklık hesabına değil, kişisel hesaba geçmiş.'],
    ['Sözleşmenin 4. maddesine göre satış gerçekleşmezse ne olur?', ['Avans alıcıya iade edilir', 'Avans koleksiyona kalır', 'Satış otomatik olarak ertelenir'], 0, '4. madde: “Satışın herhangi bir nedenle gerçekleşmemesi halinde avans 30 gün içinde iade edilir.”'],
    ['Bağış kararı bu durumu nasıl etkiler?', ['Hiçbir şeyi değiştirmez', 'Satış iptal olur; avansı alan kişi parayı iade etmek zorunda kalır', 'Avans müzeye aktarılır'], 1, 'Bağış, satışı geçersiz kılıyor. Peki avansı alan kişi bu durumda ne yapmak zorunda?'],
  ];
  let i = 0;
  const draw = (root) => {
    if (e.puz.p7 || i >= Q.length) {
      root.querySelector('#e1-mq').innerHTML = '<p class="e1-okline">Sonuç: Murat Soyer, satış için kişisel hesabına 800.000 TL avans almış. Bağış kararı satışı iptal ediyor ve parayı iade etmesi gerekiyor. Ayrıca son altı ayda iki benzer “avans” daha görünüyor.</p>';
      return;
    }
    const [q, opts] = Q[i];
    root.querySelector('#e1-mq').innerHTML = `<p><b>${i + 1}/3 · ${esc(q)}</b></p>${opts.map((o, j) => `<button class="e1-opt" data-o="${j}">${esc(o)}</button>`).join('')}`;
    root.querySelectorAll('[data-o]').forEach((b) => b.onclick = () => {
      if (+b.dataset.o === Q[i][2]) { i++; root.querySelector('.e1-msg').textContent = ''; if (i >= Q.length) done('p7', 30, 'Finansal analiz', 10, 'Mali motivasyon ortaya çıktı'); draw(root); }
      else { wrong(); b.classList.add('bad'); root.querySelector('.e1-msg').textContent = Q[i][3]; }
    });
  };
  modal(`<div class="tag">BULMACA 7 · MALİ KAYIT</div><h2>Avans ve bağış</h2>
    <div class="e1-docs3"><article><small>BANKA DEKONTU</small><p>Gönderen: Demirtaş Yatırım A.Ş.<br>Alıcı: <b>Murat Soyer</b> (kişisel hesap)<br>Tutar: <b>800.000 TL</b><br>Açıklama: “Boğaz’da Sabah – satış avansı”</p></article>
    <article><small>SATIŞ SÖZLEŞMESİ TASLAĞI</small><p>Satıcı: Arslan Koleksiyonu (temsilen M. Soyer)<br>Madde 4: Satışın herhangi bir nedenle gerçekleşmemesi halinde avans 30 gün içinde iade edilir.<br><i>Vedat Arslan imzası yok.</i></p></article>
    <article><small>BAĞIŞ BEYANI</small><p>${e.puz.p2 ? '“…herhangi bir satış ya da devir işlemine konu edilmeksizin müzeye bağışlanmasına karar verdim.”' : 'Belge parçalanmış; önce birleştirilmesi gerekiyor.'}</p></article></div>
    <div id="e1-mq"></div><p class="e1-msg"></p><div class="e1-actions">${e.puz.p2 ? '' : '<button onclick="e1.puzzle(\'p2\')">Önce belgeyi birleştir</button>'}${hintBtn('p7')}</div>`, (root) => draw(root), 'wide');
}

// ---------------------------------------------------------------------------
// 10) LABORATUVAR (Defne) — gerçek zamanlı analiz, isteğe bağlı kredi ile hızlandırma
// ---------------------------------------------------------------------------
function tLeft(j) { return j ? Math.max(0, Math.ceil((j.end - Date.now()) / 1000)) : null; }
function labLeft(k) { return tLeft(E().lab[k]); }
function jobLeft(k) { return tLeft(E().jobs[k]); }
const labMin = (k) => LAB[k].minutes * GA.mul('lab');
const jobMin = (k) => JOBS[k].minutes * GA.mul(JOBS[k].kind);
const durSec = (j) => Math.max(1, Math.round((j.end - j.start) / 1000));
function labReady() { const e = s?.e1; return !!e && Object.keys(e.lab).some((k) => !e.lab[k].read && labLeft(k) === 0); }
function jobReady() { const e = s?.e1; return !!e && Object.keys(e.jobs || {}).some((k) => !e.jobs[k].read && jobLeft(k) === 0); }
function speedCost(left) { return GA.speedCost(Math.max(1, Math.ceil(left / 120))); }
function labView() {
  const e = E();
  return `<section class="e1-room"><div class="tag">KRİMİNAL LABORATUVAR · DEFNE SARAN</div><h2>Analizler</h2>
    <p>Topladığın uygun delilleri analize gönder. Analiz sürerken başka işlere geçebilirsin; süre oyunu kapatsan da işlemeye devam eder.</p>
    ${GA.mul('lab') < 1 ? `<p class="ga-note">Uzmanlık ve yeteneklerin laboratuvar sürelerini %${Math.round((1 - GA.mul('lab')) * 100)} kısaltıyor.</p>` : ''}
    <div class="e1-labgrid">${Object.entries(LAB).map(([k, L]) => {
      const j = e.lab[k], left = labLeft(k), ready = L.needs.every(has) && (!L.flag || e[L.flag]);
      let body;
      if (!j) body = ready ? `<button class="e1-primary" onclick="e1.labStart('${k}')">Analizi başlat · ${GA.fmtMin(labMin(k))}</button>` : `<small>Gerekenler: ${L.needs.map((n) => esc(EV[n].name)).join(', ')}${L.flag ? ', kurban kimliği' : ''}</small>`;
      else if (left > 0) body = `<div class="e1-timer" data-lab="${k}">${fmt(left)}</div><progress max="${durSec(j)}" value="${durSec(j) - left}"></progress><button onclick="e1.labSpeed('${k}')" ${s.credit < speedCost(left) ? 'disabled' : ''}>${speedCost(left)} kredi ile hızlandır</button>${s.credit < speedCost(left) ? '<small>Kredin yetersiz. Beklemek ücretsiz.</small>' : ''}`;
      else if (!j.read) body = `<button class="e1-primary" onclick="e1.labRead('${k}')">Sonucu incele</button>`;
      else body = `<p>${esc(L.result)}</p>${L.puzzle ? `<button onclick="e1.puzzle('${L.puzzle}')">${E().puz[L.puzzle] ? 'Karşılaştırmayı tekrar aç' : 'Karşılaştırmayı yap'}</button>` : ''}`;
      return `<article class="e1-labcard${j && left === 0 && !j.read ? ' ready' : ''}"><small>${L.needs.map((n) => n).join(' + ')}</small><h3>${esc(L.name)}</h3>${body}</article>`;
    }).join('')}</div>
    <p><small>Kriminal kredi: ${s.credit} · Hızlandırma isteğe bağlıdır.</small></p>
    <div class="e1-actions">${btn('Olay yerine dön', 'e1scene')}${btn('Merkez', 'center')}</div></section>`;
}
function labStart(k) {
  const e = E(), L = LAB[k];
  if (e.lab[k] || !L.needs.every(has) || (L.flag && !e[L.flag])) return;
  e.lab[k] = { start: Date.now(), end: Date.now() + Math.round(labMin(k) * 60000), read: false };
  xp(5);
  persist();
  if (Object.keys(e.lab).length === 1) say([[1, 'Aldım. Analiz sürerken boş durma: şüphelilerle konuş, olay yerine geri dön. Hazır olunca merkezde haber veririm.']]);
  render();
  checkStageToast();
}
function labSpeed(k) {
  const left = labLeft(k);
  if (!left) return;
  const c = speedCost(left);
  if (s.credit < c) { toast('Kriminal kredin yetersiz. Analiz kendiliğinden tamamlanacak.', 'warn'); return; }
  s.credit -= c; E().lab[k].end = Date.now(); persist(); render();
}
function labRead(k) {
  const e = E(), L = LAB[k];
  if (!e.lab[k] || labLeft(k) > 0 || e.lab[k].read) return;
  e.lab[k].read = true; xp(15, L.skill, 4); persist();
  render();
  const lines = [[1, L.result]];
  if ((k === 'L1' || k === 'L4') && e.lab.L1?.read && e.lab.L4?.read) lines.push([1, 'İki sonuç birlikte konuşuyor: suç aleti bronz heykel. Tablete işledim.']);
  say(lines, { done: () => { if (L.puzzle && !e.puz[L.puzzle]) puzzle(L.puzzle); } });
  checkStageToast();
}
setInterval(() => {
  if (!s?.e1 || GA.activeCase() !== 'e1') return;
  document.querySelectorAll('[data-lab]').forEach((el) => { const l = labLeft(el.dataset.lab); if (l === 0) render(); else el.textContent = fmt(l); });
  const r = labReady();
  if (r && !window.__e1ready) { window.__e1ready = true; toast('Laboratuvar: bir analiz tamamlandı.'); if (page === 'center' || page === 'e1scene') render(); }
  if (!r) window.__e1ready = false;
  document.querySelectorAll('[data-job]').forEach((el) => { const l = jobLeft(el.dataset.job); if (l === 0) render(); else el.textContent = fmt(l); });
  const jr = jobReady();
  if (jr && !window.__e1jready) { window.__e1jready = true; toast('Bilişim: bir inceleme tamamlandı.'); }
  if (!jr) window.__e1jready = false;
}, 1000);

// ---------------------------------------------------------------------------
// 11) BİLİŞİM (Atlas)
// ---------------------------------------------------------------------------
function digitalView() {
  const e = E();
  if (!e.atlas) { e.atlas = true; persist(); setTimeout(() => say([[2, 'Hoş geldin! Gerçek sistemlere sızmıyoruz, merak etme: elimizdeki cihazların kendi kayıtlarına bakıyoruz. Bir şey getirdiysen masaya bırak.']]), 300); }
  const rows = [
    ['Bilgisayar yazışmaları', has('E07'), e.puz.p5, 'Mesajları düzenle', 'e1.puzzle(\'p5\')', 'Çalışma odasındaki bilgisayar gerekiyor'],
    ['Güvenlik sistemi kayıtları', e.talk.hakan?.includes('h4'), e.logs, 'Kayıtları incele', 'e1.logs()', 'Önce Hakan Yücel’den kayıtları iste'],
    ['Zaman çizelgesi', e.logs, e.puz.p6, 'Zaman çizelgesini kur', 'e1.puzzle(\'p6\')', 'Güvenlik kayıtları incelenince açılır'],
    ['Telefon kayıtları', has('E10'), flag('telefon'), 'Arama kaydını incele', 'e1.phone()', 'Terastaki telefon gerekiyor'],
    ['Teras kamerası kaydı', has('E11') && e.jobs.D1?.read, flag('kamera'), 'Kaydı izle', 'e1.camera()', has('E11') ? 'Önce hafıza kartı kurtarılmalı (aşağıda)' : 'Teras kamerasının kartı gerekiyor'],
    ['Mali kayıt karşılaştırması', has('E08') && e.jobs.F1?.read, e.puz.p7, 'Dekont ve sözleşmeyi incele', 'e1.puzzle(\'p7\')', has('E08') ? 'Önce mali inceleme tamamlanmalı (aşağıda)' : 'Çalışma odasındaki banka kaydı gerekiyor'],
  ];
  return `<section class="e1-room digital"><div class="tag">DİJİTAL ARAŞTIRMA · ATLAS ERGİN</div><h2>Bilişim masası</h2>
    <p>Atlas: “Bir kayıt tek başına gerçeği kanıtlamaz. Ama doğru sıraya koyarsan çok şey anlatır.”</p>
    <div class="e1-diglist">${rows.map(([t, avail, ok, label, fn, why]) => `<article class="${ok ? 'ok' : ''}"><b>${t}</b>${ok ? `<span>Tamamlandı</span><button onclick="${fn}">Tekrar aç</button>` : avail ? `<button class="e1-primary" onclick="${fn}">${label}</button>` : `<small>${why}</small>`}</article>`).join('')}</div>
    <h3>Süreli incelemeler</h3>
    ${GA.mul('digital') < 1 || GA.mul('finance') < 1 ? `<p class="ga-note">Uzmanlık etkisi: dijital ×${GA.mul('digital').toFixed(2)} · mali ×${GA.mul('finance').toFixed(2)} süre</p>` : ''}
    <div class="e1-labgrid">${Object.entries(JOBS).map(([k, J]) => {
      const j = e.jobs[k], left = jobLeft(k), ready = J.needs.every(has);
      let body;
      if (!j) body = ready ? `<button class="e1-primary" onclick="e1.jobStart('${k}')">İncelemeyi başlat · ${GA.fmtMin(jobMin(k))}</button>` : `<small>Gerekenler: ${J.needs.map((n) => esc(EV[n].name)).join(', ')}</small>`;
      else if (left > 0) body = `<div class="e1-timer" data-job="${k}">${fmt(left)}</div><progress max="${durSec(j)}" value="${durSec(j) - left}"></progress><button onclick="e1.jobSpeed('${k}')" ${s.credit < speedCost(left) ? 'disabled' : ''}>${speedCost(left)} kredi ile hızlandır</button>`;
      else if (!j.read) body = `<button class="e1-primary" onclick="e1.jobRead('${k}')">Sonucu incele</button>`;
      else body = `<p>${esc(J.result)}</p>`;
      return `<article class="e1-labcard${j && left === 0 && !j.read ? ' ready' : ''}"><small>${J.kind === 'digital' ? 'DİJİTAL' : 'MALİ'} · ${J.needs.join(' + ')}</small><h3>${esc(J.name)}</h3>${body}</article>`;
    }).join('')}</div>
    <div class="e1-actions">${btn('Olay yerine dön', 'e1scene')}${btn('Merkez', 'center')}</div></section>`;
}
function jobStart(k) {
  const e = E(), J = JOBS[k];
  if (e.jobs[k] || !J.needs.every(has)) return;
  e.jobs[k] = { start: Date.now(), end: Date.now() + Math.round(jobMin(k) * 60000), read: false };
  xp(5); persist(); render();
}
function jobSpeed(k) {
  const left = jobLeft(k);
  if (!left) return;
  const c = speedCost(left);
  if (s.credit < c) { toast('Kriminal kredin yetersiz. İnceleme kendiliğinden tamamlanacak.', 'warn'); return; }
  s.credit -= c; E().jobs[k].end = Date.now(); persist(); render();
}
function jobRead(k) {
  const e = E(), J = JOBS[k];
  if (!e.jobs[k] || jobLeft(k) > 0 || e.jobs[k].read) return;
  e.jobs[k].read = true; xp(10, J.skill, 3); persist(); render();
  say([[J.who, J.result]], { done: () => (k === 'D1' ? camera() : puzzle('p7')) });
  checkStageToast();
}
function logs() {
  const e = E();
  const LOG = [
    ['21:12', 'Otopark kapısı', 'Giriş · 34 MS 4419 (M. Soyer)'],
    ['21:40', 'Koridor kamerası', 'Hareket · çalışma odası kapısı'],
    ['22:05', 'Ana salon kamerası', 'KAYIT YOK · sinyal kaybı'],
    ['22:35', 'Ana salon kamerası', 'Kayıt yeniden başladı'],
    ['22:48', 'Otopark kapısı', 'Çıkış · 34 MS 4419 (M. Soyer)'],
    ['23:02', 'Ana kapı', 'Çıkış · L. Demir, S. Arslan'],
  ];
  const need = new Set(['2', '4']);
  const got = new Set();
  modal(`<div class="tag">GÜVENLİK SİSTEMİ DÖKÜMÜ</div><h2>Ana sistem kayıtları</h2><p>Atlas: “Göze batan iki satır var. Birisi bir boşluk, diğeri bir ifadeyle uyuşmuyor. İkisini de seç.”</p>
    <table class="e1-log"><tbody>${LOG.map((r, i) => `<tr data-r="${i}"><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td></tr>`).join('')}</tbody></table>
    <p class="e1-msg">${e.logs ? 'Kayıtlar incelendi ve delil çantasına eklendi.' : ''}</p>`, (root) => {
    root.querySelectorAll('[data-r]').forEach((tr) => tr.onclick = () => {
      if (e.logs) return;
      const r = tr.dataset.r;
      if (need.has(r)) { got.add(r); tr.classList.add('ok'); }
      else { wrong(); tr.classList.add('bad'); root.querySelector('.e1-msg').textContent = 'Bu satır olağan görünüyor.'; return; }
      if (got.size === 2) {
        e.logs = true; if (!has('D01')) e.ev.push('D01'); xp(20, 'Dijital araştırma', 6); persist();
        root.querySelector('.e1-msg').textContent = 'Ana salon kamerası tam ölüm aralığında kör. Murat’ın aracı ise 22:48’de çıkıyor; “22:00’de ayrıldım” demişti.';
        toast('Ana güvenlik sistemi kayıtları eklendi');
        checkStageToast();
        setTimeout(render, 50);
      }
    });
  }, 'wide');
}
function phone() {
  setFlag('telefon'); xp(10, 'Dijital araştırma', 3); persist();
  modal(`<div class="tag">TELEFON · E10</div><h2>Arama kaydı</h2><table class="e1-log"><tbody>
    <tr><td>21:31</td><td>Gelen</td><td>Leyla Demir · 4 dk</td></tr><tr class="ok"><td>21:58</td><td>Giden</td><td>Murat Soyer · 2 dk</td></tr><tr><td>22:03</td><td>Gelen</td><td>Murat Soyer · cevapsız</td></tr></tbody></table>
    <p>Atlas: “Vedat, bağışı açıklamadan hemen önce Murat’ı aramış. Murat beş dakika sonra geri aramış ama Vedat açmamış. Telefon sonra terasa düşmüş; belki birinden kaçıyordu, belki sadece hava almaya çıktı. Bunu tek başına yorumlama.”</p>`);
  render();
}
function camera() {
  if (!E().jobs.D1?.read) { toast('Önce hafıza kartı kurtarılmalı.'); go('digital'); return; }
  setFlag('kamera'); xp(15, 'Dijital araştırma', 4); persist();
  modal(`<div class="tag">TERAS KAMERASI · E11</div><h2>Hafıza kartı kaydı</h2>
    <table class="e1-log"><tbody><tr><td>22:12</td><td>Teras</td><td>Selin Arslan ve Leyla Demir masaya oturuyor</td></tr>
    <tr class="ok"><td>22:31</td><td>Teras kapısı</td><td>Murat Soyer bahçeden içeri giriyor, elinde paltosu yok</td></tr>
    <tr class="ok"><td>22:37</td><td>Teras kapısı</td><td>Murat Soyer bahçeye çıkıyor; kolunun altında bezle sarılı dikdörtgen bir paket</td></tr>
    <tr><td>22:40</td><td>Teras</td><td>Selin ve Leyla hâlâ masada</td></tr></tbody></table>
    <p>Atlas: “22:31’de içeride, 22:37’de elinde bir paketle dışarıda. Ölüm aralığının tam ortası. Selin ve Leyla ise bütün bu süre boyunca kameranın önünde.”</p>`);
  render();
}

// ---------------------------------------------------------------------------
// 12) ŞÜPHELİLER ODASI ve SORGU (İdil)
// ---------------------------------------------------------------------------
let talkWith = null, lastAns = null;
function suspectsKnown() { const e = E(); return Object.keys(SUSPECTS).filter((k) => k === 'hakan' ? e.started : e.ids); }
function suspectsView() {
  const e = E(), known = suspectsKnown();
  if (talkWith) return interviewView(talkWith);
  return `<section class="e1-room interview"><div class="tag">SORUŞTURMA ODASI · İDİL VURAL</div><h2>Şüpheliler</h2>
    <p>İdil: “Tedirginlik tek başına suçluluk değildir. Somut delil olmadan kimseyi suçlamayacağız.”</p>
    <div class="e1-susgrid">${Object.keys(SUSPECTS).map((k) => {
      const S = SUSPECTS[k], kn = known.includes(k);
      return kn ? `<button class="e1-sus" onclick="e1.talkTo('${k}')">${suspectArt(k)}<b>${esc(S.name)}</b><small>${S.age} · ${esc(S.job)}</small><span>${(e.talk[k] || []).length}/${S.q.length} soru</span></button>`
        : '<div class="e1-sus unknown"><div class="e1-silhouette">?</div><b>Kimliği bilinmiyor</b><small>Davet fotoğrafını incele</small></div>';
    }).join('')}</div>
    <div class="e1-actions">${btn('Olay yerine dön', 'e1scene')}${btn('Merkez', 'center')}</div></section>`;
}
function interviewView(k) {
  const S = SUSPECTS[k], e = E(), asked = e.talk[k] || [];
  const q = lastAns && lastAns.k === k ? S.q.find((x) => x.id === lastAns.q) : null;
  const shown = q ? (e.contra.includes(q.id) ? q.reveal : q.a) : `Karşında ${S.name}. ${S.look}.`;
  return `<section class="e1-interview"><div class="e1-int-suspect">${suspectArt(k)}</div>
    <div class="e1-int-panel"><div class="tag">GÖRÜŞME · ${esc(S.job.toUpperCase())}</div><h2>${esc(S.name)}</h2>
    <div class="e1-int-say"><b>${q ? esc(S.name) : 'Not'}</b><p>${esc(shown)}</p>
      ${q && q.claim && !e.contra.includes(q.id) ? '<button class="e1-primary" onclick="e1.showEv()">Bu ifadeye karşı delil göster</button>' : ''}
      ${q && e.contra.includes(q.id) ? '<span class="e1-okline">Çelişki kaydedildi</span>' : ''}
      ${q && GA.sum('insight') ? (e.reads.includes(q.id) ? `<p class="ga-insight">${esc(readText(q))}</p>` : `<button onclick="e1.read('${k}','${q.id}')">Davranışı oku <small>uzmanlık</small></button>`) : ''}</div>
    ${GA.sum('moneyNote') ? `<p class="ga-insight"><b>Mali profil:</b> ${esc(S.money)}</p>` : ''}
    <div class="e1-qs">${S.q.map((x) => {
      const open = (x.needs || []).every(cond);
      return `<button class="e1-q${asked.includes(x.id) ? ' asked' : ''}${e.contra.includes(x.id) ? ' contra' : ''}" ${open ? '' : 'disabled'} onclick="e1.ask('${k}','${x.id}')">${esc(x.t)}${open ? '' : `<small>${esc(condText((x.needs || []).find((c) => !cond(c))))}</small>`}</button>`;
    }).join('')}</div>
    <div class="e1-actions"><button onclick="e1.talkTo(null)">Şüphelilere dön</button>${btn('Tablet', 'tablet')}</div></div></section>`;
}
function talkTo(k) { talkWith = k; lastAns = null; GA.stopVoice(); render(); }
const EV_KIND = { E01: 'olay yeri delili', E02: 'olay yeri delili', E04: 'fotoğraf', E07: 'dijital kayıt', E09: 'kişisel belge', E11: 'kamera kaydı', D01: 'güvenlik kaydı' };
function readText(q) {
  if (!q.claim) return 'Ses tonu, bakış ve duraksamalar tutarlı. Bu cevapta belirgin bir kaçınma sezmedin.';
  if (E().contra.includes(q.id)) return 'İfade çürütüldü; şimdi daha rahat konuşuyor.';
  const kinds = [...new Set([].concat(q.contra).map((c) => EV_KIND[c] || 'delil'))].join(' ya da ');
  return 'Cevabı verirken gözlerini kaçırdı ve cümlesini fazla hızlı bitirdi. Bu ifade bir delille sınanmalı.' + (GA.sum('insightPlus') ? ` Çürütebilecek delil türü: ${kinds}.` : '');
}
function read(k, qid) {
  const e = E();
  if (!GA.sum('insight') || e.reads.includes(qid)) return;
  e.reads.push(qid); xp(3, 'Sorgulama', 1); persist(); render();
}
function ask(k, qid) {
  const e = E(), S = SUSPECTS[k], q = S.q.find((x) => x.id === qid);
  if (!q || !(q.needs || []).every(cond)) { toast('Bu soruyu sormak için önce ilgili delili bulmalısın.', 'warn'); return; }
  e.talk[k] = e.talk[k] || [];
  if (!e.talk[k].includes(qid)) { e.talk[k].push(qid); xp(5, 'Sorgulama', 2); }
  if (q.gives === 'logs') toast('Güvenlik kayıtları Atlas’a gönderildi.');
  lastAns = { k, q: qid };
  persist(); render(); checkStageToast();
  GA.playLine('s1b04.sorgu', k, e.contra.includes(qid) ? q.reveal : q.a);
}
function showEv() {
  const e = E(), S = SUSPECTS[lastAns.k], q = S.q.find((x) => x.id === lastAns.q);
  modal(`<div class="tag">DELİL GÖSTER</div><h2>“${esc(q.a)}”</h2><p>Bu ifadeyle çelişen delili seç.</p>
    <div class="e1-evpick">${e.ev.map((k) => `<button data-k="${k}">${evThumb(k)}<span>${esc(EV[k].name)}</span></button>`).join('')}</div><p class="e1-msg"></p>`, (root) => {
    root.querySelectorAll('[data-k]').forEach((b) => b.onclick = () => {
      const ok = [].concat(q.contra).includes(b.dataset.k) && (q.id !== 'm5' || e.puz.p5) && (b.dataset.k !== 'E11' || flag('kamera'));
      if (ok) {
        if (!e.contra.includes(q.id)) { e.contra.push(q.id); xp(20, 'Sorgulama', 6); }
        persist(); closeModal(); render(); toast('Çelişki tablete kaydedildi'); checkStageToast();
        if (q.reveal) GA.playLine('s1b04.sorgu', lastAns.k, q.reveal);
      } else {
        const grace = GA.sum('evGrace') && !e.grace.includes(q.id);
        if (grace) { e.grace.push(q.id); persist(); } else wrong();
        const near = [].concat(q.contra).includes(b.dataset.k);
        root.querySelector('.e1-msg').textContent = (grace ? '(Çelişki avcısı: bu deneme puanını etkilemedi) ' : '') + (near ? 'Doğru delil, ama önce onu incelemen gerekiyor (Atlas’ın masası).' : 'İdil: “Bu delil şu ifadeyle doğrudan çelişmiyor. Ne söylediğine tekrar bak.”');
      }
    });
  }, 'wide');
}

// ---------------------------------------------------------------------------
// 13) ARŞİV (Rauf)
// ---------------------------------------------------------------------------
function archiveView() {
  const e = E();
  return `<section class="e1-room archive"><div class="tag">ARŞİV · RAUF TANER</div><h2>Eski dosyalar</h2>
    ${has('E12') ? `<p>Rauf, kayıp tablonun arkasındaki mührü büyüteçle inceliyor.</p>${e.rauf ? '<p class="e1-okline">Rauf’un notu dosyaya eklendi: “İki halka ve anahtar. 2004, kapatılan dosya no. 117.”</p>' : `<button class="e1-primary" onclick="e1.raufScene()" ${e.solved ? '' : 'disabled'}>${e.solved ? 'Mührü Rauf’a göster' : 'Önce davayı sonuçlandır'}</button>`}`
      : `<p>Rauf: “${flag('katalog') ? '2004 müzayedesinin kaydı burada. “Boğaz’da Sabah” o yıl el değiştirmiş, alıcı adı karartılmış. Tabloyu bulursan arkasına bak.' : 'Yalıdan bana bir katalog ya da eski bir kayıt getirirsen karşılaştırırım.'}”</p>`}
    ${flag('eskiFoto') ? '<p><small>Çekmecedeki eski fotoğraftaki mühür dosyada not edildi.</small></p>' : ''}
    <div class="e1-actions">${btn('Olay yerine dön', 'e1scene')}${btn('Merkez', 'center')}</div></section>${GA.karaArsivHtml()}`;
}
function raufScene() {
  const e = E();
  if (!has('E12') || !e.solved) return;
  say([
    [4, 'Bu işareti daha önce gördüm. Yirmi yıl önce kapatılan bir dosyada… O zaman da bazı sorular cevapsız kalmıştı.'],
    [4, 'Murat bu tabloyu satmak için öldürdü, bu kesin. Ama tablonun kendisi ondan çok daha eski bir hikâye taşıyor. Şimdilik bunu aramızda tutalım, genç araştırmacı.'],
    [0, 'Dosyayı kapatıyoruz ama gözümüz bu mühürde olacak. İyi iş çıkardın.'],
  ], { done: () => { if (!e.rauf) { e.rauf = true; setFlag('sezonMuhru'); xp(20, 'Mantık', 3); GA.rel(4, 5); persist(); GA.addClue('muhur-117'); } toast('Bölüm 04 tamamlandı. Kariyer ekranına dönülüyor.'); GA.ctab = 'davalar'; go('career'); } });
}

// ---------------------------------------------------------------------------
// 14) GERÇEKLİK PANOSU (Bulmaca 8)
// ---------------------------------------------------------------------------
const BOARD = [
  { id: 'K', t: 'Kurban', sub: 'Vedat Arslan', x: 50, y: 10, need: () => E().victim },
  { id: 'E02', t: 'Bronz heykel', sub: 'Kan, saç, silinmiş yüzey', x: 22, y: 12, need: () => E().lab.L1?.read },
  { id: 'E05', t: 'Kumaş parçası', sub: 'Tebeşir çizgili yün', x: 8, y: 44, need: () => E().puz.p4 },
  { id: 'MURAT', t: 'Murat Soyer', sub: 'İş ortağı', x: 40, y: 48, person: true, need: () => E().ids },
  { id: 'SELIN', t: 'Selin Arslan', sub: 'Kurbanın kızı', x: 78, y: 12, person: true, need: () => E().ids },
  { id: 'LEYLA', t: 'Leyla Demir', sub: 'Galeri yöneticisi', x: 86, y: 40, person: true, need: () => E().ids },
  { id: 'E06', t: 'Bağış belgesi', sub: 'Tablo müzeye', x: 70, y: 70, need: () => E().puz.p2 },
  { id: 'E08', t: 'Mali kayıt', sub: '800.000 TL avans', x: 48, y: 84, need: () => E().puz.p7 },
  { id: 'E07', t: 'Dijital yazışma', sub: 'Murat kararı biliyordu', x: 88, y: 78, need: () => E().puz.p5 },
  { id: 'M5', t: 'İfade: “Bağışı bilmiyordum”', sub: 'Murat Soyer', x: 64, y: 44, stmt: true, need: () => E().talk.murat?.includes('m5') },
  { id: 'E11', t: 'Teras kamerası', sub: '22:31 içeride, 22:37 paketle', x: 12, y: 80, need: () => flag('kamera') },
  { id: 'M3', t: 'İfade: “22:00’de ayrıldım”', sub: 'Murat Soyer', x: 24, y: 64, stmt: true, need: () => E().talk.murat?.includes('m3') },
];
const LINKS = [['E02', 'K'], ['E05', 'MURAT'], ['E06', 'E08'], ['E08', 'MURAT'], ['E07', 'M5'], ['E11', 'M3']];
const LINK_WHY = { 'E02|K': 'Suç aleti', 'E05|MURAT': 'Kumaş ceketinden', 'E06|E08': 'Bağış satışı iptal eder', 'E08|MURAT': 'Avansı o aldı', 'E07|M5': 'İfadeyi çürütür', 'E11|M3': 'İfadeyi çürütür' };
const keyOf = (a, b) => { const k1 = a + '|' + b, k2 = b + '|' + a; return LINK_WHY[k1] ? k1 : LINK_WHY[k2] ? k2 : [a, b].sort().join('|'); };
let boardPick = null, boardMsg = '';
function boardView() {
  const e = E();
  const avail = BOARD.filter((c) => c.need());
  return `<section class="e1-board-wrap"><header class="e1-board-head"><div><div class="tag">BULMACA 8 · GERÇEKLİK PANOSU</div><h2>Bağlantıları kur</h2>
    <p>İki karta sırayla dokunarak ip ger. Bir ipe dokunursan kaldırırsın. Teori hazır olunca değerlendir.</p></div>
    <div class="e1-actions"><button class="e1-primary" onclick="e1.boardCheck()">Teoriyi değerlendir</button>${hintBtn('p8')}${btn('Tablet', 'tablet')}${btn('Olay yeri', 'e1scene')}</div></header>
    <div class="e1-board" id="e1-board" style="background-image:linear-gradient(#0006,#0006),url('${A.theory}')">
      <svg class="e1-strings" viewBox="0 0 100 100" preserveAspectRatio="none">${e.board.map(([a, b]) => { const A1 = BOARD.find((c) => c.id === a), B1 = BOARD.find((c) => c.id === b); return A1 && B1 ? `<line x1="${A1.x}" y1="${A1.y}" x2="${B1.x}" y2="${B1.y}" data-l="${a}|${b}" />` : ''; }).join('')}</svg>
      ${BOARD.map((c) => {
        const ok = c.need();
        return `<button class="e1-card${c.person ? ' person' : ''}${c.stmt ? ' stmt' : ''}${boardPick === c.id ? ' pick' : ''}${ok ? '' : ' locked'}" style="left:${c.x}%;top:${c.y}%" ${ok ? `onclick="e1.boardTap('${c.id}')"` : 'disabled'}><b>${ok ? esc(c.t) : '?'}</b><small>${ok ? esc(c.sub) : 'Henüz bulunmadı'}</small></button>`;
      }).join('')}
    </div><p class="e1-msg" id="e1-boardmsg">${esc(boardMsg || (avail.length < BOARD.length ? `${BOARD.length - avail.length} kart hâlâ kilitli. Kilitli kartlar için soruşturmaya devam et.` : ''))}</p></section>`;
}
function bindBoard() {
  document.querySelectorAll('.e1-strings line').forEach((l) => l.addEventListener('click', () => { const [a, b] = l.dataset.l.split('|'); E().board = E().board.filter(([x, y]) => !(x === a && y === b)); persist(); render(); }));
}
function boardTap(id) {
  const e = E();
  if (!boardPick) { boardPick = id; render(); return; }
  if (boardPick === id) { boardPick = null; render(); return; }
  const a = boardPick, b = id;
  boardPick = null;
  if (!e.board.some(([x, y]) => (x === a && y === b) || (x === b && y === a))) e.board.push([a, b]);
  persist(); boardMsg = ''; render();
}
function boardCheck() {
  const e = E();
  const set = new Set(e.board.map(([a, b]) => keyOf(a, b)));
  const correct = LINKS.filter(([a, b]) => set.has(keyOf(a, b)));
  const wrongL = e.board.filter(([a, b]) => !LINK_WHY[keyOf(a, b)]);
  if (BOARD.some((c) => !c.need())) { boardMsg = 'Panoda hâlâ kilitli kartlar var. Bütün delilleri ve ifadeleri topla.'; render(); return; }
  if (correct.length === LINKS.length && !wrongL.length) {
    boardMsg = 'Teori tutarlı: her bağlantı bir delille destekleniyor.';
    done('p8', 40, 'Mantık', 12, 'Gerçeklik panosu tamamlandı');
    render();
    setTimeout(() => say([[0, 'Teorin sağlam görünüyor. Şimdi bunu bana resmî olarak sun: kurban, suç aleti, motivasyon, çelişen ifade, fail ve destekleyen deliller.']], { done: () => go('e1final') }), 600);
    return;
  }
  wrong();
  const nm = (id) => BOARD.find((c) => c.id === id)?.t || id;
  boardMsg = `${correct.length}/${LINKS.length} doğru bağlantı.${wrongL.length ? ` ${wrongL.length} bağlantı hiçbir delille desteklenmiyor; ipe dokunarak kaldırabilirsin.` : ''} Teori henüz tamamlanmadı.`
    + (GA.sum('boardDetail') && wrongL.length ? ` Desteklenmeyenler (mantık uzmanlığı): ${wrongL.map(([a, b]) => `${nm(a)} – ${nm(b)}`).join('; ')}.` : '');
  render();
  if (GA.sum('boardDetail')) wrongL.forEach(([a, b]) => document.querySelectorAll(`.e1-strings line[data-l="${a}|${b}"],.e1-strings line[data-l="${b}|${a}"]`).forEach((l) => l.classList.add('ga-badline')));
}

// ---------------------------------------------------------------------------
// 15) FİNAL SUÇLAMA ve ÖDÜLLER
// ---------------------------------------------------------------------------
let fin = {};
function finalView() {
  const e = E();
  if (e.solved) return resultView();
  if (!e.puz.p8 || !has('E12') || !Object.keys(LAB).every((k) => e.lab[k]?.read)) {
    return `<section class="e1-room"><div class="tag">FİNAL DEĞERLENDİRMESİ</div><h2>Henüz hazır değil</h2><p>Final değerlendirmesi için gerçeklik panosunu tamamlaman, dört analizin sonucunu incelemen ve kayıp tabloyu bulman gerekiyor.</p><div class="e1-actions">${btn('Tablet', 'tablet')}${btn('Olay yeri', 'e1scene')}</div></section>`;
  }
  const stmts = [['s3', 'Selin: “Babamla güzel bir sohbetimiz oldu.”'], ['m5', 'Murat: “Bağış kararını ilk kez sizden duyuyorum.”'], ['l3', 'Leyla: “22:15’ten sonra terastaydım.”'], ['h2', 'Hakan: “Ana kapıdaydım.”']];
  const Q = [
    ['victim', 'Kurban kim?', [['vedat', 'Vedat Arslan'], ['kerem', 'Kerem Arslan'], ['hakan', 'Hakan Yücel']]],
    ['weapon', 'Suç aleti hangisi?', [['E01', 'Kırık kadeh'], ['E02', 'Bronz heykel'], ['E12', 'Tablo çerçevesi']], true],
    ['motive', 'Suçun motivasyonu ne?', [['miras', 'Miras anlaşmazlığı'], ['avans', 'Mali çıkar: 800.000 TL avansın iadesi ve usulsüzlüklerin ortaya çıkması'], ['komisyon', 'Kaybedilen galeri komisyonu'], ['is', 'İş kaybı korkusu']]],
    ['stmt', 'Hangi ifade diğer delillerle çelişiyor?', stmts],
    ['culprit', 'Fail kim?', Object.keys(SUSPECTS).map((k) => [k, SUSPECTS[k].name])],
  ];
  return `<section class="e1-final"><div class="tag">FİNAL DEĞERLENDİRMESİ · DEMİR KARACA</div><h2>Soruşturma raporu</h2>
    ${Q.map(([k, t, opts, ev]) => `<fieldset><legend>${t}</legend><div class="e1-fopts">${opts.map(([v, n]) => `<button class="e1-opt${fin[k] === v ? ' on' : ''}" onclick="e1.finPick('${k}','${v}')">${ev ? evThumb(v) : ''}<span>${esc(n)}</span></button>`).join('')}</div></fieldset>`).join('')}
    <fieldset><legend>Kararını hangi deliller destekliyor? (en az üç)</legend><div class="e1-fopts">${e.ev.map((k) => `<button class="e1-opt ev${(fin.ev || []).includes(k) ? ' on' : ''}" onclick="e1.finEv('${k}')">${evThumb(k)}<span>${esc(EV[k].name)}</span></button>`).join('')}</div></fieldset>
    <p class="e1-msg">${esc(fin.msg || '')}</p>
    <div class="e1-actions"><button class="e1-primary" onclick="e1.finSubmit()">Raporu sun</button>${GA.sum('finalCheck') ? `<button onclick="e1.finCheck()" ${e.finalChecks >= GA.sum('finalCheck') ? 'disabled' : ''}>Teoriyi gözden geçir (${GA.sum('finalCheck') - e.finalChecks})</button>` : ''}${btn('Panoya dön', 'e1board')}</div></section>`;
}
function finCheck() {
  const e = E();
  if (e.finalChecks >= GA.sum('finalCheck')) return;
  e.finalChecks++; persist();
  const want = { victim: 'vedat', weapon: 'E02', motive: 'avans', stmt: 'm5', culprit: 'murat' };
  const bad = Object.keys(want).filter((k) => fin[k] !== want[k]).length;
  const evs = fin.ev || [], good = evs.filter((k) => SUPPORT.includes(k)).length;
  fin.msg = `Gözden geçirme: ${bad ? `${bad} cevap delillerle uyuşmuyor.` : 'beş cevabın hepsi delillerle uyumlu.'} Seçtiğin delillerden ${good} tanesi teoriyi doğrudan destekliyor.`;
  render();
}
function finPick(k, v) { fin[k] = v; fin.msg = ''; render(); }
function finEv(k) { fin.ev = fin.ev || []; fin.ev = fin.ev.includes(k) ? fin.ev.filter((x) => x !== k) : fin.ev.concat(k); render(); }
const SUPPORT = ['E02', 'E05', 'E06', 'E07', 'E08', 'E11', 'D01'];
function finSubmit() {
  const e = E();
  if (e.solved) return;
  const evs = fin.ev || [];
  const good = evs.filter((k) => SUPPORT.includes(k)).length, bad = evs.length - good;
  const answered = ['victim', 'weapon', 'motive', 'stmt', 'culprit'].every((k) => fin[k]) && evs.length >= 3;
  if (!answered) { fin.msg = 'Raporda boş alan bırakma: bütün soruları cevapla ve en az üç destekleyici delil seç.'; render(); return; }
  const ok = fin.victim === 'vedat' && fin.weapon === 'E02' && fin.motive === 'avans' && fin.stmt === 'm5' && fin.culprit === 'murat' && good >= 3 && bad <= 1;
  if (!ok) {
    wrong();
    fin.msg = 'Demir: “Bu teoride eksik kalan noktalar var. Delilleri yeniden değerlendirelim.”';
    say([[0, 'Bu teoride eksik kalan noktalar var. Delilleri yeniden değerlendirelim.']]);
    render();
    return;
  }
  e.solved = true; persist();
  revealSequence();
}
function revealSequence() {
  say([
    [0, 'Vedat Arslan, “Boğaz’da Sabah”ı müzeye bağışlamaya karar verdi ve kararını davetten önce ortağı Murat Soyer’e yazdı.'],
    [0, 'Murat tablo için kişisel hesabına 800.000 TL avans almıştı. Satış iptal olursa parayı iade edecek, diğer usulsüz “avanslar” da ortaya çıkacaktı.'],
    [2, '21:58’de Vedat onu aradı. Murat 22:00’de ayrıldığını söyledi; ama araç 22:48’de çıktı ve teras kamerası onu 22:31’de içeride gösteriyor.'],
    [1, 'Ana kamera arızalıyken salona girdi, tartıştılar ve Murat bronz heykelle tek bir darbe vurdu. Kaidede kan, gövdede onun parmak izi, halıda ceketinden kopan kumaş kaldı.'],
    [3, 'Sonra bağış belgesini yırttı, tabloyu çerçevesinden çıkarıp bahçe deposuna sakladı. Satışı yine de yapabileceğini sandı.'],
    [0, 'Murat Soyer gözaltında. Selin, Kerem, Leyla ve Hakan’ın sakladıkları şeyler vardı; ama hiçbiri katil değildi. Tebrikler, araştırmacı.'],
  ], { done: () => render() });
  render();
}
function grade() {
  const e = E(), score = Math.max(0, 100 - e.wrong * (GA.sum('wrongHalf') ? 2 : 4) - e.hints * 2);
  return score >= 85 ? ['Üstün Araştırmacı', 150, score] : score >= 65 ? ['Dikkatli Araştırmacı', 75, score] : ['Başarılı Araştırmacı', 0, score];
}
function resultView() {
  const e = E(), [g, bonus, score] = e.grade || grade();
  const items = [['Toplanan deliller', `${MAIN_EV.filter(has).length}/12`], ['Tamamlanan analizler', `${Object.keys(LAB).filter((k) => e.lab[k]?.read).length}/4`], ['Çözülen bulmacalar', `${['p1', 'p2', 'p3', 'p4', 'p5', 'p6', 'p7', 'p8'].filter((k) => e.puz[k]).length}/8`], ['Kaydedilen çelişkiler', String(e.contra.length)], ['Kullanılan ipuçları', String(e.hints)], ['Yanlış çıkarımlar', String(e.wrong)], ['Soruşturma puanı', String(score)]];
  return `<section class="e1-room e1-result"><div class="tag">BÖLÜM 04 TAMAMLANDI</div><h2>${esc(g)}</h2>
    <div class="e1-badge"><span>İlk Büyük Dava</span></div>
    <table class="e1-log"><tbody>${items.map(([a, b]) => `<tr><td>${a}</td><td>${b}</td></tr>`).join('')}</tbody></table>
    <p>Ödüller: ${EP.rewards.gold} altın${bonus ? ` + ${bonus} performans altını` : ''} · ${EP.rewards.xp} XP · ${EP.rewards.credit} kriminal kredi · “İlk Büyük Dava” rozeti · ofis için çerçeveli İstanbul tablosu</p>
    <div class="e1-actions">${e.rewarded ? '<span class="e1-okline">Ödüller hesabına aktarıldı.</span>' : '<button class="e1-primary" onclick="e1.claim()">Ödüllerini al</button>'}
    ${e.rewarded && !e.rauf ? '<button class="e1-primary" onclick="go(\'archive\')">Rauf seni arşivde bekliyor</button>' : ''}${e.rauf ? btn('Dedektif Kariyerim', 'career') : ''}</div></section>`;
}
function claim() {
  const e = E();
  if (e.rewarded || !e.solved) return; // ödül yalnızca bir kez
  const [g, bonus, score] = grade();
  e.grade = [g, bonus, score];
  e.rewarded = true;
  s.gold += EP.rewards.gold + bonus;
  s.credit += EP.rewards.credit;
  s.xp = (s.xp || 0) + EP.rewards.xp; // bölüm ödülü sabittir (uzmanlık bonusu yalnızca eylem deneyimine uygulanır)
  if (!s.badges.includes('ilk-buyuk-dava')) s.badges.push('ilk-buyuk-dava');
  s.officeTrophy = true;
  GA.caseDone(GA.SARIYER, { grade: g, score, hints: e.hints, wrong: e.wrong, contra: e.contra.length });
  s.academyUnlocks = Array.from(new Set([...(s.academyUnlocks || []), 'delil-zinciri']));
  skill('Mantık', 5); skill('Sorgulama', 3); skill('Belge inceleme', 3);
  persist();
  toast(`Ödüller alındı: ${EP.rewards.gold + bonus} altın, ${EP.rewards.xp} XP, ${EP.rewards.credit} kredi`);
  render();
}

// ---------------------------------------------------------------------------
// 16) TABLET (10 sekme, gerçek veri)
// ---------------------------------------------------------------------------
window.caseData = function () {
  if (!s?.e1) return { started: false, evidence: [], interviews: [], suspects: [], tasks: [], victim: null, weapon: null, culprit: null };
  const e = E();
  return {
    started: e.started,
    evidence: e.ev.map((k) => ({ name: EV[k].name, description: evStatus(k) })),
    interviews: Object.keys(e.talk).map((k) => ({ name: SUSPECTS[k].name })),
    suspects: suspectsKnown().map((k) => ({ name: SUSPECTS[k].name, description: SUSPECTS[k].job, art: artOk[SUSPECTS[k].img] ? img(SUSPECTS[k].img) : '' })),
    tasks: allTasks().map((t) => ({ title: t.name, done: t.done })),
    victim: e.victim ? 'Vedat Arslan, 58' : null,
    weapon: e.lab.L1?.read && e.lab.L4?.read ? 'Bronz dekoratif heykel' : null,
    culprit: e.solved ? 'Murat Soyer' : null,
  };
};
function allTasks() { if (!s?.e1) return []; const e = E(); return STAGES.flatMap(([st, ts]) => ts.map(([n, f]) => ({ stage: st, name: n, done: !!f(e) }))); }
function currentStage() {
  const e = E();
  for (const [name, ts] of STAGES) { const items = ts.map(([n, f]) => ({ name: n, done: !!f(e) })); if (items.some((t) => !t.done)) return { name, items }; }
  const last = STAGES[STAGES.length - 1];
  return { name: last[0], items: last[1].map(([n]) => ({ name: n, done: true })) };
}
window.caseProgress = function () { const t = allTasks(); return t.length ? Math.floor((100 * t.filter((x) => x.done).length) / t.length) : 0; };
let lastStageName = null;
function checkStageToast() { const n = currentStage().name; if (lastStageName && n !== lastStageName) toast(`Yeni aşama: ${n}`, 'stage'); lastStageName = n; }

const TABS = [['overview', 'Dava özeti'], ['evidence', 'Toplanan deliller'], ['people', 'Görüşülecek kişiler'], ['statements', 'Alınan ifadeler'], ['suspects', 'Şüpheliler'], ['analysis', 'Analiz sonuçları'], ['timeline', 'Zaman çizelgesi'], ['tasks', 'Görevler'], ['notes', 'Kişisel notlar'], ['board', 'Gerçeklik panosu']];
window.openTablet = function (tab = 'overview') {
  if (!s) return;
  if (!s.e1.started) tab = 'overview';
  document.getElementById('caseTablet')?.remove();
  const d = caseData(), p = caseProgress();
  const el = document.createElement('div');
  el.id = 'caseTablet';
  el.className = 'e1-tablet-open';
  el.style.backgroundImage = `linear-gradient(#07141b66,#07141b99),url('${A.digital}')`;
  el.innerHTML = `<section class="tablet-shell" role="dialog" aria-modal="true" aria-label="Soruşturma tableti"><div class="tablet-camera"></div><div class="tablet-status21"><span>ÖSD · Güvenli dosya</span><span>▰ 100%</span></div>
    <header class="tablet-head"><div><small>SEZON 1 — İSTANBUL · BÖLÜM 01 · SARIYER</small><h2>Yalıdaki Ölüm</h2><span>${d.started ? (s.e1.solved ? 'Dosya kapandı' : 'Soruşturma sürüyor · ' + esc(currentStage().name)) : 'Dava başlamadı'}</span></div><button onclick="closeTablet()" aria-label="Tableti kapat">×</button></header>
    <div class="tablet-layout"><nav class="tablet-nav">${TABS.map(([k, n]) => `<button class="${tab === k ? 'active' : ''}" ${d.started || k === 'overview' ? '' : 'disabled'} onclick="${k === 'board' ? "closeTablet();go('e1board')" : `openTablet('${k}')`}">${n}</button>`).join('')}</nav>
    <main class="tablet-content">${tabletBody(tab, d)}</main>
    <aside class="tablet-side"><small>DAVA İLERLEMESİ</small><strong class="tablet-percent">%${p}</strong><progress max="100" value="${p}"></progress><p>${d.tasks.filter((t) => t.done).length} / ${d.tasks.length} görev</p>
    ${[['Kurban kim?', d.victim], ['Suç aleti ne?', d.weapon], ['Katil kim?', d.culprit]].map(([n, v]) => `<div class="tablet-mystery"><span>${v ? '✓' : '?'}</span><div><b>${n}</b><small>${v ? esc(v) : 'Henüz bilinmiyor'}</small></div></div>`).join('')}</aside></div>
    <footer class="tablet-foot">${d.started ? 'Bilgiler soruşturma ilerledikçe güncellenir.' : 'Soruşturma haritasında Sarıyer’i seçerek davayı başlat.'}</footer><div class="tablet-home21"></div></section>`;
  document.body.append(el);
  el.querySelector('header button').focus();
  const ta = el.querySelector('#e1-notes');
  if (ta) ta.addEventListener('input', () => { s.e1.notes = ta.value.slice(0, 4000); persist(); });
};
function tabletBody(tab, d) {
  const e = E();
  const empty = (t, x) => `<div class="tablet-empty"><div class="tablet-symbol">?</div><h3>${t}</h3><p>${x}</p></div>`;
  if (tab === 'overview') return `<div class="tablet-cover" style="background-image:linear-gradient(0deg,#142b35cc,transparent),url('${A.map}')"><small>SEZON 1 · İSTANBUL · SARIYER</small><h3>Yalıdaki Ölüm</h3></div>
    <p>${EP.summary}</p><p><b>Zorluk:</b> ${EP.difficulty}</p>
    ${d.started ? `<p><b>Şu anki aşama:</b> ${esc(currentStage().name)}</p><div class="tablet-counts">${[['evidence', 'Delil', e.ev.length], ['statements', 'İfade', Object.values(e.talk).flat().length], ['suspects', 'Şüpheli', suspectsKnown().length]].map(([k, n, c]) => `<button onclick="openTablet('${k}')"><strong>${c}</strong>${n}</button>`).join('')}</div>` : `<button class="e1-primary" onclick="closeTablet();e1.openMapCase()">Soruşturma haritasını aç</button>`}`;
  if (tab === 'evidence') return `<h3>Toplanan deliller · ${MAIN_EV.filter(has).length}/12</h3>${e.ev.length ? `<div class="e1-tgrid">${e.ev.map((k) => `<article class="tablet-record e1-trec">${evThumb(k)}<div><b>${k} · ${esc(EV[k].name)}</b><p>${esc(EV[k].desc)}</p><small>${d.started ? esc(EV[k].scene ? SCENES[EV[k].scene].short : 'Dijital') + ' · ' + esc(evStatus(k)) : ''}</small></div></article>`).join('')}</div>` : empty('Henüz delil bulunmadı', 'Olay yerinden toplanan deliller burada görünecek.')}`;
  if (tab === 'people') return `<h3>Görüşülecek kişiler</h3>${suspectsKnown().map((k) => { const n = (e.talk[k] || []).length, open = SUSPECTS[k].q.filter((q) => (q.needs || []).every(cond) && !(e.talk[k] || []).includes(q.id)).length; return `<article class="tablet-record"><b>${esc(SUSPECTS[k].name)}</b><p>${n ? n + ' soru soruldu' : 'Henüz görüşülmedi'}${open ? ` · ${open} yeni soru açık` : ''}</p></article>`; }).join('') || empty('Liste boş', 'Davet fotoğrafını incelediğinde davetliler eklenecek.')}`;
  if (tab === 'statements') { const rows = Object.entries(e.talk).flatMap(([k, ids]) => ids.map((id) => { const q = SUSPECTS[k].q.find((x) => x.id === id); return `<article class="tablet-record${e.contra.includes(id) ? ' e1-contra' : ''}"><b>${esc(SUSPECTS[k].name)} · ${esc(q.t)}</b><p>“${esc(q.a)}”</p>${e.contra.includes(id) ? `<p class="e1-detail">Çelişki: “${esc(q.reveal)}”</p>` : ''}</article>`; })); return `<h3>Alınan ifadeler</h3>${rows.join('') || empty('Henüz ifade yok', 'Şüphelilerle görüştükçe ifadeler kaydedilir.')}`; }
  if (tab === 'suspects') return `<h3>Şüpheliler</h3><div class="e1-tgrid">${suspectsKnown().map((k) => `<article class="tablet-record e1-trec">${suspectArt(k)}<div><b>${esc(SUSPECTS[k].name)}, ${SUSPECTS[k].age}</b><p>${esc(SUSPECTS[k].job)}</p><small>${esc(SUSPECTS[k].look)}</small></div></article>`).join('') || empty('Henüz şüpheli yok', 'Davetlilerin kimlikleri belirlenince eklenecek.')}</div><button onclick="closeTablet();go('suspects')">Soruşturma odasına git</button>`;
  if (tab === 'analysis') return `<h3>Analiz sonuçları</h3>${Object.entries(LAB).map(([k, L]) => { const j = e.lab[k], left = labLeft(k); return `<article class="tablet-record"><b>${esc(L.name)}</b><p>${!j ? 'Başlatılmadı' : left > 0 ? 'Sürüyor · kalan ' + fmt(left) : !j.read ? 'Tamamlandı · sonucu laboratuvarda incele' : esc(L.result)}</p></article>`; }).join('')}`;
  if (tab === 'timeline') { const t = TL.filter((x) => (x[3] === 'stmt' ? e.talk.murat?.includes('m3') || e.talk.selin : x[3] === 'D01' ? e.logs : has(x[3]))); return `<h3>Zaman çizelgesi</h3>${e.puz.p6 ? '<p class="e1-okline">Atlas ile doğrulandı. Ölüm aralığı: 22:10–22:40.</p>' : ''}${t.map((x) => `<article class="tablet-record${x[4] && e.puz.p6 ? ' e1-contra' : ''}"><b>${x[1]}</b><p>${esc(x[2])}</p></article>`).join('') || empty('Henüz zaman bilgisi yok', 'Saat içeren deliller buraya düşer.')}`; }
  if (tab === 'tasks') return `<h3>Görevler</h3>${STAGES.map(([st, ts], i) => `<div class="e1-tstage"><small>AŞAMA ${i + 1} · ${esc(st).toUpperCase()}</small>${ts.map(([n, f]) => `<article class="tablet-record">${f(e) ? '✓' : '○'} ${esc(n)}</article>`).join('')}</div>`).join('')}`;
  if (tab === 'notes') return `<h3>Kişisel notlar</h3><textarea id="e1-notes" class="e1-notes" placeholder="Teorilerini, sorularını buraya yaz. Otomatik kaydedilir.">${esc(e.notes)}</textarea>`;
  return '';
}

// ---------------------------------------------------------------------------
// 17) MEVCUT EKRANLARA BAĞLANTI
// ---------------------------------------------------------------------------
const baseRender = window.render;
const baseGo = window.go;
const CASE_PAGES = { lab: labView, digital: digitalView, interview: suspectsView, suspects: suspectsView, archive: archiveView, e1scene: sceneView, e1board: boardView, e1final: finalView };
window.go = function (p) {
  if (s && p.startsWith('e1')) s.activeCase = 'e1';
  endTalk();
  closeModal();
  if (p !== 'suspects' && p !== 'interview') talkWith = null;
  if (p === 'inventory' && s?.e1 && !s.e1.equip && GA.activeCase() === 'e1') { s.e1.equip = true; persist(); setTimeout(() => toast('Ekipman kontrolü tamam. Büyüteç, kamera, el feneri ve delil çantası olay yerinde kullanılabilir.'), 300); }
  baseGo(p);
  if (p === 'e1scene' && s?.e1) ambientStart(SCENES[E().scene].light); else ambientStop();
};
window.render = function () {
  if (s && (!s.e1 || s.saveVersion !== SAVE_VERSION)) { migrate(); persist(); } // yeni kariyer ya da eski kayıt
  baseRender();
  document.body.classList.toggle('e1-in-scene', page === 'e1scene');
  if (saveWarning) { const w = saveWarning; saveWarning = ''; setTimeout(() => toast(w, 'warn'), 300); }
  if (!s) return;
  const m = document.getElementById('main');
  const started = s.e1?.started;
  const view = CASE_PAGES[page];
  // Ortak ekranları (laboratuvar, bilişim, görüşme, arşiv) yalnızca aktif dava bu bölümse devral
  if (view && (page.startsWith('e1') || (started && GA.activeCase() === 'e1'))) {
    if (page.startsWith('e1') && !started) { page = 'center'; return window.render(); }
    [...m.classList].filter((c) => c.startsWith('e1-')).forEach((c) => m.classList.remove(c));
    m.classList.add('e1-main', 'e1-p-' + page);
    m.style.backgroundImage = `url('${A[{ e1scene: 'evidence', e1board: 'theory', e1final: 'director', suspects: 'interview' }[page] || page] || A.center}')`;
    m.innerHTML = view();
    fitMain();
    if (page === 'e1scene') { bindScene(); window.scrollTo(0, 0); }
    if (page === 'e1board') bindBoard();
  } else {
    [...m.classList].filter((c) => c.startsWith('e1-')).forEach((c) => m.classList.remove(c));
    m.style.height = ''; m.style.minHeight = '';
  }
  if (page === 'center') decorateCenter();
  if (page === 'settings') decorateSettings();
  if (page === 'office' && s.officeTrophy) decorateOffice();
};
function fitMain() {
  const m = document.getElementById('main'), b = document.getElementById('bar');
  m.style.minHeight = Math.max(420, innerHeight - (b?.offsetHeight || 0)) + 'px';
  if (page === 'e1scene') m.style.height = m.style.minHeight;
  else m.style.height = '';
}
window.addEventListener('resize', () => { if (page.startsWith('e1')) fitMain(); });
function decorateCenter() {
  if (GA.activeCase() !== 'e1') return; // Bölüm 01 aktifken merkez onun
  const st = document.querySelector('.center-stage');
  if (st && labReady()) { const lab = st.querySelector('.room-hotspot'); if (lab) lab.insertAdjacentHTML('beforeend', '<i class="e1-dot" title="Analiz sonucu hazır"></i>'); }
  const foot = document.querySelector('.center-footer p');
  if (!foot) return;
  const e = E();
  if (!e.intro && !introAuto) { introAuto = true; setTimeout(playIntro, 700); }
  if (!e.intro) { foot.innerHTML = '<b>Yeni görev</b> · Demir seni bekliyor.'; foot.insertAdjacentHTML('afterend', '<button class="e1-primary" onclick="e1.playIntro()">Demir ile görüş</button>'); return; }
  const cs = currentStage();
  foot.innerHTML = `<b>Yalıdaki Ölüm</b> · ${esc(cs.name)}: ${esc(cs.items.find((t) => !t.done)?.name || 'tamamlandı')}`;
  foot.insertAdjacentHTML('afterend', e.started ? `<button class="e1-primary" onclick="go('e1scene')">Olay yerine git</button>` : `<button class="e1-primary" onclick="e1.openMapCase()">Sarıyer’e git</button>`);
}
function decorateSettings() {
  const sec = document.querySelector('#main section');
  if (!sec) return;
  sec.insertAdjacentHTML('beforeend', `<h3>Kayıt</h3><p><small>Kayıt sürümü ${SAVE_VERSION}. Bütün ilerleme bu cihazda saklanır.</small></p><button onclick="e1.exportSave()">Kaydı dışa aktar</button> <label class="e1-filebtn">Kaydı içe aktar<input type="file" accept="application/json" onchange="e1.importSave(this)"></label>`);
}
function decorateOffice() {
  const w = document.getElementById('officeWorld20');
  if (!w) return;
  probe('ofis_istanbul_tablosu.webp');
  if (artOk['ofis_istanbul_tablosu.webp']) w.insertAdjacentHTML('beforeend', `<img class="e1-trophy" src="${img('ofis_istanbul_tablosu.webp')}" alt="Ödül tablosu">`);
  else document.querySelector('.office-top20')?.insertAdjacentHTML('beforeend', '<p><small>Ödül: çerçeveli İstanbul tablosu kazanıldı. Duvar katmanı görseli bekleniyor (' + ART + 'ofis_istanbul_tablosu.webp).</small></p>');
}

// Dışa açılan arayüz (inline onclick'ler için)
window.e1 = { startCase, toScene, toggleTasks: () => { taskOpen = !taskOpen; refreshHud(); }, zoomBy, zoomReset, hint, evInfo, closeCloseup, magnify, photo, bigger, collect, verifyVictim, identify,
  puzzle, puzzleHint, closeModal, labStart, labSpeed, labRead, jobStart, jobSpeed, jobRead, scan, read, finCheck, logs, phone, camera, talkTo, ask, showEv, raufScene, boardTap, boardCheck, finPick, finEv, finSubmit, claim, playIntro, openMapCase, exportSave, importSave,
  // test ve geliştirme yardımcıları
  _state: () => s?.e1, _data: { EV, SCENES, LAB, JOBS, SUSPECTS, STAGES }, _grade: () => grade() };

if (s) { lastStageName = s.e1?.started ? currentStage().name : null; render(); }
else if (saveWarning) { const w = saveWarning; saveWarning = ''; setTimeout(() => toast(w, 'warn'), 300); }
})();
