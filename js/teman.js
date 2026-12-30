// Arkadaşlar: arama, istekler, öneriler; QR kodum; kamerayla ya da resimden QR okuma
import { S, al, gonder, istek } from './api.js';
import { h, ham, D, cz, ik, ava, amblem, rutbeAd, $, t, hataMetni, hataTost, tost, onaySor, bos, sayfa, geriBar, yuvar, baslik, kisiSatir, takipBtn, iskelet, titret, serit } from './ortak.js';
import { paylas } from './ekranlar.js';
import { git } from './ana.js';
import { qrYap, qrYol, qrOku, qrResim, griYap } from './qr.js';
const ust = 'padding-top:calc(12px + var(--us))';

/* Neden önerildiğini söyler: seni takip ediyor, ortak arkadaş ya da aynı şehir */
const sebep = k => k.diikuti ? t('teman_ikut_kamu') : k.bersama ? t('teman_bersama', { n: k.bersama }) : k.kota && k.kota === S.ben?.kota?.ad ? t('teman_sekota') : k.kota || '';
const satir = k => kisiSatir(k, takipBtn(k.kadi, k.ikut, 'kisa', { geri: k.diikuti }), sebep(k));
const istekler = l => l.length ? h`<section class="bolum">${baslik(t('teman_minta'), l.length + '')}${l.map(k => kisiSatir(k, h`<button class="btn kisa" data-e="kabul" data-k="1" data-id="${k.kadi}">${t('terima')}</button><button class="yuvar" data-e="kabul" data-k="0" data-id="${k.kadi}" aria-label="${t('tolak')}">${ik('tutup')}</button>`))}</section>` : '';
const kabul = el => async b => { try { await gonder(`/u/${b.dataset.id}/terima`, { terima: b.dataset.k === '1' }); titret(); el._yenile(); } catch (e) { hataTost(e); } };

/* ---------- arkadaş ekle: arama + QR + öneri ---------- */
export function tambah(el) {
  el.classList.add('tam'); let n = 0, q = ''; el._e = { kabul: kabul(el), bagi: () => paylasQr() };
  el.innerHTML = h`<div class="isi" style="${ust}">${geriBar(t('tambah_teman'), yuvar('teman', t('teman_ku'), 'git', '/teman'))}<label class="arama" style="margin-top:8px">${ik('cari')}<input data-i="q" placeholder="${t('teman_cari')}" autocomplete="off" autocapitalize="none" spellcheck="false" enterkeyhint="search"></label><div class="tg"></div></div>`;
  const ic = $('.tg', el), ana = v => h`<div class="ucdugme"><button data-e="git" data-y="/pindai">${ik('pindai')}<b>${t('qr_pindai')}</b></button><button data-e="git" data-y="/qr">${ik('qr')}<b>${t('qr_ku')}</b></button><button data-e="bagi">${ik('bagi')}<b>${t('tautan_bagi')}</b></button></div>${serit()}${istekler(v.minta)}${v.saran.length ? h`<section class="bolum">${baslik(t('teman_kenal'))}${v.saran.map(satir)}</section>` : bos(t('akis_kosong'), t('qr_arahkan'), 'ngiler')}`;
  const kutu = { get scrollTop() { return el.scrollTop; }, set scrollTop(v) { el.scrollTop = v; }, set innerHTML(v) { this._h = String(v); if (q.length < 2) ic.innerHTML = v; }, dataset: { kok: 1 } }, yukle = () => sayfa(kutu, '/orang', ana, { bekle: h`<div style="display:grid;gap:12px;margin-top:16px"><div class="iskelet" style="height:92px"></div><div class="iskelet" style="height:60px"></div><div class="iskelet" style="height:60px"></div></div>` });
  yukle(); el._yenile = () => { if (q.length < 2) return kutu._yenile(); }; el._tazele = z => { if (q.length < 2) kutu._tazele?.(z); };
  el._i = { q: v => { q = v.trim(); const k = ++n; if (q.replace(/^@/, '').length < 2) { q = ''; ic.innerHTML = kutu._h || ''; kutu._yenile?.(); return; } setTimeout(async () => { if (k !== n) return; try { const r = await istek('GET', '/orang?q=' + encodeURIComponent(q)); if (k !== n) return; ic.innerHTML = r.liste.length ? h`<div style="margin-top:10px">${r.liste.map(satir)}</div>` : bos(t('cari_kosong', { n: q })); } catch (e) { if (k === n) hataTost(e); } }, 260); } };
}

