/* =========================================================
   PETUALANGAN KATA BAKU — Logika Game, Bank Soal & Audio
   Vanilla JS + Web Audio API + localStorage
   ========================================================= */

(() => {
  "use strict";

  const STORAGE_KEYS = {
    leaderboard: "pkb_leaderboard_v1",
    playerName: "pkb_player_name_v1",
    music: "pkb_music_v1",
  };

  const MAX_LIVES = 3;
  const STEPS_TO_TREASURE = 10;
  const POINTS_CORRECT = 100;
  const TREASURE_BONUS = 500;
  const FEEDBACK_DURATION_MS = 4000;

  const MODE_LABELS = {
    baku: "Kata Baku",
    imbuhan: "Imbuhan",
    eyd: "EYD V",
    campuran: "Campuran",
  };

  // Setiap 5 jawaban benar naik level & timer makin cepat
  const LEVELS = [
    { level: 1, name: "Hutan Bambu", minCorrect: 0, timeLimit: 10, className: "level-1" },
    { level: 2, name: "Sungai Kata", minCorrect: 5, timeLimit: 8, className: "level-2" },
    { level: 3, name: "Gua EYD", minCorrect: 10, timeLimit: 6.5, className: "level-3" },
    { level: 4, name: "Puncak Harta Karun", minCorrect: 15, timeLimit: 5, className: "level-4" },
  ];

  // =========================================================
  // BANK SOAL (58 soal: 30 Kata Baku, 14 Imbuhan, 14 EYD V)
  // =========================================================
  const QUESTION_BANK = [
    // ---------- MODE KATA BAKU (15 Tidak Baku) ----------
    {
      type: "baku",
      prompt: "Apotik",
      answer: "TIDAK BAKU",
      displayCorrect: "TIDAK BAKU (yang baku: APOTEK)",
      explanation:
        "Yang baku adalah APOTEK, bukan APOTIK. Kata ini diserap dari bahasa Belanda 'apotheek' (sepola dengan kata 'apoteker').",
    },
    {
      type: "baku",
      prompt: "Fhoto",
      answer: "TIDAK BAKU",
      displayCorrect: "TIDAK BAKU (yang baku: FOTO)",
      explanation:
        "Yang baku adalah FOTO, bukan FHOTO. Dalam ejaan bahasa Indonesia tidak dipakai gabungan huruf 'fh'.",
    },
    {
      type: "baku",
      prompt: "Jadual",
      answer: "TIDAK BAKU",
      displayCorrect: "TIDAK BAKU (yang baku: JADWAL)",
      explanation:
        "Yang baku adalah JADWAL, bukan JADUAL. Diserap dari bahasa Arab 'jadwaal' sehingga ditulis memakai huruf 'w'.",
    },
    {
      type: "baku",
      prompt: "Praktek",
      answer: "TIDAK BAKU",
      displayCorrect: "TIDAK BAKU (yang baku: PRAKTIK)",
      explanation:
        "Yang baku adalah PRAKTIK, bukan PRAKTEK. Ingat huruf 'i' pada suku kata kedua sesuai KBBI.",
    },
    {
      type: "baku",
      prompt: "Resiko",
      answer: "TIDAK BAKU",
      displayCorrect: "TIDAK BAKU (yang baku: RISIKO)",
      explanation:
        "Yang baku adalah RISIKO, bukan RESIKO. Suku kata pertamanya menggunakan huruf 'i', bukan 'e'.",
    },
    {
      type: "baku",
      prompt: "Merubah",
      answer: "TIDAK BAKU",
      displayCorrect: "TIDAK BAKU (yang baku: MENGUBAH)",
      explanation:
        "Yang baku adalah MENGUBAH, bukan MERUBAH. Kata dasarnya adalah 'ubah' + imbuhan 'meng-', bukan kata 'rubah'.",
    },
    {
      type: "baku",
      prompt: "Berfikir",
      answer: "TIDAK BAKU",
      displayCorrect: "TIDAK BAKU (yang baku: BERPIKIR)",
      explanation:
        "Yang baku adalah BERPIKIR, bukan BERFIKIR. Dalam KBBI kata dasarnya adalah 'pikir' memakai huruf 'p'.",
    },
    {
      type: "baku",
      prompt: "Nasehat",
      answer: "TIDAK BAKU",
      displayCorrect: "TIDAK BAKU (yang baku: NASIHAT)",
      explanation:
        "Yang baku adalah NASIHAT, bukan NASEHAT. Ingat huruf 'i' di tengah kata, bukan 'e'.",
    },
    {
      type: "baku",
      prompt: "Aktifitas",
      answer: "TIDAK BAKU",
      displayCorrect: "TIDAK BAKU (yang baku: AKTIVITAS)",
      explanation:
        "Yang baku adalah AKTIVITAS, bukan AKTIFITAS. Penulisannya memakai huruf 'v', meski kata sifatnya ditulis 'aktif'.",
    },
    {
      type: "baku",
      prompt: "Kwalitas",
      answer: "TIDAK BAKU",
      displayCorrect: "TIDAK BAKU (yang baku: KUALITAS)",
      explanation:
        "Yang baku adalah KUALITAS, bukan KWALITAS. Gunakan huruf 'ua', bukan 'wa'.",
    },
    {
      type: "baku",
      prompt: "Ijin",
      answer: "TIDAK BAKU",
      displayCorrect: "TIDAK BAKU (yang baku: IZIN)",
      explanation:
        "Yang baku adalah IZIN, bukan IJIN. Penulisannya memakai huruf 'z', bukan 'j'.",
    },
    {
      type: "baku",
      prompt: "Kwitansi",
      answer: "TIDAK BAKU",
      displayCorrect: "TIDAK BAKU (yang baku: KUITANSI)",
      explanation:
        "Yang baku adalah KUITANSI, bukan KWITANSI. Gunakan huruf 'ui', bukan 'wi'.",
    },
    {
      type: "baku",
      prompt: "Materai",
      answer: "TIDAK BAKU",
      displayCorrect: "TIDAK BAKU (yang baku: METERAI)",
      explanation:
        "Yang baku adalah METERAI, bukan MATERAI. Huruf pertama sesudah 'm' adalah 'e', sesuai KBBI.",
    },
    {
      type: "baku",
      prompt: "Antri",
      answer: "TIDAK BAKU",
      displayCorrect: "TIDAK BAKU (yang baku: ANTRE)",
      explanation:
        "Yang baku adalah ANTRE, bukan ANTRI. Pastikan diakhiri huruf 'e' sesuai KBBI.",
    },
    {
      type: "baku",
      prompt: "Tehnik",
      answer: "TIDAK BAKU",
      displayCorrect: "TIDAK BAKU (yang baku: TEKNIK)",
      explanation:
        "Yang baku adalah TEKNIK, bukan TEHNIK. Gunakan huruf 'k' setelah 'e', bukan 'h'.",
    },

    // ---------- MODE KATA BAKU (15 Baku) ----------
    {
      type: "baku",
      prompt: "Atlet",
      answer: "BAKU",
      displayCorrect: "BAKU",
      explanation:
        "ATLET adalah bentuk baku (pakai huruf 'e'), sedangkan 'atlit' merupakan bentuk tidak baku.",
    },
    {
      type: "baku",
      prompt: "Utang",
      answer: "BAKU",
      displayCorrect: "BAKU",
      explanation:
        "UTANG adalah bentuk baku menurut KBBI (tanpa huruf 'h'), bukan 'hutang'.",
    },
    {
      type: "baku",
      prompt: "Cabai",
      answer: "BAKU",
      displayCorrect: "BAKU",
      explanation:
        "CABAI adalah bentuk baku (berakhiran 'ai'), sedangkan 'cabe' tidak baku.",
    },
    {
      type: "baku",
      prompt: "Analisis",
      answer: "BAKU",
      displayCorrect: "BAKU",
      explanation:
        "ANALISIS adalah bentuk baku dalam KBBI (berakhiran '-is'), bukan 'analisa'.",
    },
    {
      type: "baku",
      prompt: "Ekstrem",
      answer: "BAKU",
      displayCorrect: "BAKU",
      explanation:
        "EKSTREM adalah bentuk baku (memakai huruf 'e'), bukan 'ekstrim'.",
    },
    {
      type: "baku",
      prompt: "Napas",
      answer: "BAKU",
      displayCorrect: "BAKU",
      explanation:
        "NAPAS adalah bentuk baku dalam KBBI (memakai huruf 'p'), bukan 'nafas'.",
    },
    {
      type: "baku",
      prompt: "Lembap",
      answer: "BAKU",
      displayCorrect: "BAKU",
      explanation:
        "LEMBAP adalah bentuk baku (diakhiri huruf 'p'), bukan 'lembab'.",
    },
    {
      type: "baku",
      prompt: "Telanjur",
      answer: "BAKU",
      displayCorrect: "BAKU",
      explanation:
        "TELANJUR adalah bentuk baku (tanpa huruf 'r' di awal), bukan 'terlanjur'.",
    },
    {
      type: "baku",
      prompt: "Saksama",
      answer: "BAKU",
      displayCorrect: "BAKU",
      explanation:
        "SAKSAMA adalah bentuk baku (pakai 'a'), bukan 'seksama'.",
    },
    {
      type: "baku",
      prompt: "Miliar",
      answer: "BAKU",
      displayCorrect: "BAKU",
      explanation:
        "MILIAR adalah bentuk baku (pakai huruf 'i'), bukan 'milyar'.",
    },
    {
      type: "baku",
      prompt: "Cenderamata",
      answer: "BAKU",
      displayCorrect: "BAKU",
      explanation:
        "CENDERAMATA adalah bentuk baku (pakai 'e' di suku kata kedua), bukan 'cinderamata'.",
    },
    {
      type: "baku",
      prompt: "Sekretaris",
      answer: "BAKU",
      displayCorrect: "BAKU",
      explanation:
        "SEKRETARIS adalah bentuk baku ('-kre-'), bukan 'sekertaris'.",
    },
    {
      type: "baku",
      prompt: "Silakan",
      answer: "BAKU",
      displayCorrect: "BAKU",
      explanation:
        "SILAKAN adalah bentuk baku (tanpa huruf 'h'), berasal dari kata dasar 'sila'.",
    },
    {
      type: "baku",
      prompt: "Zaman",
      answer: "BAKU",
      displayCorrect: "BAKU",
      explanation:
        "ZAMAN adalah bentuk baku menurut KBBI (memakai huruf 'z'), bukan 'jaman'.",
    },
    {
      type: "baku",
      prompt: "Karisma",
      answer: "BAKU",
      displayCorrect: "BAKU",
      explanation:
        "KARISMA adalah bentuk baku (tanpa huruf 'h'), bukan 'kharisma'.",
    },

    // ---------- MODE IMBUHAN (14 Soal) ----------
    {
      type: "imbuhan",
      prompt: "Dia sedang ...baca buku di perpustakaan.",
      options: ["Membaca", "Dibaca", "Berbaca", "Terbaca"],
      answer: "Membaca",
      explanation:
        "Kalimat aktif membutuhkan awalan me- (melakukan tindakan): 'membaca'.",
    },
    {
      type: "imbuhan",
      prompt: "Buku sejarah itu sudah ...baca oleh Dina kemarin.",
      options: ["Membaca", "Dibaca", "Berbaca", "Terbaca"],
      answer: "Dibaca",
      explanation:
        "Kalimat pasif (ada pelaku 'oleh Dina') membutuhkan awalan di-: 'dibaca'.",
    },
    {
      type: "imbuhan",
      prompt: "Peserta lomba ...lari cepat menuju garis finis.",
      options: ["Melari", "Dilari", "Berlari", "Terlari"],
      answer: "Berlari",
      explanation:
        "Kata kerja intransitif (tidak membutuhkan objek) memakai awalan ber-: 'berlari'.",
    },
    {
      type: "imbuhan",
      prompt: "Pintu kelas tiba-tiba ...buka karena tertiup angin.",
      options: ["Membuka", "Dibuka", "Berbuka", "Terbuka"],
      answer: "Terbuka",
      explanation:
        "Awalan ter- menyatakan keadaan atau kejadian yang tidak disengaja: 'terbuka'.",
    },
    {
      type: "imbuhan",
      prompt: "Bising kendaraan dapat ...konsentrasi belajar siswa.",
      options: ["Memengaruhi", "Mempengaruhi", "Dipengaruhi", "Terpengaruh"],
      answer: "Memengaruhi",
      explanation:
        "Hukum KPST: kata dasar 'pengaruh' (huruf 'p' diikuti vokal 'e') luluh saat diberi imbuhan me-i menjadi 'memengaruhi'.",
    },
    {
      type: "imbuhan",
      prompt: "Siswa dianjurkan ...sayur dan buah setiap hari.",
      options: ["Mengkonsumsi", "Mengonsumsi", "Dikonsumsi", "Berkonsumsi"],
      answer: "Mengonsumsi",
      explanation:
        "Hukum KPST: kata dasar 'konsumsi' (huruf 'k' diikuti vokal 'o') luluh menjadi 'mengonsumsi'.",
    },
    {
      type: "imbuhan",
      prompt: "Tarian tradisional itu berhasil ... ribuan penonton.",
      options: ["Mempesona", "Memesona", "Berpesona", "Terpesona"],
      answer: "Memesona",
      explanation:
        "Hukum KPST: kata dasar 'pesona' (huruf 'p' diikuti vokal 'e') luluh menjadi 'memesona'.",
    },
    {
      type: "imbuhan",
      prompt: "Adik belajar ...sepeda di halaman rumah setiap sore.",
      options: ["Mesepeda", "Disepeda", "Bersepeda", "Tersepeda"],
      answer: "Bersepeda",
      explanation:
        "Awalan ber- pada kata benda 'sepeda' bermakna menggunakan atau mengendarai: 'bersepeda'.",
    },
    {
      type: "imbuhan",
      prompt: "Surat undangan rapat sedang ...tulis oleh sekretaris.",
      options: ["Menulis", "Ditulis", "Bertulis", "Tertulis"],
      answer: "Ditulis",
      explanation:
        "Pola kalimat pasif ('sedang ... oleh sekretaris') memakai awalan di-: 'ditulis'.",
    },
    {
      type: "imbuhan",
      prompt: "Raka selalu ...rapikan meja belajarnya sebelum tidur.",
      options: ["Merapikan", "Dirapikan", "Berrapikan", "Terrapikan"],
      answer: "Merapikan",
      explanation:
        "Subjek melakukan tindakan langsung terhadap objek ('meja belajarnya'), sehingga memakai awalan me-: 'merapikan'.",
    },
    {
      type: "imbuhan",
      prompt: "Jari Sinta ...iris pisau saat membantu memotong wortel.",
      options: ["Mengiris", "Diiris", "Beriris", "Teriris"],
      answer: "Teriris",
      explanation:
        "Peristiwa yang terjadi secara tidak sengaja menggunakan awalan ter-: 'teriris'.",
    },
    {
      type: "imbuhan",
      prompt: "Sekolah gencar ...program literasi digital kepada siswa.",
      options: ["Mensosialisasikan", "Menyosialisasikan", "Disosialisasikan", "Bersosialisasi"],
      answer: "Menyosialisasikan",
      explanation:
        "Hukum KPST: kata dasar 'sosialisasi' (huruf 's' diikuti vokal 'o') luluh menjadi 'menyosialisasikan'.",
    },
    {
      type: "imbuhan",
      prompt: "Setiap pagi Senin, seluruh siswa ...baris di lapangan.",
      options: ["Membaris", "Dibaris", "Berbaris", "Terbaris"],
      answer: "Berbaris",
      explanation:
        "Makna melakukan posisi/kegiatan dalam barisan memakai awalan ber-: 'berbaris'.",
    },
    {
      type: "imbuhan",
      prompt: "Jadwal piket kelas akhirnya ... oleh wali kelas.",
      options: ["Diubah", "Dirubah", "Mengubah", "Merubah"],
      answer: "Diubah",
      explanation:
        "Kata dasar 'ubah' jika diberi awalan pasif di- menjadi 'diubah', bukan 'dirubah'.",
    },

    // ---------- MODE EYD V (14 Soal) ----------
    {
      type: "eyd",
      prompt: "Pilih kalimat dengan huruf kapital & tanda baca yang benar:",
      options: [
        "Budi pergi ke Jakarta bersama ayahnya.",
        "Budi pergi ke jakarta bersama ayahnya.",
        "budi pergi ke Jakarta bersama ayahnya.",
        "Budi pergi ke Jakarta bersama ayahnya",
      ],
      answer: "Budi pergi ke Jakarta bersama ayahnya.",
      explanation:
        "Huruf kapital dipakai di awal kalimat dan nama geografi ('Jakarta'), serta diakhiri tanda titik (.).",
    },
    {
      type: "eyd",
      prompt: "Pilih penulisan unsur geografi yang sesuai EYD V:",
      options: [
        "Mereka berenang di sungai saat liburan.",
        "Mereka berenang di Sungai saat liburan.",
        "Mereka berenang disungai saat liburan.",
        "Mereka berenang di sungai saat liburan",
      ],
      answer: "Mereka berenang di sungai saat liburan.",
      explanation:
        "Unsur geografi tanpa nama diri ('sungai') ditulis huruf kecil, kata depan 'di' dipisah, dan kalimat ditutup tanda titik.",
    },
    {
      type: "eyd",
      prompt: "Pilih penulisan nama danau yang tepat sesuai EYD V:",
      options: [
        "Wisatawan itu berkunjung ke Danau Toba.",
        "Wisatawan itu berkunjung ke danau Toba.",
        "Wisatawan itu berkunjung ke danau toba.",
        "Wisatawan itu berkunjung ke Danau toba.",
      ],
      answer: "Wisatawan itu berkunjung ke Danau Toba.",
      explanation:
        "Nama geografi yang diikuti nama diri ditulis dengan huruf awal kapital pada setiap unsurnya: 'Danau Toba'.",
    },
    {
      type: "eyd",
      prompt: "Pilih penulisan nama bahasa dan hari yang benar:",
      options: [
        "Kami belajar bahasa Indonesia setiap Selasa.",
        "Kami belajar Bahasa Indonesia setiap Selasa.",
        "Kami belajar bahasa indonesia setiap selasa.",
        "Kami belajar bahasa Indonesia setiap selasa.",
      ],
      answer: "Kami belajar bahasa Indonesia setiap Selasa.",
      explanation:
        "Menurut EYD V, kata 'bahasa' ditulis kecil, nama bangsa/bahasa ('Indonesia') dan nama hari ('Selasa') diawali kapital.",
    },
    {
      type: "eyd",
      prompt: "Pilih penggunaan tanda koma pada kalimat pertentangan:",
      options: [
        "Dina ingin ikut kemah, tetapi ia sedang sakit.",
        "Dina ingin ikut kemah tetapi ia sedang sakit.",
        "Dina ingin ikut kemah, tetapi ia sedang sakit",
        "Dina ingin ikut kemah. tetapi ia sedang sakit.",
      ],
      answer: "Dina ingin ikut kemah, tetapi ia sedang sakit.",
      explanation:
        "Tanda koma wajib ditulis sebelum kata penghubung pertentangan seperti 'tetapi', 'melainkan', dan 'sedangkan'.",
    },
    {
      type: "eyd",
      prompt: "Pilih penulisan kalimat perincian yang tepat:",
      options: [
        "Ibu membeli apel, jeruk, dan mangga di pasar.",
        "Ibu membeli apel jeruk dan mangga di pasar.",
        "Ibu membeli apel, jeruk dan mangga dipasar.",
        "Ibu membeli apel, jeruk, dan mangga di pasar",
      ],
      answer: "Ibu membeli apel, jeruk, dan mangga di pasar.",
      explanation:
        "Menurut EYD V, tanda koma dipakai di antara unsur perincian termasuk sebelum kata 'dan', serta 'di pasar' ditulis terpisah.",
    },
    {
      type: "eyd",
      prompt: "Pilih penulisan sapaan yang sesuai EYD V:",
      options: [
        "Selamat pagi, Dokter!",
        "Selamat pagi dokter!",
        "Selamat pagi, dokter!",
        "selamat pagi, Dokter!",
      ],
      answer: "Selamat pagi, Dokter!",
      explanation:
        "Kata profesi/gelar yang dipakai sebagai sapaan ('Dokter') diawali huruf kapital dan dipisahkan tanda koma.",
    },
    {
      type: "eyd",
      prompt: "Pilih penulisan kata depan 'di' yang benar:",
      options: [
        "Nia menunggu temannya di depan gerbang sekolah.",
        "Nia menunggu temannya didepan gerbang sekolah.",
        "Nia menunggu temannya di depan gerbang Sekolah.",
        "Nia menunggu temannya di depan gerbang sekolah",
      ],
      answer: "Nia menunggu temannya di depan gerbang sekolah.",
      explanation:
        "Kata depan 'di' penunjuk tempat harus dipisah ('di depan'), dan kata 'sekolah' tanpa nama diri ditulis kecil.",
    },
    {
      type: "eyd",
      prompt: "Pilih penulisan kalimat tanya yang benar:",
      options: [
        "Di mana kamu menyimpan kunci loker?",
        "Dimana kamu menyimpan kunci loker?",
        "Di mana kamu menyimpan kunci loker.",
        "di mana kamu menyimpan kunci loker?",
      ],
      answer: "Di mana kamu menyimpan kunci loker?",
      explanation:
        "'Di mana' merupakan kata depan penunjuk tempat sehingga dipisah, dan kalimat tanya ditutup tanda tanya (?).",
    },
    {
      type: "eyd",
      prompt: "Pilih penulisan awalan pasif 'di-' yang benar:",
      options: [
        "Lukisan pemandangan itu dijual dengan harga terjangkau.",
        "Lukisan pemandangan itu di jual dengan harga terjangkau.",
        "Lukisan pemandangan itu dijual dengan harga terjangkau",
        "lukisan pemandangan itu dijual dengan harga terjangkau.",
      ],
      answer: "Lukisan pemandangan itu dijual dengan harga terjangkau.",
      explanation:
        "'Dijual' adalah kata kerja pasif (bisa diubah menjadi 'menjual'), sehingga awalan 'di-' wajib dirangkai.",
    },
    {
      type: "eyd",
      prompt: "Pilih kalimat majemuk yang tanda komanya benar:",
      options: [
        "Kalau hujan turun, kami akan bermain di dalam kelas.",
        "Kalau hujan turun kami akan bermain di dalam kelas.",
        "Kalau hujan turun, kami akan bermain didalam kelas.",
        "Kalau hujan turun kami akan bermain di dalam kelas",
      ],
      answer: "Kalau hujan turun, kami akan bermain di dalam kelas.",
      explanation:
        "Jika anak kalimat mendahului induk kalimat, pisahkan dengan tanda koma. Kata depan 'di dalam' juga wajib dipisah.",
    },
    {
      type: "eyd",
      prompt: "Pilih penggunaan koma sebelum 'melainkan':",
      options: [
        "Bukan Raka yang terlambat, melainkan Bagas.",
        "Bukan Raka yang terlambat melainkan Bagas.",
        "Bukan raka yang terlambat, melainkan bagas.",
        "Bukan Raka yang terlambat, melainkan Bagas",
      ],
      answer: "Bukan Raka yang terlambat, melainkan Bagas.",
      explanation:
        "Tanda koma wajib diletakkan sebelum kata 'melainkan', dan nama orang ('Raka', 'Bagas') diawali huruf kapital.",
    },
    {
      type: "eyd",
      prompt: "Pilih penulisan nama daerah asal produk yang benar:",
      options: [
        "Ayah gemar minum kopi Gayo di pagi hari.",
        "Ayah gemar minum kopi gayo di pagi hari.",
        "Ayah gemar minum Kopi Gayo di pagi hari.",
        "Ayah gemar minum kopi Gayo dipagi hari.",
      ],
      answer: "Ayah gemar minum kopi Gayo di pagi hari.",
      explanation:
        "Nama geografi yang menyatakan asal daerah ditulis kapital ('kopi Gayo'), sedangkan kata depan 'di pagi hari' dipisah.",
    },
    {
      type: "eyd",
      prompt: "Pilih penulisan nama jabatan yang diikuti nama wilayah:",
      options: [
        "Rapat dibuka oleh Gubernur Papua Barat kemarin.",
        "Rapat dibuka oleh gubernur Papua Barat kemarin.",
        "Rapat dibuka oleh Gubernur papua barat kemarin.",
        "Rapat dibuka oleh gubernur papua barat kemarin.",
      ],
      answer: "Rapat dibuka oleh Gubernur Papua Barat kemarin.",
      explanation:
        "Nama jabatan yang diikuti nama tempat/instansi ditulis dengan huruf awal kapital: 'Gubernur Papua Barat'.",
    },
  ];

  // =========================================================
  // ENGINE AUDIO (Web Audio API murni tanpa file eksternal)
  // =========================================================
  class AudioEngine {
    constructor() {
      this.ctx = null;
      this.musicEnabled = loadMusicPreference();
      this.musicTimer = null;
      this.stepIdx = 0;
      this.isPlayingMusic = false;
      this.tempoMs = 270;
      // Melodi hutan pentatonik ceria (Hz)
      this.melody = [
        261.63, 329.63, 392.0, 523.25, 440.0, 392.0, 329.63, 0,
        293.66, 329.63, 392.0, 440.0, 392.0, 329.63, 293.66, 0,
      ];
      this.bass = [
        130.81, 0, 196.0, 0, 146.83, 0, 196.0, 0,
        164.81, 0, 196.0, 0, 130.81, 0, 146.83, 0,
      ];
    }

    ensureContext() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
          this.ctx = new AudioCtx();
        }
      }
      if (this.ctx && this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
    }

    playTone(freq, duration, type = "triangle", volume = 0.14, delay = 0) {
      if (!this.ctx || !freq) return;
      const now = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(volume, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    }

    playNoiseBurst(duration = 0.08, cutoff = 700, volume = 0.12, delay = 0) {
      if (!this.ctx) return;
      const now = this.ctx.currentTime + delay;
      const bufferSize = Math.floor(this.ctx.sampleRate * duration);
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      const noise = this.ctx.createBufferSource();
      noise.buffer = buffer;
      const filter = this.ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(cutoff, now);
      filter.Q.value = 1.6;
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(volume, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);
      noise.start(now);
    }

    playCorrect() {
      this.ensureContext();
      this.playTone(523.25, 0.12, "triangle", 0.16, 0);
      this.playTone(659.25, 0.14, "triangle", 0.16, 0.09);
      this.playTone(783.99, 0.24, "sine", 0.18, 0.18);
    }

    playFootstep() {
      this.ensureContext();
      this.playNoiseBurst(0.06, 380, 0.15, 0.22);
      this.playTone(135, 0.06, "sine", 0.08, 0.22);
      this.playNoiseBurst(0.06, 420, 0.15, 0.42);
      this.playTone(148, 0.06, "sine", 0.08, 0.42);
    }

    playWrong() {
      this.ensureContext();
      this.playTone(220, 0.18, "sawtooth", 0.11, 0);
      this.playTone(174.61, 0.28, "sawtooth", 0.11, 0.13);
    }

    playTimeout() {
      this.ensureContext();
      this.playNoiseBurst(0.28, 300, 0.16, 0);
      this.playTone(196, 0.2, "sawtooth", 0.1, 0.05);
      this.playTone(130.81, 0.34, "sawtooth", 0.1, 0.22);
    }

    playLevelUp() {
      this.ensureContext();
      [523.25, 659.25, 783.99, 1046.5].forEach((n, i) => {
        this.playTone(n, 0.22, "triangle", 0.16, i * 0.1);
      });
    }

    playTreasure() {
      this.ensureContext();
      [587.33, 739.99, 880.0, 1174.66, 1479.98].forEach((n, i) => {
        this.playTone(n, 0.25, "sine", 0.16, i * 0.09);
      });
    }

    setTempoByLevel(level) {
      const map = { 1: 270, 2: 245, 3: 220, 4: 195 };
      const nextTempo = map[level] || 270;
      if (nextTempo !== this.tempoMs) {
        this.tempoMs = nextTempo;
        if (this.isPlayingMusic) {
          this.stopMusic();
          this.startMusic();
        }
      }
    }

    startMusic() {
      if (!this.musicEnabled || this.isPlayingMusic) return;
      this.ensureContext();
      this.isPlayingMusic = true;
      this.musicTimer = window.setInterval(() => {
        if (!this.musicEnabled || !this.ctx || this.ctx.state !== "running") return;
        const m = this.melody[this.stepIdx % this.melody.length];
        const b = this.bass[this.stepIdx % this.bass.length];
        if (m) this.playTone(m, 0.18, "triangle", 0.045, 0);
        if (b) this.playTone(b, 0.22, "sine", 0.055, 0);
        if (this.stepIdx % 2 === 1) {
          this.playNoiseBurst(0.03, 2800, 0.018, 0);
        }
        this.stepIdx++;
      }, this.tempoMs);
    }

    stopMusic() {
      if (this.musicTimer) {
        window.clearInterval(this.musicTimer);
        this.musicTimer = null;
      }
      this.isPlayingMusic = false;
    }

    toggleMusic(shouldPlayNow) {
      this.musicEnabled = !this.musicEnabled;
      saveMusicPreference(this.musicEnabled);
      if (this.musicEnabled) {
        this.ensureContext();
        if (shouldPlayNow) this.startMusic();
      } else {
        this.stopMusic();
      }
      return this.musicEnabled;
    }
  }

  // =========================================================
  // PENYIMPANAN LOCALSTORAGE
  // =========================================================
  function loadLeaderboard() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.leaderboard);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function saveLeaderboardEntry(entry) {
    try {
      const list = loadLeaderboard();
      list.push(entry);
      list.sort((a, b) => {
        if (b.score !== a.score) return b.score - a.score;
        if (b.accuracy !== a.accuracy) return b.accuracy - a.accuracy;
        return b.timestamp - a.timestamp;
      });
      localStorage.setItem(STORAGE_KEYS.leaderboard, JSON.stringify(list.slice(0, 5)));
    } catch {
      // Abaikan jika penyimpanan dibatasi browser
    }
  }

  function clearLeaderboard() {
    try {
      localStorage.removeItem(STORAGE_KEYS.leaderboard);
    } catch {
      // Abaikan
    }
  }

  function loadPlayerName() {
    try {
      return localStorage.getItem(STORAGE_KEYS.playerName) || "";
    } catch {
      return "";
    }
  }

  function savePlayerName(name) {
    try {
      localStorage.setItem(STORAGE_KEYS.playerName, name);
    } catch {
      // Abaikan
    }
  }

  function loadMusicPreference() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.music);
      return raw === null ? true : raw === "1";
    } catch {
      return true;
    }
  }

  function saveMusicPreference(enabled) {
    try {
      localStorage.setItem(STORAGE_KEYS.music, enabled ? "1" : "0");
    } catch {
      // Abaikan
    }
  }

  // =========================================================
  // HELPER UTILITAS
  // =========================================================
  function shuffle(array) {
    const arr = array.slice();
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  function getLevelByCorrect(correctCount) {
    let current = LEVELS[0];
    for (const lvl of LEVELS) {
      if (correctCount >= lvl.minCorrect) current = lvl;
    }
    return current;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  // =========================================================
  // REFERENSI DOM
  // =========================================================
  const dom = {
    body: document.body,
    musicToggle: document.getElementById("music-toggle"),
    startScreen: document.getElementById("start-screen"),
    gameScreen: document.getElementById("game-screen"),
    gameoverScreen: document.getElementById("gameover-screen"),
    playerName: document.getElementById("player-name"),
    modeCards: Array.from(document.querySelectorAll(".mode-card")),
    btnStart: document.getElementById("btn-start"),
    leaderboardList: document.getElementById("leaderboard-list"),
    btnResetLb: document.getElementById("btn-reset-lb"),
    btnExitMenu: document.getElementById("btn-exit-menu"),
    hudLevel: document.getElementById("hud-level"),
    hudZone: document.getElementById("hud-zone"),
    hudScore: document.getElementById("hud-score"),
    hudLives: document.getElementById("hud-lives"),
    timerText: document.getElementById("timer-text"),
    timerTrack: document.getElementById("timer-track"),
    timerBar: document.getElementById("timer-bar"),
    qCategory: document.getElementById("q-category"),
    qStreak: document.getElementById("q-streak"),
    qNumber: document.getElementById("q-number"),
    qPrompt: document.getElementById("q-prompt"),
    qSubprompt: document.getElementById("q-subprompt"),
    answerGrid: document.getElementById("answer-grid"),
    progressLabel: document.getElementById("progress-label"),
    levelNextHint: document.getElementById("level-next-hint"),
    trackPlanks: document.getElementById("track-planks"),
    explorerChar: document.getElementById("explorer-char"),
    treasureChest: document.getElementById("treasure-chest"),
    feedbackOverlay: document.getElementById("feedback-overlay"),
    feedbackCard: document.getElementById("feedback-card"),
    fbBadge: document.getElementById("fb-badge"),
    fbTitle: document.getElementById("fb-title"),
    fbBonus: document.getElementById("fb-bonus"),
    fbExplanation: document.getElementById("fb-explanation"),
    fbProgressBar: document.getElementById("fb-progress-bar"),
    btnNextQ: document.getElementById("btn-next-q"),
    goTitle: document.getElementById("go-title"),
    goSubtitle: document.getElementById("go-subtitle"),
    goScore: document.getElementById("go-score"),
    goCorrect: document.getElementById("go-correct"),
    goAccuracy: document.getElementById("go-accuracy"),
    goMaxLevel: document.getElementById("go-max-level"),
    wrongList: document.getElementById("wrong-list"),
    btnPlayAgain: document.getElementById("btn-play-again"),
    btnBackMenu: document.getElementById("btn-back-menu"),
  };

  // =========================================================
  // STATE PERMAINAN
  // =========================================================
  const audio = new AudioEngine();
  const state = {
    phase: "start", // start | playing | feedback | gameover
    selectedMode: "baku",
    playerName: "Penjelajah",
    score: 0,
    lives: MAX_LIVES,
    correctCount: 0,
    answeredCount: 0,
    streak: 0,
    currentLevelObj: LEVELS[0],
    maxLevelObj: LEVELS[0],
    zone: 1,
    stepInZone: 0,
    queue: [],
    queueIdx: 0,
    currentQuestion: null,
    currentButtons: [],
    wrongItems: [],
    timerRaf: null,
    timerStart: 0,
    timerDurationMs: 10000,
    feedbackRaf: null,
    feedbackStart: 0,
    advancing: false,
    resetConfirmTimer: null,
  };

  // =========================================================
  // INISIALISASI UI
  // =========================================================
  function init() {
    dom.playerName.value = loadPlayerName();
    renderPlanks();
    renderLeaderboard();
    updateMusicButton();

    dom.modeCards.forEach((card) => {
      card.addEventListener("click", () => {
        state.selectedMode = card.dataset.mode;
        dom.modeCards.forEach((c) => {
          const active = c === card;
          c.classList.toggle("selected", active);
          c.setAttribute("aria-pressed", String(active));
        });
      });
    });

    dom.btnStart.addEventListener("click", startGame);
    dom.btnPlayAgain.addEventListener("click", startGame);
    dom.btnBackMenu.addEventListener("click", goToMenu);
    dom.btnExitMenu.addEventListener("click", goToMenu);
    dom.btnNextQ.addEventListener("click", finishFeedback);

    dom.musicToggle.addEventListener("click", () => {
      const shouldPlay = state.phase === "playing" || state.phase === "feedback";
      audio.toggleMusic(shouldPlay);
      updateMusicButton();
    });

    dom.btnResetLb.addEventListener("click", handleResetLeaderboard);
    window.addEventListener("keydown", handleKeyDown);
  }

  function updateMusicButton() {
    const icon = dom.musicToggle.querySelector(".music-icon");
    const label = dom.musicToggle.querySelector(".music-label");
    if (audio.musicEnabled) {
      dom.musicToggle.classList.remove("off");
      dom.musicToggle.setAttribute("aria-pressed", "true");
      icon.textContent = "🎵";
      label.textContent = "Musik: ON";
    } else {
      dom.musicToggle.classList.add("off");
      dom.musicToggle.setAttribute("aria-pressed", "false");
      icon.textContent = "🔇";
      label.textContent = "Musik: OFF";
    }
  }

  function handleResetLeaderboard() {
    if (!dom.btnResetLb.classList.contains("confirm")) {
      dom.btnResetLb.classList.add("confirm");
      dom.btnResetLb.textContent = "Yakin?";
      state.resetConfirmTimer = window.setTimeout(() => {
        dom.btnResetLb.classList.remove("confirm");
        dom.btnResetLb.textContent = "Reset";
      }, 3000);
      return;
    }
    window.clearTimeout(state.resetConfirmTimer);
    dom.btnResetLb.classList.remove("confirm");
    dom.btnResetLb.textContent = "Reset";
    clearLeaderboard();
    renderLeaderboard();
  }

  function showScreen(target) {
    [dom.startScreen, dom.gameScreen, dom.gameoverScreen].forEach((s) => {
      s.classList.toggle("active", s === target);
    });
  }

  function renderLeaderboard() {
    const scores = loadLeaderboard();
    if (scores.length === 0) {
      dom.leaderboardList.innerHTML =
        '<li class="lb-empty">Belum ada skor tersimpan. Jadilah penjelajah pertama!</li>';
      return;
    }
    const medals = ["🥇", "🥈", "🥉", "4", "5"];
    dom.leaderboardList.innerHTML = scores
      .map((entry, idx) => {
        return `
          <li class="lb-item">
            <span class="lb-left">
              <span class="lb-rank">${medals[idx] || idx + 1}</span>
              <span class="lb-name">${escapeHtml(entry.name)}</span>
              <span class="lb-mode">${escapeHtml(entry.modeLabel)}</span>
            </span>
            <span class="lb-score">${entry.score} pts · ${entry.accuracy}%</span>
          </li>
        `;
      })
      .join("");
  }

  function renderPlanks() {
    let html = "";
    for (let i = 0; i <= STEPS_TO_TREASURE; i++) {
      html += `<span class="plank" data-plank="${i}"></span>`;
    }
    dom.trackPlanks.innerHTML = html;
  }

  // =========================================================
  // ALUR UTAMA PERMAINAN
  // =========================================================
  function buildQuestionPool(mode) {
    if (mode === "campuran") return QUESTION_BANK.slice();
    return QUESTION_BANK.filter((q) => q.type === mode);
  }

  function startGame() {
    stopAllTimers();
    const typedName = dom.playerName.value.trim();
    state.playerName = typedName || "Penjelajah";
    savePlayerName(typedName);

    state.score = 0;
    state.lives = MAX_LIVES;
    state.correctCount = 0;
    state.answeredCount = 0;
    state.streak = 0;
    state.currentLevelObj = LEVELS[0];
    state.maxLevelObj = LEVELS[0];
    state.zone = 1;
    state.stepInZone = 0;
    state.wrongItems = [];
    state.queue = shuffle(buildQuestionPool(state.selectedMode));
    state.queueIdx = 0;
    state.advancing = false;

    applyLevelTheme(LEVELS[0]);
    updateHUD();
    updateTrackVisual(false);
    dom.feedbackOverlay.classList.add("hidden");
    showScreen(dom.gameScreen);

    // Mulai audio saat klik MULAI
    audio.ensureContext();
    audio.setTempoByLevel(1);
    audio.startMusic();

    loadNextQuestion();
  }

  function goToMenu() {
    stopAllTimers();
    audio.stopMusic();
    state.phase = "start";
    dom.feedbackOverlay.classList.add("hidden");
    applyLevelTheme(LEVELS[0]);
    renderLeaderboard();
    showScreen(dom.startScreen);
  }

  function applyLevelTheme(lvl) {
    LEVELS.forEach((l) => dom.body.classList.remove(l.className));
    dom.body.classList.add(lvl.className);
  }

  function updateHUD(scorePop = false) {
    dom.hudLevel.textContent = `Lv.${state.currentLevelObj.level} ${state.currentLevelObj.name}`;
    dom.hudZone.textContent = `Zona ${state.zone}`;
    dom.hudScore.textContent = String(state.score);

    if (scorePop) {
      dom.hudScore.parentElement.classList.remove("pop");
      void dom.hudScore.parentElement.offsetWidth;
      dom.hudScore.parentElement.classList.add("pop");
    }

    let heartsHtml = "";
    for (let i = 0; i < MAX_LIVES; i++) {
      heartsHtml += `<span class="heart ${i >= state.lives ? "lost" : ""}" aria-hidden="true">❤️</span>`;
    }
    dom.hudLives.innerHTML = heartsHtml;
    dom.hudLives.setAttribute("aria-label", `Nyawa tersisa ${state.lives}`);

    const remainingToLevel =
      state.currentLevelObj.level < 4 ? 5 - (state.correctCount % 5) : 0;
    dom.levelNextHint.textContent =
      remainingToLevel > 0
        ? `${remainingToLevel} benar lagi → Naik Level`
        : "Level Maksimal Tercapai!";
  }

  function updateTrackVisual(animateWalk) {
    dom.progressLabel.textContent = `Langkah ${state.stepInZone} / ${STEPS_TO_TREASURE} menuju Harta Karun`;
    dom.explorerChar.style.setProperty("--step", String(state.stepInZone));

    const planks = dom.trackPlanks.querySelectorAll(".plank");
    planks.forEach((p, idx) => {
      p.classList.toggle("passed", idx < state.stepInZone);
    });

    if (animateWalk) {
      dom.explorerChar.classList.remove("walking");
      void dom.explorerChar.offsetWidth;
      dom.explorerChar.classList.add("walking");
    }
  }

  function getNextQuestion() {
    if (state.queueIdx >= state.queue.length) {
      const lastPrompt = state.currentQuestion ? state.currentQuestion.prompt : null;
      state.queue = shuffle(buildQuestionPool(state.selectedMode));
      state.queueIdx = 0;
      if (lastPrompt && state.queue.length > 1 && state.queue[0].prompt === lastPrompt) {
        [state.queue[0], state.queue[1]] = [state.queue[1], state.queue[0]];
      }
    }
    return state.queue[state.queueIdx++];
  }

  function loadNextQuestion() {
    stopAllTimers();
    if (state.stepInZone === STEPS_TO_TREASURE) {
      state.stepInZone = 0;
      state.zone += 1;
      dom.treasureChest.classList.remove("open");
      updateTrackVisual(false);
    }

    const q = getNextQuestion();
    state.currentQuestion = q;
    state.phase = "playing";
    state.advancing = false;

    const categoryNames = { baku: "KATA BAKU", imbuhan: "IMBUHAN", eyd: "EYD V" };
    dom.qCategory.textContent = categoryNames[q.type];
    dom.qNumber.textContent = `Soal #${state.answeredCount + 1}`;

    if (state.streak >= 2) {
      dom.qStreak.textContent = `🔥 ${state.streak}x Beruntun`;
      dom.qStreak.classList.remove("hidden");
    } else {
      dom.qStreak.classList.add("hidden");
    }

    dom.qPrompt.textContent = q.prompt;
    dom.qPrompt.classList.toggle("word-mode", q.type === "baku");
    dom.qPrompt.classList.toggle("sentence-mode", q.type !== "baku");

    if (q.type === "baku") {
      dom.qSubprompt.textContent = "Apakah kata di atas termasuk baku atau tidak baku?";
      dom.answerGrid.className = "answer-grid two-cols";
      renderButtons([
        { label: "BAKU", cls: "btn-baku" },
        { label: "TIDAK BAKU", cls: "btn-tidak-baku" },
      ]);
    } else if (q.type === "imbuhan") {
      dom.qSubprompt.textContent = "Pilih bentuk kata berimbuhan yang paling tepat!";
      dom.answerGrid.className = "answer-grid four-cols";
      renderButtons(shuffle(q.options).map((opt) => ({ label: opt, cls: "btn-option" })));
    } else {
      dom.qSubprompt.textContent = "Pilih satu kalimat yang penulisannya paling tepat!";
      dom.answerGrid.className = "answer-grid sentence-cols";
      renderButtons(
        shuffle(q.options).map((opt) => ({ label: opt, cls: "btn-option sentence-opt" }))
      );
    }

    updateHUD();
    startQuestionTimer(state.currentLevelObj.timeLimit);
  }

  function renderButtons(items) {
    dom.answerGrid.innerHTML = "";
    state.currentButtons = items.map((item, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `ans-btn ${item.cls}`;
      btn.dataset.value = item.label;

      const key = document.createElement("span");
      key.className = "key-badge";
      key.textContent = String(idx + 1);

      const text = document.createElement("span");
      text.textContent = item.label;

      btn.appendChild(key);
      btn.appendChild(text);
      btn.addEventListener("click", () => handleAnswer(item.label, btn));
      dom.answerGrid.appendChild(btn);
      return btn;
    });
  }

  function startQuestionTimer(seconds) {
    state.timerDurationMs = seconds * 1000;
    state.timerStart = performance.now();
    dom.timerTrack.classList.remove("shaking");
    dom.timerBar.classList.remove("warn", "danger");
    dom.timerBar.style.width = "100%";
    dom.timerText.textContent = `${seconds.toFixed(1)} dtk`;

    const tick = (now) => {
      if (state.phase !== "playing") return;
      const elapsed = now - state.timerStart;
      const remaining = Math.max(0, state.timerDurationMs - elapsed);
      const ratio = remaining / state.timerDurationMs;

      dom.timerBar.style.width = `${(ratio * 100).toFixed(2)}%`;
      dom.timerText.textContent = `${(remaining / 1000).toFixed(1)} dtk`;

      if (ratio <= 0.3) {
        dom.timerBar.classList.add("danger");
        dom.timerBar.classList.remove("warn");
        dom.timerTrack.classList.add("shaking");
      } else if (ratio <= 0.55) {
        dom.timerBar.classList.add("warn");
      }

      if (remaining <= 0) {
        handleTimeout();
        return;
      }
      state.timerRaf = window.requestAnimationFrame(tick);
    };

    state.timerRaf = window.requestAnimationFrame(tick);
  }

  function stopQuestionTimer() {
    if (state.timerRaf) {
      window.cancelAnimationFrame(state.timerRaf);
      state.timerRaf = null;
    }
    dom.timerTrack.classList.remove("shaking");
  }

  function stopAllTimers() {
    stopQuestionTimer();
    if (state.feedbackRaf) {
      window.cancelAnimationFrame(state.feedbackRaf);
      state.feedbackRaf = null;
    }
  }

  function lockAnswerButtons(selectedValue) {
    state.currentButtons.forEach((btn) => {
      btn.disabled = true;
      const val = btn.dataset.value;
      if (val === state.currentQuestion.answer) {
        btn.classList.add("correct-reveal");
      } else if (selectedValue && val === selectedValue) {
        btn.classList.add("wrong-reveal");
      }
    });
  }

  function handleAnswer(selectedValue) {
    if (state.phase !== "playing") return;
    stopQuestionTimer();
    state.phase = "feedback";
    state.answeredCount += 1;

    const q = state.currentQuestion;
    const isCorrect = selectedValue === q.answer;
    lockAnswerButtons(selectedValue);

    const bonuses = [];
    if (isCorrect) {
      state.score += POINTS_CORRECT;
      state.correctCount += 1;
      state.streak += 1;
      state.stepInZone += 1;

      audio.playCorrect();
      audio.playFootstep();
      updateTrackVisual(true);

      // Cek Harta Karun (10 langkah)
      if (state.stepInZone === STEPS_TO_TREASURE) {
        state.score += TREASURE_BONUS;
        dom.treasureChest.classList.add("open");
        audio.playTreasure();
        bonuses.push(`🎁 Peti Harta Karun terbuka! +${TREASURE_BONUS} bonus poin!`);
      }

      // Cek Naik Level (setiap 5 jawaban benar)
      const nextLevel = getLevelByCorrect(state.correctCount);
      if (nextLevel.level > state.currentLevelObj.level) {
        state.currentLevelObj = nextLevel;
        if (nextLevel.level > state.maxLevelObj.level) {
          state.maxLevelObj = nextLevel;
        }
        applyLevelTheme(nextLevel);
        audio.setTempoByLevel(nextLevel.level);
        audio.playLevelUp();
        bonuses.push(
          `⬆️ Naik ke Level ${nextLevel.level}: ${nextLevel.name}! Waktu menjadi ${nextLevel.timeLimit} detik.`
        );
      }

      updateHUD(true);
      showFeedback("correct", "BENAR! +100 Poin", bonuses.join(" "), `Benar! ${q.explanation}`);
    } else {
      state.streak = 0;
      state.lives = Math.max(0, state.lives - 1);
      audio.playWrong();
      shakeCurrentPlank();
      recordWrongItem(q, selectedValue);
      updateHUD(false);
      showFeedback(
        "wrong",
        "Kurang Tepat! -1 Nyawa",
        "",
        `Jawaban yang benar: ${q.displayCorrect || q.answer}. ${q.explanation}`
      );
    }
  }

  function handleTimeout() {
    if (state.phase !== "playing") return;
    stopQuestionTimer();
    state.phase = "feedback";
    state.answeredCount += 1;
    state.streak = 0;
    state.lives = Math.max(0, state.lives - 1);

    lockAnswerButtons(null);
    audio.playTimeout();
    shakeCurrentPlank();
    recordWrongItem(state.currentQuestion, "Waktu habis");
    updateHUD(false);

    const q = state.currentQuestion;
    showFeedback(
      "timeout",
      "Jembatan Runtuh! -1 Nyawa",
      "Waktu habis sebelum kamu memilih jawaban.",
      `Jawaban yang benar: ${q.displayCorrect || q.answer}. ${q.explanation}`
    );
  }

  function shakeCurrentPlank() {
    const plank = dom.trackPlanks.querySelector(`[data-plank="${state.stepInZone}"]`);
    if (plank) {
      plank.classList.remove("cracked");
      void plank.offsetWidth;
      plank.classList.add("cracked");
    }
  }

  function recordWrongItem(question, userChoice) {
    state.wrongItems.push({
      prompt: question.prompt,
      userChoice,
      correctAnswer: question.displayCorrect || question.answer,
      explanation: question.explanation,
    });
  }

  function showFeedback(kind, title, bonusText, explanation) {
    dom.feedbackCard.className = `feedback-card ${kind === "correct" ? "" : kind}`;
    dom.fbBadge.textContent =
      kind === "correct" ? "BENAR" : kind === "timeout" ? "WAKTU HABIS" : "SALAH";
    dom.fbTitle.textContent = title;

    if (bonusText) {
      dom.fbBonus.textContent = bonusText;
      dom.fbBonus.classList.remove("hidden");
    } else {
      dom.fbBonus.classList.add("hidden");
    }

    dom.fbExplanation.textContent = explanation;
    dom.btnNextQ.textContent = state.lives === 0 ? "Lihat Hasil Akhir →" : "Lanjut Sekarang →";
    dom.fbProgressBar.style.width = "100%";
    dom.feedbackOverlay.classList.remove("hidden");

    state.feedbackStart = performance.now();
    const tickFeedback = (now) => {
      if (state.phase !== "feedback") return;
      const elapsed = now - state.feedbackStart;
      const ratio = Math.max(0, 1 - elapsed / FEEDBACK_DURATION_MS);
      dom.fbProgressBar.style.width = `${(ratio * 100).toFixed(2)}%`;
      if (ratio <= 0) {
        finishFeedback();
        return;
      }
      state.feedbackRaf = window.requestAnimationFrame(tickFeedback);
    };
    state.feedbackRaf = window.requestAnimationFrame(tickFeedback);
  }

  function finishFeedback() {
    if (state.phase !== "feedback" || state.advancing) return;
    state.advancing = true;
    stopAllTimers();
    dom.feedbackOverlay.classList.add("hidden");

    if (state.lives <= 0) {
      endGame();
    } else {
      loadNextQuestion();
    }
  }

  function endGame() {
    state.phase = "gameover";
    stopAllTimers();
    audio.stopMusic();

    const accuracy =
      state.answeredCount > 0
        ? Math.round((state.correctCount / state.answeredCount) * 100)
        : 0;

    saveLeaderboardEntry({
      name: state.playerName,
      modeLabel: MODE_LABELS[state.selectedMode],
      score: state.score,
      correct: state.correctCount,
      total: state.answeredCount,
      accuracy,
      maxLevel: `Lv.${state.maxLevelObj.level} ${state.maxLevelObj.name}`,
      timestamp: Date.now(),
    });

    dom.goTitle.textContent =
      state.correctCount >= 15
        ? "Legenda Hutan Kata!"
        : state.correctCount >= 5
        ? "Penjelajah Hebat!"
        : "Petualangan Selesai!";
    dom.goSubtitle.textContent = `${state.playerName} • Mode ${MODE_LABELS[state.selectedMode]}`;
    dom.goScore.textContent = String(state.score);
    dom.goCorrect.textContent = `${state.correctCount} / ${state.answeredCount}`;
    dom.goAccuracy.textContent = `${accuracy}%`;
    dom.goMaxLevel.textContent = `Lv.${state.maxLevelObj.level} ${state.maxLevelObj.name}`;

    const shownWrong = state.wrongItems.slice(0, 5);
    if (shownWrong.length === 0) {
      dom.wrongList.innerHTML =
        '<p class="wrong-exp">Tidak ada soal yang salah. Luar biasa!</p>';
    } else {
      dom.wrongList.innerHTML = shownWrong
        .map(
          (item, i) => `
          <div class="wrong-item">
            <div class="wrong-q">${i + 1}. ${escapeHtml(item.prompt)}</div>
            <div class="wrong-meta">
              Jawabanmu: <span class="user-ans">${escapeHtml(item.userChoice)}</span> |
              Benar: <span class="right-ans">${escapeHtml(item.correctAnswer)}</span>
            </div>
            <div class="wrong-exp">${escapeHtml(item.explanation)}</div>
          </div>
        `
        )
        .join("");
    }

    showScreen(dom.gameoverScreen);
  }

  // =========================================================
  // SHORTCUT KEYBOARD (1-4 & Enter/Space)
  // =========================================================
  function handleKeyDown(event) {
    if (document.activeElement === dom.playerName) return;

    if (state.phase === "playing") {
      const keyNum = Number(event.key);
      if (keyNum >= 1 && keyNum <= state.currentButtons.length) {
        event.preventDefault();
        state.currentButtons[keyNum - 1].click();
      }
    } else if (state.phase === "feedback") {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        finishFeedback();
      }
    }
  }

  init();
})();