// Harita motoru: vektör karoyu (Mapbox Vector Tile, OpenMapTiles şeması) çözer ve markanın renkleriyle çizer.
// Harici kütüphane yok. Hem ayrı iş parçacığında (harita-isci.js) hem ana sayfada çalışır. Zoom 512'lik karo ölçüsüdür (Google zoom - 1).
export const KARO_PX = 512;
export const dunya = (lat, lng) => ({ x: (lng + 180) / 360, y: (1 - Math.asinh(Math.tan(lat * Math.PI / 180)) / Math.PI) / 2 });
export const enlem = y => Math.atan(Math.sinh(Math.PI * (1 - 2 * y))) * 180 / Math.PI;
export const ara = (t, z) => { if (z <= t[0]) return t[1]; for (let i = 2; i < t.length; i += 2) if (z <= t[i]) { const k = (z - t[i - 2]) / (t[i] - t[i - 2]), a = t[i - 1], b = t[i + 1]; return a > 0 && b > 0 ? a * (b / a) ** k : a + (b - a) * k; } return t[t.length - 1]; };

/* ---------- karo çözme ---------- */
const metin = new TextDecoder();
function oku(b) { // küçük protobuf okuyucu
  let i = 0; const v = () => { let s = 0, k = 1, x; do { x = b[i++]; s += (x & 127) * k; k *= 128; } while (x > 127); return s; };
  return { get i() { return i; }, set i(x) { i = x; }, v, atla(t) { if (t === 0) v(); else if (t === 1) i += 8; else if (t === 2) { const n = v(); i += n; } else if (t === 5) i += 4; else throw new Error('karo bozuk'); }, dizi() { const n = v(), s = i; i += n; return b.subarray(s, i); } };
}
function deger(b) { const p = oku(b), d = new DataView(b.buffer, b.byteOffset, b.byteLength); let s = null; while (p.i < b.length) { const t = p.v(), n = t >> 3; if (n === 1) s = metin.decode(p.dizi()); else if (n === 2) { s = d.getFloat32(p.i, true); p.i += 4; } else if (n === 3) { s = d.getFloat64(p.i, true); p.i += 8; } else if (n === 4 || n === 5) s = p.v(); else if (n === 6) { const x = p.v(); s = x % 2 ? -(x + 1) / 2 : x / 2; } else if (n === 7) s = !!p.v(); else p.atla(t & 7); } return s; }
function sekil(b, tur) { // komutları nokta dizilerine çevirir: [[x,y,x,y...], ...]
  const p = oku(b), l = []; let x = 0, y = 0, c = null; while (p.i < b.length) { const k = p.v(), id = k & 7, n = k >> 3; if (id === 7) { if (c && tur === 3) c.push(c[0], c[1]); continue; } for (let j = 0; j < n; j++) { const a = p.v(), e = p.v(); x += a % 2 ? -(a + 1) / 2 : a / 2; y += e % 2 ? -(e + 1) / 2 : e / 2; if (id === 1) { c = [x, y]; l.push(c); } else c?.push(x, y); } } return l;
}
export function mvtCoz(b, istenen) {
  if (b[0] === 31 && b[1] === 139) throw new Error('gzip'); const p = oku(b), kat = {};
  while (p.i < b.length) {
    const t = p.v(); if (t >> 3 !== 3) { p.atla(t & 7); continue; } const k = p.dizi(), q = oku(k), ham = [], ad = [], de = []; let isim = '', en = 4096;
    while (q.i < k.length) { const u = q.v(), n = u >> 3; if (n === 1) isim = metin.decode(q.dizi()); else if (n === 2) ham.push(q.dizi()); else if (n === 3) ad.push(metin.decode(q.dizi())); else if (n === 4) de.push(q.dizi()); else if (n === 5) en = q.v(); else q.atla(u & 7); }
    if (istenen && !istenen(isim)) continue; const dd = [];
    kat[isim] = { en, l: ham.map(h => { const r = oku(h), o = {}; let tur = 0, g = null; while (r.i < h.length) { const u = r.v(), n = u >> 3; if (n === 2) { const s = r.dizi(), z = oku(s); while (z.i < s.length) { const a = ad[z.v()], w = z.v(); if (w in dd === false) dd[w] = deger(de[w]); o[a] = dd[w]; } } else if (n === 3) tur = r.v(); else if (n === 4) g = r.dizi(); else r.atla(u & 7); } return { tur, o, g }; }) };
  } return kat;
}

