/* publik.js — halaman untuk pengunjung: galeri, detail + live demo, panduan, pasang iklan, dan akun. */
var BOOT = ['publik.boot', {}];
function boot() { return Data.ada('publik.boot', {}) || { situs: {}, kategori: [], template: [], iklan: { atas: [], grid: [], sidebar: [] }, statistik: { bulan: [] } }; }
function namaKat(id) { var k = boot().kategori.filter(function (x) { return x.id === id; })[0]; return k ? k.nama : 'Lainnya'; }
function gbr(id, w) { return !id ? '' : CFG.gbr && CFG.gbr(id) ? CFG.gbr(id) : id.indexOf('/') > -1 ? id : 'https://drive.google.com/thumbnail?id=' + encodeURIComponent(id) + '&sz=w' + w; }
function foto(t, w) { return t.thumb ? '<img class="th" src="' + esc(gbr(t.thumb, w || 640)) + '" alt="Tampilan ' + esc(t.nama) + '" loading="lazy" decoding="async" data-ganti="' + esc(t.warna) + '">' : seni(t.warna); }
function seni(w) { return '<span class="th art a-' + (/^(Teal|Ungu|Cerah|Gelap|Oranye)$/.test(w) ? w : 'Teal') + '" aria-hidden="true"><i></i></span>'; }
document.addEventListener('error', function (e) { var i = e.target; if (i.tagName === 'IMG' && i.hasAttribute('data-ganti')) i.outerHTML = seni(i.getAttribute('data-ganti')); }, true);
function lencana(tipe) { return tipe === 'Premium' ? '<span class="l prem">' + ik('crown') + 'Premium</span>' : '<span class="l aktif">Gratis</span>'; }
function waLink(teks) { var n = String(boot().situs.wa || '').replace(/\D/g, '').replace(/^0/, '62'); return n ? 'https://wa.me/' + n + '?text=' + encodeURIComponent(teks) : ''; }

/* ---------- Iklan: dipilih acak per kunjungan; tayangan dihitung bila benar-benar terlihat, lalu dikirim berkelompok */
var Iklan = {
  acak: Math.random(), v: {}, k: {}, u: [], lihat: {}, io: null,
  pilih: function (pos, geser) { var s = boot().situs; if (s.bebasIklan && Sesi.saya && Sesi.saya.premium) return false; var a = boot().iklan[pos] || []; return a.length ? a[(Math.floor(this.acak * a.length) + (geser || 0)) % a.length] : null; },
  pantau: function (akar) {
    var self = this; if (!window.IntersectionObserver) return; if (this.io) this.io.disconnect();
    this.io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (!e.isIntersecting) return; var id = e.target.getAttribute('data-iklan'); self.io.unobserve(e.target); if (self.lihat[id]) return; self.lihat[id] = 1; self.v[id] = (self.v[id] || 0) + 1; }); }, { threshold: .5 });
    $$('[data-iklan]', akar).forEach(function (x) { self.io.observe(x); });
  },
  kirim: function () {                                              // sendBeacon: tetap terkirim walau tab ditutup, tidak menahan apa pun
    if (!this.u.length && !Object.keys(this.v).length && !Object.keys(this.k).length) return;
    var p = { action: 'publik.catat', payload: { u: this.u, v: this.v, k: this.k } }; this.u = []; this.v = {}; this.k = {};
    if (CFG.kirim) { CFG.kirim(p); return; }
    if (/\/exec$/.test(CFG.GAS_URL || '') && !(navigator.sendBeacon && navigator.sendBeacon(CFG.GAS_URL, JSON.stringify(p)))) fetch(CFG.GAS_URL, { method: 'POST', body: JSON.stringify(p), mode: 'no-cors', keepalive: true }).catch(function () { });
  }
};
document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') Iklan.kirim(); });
setInterval(function () { if (document.visibilityState === 'visible') Iklan.kirim(); }, 60000);
document.addEventListener('click', function (e) { var a = e.target.closest('a[data-iklan]'); if (a) { var i = a.getAttribute('data-iklan'); Iklan.k[i] = (Iklan.k[i] || 0) + 1; setTimeout(function () { Iklan.kirim(); }, 0); } }, true);
function atributIklan(a) { return 'href="' + urlAman(a.tautan) + '" target="_blank" rel="noopener sponsored nofollow" data-iklan="' + esc(a.id) + '"'; }
function iklanAtas() {
  var a = Iklan.pilih('atas'); if (a === false) return '';
  return a ? '<a class="kt iklan-atas" ' + atributIklan(a) + '>' + (a.gambar ? '<img src="' + esc(gbr(a.gambar, 160)) + '" alt="">' : '<span class="bk">' + ik('megaphone') + '</span>') + '<div><b>' + esc(a.judul) + '</b><small>' + esc(a.teks || a.nama) + '</small></div><span class="l">Iklan</span><span class="t u">Kunjungi</span></a>'
    : '<a class="kt iklan-atas" href="#/pasang-iklan"><span class="bk">' + ik('megaphone') + '</span><div><b>Ruang iklan ini tersedia</b><small>Tampilkan produk jaringan Anda di sini.</small></div><span class="l">Iklan</span><span class="t g">Pasang Iklan</span></a>';
}
function iklanGrid(n) {
  var a = Iklan.pilih('grid', n); if (a === false) return '';
  return a ? '<article class="kt tpl ad"><a class="foto" ' + atributIklan(a) + ' aria-label="' + esc(a.judul) + '"><span class="l">Iklan</span>' + (a.gambar ? '<img class="th" src="' + esc(gbr(a.gambar, 640)) + '" alt="" loading="lazy" data-ganti="Teal">' : '<span class="th art">' + ik('zap') + '<b style="font-size:18px">' + esc(a.judul) + '</b></span>') + '</a><div class="bd"><h3>' + esc(a.judul) + '</h3><span class="redup">' + esc(a.teks || a.nama) + '</span><div class="ak"><a class="t o" ' + atributIklan(a) + '>Lihat Penawaran</a></div></div></article>'
    : '<article class="kt tpl ad"><span class="foto"><span class="l">Iklan</span><span class="th art">' + ik('megaphone') + '<b style="font-size:18px">Iklan Anda di sini</b><span>Dilihat pengelola hotspot dan teknisi</span></span></span><div class="bd"><h3>Ruang iklan tersedia</h3><span class="redup">Tampil di sela kartu template</span><div class="ak"><a class="t o" href="#/pasang-iklan">Pasang Iklan</a></div></div></article>';
}
function iklanSisi() { var a = Iklan.pilih('sidebar'); return a ? '<a class="kt sisip meja-saja" ' + atributIklan(a) + '><span class="l" style="justify-self:start">Iklan</span>' + (a.gambar ? '<img src="' + esc(gbr(a.gambar, 640)) + '" alt="" loading="lazy">' : '') + '<b>' + esc(a.judul) + '</b><span class="redup">' + esc(a.teks || a.nama) + '</span></a>' : a === null ? '<a class="kt sisip meja-saja" href="#/pasang-iklan"><span class="l" style="justify-self:start">Iklan</span><b>Ruang iklan tersedia</b><span class="redup">Pasang iklan Anda di bagian ini.</span></a>' : ''; }

