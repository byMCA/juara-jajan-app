// Metin, tarih, bildirim çubuğu, alt yaprak ve bütün ekranların kullandığı parçalar
import { h, ham, D, cz, cizim, ik, puan, skor, ava, halka, fotoAdres, yemekFotoId, adresKur } from './cekirdek.js';
import { S, KOK, al, eski, istek, gonder } from './api.js';
export { h, ham, D, cz, cizim, ik, puan, skor, ava, halka };

export const $ = (s, e = document) => e.querySelector(s);
export const t = (k, p) => { let s = D.metin?.[S.dil]?.[k] ?? D.metin?.id?.[k] ?? k; if (p) for (const a in p) s = s.replaceAll(`{${a}}`, p[a]); return s; };
export const dil3 = o => !o ? '' : S.dil === 'tr' ? o.tr : S.dil === 'en' ? o.en : (o.id && o.ad === undefined ? o.id : o.ad);
export const hataMetni = (e) => { const k = e?.kod || 'umum'; if (k === 'pin_kunci') return t('hata_pin_kunci', { n: Math.ceil((e.ek?.tunggu || 900) / 60) }); const v = x => D.metin?.id?.[x] !== undefined; return v('hata_' + k) ? t('hata_' + k) : v(k) ? t(k) : t('hata_umum'); };
export const yerel = () => ({ id: 'id-ID', tr: 'tr-TR', en: 'en-GB' }[S.dil]);
export const simdi = () => Math.floor(Date.now() / 1000);
export const tarih = (z, uzun) => new Intl.DateTimeFormat(yerel(), { weekday: uzun ? 'long' : 'short', day: 'numeric', month: uzun ? 'long' : 'short', hour: '2-digit', minute: '2-digit' }).format(z * 1000);
export const sure = z => { const d = simdi() - z; return d < 60 ? t('baru_saja') : d < 3600 ? t('menit_n', { n: Math.floor(d / 60) }) : d < 86400 ? t('jam_n', { n: Math.floor(d / 3600) }) : d < 2592000 ? t('hari_n', { n: Math.floor(d / 86400) }) : new Intl.DateTimeFormat(yerel(), { day: 'numeric', month: 'short' }).format(z * 1000); };
export const kalan = (bit, once) => { const s = Math.max(0, bit - simdi()); return s >= 86400 ? [Math.floor(s / 86400), t(once ? 'hari_saja' : 'hari_lagi')] : [Math.ceil(s / 3600), t(once ? 'jam_saja' : 'jam_lagi')]; };
export const sayi = n => new Intl.NumberFormat('id-ID').format(n || 0);
export const uzaklik = m => m < 1000 ? t('jarak_m', { n: m }) : t('jarak_km', { n: Math.round(m / 100) / 10 });
export const selam = ad => { const s = new Date().getHours(); return t(s >= 4 && s < 11 ? 'sapa_pagi' : s >= 11 && s < 15 ? 'sapa_siang' : s >= 15 && s < 18 ? 'sapa_sore' : 'sapa_malam', { n: ad.split(' ')[0] }); };
export const lencanaAd = id => { const [a, b] = t('lencana_' + id).split(';'); return { ad: a, alt: b || '' }; };
export const aileAd = id => D.aile.get(id)?.ad || id;
/* Kişinin rütbesi her yerde aynı biçimde görünür: profil resminin köşesinde amblem, yanında adı */
export const rutbeAd = n => dil3(D.marka.rutbe[n] || D.marka.rutbe[0]);
export const amblem = (n, boy) => cz(D.marka.amblem[n] || D.marka.amblem[0], boy);
export const avaR = (k, boy = 48) => k?.rutbe == null ? ava(k, boy) : h`<span class="avar" style="width:${boy}px;height:${boy}px">${ava(k, boy)}${amblem(k.rutbe, Math.round(boy * .42))}</span>`;
/* Önizlemede resimler tek pakette gelir (S.demo.paket); istenen resim ilk kullanıldığında açılır */
const acilan = new Map(), paketten = ad => { const v = S.demo.paket?.[ad]; if (!v) return ''; if (!acilan.has(ad)) acilan.set(ad, URL.createObjectURL(new Blob([Uint8Array.from(atob(v), c => c.charCodeAt(0))], { type: 'image/jpeg' }))); return acilan.get(ad); };
export const foto = y => { if (y && S.yerel && y.startsWith('lokal:')) return S.yerel.adres(y); if (!y || !(S.demo || S.yerel) || /^(blob|data|https?):/.test(y)) return y || ''; const yol = y.replace(/^\/|\?.*$/g, ''); return S.demo && paketten(yol.replace(/^makanan\/|\.jpg$/g, '')) || new URL(yol, KOK).href; };
adresKur(foto);
export const resim = (y, cls = '', ek = '') => y ? h`<img class="${cls}" src="${foto(y)}" alt="" loading="lazy" decoding="async"${ham(ek)}>` : h`<span class="${cls}" style="display:block;background:var(--yuzey2)"></span>`;
/* Katalog resmi: fotoğraf yoksa ailenin çıkartması aynı ölçüdeki kutuda durur. Yalnız kataloğu gezerken kullanılır;
   bir mekanın menüsünde gösterilmez, çünkü fotoğraf o mekanın tabağı değildir */