/* ---------- çizime hazırlık: özellikler renk kovalarına ayrılır ---------- */
const KATMAN = new Set(['water', 'waterway', 'landcover', 'landuse', 'park', 'building', 'transportation', 'transportation_name', 'place', 'water_name', 'aeroway', 'poi']);
export function karoHazirla(b, S) {
  const k = mvtCoz(b, x => KATMAN.has(x)), kova = {}, yer = [], yol = []; const ekle = (ad, l) => { const v = kova[ad] ||= []; for (const c of l) { if (c.length < 4) continue; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (let i = 0; i < c.length; i += 2) { if (c[i] < x0) x0 = c[i]; if (c[i] > x1) x1 = c[i]; if (c[i + 1] < y0) y0 = c[i + 1]; if (c[i + 1] > y1) y1 = c[i + 1]; } v.push({ c: Float32Array.from(c), x0, y0, x1, y1 }); } };
  /* karoların kapsama birimi 4096 değilse hepsi 4096'ya çevrilir */
  const al = (ad, f) => { const q = k[ad]; if (!q) return; const m = 4096 / q.en; for (const o of q.l) { if (!o.g) continue; f(o, () => { const l = sekil(o.g, o.tur); if (m !== 1) for (const c of l) for (let i = 0; i < c.length; i++) c[i] *= m; return l; }); } }, isim = o => o['name:id'] || o['name:latin'] || o.name || '';
  al('landcover', (o, g) => { const r = S.alan[o.o.class]; if (r && o.tur === 3) ekle(r, g()); }); al('landuse', (o, g) => { const r = S.alan[o.o.class]; if (r && o.tur === 3) ekle(r, g()); }); al('park', (o, g) => { if (o.tur === 3) ekle('cimen', g()); });
  al('water', (o, g) => { if (o.tur === 3 && o.o.brunnel !== 'tunnel') ekle('su', g()); }); al('waterway', (o, g) => { if (o.tur === 2 && o.o.brunnel !== 'tunnel') ekle(/river|canal/.test(o.o.class) ? 'nehir' : 'dere', g()); }); al('building', (o, g) => { if (o.tur === 3) ekle('bina', g()); }); al('aeroway', (o, g) => { if (o.tur === 2 && /runway|taxiway/.test(o.o.class)) ekle('pist', g()); });
  al('transportation', (o, g) => { const r = S.sinif[o.o.class]; if (!r || o.tur !== 2) return; ekle((o.o.brunnel === 'tunnel' ? 't_' : '') + (o.o.ramp && r === 'otoyol' ? 'ana' : r), g()); });
  al('transportation_name', (o, g) => { const a = isim(o.o) || (o.o.class === 'motorway' ? o.o.ref : ''), r = S.sinif[o.o.class]; if (a && S.yolYazi[r] && o.tur === 2) for (const c of g()) { let u = 0; for (let i = 2; i < c.length; i += 2) u += Math.hypot(c[i] - c[i - 2], c[i + 1] - c[i - 1]); if (u > 60) yol.push({ a, r, c, u }); } });
  al('place', (o, g) => { const a = isim(o.o), y = S.yazi[o.o.class]; if (!a || !y) return; const [c] = g(); if (c) yer.push({ a, s: o.o.class, x: c[0], y: c[1], r: (o.o.capital ? 0 : 1) + (+o.o.rank || 20) }); });
  al('water_name', (o, g) => { const a = isim(o.o); if (!a) return; const l = g(); if (o.tur === 1 && l[0]) yer.push({ a, s: 'su', x: l[0][0], y: l[0][1], r: 30 }); }); al('poi', (o, g) => { const a = isim(o.o); if (!a || o.o.class !== 'railway' || !/station|subway|halt|tram_stop/.test(o.o.subclass || '')) return; const [c] = g(); if (c) yer.push({ a, s: 'durak', x: c[0], y: c[1], r: 5 }); });
  yol.sort((a, b) => b.u - a.u); return { kova, yer, yol };
}

