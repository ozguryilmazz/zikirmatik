// Zikirler, virdler, hatimler, Esmâ-ül Hüsnâ ve ebced tablosu.
// guven: "sahih" = sahih hadis, "rivayet" = kaynaklarda geçen rivayet, "gelenek" = tasavvuf/dua geleneği
const ZIKIR = {
  subhanallah: { ad: "Sübhânallah", ar: "سُبْحَانَ اللّٰهِ", anlam: "Allah her türlü eksiklikten uzaktır." },
  elhamdulillah: { ad: "Elhamdülillah", ar: "اَلْحَمْدُ لِلّٰهِ", anlam: "Hamd Allah'a mahsustur." },
  allahuekber: { ad: "Allahu ekber", ar: "اَللّٰهُ أَكْبَرُ", anlam: "Allah en büyüktür." },
  tevhid: { ad: "Lâ ilâhe illallah", ar: "لَا إِلٰهَ إِلَّا اللّٰهُ", anlam: "Allah'tan başka ilâh yoktur." },
  estagfirullah: { ad: "Estağfirullah", ar: "أَسْتَغْفِرُ اللّٰهَ", anlam: "Allah'tan bağışlanma dilerim." },
  bihamdihi: { ad: "Sübhânallâhi ve bihamdihî", ar: "سُبْحَانَ اللّٰهِ وَبِحَمْدِهِ", anlam: "Allah'ı hamd ile tesbih ederim." },
  hayykayyum: { ad: "Yâ Hayyu yâ Kayyûm", ar: "يَا حَيُّ يَا قَيُّومُ", anlam: "Ey diri olan, ey her şeyi ayakta tutan." },
  salavat: { ad: "Allâhümme salli alâ Muhammed", ar: "اَللّٰهُمَّ صَلِّ عَلَى مُحَمَّدٍ", anlam: "Allah'ım, Muhammed'e salât eyle." },
  tefriciye: {
    ad: "Salât-ı Tefriciye", ar: "اَللّٰهُمَّ صَلِّ صَلَاةً كَامِلَةً",
    anlam: "Sıkıntıların açılması niyetiyle okunan salavat.",
    metin: "Allâhümme salli salâten kâmileten ve sellim selâmen tâmmen alâ seyyidinâ Muhammedinillezî tenhallü bihil-ukadü ve tenfericü bihil-kürabü ve tukdâ bihil-havâicü ve tünâlü bihir-regâibü ve hüsnül-havâtimi ve yüsteskal-gamâmü bi-vechihil-kerîmi ve alâ âlihî ve sahbihî fî külli lemhatin ve nefesin bi-adedi külli ma'lûmin lek."
  }
};

const VIRDLER = [
  { id: "istigfar", kisi: "Hz. Muhammed (s.a.v.)", baslik: "Günlük istiğfar", guven: "sahih",
    kaynak: "Buhârî, Deavât 3 (günde yetmişten fazla); Müslim, Zikir 41 (günde yüz).",
    hikaye: "Peygamber Efendimiz günde yetmişten fazla, bir başka rivayette yüz defa istiğfar ettiğini bildirmiştir.",
    asama: [{ z: "estagfirullah", n: 100 }] },
  { id: "ummuhani", kisi: "Hz. Ümmü Hâni (r.a.)", baslik: "300'lük reçete", guven: "rivayet",
    kaynak: "İbn Mâce, Edeb 56 (3810). Elbânî hasen saymış, senedindeki bir ravi zayıf kabul edilmiştir. İbn Mâce metninde üç zikir Allahu ekber, Elhamdülillah ve Sübhânallah'tır; buradaki sıra tehlilli tertibe göredir.",
    hikaye: "Yaşlandığını ve güçten düştüğünü söyleyip kolay bir amel isteyen Ümmü Hâni'ye Peygamber Efendimiz yüzer defalık zikirler tavsiye etmiştir.",
    asama: [
      { z: "subhanallah", n: 100, not: "Rivayette bu yüzlüklerin yüz attan, yüz deveden ve yüz köleden hayırlı olduğu bildirilir." },
      { z: "elhamdulillah", n: 100, not: "“Elhamdülillah mizanı doldurur.” (Müslim, Tahâret 1)" },
      { z: "tevhid", n: 100, not: "“Zikrin en faziletlisi lâ ilâhe illallah'tır.” (Tirmizî, Deavât 9)" }] },
  { id: "eh12000", kisi: "Ebû Hüreyre (r.a.)", baslik: "Günlük 12.000 tesbih", guven: "rivayet",
    kaynak: "İbn Sa'd'dan naklen İbn Hacer. İstiğfar rivayeti: Ahmed b. Hanbel, ez-Zühd; Ebû Nuaym, Hilye 1/383 (İkrime yoluyla).",
    hikaye: "Ebû Hüreyre'nin günde on iki bin defa tesbih çektiği, bir başka rivayette on iki bin defa istiğfar ettiği nakledilir.",
    asama: [{ z: "subhanallah", n: 6000 }, { z: "estagfirullah", n: 6000, not: "Yarısı tesbih, yarısı istiğfar olarak bölündü. Bu bölüşüm uygulamaya aittir, rivayette geçmez." }] },
  { id: "eh2000", kisi: "Ebû Hüreyre (r.a.)", baslik: "Düğümlü ip, gecelik 2.000", guven: "rivayet",
    kaynak: "Ebû Nuaym, Hilyetü'l-evliyâ 1/383.",
    hikaye: "İki bin düğümlü bir ipi olduğu ve onunla tesbih çekmeden uyumadığı rivayet edilir.",
    asama: [{ z: "subhanallah", n: 2000 }] },
  { id: "geylani", kisi: "Abdülkâdir Geylânî", baslik: "Günlük 1.000", guven: "gelenek",
    kaynak: "Kâdirî geleneğinde ona nispet edilir. Bu sayı için birincil bir kaynak doğrulanamadı.",
    hikaye: "“Sübhânallâhi ve bihamdihî” zikri, Kâdirî geleneğinde günlük virdler arasında anılır.",
    asama: [{ z: "bihamdihi", n: 1000 }] },
  { id: "gazali", kisi: "İmam-ı Gazâlî", baslik: "Sabah 40", guven: "gelenek",
    kaynak: "Gazâlî'ye nispeti doğrulanamadı. Günde 40 defa “Yâ Hayyu yâ Kayyûm, lâ ilâhe illâ ente” tavsiyesi İbn Kayyim'in Medâricü's-sâlikîn'inde geçer.",
    hikaye: "Kalp diriliği niyetiyle, sabah namazı vaktinde okunması tavsiye edilen kısa bir virddir.",
    asama: [{ z: "hayykayyum", n: 40 }] }
];