const kres = (id, aile, cls, boy, k) => id ? resim(fotoAdres(id, k), cls) : h`<span class="${cls} ckutu">${cizim(aile, boy)}</span>`;
export const yemekResim = (y, cls = 'rs', boy = 46) => kres(yemekFotoId(y.id, y.aile), y.aile, cls, boy, 1);
export const aileResim = (aile, cls = 'kf', boy = 64) => kres(D.aile.get(aile)?.foto, aile, cls, boy, 1);
/* Kategori, tür ve pano kutuları */
export const aileKutu = (aile, cls) => h`<span class="${cls}">${aileResim(aile)}</span>`;
/* Tam genişlik fotoğraf: önizlemede büyük boyu olmayanın küçüğü kullanılır */
export const buyukFoto = id => D.yemek.get(id)?.foto ? foto(fotoAdres(id, S.demo && !S.demo.buyuk.has(id) ? 1 : 0)) : '';
export const arka = (u, bulanik) => u ? h`<span class="arka ${bulanik ? 'bulanik' : ''}"><img src="${u}" alt=""></span>` : '';
export const titret = ms => { try { navigator.vibrate?.(ms || 8); } catch { /* iPhone desteklemiyor */ } };

/* ---- bildirim çubuğu ve alt yaprak ---- */
let tz; export function tost(s, ikon) { $('.tost')?.remove(); clearTimeout(tz); const e = document.createElement('div'); e.className = 'tost satir'; e.setAttribute('role', 'status'); e.innerHTML = h`${ikon ? ham(`<span class="altinrenk" style="color:var(--sampanya)">${ik(ikon)}</span>`) : ''}<span>${s}</span>`; $('#uygulama').append(e); tz = setTimeout(() => e.remove(), 2900); }
export const hataTost = e => { if (!(e instanceof Error) || !e.kod) console.error(e); tost(hataMetni(e), 'info'); };
export function yaprak(ic, eylem = {}, girdi = {}) { yaprakKapat(); const p = document.createElement('div'); p.className = 'perde'; p._e = eylem; p._i = girdi; p.innerHTML = h`<div class="yaprak" role="dialog" aria-modal="true">${ic}</div>`; p.addEventListener('click', e => { if (e.target === p) p.remove(); }); $('#uygulama').append(p); return p; }
export const yaprakKapat = () => $('.perde')?.remove();
export const onaySor = (baslik, alt, evet, f) => yaprak(h`<h2>${baslik}</h2><p class="s" style="margin:8px 0 18px">${alt}</p><button class="btn" data-e="evet">${evet}</button><button class="metin-btn s" style="width:100%;text-align:center" data-e="kapat">${t('batal')}</button>`, { evet: () => { yaprakKapat(); f(); } });