/* ---------- Unduh */
var Unduhan = {
  siap: {},
  ambil: function (t) { var s = this; return this.siap[t.id] || (this.siap[t.id] = API.panggil('publik.berkas', { id: t.id }, { diam: true }).catch(function (e) { delete s.siap[t.id]; throw e; })); },
  niat: function (t) { if (t && t.tipe === 'Gratis' && t.berkas && t.ukuran < 1500000) this.ambil(t).catch(function () { }); },   // diambil saat jari/kursor mendekat → klik terasa instan
  mulai: function (id, btn) {
    var t = boot().template.filter(function (x) { return x.id === id; })[0]; if (!t) return;
    if (t.tipe === 'Premium' && !(Sesi.saya && Sesi.saya.premium)) { tulis('sessionStorage', 'hth_tuju', '#/template/' + t.slug); location.hash = '#/masuk'; if (Sesi.saya) toast('Akses Premium Anda belum aktif.'); return; }
    var p = t.tipe === 'Premium' ? T('premium.unduh', { id: id }, null, { tanpaBasi: true }) : this.ambil(t);
    sibuk(btn, p, 'Menyiapkan…'); p.then(function (z) { simpanBerkas(b64Blob(z.b64, 'application/zip'), z.nama); toast(z.nama + ' terunduh', 'ok'); if (t.tipe === 'Gratis') { Iklan.u.push(id); Iklan.kirim(); } }).catch(gagal);
  }
};
document.addEventListener('pointerover', niat, { passive: true }); document.addEventListener('touchstart', niat, { passive: true }); document.addEventListener('focusin', niat);
function niat(e) {
  if (!e.target.closest) return; var a = e.target.closest('[data-aksi="unduh"],a[href^="#/template/"],a[href^="#/admin"]'); if (!a) return;
  if (a.hasAttribute('data-id')) return Unduhan.niat(boot().template.filter(function (x) { return x.id === a.getAttribute('data-id'); })[0]);
  var h = a.getAttribute('href'); if (h.indexOf('#/template/') === 0) { var t = cariSlug(h.slice(11)); if (t && t.demo === 'zip') Data.prefetch([['publik.demo', { id: t.id }]]); }
  else if (window.ADMIN_SIAP) { var p = Halaman['admin/' + (h.split('/')[2] || 'ringkasan')]; if (p && p.muat) Data.prefetch(p.muat('')); }
}
function cariSlug(s) { return boot().template.filter(function (x) { return x.slug === s; })[0]; }

