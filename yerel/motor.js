/* Sunucu yokken uygulamanın veri katmanı: yalnız bu telefondaki gerçek kayıtlar. İçinde hiç örnek kişi, mekan ya da puan yoktur.
   iPhone web uygulaması ve Android aynı dosyayı çalıştırır (Android'de Rhino), bu yüzden yazımı bilerek eski JavaScript'tir.
   Yanıt biçimleri sunucu/api.mjs ile aynıdır; test/yerel.test.mjs ikisini karşılaştırır. */
var JJMotor = function (ortam) {
  'use strict';
  var KAT = ortam.katalog, FEST = ortam.festival, S = ortam.durum || null, simdi = ortam.simdi || function () { return Math.floor(Date.now() / 1000); };
  var ARALIK = [[1.5, 4.9], [5, 7.4], [7.5, 10]], ESIK = [1, 5, 10, 17, 26, 37, 50], R = Math.PI / 180, EN_FOTO = 5, OY_ESIGI = 10, YER_OY = 5;
  var AILE = {}, KATEGORI = {}, i0; for (i0 = 0; i0 < KAT.aileler.length; i0++) AILE[KAT.aileler[i0].id] = KAT.aileler[i0];
  function bos() { return { v: 1, no: 0, ben: null, yer: [], yemek: [], kayit: [], sirala: {}, gorev: {}, lencana: [], bildirim: [], acara: [], istek: [], xp: {}, secim: 0 }; }
  if (!S || S.v !== 1) S = bos();
  function hata(kod, durum, ek) { var e = new Error(kod); e.kod = kod; e.durum = durum || 400; e.ek = ek || {}; return e; }
  function kop(v) { return v === undefined ? {} : JSON.parse(JSON.stringify(v)); }
  function yeni() { return ++S.no; }
  function bul(l, f) { for (var i = 0; i < l.length; i++) if (f(l[i], i)) return l[i]; return null; }
  function idBul(l, id) { return bul(l, function (x) { return String(x.id) === String(id); }); }
  function say(l, f) { return l.filter(f).length; }
  function tekil(l, f) { var g = {}, n = []; l.forEach(function (x) { var a = f(x); if (!g['_' + a]) { g['_' + a] = 1; n.push(a); } }); return n; }
  function metin(v, en, kod, az) { var s = String(v === undefined || v === null ? '' : v).replace(/\s+/g, ' ').trim(); if (s.length > en || s.length < (az || 0)) throw hata(kod); return s; }
  function iki(n) { return (n < 10 ? '0' : '') + n; }
  /* günler Batı Endonezya saatiyle (WIB) değişir, sunucudaki gibi */
  function tarih(d) { return d.getUTCFullYear() + '-' + iki(d.getUTCMonth() + 1) + '-' + iki(d.getUTCDate()); }
  function gun(t) { return tarih(new Date(((t || simdi()) + 25200) * 1000)); }
  function hafta(t) { var d = new Date(((t || simdi()) + 25200) * 1000); d.setUTCDate(d.getUTCDate() - (d.getUTCDay() + 6) % 7); return tarih(d); }
  function haftaBas(t) { var p = hafta(t).split('-'); return Date.UTC(+p[0], +p[1] - 1, +p[2]) / 1000 - 25200; }
  function uzak(a, b, c, d) { var x = Math.pow(Math.sin((c - a) * R / 2), 2) + Math.cos(a * R) * Math.cos(c * R) * Math.pow(Math.sin((d - b) * R / 2), 2); return Math.round(12742e3 * Math.asin(Math.sqrt(x))); }
  function kotaBul(lat, lng) { var e = null, m = 75e3; KAT.kotalar.forEach(function (k) { var d = uzak(lat, lng, k.lat, k.lng); if (d < m) { m = d; e = k; } }); return e; }
  function kotaBic(id) { var k = idBul(KAT.kotalar, id); return { id: id, ad: k ? k.ad : '' }; }
  function yemekBul(id) { return idBul(S.yemek, id) || idBul(KAT.yemekler, id); }
  function foto(k) { return k ? 'lokal:' + k : null; }
  function kucuk(k) { return k ? 'lokal:' + k + '-k' : null; }

  /* ---- seviye, görev, rozet ---- */
  function lt(L) { return 10 * (L - 1) * (L + 4); }
  function lapisBul(xp) { return Math.max(1, Math.floor((-3 + Math.sqrt(9 + 4 * (4 + xp / 10))) / 2 + 1e-9)); }
  function rutbeBul(L) { var r = 0; ESIK.forEach(function (e, i) { if (L >= e) r = i; }); return r; }
  function seviye(xp) { var L = lapisBul(xp); return { xp: xp, lapis: L, lapis_xp: xp - lt(L), lapis_hedef: lt(L + 1) - lt(L), rutbe: rutbeBul(L) }; }
  function kisa() { var b = S.ben, L = lapisBul(b.xp); return { kadi: b.kadi, ad: b.ad, avatar: { c: b.avatar.c, r: b.avatar.r }, rutbe: rutbeBul(L), lapis: L }; }
  function xpVer(n) { var h = hafta(), a = lapisBul(S.ben.xp), b; S.ben.xp += n; S.xp[h] = (S.xp[h] || 0) + n; b = lapisBul(S.ben.xp); if (b > a) bildir('lapis', { lapis: b, rutbe: rutbeBul(b), yeni_rutbe: rutbeBul(b) > rutbeBul(a) }); return n; }
  function bildir(tur, veri, sessiz) { S.bildirim.unshift({ id: yeni(), tur: tur, veri: veri || {}, baca: false, zaman: simdi() }); S.bildirim = S.bildirim.slice(0, 60); }
  var GOREV = { jajan1: ['kayit', 1, 20], duel5: ['duel', 5, 15], istek1: ['istek', 1, 8], papan1: ['papan', 1, 6], baru1: ['stiker', 1, 30] }, HAFTALIK = { jenis5: ['stiker_hafta', 5, 80], duel25: ['duel', 25, 50] };
  /* sunucudaki başkasını gerektiren görevler (takip, imrenme, mühür) tek telefonda bitirilemeyeceği için verilmez */
  function gunluk(g) { var h = 0, i, k = ['duel5', 'istek1', 'papan1']; for (i = 0; i < g.length; i++) h = (h * 31 + g.charCodeAt(i)) % 9973; return ['jajan1', k[h % 3], 'baru1']; }
  function festAktif(t) { t = t || simdi(); return FEST.filter(function (f) { return f.bas <= t && f.bit > t; }); }
  function festGorev(f) { return f.gorevler.filter(function (q) { return q.tur !== 'ngiler'; }); }
  function gd(d, id) { return S.gorev[d + '|' + id] || { sayi: 0, alindi: 0 }; }
  function art(d, id, n, hedef) { var a = d + '|' + id, x = S.gorev[a] || (S.gorev[a] = { sayi: 0, alindi: 0 }); x.sayi = Math.min(hedef, x.sayi + n); }
  function ilerle(tur, ek) {
    var g = gun(), h = 'H' + hafta(); ek = ek || {}; gunluk(g).forEach(function (id) { if (GOREV[id][0] === tur) art(g, id, 1, GOREV[id][1]); }); Object.keys(HAFTALIK).forEach(function (id) { if (HAFTALIK[id][0] === tur) art(h, id, 1, HAFTALIK[id][1]); });
    festAktif().forEach(function (f) { festGorev(f).forEach(function (q) { if (q.tur === tur || (tur === 'kayit' && ((q.tur === 'etiket' && (ek.etiket || []).indexOf(q.deger) >= 0) || (q.tur === 'aile' && q.deger.indexOf(ek.aile) >= 0)))) art('F' + f.id, q.id, 1, q.hedef); }); });
  }
  function gb(d, id, t) { var x = gd(d, id); return { id: id, donem: d, hedef: t[1], xp: t[2], sayi: x.sayi, alindi: x.alindi }; }
  function gorevler() { var g = gun(), h = 'H' + hafta(); return { gun: gunluk(g).map(function (id) { return gb(g, id, GOREV[id]); }), hafta: Object.keys(HAFTALIK).map(function (id) { return gb(h, id, HAFTALIK[id]); }) }; }
  function festBic(f, ben) { return { id: f.id, ad: f.ad, alt: f.alt, tema: f.tema, cizim: f.cizim, bas: f.bas, bit: f.bit, acara: true, lencana: f.lencana, nota: f.nota || '', gorev: ben ? festGorev(f).map(function (q) { var x = gd('F' + f.id, q.id); return { id: q.id, donem: 'F' + f.id, ad: q.ad, tur: q.tur, hedef: q.hedef, xp: q.xp, sayi: x.sayi, alindi: x.alindi }; }) : [], tamam: !!ben && rozetVar(f.lencana) }; }
  function rozetVar(id) { return !!idBul(S.lencana, id); }
  function rozetVer(id) { if (rozetVar(id)) return false; S.lencana.unshift({ id: id, zaman: simdi() }); xpVer(25); bildir('lencana', { id: id }); return true; }
  function kat(k) { var a = AILE[k.aile]; return a ? a.kategori : ''; }
  function rozetBak() {
    var K = S.kayit, yer = function (k) { return k.yer; }, st = tekil(K, function (k) { return k.aile; }).length, YAB = ['jepang', 'korea', 'cina', 'barat', 'dunia'], yeniler = [], kosul = {
      pertama: K.length >= 1, 'raja-bakso': tekil(K.filter(function (k) { return kat(k) === 'bakso'; }), yer).length >= 10, kolektor25: st >= 25, kolektor75: st >= 75, kolektor150: st >= 150,
      penjelajah: tekil(K, function (k) { return idBul(S.yer, k.yer).kota; }).length >= 5, pembuka: S.yer.length >= 10, kakilima: tekil(K.filter(function (k) { return idBul(S.yer, k.yer).tur === 'kakilima'; }), yer).length >= 10,
      pedas: say(K, function (k) { return (yemekBul(k.yemek).etiket || []).indexOf('pedas') >= 0; }) >= 10, manis: tekil(K.filter(function (k) { return ['kue', 'dessert', 'es'].indexOf(kat(k)) >= 0; }), function (k) { return k.yemek; }).length >= 10,
      dunia: tekil(K.filter(function (k) { return YAB.indexOf(kat(k)) >= 0; }), kat).length >= 5, duelis: S.secim >= 100, setia: (S.ben.seri || 0) >= 4 };
    Object.keys(kosul).forEach(function (id) { if (kosul[id] && rozetVer(id)) yeniler.push(id); }); return yeniler;
  }
  function seriIsle() { var h = hafta(); if (S.ben.seriHafta === h) return; S.ben.seri = S.ben.seriHafta === hafta(simdi() - 7 * 86400) ? (S.ben.seri || 0) + 1 : 1; S.ben.seriHafta = h; }

  /* ---- biçimler ---- */
  function aktif() { return S.kayit.filter(function (k) { return !k.eski; }); }
  function benBic() {
    var b = S.ben, l = aktif(), t = tekil(l, function (k) { return k.yer; }).length, a = {}, v = kisa(), s = seviye(b.xp); l.forEach(function (k) { a[k.aile] = (a[k.aile] || 0) + 1; });
    return { no: 1, kadi: v.kadi, ad: v.ad, avatar: v.avatar, xp: s.xp, lapis: s.lapis, lapis_xp: s.lapis_xp, lapis_hedef: s.lapis_hedef, rutbe: s.rutbe, kota: kotaBic(b.kota), bio: b.bio || '', dil: b.dil, gizli: !!b.gizli, lig: 0, seri: b.seriHafta && b.seriHafta >= hafta(simdi() - 7 * 86400) ? b.seri : 0, jajan: l.length, tempat: t, stiker: Object.keys(a).length, raf: say(Object.keys(a), function (x) { return a[x] >= 3; }), takipci: 0, takip: 0, bildirim: say(S.bildirim, function (x) { return !x.baca; }), esik: OY_ESIGI, sayilir: t >= OY_ESIGI };
  }
  function yb(y, ek) { var v = { id: y.id, ad: y.ad, tur: y.tur, lat: y.lat, lng: y.lng, kota: kotaBic(y.kota), alamat: y.alamat || '', foto: foto(y.foto), kucuk: kucuk(y.foto), rutbe: 1, segel: false, ipucu: null, jam: '', harga: 0, resmi: false, durum: 'onayli' }; Object.keys(ek || {}).forEach(function (k) { v[k] = ek[k]; }); return v; }
  function kb(k) {
    var e = yemekBul(k.yemek), y = idBul(S.yer, k.yer), n = say(S.kayit, function (x) { return x.aile === k.aile && !x.eski; });
    return { id: k.id, kim: kisa(), benim: true, yemek: { id: e.id, ad: e.ad, etiket: e.etiket || [] }, aile: k.aile, yer: { id: y.id, ad: y.ad, kota: kotaBic(y.kota).ad, alamat: y.alamat || '', rutbe: 1 }, foto: foto(k.foto[0]), kucuk: kucuk(k.foto[0]), fotolar: k.foto.map(function (f) { return { kod: f, foto: foto(f), kucuk: kucuk(f) }; }), skor: k.skor, sira: k.sira, toplam: n, his: k.his, nota: k.nota || '', yakin: !!k.yakin, zaman: k.zaman, ngiler: k.sevdim ? 1 : 0, ngilerim: !!k.sevdim, istek: S.istek.indexOf(k.yer) >= 0 };
  }
  function kaydim(id) { var k = idBul(S.kayit, id); if (!k) throw hata('tidak_ada', 404); return k; }
  function yerim(id) { var y = idBul(S.yer, id); if (!y) throw hata('tidak_ada', 404); return y; }
  function kisiAd(ad) { if (ad !== S.ben.kadi) throw hata('butuh_server', 409); }

  /* ---- kişisel sıralama: sunucudakiyle aynı ---- */
  function sirali(aile) { return S.kayit.filter(function (k) { return k.aile === aile && !k.eski; }).sort(function (a, b) { return b.his - a.his || a.sira - b.sira || b.id - a.id; }); }
  function siraYaz(aile) { var l = sirali(aile), n = [0, 0, 0], i = [0, 0, 0]; l.forEach(function (x) { n[x.his]++; }); l.forEach(function (x, s) { var a = ARALIK[x.his]; x.sira = s + 1; x.skor = Math.round((a[1] - (a[1] - a[0]) * (++i[x.his]) / (Math.max(3, n[x.his]) + 1)) * 10) / 10; }); }
  function rakip(k) { return sirali(k.aile).filter(function (x) { return x.id !== k.id && x.his === k.his; }); }
  function yerlestir(k, i) { var l = rakip(k); k.sira = l.length ? (i < l.length ? l[i].sira - .5 : l[l.length - 1].sira + .5) : 0; siraYaz(k.aile); }
  function soru(k) { var s = S.sirala[k.id], l; if (!s) return null; l = rakip(k); if (s.alt >= s.ust || !l[s.orta]) return null; return { yeni: kb(k), eski: kb(l[s.orta]), adim: s.adim + 1, toplam: Math.max(s.toplam, s.adim + 1) }; }
  function bitir(k, i) { yerlestir(k, i); delete S.sirala[k.id]; return { soru: null, kayit: kb(k), ben: benBic() }; }
  /* Şehir panosu: yalnız bu telefondaki kayıtlar. Tek kişinin oyu sıralama kesinleştirmeye yetmez, kural sunucudakiyle aynı */
  function pano(aile, kota) {
    var m = {}, l = []; aktif().forEach(function (k) { var y = idBul(S.yer, k.yer); if (k.aile !== aile || (kota && y.kota !== kota)) return; if (!m[y.id]) { m[y.id] = { yer: y, k: k }; l.push(m[y.id]); } else if (k.skor > m[y.id].k.skor) m[y.id].k = k; });
    return l.sort(function (a, b) { return b.k.skor - a.k.skor; }).map(function (x, i) { return { sira: i + 1, yer: yb(x.yer), yemek: yemekBul(x.k.yemek).ad, foto: foto(x.k.foto[0]), kucuk: kucuk(x.k.foto[0]), skor: x.k.skor, oy: 0, suara: 1, kesin: false, kurang: YER_OY, sudah: true }; });
  }
  function yerOzet(y, aile) { var l = aktif().filter(function (k) { return k.yer === y.id && (!aile || k.aile === aile); }).sort(function (a, b) { return b.skor - a.skor; }); return { aile: l[0] ? l[0].aile : null, skor: l[0] ? l[0].skor : null }; }
  function lig() { var x = S.xp[hafta()] || 0, v = kisa(); v.xp = x; v.ben = true; return { lig: 0, bitis: haftaBas() + 7 * 86400, naik: x ? 1 : 0, turun: 0, sira: x ? 1 : 0, uye: x ? [v] : [] }; }

  /* ---- buluşma ---- */
  function acaraAl(kod) { var a = bul(S.acara, function (x) { return x.kod === kod; }); if (!a) throw hata('tidak_ada', 404); return a; }
  function acaraBic(a) {
    var f = idBul(FEST, a.festival), v = kisa(), var_ = function (l, id) { return l.indexOf(id) >= 0; };
    return { kod: a.kod, ad: a.ad, catatan: a.nota, iuran: a.iuran, bayar: '', durum: a.durum, festival: f ? { id: f.id, ad: f.ad, tema: f.tema, cizim: f.cizim } : null, tuan: v, tuanku: true, kunci: { tarih: a.kTarih, tempat: a.kYer }, tarih: a.tarih.map(function (t) { return { id: t.id, zaman: t.zaman, oy: t.oy, ben: var_(t.oy, 1) }; }), tempat: a.tempat.map(function (t) { var y = t.yer ? idBul(S.yer, t.yer) : null; return { id: t.id, ad: t.ad, yer: y ? yb(y) : null, oy: t.oy, ben: var_(t.oy, 1) }; }), orang: [{ id: 1, ad: v.ad, kadi: v.kadi, avatar: v.avatar, rutbe: v.rutbe, jawab: a.jawab, lunas: a.lunas, ben: true }], bawa: a.bawa.map(function (m) { return { id: m.id, ad: m.ad, aile: null, kisi: m.kisi }; }), ben: { id: 1, jawab: a.jawab, lunas: a.lunas } };
  }
  function acaraOz(a) { return { kod: a.kod, ad: a.ad, festival: a.festival, durum: a.durum, tarih: a.kTarih, ikut: a.jawab === 'ikut' ? 1 : 0 }; }

  /* ---- okuma ---- */
  var OKU = {
    '/durum': function () { return { ok: true, bakim: false, asgari_surum: 0, sms: false }; }, '/ben': benBic,
    '/ben/data': function () { return { profil: benBic(), jajan: aktif().map(kb), tempat: S.yer.map(function (y) { return yb(y); }) }; },
    '/beranda': function () { var l = lig(), b = Object.keys(S.sirala).map(Number).sort(function (a, c) { return c - a; })[0]; return { ben: benBic(), festival: festAktif().map(function (f) { return festBic(f, 1); }), gorev: gorevler(), lig: { lig: 0, sira: 0, bitis: l.bitis }, bekleyen: b || null, liste: akis(9e15), kesfet: [] }; },
    '/akis': function (q) { return { liste: akis(+q.once || 9e15), kesfet: [] }; }, '/foto-sumber': function () { return { liste: ortam.sumber || [] }; },
    '/jelajah': function (q) { var kota = q.kota === '*' ? null : q.kota || S.ben.kota, m = {}; aktif().forEach(function (k) { if (!kota || idBul(S.yer, k.yer).kota === kota) m[k.aile] = (m[k.aile] || 0) + 1; }); return { kota: kota ? kotaBic(kota) : { id: '*', ad: '' }, pano: Object.keys(m).sort(function (a, b) { return m[b] - m[a]; }).slice(0, 8).map(function (a) { return { aile: a, say: m[a], ilk: pano(a, kota).slice(0, 3).map(function (p) { return { id: p.yer.id, ad: p.yer.ad, skor: p.skor, kesin: false }; }) }; }), segel: [], sponsor: null, istek: S.istek.map(function (id) { return yb(yerim(id)); }) }; },
    '/dekat': function (q) { var lat = +q.lat, lng = +q.lng, r = Math.min(20000, +q.r || 3000), k; if (isNaN(lat) || isNaN(lng)) throw hata('lokasi_salah'); k = kotaBul(lat, lng); return { kota: k ? { id: k.id, ad: k.ad } : null, liste: S.yer.map(function (y) { var o = yerOzet(y); return yb(y, { jarak: uzak(lat, lng, y.lat, y.lng), aile: o.aile, skor: o.skor }); }).filter(function (y) { return y.jarak <= r; }).sort(function (a, b) { return a.jarak - b.jarak; }).slice(0, 40) }; },
    '/cari': function (q) { var x = String(q.q || '').trim().toLowerCase(), t = q.tur || '', v = function (s) { return s.toLowerCase().indexOf(x) >= 0; }; if (x.length < 2) return { yemek: [], yer: [], orang: [] }; return { yemek: !t || t === 'yemek' ? S.yemek.concat(KAT.yemekler).filter(function (y) { return v(y.ad); }).sort(function (a, b) { return (b.ad.toLowerCase().indexOf(x) === 0) - (a.ad.toLowerCase().indexOf(x) === 0) || a.ad.length - b.ad.length; }).slice(0, 12).map(function (y) { return { id: y.id, ad: y.ad, aile: y.aile }; }) : [], yer: !t || t === 'yer' ? S.yer.filter(function (y) { return v(y.ad); }).slice(0, 12).map(function (y) { return yb(y, yerOzet(y)); }) : [], orang: [] }; },
    '/daerah': function (q) { var x = String(q.q || '').trim().toLowerCase(); return { liste: x.length < 2 ? [] : KAT.kotalar.filter(function (k) { return k.ad.toLowerCase().indexOf(x) >= 0; }).slice(0, 6).map(function (k) { return { ad: k.ad, alt: k.ulke === 'TR' ? 'Türkiye' : 'Indonesia', lat: k.lat, lng: k.lng, z: 12 }; }) }; },
    '/peta': function (q) {
      var b = String(q.b || '').split(',').map(Number), z = +q.z, dg = 360 * 58 / (512 * Math.pow(2, z)), dl = dg * Math.cos((b[1] + b[3]) / 2 * R), h = {}, l; if (b.length !== 4 || b.some(isNaN) || isNaN(z)) throw hata('lokasi_salah');
      l = S.yer.filter(function (y) { var o = yerOzet(y, q.aile); return y.lng >= b[0] && y.lng <= b[2] && y.lat >= b[1] && y.lat <= b[3] && (!q.aile || o.aile) && (q.tur === 'mau' ? S.istek.indexOf(y.id) >= 0 : ['juara', 'segel', 'teman'].indexOf(q.tur) < 0); });
      l.forEach(function (y) { var c = Math.floor((y.lat + 90) / dl) + ':' + Math.floor((y.lng + 180) / dg), o = yerOzet(y, q.aile); if (h[c]) h[c].n++; else h[c] = { id: y.id, ad: y.ad, tur: y.tur, lat: y.lat, lng: y.lng, rutbe: 1, segel: false, alamat: y.alamat || '', kucuk: kucuk(y.foto), aile: o.aile, skor: o.skor, n: 1 }; }); return { liste: Object.keys(h).map(function (k) { return h[k]; }), toplam: l.length, tarama: 0 };
    },
    '/duel': function () { var l = []; tekil(aktif(), function (k) { return k.aile; }).forEach(function (a) { var s = sirali(a), i; for (i = 0; i + 1 < s.length; i++) if (s[i].his === s[i + 1].his && !S.sirala[s[i].id] && !S.sirala[s[i + 1].id]) l.push([s[i], s[i + 1]]); }); if (!l.length) return { pasang: null }; l = l[Math.floor(Math.random() * l.length)].map(kb); return { pasang: Math.random() < .5 ? l : [l[1], l[0]] }; },
    '/orang': function (q) { return String(q.q || '').trim().length < 2 ? { liste: [], minta: [], saran: [] } : { liste: [] }; }, '/teman': function () { return { ikut: [], pengikut: [], minta: [], saran: [] }; }, '/blokir': function () { return { liste: [] }; },
    '/qr': function () { if (!S.ben.qr) S.ben.qr = kodYap(10); return { kod: S.ben.qr, tautan: '/u/' + S.ben.kadi + '?k=' + S.ben.qr }; },
    '/liga': lig, '/liga/teman': function () { var v = kisa(); v.xp = S.xp[hafta()] || 0; v.ben = true; return { uye: [v] }; }, '/liga/kota': function () { var v = OKU['/liga/teman'](); return { kota: kotaBic(S.ben.kota).ad, uye: v.uye }; },
    '/festival': function () { var t = simdi(); return { aktif: festAktif().map(function (f) { return festBic(f, 1); }), nanti: FEST.filter(function (f) { return f.bas > t; }).sort(function (a, b) { return a.bas - b.bas; }).slice(0, 3).map(function (f) { return festBic(f, 0); }), acara: S.acara.filter(function (a) { return a.durum !== 'batal'; }).map(acaraOz) }; },
    '/bildirim': function () { return { liste: S.bildirim }; }, '/bildirim/baru': function (q) { return { liste: S.bildirim.filter(function (b) { return !b.baca && b.id > (+q.sejak || 0); }).reverse().slice(0, 10) }; }, '/push': function () { return { kunci: '' }; }
  };
  function akis(once) { return aktif().filter(function (k) { return k.id < once; }).sort(function (a, b) { return b.id - a.id; }).slice(0, 12).map(kb); }
  function kodYap(n) { var H = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', s = ''; while (s.length < n) s += H.charAt(Math.floor(Math.random() * H.length)); return s; }
  function oku(p, q) {
    var m, y, a; if (m = p.match(/^\/kadi\/(.+)$/)) return { bisa: /^[a-z0-9._]{3,20}$/.test(m[1]) }; if (p === '/durum' || p === '/foto-sumber' || p === '/push') return OKU[p](q);
    if (!S.ben) throw hata('masuk_dulu', 401); if (OKU[p]) return OKU[p](q);
    if (m = p.match(/^\/papan\/(.+)$/)) { if (!AILE[m[1]]) throw hata('tidak_ada', 404); a = q.kota === '*' ? null : q.kota || S.ben.kota; y = pano(m[1], a); ilerle('papan'); return { aile: m[1], kota: a ? kotaBic(a) : { id: '*', ad: '' }, oy: 0, suara: y.length, liste: y }; }
    if (m = p.match(/^\/yer\/(\d+)$/)) { y = yerim(m[1]); a = aktif().filter(function (k) { return k.yer === y.id; }); return { yer: yb(y, { istek: S.istek.indexOf(y.id) >= 0, milikku: false, klaim: false, kasif: kisa() }), papan: tekil(a, function (k) { return k.aile; }).slice(0, 6).map(function (x) { var l = pano(x, y.kota), r = bul(l, function (o) { return o.yer.id === y.id; }); return { aile: x, sira: r.sira, oy: 0, suara: 1, skor: r.skor, kesin: false, on: r.skor, kurang: YER_OY }; }), menu: tekil(a, function (k) { return k.yemek; }).slice(0, 8).map(function (x) { var l = a.filter(function (k) { return k.yemek === x; }), e = yemekBul(x); return { id: x, ad: e.ad, aile: e.aile, n: l.length, skor: l[0].skor }; }), kayitlar: a.sort(function (b, c) { return c.id - b.id; }).slice(0, 24).map(kb) }; }
    if (m = p.match(/^\/jajan\/(\d+)$/)) return { kayit: kb(kaydim(m[1])) }; if (m = p.match(/^\/jajan\/(\d+)\/soal$/)) return { kayit: kb(kaydim(m[1])), soru: soru(kaydim(m[1])) }; if (m = p.match(/^\/acara\/(\w+)$/)) return acaraBic(acaraAl(m[1]));
    if (m = p.match(/^\/u\/([^\/]+)$/)) { kisiAd(m[1]); a = benBic(); delete a.bildirim; delete a.esik; delete a.sayilir; a.ben = true; a.ikut = 'tidak'; a.diikuti = false; a.terbuka = true; a.cocok = null; return a; }
    if (m = p.match(/^\/u\/([^\/]+)\/rak$/)) { kisiAd(m[1]); return { liste: tekil(aktif().sort(function (b, c) { return c.id - b.id; }), function (k) { return k.aile; }).map(function (x) { var l = sirali(x); return { aile: x, say: l.length, ilk: l.slice(0, 3).map(function (k) { return { kucuk: kucuk(k.foto[0]), ad: idBul(S.yer, k.yer).ad, skor: k.skor }; }) }; }).sort(function (b, c) { return c.say - b.say; }) }; }
    if (m = p.match(/^\/u\/([^\/]+)\/rak\/(.+)$/)) { kisiAd(m[1]); return { kim: kisa(), liste: sirali(m[2]).map(kb) }; }
    if (m = p.match(/^\/u\/([^\/]+)\/album$/)) { kisiAd(m[1]); return { aile: tekil(S.kayit, function (k) { return k.aile; }).map(function (x) { var l = S.kayit.filter(function (k) { return k.aile === x; }); return { aile: x, n: l.length, t: l[0].zaman }; }), yemek: tekil(S.kayit, function (k) { return k.yemek; }) }; }
    if (m = p.match(/^\/u\/([^\/]+)\/lencana$/)) { kisiAd(m[1]); return { liste: S.lencana }; } throw hata('tidak_ada', 404);
  }

  /* ---- yazma ---- */
  function fotoAl(kod) { kod = String(kod || ''); if (!/^[\w-]{4,60}$/.test(kod)) throw hata('foto_wajib'); if (bul(S.kayit, function (k) { return k.foto.indexOf(kod) >= 0; })) throw hata('foto_dipakai', 409); return kod; }
  function fotoBirak(l) { l.forEach(function (f) { if (!bul(S.yer, function (y) { return y.foto === f; }) && !bul(S.yemek, function (y) { return y.foto === f; }) && !bul(S.kayit, function (k) { return k.foto.indexOf(f) >= 0; }) && ortam.fotoSil) ortam.fotoSil(f); }); }
  function profilYaz(b) {
    var u = S.ben; if ('ad' in b) u.ad = metin(b.ad, 30, 'nama_salah', 2); if ('bio' in b) u.bio = metin(b.bio, 120, 'salah'); if ('gizli' in b) u.gizli = !!b.gizli; if ('dil' in b && ['id', 'tr', 'en'].indexOf(b.dil) >= 0) u.dil = b.dil; if ('kota' in b) { if (!idBul(KAT.kotalar, b.kota)) throw hata('kota_salah'); u.kota = b.kota; }
    if ('kadi' in b) { var k = metin(b.kadi, 20, 'kadi_salah', 3).toLowerCase(); if (!/^[a-z0-9._]{3,20}$/.test(k)) throw hata('kadi_salah'); u.kadi = k; } if (b.avatar) { if (!AILE[b.avatar.c]) throw hata('salah'); u.avatar = { c: b.avatar.c, r: Math.abs(b.avatar.r | 0) % 8 }; }
  }
  function yaz(metot, p, b) {
    var m, k, y, e, a, l, s, id, n, t, f, once;
    if (p === '/tel') return { terdaftar: false }; if (p === '/keluar') return {};
    if (p === '/daftar') { if (S.ben) return { token: 'lokal', ben: benBic() }; if (!b.setuju) throw hata('setuju_wajib'); S = bos(); S.ben = { xp: 0, seri: 0, seriHafta: '', dil: 'id', kota: 'jakarta', avatar: { c: 'klepon', r: 0 }, zaman: simdi() }; try { profilYaz({ ad: b.ad, kadi: b.kadi, dil: b.dil, kota: b.kota || 'jakarta', avatar: b.avatar }); } catch (x) { S.ben = null; throw x; } bildir('selamat', {}); return { token: 'lokal', ben: benBic() }; }
    if (!S.ben) throw hata('masuk_dulu', 401);
    if (p === '/ben') { if (metot === 'DELETE') { if (ortam.hepsiniSil) ortam.hepsiniSil(); S = bos(); return {}; } profilYaz(b); return benBic(); }
    if (p === '/bildirim/baca') { S.bildirim.forEach(function (x) { x.baca = true; }); return {}; }
    if (p === '/gorev/ambil') {
      id = String(b.id); t = String(b.donem); f = t.charAt(0) === 'F' ? bul(festAktif(), function (x) { return 'F' + x.id === t; }) : null; e = f ? idBul(festGorev(f), id) : null; n = e ? [e.tur, e.hedef, e.xp] : t === gun() && gunluk(t).indexOf(id) >= 0 ? GOREV[id] : t === 'H' + hafta() ? HAFTALIK[id] : null; s = gd(t, id); if (!n || s.alindi || s.sayi < n[1]) throw hata('belum_selesai', 409);
      s.alindi = 1; n = xpVer(n[2]); l = []; if (f && festGorev(f).every(function (x) { return gd(t, x.id).alindi; }) && rozetVer(f.lencana)) l.push(f.lencana); return { xp: n, lencana: l, ben: benBic() };
    }
    if (p === '/yer') {
      n = metin(b.ad, 60, 'yer_nama', 3); if (typeof b.lat !== 'number' || typeof b.lng !== 'number') throw hata('lokasi_wajib'); f = String(b.foto || ''); if (!f) throw hata('foto_wajib'); s = function (x) { return x.toLowerCase().replace(/[^a-z0-9]/g, ''); };
      if (!b.paksa) { l = S.yer.filter(function (x) { var d = uzak(b.lat, b.lng, x.lat, x.lng), p1 = s(x.ad), p2 = s(n); return d < 12 || (d < 100 && (p1.indexOf(p2) >= 0 || p2.indexOf(p1) >= 0)); }); if (l.length) throw hata('yer_mirip', 409, { mirip: l.slice(0, 3).map(function (x) { return yb(x); }) }); }
      k = kotaBul(b.lat, b.lng); y = { id: yeni(), ad: n, tur: ['kakilima', 'warung', 'resto', 'kafe', 'rumahan', 'toko'].indexOf(b.tur) >= 0 ? b.tur : 'warung', lat: b.lat, lng: b.lng, kota: k ? k.id : S.ben.kota, alamat: metin(b.alamat, 120, 'salah'), foto: f, zaman: simdi() }; S.yer.push(y); return { yer: yb(y), xp: xpVer(30) };
    }
    if (m = p.match(/^\/yer\/(\d+)\/istek$/)) { y = yerim(m[1]); n = S.istek.indexOf(y.id); if (n >= 0) S.istek.splice(n, 1); else { S.istek.unshift(y.id); ilerle('istek'); } return { istek: n < 0 }; }
    if (p === '/makanan') {
      n = metin(b.ad, 50, 'makanan_nama', 3); if (!AILE[b.aile]) throw hata('kategori_wajib'); id = n.toLowerCase().replace(/ı/g, 'i').replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); if (!id) throw hata('makanan_nama'); e = yemekBul(id); if (e) return { yemek: { id: e.id, ad: e.ad, aile: e.aile, etiket: e.etiket || [] }, ada: true };
      if (!b.foto) throw hata('foto_wajib'); e = { id: id, ad: n, aile: b.aile, bolge: '', etiket: (b.etiket || []).filter(function (x) { return ['pedas', 'vegetarian', 'nonhalal'].indexOf(x) >= 0; }), foto: String(b.foto) }; S.yemek.push(e); return { yemek: { id: e.id, ad: e.ad, aile: e.aile, etiket: e.etiket }, ada: false };
    }
    if (p === '/jajan') {
      y = idBul(S.yer, b.yer); if (!y) throw hata('yer_wajib'); e = yemekBul(b.makanan); if (!e) throw hata('makanan_wajib'); if ([0, 1, 2].indexOf(b.rasa) < 0) throw hata('rasa_wajib'); f = [fotoAl(b.foto)]; (b.fotolar || []).forEach(function (x) { x = String(x); if (f.indexOf(x) < 0 && f.length < EN_FOTO) f.push(fotoAl(x)); }); n = metin(b.catatan, 140, 'catatan_panjang');
      once = S.ben.xp; var ilkA = !bul(S.kayit, function (x) { return x.aile === e.aile; }), ilkY = !bul(S.kayit, function (x) { return x.yemek === e.id; }), hb = haftaBas(), haftada = bul(S.kayit, function (x) { return x.aile === e.aile && x.zaman >= hb; }), tekrar = S.kayit.filter(function (x) { return x.yer === y.id && x.yemek === e.id && !x.eski; }), rin = {}, xp = 0, v = function (tur, q) { rin[tur] = xpVer(q); xp += q; };
      tekrar.forEach(function (x) { x.eski = 1; delete S.sirala[x.id]; }); k = { id: yeni(), yer: y.id, yemek: e.id, aile: e.aile, foto: f, his: b.rasa, sira: 1e6, skor: 0, nota: n, yakin: typeof b.lat === 'number' && typeof b.lng === 'number' && uzak(b.lat, b.lng, y.lat, y.lng) <= 250 ? 1 : 0, zaman: simdi() }; S.kayit.push(k); siraYaz(e.aile);
      v('kayit', tekrar.length ? 5 : 20); if (ilkA) v('stiker', 15); else if (ilkY) v('rasa', 5); seriIsle(); ilerle('kayit', { etiket: e.etiket, aile: e.aile }); if (ilkA) ilerle('stiker'); if (!haftada) ilerle('stiker_hafta'); t = rozetBak(); s = S.istek.indexOf(y.id); if (s >= 0) S.istek.splice(s, 1);
      a = { xp: xp, rincian: rin, stiker: ilkA, segel: false, lencana: t, lapis_awal: seviye(once), kopya: false }; n = rakip(k).length; if (!n) { l = bitir(k, 0); l.hasil = a; return l; }
      yerlestir(k, n >> 1); S.sirala[k.id] = { alt: 0, ust: n, orta: n >> 1, adim: 0, toplam: Math.ceil(Math.log(n + 1) / Math.LN2) }; return { kayit: kb(k), ben: benBic(), soru: soru(k), hasil: a };
    }
    if (m = p.match(/^\/jajan\/(\d+)\/pilih$/)) {
      k = kaydim(m[1]); s = S.sirala[k.id]; if (!s) return { soru: null, kayit: kb(k), ben: benBic() }; l = rakip(k); if (['baru', 'lama', 'sama', 'lupa'].indexOf(b.pilih) < 0) throw hata('salah'); s.ust = Math.min(s.ust, l.length); if (s.orta >= s.ust) s.orta = (s.alt + s.ust) >> 1;
      if (b.pilih === 'lupa') { n = s.orta + 1 < s.ust ? s.orta + 1 : s.orta - 1 >= s.alt ? s.orta - 1 : -1; if (n >= 0 && s.adim < 12) { s.orta = n; s.adim++; s.toplam++; return { soru: soru(k) }; } s.alt = s.ust = s.orta + 1; } else if (b.pilih === 'sama') s.alt = s.ust = s.orta + 1; else { S.secim++; if (b.pilih === 'baru') s.ust = s.orta; else s.alt = s.orta + 1; }
      if (s.alt >= s.ust) return bitir(k, Math.min(s.alt, l.length)); s.orta = (s.alt + s.ust) >> 1; s.adim++; return { soru: soru(k) };
    }
    if (m = p.match(/^\/jajan\/(\d+)\/ngiler$/)) { k = kaydim(m[1]); k.sevdim = k.sevdim ? 0 : 1; return { ngilerim: !!k.sevdim, ngiler: k.sevdim }; }
    if (m = p.match(/^\/jajan\/(\d+)\/foto(?:\/(.+))?$/)) { k = kaydim(m[1]); if (metot === 'DELETE') { n = k.foto.indexOf(m[2]); if (n < 1) throw hata('tidak_ada', 404); k.foto.splice(n, 1); fotoBirak([m[2]]); } else { if (k.foto.length >= EN_FOTO) throw hata('foto_penuh', 409); k.foto.push(fotoAl(b.foto)); } return { kayit: kb(k) }; }
    if (m = p.match(/^\/jajan\/(\d+)$/)) { k = kaydim(m[1]); S.kayit.splice(S.kayit.indexOf(k), 1); delete S.sirala[k.id]; siraYaz(k.aile); fotoBirak(k.foto); return { ben: benBic() }; }
    if (p === '/duel') { k = kaydim(b.menang); a = kaydim(b.kalah); if (k.aile !== a.aile || k.id === a.id || k.his !== a.his) throw hata('salah'); s = k.sira > a.sira; if (s) { n = k.sira; k.sira = a.sira; a.sira = n; siraYaz(k.aile); } S.secim++; n = xpVer(2); ilerle('duel'); return { xp: n, tukar: s, lencana: rozetBak() }; }
    if (p === '/qr/ganti') { S.ben.qr = kodYap(10); return OKU['/qr'](); }
    if (p === '/acara') {
      f = bul(festAktif(), function (x) { return x.id === b.festival; }); if (!f) throw hata('festival_tutup', 409); n = metin(b.ad, 60, 'acara_nama', 3); t = tekil(b.tarih || [], Number).filter(function (x) { return x > simdi() - 3600 && x < simdi() + 200 * 86400; }).slice(0, 5); if (!t.length) throw hata('acara_tarih');
      a = { id: yeni(), kod: kodYap(7), festival: f.id, ad: n, nota: metin(b.catatan, 300, 'salah'), iuran: Math.max(0, Math.round(+b.iuran || 0)), durum: 'oylama', kTarih: null, kYer: null, jawab: 'ikut', lunas: false, tarih: t.map(Number).sort(function (x, z) { return x - z; }).map(function (x) { return { id: yeni(), zaman: x, oy: [] }; }), tempat: [], bawa: [] };
      (b.tempat || []).slice(0, 5).forEach(function (x) { var r = x.id ? idBul(S.yer, x.id) : null, ad = r ? r.ad : metin(x.ad, 60, 'salah'); if (ad) a.tempat.push({ id: yeni(), ad: ad, yer: r ? r.id : null, oy: [] }); }); (b.bawa || []).slice(0, 20).forEach(function (x) { var ad = metin(x.ad, 50, 'salah'); if (ad) a.bawa.push({ id: yeni(), ad: ad, kisi: null }); }); S.acara.unshift(a); xpVer(15); ilerle('acara'); return acaraBic(a);
    }
    if (m = p.match(/^\/acara\/(\w+)(?:\/(\w+))?$/)) {
      a = acaraAl(m[1]); if (metot === 'DELETE') { a.durum = 'batal'; return {}; } s = m[2];
      if (s === 'ikut') a.jawab = ['ikut', 'mungkin', 'tidak'].indexOf(b.jawab) >= 0 ? b.jawab : a.jawab; else if (s === 'oy') { l = idBul(b.tur === 'tempat' ? a.tempat : a.tarih, b.id); if (!l || (b.tur === 'tempat' ? a.kYer : a.kTarih)) throw hata('sudah_dikunci', 409); n = l.oy.indexOf(1); if (n >= 0) l.oy.splice(n, 1); else l.oy.push(1); }
      else if (s === 'bawa') { if (b.id) { l = idBul(a.bawa, b.id); if (!l) throw hata('tidak_ada', 404); l.kisi = l.kisi ? null : 1; } else a.bawa.push({ id: yeni(), ad: metin(b.ad, 50, 'salah', 2), kisi: 1 }); } else if (s === 'lunas') a.lunas = !a.lunas;
      else if (s === 'kunci') { if (b.buka) { a.kTarih = a.kYer = null; a.durum = 'oylama'; } else { l = b.tarih ? idBul(a.tarih, b.tarih) : null; if (l) { a.kTarih = l.zaman; a.durum = 'pasti'; } l = b.tempat ? idBul(a.tempat, b.tempat) : null; if (l) a.kYer = l.id; } } return acaraBic(a);
    }
    throw hata('butuh_server', 409); // takip, engelleme, sahiplik, şikâyet: başka insan gerektiren her şey
  }

  this.istek = function (metot, yol, govde) {
    var p = yol.split('?'), q = {}, eski = JSON.stringify(S), r; (p[1] || '').split('&').forEach(function (x) { var i = x.indexOf('='); if (i > 0) q[x.slice(0, i)] = decodeURIComponent(x.slice(i + 1).replace(/\+/g, ' ')); }); p = decodeURIComponent(p[0]);
    try { r = kop(metot === 'GET' ? oku(p, q) : yaz(metot, p, govde || {})); } catch (e) { S = JSON.parse(eski); throw e; }
    var sonra = JSON.stringify(S); if (sonra !== eski) ortam.kaydet(sonra); return r;
  };
  this.kayitli = function () { return !!S.ben; };
};
if (typeof globalThis !== 'undefined') globalThis.JJMotor = JJMotor;
