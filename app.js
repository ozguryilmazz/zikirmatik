"use strict";
const ISIM = "Ekrem";
const SURUM_NO = 6; // sw.js içindeki SURUM ile birlikte artır
const ANAHTAR = "zikirmatik-veri";
const $ = s => document.querySelector(s);
const fmt = n => Number(n).toLocaleString("tr-TR");
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const gunAnahtari = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const gunOnce = n => { const d = new Date(); d.setDate(d.getDate() - n); return gunAnahtari(d); };

/* ---------- Kayıt ---------- */
const BOS = () => ({ v: 1, toplam: 0, gunler: {}, ilerleme: {}, ozel: [], aktif: "istigfar", ayar: { ses: true, tema: "oto" } });
function gecerliMi(d) {
  const sayi = n => Number.isFinite(n) && n >= 0;
  return !!d && d.v === 1 && sayi(d.toplam) && d.gunler && typeof d.gunler === "object" && d.ilerleme && typeof d.ilerleme === "object" &&
    Object.values(d.gunler).every(g => g && sayi(g.t) && g.z && Object.values(g.z).every(sayi)) &&
    Object.values(d.ilerleme).every(p => p && sayi(p.sayi)) &&
    Array.isArray(d.ozel) && d.ozel.every(o => o && typeof o.id === "string" && /^o\d+$/.test(o.id) && typeof o.ad === "string" && Number.isInteger(o.n) && o.n > 0) &&
    d.ayar && typeof d.ayar === "object";
}
let veri = BOS();
try { const d = JSON.parse(localStorage.getItem(ANAHTAR)); if (gecerliMi(d)) veri = d; } catch {}
let kayitUyarisi = false;
function kaydet() {
  try { localStorage.setItem(ANAHTAR, JSON.stringify(veri)); }
  catch { if (!kayitUyarisi) { kayitUyarisi = true; bildir("Sayılar kaydedilemiyor. Gizli sekmede olabilirsin."); } }
}

/* ---------- Öğeler ---------- */
function ogeBul(id) {
  const v = VIRDLER.find(x => x.id === id); if (v) return { ...v, tur: "vird" };
  const h = HATIMLER.find(x => x.id === id); if (h) return { ...h, tur: "hatim" };
  if (SERBEST.includes(id)) return { id, tur: "serbest", kisi: "Serbest zikir", baslik: ZIKIR[id].ad, asama: [{ z: id, n: 33 }] };
  const o = veri.ozel.find(x => x.id === id);
  if (o) return { id, tur: "ozel", kisi: o.ebced ? "Ebced virdi" : "Kendi zikrin", baslik: o.ad, asama: [{ zikir: { ad: o.ad, ar: o.ar || "", anlam: o.not || "" }, n: o.n }] };
  return null;
}
const aktifOge = () => ogeBul(veri.aktif) || ogeBul("istigfar");
const zikirOf = a => a.zikir || ZIKIR[a.z];
const hedefOf = o => o.asama.reduce((t, a) => t + a.n, 0);
function ilerleme(o) {
  let p = veri.ilerleme[o.id];
  // Hatimler dışındaki her şey yeni günde sıfırdan başlar.
  if (!p || (o.tur !== "hatim" && p.gun !== gunAnahtari())) p = { sayi: 0, gun: gunAnahtari() };
  return p;
}
function durum(o) {
  const sayi = ilerleme(o).sayi, hedef = hedefOf(o);
  if (o.tur === "serbest") { // tur tur döner
    const n = o.asama[0].n;
    return { sayi, hedef, i: 0, a: o.asama[0], ic: sayi === 0 ? 0 : (sayi - 1) % n + 1, tur: Math.floor(sayi / n), bitti: false };
  }
  let kalan = sayi, i = 0;
  while (i < o.asama.length - 1 && kalan >= o.asama[i].n) kalan -= o.asama[i++].n;
  return { sayi, hedef, i, a: o.asama[i], ic: kalan, bitti: sayi >= hedef };
}