/* ---------- çizim ---------- */
const DUZ = ['konut', 'ticari', 'okul', 'tarim', 'kum', 'cimen', 'orman'];
/* k: {x,y,z} kamera, w/h: ekran pikseli, o: piksel oranı, karolar: [{z,x,y,d,kes}] */
export function ciz(c, k, w, h, o, karolar, S, R, yaziTipi = ['sans-serif', 'sans-serif']) {
  const W = KARO_PX * 2 ** k.z, z = k.z; c.setTransform(o, 0, 0, o, 0, 0); c.globalAlpha = 1; c.fillStyle = R.zemin; c.fillRect(0, 0, w, h); c.lineJoin = 'round'; c.lineCap = 'round';
  const L = karolar.filter(q => q.d).map(q => { const n = 2 ** q.z, s = W / n / 4096; return { ...q, s, ox: (q.x / n - k.x) * W + w / 2, oy: (q.y / n - k.y) * W + h / 2 }; });
  const gez = (l, ad, pay) => { // kovadaki parçaları tek yola ekler; ekranda olmayanı atlar, üst üste binen noktaları seyreltir
    let var_ = false; for (const q of l) { const v = q.d.kova[ad]; if (!v) continue; const { s, ox, oy } = q, X0 = (-pay - ox) / s, X1 = (w + pay - ox) / s, Y0 = (-pay - oy) / s, Y1 = (h + pay - oy) / s, e = .55 / s;
      for (const g of v) { if (g.x1 < X0 || g.x0 > X1 || g.y1 < Y0 || g.y0 > Y1) continue; const a = g.c, n = a.length; let px = a[0], py = a[1]; c.moveTo(ox + px * s, oy + py * s); for (let i = 2; i < n; i += 2) { const x = a[i], y = a[i + 1]; if (i < n - 2 && Math.abs(x - px) < e && Math.abs(y - py) < e) continue; c.lineTo(ox + x * s, oy + y * s); px = x; py = y; } var_ = true; } } return var_;
  };
  const doldur = (l, ad, renk) => { c.beginPath(); if (gez(l, ad, 4)) { c.fillStyle = renk; c.fill(); } }, cizgi = (l, ad, renk, en) => { if (en < .25) return; c.beginPath(); if (gez(l, ad, en)) { c.strokeStyle = renk; c.lineWidth = en; c.stroke(); } };
  const boya = l => {
    for (const a of DUZ) if (a !== 'konut' || z > 9) doldur(l, a, R[a]); const ae = ara(S.en.akarsu, z); cizgi(l, 'nehir', R.su, ae * 1.7); if (z > 12) cizgi(l, 'dere', R.akarsu, ae * .8); doldur(l, 'su', R.su);
    if (z > 10.5) { c.lineCap = 'butt'; cizgi(l, 'pist', R.pist, ara(S.en.pist, z)); c.lineCap = 'round'; }
    if (z > 14.2) { c.globalAlpha = Math.min(1, (z - 14.2) / .7); c.save(); c.translate(0, Math.min(2.6, (z - 14) * .8)); doldur(l, 'bina', R.binaAlt); c.restore(); doldur(l, 'bina', R.bina); c.globalAlpha = 1; }
    const ek = ara(S.en.kenar, z), yl = S.yol.map(([a, r, e]) => [a, R[r], R[e], ara(S.en[a], z)]).filter(([a, , , en]) => z >= S.en[a][0]);
    if (z >= 14) { c.globalAlpha = .38; for (const [a, r, , en] of yl) cizgi(l, 't_' + a, r, en); c.globalAlpha = 1; }
    if (z >= 14.4) { c.setLineDash([3, 3.6]); c.lineCap = 'butt'; cizgi(l, 'yaya', R.yaya, ara(S.en.yaya, z)); c.setLineDash([]); c.lineCap = 'round'; }
    if (z > 11.6) for (const [a, , e, en] of yl) if (en > 1.1) cizgi(l, a, e, en + ek * 2); for (const [a, r, , en] of yl) cizgi(l, a, r, en);
    if (z >= 10) { const en = ara(S.en.ray, z); cizgi(l, 'ray', R.ray, en); if (z > 13) { c.lineCap = 'butt'; c.setLineDash([en * 2.6, en * 2.6]); cizgi(l, 'ray', R.hale, en * .5); c.setLineDash([]); c.lineCap = 'round'; } }
  };
  const ata = L.filter(q => q.kes); for (const q of ata) { const n = 2 ** q.kes.z, b = W / n; c.save(); c.beginPath(); c.rect((q.kes.x / n - k.x) * W + w / 2 - .5, (q.kes.y / n - k.y) * W + h / 2 - .5, b + 1, b + 1); c.clip(); boya([q]); c.restore(); } boya(L.filter(q => !q.kes)); yazilar(c, L, z, w, h, S, R, yaziTipi);
}

