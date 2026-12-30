// QR kod üretme ve okuma. iPhone'un tarayıcısında hazır okuyucu yok, bu yüzden ikisi de burada yazıldı. Hiçbir görüntü dışarı gönderilmez.
const SEV = 'LMQH', SBIT = [1, 0, 3, 2];
const EC = ['7,10,15,20,26,18,20,24,30,18,20,24,26,30,22,24,28,30,28,28,28,28,30,30,26,28,30,30,30,30,30,30,30,30,30,30,30,30,30,30', '10,16,26,18,24,16,18,22,22,26,30,22,22,24,24,28,28,26,26,26,26,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28', '13,22,18,26,18,24,18,22,20,24,28,26,24,20,30,24,28,28,26,30,28,30,30,30,30,28,30,30,30,30,30,30,30,30,30,30,30,30,30,30', '17,28,22,16,22,28,26,26,24,28,24,28,22,24,24,30,28,28,26,28,30,24,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30'].map(s => s.split(',').map(Number));
const BL = ['1,1,1,1,1,2,2,2,2,4,4,4,4,4,6,6,6,6,7,8,8,9,9,10,12,12,12,13,14,15,16,17,18,19,19,20,21,22,24,25', '1,1,1,2,2,4,4,4,5,5,5,8,9,9,10,10,11,13,14,16,17,17,18,20,21,23,25,26,28,29,31,33,35,37,38,40,43,45,47,49', '1,1,2,2,4,4,6,6,8,8,8,10,12,16,12,17,16,18,21,20,23,23,25,27,29,34,34,35,38,40,43,45,48,51,53,56,59,62,65,68', '1,1,2,4,4,4,5,6,8,8,11,11,16,16,18,16,19,21,25,25,25,34,30,32,35,37,40,42,45,48,51,54,57,60,63,66,70,74,77,81'].map(s => s.split(',').map(Number));
const U = new Uint8Array(512), G = new Uint8Array(256); { let x = 1; for (let i = 0; i < 255; i++) { U[i] = U[i + 255] = x; G[x] = i; x <<= 1; if (x & 256) x ^= 285; } }
const mul = (a, b) => a && b ? U[G[a] + G[b]] : 0, ters = a => U[255 - G[a]];
const hamBit = v => { let s = (16 * v + 128) * v + 64; if (v > 1) { const a = (v / 7 | 0) + 2; s -= (25 * a - 10) * a - 55; if (v > 6) s -= 36; } return s; };
const hiza = v => { if (v < 2) return []; const n = (v / 7 | 0) + 2, ad = v === 32 ? 26 : Math.ceil((v * 4 + 4) / (n * 2 - 2)) * 2, r = [6]; for (let p = v * 4 + 10; r.length < n; p -= ad) r.splice(1, 0, p); return r; };
const MASKE = [(x, y) => !((x + y) % 2), (x, y) => !(y % 2), x => !(x % 3), (x, y) => !((x + y) % 3), (x, y) => !(((x / 3 | 0) + (y / 2 | 0)) % 2), (x, y) => !(x * y % 2 + x * y % 3), (x, y) => !((x * y % 2 + x * y % 3) % 2), (x, y) => !(((x + y) % 2 + x * y % 3) % 2)];
const bicim = (s, m) => { const d = SBIT[s] << 3 | m; let r = d; for (let i = 0; i < 10; i++) r = r << 1 ^ (r >>> 9) * 0x537; return (d << 10 | r) ^ 0x5412; }, surumBit = v => { let r = v; for (let i = 0; i < 12; i++) r = r << 1 ^ (r >>> 11) * 0x1F25; return v << 12 | r; };
/* biçim bilgisinin 15 biti iki yerde durur: [x,y] listeleri, düşük bit önce */
const bicimYer = n => [[...[0, 1, 2, 3, 4, 5].map(i => [8, i]), [8, 7], [8, 8], [7, 8], ...[9, 10, 11, 12, 13, 14].map(i => [14 - i, 8])], [...[0, 1, 2, 3, 4, 5, 6, 7].map(i => [n - 1 - i, 8]), ...[8, 9, 10, 11, 12, 13, 14].map(i => [8, n - 15 + i])]];
function sabit(v) { // değişmeyen kareler: köşe gözleri, zamanlama çizgisi, hizalama gözleri; r = veri konmayan yerler
  const n = 17 + 4 * v, m = new Uint8Array(n * n), r = new Uint8Array(n * n), koy = (x, y, d) => { if (x < 0 || y < 0 || x >= n || y >= n) return; m[y * n + x] = d; r[y * n + x] = 1; };
  for (let i = 0; i < n; i++) { koy(6, i, !(i % 2)); koy(i, 6, !(i % 2)); } for (const [a, b] of [[3, 3], [n - 4, 3], [3, n - 4]]) for (let y = -4; y <= 4; y++) for (let x = -4; x <= 4; x++) { const u = Math.max(Math.abs(x), Math.abs(y)); koy(a + x, b + y, u !== 2 && u !== 4); }
  const h = hiza(v), s = h.length - 1; h.forEach((a, i) => h.forEach((b, j) => { if ((!i && !j) || (!i && j === s) || (i === s && !j)) return; for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) koy(a + x, b + y, Math.max(Math.abs(x), Math.abs(y)) !== 1); }));
  for (const l of bicimYer(n)) for (const [x, y] of l) koy(x, y, 0); koy(8, n - 8, 1); if (v > 6) { const b = surumBit(v); for (let i = 0; i < 18; i++) { const d = b >> i & 1, a = n - 11 + i % 3, c = i / 3 | 0; koy(a, c, d); koy(c, a, d); } } return { n, m, r };
}
const gezi = (n, r) => { const l = []; let yuk = true; for (let x = n - 1; x > 0; x -= 2) { if (x === 6) x--; for (let i = 0; i < n; i++) { const y = yuk ? n - 1 - i : i; for (let j = 0; j < 2; j++) if (!r[y * n + x - j]) l.push(y * n + x - j); } yuk = !yuk; } return l; };