/* ---------- Ses ve titreşim ---------- */
let ses = null;
function sesHazirla() {
  if (!veri.ayar.ses) return;
  try {
    // iPhone sessizdeyken de duyulsun
    if (navigator.audioSession) navigator.audioSession.type = "playback";
    ses ||= new (window.AudioContext || window.webkitAudioContext)();
    if (ses.state !== "running") ses.resume();
  } catch {}
}
["touchend", "click", "keydown"].forEach(o => document.addEventListener(o, sesHazirla, { passive: true }));
function nota(f, sure, sonra = 0, guc = .25) {
  if (!veri.ayar.ses || !ses || ses.state !== "running") return;
  const t = ses.currentTime + sonra, o = ses.createOscillator(), g = ses.createGain();
  o.type = "sine"; o.frequency.value = f;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(guc, t + .005); g.gain.exponentialRampToValueAtTime(.0001, t + sure);
  o.connect(g).connect(ses.destination); o.start(t); o.stop(t + sure + .02);
}
// Tok, kalın vuruş: titreşimin ayarlanamadığı iPhone'da hoparlörden elde hissedilsin diye.
function vurus(sonra = 0, guc = .9) {
  if (!veri.ayar.ses || !ses || ses.state !== "running") return;
  const t = ses.currentTime + sonra, o = ses.createOscillator(), g = ses.createGain();
  o.type = "triangle"; o.frequency.setValueAtTime(210, t); o.frequency.exponentialRampToValueAtTime(75, t + .16);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(guc, t + .006); g.gain.exponentialRampToValueAtTime(.0001, t + .24);
  o.connect(g).connect(ses.destination); o.start(t); o.stop(t + .26);
}
// iPhone'da navigator.vibrate yok. Orada sayma alanının üstüne görünmez bir sistem anahtarı konur;
// parmak ona gerçekten değdiğinde iOS hafif bir titreşim verir (gücü ayarlanamaz).
// Ek vuruşlar kodla tetiklenir; iOS 26.5 ve sonrası bunları engeller, orada tek vuruş kalır.
let iosTitresim = !navigator.vibrate && "switch" in HTMLInputElement.prototype;
let ekVurus = 0;
const titresimAcik = () => veri.ayar.titresim !== false; // eski kayıtlarda bu ayar yok, açık sayılır
function titretEkle(kap) {
  if (!kap) return;
  if (!titresimAcik()) { kap.querySelector(".titret")?.remove(); return; }
  if (!iosTitresim || kap.querySelector(".titret")) return;
  kap.insertAdjacentHTML("beforeend", `<label class="titret" aria-hidden="true"><input type="checkbox" switch tabindex="-1"></label>`);
  kap.querySelector(".titret input").addEventListener("click", e => {
    if (!e.isTrusted) return;
    for (let i = 1; i <= ekVurus; i++) setTimeout(() => $("#gizliAnahtar").click(), i * 80);
    ekVurus = 0;
  });
}
const titre = p => {
  if (!titresimAcik()) { ekVurus = 0; return; }
  if (iosTitresim) ekVurus = Array.isArray(p) ? 3 : p >= 60 ? 2 : 0;
  else try { navigator.vibrate?.(p); } catch {}
};
const TEPKI = {
  tik: () => { nota(1100, .04, 0, .1); titre(10); },
  33: () => { vurus(); vurus(.17); nota(660, .45, .17, .1); titre(70); },
  100: () => { vurus(); vurus(.17); vurus(.34); nota(660, .3, .17, .1); nota(880, .5, .34, .1); titre([70, 60, 70]); },
  1000: () => { nota(660, .25); nota(880, .25, .16); nota(1100, .5, .32); titre([90, 60, 90, 60, 90]); },
  asama: () => { vurus(); vurus(.2); nota(523, .3); nota(784, .6, .2); titre([200, 80, 200]); },
  bitti: () => { vurus(); vurus(.2); vurus(.4); nota(523, .4); nota(659, .4, .2); nota(784, .4, .4); nota(1047, 1, .6); titre([300, 100, 300, 100, 500]); }
};

/* ---------- Sayma ---------- */
function ekle(adet, sessiz) {
  const o = aktifOge(), once = durum(o);
  if (once.bitti) return 0;
  if (o.tur !== "serbest") adet = Math.min(adet, once.hedef - once.sayi);
  const g = gunAnahtari(), p = { ...ilerleme(o) };
  p.sayi += adet; p.basla ||= g;
  veri.ilerleme[o.id] = p;
  const gun = veri.gunler[g] ||= { t: 0, z: {} };
  gun.t += adet; gun.z[o.id] = (gun.z[o.id] || 0) + adet;
  veri.toplam += adet;
  kaydet();
  const s = durum(o);
  if (s.bitti) { TEPKI.bitti(); bildir(`Allah kabul etsin, ${ISIM}.`); }
  else if (s.i !== once.i) { TEPKI.asama(); bildir(`Şimdi: ${zikirOf(s.a).ad}. ${s.a.not || ""}`, 6000); }
  else if (!sessiz) {
    const n = o.tur === "serbest" ? s.sayi : s.ic;
    (n % 1000 === 0 ? TEPKI[1000] : n % 100 === 0 ? TEPKI[100] : n % 33 === 0 ? TEPKI[33] : TEPKI.tik)();
  }
  sayacGuncelle(); solma(s.bitti || s.i !== once.i || (!sessiz && (o.tur === "serbest" ? s.sayi : s.ic) % 33 === 0));
  return adet;
}
// Her sayımda düğme basılır, sayı belirir, içi parlayıp söner. Tur bitince halka dalgalanır.
const azHareket = matchMedia("(prefers-reduced-motion: reduce)");
let solmalar = [];
function solma(turBitti) {
  if (azHareket.matches) return;
  solmalar.forEach(a => a.cancel()); solmalar = [];
  const oynat = (el, kare, ayar) => { if (el) solmalar.push(el.animate(kare, { easing: "ease-out", ...ayar })); };
  oynat($("#disk"), [{ transform: "scale(1)" }, { transform: "scale(.95)", offset: .3 }, { transform: "scale(1)" }], { duration: 230 });
  oynat($("#sayi"), [{ opacity: .25, transform: "translateY(7px)" }, { opacity: 1, transform: "none" }], { duration: 240 });
  oynat($("#parilti"), [{ opacity: turBitti ? 1 : .6 }, { opacity: 0 }], { duration: turBitti ? 1100 : 450 });
  oynat($("#kapaliSayi"), [{ opacity: .4 }, { opacity: 1 }], { duration: 260 });
  if (!turBitti) return;
  document.querySelectorAll(".dalga").forEach((d, i) => oynat(d, [{ opacity: .9, transform: "scale(1)" }, { opacity: 0, transform: "scale(1.75)" }], { duration: 900, delay: i * 170 }));
  document.querySelectorAll(".boncuk").forEach((b, i) => oynat(b, [{ transform: "scale(1)" }, { transform: "scale(1.45)" }, { transform: "scale(1)" }], { duration: 320, delay: i * 14 }));
}
function geriAl() {
  const o = aktifOge(), p = { ...ilerleme(o) };
  if (!p.sayi) return;
  p.sayi--; veri.ilerleme[o.id] = p;
  const gun = veri.gunler[gunAnahtari()];
  if (gun?.z[o.id] > 0) { gun.z[o.id]--; gun.t--; veri.toplam--; }
  kaydet(); titre(30); sayacGuncelle(true);
}