/* ---------- arkadaşlarım ---------- */
export function teman(el) {
  el.classList.add('tam'); el._e = { kabul: kabul(el), bagi: () => paylasQr() };
  sayfa(el, '/teman', v => h`<div class="isi" style="${ust}">${geriBar(t('teman_ku'), yuvar('temanbaru', t('tambah_teman'), 'git', '/tambah-teman'))}${serit()}${istekler(v.minta)}${v.ikut.length ? h`<section class="bolum">${baslik(t('mengikuti'), v.ikut.length + '')}${v.ikut.map(k => kisiSatir(k))}</section>` : ''}${v.pengikut.length ? h`<section class="bolum">${baslik(t('teman_ikut_kamu'), v.pengikut.length + '')}${v.pengikut.map(k => kisiSatir(k))}</section>` : ''}${v.ikut.length + v.pengikut.length ? '' : bos(t('akis_kosong'), t('akis_kosong_ket'), 'ngiler', t('tambah_teman'), 'git', '/tambah-teman')}</div>`);
}

/* ---------- QR kodum ---------- */
const adres = q => (S.demo ? 'https://contoh.juarajajan.id' : location.origin) + q.tautan;
/* Kod beyaz zemin üstünde koyu erik: her telefonun kamerası okusun. Ortadaki simgenin yeri boş bırakılır. */
export const qrSvg = (metin, boy = 260) => { const q = qrYap(metin, 'Q'), b = q.n > 37 ? 9 : 7, y = qrYol(q, b), o = q.n / 2; return ham(`<svg viewBox="-4 -4 ${q.n + 8} ${q.n + 8}" width="${boy}" height="${boy}" role="img" aria-label="QR"><rect x="-4" y="-4" width="${q.n + 8}" height="${q.n + 8}" fill="#fff"/><path d="${y.veri}" fill="#17111A" fill-rule="evenodd"/><path d="${y.goz}" fill="#A5123F"/><g transform="translate(${o - b / 2 + .2} ${o - b / 2 + .2}) scale(${(b - .4) / 112}) translate(6 6)">${cz(D.marka.simge, 100).s.replace(/<svg[^>]*>|<\/svg>/g, '')}</g></svg>`); };
async function paylasQr() { try { const q = await al('/qr'), url = adres(q), metin = t('teman_ajak_isi', { n: S.ben.kadi }); if (S.demo) return tost(t('contoh'), 'info'); if (navigator.share) await navigator.share({ text: metin, url }); else { await navigator.clipboard.writeText(metin + '\n' + url); tost(t('tautan_salin'), 'cek'); } } catch (e) { if (e.name !== 'AbortError') hataTost(e); } }
export function qrku(el) {
  el.classList.add('tam', 'qrek'); let q0; const u = S.ben;
  sayfa(el, '/qr', q => { q0 = q; return h`<div class="isi qic"><div class="ustbar"><button class="yuvar" data-e="geri" aria-label="${t('kembali')}">${ik('kiri')}</button><h2 class="g">${t('qr_ku')}</h2><button class="yuvar" data-e="ganti" aria-label="${t('qr_ganti')}">${ik('segar')}</button></div>
<div class="qkart"><div class="satir">${ava(u, 52)}<div style="flex:1"><h3 class="kes" style="font-size:19px">${u.ad}</h3><span class="k">@${u.kadi}</span></div><span class="qamb">${amblem(u.rutbe, 48)}</span></div><div class="qkod">${qrSvg(adres(q))}</div><p class="folyo gl o" style="font-size:19px">${rutbeAd(u.rutbe)}</p></div><p class="k o" style="margin:14px 18px 18px;color:rgba(255,255,255,.72)">${t('qr_ket')}</p>
<button class="btn altin" data-e="bagi">${ik('bagi')}${t('tautan_bagi')}</button><div class="satir" style="margin-top:10px"><button class="btn cam" style="flex:1;padding:0 10px" data-e="resim">${ik('galeri')}${t('gambar_simpan')}</button><button class="btn cam" style="flex:1;padding:0 10px" data-e="git" data-y="/pindai">${ik('pindai')}${t('qr_pindai')}</button></div></div>`; }, { bekle: iskelet(46, 430, 54) });
  el._e = { bagi: paylasQr, resim: () => qrResmi(adres(q0)).catch(hataTost), ganti: () => onaySor(t('qr_ganti'), t('qr_ganti_ket'), t('qr_ganti'), async () => { try { await gonder('/qr/ganti'); titret(20); el._yenile(); tost(t('tersimpan'), 'cek'); } catch (e) { hataTost(e); } }) };
}
/* Hikayede ya da masada göstermek için resim: 1080×1350 */
async function qrResmi(url) {
  const yuk = s => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = 'data:image/svg+xml,' + encodeURIComponent(s); }), svg = (s, b) => s.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ').replace(/ style="filter:[^"]*"/, '').replace(/width="[\d.]+" height="[\d.]+"/, `width="${b}" height="${b}"`), c = document.createElement('canvas'), x = c.getContext('2d'), u = S.ben; c.width = 1080; c.height = 1350;
  const g = x.createLinearGradient(0, 0, 0, 1350); g.addColorStop(0, '#40203A'); g.addColorStop(1, '#17111A'); x.fillStyle = g; x.fillRect(0, 0, 1080, 1350); await Promise.all(['600 64px Vitrin', '700 40px DMS'].map(f => document.fonts.load(f))).catch(() => { });
  x.fillStyle = '#fff'; x.beginPath(); x.roundRect(170, 330, 740, 740, 60); x.fill();  x.drawImage(await yuk(svg(qrSvg(url, 700).s, 700)), 190, 350, 700, 700); x.drawImage(await yuk(svg(amblem(u.rutbe, 210).s, 210)), 435, 62, 210, 210); x.textAlign = 'center'; const yaz = (s, y, f, r, en = 940) => { x.font = f; x.fillStyle = r; while (x.measureText(s).width > en && s.length > 3) s = s.slice(0, -2) + '…'; x.fillText(s, 540, y); };
  yaz(u.ad, 308, '700 44px DMS, sans-serif', '#fff'); yaz('@' + u.kadi, 1150, '700 46px DMS, sans-serif', '#fff'); yaz(rutbeAd(u.rutbe), 1216, '600 44px Vitrin, sans-serif', '#E7CB93'); yaz('Juara Jajan', 1296, '600 38px Vitrin, sans-serif', 'rgba(255,255,255,.72)');
  const b = await new Promise(ok => c.toBlob(ok, 'image/png')), d = new File([b], 'qr-' + u.kadi + '.png', { type: 'image/png' }); if (!S.demo && navigator.canShare?.({ files: [d] })) { try { return await navigator.share({ files: [d] }); } catch (e) { if (e.name === 'AbortError') return; } }
  const { yaprak } = await import('./ortak.js'); yaprak(h`<img src="${URL.createObjectURL(b)}" alt="QR" style="width:100%;border-radius:22px;-webkit-touch-callout:default"><button class="btn acik" style="margin-top:14px" data-e="kapat">${t('selesai')}</button>`);
}

