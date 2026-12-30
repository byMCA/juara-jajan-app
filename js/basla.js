// Giriş noktası. ?demo ya da <html data-demo> ile örnek veriyle; <html data-yerel> ile örnek verisiz, kayıtları bu telefonda tutarak sunucusuz açılır.
import { basla } from './ana.js';
import { KOK } from './api.js';
const demo = document.documentElement.dataset.demo !== undefined || new URLSearchParams(location.search).has('demo');
const hata = e => { console.error(e); const a = document.getElementById('acilis'); if (a) a.innerHTML = '<b>Juara Jajan</b><p style="margin:0">Belum bisa tersambung. Cek internetmu.</p><button class="btn altin kisa" id="tekrar">Coba lagi</button>'; document.getElementById('tekrar')?.addEventListener('click', () => location.reload()); };
if (document.documentElement.dataset.yerel !== undefined) import(new URL('yerel/yerel.js', KOK).href).then(m => m.kur()).then(y => basla(null, y)).catch(hata); else if (demo) import(new URL('demo/demo.js', KOK).href).then(m => m.kur()).then(basla).catch(hata); else basla().catch(hata);
/* Yeni sürüm arkada hazırlandıysa, uygulamaya dönüldüğünde yenilenir; yarım kalmış bir kayıt varken asla */
let yeni = false; const vardi = !!navigator.serviceWorker?.controller;
navigator.serviceWorker?.addEventListener('controllerchange', () => { yeni = vardi; });
document.addEventListener('visibilitychange', () => { if (yeni && document.hidden && !/catat|acara-baru|klaim|masuk/.test(location.hash)) location.reload(); });