/* ---------- yazılar: önemliden önemsize, üst üste binmeden ---------- */
const olcu = new Map();
function yazilar(c, L, z, w, h, S, R, [serif, duz]) {
  const dolu = [], bosMu = (a, b, d, e) => { for (const r of dolu) if (a < r[2] && d > r[0] && b < r[3] && e > r[1]) return false; return true; }, kur = (f, boy) => { c.font = `${boy}px ${f}`; }, en = (f, boy, s) => { const an = f + '|' + s; let v = olcu.get(an); if (v == null) { kur(f, 20); v = c.measureText(s).width / 20; if (olcu.size > 4000) olcu.clear(); olcu.set(an, v); } return v * boy; };
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; const gor = new Map(), yakinMi = (a, x, y, u) => { const l = gor.get(a) || gor.set(a, []).get(a); for (const p of l) if (Math.hypot(p[0] - x, p[1] - y) < u) return true; l.push([x, y]); return false; };
  const yer = []; for (const q of L) for (const p of q.d.yer) { const x = q.ox + p.x * q.s, y = q.oy + p.y * q.s; if (x < -60 || y < -30 || x > w + 60 || y > h + 30 || (q.kes && (p.x < 0 || p.y < 0 || p.x > 4096 || p.y > 4096))) continue; if (p.s === 'su') { if (z > 5) yer.push([60, p, x, y, ara([5, 10, 12, 13, 16, 15], z), 1]); } else if (p.s === 'durak') { if (z > 13.6) yer.push([34, p, x, y, 11, 2]); } else { const s = S.yazi[p.s]; if (z >= s[0] && z <= s[1]) yer.push([s[3] * 10 + Math.min(9, p.r / 4), p, x, y, ara(s[2], z), 0]); } }
  yer.sort((a, b) => a[0] - b[0]);
  for (const [, p, x, y, boy, t] of yer) {
    if (yakinMi(p.a, x, y, 170)) continue; const f = t === 0 && boy > 12.5 ? serif : duz, bol = p.a.length > 13 && p.a.includes(' '), m = p.a.length >> 1; let s = [p.a]; if (bol) { let i = p.a.lastIndexOf(' ', m), j = p.a.indexOf(' ', m); if (i < 0 || (j >= 0 && j - m < m - i)) i = j; s = [p.a.slice(0, i), p.a.slice(i + 1)]; }
    const g = Math.max(...s.map(q => en(f, boy, q))) / 2 + 5, yk = s.length * boy * .56 + 3, dy = t === 2 ? 15 : 0; if (!bosMu(x - g, y - yk + dy, x + g, y + yk + dy)) continue; dolu.push([x - g, y - yk + (dy ? -8 : 0), x + g, y + yk + dy]); kur(f, boy); c.lineWidth = t === 0 ? 3.6 : 3; c.strokeStyle = R.hale; c.fillStyle = t === 1 ? R.suYazi : t === 2 ? R.durak : S.yazi[p.s][3] < 2 ? R.yer : R.semt;
    if (t === 2) { c.beginPath(); c.arc(x, y, 5.5, 0, 7); c.fill(); c.strokeStyle = R.hale; c.lineWidth = 2; c.stroke(); c.lineWidth = 3; }
    s.forEach((q, i) => { const yy = y + dy + (i - (s.length - 1) / 2) * boy * 1.1; c.strokeText(q, x, yy); c.fillText(q, x, yy); });
  }
  if (z < 11.4) return; const sr = { otoyol: 0, ana: 1, orta: 2, ara: 3, sokak: 4, servis: 5, yaya: 5 }, yl = []; for (const q of L) for (const y of q.d.yol) if (z >= S.yolYazi[y.r][0] && y.u * q.s > 44) yl.push([sr[y.r], y, q]); yl.sort((a, b) => a[0] - b[0] || b[1].u * b[2].s - a[1].u * a[2].s); let say = 0; c.fillStyle = R.sokak; c.strokeStyle = R.hale; c.lineWidth = 3;
  for (const [, y, q] of yl) {
    if (say > 70) break; const boy = ara(S.yolYazi[y.r][1], z), g = en(duz, boy, y.a), top = y.u * q.s; if (top < g + 6) continue;
    for (const k of [.5, .28, .72]) { const o = top * k, a = nokta(y.c, q, o - g / 2), b = nokta(y.c, q, o + g / 2); if (!a || !b) continue; const kiris = Math.hypot(b[0] - a[0], b[1] - a[1]); if (kiris < g * .965) continue; const x = (a[0] + b[0]) / 2, yy = (a[1] + b[1]) / 2; if (x < -20 || yy < -20 || x > w + 20 || yy > h + 20) continue; const ks = Math.abs(b[0] - a[0]) / 2 + boy * .6, ds = Math.abs(b[1] - a[1]) / 2 + boy * .6; if (!bosMu(x - ks, yy - ds, x + ks, yy + ds)) continue; if (yakinMi('y' + y.a, x, yy, 230)) break; let ac = Math.atan2(b[1] - a[1], b[0] - a[0]); if (ac > Math.PI / 2 || ac <= -Math.PI / 2) ac += Math.PI; dolu.push([x - ks, yy - ds, x + ks, yy + ds]); c.save(); c.translate(x, yy); c.rotate(ac); kur(duz, boy); c.strokeText(y.a, 0, .5); c.fillText(y.a, 0, .5); c.restore(); say++; break; }
  }
}
function nokta(c, q, u) { if (u < 0) return null; let t = 0; for (let i = 2; i < c.length; i += 2) { const dx = (c[i] - c[i - 2]) * q.s, dy = (c[i + 1] - c[i - 1]) * q.s, d = Math.hypot(dx, dy); if (t + d >= u) { const k = d ? (u - t) / d : 0; return [q.ox + c[i - 2] * q.s + dx * k, q.oy + c[i - 1] * q.s + dy * k]; } t += d; } return null; }

