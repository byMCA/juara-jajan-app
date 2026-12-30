// Arayüz çekirdeği: güvenli şablon (h), çizimler, simgeler, küçük parçalar. Harici kütüphane yok.
class Ham { constructor(s) { this.s = s } toString() { return this.s } }
const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const esc = s => String(s).replace(/[&<>"']/g, c => ESC[c]);
const kac = v => v == null || v === false || v === true ? '' : v instanceof Ham ? v.s : Array.isArray(v) ? v.map(kac).join('') : esc(v);
/* h`<b>${ad}</b>`: içine konan her metin otomatik kaçırılır; yalnız h ve ham çıktısı olduğu gibi girer */
export const h = (p, ...v) => new Ham(p.reduce((a, s, i) => a + s + (i < v.length ? kac(v[i]) : ''), ''));
export const ham = s => new Ham(s);

export const D = { marka: null, katalog: null, aile: new Map(), yemek: new Map(), kategori: new Map() };
export function katalogKur(k) { D.katalog = k; D.aile = new Map(k.aileler.map(a => [a.id, a])); D.yemek = new Map(k.yemekler.map(y => [y.id, y])); D.kategori = new Map(k.kategoriler.map(c => [c.id, c])); }

let no = 0; const y1 = v => Math.round(v * 10) / 10;
export function cz(sekil, boy = 64, { kesim = true, yuz = true, cls = '' } = {}) {
  if (!sekil) return ham(''); if (!yuz) sekil = sekil.filter(s => !s.y);
  const id = 'z' + (no++), tt = s => s.t ? ` transform="rotate(${s.t.map(y1).join(' ')})"` : ''; let defs = '';
  const ic = sekil.map((s, i) => { let f = s.f || 'none'; if (f.includes('|')) { const [a, b] = f.split('|'); defs += `<linearGradient id="${id}_${i}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${esc(a)}"/><stop offset="1" stop-color="${esc(b)}"/></linearGradient>`; f = `url(#${id}_${i})`; } return `<path d="${esc(s.d)}" fill="${esc(f)}"${s.o != null ? ` opacity="${+s.o}"` : ''}${s.s ? ` stroke="${esc(s.s)}" stroke-width="${+s.w}" stroke-linecap="round" stroke-linejoin="round"` : ''}${tt(s)}/>`; }).join('');
  const alt = kesim ? sekil.filter(s => s.k).map(s => `<path d="${esc(s.d)}"${tt(s)}${s.f ? '' : ' fill="none"'} stroke-width="${y1(6 + (s.f ? 0 : s.w))}"/>`).join('') : '';
  return ham(`<svg class="cz ${cls}" aria-hidden="true" viewBox="-6 -6 112 112" width="${+boy}" height="${+boy}"><defs>${defs}</defs>${alt ? `<g fill="#fff" stroke="#fff" stroke-linejoin="round" stroke-linecap="round"${boy > 40 ? ' style="filter:drop-shadow(0 2px 2.5px rgba(74,16,48,.24))"' : ''}>${alt}</g>` : ''}${ic}</svg>`);
}
/* ---- katalog fotoğrafları ----
   Yemeğin kendi fotoğrafı varsa o; yoksa yalnız çeşitleri birbirine benzeyen ailelerde aile kapağı; ötekilerde çıkartma çizilir.
   foto: 1 = uygulamayla gelen resim, "/foto/..." = panelden onaylanan resim. k: küçük boy */
export const fotoAdres = (id, k = 1) => { const f = D.yemek.get(id)?.foto; return !f ? '' : f === 1 ? `/makanan/${id}${k ? '-k' : ''}.jpg?v=${D.katalog.fv || 0}` : f + (k ? '-k' : '') + '.jpg'; };
export const yemekFotoId = (id, aile) => { const y = D.yemek.get(id); if (y?.foto) return id; const a = D.aile.get(y?.aile || aile); return a?.ortak && a.foto ? a.foto : ''; };
export const ik = (ad, cls = '') => ham(`<svg class="ik ${cls}" aria-hidden="true" viewBox="0 0 24 24">${(D.marka.ikon[ad] || []).map(d => `<path d="${d}"/>`).join('')}</svg>`);
/* Yemek türünün resmi: her yerde aynı fotoğraf. adres: önizlemede yol çevirisi için ortak.js kurar */
let adres = y => y; export const adresKur = f => { adres = f; };
export const cizim = (aile, boy = 64) => { const f = D.aile.get(aile)?.foto, s = `width:${+boy}px;height:${+boy}px;border-radius:${Math.round(boy * .27)}px`; return f ? h`<img class="yf" src="${adres(fotoAdres(f, 1))}" style="${s}" alt="" loading="lazy" decoding="async">` : h`<span class="yf bosyf" style="${s}">${ik('piring')}</span>`; };

/* Yıldızlar: puan 1-5. Ortalama tek ondalıkla yazılır (Endonezce ve Türkçede virgülle) */
const virgul = s => typeof document !== 'undefined' && document.documentElement.lang === 'en' ? s : s.replace('.', ',');
export const puan = p => p == null ? '–' : virgul((Math.round(p * 10) / 10).toFixed(1));
export const YILDIZ = 'M12 2.6l2.75 5.92 6.45.83-4.75 4.45 1.22 6.42L12 17.08l-5.67 3.14 1.22-6.42L2.8 9.35l6.45-.83Z';
export const yildizIk = (boy = 18, cls = '') => ham(`<svg class="ys ${cls}" aria-hidden="true" viewBox="0 0 24 24" width="${boy}" height="${boy}"><path d="${YILDIZ}"/></svg>`);
const serit5 = b => `<svg aria-hidden="true" viewBox="0 0 128 24" width="${b * 128 / 24}" height="${b}">${[0, 1, 2, 3, 4].map(i => `<path transform="translate(${i * 26} 0)" d="${YILDIZ}"/>`).join('')}</svg>`;
/* Beş yıldızlık şerit; ortalama 4,6 ise beşinci yıldız yarıdan çok dolar */
export const yildizlar = (p, boy = 18, cls = '') => { const g = boy * 128 / 24, tam = Math.floor(p || 0), en = p ? (tam * 26 + (p - tam) * 24) / 24 * boy : 0; return ham(`<span class="yl ${cls}" role="img" aria-label="${p == null ? '–' : puan(p)} / 5" style="width:${g}px;height:${boy}px">${serit5(boy)}<i style="width:${en}px">${serit5(boy)}</i></span>`); };
/* Kısa biçim: yıldız ve sayı */
export const puanEt = (p, cls = '') => h`<span class="pe ${cls}">${yildizIk(cls.includes('b') ? 22 : 16)}${puan(p)}</span>`;
export const gel = () => ham('<i class="gel" aria-hidden="true"></i>');
export const AVA_RENK = ['#A5123F', '#C08A3A', '#2F7A5C', '#6A55A6', '#2F7691', '#B4562C', '#8C3F6E', '#6F6673'];
export const ava = (k, boy = 38) => { const a = k?.avatar || {}; return h`<span class="ava" style="width:${boy}px;height:${boy}px;--ar:${AVA_RENK[a.r] || AVA_RENK[0]}">${cizim(D.aile.has(a.c) ? a.c : 'klepon', boy)}</span>`; };
export const halka = (oran, ikon) => { const c = 2 * Math.PI * 17; return h`<span class="halka${oran >= 1 ? ' t' : ''}">${ham(`<svg class="c" viewBox="0 0 40 40"><circle cx="20" cy="20" r="17"/>${oran > 0 ? `<circle cx="20" cy="20" r="17" stroke-dasharray="${y1(c * Math.min(1, oran))} 200"/>` : ''}</svg>`)}${ik(oran >= 1 ? 'cek' : ikon, 'kucuk')}</span>`; };