/* ---------- Ekranlar ---------- */
let sekme = "virdler";
const GUVEN = { sahih: "Sahih hadis", rivayet: "Rivayet", gelenek: "Gelenek" };
const rozet = o => o.guven ? `<span class="rozet ${o.guven}">${GUVEN[o.guven]}</span>` : "";

function kart(o) {
  const s = durum(o), y = Math.min(100, s.sayi / s.hedef * 100);
  const alt = s.bitti ? "Bugün tamamlandı" : s.sayi ? `${fmt(s.sayi)} / ${fmt(s.hedef)}` : o.asama.map(a => `${fmt(a.n)} ${zikirOf(a).ad}`).join(", ");
  return `<article class="kart">
    <button class="kartAna" data-sec="${o.id}">
      <span class="kisi">${esc(o.kisi)}</span><strong>${esc(o.baslik)}</strong><span class="alt">${esc(alt)}</span>
      ${s.sayi ? `<span class="cubuk"><i style="width:${y}%"></i></span>` : ""}
    </button>
    <button class="kaynak" data-bilgi="${o.id}">${rozet(o)}<span>Kaynağı gör</span></button></article>`;
}
function virdlerHTML() {
  const o = aktifOge(), s = durum(o);
  return `<header><p class="selam">Selâmün aleyküm ${ISIM}</p><h1>Bugün kimin virdini takip etmek istersin?</h1></header>
    ${s.sayi && !s.bitti && o.tur !== "serbest" ? `<button class="devam" data-sec="${o.id}"><span>Kaldığın yer: ${esc(o.baslik)}</span><b>${fmt(s.hedef - s.sayi)} kaldı</b></button>` : ""}
    ${VIRDLER.map(v => kart(ogeBul(v.id))).join("")}
    <h2>Serbest zikir</h2>
    <div class="secenekler">${SERBEST.map(id => `<button data-sec="${id}">${ZIKIR[id].ad}</button>`).join("")}</div>
    <h2>Kendi zikirlerin</h2>
    ${veri.ozel.map(x => { const k = ogeBul(x.id), d = durum(k); return `<div class="satir"><button class="satirAna" data-sec="${x.id}"><strong>${esc(x.ad)}</strong><span>${fmt(d.sayi)} / ${fmt(x.n)}</span></button><button class="sil" data-sil="${x.id}" aria-label="${esc(x.ad)} zikrini sil">Sil</button></div>`; }).join("")}
    <button class="ikincil genis" data-is="yeni">Zikir ekle</button>`;
}