/* ================= üretme ================= */
export function qrYap(metin, sev = 'Q') {
  const s = SEV.indexOf(sev), b = new TextEncoder().encode(metin); let v = 1, kap; for (; ; v++) { if (v > 40) throw new Error('metin uzun'); kap = (hamBit(v) >> 3) - EC[s][v - 1] * BL[s][v - 1]; if (4 + (v < 10 ? 8 : 16) + b.length * 8 <= kap * 8) break; }
  const bit = [], yaz = (d, n) => { while (n--) bit.push(d >>> n & 1); }; yaz(4, 4); yaz(b.length, v < 10 ? 8 : 16); for (const x of b) yaz(x, 8); yaz(0, Math.min(4, kap * 8 - bit.length)); while (bit.length % 8) bit.push(0); const veri = []; for (let i = 0; i < bit.length; i += 8) veri.push(bit.slice(i, i + 8).reduce((a, x) => a << 1 | x, 0)); for (let p = 236; veri.length < kap; p ^= 253) veri.push(p);
  /* hata düzeltme */
  const nb = BL[s][v - 1], ec = EC[s][v - 1], top = hamBit(v) >> 3, kisa = nb - top % nb, ku = (top / nb | 0) - ec; let uret = [1]; for (let i = 0; i < ec; i++) { const y = new Array(uret.length + 1).fill(0); uret.forEach((c, j) => { y[j] ^= c; y[j + 1] ^= mul(c, U[i]); }); uret = y; }
  const blok = []; for (let i = 0, k = 0; i < nb; i++) { const u = ku + (i >= kisa), d = veri.slice(k, k += u), kal = new Uint8Array(ec); for (const x of d) { const f = x ^ kal[0]; kal.copyWithin(0, 1); kal[ec - 1] = 0; for (let j = 0; j < ec; j++) kal[j] ^= mul(uret[j + 1], f); } blok.push([d, kal]); }
  const son = []; for (let i = 0; i <= ku; i++) for (const [d] of blok) if (i < d.length) son.push(d[i]); for (let i = 0; i < ec; i++) for (const [, k] of blok) son.push(k[i]);
  const { n, m, r } = sabit(v), g = gezi(n, r); g.forEach((q, i) => { m[q] = i < son.length * 8 ? son[i >> 3] >> 7 - (i & 7) & 1 : 0; }); let iyi = null, en = 1e9;
  for (let k = 0; k < 8; k++) { const y = m.slice(); for (const q of g) if (MASKE[k](q % n, q / n | 0)) y[q] ^= 1; const f = bicim(s, k); for (const l of bicimYer(n)) l.forEach(([a, c], i) => { y[c * n + a] = f >> i & 1; }); const c = ceza(y, n); if (c < en) { en = c; iyi = y; } } return { n, m: iyi, v };
}
function ceza(m, n) {
  let c = 0, kara = 0; const g = (x, y) => m[y * n + x]; for (let i = 0; i < n * n; i++) kara += m[i];
  for (const f of [g, (x, y) => g(y, x)]) for (let y = 0; y < n; y++) { let u = 1; const s = []; for (let x = 0; x < n; x++) { s.push(f(x, y)); if (x && s[x] === s[x - 1]) { if (++u === 5) c += 3; else if (u > 5) c++; } else u = 1; } const z = '0000' + s.join('') + '0000'; for (let i = z.indexOf('1011101'); i >= 0; i = z.indexOf('1011101', i + 1)) if (z.slice(i - 4, i) === '0000' || z.slice(i + 7, i + 11) === '0000') c += 40; }
  for (let y = 0; y < n - 1; y++) for (let x = 0; x < n - 1; x++) { const a = g(x, y); if (a === g(x + 1, y) && a === g(x, y + 1) && a === g(x + 1, y + 1)) c += 3; } return c + Math.floor(Math.abs(kara * 20 - n * n * 10) / (n * n)) * 10;
}
/* Kareleri tek yola çevirir: komşusu olmayan köşeler yuvarlanır. bosluk: ortada resme ayrılan kare sayısı; r: kare köşesi, R: göz köşesi */
export function qrYol({ n, m }, bosluk = 0, r = .42, R = .3) {
  const o = (n - bosluk) / 2, goz = (x, y) => (x < 7 && y < 7) || (x > n - 8 && y < 7) || (x < 7 && y > n - 8), var_ = (x, y) => x >= 0 && y >= 0 && x < n && y < n && !(bosluk && x >= o && x < n - o && y >= o && y < n - o) && !goz(x, y) && m[y * n + x], y2 = v => Math.round(v * 100) / 100, k1 = `a${r} ${r} 0 0 1 `; let d = '', e = '';
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { if (!var_(x, y)) continue; const u = var_(x, y - 1), a = var_(x, y + 1), l = var_(x - 1, y), s = var_(x + 1, y), k = [!u && !l, !u && !s, !a && !s, !a && !l].map(q => q ? r : 0); d += `M${y2(x + k[0])} ${y}H${y2(x + 1 - k[1])}${k[1] ? k1 + `${r} ${r}` : ''}V${y2(y + 1 - k[2])}${k[2] ? k1 + `-${r} ${r}` : ''}H${y2(x + k[3])}${k[3] ? k1 + `-${r}-${r}` : ''}V${y2(y + k[0])}${k[0] ? k1 + `${r}-${r}` : ''}Z`; }
  const kare = (x, y, b, c) => { const i = y2(b - 2 * c), q = `a${c} ${c} 0 0 1 `; return `M${y2(x + c)} ${y}h${i}${q}${c} ${c}v${i}${q}-${c} ${c}h-${i}${q}-${c}-${c}v-${i}${q}${c}-${c}Z`; };
  for (const [x, y] of [[0, 0], [n - 7, 0], [0, n - 7]]) { d += kare(x, y, 7, R) + kare(x + 1, y + 1, 5, y2(R * .6)); e += kare(x + 2, y + 2, 3, y2(R * .7)); } return { veri: d, goz: e }; // iç kare evenodd ile boşaltılır
}

