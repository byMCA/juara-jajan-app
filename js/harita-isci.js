// Harita motorunu ayrı iş parçacığında çalıştırır: karo çözme ve çizme parmağın altındaki kaydırmayı yavaşlatmaz
import { Motor } from './harita-cekirdek.js';
let m = null, bekleyen = null;
self.onmessage = async e => {
  const v = e.data;
  if (v.t === 'ciz') { if (m) m.goster(v.m); else bekleyen = v.m; return; }
  if (v.t === 'dur') { bekleyen = null; m?.dur(); return; } if (v.t !== 'kur') return; let karoGetir; if (v.demo) try { karoGetir = (await import(v.kok + 'demo/karo.js')).karo; } catch { return self.postMessage({ t: 'olmadi' }); }
  m = new Motor({ stil: v.stil, karo: v.karo, karoGetir, tuval: (w, h) => new OffscreenCanvas(w, h), yolla: r => { if (!r.tuval) return self.postMessage(r); const b = r.tuval.transferToImageBitmap(); delete r.tuval; self.postMessage({ ...r, b }, [b]); } }); self.postMessage({ t: 'hazir' }); if (bekleyen) m.goster(bekleyen);
  try { const f = [new FontFace('jjs', `url(${v.kok}yazi/vitrin.woff)`), new FontFace('jjd', `url(${v.kok}yazi/dmsans_medium.woff)`)]; for (const x of f) { await x.load(); self.fonts.add(x); } m.yaziTipi = ['jjs', 'jjd']; m.tekrar(); } catch { /* telefonun kendi yazı tipi yeter */ }
};