/* ---------- QR tara ---------- */
/* Yalnız kendi sitemizin kişi bağlantısı kabul edilir; okunan adrese hiç gidilmez, içinden kullanıcı adı ve kod alınır */
const alanAdi = x => x.toLowerCase().replace(/^www\./, '');
export const qrAyikla = s => { const m = /^https?:\/\/([^/\s:]+)(?::\d+)?\/u\/([a-z0-9._]{3,20})(?:\?k=([\w-]{4,40}))?$/i.exec(String(s).trim()); return m && (S.demo || alanAdi(m[1]) === alanAdi(location.hostname)) ? { kadi: m[2].toLowerCase(), kod: m[3] || '' } : null; };
export function pindai(el) {
  el.classList.add('tam', 'tara'); let akim = null, dur = false, dondu = false, iz = null, sonKotu = 0; el._tazele = () => { if (!akim && !dur) ac(); };
  const ciz = (hata = '') => { el.innerHTML = h`<div class="tarv"><video playsinline muted autoplay></video><div class="tarc" aria-hidden="true"><i></i><i></i><i></i><i></i></div></div><div class="isi" style="${ust};position:relative;display:flex;flex-direction:column;min-height:100%"><div class="ustbar"><button class="yuvar" data-e="geri" aria-label="${t('kembali')}">${ik('kiri')}</button><h2 class="g">${t('qr_pindai')}</h2><button class="yuvar" data-e="lamba" hidden aria-label="${t('lampu')}">${ik('lampu')}</button></div><div style="flex:1"></div>${hata ? h`<div class="o" style="padding:0 20px 26px">${h`<span class="bi orta">${ik('kamera')}</span>`}<p style="margin:10px 0 14px">${hata}</p><button class="btn altin kisa" style="margin:auto" data-e="izin">${t('coba_lagi')}</button></div>` : h`<p class="o b" style="margin-bottom:16px;text-shadow:0 1px 6px rgba(0,0,0,.6)">${t('qr_arahkan')}</p>`}<div class="satir"><label class="btn cam" style="flex:1;padding:0 10px">${ik('galeri')}${t('qr_galeri')}<input type="file" accept="image/*" data-c="qres" hidden></label><button class="btn cam" style="flex:1;padding:0 10px" data-e="git" data-y="/qr">${ik('qr')}${t('qr_ku')}</button></div></div>`; };
  const birak = () => { akim?.getTracks().forEach(x => x.stop()); akim = null; }, bulundu = async s => { // bulunan kod
    const k = qrAyikla(s); if (!k) { if (Date.now() - sonKotu > 2600) { sonKotu = Date.now(); tost(t('qr_salah'), 'info'); titret(30); } return false; } if (k.kadi === S.ben.kadi) { if (Date.now() - sonKotu > 2600) { sonKotu = Date.now(); tost(t('qr_sendiri'), 'info'); } return false; }
    dur = true; birak(); titret(25); try { const r = await gonder(`/u/${k.kadi}/ikut`, { ...(k.kod ? { k: k.kod } : {}), tetap: 1 }); git('/u/' + k.kadi, { degis: true }); tost(r.ikut === 'ya' ? t('qr_berhasil', { n: '@' + k.kadi }) : t('menunggu'), 'cek'); return true; } catch (e) { hataTost(e); dur = false; ac(); return false; }
  };
  const dongu = async () => { const v = $('video', el), c = document.createElement('canvas'), x = c.getContext('2d', { willReadFrequently: true }); while (akim && !dur && el.isConnected) { if (v?.videoWidth && !document.hidden) { const kn = Math.min(v.videoWidth, v.videoHeight), b = Math.min(kn, dondu ? 480 : 640); dondu = !dondu; c.width = c.height = b; x.drawImage(v, (v.videoWidth - kn) / 2, (v.videoHeight - kn) / 2, kn, kn, 0, 0, b, b); let s = null; try { s = qrOku(griYap(x.getImageData(0, 0, b, b).data, b * b), b, b); } catch (e) { console.error(e); } if (s && await bulundu(s)) return; } await new Promise(ok => setTimeout(ok, 90)); } };
  const ac = async () => { if (!navigator.mediaDevices?.getUserMedia) return ciz(t('qr_kamera')); try { const a = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 1280 } } }); if (dur || !el.isConnected || el.hidden) return a.getTracks().forEach(x => x.stop()); akim = a; ciz(); const v = $('video', el); v.srcObject = a; v.play().catch(() => { }); iz = a.getVideoTracks()[0]; if (iz.getCapabilities?.().torch) $('[data-e=lamba]', el).hidden = false; dongu(); } catch { ciz(t('qr_kamera')); } };
  el._gizle = birak; el._sil = () => { dur = true; birak(); }; ciz(); ac();
  el._e = { izin: ac, lamba: async b => { const a = !b.classList.contains('a'); try { await iz.applyConstraints({ advanced: [{ torch: a }] }); b.classList.toggle('a', a); } catch { /* ışık yok */ } } };
  el.addEventListener('change', async e => { const d = e.target.dataset.c === 'qres' && e.target.files?.[0]; if (!d) return; const u = URL.createObjectURL(d); try { const i = new Image(); await new Promise((ok, no) => { i.onload = ok; i.onerror = no; i.src = u; }); const s = qrResim(i, i.naturalWidth, i.naturalHeight); if (!s) tost(t('qr_tidak_ada'), 'info'); else await bulundu(s); } catch { tost(hataMetni({ kod: 'foto_rusak' }), 'info'); } finally { URL.revokeObjectURL(u); e.target.value = ''; } });
}