/* ---- sayfa yükleme: önce son görülen, ardından tazesi ---- */
export const iskelet = (...b) => h`<div class="isi" style="padding-top:calc(20px + var(--us));display:grid;gap:12px">${b.map(x => h`<div class="iskelet" style="height:${x}px"></div>`)}</div>`;
export const bos = (baslik, alt = '', ruh = 'merem', dugme = '', eylem = '', y = '') => h`<div class="bos"><span class="bi">${ik({ ngiler: 'piring', senyum: 'teman', merem: 'info' }[ruh] || ruh)}</span><h2>${baslik}</h2>${alt ? h`<p class="s">${alt}</p>` : ''}${dugme ? h`<button class="btn kisa" style="margin-top:8px" data-e="${eylem}" data-y="${y}">${dugme}</button>` : ''}</div>`;
export async function sayfa(el, yol, ciz, { bekle, sonra, ek } = {}) {
  let son = ''; const bas = v => { const s = JSON.stringify(v) + S.dil + S.cevrimdisi; if (s === son) return; son = s; const y = el.scrollTop; el.innerHTML = ciz(v); el.scrollTop = y; sonra?.(v); };
  const yukle = async () => { el._z = Date.now(); try { const v = await al(yol, ek); bas(v); return v; } catch (e) { if (!e.kod) throw e; if (!son || e.durum === 403 || e.durum === 404) { son = ''; el.innerHTML = h`<div class="isi" style="padding-top:calc(12px + var(--us))">${el.dataset.kok ? '' : geriBar()}${bos(hataMetni(e), '', 'merem', t('coba_lagi'), 'yenile')}</div>`; } else if (S.cevrimdisi) { const v = await eski(yol); if (v) bas(v); } } };
  el._yenile = () => { son = ''; return yukle(); }; el._tazele = zorla => { if (zorla || Date.now() - (el._z || 0) > 30000) return yukle(); };
  const e = await eski(yol); if (e) bas(e); else el.innerHTML = bekle || iskelet(64, 180, 90, 90); return yukle();
}
export const serit = () => S.cevrimdisi ? h`<div class="satir" style="background:var(--yuzey2);border-radius:14px;padding:11px 12px;margin:8px 0">${ik('info', 'kucuk')}<span class="k s">${t('offline')}</span></div>` : '';
export const geriBar = (baslik = '', sag = '', acik = true) => h`<div class="ustbar"><button class="yuvar ${acik ? 'acik' : ''}" data-e="geri" aria-label="${t('kembali')}">${ik('kiri')}</button><h2 class="g kes">${baslik}</h2>${sag}</div>`;
export const yuvar = (ikon, ad, eylem, y = '', acik = true) => h`<button class="yuvar ${acik ? 'acik' : ''}" data-e="${eylem}" data-y="${y}" aria-label="${ad}">${ik(ikon)}</button>`;
export const baslik = (s, sag = '', y = '') => h`<div class="bas"><h2>${s}</h2>${sag ? (y ? h`<button data-e="git" data-y="${y}">${sag}</button>` : h`<span class="k s">${sag}</span>`) : ''}</div>`;
export const alan = (ad, etiket, deger = '', o = {}) => h`<label class="alan"><span>${etiket}</span>${o.satir ? h`<textarea data-i="${ad}" maxlength="${o.en || 300}" placeholder="${o.ipucu || ''}" rows="${o.satir}">${deger}</textarea>` : h`<input data-i="${ad}" value="${deger}" maxlength="${o.en || 60}" placeholder="${o.ipucu || ''}" type="${o.tip || 'text'}" inputmode="${o.klavye || 'text'}" autocomplete="${o.oto || 'off'}" autocapitalize="${o.buyuk || 'sentences'}" enterkeyhint="done">`}<i class="hata" data-h="${ad}" style="font-style:normal"></i>${o.bilgi ? h`<span class="k s" style="font-weight:400" data-b="${ad}">${o.bilgi}</span>` : ''}</label>`;