/* ================= okuma ================= */
function ikiliBolge(g, w, h) { // ışık her yerde aynı değildir: eşik, çevredeki küçük karelerin ortalamasından bulunur
  const a = Math.ceil(w / 8), b = Math.ceil(h / 8), e = new Float32Array(a * b); for (let y = 0; y < b; y++) for (let x = 0; x < a; x++) { const x0 = Math.min(x * 8, w - 8), y0 = Math.min(y * 8, h - 8); let s = 0, az = 255, co = 0; for (let j = 0; j < 8; j++) for (let i = 0, q = (y0 + j) * w + x0; i < 8; i++, q++) { const v = g[q]; s += v; if (v < az) az = v; if (v > co) co = v; } let o = s / 64; if (co - az <= 24) { o = az / 2; if (x && y) { const k = (e[(y - 1) * a + x] + 2 * e[y * a + x - 1] + e[(y - 1) * a + x - 1]) / 4; if (az < k) o = k; } } e[y * a + x] = o; }
  const r = new Uint8Array(w * h); for (let y = 0; y < b; y++) for (let x = 0; x < a; x++) { const cx = Math.max(2, Math.min(a - 3, x)), cy = Math.max(2, Math.min(b - 3, y)); let s = 0; for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) s += e[(cy + j) * a + cx + i]; s /= 25; const x1 = Math.min(w, x * 8 + 8), y1 = Math.min(h, y * 8 + 8); for (let j = y * 8; j < y1; j++) for (let i = x * 8; i < x1; i++) if (g[j * w + i] <= s) r[j * w + i] = 1; } return r;
}
function ikiliTek(g, w, h) { const d = new Uint32Array(256); for (let i = 0; i < g.length; i++) d[g[i]]++; let s = 0; for (let i = 0; i < 256; i++) s += i * d[i]; let sb = 0, wb = 0, en = -1, t = 127; for (let i = 0; i < 256; i++) { wb += d[i]; if (!wb) continue; const wf = g.length - wb; if (!wf) break; sb += i * d[i]; const f = sb / wb - (s - sb) / wf, v = wb * wf * f * f; if (v > en) { en = v; t = i; } } const r = new Uint8Array(w * h); for (let i = 0; i < g.length; i++) if (g[i] <= t) r[i] = 1; return r; }
const oran = c => { const t = c[0] + c[1] + c[2] + c[3] + c[4]; if (t < 7 || !c[0] || !c[1] || !c[2] || !c[3] || !c[4]) return false; const m = t / 7, v = m * .62; return Math.abs(m - c[0]) < v && Math.abs(m - c[1]) < v && Math.abs(3 * m - c[2]) < 3 * v && Math.abs(m - c[3]) < v && Math.abs(m - c[4]) < v; };
function kesit(b, w, h, x, y, dx, dy, en) { // merkezden iki yana 1:1:3:1:1 arar, düzeltilmiş merkezi verir
  const c = [0, 0, 0, 0, 0], var_ = (i, j) => i >= 0 && j >= 0 && i < w && j < h, yuru = (s, sira) => { let i = x + (s < 0 ? 0 : dx), j = y + (s < 0 ? 0 : dy), k = 0; for (const [q, renk] of sira) { let u = 0; while (var_(i, j) && b[j * w + i] === renk && u <= en) { c[q]++; u++; i += dx * s; j += dy * s; k++; } if (q !== 2 && (!u || u > en)) return -1; } return k; };
  const a = yuru(-1, [[2, 1], [1, 0], [0, 1]]); if (a < 0) return null; const e = yuru(1, [[2, 1], [3, 0], [4, 1]]); if (e < 0 || !oran(c)) return null; const o = e - c[4] - c[3] - c[2] / 2 + .5; return { o, t: c[0] + c[1] + c[2] + c[3] + c[4] };
}
function gozler(b, w, h) {
  const l = [], adim = h > 500 ? 2 : 1; for (let y = 0; y < h; y += adim) {
    let c = [0, 0, 0, 0, 0], d = 0; const bak = x => { if (!oran(c)) return; const t = c[0] + c[1] + c[2] + c[3] + c[4], cx = x - c[4] - c[3] - c[2] / 2, v = kesit(b, w, h, Math.floor(cx), y, 0, 1, c[2] * 2); if (!v || Math.abs(v.t - t) * 5 > 3 * t) return; const cy = y + v.o, yt = kesit(b, w, h, Math.floor(cx), Math.min(h - 1, Math.max(0, Math.floor(cy))), 1, 0, c[2] * 2); if (!yt || Math.abs(yt.t - t) * 5 > 3 * t) return; const X = Math.floor(cx) + yt.o, m = (yt.t + v.t) / 14; for (const p of l) if (Math.abs(p.x - X) <= m * 1.6 && Math.abs(p.y - cy) <= m * 1.6 && Math.abs(p.m - m) <= Math.max(1, p.m * .6)) { p.x = (p.x * p.n + X) / (p.n + 1); p.y = (p.y * p.n + cy) / (p.n + 1); p.m = (p.m * p.n + m) / (p.n + 1); p.n++; return; } l.push({ x: X, y: cy, m, n: 1 }); };
    for (let x = 0, q = y * w; x < w; x++, q++) { if (b[q]) { if (d & 1) d++; c[d]++; } else if (d & 1) c[d]++; else if (d === 4) { bak(x); c = [c[2], c[3], c[4], 1, 0]; d = 3; } else if (c[0]) c[++d]++; } if (d === 4) bak(w);
  } return l.sort((a, b2) => b2.n - a.n);
}
const uz = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
function kosu(b, w, h, a, k) { // a gözünün içinden k yönüne ve tersine siyah-beyaz-siyah koşusu: iki yandan 7 kare eder
  const tek = s => { const t = uz(a, k), dx = (k.x - a.x) / t * s, dy = (k.y - a.y) / t * s; let d = 0; for (let i = 0; i < t; i += .5) { const x = Math.floor(a.x + dx * i), y = Math.floor(a.y + dy * i); if (x < 0 || y < 0 || x >= w || y >= h) return NaN; if (b[y * w + x] !== (d === 1 ? 0 : 1)) if (++d === 3) return i; } return NaN; }, p = tek(1), r = tek(-1); return isNaN(p) ? isNaN(r) ? NaN : r / 3.5 : isNaN(r) ? p / 3.5 : (p + r) / 7;
}
function coz8(k, i) { // dört nokta eşleşmesinden perspektif dönüşümü
  const A = []; k.forEach(([x, y], j) => { const [X, Y] = i[j]; A.push([x, y, 1, 0, 0, 0, -X * x, -X * y, X], [0, 0, 0, x, y, 1, -Y * x, -Y * y, Y]); }); for (let c = 0; c < 8; c++) { let p = c; for (let r = c + 1; r < 8; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r; if (Math.abs(A[p][c]) < 1e-9) return null; [A[c], A[p]] = [A[p], A[c]]; for (let r = 0; r < 8; r++) if (r !== c) { const f = A[r][c] / A[c][c]; if (f) for (let q = c; q < 9; q++) A[r][q] -= f * A[c][q]; } } const s = A.map((r, j) => r[8] / r[j]); return (x, y) => { const d = s[6] * x + s[7] * y + 1; return [(s[0] * x + s[1] * y + s[2]) / d, (s[3] * x + s[4] * y + s[5]) / d]; };
}
function dene(b, w, h, [a, c, d]) {
  const kn = [uz(c, d), uz(a, d), uz(a, c)], i = kn.indexOf(Math.max(...kn)), T = [a, c, d][i]; let [X, Y] = [a, c, d].filter(p => p !== T); if ((X.x - T.x) * (Y.y - T.y) - (X.y - T.y) * (Y.x - T.x) < 0) [X, Y] = [Y, X];
  const ort = (p, q) => { const l = [p, q].filter(v => v > .5); return l.length ? l.reduce((s, v) => s + v, 0) / l.length : (T.m + X.m + Y.m) / 3; }, my = ort(kosu(b, w, h, T, X), kosu(b, w, h, X, T)), md = ort(kosu(b, w, h, T, Y), kosu(b, w, h, Y, T)), ham = (uz(T, X) / my + uz(T, Y) / md) / 2 + 7, n0 = Math.round((ham - 17) / 4) * 4 + 17, al = (x, y) => { x = Math.floor(x); y = Math.floor(y); return x >= 0 && y >= 0 && x < w && y < h ? b[y * w + x] : 0; };
  for (const n of [n0, ham > n0 ? n0 + 4 : n0 - 4, ham > n0 ? n0 - 4 : n0 + 4]) {
    if (n < 21 || n > 177) continue; const k = n - 7, ux = [(X.x - T.x) / k, (X.y - T.y) / k], uy = [(Y.x - T.x) / k, (Y.y - T.y) / k], par = [X.x + Y.x - T.x, X.y + Y.y - T.y], aday = [];
    if (n > 21) { // sağ alttaki hizalama gözü: beklenen yerin çevresinde 5×5 kalıp aranır
      const e = k - 3, bx = T.x + ux[0] * e + uy[0] * e, by = T.y + ux[1] * e + uy[1] * e; for (const R of [4, 9]) { let en = 0, l = []; for (let q = -R; q <= R; q += .34) for (let p = -R; p <= R; p += .34) { const x = bx + ux[0] * p + uy[0] * q, y = by + ux[1] * p + uy[1] * q; if (!al(x, y)) continue; let s = 0; for (let j = -2; j <= 2; j++) for (let z = -2; z <= 2; z++) if (al(x + ux[0] * z + uy[0] * j, y + ux[1] * z + uy[1] * j) === (Math.max(Math.abs(j), Math.abs(z)) !== 1 ? 1 : 0)) s++; s -= Math.hypot(p, q) * .22; if (s > en + .9) { en = s; l = [[x, y]]; } else if (s > en - .9) { l.push([x, y]); if (s > en) en = s; } } if (en > 20) { const [f] = l, yk = l.filter(q => Math.hypot(q[0] - f[0], q[1] - f[1]) < 1.4 * my); aday.push([[n - 6.5, n - 6.5], [yk.reduce((s, q) => s + q[0], 0) / yk.length, yk.reduce((s, q) => s + q[1], 0) / yk.length]]); break; } }
    }
    aday.push([[n - 3.5, n - 3.5], par]); for (const [kk, ii] of aday) {
      const f = coz8([[3.5, 3.5], [n - 3.5, 3.5], [3.5, n - 3.5], kk], [[T.x, T.y], [X.x, X.y], [Y.x, Y.y], ii]); if (!f) continue; const m = new Uint8Array(n * n); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { let s = 0; for (const [p, q, g] of [[.5, .5, 2], [.3, .5, 1], [.7, .5, 1], [.5, .3, 1], [.5, .7, 1]]) { const z = f(x + p, y + q); s += al(z[0], z[1]) * g; } m[y * n + x] = s > 3 ? 1 : 0; }
      const s = matrisCoz(m, n) ?? matrisCoz(devrik(m, n), n); if (s != null) return s;
    }
  } return null;
}
const devrik = (m, n) => { const r = new Uint8Array(n * n); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) r[x * n + y] = m[y * n + x]; return r; };
export function matrisCoz(m, n) {
  const v = (n - 17) / 4; if (v !== (v | 0) || v < 1 || v > 40) return null; let en = 4, s = 0, k = 0; for (const l of bicimYer(n)) { let f = 0; l.forEach(([x, y], i) => { f |= m[y * n + x] << i; }); for (let a = 0; a < 4; a++) for (let c = 0; c < 8; c++) { let d = f ^ bicim(a, c), t = 0; while (d) { d &= d - 1; t++; } if (t < en) { en = t; s = a; k = c; } } } if (en > 3) return null;
  const { r } = sabit(v), g = gezi(n, r), top = hamBit(v) >> 3, kod = new Uint8Array(top); for (let i = 0; i < top * 8; i++) { const q = g[i]; if (m[q] ^ (MASKE[k](q % n, q / n | 0) ? 1 : 0)) kod[i >> 3] |= 128 >> (i & 7); }
  const nb = BL[s][v - 1], ec = EC[s][v - 1], kisa = nb - top % nb, ku = (top / nb | 0) - ec, blok = Array.from({ length: nb }, (_, i) => new Uint8Array(ku + (i >= kisa ? 1 : 0) + ec)); let p = 0; for (let i = 0; i <= ku; i++) for (let j = 0; j < nb; j++) if (i < ku || j >= kisa) blok[j][i] = kod[p++]; for (let i = 0; i < ec; i++) for (let j = 0; j < nb; j++) blok[j][blok[j].length - ec + i] = kod[p++];
  const veri = []; for (const b of blok) { if (!duzelt(b, ec)) return null; for (let i = 0; i < b.length - ec; i++) veri.push(b[i]); } return metinCoz(veri, v);
}
function duzelt(b, ec) { // Reed-Solomon: kirli ya da kapalı kareleri onarır
  const n = b.length, sen = () => { const S = []; let v = 0; for (let i = 0; i < ec; i++) { let s = 0; for (let j = 0; j < n; j++) s = mul(s, U[i]) ^ b[j]; S.push(s); v |= s; } return v ? S : null; }, S = sen(); if (!S) return true; let C = [1], B = [1], L = 0, m = 1, bb = 1;
  for (let i = 0; i < ec; i++) { let d = S[i]; for (let j = 1; j <= L; j++) d ^= mul(C[j] || 0, S[i - j]); if (!d) { m++; continue; } const T = C.slice(), k = mul(d, ters(bb)); while (C.length < B.length + m) C.push(0); for (let j = 0; j < B.length; j++) C[j + m] ^= mul(k, B[j]); if (2 * L <= i) { L = i + 1 - L; B = T; bb = d; m = 1; } else m++; } if (L > ec >> 1) return false;
  const yer = []; for (let i = 0; i < n; i++) { const x = U[(255 - i) % 255]; let s = 0; for (let j = C.length - 1; j >= 0; j--) s = mul(s, x) ^ C[j]; if (!s) yer.push(i); } if (yer.length !== L) return false; const O = new Array(ec).fill(0); for (let i = 0; i < ec; i++) for (let j = 0; j <= i && j < C.length; j++) O[i] ^= mul(S[i - j], C[j]);
  for (const i of yer) { const x = U[(255 - i) % 255]; let o = 0, p = 0, u = 1; for (let j = ec - 1; j >= 0; j--) o = mul(o, x) ^ O[j]; for (let j = 1; j < C.length; j += 2) { p ^= mul(C[j], u); u = mul(u, mul(x, x)); } if (!p) return false; b[n - 1 - i] ^= mul(mul(o, ters(p)), U[i]); } return !sen();
}
function metinCoz(b, v) {
  let i = 0; const bit = n => { let r = 0; while (n--) { r = r * 2 + ((b[i >> 3] ?? 0) >> 7 - (i & 7) & 1); i++; } return r; }, son = b.length * 8, AL = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ $%*+-./:'; let s = '', byt = []; const bas = () => { if (byt.length) { s += new TextDecoder().decode(Uint8Array.from(byt)); byt = []; } }, g = v < 10 ? 0 : v < 27 ? 1 : 2;
  while (son - i >= 4) { const m = bit(4); if (!m) break; if (m === 4) { let n = bit([8, 16, 16][g]); if (n * 8 > son - i) return null; while (n--) byt.push(bit(8)); } else if (m === 1) { bas(); let n = bit([10, 12, 14][g]); while (n > 0) { const k = Math.min(3, n), x = String(bit([0, 4, 7, 10][k])); if (x.length > k || i > son) return null; s += x.padStart(k, '0'); n -= k; } } else if (m === 2) { bas(); let n = bit([9, 11, 13][g]); while (n > 0) { if (i > son) return null; if (n > 1) { const x = bit(11); if (x > 2024) return null; s += AL[x / 45 | 0] + AL[x % 45]; n -= 2; } else { const x = bit(6); if (x > 44) return null; s += AL[x]; n--; } } } else if (m === 7) { const x = bit(8); if (x >= 192) bit(16); else if (x >= 128) bit(8); } else if (m === 5 || m === 9) { if (m === 9) bit(8); } else return null; } bas(); return s;
}
/* g: gri tonlu piksel (0-255). Bulunan metni ya da null döndürür */
export function qrOku(g, w, h) {
  if (w < 24 || h < 24) return null; const bak = b => {
    const l = gozler(b, w, h), iyi = l.filter(p => p.n > 1), A = (iyi.length > 2 ? iyi : l).slice(0, 13), U3 = []; for (let i = 0; i < A.length; i++) for (let j = i + 1; j < A.length; j++) for (let k = j + 1; k < A.length; k++) { const t = [A[i], A[j], A[k]], m = t.map(p => p.m), mb = Math.max(...m), mk = Math.min(...m); if (mb > mk * 2.1) continue; const [x, y, z] = [uz(t[0], t[1]), uz(t[0], t[2]), uz(t[1], t[2])].sort((p, q) => p - q), o = (m[0] + m[1] + m[2]) / 3; if (x < o * 11 || y > x * 2.1 || z > o * 260) continue; U3.push([Math.abs(z * z - x * x - y * y) / (z * z) * 1.6 + (y - x) / y + (mb - mk) / mb, t]); }
    U3.sort((p, q) => p[0] - q[0]); for (const [c, t] of U3.slice(0, 5)) { if (c > 1.7) break; const s = dene(b, w, h, t); if (s) return s; } return null;
  }; const b = ikiliBolge(g, w, h); let s = bak(b); if (s) return s; s = bak(ikiliTek(g, w, h)); if (s) return s; return bak(b.map(x => x ^ 1));
}
export const griYap = (d, n) => { const g = new Uint8Array(n); for (let i = 0, j = 0; i < n; i++, j += 4) g[i] = d[j] * 77 + d[j + 1] * 150 + d[j + 2] * 29 >> 8; return g; };
/* Seçilmiş bir resimde arar: önce küçük, sonra büyük ölçülerde */
export function qrResim(img, W, H) {
  const c = document.createElement('canvas'), x = c.getContext('2d', { willReadFrequently: true }); for (const en of [720, 1200, 420, 1800]) { const k = Math.min(1, en / Math.max(W, H)); c.width = Math.round(W * k); c.height = Math.round(H * k); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height); const s = qrOku(griYap(x.getImageData(0, 0, c.width, c.height).data, c.width * c.height), c.width, c.height); if (s) return s; } return null;
}