/* ---------- Galeri */
var F = { q: '', kat: '', warna: '', gaya: '', tipe: '', urut: 'baru', chip: {}, hlm: 1 }, PER = 12;
function saringTpl() {
  var kata = F.q.toLowerCase().split(/\s+/).filter(Boolean), c = F.chip;
  var r = boot().template.filter(function (t) {
    if (F.kat && t.kat !== F.kat || F.warna && t.warna !== F.warna || F.gaya && t.gaya !== F.gaya || F.tipe && t.tipe !== F.tipe) return false;
    for (var k in c) if (c[k] && !t[k]) return false;
    if (!kata.length) return true;
    var s = [t.nama, namaKat(t.kat), t.desk, t.warna, t.gaya, t.tipe, t.v6 && 'v6', t.v7 && 'v7', t.radius && 'radius', t.voucher && 'voucher'].join(' ').toLowerCase(); return kata.every(function (x) { return s.indexOf(x) > -1; });
  });
  return F.urut === 'populer' ? r.slice().sort(function (a, b) { return b.n - a.n; }) : F.urut === 'nama' ? r.slice().sort(function (a, b) { return a.nama.localeCompare(b.nama, 'id'); }) : r;
}
function kartuTpl(t) {
  var u = '#/template/' + esc(t.slug);
  return '<article class="kt tpl"><a class="foto" href="' + u + '" tabindex="-1" aria-hidden="true">' + foto(t) + lencana(t.tipe) + '</a><div class="bd"><h3><a href="' + u + '">' + esc(t.nama) + '</a></h3><span class="l">' + esc(namaKat(t.kat)) + '</span><div class="ak"><a class="t u" href="' + u + '">Lihat Demo</a><button class="t h ' + (t.tipe === 'Premium' ? 'pr' : '') + '" data-aksi="unduh" data-id="' + esc(t.id) + '" aria-label="Unduh ' + esc(t.nama) + '">Unduh</button></div></div></article>';
}
function isiGaleri() {
  var r = saringTpl(), tot = Math.max(1, Math.ceil(r.length / PER)); F.hlm = Math.min(F.hlm, tot); var p = r.slice((F.hlm - 1) * PER, F.hlm * PER), h = '', n = 0;
  p.forEach(function (t, i) { h += kartuTpl(t); if (i % 6 === 5 || (i === p.length - 1 && p.length < 6)) h += iklanGrid(n++); });
  $('#jumlah').textContent = r.length ? 'Menampilkan ' + ((F.hlm - 1) * PER + 1) + '–' + ((F.hlm - 1) * PER + p.length) + ' dari ' + angka(r.length) + ' template' : '';
  $('#galeri').innerHTML = r.length ? '<div class="galeri">' + h + '</div>' : '<div class="kt kosong">' + ik('search-x') + '<h3>Template tidak ditemukan</h3><p>Coba ubah kata kunci, atau reset filter untuk melihat semua template.</p><button class="t u" data-aksi="reset">Reset filter</button></div>';
  $('#hlm').innerHTML = halaman(F.hlm, tot);
  $$('[data-aksi="kat"]').forEach(function (b) { b.setAttribute('aria-pressed', String(F.kat === b.getAttribute('data-id'))); });
  $$('[data-aksi="chip"]').forEach(function (b) { b.setAttribute('aria-pressed', String(!!F.chip[b.getAttribute('data-k')])); });
  $$('[data-f]').forEach(function (s) { s.value = F[s.getAttribute('data-f')]; });
  $('[data-aksi="reset"]').hidden = !(F.q || F.kat || F.warna || F.gaya || F.tipe || Object.keys(F.chip).some(function (k) { return F.chip[k]; }));
  Iklan.pantau($('#isi'));
}
function opsi(d, semua) { return '<option value="">' + semua + '</option>' + d.map(function (x) { return '<option value="' + esc(x[0]) + '">' + esc(x[1]) + '</option>'; }).join(''); }
var GAMBAR_HP = '<svg class="gbr" viewBox="0 0 330 250" aria-hidden="true"><circle cx="165" cy="128" r="104" fill="#a5e9e0" opacity=".55"/><g fill="none" stroke-width="7" stroke-linecap="round"><path d="M84 66a62 62 0 0 0 0 62M246 66a62 62 0 0 1 0 62" stroke="#0d9488"/><path d="M99 78a38 38 0 0 0 0 38M231 78a38 38 0 0 1 0 38" stroke="#38bdf8"/></g><rect x="111" y="14" width="108" height="222" rx="18" fill="#1e293b"/><rect x="117" y="20" width="96" height="210" rx="13" fill="#f0fdfa"/><rect x="148" y="24" width="34" height="6" rx="3" fill="#1e293b"/><circle cx="165" cy="70" r="24" fill="#006a61"/><path d="M165 80h.01M150 65a21 21 0 0 1 30 0M156 72a13 13 0 0 1 18 0" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/><rect x="138" y="104" width="54" height="7" rx="3.5" fill="#1e293b"/><rect x="146" y="117" width="38" height="5" rx="2.5" fill="#94a3b8"/><rect x="127" y="134" width="76" height="20" rx="6" fill="#fff" stroke="#cbd5e1"/><rect x="127" y="160" width="76" height="20" rx="6" fill="#006a61"/><path d="M160 170h10m-4-4 4 4-4 4" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><g fill="#fff" stroke="#cbe8e4"><rect x="127" y="190" width="23" height="26" rx="5"/><rect x="153.500" y="190" width="23" height="26" rx="5"/><rect x="180" y="190" width="23" height="26" rx="5"/></g></svg>';
Halaman.galeri = {
  muat: function () { return [BOOT]; }, jangan: false,
  kerangka: function () { return pahlawan() + '<div class="kategori">' + '<div class="sk" style="height:118px"></div>'.repeat(5) + '</div><div class="galeri">' + '<div class="sk" style="height:370px"></div>'.repeat(3) + '</div>'; },
  html: function (d) {
    var b = d[0], s = b.statistik, bl = s.bulan;
    return pahlawan() + (iklanAtas() ? '<section aria-label="Iklan">' + iklanAtas() + '</section>' : '') +
      '<section class="kolom"><div class="judul"><h2>Kategori</h2><span class="redup meja-saja">Pilih sesuai jenis usaha</span></div><div class="kategori">' + b.kategori.map(function (k) { return '<button class="kat w-' + esc(k.warna) + '" data-aksi="kat" data-id="' + esc(k.id) + '" aria-pressed="false"><i>' + ik(k.ikon || 'store') + '</i><b>' + esc(k.nama) + '</b><span>' + angka(k.n) + ' template</span></button>'; }).join('') + '</div></section>' +
      '<section class="kt saring" aria-label="Filter template"><select class="is" data-f="kat" aria-label="Kategori">' + opsi(b.kategori.map(function (k) { return [k.id, k.nama]; }), 'Semua kategori') + '</select><select class="is" data-f="warna" aria-label="Warna">' + opsi([['Teal', 'Teal / Biru'], ['Gelap', 'Gelap / Navy'], ['Cerah', 'Cerah'], ['Ungu', 'Ungu'], ['Oranye', 'Oranye']], 'Semua warna') + '</select><select class="is" data-f="gaya" aria-label="Gaya desain">' + opsi([['Minimalis', 'Minimalis'], ['Card Modern', 'Card Modern'], ['Promo Banner', 'Promo Banner']], 'Semua gaya') + '</select><select class="is" data-f="tipe" aria-label="Tipe">' + opsi([['Gratis', 'Gratis'], ['Premium', 'Premium']], 'Gratis & Premium') + '</select>' +
      [['v6', 'RouterOS v6'], ['v7', 'RouterOS v7'], ['hotspot', 'Hotspot'], ['radius', 'RADIUS'], ['voucher', 'Voucher']].map(function (c) { return '<button class="chip" data-aksi="chip" data-k="' + c[0] + '" aria-pressed="false">' + c[1] + '</button>'; }).join('') + '</section>' +
      '<section class="kolom" id="bagian-galeri"><div class="judul"><h2>Galeri Template</h2><div style="display:flex;align-items:center;gap:4px 12px;flex-wrap:wrap"><button class="t h" data-aksi="reset" hidden>Reset filter</button><span class="redup angka" id="jumlah" role="status"></span><select class="is" data-f="urut" aria-label="Urutkan"><option value="baru">Terbaru</option><option value="populer">Terpopuler</option><option value="nama">Nama A–Z</option></select></div></div><div id="galeri"></div><div id="hlm"></div></section>' +
      '<section class="kolom"><div class="judul"><h2>Statistik Katalog</h2><span class="l" style="background:#fff;border:1px solid var(--garis);padding:7px 14px;font-size:13px">' + ik('download') + '<b class="angka">' + angka(s.unduhan) + '</b> total unduhan</span></div><div class="dua"><div class="kt isi"><h3>Template per Kategori</h3>' + batang(b.kategori.map(function (k) { return { t: k.nama, n: k.n }; })) + '</div><div class="kt isi"><h3>Unduhan per Bulan</h3>' + garis(bl.map(function (x) { return { t: blnNama(x.b), n: x.n }; }), 'Unduhan per bulan') + '</div></div></section>';
  },
  siap: function (isi) {
    isiGaleri(); var c = $('#cari'); c.value = F.q; c.oninput = debounce(function () { F.q = c.value; F.hlm = 1; isiGaleri(); }, 60); c.onkeydown = function (e) { if (e.key === 'Enter') { c.blur(); $('#bagian-galeri').scrollIntoView({ behavior: 'smooth' }); } };
    $$('[data-f]', isi).forEach(function (s) { s.onchange = function () { F[s.getAttribute('data-f')] = s.value; F.hlm = 1; isiGaleri(); }; });
  },
  aksi: {
    kat: function (b) { var i = b.getAttribute('data-id'); F.kat = F.kat === i ? '' : i; F.hlm = 1; isiGaleri(); },
    chip: function (b) { var k = b.getAttribute('data-k'); F.chip[k] = !F.chip[k]; F.hlm = 1; isiGaleri(); },
    reset: function () { F.q = F.kat = F.warna = F.gaya = F.tipe = ''; F.chip = {}; F.hlm = 1; $('#cari').value = ''; isiGaleri(); },
    hlm: function (b) { F.hlm = +b.getAttribute('data-n'); isiGaleri(); $('#bagian-galeri').scrollIntoView(); }
  }
};
function pahlawan() { return '<section class="pahlawan"><div><h1>Temukan Login Page MikroTik Hotspot yang Modern & Ringan</h1><p>Template responsif siap pakai untuk RT/RW Net, kafe, kos, sekolah, hingga ISP. Coba demonya dari HP, lalu unduh yang gratis tanpa login.</p><label class="cari">' + ik('search') + '<span class="sr">Cari template</span><input id="cari" type="search" placeholder="Cari template: kafe, voucher, v7…" autocomplete="off" enterkeyhint="search"></label></div>' + GAMBAR_HP + '</section>'; }