function hatimHTML() {
  return `<header><h1>Büyük hatimler</h1><p>Haftalara, aylara yayılan hedefler. Kaldığın yer her gün korunur.</p></header>` + HATIMLER.map(h => {
    const o = ogeBul(h.id), s = durum(o), y = s.sayi / s.hedef, p = ilerleme(o);
    let tahmin = "Başladığında günlük hızına göre bitiş tahmini burada görünecek.";
    if (s.bitti) tahmin = "Hatim tamamlandı. Allah kabul etsin.";
    else if (s.sayi) {
      let t = 0, gun = 0;
      for (let i = 0; i < 7; i++) { const k = gunOnce(i); if (p.basla && k < p.basla) break; gun++; t += veri.gunler[k]?.z[o.id] || 0; }
      const ort = t / Math.max(1, gun);
      if (ort > 0) {
        const kalan = Math.ceil((s.hedef - s.sayi) / ort), d = new Date(); d.setDate(d.getDate() + kalan);
        tahmin = `Günde ortalama ${fmt(Math.round(ort) || 1)}. ` + (kalan > 36500 ? "Bu hızla çok uzun sürer." : `Bu hızla ${fmt(kalan)} günde, ${d.toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" })} civarında biter.`);
      } else tahmin = "Son 7 günde ilerleme yok. Küçük bir adımla devam edebilirsin.";
    }
    return `<article class="kart hatim"><div class="hatimUst">
      <svg viewBox="0 0 100 100" class="halka" aria-hidden="true"><circle cx="50" cy="50" r="43"/><circle class="dolu" cx="50" cy="50" r="43" pathLength="100" stroke-dasharray="${y * 100} 100"/><text x="50" y="56">%${(Math.floor(y * 1000) / 10).toLocaleString("tr-TR")}</text></svg>
      <div><strong>${h.baslik}</strong><span class="alt">${fmt(s.sayi)} / ${fmt(s.hedef)}</span></div></div>
      <p>${tahmin}</p><button class="ana genis" data-sec="${h.id}">${s.bitti ? "Görüntüle" : s.sayi ? "Devam et" : "Hatme başla"}</button>
      <button class="kaynak" data-bilgi="${h.id}">${rozet(h)}<span>Kaynağı gör</span></button></article>`;
  }).join("");
}

const BONCUK = Array.from({ length: 33 }, (_, i) => {
  const a = (i + 1) / 34 * 2 * Math.PI - Math.PI / 2;
  return `<circle class="boncuk" cx="${(150 + 122 * Math.cos(a)).toFixed(1)}" cy="${(150 + 122 * Math.sin(a)).toFixed(1)}" r="9"/>`;
}).join("");
const IKON = {
  ses: `<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/>`,
  sesAcik: `<path d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a7.8 7.8 0 0 1 0 11"/>`,
  titresim: `<rect x="8" y="4.5" width="8" height="15" rx="1.8"/><path d="M11 16.8h2M5.4 7.5L3.6 9.75l1.8 2.25-1.8 2.25 1.8 2.25M18.6 7.5l1.8 2.25-1.8 2.25 1.8 2.25-1.8 2.25"/>`,
  titresimAcik: ""
};
function anahtarHTML(tur) {
  const acik = tur === "ses" ? veri.ayar.ses : titresimAcik();
  return `<button class="anahtar ${tur}" data-is="${tur}Degis" aria-pressed="${!!acik}" aria-label="${tur === "ses" ? "Ses" : "Titreşim"}"><svg viewBox="0 0 24 24" aria-hidden="true">${IKON[tur]}${acik ? IKON[tur + "Acik"] : `<path d="M4 3.5l16 17"/>`}</svg></button>`;
}
function ayarDegis(tur) {
  const acik = tur === "ses" ? !veri.ayar.ses : !titresimAcik();
  veri.ayar[tur] = acik; kaydet();
  document.querySelectorAll(".dokun").forEach(titretEkle);
  const b = $(".anahtar." + tur);
  if (b) { b.outerHTML = anahtarHTML(tur); $(".anahtar." + tur).focus({ preventScroll: true }); }
  if (acik && tur === "ses") { sesHazirla(); setTimeout(() => nota(1100, .06, 0, .15), 80); }
  if (acik && tur === "titresim") titre(30);
  bildir(`${tur === "ses" ? "Ses" : "Titreşim"} ${acik ? "açık" : "kapalı"}`, 1200);
}
function sayHTML() {
  const o = aktifOge();
  return `<div class="say"><div class="anahtarlar">${anahtarHTML("ses")}${anahtarHTML("titresim")}</div><header><p class="selam">${esc(o.kisi)}</p><h1>${esc(o.baslik)}</h1></header>
    <div class="dokun"><button id="alan" aria-label="Say">
      <span id="zAr" class="ar" lang="ar" dir="rtl"></span><span id="zAd"></span>
      <span class="tesbih"><i class="dalga"></i><i class="dalga"></i>
        <svg viewBox="0 0 300 300" aria-hidden="true"><defs>
          <radialGradient id="gYanik" cx=".36" cy=".3" r=".8"><stop class="y1" offset="0"/><stop class="y2" offset=".42"/><stop class="y3" offset="1"/></radialGradient>
          <radialGradient id="gSonuk" cx=".36" cy=".3" r=".85"><stop class="s1" offset="0"/><stop class="s2" offset="1"/></radialGradient>
          <linearGradient id="gImame" x1="0" x2="1"><stop class="m1" offset="0"/><stop class="m2" offset="1"/></linearGradient></defs>
        <circle class="ip" cx="150" cy="150" r="122"/>${BONCUK}
        <path class="imame" d="M150 4c7 9 9 17 9 25a9 9 0 0 1-18 0c0-8 2-16 9-25z"/>
        <circle class="yol" cx="150" cy="150" r="101"/><circle id="yay" cx="150" cy="150" r="101" pathLength="100"/></svg>
        <span id="disk"><span id="parilti"></span><span class="orta"><b id="sayi"></b><span id="hedef"></span></span></span></span>
      <span id="asama"></span>
    </button></div>
    <div class="araclar"><button data-is="geri">Geri al</button><button data-is="toplu">Toplu ekle</button><button data-is="sifirla">Sıfırla</button><button data-is="oku">Bilgi</button></div>
    <button class="ana genis" data-is="kapali">Ekrana bakmadan say</button></div>`;
}
function sayacGuncelle() {
  const o = aktifOge(), s = durum(o), z = zikirOf(s.a);
  $("#kapaliSayi").textContent = fmt(s.ic);
  if (sekme !== "say" || !$("#alan")) return;
  $("#zAr").textContent = z.ar; $("#zAd").textContent = z.ad;
  $("#sayi").textContent = fmt(s.ic); $("#sayi").className = s.ic > 9999 ? "uzun" : "";
  $("#hedef").textContent = `/ ${fmt(s.a.n)}`;
  $("#yay").setAttribute("stroke-dasharray", `${s.ic / s.a.n * 100} 100`);
  $("#yay").style.visibility = s.ic ? "visible" : "hidden";
  const yanan = s.ic ? (s.ic - 1) % 33 + 1 : 0;
  document.querySelectorAll(".boncuk").forEach((b, i) => { b.classList.toggle("yanik", i < yanan); b.classList.toggle("son", i === yanan - 1); });
  $("#asama").textContent = s.bitti ? `Tamamlandı. Allah kabul etsin, ${ISIM}.` : o.tur === "serbest" ? `${fmt(s.tur)} tur, bugün ${fmt(s.sayi)}` :
    o.asama.length > 1 ? `${s.i + 1}. aşama / ${o.asama.length}` + (o.asama[s.i + 1] ? `, sırada ${zikirOf(o.asama[s.i + 1]).ad}` : "") : z.anlam;
}

