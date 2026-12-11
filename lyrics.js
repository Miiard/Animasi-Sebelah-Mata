/* ═══════════════════════════════════════════════════════════════
   lyrics.js — lirik & jadwal tampilnya. Ini satu-satunya file yang
   perlu kamu isi.

   at     : menit lagu saat lirik MUNCUL (mm:ss, sesuai lagu aslinya)
   until  : (opsional) menit lagu saat lirik HILANG. Kalau dikosongkan,
            lirik hilang sedikit sebelum lirik berikutnya muncul.
   text   : isi lirik. Boleh kosong: kalau kosong, barisnya dilewati.
   stagger: (opsional) jeda antar kata dalam detik, makin besar makin
            pelan. Kalau dikosongkan, diatur otomatis mengikuti jumlah kata.
   ═══════════════════════════════════════════════════════════════ */
window.EYE_LYRICS_OFFSET = 30;   // file mp3 sudah dipotong mulai menit 00:30

window.EYE_LYRICS = [
  { at: '00:33', until: '00:39.6', text: 'tapi sebelah mataku\nyang lain menyadari' },
  { at: '00:40', until: '00:44.6', text: 'gelap adalah teman setia' },
  { at: '00:45', until: '00:51.6', text: 'dari waktu waktu yang hilang' },
];