const HATIMLER = [
  { id: "tevhid70", kisi: "Tasavvuf geleneği", baslik: "Kelime-i Tevhid Hatmi", guven: "gelenek",
    kaynak: "Tasavvuf geleneğinde yaygındır. Sayı için sahih bir hadis bilinmemektedir.",
    hikaye: "Ömürde en az bir defa tamamlanması hedeflenen yetmiş bin kelime-i tevhid.",
    asama: [{ z: "tevhid", n: 70000 }] },
  { id: "tefriciye4444", kisi: "Dua geleneği", baslik: "Salât-ı Tefriciye Hatmi", guven: "gelenek",
    kaynak: "4444 sayısı İmam Kurtubî'ye nispet edilir, eseri belirtilmez. Salavatın metni hadis değildir, sonraki dönemde tertip edilmiştir.",
    hikaye: "Zor zamanlarda, tek başına veya topluca okunan 4.444 salavat.",
    asama: [{ z: "tefriciye", n: 4444 }] }
];

const SERBEST = ["subhanallah", "elhamdulillah", "allahuekber", "tevhid", "estagfirullah", "salavat"];

const ESMA = `Allah|الله
Rahmân|رحمن
Rahîm|رحيم
Melik|ملك
Kuddûs|قدوس
Selâm|سلام
Mü'min|مؤمن
Müheymin|مهيمن
Azîz|عزيز
Cebbâr|جبار
Mütekebbir|متكبر
Hâlık|خالق
Bâri|بارئ
Musavvir|مصور
Gaffâr|غفار
Kahhâr|قهار
Vehhâb|وهاب
Rezzâk|رزاق
Fettâh|فتاح
Alîm|عليم
Kâbıd|قابض
Bâsıt|باسط
Hâfıd|خافض
Râfi|رافع
Muiz|معز
Müzil|مذل
Semî|سميع
Basîr|بصير
Hakem|حكم
Adl|عدل
Latîf|لطيف
Habîr|خبير
Halîm|حليم
Azîm|عظيم
Gafûr|غفور
Şekûr|شكور
Aliyy|علي
Kebîr|كبير
Hafîz|حفيظ
Mukît|مقيت
Hasîb|حسيب
Celîl|جليل
Kerîm|كريم
Rakîb|رقيب
Mucîb|مجيب
Vâsi|واسع
Hakîm|حكيم
Vedûd|ودود
Mecîd|مجيد
Bâis|باعث
Şehîd|شهيد
Hakk|حق
Vekîl|وكيل
Kaviyy|قوي
Metîn|متين
Veliyy|ولي
Hamîd|حميد
Muhsî|محصي
Mübdî|مبدئ
Muîd|معيد
Muhyî|محيي
Mümît|مميت
Hayy|حي
Kayyûm|قيوم
Vâcid|واجد
Mâcid|ماجد
Vâhid|واحد
Samed|صمد
Kâdir|قادر
Muktedir|مقتدر
Mukaddim|مقدم
Muahhir|مؤخر
Evvel|أول
Âhir|آخر
Zâhir|ظاهر
Bâtın|باطن
Vâlî|والي
Müteâlî|متعالي
Berr|بر
Tevvâb|تواب
Müntakim|منتقم
Afüvv|عفو
Raûf|رءوف
Mâlikü'l-mülk|مالك الملك
Zü'l-celâli ve'l-ikrâm|ذو الجلال والإكرام
Muksıt|مقسط
Câmi|جامع
Ganiyy|غني
Muğnî|مغني
Mâni|مانع
Dârr|ضار
Nâfi|نافع
Nûr|نور
Hâdî|هادي
Bedî|بديع
Bâkî|باقي
Vâris|وارث
Reşîd|رشيد
Sabûr|صبور`.split("\n").map(s => { const [ad, ar] = s.split("|"); return { ad, ar }; });

