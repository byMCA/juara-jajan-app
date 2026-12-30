// Açılış, gezinme, dokunma dağıtıcısı, oturum, tema ve dil
import { S, KOK, depo, istek, al, oturumDusunce, unut } from './api.js';
import { h, D, ik, $, t, EYLEM, yaprakKapat, hataTost, benYaz, galeriKay } from './ortak.js';
import { katalogKur } from './cekirdek.js';
import * as E from './ekranlar.js';
import * as A from './akis.js';
import * as F from './etkinlik.js';
import * as Y from './ayar.js';
import * as P from './peta.js';
import * as T from './teman.js';
export const SURUM = '1.0.0';

const ROTA = [[/^\/$/, E.beranda], [/^\/jelajah$/, E.jelajah], [/^\/liga$/, E.liga], [/^\/profil$/, E.profil], [/^\/kategori\/([\w-]+)$/, E.kategori], [/^\/papan\/([\w-]+)$/, E.papan], [/^\/radar$/, E.radar], [/^\/peta$/, P.peta], [/^\/peta\/(\d+)$/, P.peta], [/^\/cari$/, E.cari], [/^\/yer\/(\d+)$/, E.yer], [/^\/jajan\/(\d+)$/, E.jajan], [/^\/u\/([a-z0-9._]+)(?:\?k=([\w-]+))?$/, E.kisi], [/^\/u\/([a-z0-9._]+)\/rak\/([\w-]+)$/, E.raf], [/^\/catat$/, A.catat], [/^\/duel$/, A.duel], [/^\/festival$/, F.festival], [/^\/acara-baru\/([\w-]+)$/, F.acaraKur], [/^\/a\/(\w+)$/, F.acara, 1], [/^\/bildirim$/, Y.bildirim], [/^\/foto-sumber$/, Y.fotoSumber], [/^\/teman$/, T.teman], [/^\/tambah-teman$/, T.tambah], [/^\/qr$/, T.qrku], [/^\/pindai$/, T.pindai], [/^\/atur$/, Y.atur], [/^\/profil-duzen$/, Y.profilDuzen], [/^\/klaim\/(\d+)$/, Y.klaim], [/^\/masuk$/, A.giris, 1]];
const SEKME = ['/', '/jelajah', '/liga', '/profil'], yigin = [], uyg = $('#uygulama');
const kaydet = (metot, yol) => { try { history[metot]({ n: yigin.length }, '', location.pathname.startsWith('/a/') || location.pathname.startsWith('/u/') ? '/#' + yol : '#' + yol); } catch { /* gömülü sayfada geçmiş kapalı olabilir */ } };

/* Ekran kapanırken kamera ve harita gibi açık kaynaklar da bırakılır */
const kaldir = x => { if (!x?.el) return; x.el._gizle?.(); x.el._sil?.(); x.el.remove(); x.el = null; };

export function git(yol, { degis = false } = {}) {
  if (!yol) return; const r = ROTA.find(([re]) => re.test(yol)); if (!r) return; if (!S.ben && !r[2]) { S.donus = yol; yol = '/masuk'; }
  const u = yigin.at(-1); if (u?.yol === yol) return; const sek = SEKME.includes(yol);
  if (sek) { while (yigin.length) kaldir(yigin.pop()); if (yol !== '/') yigin.push({ yol: '/' }); } else if (degis) kaldir(yigin.pop()); else if (u?.el) u.kay = u.el.scrollTop;
  yigin.push({ yol }); goster(sek || degis ? 0 : 1); kaydet(sek || degis || yigin.length === 1 ? 'replaceState' : 'pushState', yol);
}
let bekleyen; const geriYap = () => { if (yigin.length < 2) return; const e = yigin.pop(); goster(-1); kaldir(e); };
export function geri() { if (yigin.length < 2) { if (S.ben && yigin[0]?.yol !== '/') { while (yigin.length) kaldir(yigin.pop()); git('/'); } return; } if (SEKME.includes(yigin.at(-1).yol)) return geriYap(); clearTimeout(bekleyen); bekleyen = setTimeout(geriYap, 140); try { history.back(); } catch { clearTimeout(bekleyen); geriYap(); } }
addEventListener('popstate', () => { clearTimeout(bekleyen); yaprakKapat(); geriYap(); });