/* ---------- karo deposu ve motor ---------- */
export class Motor {
  constructor({ tuval, yolla, stil, karo, karoGetir, yaziTipi, simdi = () => performance.now() }) { Object.assign(this, { tuval, yolla, S: stil, karo, karoGetir, yaziTipi, simdi }); this.d = new Map(); this.sira = []; this.acik = 0; this.sablon = null; this.son = null; this.hata = 0; }
  async kaynak() { // karo adresi haftada bir değişir: önce künyesi okunur, ilk kaynak engelliyse yedeğe geçilir
    if (this.sablon) return this.sablon; if (this.eski && this.simdi() - this.eski.t < 20000) return this.eski.s; if (this.kb) return this.kb; return this.kb = (async () => { let h; const al = async r => { const j = await r.json(); if (!j.tiles?.[0]) throw new Error('künye'); this.enz = Math.min(14, j.maxzoom ?? 14); return j.tiles[0]; }, depo = async () => { try { return await caches.open('jj-peta'); } catch { return null; } };
      for (const u of this.karo) try { const r = await fetch(u); if (!r.ok) throw new Error(r.status); const k = r.clone(); this.sablon = await al(r); depo().then(c => c?.put(u, k)).catch(() => { }); return this.sablon; } catch (e) { h = e; }
      /* internet yok: son görülen künye ile telefondaki karolar yine açılır; bağlantı gelince künye yenilenir */
      const c = await depo(); this.kb = null; if (c) for (const u of this.karo) { const r = await c.match(u).catch(() => null); if (r) { const s = await al(r); this.eski = { s, t: this.simdi() }; return s; } } throw h || new Error('kaynak yok'); })();
  }
  async getir(z, x, y) {
    if (this.karoGetir) return this.karoGetir(z, x, y); const s = await this.kaynak(), u = s.replace('{z}', z).replace('{x}', x).replace('{y}', y); let c = null, r = null; try { c = await caches.open('jj-peta'); r = await c.match(u); } catch { /* depo kapalı olabilir */ }
    if (!r) { r = await fetch(u); if (r.status === 404 || r.status === 204) return new Uint8Array(0); if (!r.ok) throw new Error(r.status); if (c) { const k = r.clone(); c.put(u, k).then(async () => { if (Math.random() < .05) { const l = await c.keys(); if (l.length > 420) for (const e of l.slice(0, 140)) await c.delete(e); } }).catch(() => { }); } } return new Uint8Array(await r.arrayBuffer());
  }
  iste(z, x, y) { const an = `${z}/${x}/${y}`, e = this.d.get(an); if (e) { e.t = this.simdi(); if (e.h && this.simdi() - e.h > 6000) { e.h = 0; e.b = 1; this.sira.push(an); } return e.d || null; } this.d.set(an, { d: null, b: 1, h: 0, t: this.simdi() }); this.sira.push(an); return null; }
  pompala() {
    const g = this.gerek || new Set(); this.sira = this.sira.filter(a => { if (g.has(a)) return true; const e = this.d.get(a); if (e && !e.d) this.d.delete(a); return false; });
    while (this.acik < 4 && this.sira.length) { const an = this.sira.shift(), e = this.d.get(an); if (!e) continue; this.acik++; const [z, x, y] = an.split('/').map(Number); this.getir(z, x, y).then(b => { e.d = b.length ? karoHazirla(b, this.S) : { kova: {}, yer: [], yol: [] }; e.b = 0; if (this.hata) { this.hata = 0; this.yolla({ t: 'ag', ok: true }); } }).catch(() => { e.b = 0; e.h = this.simdi(); setTimeout(() => this.tekrar(), 7000); if (++this.hata === 3) this.yolla({ t: 'ag', ok: false }); }).finally(() => { this.acik--; this.tekrar(); this.pompala(); }); }
    if (this.d.size > 90) { const l = [...this.d].filter(([a, e]) => e.d && !g.has(a)).sort((a, b) => a[1].t - b[1].t); for (const [a] of l.slice(0, this.d.size - 70)) this.d.delete(a); }
  }
  dur() { this.son = null; this.gerek = new Set(); } // açık harita kalmadı: sıradakiler inmez, yeniden deneme durur
  tekrar() { if (this.bk || !this.son) return; this.bk = setTimeout(() => { this.bk = 0; if (this.son) this.goster(this.son); }, 70); }
  goster(m) { // m: {k,w,h,o,koyu,no}
    this.son = m; const { k, w, h, o } = m, tz = Math.max(0, Math.min(this.enz || 14, Math.floor(k.z + .25))), n = 2 ** tz, W = KARO_PX * 2 ** k.z, x0 = Math.floor((k.x - w / 2 / W) * n), x1 = Math.floor((k.x + w / 2 / W) * n), y0 = Math.max(0, Math.floor((k.y - h / 2 / W) * n)), y1 = Math.min(n - 1, Math.floor((k.y + h / 2 / W) * n)), l = [], g = new Set(), adr = [];
    for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) adr.push([x, y, Math.hypot((x + .5) / n - k.x, (y + .5) / n - k.y)]); adr.sort((a, b) => a[2] - b[2]); let eksik = 0;
    for (const [x, y] of adr) { const xx = ((x % n) + n) % n; g.add(`${tz}/${xx}/${y}`); const d = this.iste(tz, xx, y); if (d) { l.push({ z: tz, x, y, d }); continue; } eksik++; let ust = false; for (let u = 1; u < 6 && tz - u >= 0; u++) { const p = 2 ** u, e = this.d.get(`${tz - u}/${Math.floor(xx / p)}/${Math.floor(y / p)}`); if (e?.d) { e.t = this.simdi(); l.push({ z: tz - u, x: Math.floor(x / p), y: Math.floor(y / p), d: e.d, kes: { z: tz, x, y } }); ust = true; break; } }
      if (!ust) for (const a of [0, 1]) for (const b of [0, 1]) { const e = this.d.get(`${tz + 1}/${xx * 2 + a}/${y * 2 + b}`); if (e?.d) l.push({ z: tz + 1, x: x * 2 + a, y: y * 2 + b, d: e.d, kes: { z: tz + 1, x: x * 2 + a, y: y * 2 + b } }); } } // uzaklaşırken eldeki alt karolar yer tutar
    this.gerek = g; this.pompala(); const t = this.tuval(Math.round(w * o), Math.round(h * o)); ciz(t.getContext('2d', { alpha: false }), k, w, h, o, l, this.S, this.S[m.koyu ? 'koyu' : 'acik'], this.yaziTipi || undefined); this.yolla({ t: 'resim', hid: m.hid, no: m.no, k, w, h, tuval: t, eksik });
  }
}