const EBCED = {};
[["ا أ إ آ ء ٱ", 1], ["ب پ", 2], ["ج چ", 3], ["د", 4], ["ه ة", 5], ["و ؤ", 6], ["ز ژ", 7], ["ح", 8], ["ط", 9],
 ["ي ی ى ئ", 10], ["ك ک", 20], ["گ", 20], ["ل", 30], ["م", 40], ["ن", 50], ["س", 60], ["ع", 70], ["ف", 80], ["ص", 90],
 ["ق", 100], ["ر", 200], ["ش", 300], ["ت", 400], ["ث", 500], ["خ", 600], ["ذ", 700], ["ض", 800], ["ظ", 900], ["غ", 1000]]
  .forEach(([h, d]) => h.split(" ").forEach(k => EBCED[k] = d));

const ebcedHarfler = ar => [...ar].filter(k => EBCED[k]).map(k => ({ k, d: EBCED[k] }));
const ebcedDeger = ar => ebcedHarfler(ar).reduce((t, h) => t + h.d, 0);
ESMA.forEach(e => e.d = ebcedDeger(e.ar));

const SOZLUK = {
  ekrem: "اكرم", ahmet: "احمد", mehmet: "محمد", muhammed: "محمد", muhammet: "محمد", mustafa: "مصطفى", ali: "علي",
  hasan: "حسن", hüseyin: "حسين", ömer: "عمر", osman: "عثمان", ibrahim: "ابراهيم", yusuf: "يوسف", ismail: "اسماعيل",
  fatma: "فاطمة", ayşe: "عائشة", zeynep: "زينب", emine: "امينة", hatice: "خديجة", meryem: "مريم",
  rızık: "رزق", şifa: "شفاء", huzur: "حضور", sabır: "صبر", şükür: "شكر", bereket: "بركة", ilim: "علم", rahmet: "رحمة", tövbe: "توبة"
};
const HARF = { b: "ب", c: "ج", ç: "چ", d: "د", f: "ف", g: "ك", ğ: "غ", h: "ح", j: "ژ", k: "ك", l: "ل", m: "م", n: "ن", p: "پ",
  r: "ر", s: "س", ş: "ش", t: "ت", v: "و", y: "ي", z: "ز", a: "ا", â: "ا", e: "", ı: "ي", i: "ي", î: "ي", o: "و", ö: "و", u: "و", ü: "و", û: "و" };
function arapcayaCevir(metin) {
  return metin.toLocaleLowerCase("tr").trim().split(/\s+/).filter(Boolean).map(k => {
    if (SOZLUK[k]) return SOZLUK[k];
    if (/[\u0600-\u06FF]/.test(k)) return k;
    const ilk = "aâeıiîoöuüû".includes(k[0]) ? ("aâeıi".includes(k[0]) ? "ا" : "ا" + HARF[k[0]]) : (HARF[k[0]] || "");
    return ilk + [...k.slice(1)].map(h => HARF[h] || "").join("");
  }).join(" ");
}

// Verilen ebced değerine tam denk gelen tek isim ya da isim çiftleri; yoksa en yakın isim.
function esmaOner(deger, adet = 3) {
  const tek = ESMA.filter(e => e.d === deger).map(e => [e]);
  const cift = [];
  for (let i = 1; i < ESMA.length; i++) for (let j = i + 1; j < ESMA.length; j++)
    if (ESMA[i].d + ESMA[j].d === deger) cift.push([ESMA[i], ESMA[j]]);
  const tam = [...tek, ...cift].slice(0, adet);
  if (tam.length) return { tam: true, liste: tam };
  const yakin = [...ESMA].sort((a, b) => Math.abs(a.d - deger) - Math.abs(b.d - deger)).slice(0, adet).map(e => [e]);
  return { tam: false, liste: yakin };
}
if (typeof module !== "undefined") module.exports = { ESMA, ebcedDeger, arapcayaCevir, esmaOner, VIRDLER, HATIMLER, ZIKIR };