function goster(yon) {
  yaprakKapat(); const x = yigin.at(-1), [re, f] = ROTA.find(([r]) => r.test(x.yol)); const yeni = !x.el;
  if (yeni) { x.el = document.createElement('div'); x.el.className = 'ekran'; if (SEKME.includes(x.yol)) x.el.dataset.kok = 1; uyg.prepend(x.el); }
  for (const e of uyg.querySelectorAll(':scope > .ekran')) if (e.hidden !== (e !== x.el)) { e.hidden = e !== x.el; if (e.hidden) e._gizle?.(); }
  $('.sekme').hidden = !SEKME.includes(x.yol); for (const b of document.querySelectorAll('.sekme [data-y]')) { b.classList.toggle('a', b.dataset.y === x.yol); if (b.dataset.y === x.yol) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); }
  if (yeni) f(x.el, ...x.yol.match(re).slice(1)); else { x.el.scrollTop = x.kay || 0; x.el._tazele?.(true); }
  if (yon && !matchMedia('(prefers-reduced-motion: reduce)').matches) x.el.animate([{ transform: `translateX(${yon * 18}%)`, opacity: .3 }, { transform: 'none', opacity: 1 }], { duration: 230, easing: 'cubic-bezier(.2,.9,.3,1)' });
}
const yenidenCiz = () => { sekmeCiz(); for (const x of yigin) kaldir(x); if (yigin.length) goster(0); };
function sekmeCiz() { $('.sekme').innerHTML = h`${[['/', 'rumah', 'beranda'], ['/jelajah', 'jelajah', 'jelajah']].map(([y, i, k]) => h`<button data-e="git" data-y="${y}">${ik(i)}${t(k)}</button>`)}<button class="ekle" data-e="git" data-g="/catat" aria-label="${t('catat')}">${ik('kamera')}</button>${[['/liga', 'piala', 'liga'], ['/profil', 'orang', 'profil']].map(([y, i, k]) => h`<button data-e="git" data-y="${y}">${ik(i)}${t(k)}</button>`)}`; }

/* ---- dokunma ve yazma tek yerden dağıtılır ---- */
const kap = e => e.closest('.perde') || e.closest('.ekran');
uyg.addEventListener('click', o => { const b = o.target.closest('[data-e]'); if (!b || b.disabled) return; const ad = b.dataset.e, k = kap(b), f = k?._e?.[ad] || (k?.classList.contains('perde') ? null : k?._e?.[ad]) || EYLEM[ad]; if (f) { o.stopPropagation(); Promise.resolve(f(b, o)).catch(hataTost); } });
uyg.addEventListener('input', o => { const i = o.target, ad = i.dataset?.i; if (ad) kap(i)?._i?.[ad]?.(i.value, i); });
uyg.addEventListener('keydown', o => { if (o.key === 'Escape') yaprakKapat(); if (o.key === 'Enter' && o.target.tagName === 'INPUT') { o.target.blur(); const k = kap(o.target), b = o.target.parentElement?.querySelector?.('button[data-e=bekle]'); if (b) b.click(); else k && 0; } });
uyg.addEventListener('scroll', o => { if (o.target.classList?.contains('galeri')) galeriKay(o.target); }, { capture: true, passive: true });
uyg.addEventListener('focusin', o => { if (/INPUT|TEXTAREA/.test(o.target.tagName)) setTimeout(() => o.target.scrollIntoView?.({ block: 'center', behavior: 'smooth' }), 280); });
Object.assign(EYLEM, { belge: b => E.belgeAc(b.dataset.y), git: b => git(b.dataset.g || b.dataset.y), geri, pasang: E.pasang, yarim: b => A.yarim(+b.dataset.id), yenile: b => { const k = kap(b); (k._yenile || (() => goster(0)))(); }, kart: b => A.kart(+b.dataset.id) });

