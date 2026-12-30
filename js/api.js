// API bağlantısı. Çevrimdışıyken son görülen yanıtlar gösterilir. Demo modunda hiçbir istek dışarı çıkmaz.
export const KOK = new URL('../', import.meta.url);
export const S = { ben: null, dil: 'id', tema: 0, kota: '', konum: null, demo: null, yerel: null, cevrimdisi: false, sonra: null };
export class Hata extends Error { constructor(kod, durum = 0, ek = {}) { super(kod); this.kod = kod; this.durum = durum; this.ek = ek; } }

/* Tarayıcı deposu her yerde açık olmayabilir (gizli sekme, gömülü sayfa) */
export const depo = {
  al(k) { try { return localStorage.getItem('jj_' + k); } catch { return null; } },
  koy(k, v) { try { v == null ? localStorage.removeItem('jj_' + k) : localStorage.setItem('jj_' + k, v); } catch { /* yer yok ya da kapalı */ } },
  sil() { try { for (const k of Object.keys(localStorage)) if (k.startsWith('jj_') && !['jj_dil', 'jj_tema', 'jj_cihaz', 'jj_ulke'].includes(k)) localStorage.removeItem(k); } catch { /* */ } },
};
const cihaz = depo.al('cihaz') || (() => { const x = globalThis.crypto?.randomUUID?.() || 'w' + Math.random().toString(36).slice(2) + Date.now().toString(36); depo.koy('cihaz', x); return x; })();
const bellek = new Map(), VERI = 'jj-veri';
let dustu = () => { }; export const oturumDusunce = f => { dustu = f; };

export async function istek(metot, yol, govde, ek = {}) {
  const ic = S.demo || S.yerel; if (ic) return ic.istek(metot, yol, govde);
  let r; const form = govde instanceof FormData;
  try {
    r = await fetch('/api' + yol, { method: metot, credentials: 'same-origin', headers: { 'X-JJ': 'web', 'X-Cihaz': cihaz, ...(govde && !form ? { 'Content-Type': 'application/json' } : {}), ...ek }, body: govde ? (form ? govde : JSON.stringify(govde)) : undefined });
  } catch { throw new Hata('jaringan'); }
  const v = await r.json().catch(() => ({}));
  if (!r.ok) { if (v.hata === 'masuk_dulu' && S.ben) dustu(); throw new Hata(v.hata || 'server', r.status, v); }
  return v;
}
export const gonder = (yol, govde = {}, ek) => istek('POST', yol, govde, ek);
/* GET: yanıt hem bellekte hem diskte saklanır */
export async function al(yol, ek) {
  try { const v = await istek('GET', yol, undefined, ek); S.cevrimdisi = false; bellek.set(yol, v); if (bellek.size > 90) bellek.delete(bellek.keys().next().value); if (!S.demo && !S.yerel && S.ben) globalThis.caches?.open(VERI).then(c => c.put('/_v' + yol, new Response(JSON.stringify(v)))).catch(() => { }); return v; } catch (e) { if (e.kod === 'jaringan') S.cevrimdisi = true; throw e; }
}
export async function eski(yol) { if (bellek.has(yol)) return bellek.get(yol); if (S.demo || S.yerel) return null; try { const r = await caches.match('/_v' + yol); return r ? await r.json() : null; } catch { return null; } }
export const unut = () => { bellek.clear(); try { caches.delete(VERI); caches.delete('jj-peta'); } catch { /* */ } };

export async function fotoYukle(f, tur, canli) {
  const ic = S.demo || S.yerel; if (ic) return ic.foto(f, tur);
  const d = new FormData(); d.append('tur', tur); d.append('langsung', canli ? '1' : '0'); d.append('foto', f.buyuk, 'foto.jpg'); d.append('kucuk', f.kucuk, 'kucuk.jpg'); return istek('POST', '/foto', d);
}
/* Seçilen fotoğrafı döndürür, küçültür, yeniden sıkıştırır: konum gibi gizli bilgiler (EXIF) silinir */
export async function fotoHazirla(dosya) {
  const url = URL.createObjectURL(dosya);
  try {
    const i = new Image(); i.decoding = 'async'; await new Promise((ok, no) => { i.onload = ok; i.onerror = () => no(new Hata('foto_rusak')); i.src = url; });
    if (Math.min(i.naturalWidth, i.naturalHeight) < 300) throw new Hata('foto_kecil');
    const ciz = async (en, q) => { const k = Math.min(1, en / Math.max(i.naturalWidth, i.naturalHeight)), c = document.createElement('canvas'); c.width = Math.round(i.naturalWidth * k); c.height = Math.round(i.naturalHeight * k); const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.imageSmoothingQuality = 'high'; x.drawImage(i, 0, 0, c.width, c.height); const b = await new Promise(ok => c.toBlob(ok, 'image/jpeg', q)); c.width = c.height = 0; if (!b) throw new Hata('foto_rusak'); return b; };
    const buyuk = await ciz(1280, .84), kucuk = await ciz(400, .78); return { buyuk, kucuk, onizleme: URL.createObjectURL(buyuk) };
  } finally { URL.revokeObjectURL(url); }
}
export const konumAl = () => S.demo ? Promise.resolve(S.konum = S.demo.konum) : new Promise(ok => { if (!navigator.geolocation) return ok(null); navigator.geolocation.getCurrentPosition(p => ok(S.konum = { lat: p.coords.latitude, lng: p.coords.longitude }), e => { S.konumHata = e.code; ok(null); }, { enableHighAccuracy: true, timeout: 9000, maximumAge: 60000 }); });
