/* app.js — bingkai halaman (kepala, navigasi, kaki), tombol umum, dan urutan mulai aplikasi. */
var NAV = [['galeri', '#/', 'Galeri', 'layout-grid'], ['panduan', '#/panduan', 'Panduan', 'info'], ['pasang-iklan', '#/pasang-iklan', 'Pasang Iklan', 'megaphone']];
var NAV_ADM = [['ringkasan', 'Overview', 'layout-dashboard'], ['template', 'Template', 'layout-template'], ['kategori', 'Kategori', 'folder-kanban'], ['pengguna', 'Pengguna Premium', 'crown'], ['iklan', 'Iklan', 'megaphone'], ['log', 'Log Unduhan', 'history'], ['laporan', 'Laporan', 'chart-column'], ['pengaturan', 'Pengaturan', 'settings']];
function inisial(n) { return esc(String(n || '?').split(/\s+/).slice(0, 2).map(function (x) { return x.charAt(0); }).join('').toUpperCase()); }
var Kerangka = {
  kini: '',
  gambar: function (id) {
    var adm = id.indexOf('admin/') === 0, u = Sesi.saya, nav = (Halaman[id] && Halaman[id].nav) || id, r = Data.ada('admin.ringkasan', {}), nama = boot().situs.nama || 'HotspotHub';
    var kunci = [adm, nav, u && u.email, u && u.premium, nama, adm && r ? r.iklanMenunggu + '/' + r.menungguPremium : ''].join('|'); if (kunci === this.kini) return; this.kini = kunci;
    var merek = function (tl, sub, ke) { return '<a class="merek" href="' + ke + '"><i class="' + tl + '">' + ik('wifi') + '</i><span>' + esc(nama) + (sub ? '<small>' + sub + '</small>' : '') + '</span></a>'; };
    document.body.classList.toggle('adm', adm);
    if (adm) {
      var a = id.slice(6), hit = { iklan: r && r.iklanMenunggu, pengguna: r && r.menungguPremium }, c = function (x) { return x === a ? ' aria-current="page"' : ''; };
      $('#kerangka').innerHTML = '<header class="kepala-adm">' + merek('tl', '', '#/admin') + '<a class="ti" href="#/" aria-label="Lihat situs">' + ik('external-link') + '</a></header><aside class="samping">' + merek('tl', 'Admin Panel', '#/admin') + '<nav aria-label="Menu admin">' + NAV_ADM.map(function (n) { return '<a href="#/admin/' + n[0] + '"' + c(n[0]) + '>' + ik(n[2]) + n[1] + (hit[n[0]] ? '<span class="l tunggu">' + hit[n[0]] + '</span>' : '') + '</a>'; }).join('') + '</nav><div class="bwh"><a class="klr" style="color:#cbd5e1" href="#/">' + ik('external-link') + 'Lihat Situs</a><button class="klr" data-aksi="keluar">' + ik('log-out') + 'Keluar Akun</button></div></aside><nav class="bawah" aria-label="Menu admin">' + [0, 1, 4, 6].map(function (i) { var n = NAV_ADM[i]; return '<a href="#/admin/' + n[0] + '"' + c(n[0]) + '>' + ik(n[2]) + n[1] + '</a>'; }).join('') + '<button data-aksi="lainnya"' + (['kategori', 'pengguna', 'log', 'pengaturan'].indexOf(a) > -1 ? ' aria-current="page"' : '') + '>' + ik('menu') + 'Lainnya</button></nav>';
      $('#kaki').innerHTML = ''; return;
    }
    var k = function (x) { return x === nav ? ' aria-current="page"' : ''; };
    $('#kerangka').innerHTML = '<header class="kepala"><div>' + merek('', '', '#/') + '<nav class="nav" aria-label="Navigasi utama">' + NAV.map(function (n) { return '<a href="' + n[1] + '"' + k(n[0]) + '>' + n[2] + '</a>'; }).join('') + '</nav>' + (u ? '<a class="akun" href="#/masuk"><b>' + inisial(u.nama) + '</b><span>' + esc(u.nama) + '</span></a>' : '<a class="t o masuk" href="#/masuk">Masuk</a>') + '</div></header><nav class="bawah pub" aria-label="Navigasi bawah">' + NAV.concat([['masuk', '#/masuk', 'Akun', 'user']]).map(function (n) { return '<a href="' + n[1] + '"' + k(n[0]) + '>' + ik(n[3]) + n[2] + '</a>'; }).join('') + '</nav>';
    $('#kaki').innerHTML = '<footer class="kaki"><div><span>' + esc(nama) + ' — katalog template login hotspot. Tidak berafiliasi dengan MikroTik.</span><nav><a href="#/panduan">Panduan</a><a href="#/pasang-iklan">Pasang Iklan</a><a href="#/admin">Dashboard Admin</a></nav></div></footer>';
  }
};
var AKSI_UMUM = {
  ulang: function () { Router.ulang(); },
  unduh: function (b) { Unduhan.mulai(b.getAttribute('data-id'), b); },
  keluar: function () { tutupDialog(); Sesi.hapus(); toast('Anda sudah keluar.'); if (/^#\/admin/.test(location.hash)) location.hash = '#/'; else Router.ulang(); },
  lainnya: function () { buka('<div class="is2"><header><h2>Menu lainnya</h2><button class="ti" data-tutup aria-label="Tutup">' + ik('x') + '</button></header><div class="gulir" style="gap:4px;padding:12px">' + [2, 3, 5, 7].map(function (i) { var n = NAV_ADM[i]; return '<a class="t h besar" style="justify-content:flex-start;color:var(--teks)" data-tutup href="#/admin/' + n[0] + '">' + ik(n[2]) + n[1] + '</a>'; }).join('') + '<a class="t h besar" style="justify-content:flex-start;color:var(--teks)" data-tutup href="#/">' + ik('external-link') + 'Lihat Situs</a><button class="t h besar" style="justify-content:flex-start;color:var(--bahaya)" data-aksi="keluar">' + ik('log-out') + 'Keluar Akun</button></div></div>', 'laci'); }
};
document.addEventListener('click', function (e) { var b = e.target.closest('[data-aksi]'); if (!b || b.disabled) return; var n = b.getAttribute('data-aksi'), h = Router.kini && Router.kini.h, f = (h && h.aksi && h.aksi[n]) || AKSI_UMUM[n]; if (f) f(b, e); });
document.addEventListener('submit', function (e) { var f = e.target, n = f.getAttribute('data-form'), h = Router.kini && Router.kini.h; if (!n) return; e.preventDefault(); if (h && h.form && h.form[n]) h.form[n](f, f.querySelector('button:not([type=button])') || null); });
window.addEventListener('hashchange', function () { tutupDialog(); Router.tampilkan(); });

/* Mulai: gambar dari cache dulu, data terbaru menyusul di latar */
Sesi.mulai(); Data.pulihkan(); Router.tampilkan();
var perbaruiBoot = Router.segarkanDiam; Router.segarkanDiam = function (k) { if (/^(publik\.boot|admin\.ringkasan)/.test(k)) Kerangka.gambar(Router.kini.id); var h = Router.kini && Router.kini.h, d = h && h.muat ? h.muat(Router.param) : []; if (d.some(function (x) { return Data.kunci(x[0], x[1]) === k; })) perbaruiBoot(); };   // hanya digambar ulang bila halaman ini memakai data itu
(window.requestIdleCallback || function (f) { setTimeout(f, 1200); })(function () {
  if (Sesi.token) API.panggil('auth.saya', {}, { diam: true }).then(function (s) { if (JSON.stringify(s) !== JSON.stringify(Sesi.saya)) { Sesi.perbarui(s); Kerangka.gambar(Router.kini.id); } }).catch(function () { });
  if (Sesi.saya && Sesi.saya.admin) muatSkrip('js/admin.js').then(function () { Data.prefetch(window.ADMIN_AWAL); });
  Data.prefetch([BOOT]);
});
if ('serviceWorker' in navigator && location.protocol === 'https:' && !CFG.kirim) navigator.serviceWorker.register('sw.js').catch(function () { });