/* ---- içerik parçaları ---- */
/* Birden çok fotoğraf yana kaydırılır; noktalar ve sayaç nerede olduğunu gösterir */
export const galeri = k => { const l = k.fotolar?.length ? k.fotolar : [{ foto: k.foto }]; return l.length < 2 ? resim(l[0].foto) : h`<div class="galeri">${l.map((f, i) => ham(`<img src="${foto(f.foto)}" alt="${t('foto_n', { a: i + 1, b: l.length })}" ${i ? 'loading="lazy" ' : ''}decoding="async">`))}</div><span class="gsay k b">1/${l.length}</span><span class="gnok">${l.map((_, i) => h`<i class="${i ? '' : 'a'}"></i>`)}</span>`; };
export const galeriKay = g => { const i = Math.round(g.scrollLeft / g.clientWidth), k = g.parentElement; if (g._i === i) return; g._i = i; $('.gsay', k).textContent = `${i + 1}/${g.children.length}`; k.querySelectorAll('.gnok i').forEach((x, j) => x.classList.toggle('a', j === i)); };
export const kayitKarti = k => h`<article class="akis" data-k="${k.id}"><div class="foto" data-e="git" data-y="/jajan/${k.id}">${galeri(k)}<button class="kim" data-e="git" data-y="/u/${k.kim.kadi}">${ava(k.kim, 36)}<span style="flex:1"><b class="kes">${k.kim.ad}</b><span class="kes"><em>${rutbeAd(k.kim.rutbe)}</em> ${sure(k.zaman)}</span></span>${amblem(k.kim.rutbe, 26)}</button>${skor(k.skor)}<div class="alt"><div style="flex:1"><h2>${k.yemek.ad}</h2><span class="k">${[k.yer.ad, k.yer.kota].filter(Boolean).join(', ')}</span>${k.toplam > 1 ? h`<div class="k b" style="color:var(--sampanya);margin-top:2px">${t('nomor_daftar', { a: k.sira, b: k.toplam, c: aileAd(k.aile) })}</div>` : ''}</div></div></div>${k.nota ? h`<p class="secilir" style="font-size:15px;margin:9px 4px 0">${k.nota}</p>` : ''}<div class="eylem"><button class="${k.ngilerim ? 'a' : ''}" data-e="ngiler" data-id="${k.id}" data-n="${k.ngiler}">${ik('ngiler', 'kucuk' + (k.ngilerim ? ' dolu' : ''))}<span>${t('ngiler')}${k.ngiler ? ' ' + k.ngiler : ''}</span></button><button class="${k.istek ? 'a' : ''}" data-e="istek" data-id="${k.yer.id}">${ik('simpan', 'kucuk' + (k.istek ? ' dolu' : ''))}${t('mau_coba')}</button><button class="son" data-e="kart" data-id="${k.id}" aria-label="${t('bagikan')}">${ik('bagi', 'kucuk')}</button></div></article>`;
export const yerSatir = (y, alt, eylem = 'git') => h`<button class="sira" data-e="${eylem}" data-y="/yer/${y.id}" data-id="${y.id}">${y.segel ? cz(D.marka.muhur[0], 52) : resim(y.kucuk, 'rs')}<span style="flex:1"><h3 class="kes">${y.ad}</h3><span class="k s kes" style="display:block">${alt ?? [y.jarak != null ? uzaklik(y.jarak) : '', t('tur_' + y.tur), y.kota?.ad].filter(Boolean).join(', ')}</span></span>${y.segel ? h`<span class="xp">+40 XP</span>` : y.skor != null ? h`<span class="puan">${puan(y.skor)}</span>` : y.rutbe > 1 ? cz(D.marka.muhur[y.rutbe], 34) : ''}</button>`;
export const kisiSatir = (k, sag = '', alt) => h`<div class="sira">${ham(`<button class="satir" style="flex:1" data-e="git" data-y="/u/${k.kadi}">`)}${avaR(k, 50)}<span style="flex:1"><h3 class="kes">${k.ad}</h3><span class="k s kes" style="display:block"><b class="altinrenk">${rutbeAd(k.rutbe)}</b> ${'@' + k.kadi}</span>${alt ? h`<span class="k s kes" style="display:block">${alt}</span>` : ''}</span>${ham('</button>')}${sag}</div>`;
export const takipBtn = (kadi, d, kisa = 'kisa', o = {}) => h`<button class="btn ${d === 'tidak' ? '' : 'acik'} ${kisa}" data-e="ikut" data-id="${kadi}" data-kod="${o.kod || ''}" data-geri="${o.geri ? 1 : ''}">${t({ ya: 'mengikuti', tunggu: 'menunggu' }[d] || (o.geri ? 'ikuti_balik' : 'ikuti'))}</button>`;
export const yemekSatir = (y, eylem = 'yemek') => h`<button class="sira" data-e="${eylem}" data-id="${y.id}" data-aile="${y.aile}" data-ad="${y.ad}">${yemekResim(y)}<span style="flex:1"><h3 class="kes">${y.ad}</h3><span class="k s">${[aileAd(y.aile), y.bolge].filter(Boolean).join(', ')}</span></span>${y.etiket?.includes('pedas') ? ham(`<span style="color:#B8472A">${ik('cabai', 'kucuk')}</span>`) : ''}</button>`;