/* ---------- Detail & live demo */
var modeDemo = 'hp';
function pasangDemo(t) {
  var p = $('.panggung'); if (!p) return; var W = p.clientWidth - 26, hp = modeDemo === 'hp', lw = hp ? 375 : 1180, lh = hp ? 667 : 720, w = Math.floor(hp ? Math.min(300, W - 8) : W - 8), s = w / lw;
  $$('.pgt button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-m') === modeDemo)); });
  var l = $('.layar', p), bg = $('.bg', l), f = $('iframe', bg); l.className = 'layar ' + modeDemo; bg.style.width = w + 'px'; bg.style.height = Math.round(lh * s) + 'px';
  if (f) { f.style.width = lw + 'px'; f.style.height = lh + 'px'; f.style.transform = 'scale(' + s + ')'; }
}
function bingkai(t, html) { var f = document.createElement('iframe'); f.title = 'Demo ' + t.nama; if (t.demo === 'tautan') { f.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-forms'); f.src = /^https?:\/\//i.test(t.link) ? t.link : 'about:blank'; } else { f.setAttribute('sandbox', 'allow-scripts allow-forms'); f.srcdoc = html; } return f; }   // srcdoc tanpa allow-same-origin: demo tidak bisa menyentuh situs ini
function muatDemo(t, wadah, lalu) {
  var tulisT = function (h) { wadah.innerHTML = '<div class="tg">' + h + '</div>'; };
  if (!t.demo) { wadah.innerHTML = t.thumb ? foto(t, 1000).replace('class="th"', 'class="th" style="height:100%;aspect-ratio:auto;object-fit:contain"') : '<div class="tg">' + ik('eye') + '<span>Live demo belum tersedia untuk template ini.</span></div>'; return; }
  if (t.demo === 'tautan') { wadah.innerHTML = ''; wadah.appendChild(bingkai(t)); lalu(); return; }
  if (!Data.ada('publik.demo', { id: t.id })) tulisT('<span class="t sibuk">Memuat demo…</span>');
  Q('publik.demo', { id: t.id }).then(function (d) { if (!wadah.isConnected) return; wadah.innerHTML = ''; wadah.appendChild(bingkai(t, d.html)); lalu(); }, function (e) { if (wadah.isConnected) tulisT('<span>' + esc(e.message) + '</span>'); });
}
Halaman.template = {
  nav: 'galeri', jangan: true, muat: function () { return [BOOT]; }, judul: function (d, s) { var t = cariSlug(s); return t ? t.nama : 'Template'; },
  html: function (d, slug) {
    var t = cariSlug(slug); if (!t) return '<div class="kt kosong">' + ik('search-x') + '<h2>Template tidak ditemukan</h2><p>Template ini mungkin sudah ditarik dari katalog.</p><a class="t u" href="#/">Kembali ke Galeri</a></div>';
    var prem = t.tipe === 'Premium', boleh = Sesi.saya && Sesi.saya.premium, cek = function (ya, s) { return '<li' + (ya ? '' : ' class="tdk"') + '>' + ik(ya ? 'circle-check' : 'x') + '<span>' + (ya ? '' : 'Tidak mendukung ') + s + '</span></li>'; };
    var serupa = d[0].template.filter(function (x) { return x.id !== t.id; }).map(function (x) { return [x, (x.kat === t.kat ? 2 : 0) + (x.warna === t.warna) + (x.gaya === t.gaya)]; }).sort(function (a, b) { return b[1] - a[1]; }).slice(0, 5).map(function (x) { return x[0]; });
    return '<div class="kolom"><nav class="remah" aria-label="Lokasi"><a href="#/">Galeri</a>' + ik('chevron-right', 's') + '<a href="#/" data-aksi="kekat" data-id="' + esc(t.kat) + '">' + esc(namaKat(t.kat)) + '</a>' + ik('chevron-right', 's') + '<b>' + esc(t.nama) + '</b></nav>' +
      '<div class="detail"><section class="kt isi"><div class="judul"><h2 style="font-size:18px;line-height:26px">Live Demo</h2><div class="pgt"><button data-aksi="mode" data-m="hp">' + ik('smartphone', 's') + 'HP</button><button data-aksi="mode" data-m="pc">' + ik('monitor', 's') + 'Desktop</button></div></div><div class="panggung"><div class="layar hp"><div class="ur"><span>login.html</span>' + ik('wifi') + '</div><div class="bg"></div></div></div>' + (t.demo ? '<button class="t n penuh" style="margin-top:12px" data-aksi="penuh">' + ik('maximize-2', 's') + 'Buka layar penuh</button>' : '') + '</section>' +
      '<div class="kolom"><section class="kt isi info"><span class="l">' + esc(namaKat(t.kat)) + '</span> ' + lencana(t.tipe) + '<h1>' + esc(t.nama) + '</h1><p class="redup">' + esc(t.desk) + '</p><ul class="cocok"><li><b>Kompatibilitas & Dukungan</b></li>' + cek(t.v6, 'RouterOS v6') + cek(t.v7, 'RouterOS v7') + cek(t.hotspot, 'Hotspot standar') + cek(t.radius, 'RADIUS') + cek(t.voucher, 'Voucher') + '</ul>' +
      '<dl class="tiga"><div><dt>Ukuran ZIP</dt><dd>' + ukuran(t.ukuran) + '</dd></div><div><dt>Ditambah</dt><dd>' + tgl(t.tgl) + '</dd></div><div><dt>Unduhan</dt><dd class="angka">' + angka(t.n) + '</dd></div></dl>' +
      (prem && !boleh ? '<button class="t p penuh besar" data-aksi="unduh" data-id="' + esc(t.id) + '">' + ik('lock') + (Sesi.saya ? 'Aktifkan Akses Premium' : 'Masuk untuk Unduh Premium') + '</button>' : '<button class="t o penuh besar" data-aksi="unduh" data-id="' + esc(t.id) + '">' + ik('download') + 'Unduh Template</button>') + '<a class="t h penuh" style="margin-top:6px" href="#/panduan">Cara memasang ke MikroTik</a></section>' + iklanSisi() + '</div></div></div>' +
      (serupa.length ? '<section class="kolom"><h2>Template Serupa</h2><div class="serupa">' + serupa.map(function (x) { return '<a class="kt" href="#/template/' + esc(x.slug) + '">' + foto(x, 400) + '<b>' + esc(x.nama) + '</b><small' + (x.tipe === 'Premium' ? ' class="pr"' : '') + '>' + x.tipe + '</small></a>'; }).join('') + '</div></section>' : '');
  },
  siap: function (isi, d, slug) { var t = cariSlug(slug); if (!t) return; pasangDemo(t); muatDemo(t, $('.layar .bg', isi), function () { pasangDemo(t); }); Iklan.pantau(isi); if (!Halaman.template.ukur) { Halaman.template.ukur = debounce(function () { pasangDemo(); }, 80); window.addEventListener('resize', Halaman.template.ukur); } },
  aksi: {
    mode: function (b) { modeDemo = b.getAttribute('data-m'); pasangDemo(); },
    kekat: function (b) { F.kat = b.getAttribute('data-id'); F.hlm = 1; },
    penuh: function () { var t = cariSlug(Router.param), o = Data.ada('publik.demo', { id: t.id }); if (t.demo === 'zip' && !o) return toast('Demo masih dimuat.'); var x = buka('<button class="t u" data-tutup>' + ik('x') + 'Tutup demo</button>', 'penuh'); x.prepend(bingkai(t, o && o.html)); }
  }
};

/* ---------- Panduan pemasangan */
var LANGKAH = [['Ekstrak berkas ZIP', 'Ekstrak berkas ZIP yang sudah diunduh. Pastikan di dalamnya ada <code>login.html</code>. Untuk template bawaan situs ini, buka <code>atur.js</code> dengan Notepad lalu ganti nama hotspot, nomor WhatsApp, dan harga paketnya.<pre class="pohon">rtrw-net-voucher-clean/\n├── login.html\n├── status.html\n├── logout.html\n├── atur.js      ← nama, nomor WA, harga\n└── gaya.css     ← warna</pre>'],
  ['Unggah folder lewat WinBox', 'Buka WinBox, masuk ke menu <b>Files</b>, lalu seret folder hasil ekstrak ke daftar berkas router. Bila router Anda punya folder <code>flash</code>, taruh di dalamnya supaya tidak hilang saat router dinyalakan ulang.'],
  ['Pilih HTML Directory di Server Profile', 'Buka <b>IP → Hotspot → Server Profiles</b>, klik dua kali profil yang dipakai, lalu ubah <b>HTML Directory</b> ke folder tadi. Bisa juga lewat Terminal (ganti <code>hsprof1</code> dan nama foldernya):<div class="perintah"><pre>/ip hotspot profile set hsprof1 html-directory=flash/rtrw-net-voucher-clean</pre><button class="ti" data-aksi="salin" aria-label="Salin perintah">' + ik('copy') + '</button></div>'],
  ['Uji dari ponsel', 'Sambungkan HP ke WiFi hotspot dan tunggu halaman login muncul. Bila yang tampil masih halaman lama, buka tab penyamaran atau putuskan lalu sambungkan lagi WiFi-nya.']];
Halaman.panduan = {
  judul: 'Panduan Instalasi',
  html: function () {
    var toc = LANGKAH.map(function (l, i) { return '<a href="#/panduan" data-aksi="ke" data-n="' + i + '">' + (i + 1) + '. ' + l[0] + '</a>'; }).join('');
    return '<div class="kt isi"><h1>Panduan Instalasi Template ke MikroTik</h1><p class="redup" style="margin-top:6px;font-size:16px;line-height:24px">Empat langkah untuk memasang template di RouterOS v6 maupun v7.</p></div><div class="pandu"><aside class="dafis"><details class="kt"><summary>Daftar isi' + ik('chevron-down') + '</summary>' + toc + '</details><div class="kt meja"><h2>Daftar isi</h2>' + toc + '</div>' + iklanSisi() + '</aside><div class="kolom" style="gap:20px"><div class="catatan">' + ik('info') + '<div><b>Sebelum mulai</b>Salin dulu folder <code>hotspot</code> bawaan router ke komputer. Kalau ada masalah, Anda tinggal mengembalikannya.</div></div>' +
      LANGKAH.map(function (l, i) { return (i === 2 ? '<div class="catatan awas">' + ik('triangle-alert') + '<div><b>Router dengan penyimpanan 16 MB</b>Periksa sisa ruang di <b style="display:inline">System → Resources</b>. Sediakan minimal 2 MB agar unggahan tidak terpotong.</div></div>' : '') + '<article class="kt lkh" id="lkh' + i + '"><h2><i>' + (i + 1) + '</i>' + l[0] + '</h2><div class="kolom" style="gap:12px;color:#46556b;line-height:1.65">' + l[1].replace(/^([\s\S]*?)(<pre class|<div class|$)/, '<p>$1</p>$2') + '</div></article>'; }).join('') + '</div></div>';
  },
  muat: function () { return [BOOT]; }, siap: function (i) { Iklan.pantau(i); },
  aksi: { ke: function (b) { var n = b.getAttribute('data-n'); $('#lkh' + n).scrollIntoView({ behavior: 'smooth' }); $$('.dafis a').forEach(function (a) { a.classList.toggle('ini', a.getAttribute('data-n') === n); }); }, salin: function (b) { salin(b.parentNode.querySelector('pre').textContent); } }
};
function salin(t) { var ok = function () { toast('Tersalin', 'ok'); }; if (navigator.clipboard) navigator.clipboard.writeText(t).then(ok, function () { toast('Tidak bisa menyalin otomatis. Blok teksnya lalu salin.', 'er'); }); else toast('Blok teksnya lalu salin.', 'er'); }

/* ---------- Formulir iklan (dipakai pengunjung & admin) */
var POSISI = { atas: 'Banner Atas', grid: 'Kartu di Grid', sidebar: 'Sidebar' };
function isian(nm, label, o) { o = o || {}; return '<label class="k" data-k="' + nm + '"><span>' + label + '</span><input class="is" name="' + nm + '" type="' + (o.type || 'text') + '" value="' + esc(o.v) + '" placeholder="' + esc(o.ph) + '" maxlength="' + (o.maks || 200) + '"' + (o.x || '') + '>' + (o.b ? '<small>' + o.b + '</small>' : '') + '</label>'; }
function kotak(id, judul, teks, terima, ikon) { return '<div><span class="jdl">' + judul + '</span><label class="jatuh" id="' + id + '">' + ik(ikon || 'cloud-upload') + '<b>Pilih atau seret berkas ke sini</b><small>' + teks + '</small><input type="file" accept="' + terima + '" aria-label="' + judul + '"></label></div>'; }
function kolomIklan(a) {
  var besok = new Date(), akhir = new Date(); akhir.setDate(akhir.getDate() + 30);
  return '<div class="duo">' + isian('pengiklan', 'Nama perusahaan / usaha', { v: a.pengiklan, maks: 80 }) + isian('pic', 'Nama kontak', { v: a.pic, maks: 80, x: ' autocomplete="name"' }) + isian('kontak', 'WhatsApp atau email', { v: a.kontak, maks: 100, ph: '0812… atau nama@usaha.id' }) + isian('tautan', 'URL tujuan', { v: a.tautan, type: 'url', maks: 500, ph: 'https://' }) + '</div>' + isian('judul', 'Judul iklan', { v: a.judul, maks: 60, b: 'Maksimal 60 huruf.' }) + isian('teks', 'Keterangan singkat (opsional)', { v: a.teks, maks: 120 }) +
    '<div><span class="jdl">Penempatan</span><div class="pil tg3">' + [['atas', 'Di bawah banner utama'], ['grid', 'Di sela kartu template'], ['sidebar', 'Khusus tampilan desktop']].map(function (p) { return '<label><input type="radio" name="posisi" value="' + p[0] + '"' + ((a.posisi || 'atas') === p[0] ? ' checked' : '') + '><span><b>' + POSISI[p[0]] + '</b><small>' + p[1] + '</small></span></label>'; }).join('') + '</div></div>' +
    '<div class="duo">' + isian('mulai', 'Tanggal mulai', { type: 'date', v: a.mulai || iso(besok) }) + isian('selesai', 'Tanggal selesai', { type: 'date', v: a.selesai || iso(akhir) }) + '</div>' + kotak('g-iklan', 'Gambar iklan (opsional)', 'PNG, JPG, atau WebP. Persegi untuk banner, 4:3 untuk kartu.', 'image/png,image/jpeg,image/webp');
}
function siapIklan(form) { kotakUnggah($('#g-iklan', form), function (f, el) { siapkanGambar(f, 960).then(function (g) { form._gambar = { b64: g.b64 }; tampilBerkas(el, '<img src="' + g.url + '" alt="Pratinjau gambar iklan">', f.name); }, gagal); }); }
function tampilBerkas(el, atas, nama) { var i = $('input', el); $$('svg,img,b,small', el).forEach(function (x) { x.remove(); }); i.insertAdjacentHTML('beforebegin', atas + '<b>' + esc(nama) + '</b><small>Klik untuk mengganti</small>'); }
function ambilForm(f) { var o = {}; $$('[name]', f).forEach(function (e) { if (e.type === 'radio') { if (e.checked) o[e.name] = e.value; } else o[e.name] = e.type === 'checkbox' ? e.checked : e.value.trim(); }); return o; }
/* aturan: { nama: [fungsi(v, semua) → pesan salah atau ''] }; pesan tampil di bawah isian */
function periksa(f, o, aturan) { $$('.salah', f).forEach(function (x) { x.classList.remove('salah'); }); $$('.er', f).forEach(function (x) { x.remove(); }); var awal = null; Object.keys(aturan).forEach(function (n) { var p = aturan[n](o[n] || '', o); if (!p) return; var k = $('[data-k="' + n + '"]', f), i = $('[name="' + n + '"]', f); k.classList.add('salah'); k.insertAdjacentHTML('beforeend', '<span class="er" role="alert">' + esc(p) + '</span>'); awal = awal || i; }); if (awal) awal.focus(); return !awal; }
function wajib(s) { return function (v) { return v ? '' : s + ' wajib diisi.'; }; }
var ATURAN_IKLAN = { pengiklan: wajib('Nama perusahaan'), judul: wajib('Judul iklan'), tautan: function (v) { return /^https?:\/\/[^\s]+\.[^\s]+$/i.test(v) ? '' : 'Tulis alamat lengkap, diawali https://'; }, mulai: wajib('Tanggal mulai'), selesai: function (v, o) { return !v ? 'Tanggal selesai wajib diisi.' : v < o.mulai ? 'Harus setelah tanggal mulai.' : ''; } };
Halaman['pasang-iklan'] = {
  judul: 'Pasang Iklan', jangan: true,
  html: function () { return '<section class="promo"><h1>Promosikan Produk Jaringan Anda ke Pengelola Hotspot</h1><p>Jangkau teknisi MikroTik, pengelola RT/RW Net, dan ISP lokal yang sedang mencari solusi billing, router, dan layanan internet.</p></section><ul class="manfaat">' + [['users', 'Audiens yang tepat', 'Pengunjung situs ini memang sedang mengurus jaringan hotspot.'], ['layout-grid', 'Tiga pilihan tempat', 'Banner atas, kartu di galeri, atau sidebar di desktop.'], ['circle-check', 'Tanpa akun', 'Isi formulir, admin meninjau, lalu menghubungi Anda.']].map(function (m) { return '<li class="kt isi"><i>' + ik(m[0]) + '</i><h2>' + m[1] + '</h2><p>' + m[2] + '</p></li>'; }).join('') + '</ul><section class="kt isi sempit" id="wadah-iklan"><form class="kolom" data-form="iklan" novalidate style="gap:18px"><h2>Formulir Pengajuan Iklan</h2>' + kolomIklan({}) + '<label class="jebak" aria-hidden="true">Situs web<input name="situs_web" tabindex="-1" autocomplete="off"></label><div><button class="t o besar">Kirim Pengajuan</button></div></form></section>'; },
  siap: function (i) { siapIklan($('form', i)); },
  form: { iklan: function (f, b) { var o = ambilForm(f), at = Object.assign({ pic: wajib('Nama kontak'), kontak: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$|^\+?[\d\s-]{9,18}$/.test(v) ? '' : 'Isi nomor WhatsApp atau email yang benar.'; } }, ATURAN_IKLAN, { mulai: function (v) { return !v ? 'Tanggal mulai wajib diisi.' : v < iso(new Date()) ? 'Tidak boleh sudah lewat.' : ''; } }); if (!periksa(f, o, at)) return; if (f._gambar) o.gambar = f._gambar;
    sibuk(b, T('publik.iklanKirim', o, null, { tanpaBasi: true }), 'Mengirim…').then(function () { $('#wadah-iklan').innerHTML = '<div class="tengah" style="padding:20px 0"><i style="background:#dcfce7;color:#166534">' + ik('check') + '</i><h2>Pengajuan iklan terkirim</h2><p class="redup" style="max-width:46ch">Terima kasih. Admin akan meninjau materinya dan menghubungi Anda lewat ' + (/@/.test(o.kontak) ? 'email' : 'WhatsApp') + '.</p><button class="t n" data-aksi="ulang">Ajukan iklan lain</button></div>'; $('#wadah-iklan').scrollIntoView({ block: 'center' }); }).catch(gagal); } }
};

/* ---------- Masuk & status premium */
function setelahMasuk(d, sementara) { Sesi.simpan(d, sementara); var tuju = baca('sessionStorage', 'hth_tuju'); tulis('sessionStorage', 'hth_tuju', null); toast('Selamat datang, ' + d.saya.nama, 'ok'); if (!tuju || (/admin/.test(tuju) && !d.saya.admin)) tuju = d.saya.admin ? '#/admin' : '#/masuk'; if (location.hash === tuju) Router.ulang(); else location.hash = tuju; }
/* Data lima menu admin ikut dalam panggilan masuk, jadi menunya langsung terbuka. Untuk bukan admin, server menolaknya. */
var SESUDAH_MASUK = [['auth.saya', {}]].concat(['ringkasan', 'template', 'kategori', 'pengguna', 'iklan'].map(function (n) { return ['admin.' + n, {}]; }));
Halaman.masuk = {
  judul: 'Akun', nav: 'masuk', muat: function () { return [BOOT]; }, jangan: true,
  html: function (d) {
    var u = Sesi.saya;
    if (!u) return '<div class="mini kolom" style="padding-top:4vh"><section class="kt isi tengah"><i>' + ik('shield-check') + '</i><h1 style="font-size:24px;line-height:32px">Masuk ke ' + esc(d[0].situs.nama) + '</h1><p class="redup">Pakai akun Google untuk melihat status Premium dan mengunduh template eksklusif. Template gratis tidak perlu masuk.</p>' + (d[0].situs.clientId ? '<div id="tombol-google" style="min-height:44px;display:grid;place-items:center"><span class="t sibuk redup">Memuat…</span></div>' : '<div class="catatan awas" style="text-align:left">' + ik('info') + '<div>Login Google belum diaktifkan. Admin perlu mengisi Client ID di menu Pengaturan.</div></div>') + '</section><a class="t h" href="#/darurat" style="justify-self:center">Masuk darurat admin</a></div>';
    var st = u.premium ? 'Aktif' : u.status === 'Pending' ? 'Menunggu' : u.status === 'Nonaktif' ? 'Dinonaktifkan' : 'Belum Aktif', wa = waLink('Halo admin, saya ingin mengaktifkan akses Premium untuk akun ' + u.email + '.');
    return '<div class="mini kolom" style="padding-top:4vh"><section class="kt isi kolom"><div style="display:flex;justify-content:space-between;gap:12px;align-items:center"><div style="min-width:0"><span class="redup">Akun terhubung</span><h1 style="font-size:18px;line-height:26px;overflow-wrap:anywhere">' + esc(u.nama) + '</h1><span class="redup" style="overflow-wrap:anywhere">' + esc(u.email) + '</span></div></div><div class="judul" style="padding:14px 0;border:solid var(--garis);border-width:1px 0"><b>Akses Premium</b><span class="l ' + (u.premium ? 'aktif' : st === 'Menunggu' ? 'tunggu' : '') + '">' + st + '</span></div>' +
      '<div class="catatan">' + ik('info') + '<div>' + (u.premium ? 'Anda bisa mengunduh semua template, termasuk yang Premium.' : st === 'Menunggu' ? 'Permintaan Anda sudah diterima. Admin akan mengaktifkannya setelah verifikasi.' : st === 'Dinonaktifkan' ? 'Akses Premium akun ini dihentikan. Hubungi admin untuk mengaktifkannya lagi.' : 'Akses Premium diaktifkan manual oleh admin setelah verifikasi.') + '</div></div>' +
      (!u.premium && st === 'Belum Aktif' ? '<button class="t p penuh" data-aksi="minta">' + ik('crown') + 'Minta Akses Premium</button>' : '') + (!u.premium && wa ? '<a class="t g penuh" href="' + esc(wa) + '" target="_blank" rel="noopener">' + ik('message-circle') + 'Hubungi admin lewat WhatsApp</a>' : '') + (u.admin ? '<a class="t u penuh" href="#/admin">' + ik('layout-dashboard') + 'Buka Dashboard Admin</a>' : '') + '<div class="dua-aksi" style="margin:0"><button class="t n" data-aksi="keluar">' + ik('log-out', 's') + 'Keluar</button><a class="t g" href="#/">Ke Galeri</a></div></section></div>';
  },
  siap: function (i, d) {
    if (Sesi.saya) { if (Sesi.token && Date.now() - (this.cek || 0) > 20000) { this.cek = Date.now(); API.panggil('auth.saya', {}, { diam: true }).then(function (s) { if (JSON.stringify(s) !== JSON.stringify(Sesi.saya)) { Sesi.perbarui(s); if (Router.kini.id === 'masuk') Router.ulang(); } }).catch(function () { }); } return; }
    var w = $('#tombol-google'); if (!w) return;
    muatSkrip('https://accounts.google.com/gsi/client').then(function () {
      if (!w.isConnected) return; google.accounts.id.initialize({ client_id: d[0].situs.clientId, callback: function (r) { if (w.isConnected) w.innerHTML = '<span class="t sibuk">Memeriksa akun…</span>'; T('auth.google', { credential: r.credential }, SESUDAH_MASUK).then(function (d) { setelahMasuk(d); }).catch(function (e) { gagal(e); Router.ulang(); }); } });
      w.innerHTML = ''; google.accounts.id.renderButton(w, { theme: 'outline', size: 'large', text: 'signin_with', shape: 'rectangular', width: Math.min(340, w.parentNode.clientWidth - 48), locale: 'id' });
    }, function () { w.innerHTML = '<span class="redup">Tombol Google gagal dimuat. Periksa koneksi, atau matikan pemblokir iklan untuk situs ini.</span>'; });
  },
  aksi: {
    minta: function (b) { sibuk(b, T('premium.minta', {}), 'Mengirim…').then(function (s) { Sesi.perbarui(s); toast('Permintaan terkirim', 'ok'); Router.ulang(); }).catch(gagal); }
  }
};
Halaman.darurat = {
  judul: 'Masuk Darurat', nav: 'masuk', jangan: true,
  html: function () { return '<form class="kt isi mini kolom" data-form="darurat" novalidate style="margin-top:4vh"><h1 style="font-size:24px;line-height:32px">Masuk darurat admin</h1><p class="redup">Untuk pemasangan pertama, atau bila login Google bermasalah. Terkunci 15 menit setelah 5 kali salah.</p>' + isian('nama', 'Nama pengguna', { v: 'darurat', x: ' autocomplete="username" autocapitalize="none"' }) + isian('sandi', 'Kata sandi', { type: 'password', x: ' autocomplete="current-password"' }) + '<button class="t u besar">Masuk</button></form>'; },
  form: { darurat: function (f, b) { var o = ambilForm(f); if (!periksa(f, o, { nama: wajib('Nama pengguna'), sandi: wajib('Kata sandi') })) return; muatSkrip('js/admin.js'); sibuk(b, T('auth.darurat', o, SESUDAH_MASUK), 'Memeriksa…').then(function (d) { setelahMasuk(d, true); }).catch(gagal); } }
};