let ebcedGirdi = { ad: ISIM, ar: arapcayaCevir(ISIM) };
function ebcedHTML() {
  return `<header><h1>Kişisel vird</h1><p>Bir isim veya niyet yaz. Ebced değerine denk gelen Esmâ-ül Hüsnâ önerilsin.</p></header>
    <label>İsim veya niyet<input id="eAd" value="${esc(ebcedGirdi.ad)}" autocomplete="off" maxlength="40"></label>
    <label>Arapça yazılışı<input id="eAr" class="ar" lang="ar" dir="rtl" value="${esc(ebcedGirdi.ar)}" autocomplete="off" maxlength="60"></label>
    <p class="ipucu">Yaygın isimler dışında çeviri tahminidir. Yanlışsa Arapça alanı düzelt, sonuç yazılışa göre değişir.</p>
    <div id="eSonuc"></div>
    <p class="ipucu">Ebcedle vird belirlemek bir gelenektir. Bu sayıların sahih hadislerde dayanağı yoktur.</p>`;
}
let oneriler = [];
function ebcedSonuc() {
  const h = ebcedHarfler(ebcedGirdi.ar), d = h.reduce((t, x) => t + x.d, 0);
  if (!d) { $("#eSonuc").innerHTML = `<p class="bos">Hesaplamak için bir isim yaz.</p>`; return; }
  const r = esmaOner(d);
  oneriler = r.liste.map(l => ({ ad: l.map(e => e.ad === "Allah" ? "Yâ Allah" : "Yâ " + e.ad).join(", "), ar: l.map(e => "يا " + e.ar).join(" "), n: r.tam ? d : l[0].d,
    not: l.map(e => `${e.ad} ${fmt(e.d)}`).join(" + ") + (r.tam ? ` = ${fmt(d)}` : "") }));
  $("#eSonuc").innerHTML = `<div class="ebcedKutu"><div class="harfler" dir="rtl">${h.map(x => `<span><b lang="ar">${x.k}</b>${fmt(x.d)}</span>`).join("")}</div><p class="deger">${fmt(d)}</p></div>
    <h2>${r.tam ? "Bu değere denk gelen Esmâ" : "Bu değere en yakın Esmâ"}</h2>
    ${oneriler.map((x, i) => `<div class="satir"><div class="satirAna"><strong>${esc(x.ad)}</strong><span class="ar" lang="ar" dir="rtl">${x.ar}</span><span>${esc(x.not)}</span></div><button class="ikincil" data-ebced="${i}">Günde ${fmt(x.n)}<br>Ekle</button></div>`).join("")}`;
}