const RENK = { imlek: '#4A0F1C,#7E1D22', ramadan: '#0B2B2E,#17494A', lebaran: '#12382A,#2C5F47', merdeka: '#4F0F24,#8E1F38' };
export const temaZemin = tema => `linear-gradient(150deg,${RENK[tema] || '#1B1F3A,#3A2450'})`;
/* Etkinliğin fotoğrafı, etkinliğin yemek türünden gelir */
export const festFoto = f => buyukFoto(D.aile.get(f?.cizim)?.foto);
export const bilet = (f, y = '/festival') => { const basladi = f.bas <= simdi(), [n, b] = kalan(basladi ? f.bit : f.bas, !basladi), u = festFoto(f); return h`<button class="bilet" style="--bz:${temaZemin(f.tema)}" data-e="git" data-y="${y}">${u ? h`<img class="bf" src="${u}" alt="" loading="lazy">` : ''}<div class="sol"><h2>${dil3(f.ad)}</h2><span class="k">${dil3(f.alt)}</span></div><div class="sag">${basladi ? '' : t('mulai_dalam')}<b>${n}</b>${b}</div></button>`; };
const gi = g => { const x = g.tur || g.id; return /ngiler/.test(x) ? 'ngiler' : /duel/.test(x) ? 'tukar' : /segel/.test(x) ? 'kunci' : /istek/.test(x) ? 'simpan' : /takip|teman|acara/.test(x) ? 'teman' : /papan/.test(x) ? 'piala' : /baru|jenis|stiker/.test(x) ? 'album' : 'kamera'; };
const gy = { tukar: '/duel', kunci: '/radar', teman: '/tambah-teman', piala: '/jelajah', simpan: '/jelajah', kamera: '/catat', album: '/catat', ngiler: '' };
export const gorevListe = l => h`<div class="liste">${l.map(g => { const ok = g.sayi >= g.hedef, i = gi(g), ad = g.ad ? dil3(g.ad) : t('gorev_' + g.id); return h`<div${ok || !gy[i] ? '' : ham(` data-e="git" data-y="${/acara/.test(g.tur || '') ? '/festival' : gy[i]}" role="button"`)}>${halka(g.sayi / g.hedef, i)}<div style="flex:1"><h3>${ad}</h3>${!ok && g.hedef > 1 ? h`<span class="k s">${t('dari_n', { a: g.sayi, b: g.hedef })}</span>` : ''}</div>${g.alindi ? h`<span class="s b k">${t('sudah_diambil')}</span>` : ok ? h`<button class="btn altin kisa" data-e="ambil" data-d="${g.donem}" data-id="${g.id}">${t('ambil', { n: g.xp })}</button>` : h`<span class="xp">+${g.xp} XP</span>`}</div>`; })}</div>`;
export const uyeKart = u => h`<div class="uye"><i class="parlak"></i><div class="satir" style="align-items:flex-start"><div style="flex:1"><div class="satir">${ava(u, 52)}<div style="flex:1"><h3 class="kes" style="font-size:18px">${u.ad}</h3><span class="k" style="color:rgba(255,255,255,.72)">@${u.kadi}</span></div></div><h2 class="folyo" style="font-size:27px;margin-top:20px">${dil3(D.marka.rutbe[u.rutbe])}</h2><span class="k" style="color:rgba(255,255,255,.72)">${t('lapis_n', { n: u.lapis })}, ${t('kartu_no', { n: String(u.no).padStart(6, '0') })}</span></div>${cz(D.marka.amblem[u.rutbe], 84)}</div><div class="sayilar">${[[u.jajan, 'jajanan'], [u.tempat, 'tempat_s'], [u.stiker, 'stiker_s'], [u.takipci, 'pengikut']].map(([n, k]) => h`<div><b>${sayi(n)}</b>${t(k)}</div>`)}</div></div>`;
export const vs = boy => h`<span class="skor" style="width:${boy}px;height:${boy}px;font-size:${Math.round(boy * .28)}px;letter-spacing:0">vs</span>`;
export const benYaz = b => { if (b) S.ben = b; };

/* Katalog fotoğrafına dokununca: büyük hâli, fotoğrafçısı ve lisansı */
export async function katalogFoto(id) {
  const y = D.yemek.get(id); if (!y?.foto) return; const buyuk = S.demo && !S.demo.buyuk.has(id) ? 1 : 0;
  const p = yaprak(h`${resim(fotoAdres(id, buyuk), 'kbuyuk', '')}<h2 style="margin-top:14px">${y.ad}</h2><p class="k s" style="margin-top:4px">${t('foto_rujukan')}</p><p class="k kr" style="margin-top:10px;min-height:44px"></p>`);
  try { const x = (await al('/foto-sumber')).liste.find(k => k.id === id); if (x && p.isConnected) $('.kr', p).innerHTML = h`${t('foto_oleh', { n: x.yazar })}, ${x.lisans_url ? h`<a class="metin-btn duz" href="${x.lisans_url}" target="_blank" rel="noopener">${x.lisans}</a>` : x.lisans}<br><a class="metin-btn duz" href="${x.sumber}" target="_blank" rel="noopener">${t('foto_lihat')}</a>`; } catch { /* künye sonra da okunabilir */ }
}