/* ---- oturum, dil, görünüm ---- */
export function girildi(ben, yeni) { benYaz(ben); S.kota = ben.kota.id; if (ben.dil && ben.dil !== S.dil) { S.dil = ben.dil; depo.koy('dil', ben.dil); } sekmeCiz(); while (yigin.length) kaldir(yigin.pop()); const y = S.donus; S.donus = null; git('/'); if (y && y !== '/') git(y); if (yeni) setTimeout(() => { if (E.iphone() && !E.kurulu() && !S.demo) E.pasang(); }, 900); }
export function cikildi() { S.ben = null; S.sonra = null; depo.sil(); unut(); while (yigin.length) kaldir(yigin.pop()); git('/masuk'); }
export function dilSec(d, sessiz) { S.dil = d; depo.koy('dil', d); document.documentElement.lang = d; if (S.ben) istek('PATCH', '/ben', { dil: d }).catch(() => { }); sekmeCiz(); if (!sessiz) { const u = yigin.at(-1); for (const x of yigin) if (x !== u) kaldir(x); } }
export function temaSec(n) { // 0 telefonla aynı, 1 açık, 2 koyu; önizlemede gösteren sayfanın teması (data-theme) geçerli
  S.tema = n; depo.koy('tema', n); const k = document.documentElement, dis = k.dataset.theme, koyu = n === 2 || (!n && (dis ? dis === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches));
  k.dataset.tema = koyu ? 'koyu' : 'acik'; $('meta[name=theme-color]')?.setAttribute('content', koyu ? '#100D12' : '#F4F3F5');
}
matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', () => temaSec(S.tema));
oturumDusunce(() => cikildi());

/* ---- açılış ---- */
/* Katalog büyük: saklı kopyayla hemen açılır, yenisi arkadan iner. İnternet yokken de uygulama açılabilsin diye saklanır. */
async function katalogAl() {
  const tazele = async () => { const r = await fetch('/api/katalog'); if (!r.ok) throw new Error('katalog'); try { await (await caches.open('jj-katalog')).put('/_katalog', r.clone()); } catch { /* depo kapalı olabilir */ } return r.json(); };
  try { const e = await caches.match('/_katalog'); if (e) { tazele().catch(() => { }); return e.json(); } } catch { /* */ }
  return tazele();
}
const json = y => fetch(new URL(y, KOK)).then(r => { if (!r.ok) throw new Error(y); return r.json(); });
export async function basla(demo, yerel) {
  S.dil = depo.al('dil') || 'id'; temaSec(+depo.al('tema') || 0); document.documentElement.lang = S.dil;
  if (demo) { S.demo = demo; D.marka = demo.marka; D.metin = demo.metin; katalogKur(demo.katalog); } else if (yerel) { const [m, x] = await Promise.all([json('veri/marka.json'), json('veri/metin.json')]); S.yerel = yerel; D.marka = m; D.metin = x; katalogKur(yerel.katalog); } else { const [m, x, k] = await Promise.all([json('veri/marka.json'), json('veri/metin.json'), katalogAl()]); D.marka = m; D.metin = x; katalogKur(k); }
  sekmeCiz(); $('#acilis')?.remove(); const ilk = location.hash.length > 1 ? location.hash.slice(1) : /^\/(a|u)\//.test(location.pathname) ? location.pathname + (/^\?k=[\w-]+$/.test(location.search) ? location.search : '') : '/';
  if (demo) { new MutationObserver(() => temaSec(S.tema)).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); benYaz(demo.ben()); S.kota = S.ben.kota.id; const y = demo.ilk && demo.ilk !== '/' ? demo.ilk : ROTA.some(([re]) => re.test(ilk)) ? ilk : '/'; git('/'); if (y !== '/' && y !== '/masuk') git(y); return; }
  try { benYaz(await istek('GET', '/ben')); S.kota = S.ben.kota.id; if (S.ben.dil && S.ben.dil !== S.dil) { S.dil = S.ben.dil; depo.koy('dil', S.dil); sekmeCiz(); } } catch (e) { if (e.kod === 'jaringan' && !S.yerel) { const r = await caches.match('/_v/beranda').then(x => x?.json()).catch(() => null); if (r) { benYaz(r.ben); S.kota = r.ben.kota.id; S.cevrimdisi = true; } } }
  const acik = ROTA.find(([re]) => re.test(ilk)); if (S.ben) { git('/'); if (ilk !== '/' && acik && ilk !== '/masuk') git(ilk); } else { S.donus = ilk !== '/' && !/^\/masuk/.test(ilk) ? ilk : null; git(acik?.[2] ? ilk : '/masuk'); if (acik?.[2]) S.donus = null; }
  if ('serviceWorker' in navigator) navigator.serviceWorker.register(S.yerel ? new URL('sw.js', KOK) : '/sw.js').catch(() => { }); addEventListener('beforeinstallprompt', e => { e.preventDefault(); S.kurTeklif = e; }); navigator.serviceWorker?.addEventListener('message', e => { if (e.data?.git && S.ben) git(e.data.git); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) yigin.at(-1)?.el?._tazele?.(); }); addEventListener('online', () => yigin.at(-1)?.el?._yenile?.());
}
export { yenidenCiz };
