// Sunucusuz sürüm (iPhone web): motor.js'i çalıştırır, kayıtları ve fotoğrafları bu telefonun IndexedDB deposunda tutar. Hiçbir şey dışarı gönderilmez.
import './motor.js';
import { KOK, Hata } from '../js/api.js';
const sor = r => new Promise((ok, no) => { r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
function ac() { const r = indexedDB.open('jj-yerel', 1); r.onupgradeneeded = () => { r.result.createObjectStore('durum'); r.result.createObjectStore('foto'); }; return sor(r); }
const bitti = t => new Promise((ok, no) => { t.oncomplete = () => ok(); t.onerror = t.onabort = () => no(t.error); });
export async function kur() {
  const [v, db] = await Promise.all([fetch(new URL('yerel/veri.json', KOK)).then(r => { if (!r.ok) throw new Error('veri'); return r.json(); }), ac()]);
  const t0 = db.transaction(['durum', 'foto']), [durum, adlar, resimler] = await Promise.all([sor(t0.objectStore('durum').get('d')), sor(t0.objectStore('foto').getAllKeys()), sor(t0.objectStore('foto').getAll())]);
  const adres = new Map(adlar.map((a, i) => [a, URL.createObjectURL(new Blob([resimler[i]], { type: 'image/jpeg' }))])), is = { durum: null, sil: [], hepsi: false };
  const birak = a => { const u = adres.get(a); if (u) URL.revokeObjectURL(u); adres.delete(a); };
  const m = new globalThis.JJMotor({ katalog: v.katalog, festival: v.festival, sumber: v.sumber, durum: durum ? JSON.parse(durum) : null, kaydet: s => { is.durum = s; }, fotoSil: k => is.sil.push(k), hepsiniSil: () => { is.hepsi = true; } });
  /* Yanıt, kayıt telefona gerçekten yazıldıktan sonra döner */
  const yaz = async () => {
    if (is.durum === null) return; const d = is.durum, sil = is.sil.flatMap(k => [k, k + '-k']), hepsi = is.hepsi; is.durum = null; is.sil = []; is.hepsi = false;
    const t = db.transaction(['durum', 'foto'], 'readwrite'); t.objectStore('durum').put(d, 'd'); if (hepsi) t.objectStore('foto').clear(); else sil.forEach(k => t.objectStore('foto').delete(k)); await bitti(t); (hepsi ? [...adres.keys()] : sil).forEach(birak);
  };
  /* Bağlanmadan kalan fotoğraflar (yarıda bırakılan kayıtlar) açılışta temizlenir */
  const kullanilan = durum || '', bosta = adlar.filter(a => !kullanilan.includes('"' + a.replace(/-k$/, '') + '"')); if (bosta.length) { const t = db.transaction('foto', 'readwrite'); bosta.forEach(k => { t.objectStore('foto').delete(k); birak(k); }); await bitti(t).catch(() => { }); }
  navigator.storage?.persist?.().catch(() => { });
  return {
    katalog: v.katalog, adres: y => adres.get(y.slice(6)) || '',
    async istek(metot, yol, b) { let r; try { r = m.istek(metot, yol, b); } catch (e) { if (e.kod) throw new Hata(e.kod, e.durum, e.ek); throw e; } try { await yaz(); } catch (e) { console.error(e); throw new Hata('server', 500); } return r; },
    async foto(f) { const kod = Array.from(crypto.getRandomValues(new Uint8Array(12)), x => x.toString(16).padStart(2, '0')).join(''), b = await f.buyuk.arrayBuffer(), k = await f.kucuk.arrayBuffer(), t = db.transaction('foto', 'readwrite'); t.objectStore('foto').put(b, kod); t.objectStore('foto').put(k, kod + '-k'); await bitti(t); adres.set(kod, URL.createObjectURL(f.buyuk)); adres.set(kod + '-k', URL.createObjectURL(f.kucuk)); return { kod, url: 'lokal:' + kod, kucuk: 'lokal:' + kod + '-k', mirip: false }; },
  };
}