function kayitHTML() {
  const gunler = Array.from({ length: 7 }, (_, i) => { const k = gunOnce(6 - i); return { k, t: veri.gunler[k]?.t || 0 }; });
  const enCok = Math.max(1, ...gunler.map(g => g.t)), hafta = gunler.reduce((t, g) => t + g.t, 0);
  const tarihler = Object.keys(veri.gunler).filter(k => veri.gunler[k].t > 0).sort();
  const yas = tarihler.length ? Math.round((new Date(gunAnahtari()) - new Date(tarihler[0])) / 864e5) + 1 : 0;
  const ort = hafta / Math.min(7, Math.max(1, yas));
  let seri = 0; for (let i = veri.gunler[gunAnahtari()]?.t ? 0 : 1; veri.gunler[gunOnce(i)]?.t > 0; i++) seri++;
  const bugun = Object.entries(veri.gunler[gunAnahtari()]?.z || {}).filter(([, n]) => n > 0);
  const kiyas = ort >= 12000 ? "Günlük ortalaman, Ebû Hüreyre'nin 12.000'lik günlük tesbihine ulaşıyor." :
    ort > 0 ? `Bu hızla gidersen Ebû Hüreyre'nin 1 günlük 12.000 tesbihine ${fmt(Math.ceil(12000 / ort))} günde ulaşırsın.` : "Saymaya başladığında hızın burada görünecek.";
  return `<header><h1>Kayıtlar</h1></header>
    <dl class="ozet"><div><dt>Bugün</dt><dd>${fmt(veri.gunler[gunAnahtari()]?.t || 0)}</dd></div><div><dt>Toplam</dt><dd>${fmt(veri.toplam)}</dd></div><div><dt>Üst üste gün</dt><dd>${fmt(seri)}</dd></div></dl>
    <h2>Son 7 gün</h2><div class="grafik">${gunler.map(g => `<div><span>${g.t ? fmt(g.t) : ""}</span><i style="height:${g.t ? Math.max(3, g.t / enCok * 90) : 0}px"></i><small>${new Date(g.k + "T12:00").toLocaleDateString("tr-TR", { weekday: "short" })}</small></div>`).join("")}</div>
    <p>${kiyas}</p>
    ${bugun.length ? `<h2>Bugün çekilenler</h2><ul class="liste">${bugun.map(([id, n]) => { const o = ogeBul(id); return `<li><span>${esc(o ? o.baslik : "Silinen zikir")}</span><b>${fmt(n)}</b></li>`; }).join("")}</ul>` : ""}
    <h2>Ayarlar</h2>
    <label class="ayar">Sayma sesi<input type="checkbox" id="aSes" ${veri.ayar.ses ? "checked" : ""}></label>
    <label class="ayar">Titreşim<input type="checkbox" id="aTitresim" ${titresimAcik() ? "checked" : ""}></label>
    <label class="ayar">Görünüm<select id="aTema">${[["oto", "Telefona uy"], ["koyu", "Koyu"], ["acik", "Açık"]].map(([v, a]) => `<option value="${v}" ${veri.ayar.tema === v ? "selected" : ""}>${a}</option>`).join("")}</select></label>
    <h2>Yedek</h2><p>Sayılar yalnızca bu telefonda durur. Uygulamayı silmeden önce yedek al.</p>
    <div class="ikili"><button class="ikincil" data-is="yedekAl">Yedek al</button><button class="ikincil" data-is="yedekYukle">Yedeği yükle</button></div>
    <input type="file" id="dosya" accept=".json,application/json" hidden>
    <p class="ipucu">Sürüm ${SURUM_NO}</p>`;
}

function ciz(yeni) {
  if (yeni) { sekme = yeni; $("#bildirim").classList.remove("acik"); }
  $("#ekran").innerHTML = { virdler: virdlerHTML, hatim: hatimHTML, say: sayHTML, ebced: ebcedHTML, kayit: kayitHTML }[sekme]();
  $("#ekran").className = sekme;
  document.querySelectorAll("#sekmeler button").forEach(b => b.dataset.git === sekme ? b.setAttribute("aria-current", "page") : b.removeAttribute("aria-current"));
  if (sekme === "say") { titretEkle($("#ekran .dokun")); sayacGuncelle(); }
  if (sekme === "ebced") ebcedSonuc();
  if (yeni) window.scrollTo(0, 0);
}

/* ---------- Pencere ve bildirim ---------- */
const pencere = $("#pencere");
function pencereAc(html, onayla) {
  pencere.innerHTML = `<form method="dialog">${html}</form>`;
  pencere.returnValue = "";
  pencere.onclose = () => { if (pencere.open) return; pencere.onclose = null; if (pencere.returnValue === "tamam") onayla?.(); };
  pencere.showModal(); pencere.scrollTop = 0;
}
const dugmeler = (t, v = "Vazgeç") => `<div class="ikili"><button class="ikincil" value="" formnovalidate>${v}</button><button class="ana" value="tamam">${t}</button></div>`;
let bZaman;
function bildir(m, sure = 3500) { const b = $("#bildirim"); b.textContent = m; b.classList.add("acik"); clearTimeout(bZaman); bZaman = setTimeout(() => b.classList.remove("acik"), sure); }