/* ---- her ekranda çalışan eylemler ---- */
export const EYLEM = {
  kapat: () => yaprakKapat(),
  kfoto: b => katalogFoto(b.dataset.id),
  async ngiler(b) { const a = b.classList.toggle('a'), n = Math.max(0, +b.dataset.n + (a ? 1 : -1)); b.dataset.n = n; const yaz = (x, m) => { b.classList.toggle('a', x); b.dataset.n = m; $('span', b).textContent = t('ngiler') + (m ? ' ' + m : ''); $('.ik', b).classList.toggle('dolu', x); }; yaz(a, n); titret(); try { const r = await gonder(`/jajan/${b.dataset.id}/ngiler`); yaz(r.ngilerim, r.ngiler); } catch (e) { yaz(!a, n + (a ? -1 : 1)); hataTost(e); } },
  async istek(b) { const a = b.classList.toggle('a'); $('.ik', b)?.classList.toggle('dolu', a); titret(); try { await gonder(`/yer/${b.dataset.id}/istek`); } catch (e) { b.classList.toggle('a', !a); $('.ik', b)?.classList.toggle('dolu', !a); hataTost(e); } },
  async ambil(b) { b.disabled = true; try { const r = await gonder('/gorev/ambil', { donem: b.dataset.d, id: b.dataset.id }); benYaz(r.ben); titret(20); tost(`+${r.xp} XP`, 'bintang'); b.replaceWith(Object.assign(document.createElement('span'), { className: 's b k', textContent: t('sudah_diambil') })); } catch (e) { b.disabled = false; hataTost(e); } },
  async ikut(b) { b.disabled = true; try { const k = b.dataset.kod, r = await gonder(`/u/${b.dataset.id}/ikut`, k ? { k, tetap: 1 } : {}); b.dataset.kod = ''; titret(); b.textContent = t({ ya: 'mengikuti', tunggu: 'menunggu' }[r.ikut] || (b.dataset.geri ? 'ikuti_balik' : 'ikuti')); b.classList.toggle('acik', r.ikut !== 'tidak'); } catch (e) { hataTost(e); } finally { b.disabled = false; } },
};
export function sikayet(tur, ref, l) { let s = ''; const p = yaprak(h`<h2>${t('lapor')}</h2><div style="margin-top:8px">${l.map(x => h`<label class="satir" style="min-height:50px"><input type="radio" name="sb" value="${x}" style="width:22px;height:22px;accent-color:var(--sirup)">${t('lapor_' + x)}</label>`)}</div>${alan('nota', t('catatan'), '', { satir: 2 })}<button class="btn" style="margin-top:14px" data-e="yolla" disabled>${t('lapor')}</button>`, { yolla: async () => { try { await gonder('/lapor', { tur, ref: String(ref), sebab: s, catatan: $('textarea', p).value }); yaprakKapat(); tost(t('lapor_kirim'), 'cek'); } catch (e) { hataTost(e); } } }); p.addEventListener('change', e => { if (e.target.name === 'sb') { s = e.target.value; $('.btn', p).disabled = false; } }); }
export function kotaSec(secili, sec, ustune = '') { const liste = q => { const l = D.katalog.kotalar, x = q.trim().toLowerCase(); return (x ? l.filter(k => k.ad.toLowerCase().includes(x)) : [...l].sort((a, b) => (a.ulke !== 'ID') - (b.ulke !== 'ID'))).map(k => h`<button class="sira" style="min-height:54px" data-e="sec" data-id="${k.id}"><span style="flex:1" class="${k.id === secili ? 'b' : ''}">${k.ad}</span>${k.id === secili ? ham(`<span class="sirup">${ik('cek')}</span>`) : k.ulke !== 'ID' ? h`<span class="k s">${t('kota_luar')}</span>` : ''}</button>`); }; const p = yaprak(h`<h2>${t('kota')}</h2><label class="arama" style="margin:12px 0 6px">${ik('cari')}<input data-i="q" placeholder="${t('kota_cari')}" autocomplete="off"></label>${ustune}<div class="kl" style="height:52vh;overflow-y:auto">${liste('')}</div>`, { sec: b => { yaprakKapat(); sec(b.dataset.id); } }, { q: v => { $('.kl', p).innerHTML = liste(v).join(''); } }); }
export { istek, gonder, al };