function bilgiAc(o) {
  const z = [...new Set(o.asama.map(zikirOf))];
  pencereAc(`<h2>${esc(o.baslik)}</h2>${o.hikaye ? `<p>${esc(o.hikaye)}</p>` : ""}
    ${z.map(x => `<div class="metin"><p class="ar" lang="ar" dir="rtl">${esc(x.ar)}${x.metin ? " …" : ""}</p><strong>${esc(x.ad)}</strong>${x.metin ? `<p>${esc(x.metin)}</p>` : ""}<p class="alt">${esc(x.anlam)}</p></div>`).join("")}
    ${o.asama.filter(a => a.not).map(a => `<p>${esc(a.not)}</p>`).join("")}
    ${o.kaynak ? `<div class="kaynakKutu">${rozet(o)}<p>${esc(o.kaynak)}</p></div>` : ""}<button class="ana genis" value="">Kapat</button>`);
}
const sayiOku = id => { const n = parseInt($(id).value, 10); return n > 0 && n <= 100000 ? n : 0; };

/* ---------- İşler ---------- */
const ISLER = {
  sesDegis: () => ayarDegis("ses"),
  titresimDegis: () => ayarDegis("titresim"),
  geri: geriAl,
  oku: () => bilgiAc(aktifOge()),
  kapali: kapaliAc,
  toplu: () => {
    if (durum(aktifOge()).bitti) return bildir("Bu vird zaten tamamlandı.");
    pencereAc(`<h2>Toplu ekle</h2><p>Elindeki tesbihle çektiklerini buraya yaz.</p><label>Adet<input id="tAdet" type="number" inputmode="numeric" min="1" max="100000" value="33" required></label>${dugmeler("Ekle")}`,
      () => { const n = sayiOku("#tAdet"); if (n) { const e = ekle(n, true); if (!durum(aktifOge()).bitti) bildir(`${fmt(e)} eklendi.`); } });
  },
  sifirla: () => {
    const o = aktifOge(); if (!ilerleme(o).sayi) return;
    pencereAc(`<h2>Sayaç sıfırlansın mı?</h2><p>${esc(o.baslik)} için ${fmt(ilerleme(o).sayi)} sayılık ilerleme silinir. Günlük ve toplam kayıtların kalır.</p>${dugmeler("Sıfırla")}`,
      () => { delete veri.ilerleme[o.id]; kaydet(); ciz(); });
  },
  yeni: () => pencereAc(`<h2>Zikir ekle</h2><label>Zikir<input id="yAd" maxlength="80" required></label><label>Arapçası (isteğe bağlı)<input id="yAr" class="ar" dir="rtl" maxlength="200"></label><label>Günlük hedef<input id="yN" type="number" inputmode="numeric" min="1" max="100000" value="100" required></label>${dugmeler("Ekle")}`,
    () => { const ad = $("#yAd").value.trim(), n = sayiOku("#yN"); if (ad && n) ozelEkle({ ad, ar: $("#yAr").value.trim(), n }); }),
  yedekAl: async () => {
    const ad = `zikirmatik-yedek-${gunAnahtari()}.json`, dosya = new File([JSON.stringify(veri)], ad, { type: "application/json" });
    if (navigator.canShare?.({ files: [dosya] })) { try { await navigator.share({ files: [dosya] }); return; } catch (e) { if (e.name === "AbortError") return; } }
    const a = document.createElement("a"); a.href = URL.createObjectURL(dosya); a.download = ad; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  },
  yedekYukle: () => $("#dosya").click()
};
function ozelEkle(o) {
  let n = Date.now(); while (veri.ozel.some(x => x.id === "o" + n)) n++;
  o.id = "o" + n; veri.ozel.push(o); veri.aktif = o.id; kaydet(); ciz("say");
}

document.addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return;
  const d = b.dataset;
  if (d.git) ciz(d.git);
  else if (d.sec) { veri.aktif = d.sec; kaydet(); ciz("say"); }
  else if (d.bilgi) bilgiAc(ogeBul(d.bilgi));
  else if (d.is) ISLER[d.is]();
  else if (d.ebced) ozelEkle({ ...oneriler[d.ebced], ebced: true });
  else if (d.sil) { const o = ogeBul(d.sil); pencereAc(`<h2>Zikir silinsin mi?</h2><p>${esc(o.baslik)} listenden kalkar. Toplam sayın değişmez.</p>${dugmeler("Sil")}`,
    () => { veri.ozel = veri.ozel.filter(x => x.id !== d.sil); delete veri.ilerleme[d.sil]; if (veri.aktif === d.sil) veri.aktif = "istigfar"; kaydet(); ciz(); }); }
  else if ((b.id === "alan" || b.id === "kapaliAlan") && e.detail === 0) ekle(1); // klavye ve VoiceOver
});
document.addEventListener("pointerdown", e => {
  if (e.button === 0 && e.target.closest(".dokun")) ekle(1);
});
document.addEventListener("input", e => {
  if (e.target.id === "eAd") { ebcedGirdi = { ad: e.target.value, ar: arapcayaCevir(e.target.value) }; $("#eAr").value = ebcedGirdi.ar; ebcedSonuc(); }
  if (e.target.id === "eAr") { ebcedGirdi.ar = e.target.value; ebcedSonuc(); }
});
document.addEventListener("change", async e => {
  if (e.target.id === "aSes") ayarDegis("ses");
  if (e.target.id === "aTitresim") ayarDegis("titresim");
  if (e.target.id === "aTema") { veri.ayar.tema = e.target.value; kaydet(); temaUygula(); }
  if (e.target.id === "dosya" && e.target.files[0]) {
    let d = null; try { d = JSON.parse(await e.target.files[0].text()); } catch {}
    e.target.value = "";
    if (!gecerliMi(d)) return bildir("Bu dosya bir Zikirmatik yedeği değil.");
    pencereAc(`<h2>Yedek yüklensin mi?</h2><p>Yedekte toplam ${fmt(d.toplam)} zikir var. Bu telefondaki ${fmt(veri.toplam)} zikirlik kaydın yerine geçer.</p>${dugmeler("Yükle")}`,
      () => { veri = d; kaydet(); temaUygula(); ciz(); titretEkle($("#kapali .dokun")); bildir("Yedek yüklendi."); });
  }
});

/* ---------- Ekrana bakmadan sayma ---------- */
let kilit = null, cikis;
async function uyanikTut() { try { kilit = await navigator.wakeLock?.request("screen"); } catch {} }
function kapaliAc() { $("#kapali").hidden = false; document.body.classList.add("kilitli"); sayacGuncelle(); uyanikTut(); $("#kapaliAlan").focus({ preventScroll: true }); }
function kapaliKapat() { $("#kapali").hidden = true; document.body.classList.remove("kilitli"); kilit?.release?.(); kilit = null; ciz(); }
const cik = $("#kapaliCik");
cik.addEventListener("pointerdown", () => { cik.classList.add("basili"); cikis = setTimeout(kapaliKapat, 900); });
["pointerup", "pointerleave", "pointercancel"].forEach(o => cik.addEventListener(o, () => { cik.classList.remove("basili"); clearTimeout(cikis); }));
cik.addEventListener("click", e => { if (e.detail === 0) kapaliKapat(); });
document.addEventListener("contextmenu", e => { if (e.target.closest("#kapali, .dokun")) e.preventDefault(); });
document.addEventListener("keydown", e => { if (e.key === "Escape" && !$("#kapali").hidden) kapaliKapat(); });

/* ---------- Başlangıç ---------- */
const acikMi = matchMedia("(prefers-color-scheme: light)");
function temaUygula() {
  const t = veri.ayar.tema === "oto" ? (acikMi.matches ? "acik" : "koyu") : veri.ayar.tema;
  document.documentElement.dataset.tema = t;
  $("meta[name=theme-color]").content = t === "acik" ? "#e9f0f8" : "#0c1b3a";
}
acikMi.addEventListener("change", temaUygula);
let sonGun = gunAnahtari();
document.addEventListener("visibilitychange", () => {
  if (document.hidden) return;
  if (!$("#kapali").hidden) uyanikTut();
  if (sonGun !== gunAnahtari()) { sonGun = gunAnahtari(); if (!pencere.open) ciz(); }
});
temaUygula();
try { const s = sessionStorage.getItem("zikirmatik-sekme"); if (["virdler", "hatim", "say", "kayit"].includes(s)) sekme = s; sessionStorage.removeItem("zikirmatik-sekme"); } catch {}
ciz();
titretEkle($("#kapali .dokun"));
navigator.storage?.persist?.().catch(() => {});
if ("serviceWorker" in navigator) {
  // Yeni sürüm inince uygulama kendini yeniler. Sayım ya da açık pencere bölünmesin diye uygun anı bekler.
  let yenile = false, sonDokunus = 0;
  let ilkKurulum = !navigator.serviceWorker.controller;
  document.addEventListener("pointerdown", () => { sonDokunus = Date.now(); }, true);
  const dene = () => { if (yenile && !pencere.open && $("#kapali").hidden && sekme !== "ebced" && Date.now() - sonDokunus > 3000) { yenile = false; sessionStorage.setItem("zikirmatik-sekme", sekme); location.reload(); } };
  navigator.serviceWorker.addEventListener("controllerchange", () => { if (ilkKurulum) { ilkKurulum = false; return; } yenile = true; dene(); });
  setInterval(dene, 2000);
  navigator.serviceWorker.register("sw.js").then(k => {
    document.addEventListener("visibilitychange", () => { if (!document.hidden) k.update().catch(() => {}); });
  }).catch(() => {});
}
