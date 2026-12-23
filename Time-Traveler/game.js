/* ============================================================================
   TIME TRAVELER - Penjelajah Sejarah Indonesia
   Pure Vanilla JS + LocalStorage + Web Audio API (tanpa aset eksternal)
   ============================================================================ */

(() => {
  "use strict";

  /* -------------------- KONSTANTA & KONFIGURASI -------------------- */
  const STORAGE_KEY_LB = "time_traveler_sejarah_lb_v1";
  const STORAGE_KEY_MUTE = "time_traveler_sejarah_mute_v1";
  const FACT_DURATION_MS = 4000;
  const POINTS_PER_CORRECT = 100;
  const MAX_LIVES = 3;
  const CORRECT_PER_LEVEL = 5;

  const ERA_META = {
    kemerdekaan: {
      label: "Era Kemerdekaan",
      shortLabel: "1945–1949",
      minYear: 1945,
      maxYear: 1949,
      rangeLabel: "1945 – 1949",
    },
    ordelamabaru: {
      label: "Orde Lama & Baru",
      shortLabel: "1950–1998",
      minYear: 1950,
      maxYear: 1998,
      rangeLabel: "1950 – 1998",
    },
    reformasi: {
      label: "Era Reformasi",
      shortLabel: "1998–Sekarang",
      minYear: 1998,
      maxYear: 2024,
      rangeLabel: "1998 – 2024",
    },
    campuran: {
      label: "Campuran Semua Era",
      shortLabel: "1908–Sekarang",
      minYear: 1908,
      maxYear: 2024,
      rangeLabel: "1908 – 2024",
    },
  };

  /* -------------------- BANK SOAL (48 PERISTIWA NYATA) -------------------- */
  // Catatan: Peristiwa pra-kemerdekaan (1908, 1928, 1942) masuk pada mode "Campuran Semua Era".
  const EVENTS_BANK = [
    // === PRA-KEMERDEKAAN (3 soal) ===
    {
      title: "Lahirnya Organisasi Budi Utomo",
      year: 1908,
      dateText: "20 Mei 1908",
      era: "pramerdeka",
      emoji: "🏛️",
      diff: 1,
      fact: "Didirikan para mahasiswa STOVIA di Jakarta sebagai tonggak awal kebangkitan nasional Indonesia.",
    },
    {
      title: "Ikrar Sumpah Pemuda",
      year: 1928,
      dateText: "28 Oktober 1928",
      era: "pramerdeka",
      emoji: "✊",
      diff: 1,
      fact: "Pemuda dari berbagai daerah berikrar bertumpah darah satu, berbangsa satu, dan berbahasa persatuan Indonesia.",
    },
    {
      title: "Perjanjian Kalijati (Belanda Menyerah kepada Jepang)",
      year: 1942,
      dateText: "8 Maret 1942",
      era: "pramerdeka",
      emoji: "⚔️",
      diff: 2,
      fact: "Hindia Belanda menyerah tanpa syarat kepada Jepang di Subang sehingga masa pendudukan Jepang dimulai.",
    },

    // === ERA KEMERDEKAAN 1945–1949 (13 soal) ===
    {
      title: "Peristiwa Rengasdengklok",
      year: 1945,
      dateText: "16 Agustus 1945",
      era: "kemerdekaan",
      emoji: "🚗",
      diff: 2,
      fact: "Golongan pemuda mengamankan Soekarno dan Hatta ke Rengasdengklok agar proklamasi segera dilaksanakan.",
    },
    {
      title: "Proklamasi Kemerdekaan Indonesia",
      year: 1945,
      dateText: "17 Agustus 1945",
      era: "kemerdekaan",
      emoji: "🇮🇩",
      diff: 1,
      fact: "Soekarno didampingi Mohammad Hatta membacakan teks Proklamasi di Jalan Pegangsaan Timur No. 56, Jakarta.",
    },
    {
      title: "Sidang Pertama PPKI: Pengesahan Konstitusi & Pemilihan Presiden",
      year: 1945,
      dateText: "18 Agustus 1945",
      era: "kemerdekaan",
      emoji: "📜",
      diff: 1,
      fact: "PPKI mengesahkan UUD 1945 sekaligus mengangkat Soekarno sebagai Presiden dan Mohammad Hatta sebagai Wakil Presiden.",
    },
    {
      title: "Pertempuran Surabaya (Hari Pahlawan)",
      year: 1945,
      dateText: "10 November 1945",
      era: "kemerdekaan",
      emoji: "🔥",
      diff: 1,
      fact: "Arek-arek Suroboyo menolak ultimatum Sekutu dan bertempur sengit hingga dikenang sebagai Hari Pahlawan.",
    },
    {
      title: "Akhir Palagan Ambarawa",
      year: 1945,
      dateText: "15 Desember 1945",
      era: "kemerdekaan",
      emoji: "🛡️",
      diff: 3,
      fact: "Pasukan Indonesia di bawah Kolonel Soedirman memukul mundur tentara Sekutu dari Ambarawa menuju Semarang.",
    },
    {
      title: "Peristiwa Bandung Lautan Api",
      year: 1946,
      dateText: "23 Maret 1946",
      era: "kemerdekaan",
      emoji: "🔥",
      diff: 1,
      fact: "Rakyat dan pejuang membumihanguskan Bandung Selatan agar tidak dipakai Sekutu dan NICA sebagai markas militer.",
    },
    {
      title: "Penandatanganan Perjanjian Linggarjati",
      year: 1947,
      dateText: "25 Maret 1947",
      era: "kemerdekaan",
      emoji: "✍️",
      diff: 2,
      fact: "Setelah dirundingkan pada November 1946, perjanjian ini ditandatangani dan mengakui RI atas Jawa, Sumatra, dan Madura.",
    },
    {
      title: "Agresi Militer Belanda I",
      year: 1947,
      dateText: "21 Juli 1947",
      era: "kemerdekaan",
      emoji: "⚔️",
      diff: 2,
      fact: "Belanda melancarkan operasi militer untuk merebut wilayah produktif RI sehingga melanggar Perjanjian Linggarjati.",
    },
    {
      title: "Penandatanganan Perjanjian Renville",
      year: 1948,
      dateText: "17 Januari 1948",
      era: "kemerdekaan",
      emoji: "🚢",
      diff: 2,
      fact: "Ditandatangani di atas kapal USS Renville, wilayah RI menyempit dan dipisahkan oleh garis demarkasi Van Mook.",
    },
    {
      title: "Agresi Militer Belanda II",
      year: 1948,
      dateText: "19 Desember 1948",
      era: "kemerdekaan",
      emoji: "✈️",
      diff: 2,
      fact: "Belanda menyerang dan menduduki Yogyakarta yang saat itu menjadi ibu kota Republik Indonesia.",
    },
    {
      title: "Serangan Umum 1 Maret di Yogyakarta",
      year: 1949,
      dateText: "1 Maret 1949",
      era: "kemerdekaan",
      emoji: "⭐",
      diff: 2,
      fact: "Pejuang Indonesia membuktikan kepada dunia bahwa TNI dan Republik Indonesia masih eksis melawan pendudukan Belanda.",
    },
    {
      title: "Perjanjian Roem-Royen",
      year: 1949,
      dateText: "7 Mei 1949",
      era: "kemerdekaan",
      emoji: "🤝",
      diff: 3,
      fact: "Kesepakatan antara Mohammad Roem dan Van Royen ini membuka jalan kembalinya pemerintah RI ke Yogyakarta serta pelaksanaan KMB.",
    },
    {
      title: "Konferensi Meja Bundar (KMB) di Den Haag",
      year: 1949,
      dateText: "2 November 1949",
      era: "kemerdekaan",
      emoji: "🌐",
      diff: 1,
      fact: "KMB berakhir dengan kesepakatan Belanda menyerahkan kedaulatan penuh kepada RIS pada 27 Desember 1949.",
    },

    // === ERA ORDE LAMA & BARU 1950–1997 (16 soal) ===
    {
      title: "Bubarnya RIS dan Kembali ke NKRI",
      year: 1950,
      dateText: "17 Agustus 1950",
      era: "ordelamabaru",
      emoji: "🇮🇩",
      diff: 1,
      fact: "Bertepatan dengan HUT ke-5 Proklamasi, Republik Indonesia Serikat resmi dibubarkan dan kembali menjadi negara kesatuan.",
    },
    {
      title: "Konferensi Asia-Afrika (KAA) di Bandung",
      year: 1955,
      dateText: "18–24 April 1955",
      era: "ordelamabaru",
      emoji: "🌍",
      diff: 1,
      fact: "Pertemuan 29 negara Asia dan Afrika di Gedung Merdeka Bandung ini melahirkan Dasasila Bandung.",
    },
    {
      title: "Pemilihan Umum (Pemilu) Pertama di Indonesia",
      year: 1955,
      dateText: "29 September 1955",
      era: "ordelamabaru",
      emoji: "🗳️",
      diff: 1,
      fact: "Pemilu nasional pertama memilih anggota DPR (September) disusul pemilihan anggota Konstituante (Desember).",
    },
    {
      title: "Pembacaan Deklarasi Djuanda",
      year: 1957,
      dateText: "13 Desember 1957",
      era: "ordelamabaru",
      emoji: "🌊",
      diff: 2,
      fact: "PM Djuanda menyatakan laut di antara dan di sekitar pulau-pulau Indonesia merupakan bagian utuh wilayah NKRI.",
    },
    {
      title: "Pembacaan Dekrit Presiden 5 Juli",
      year: 1959,
      dateText: "5 Juli 1959",
      era: "ordelamabaru",
      emoji: "📜",
      diff: 1,
      fact: "Presiden Soekarno membubarkan Konstituante dan memberlakukan kembali UUD 1945 menggantikan UUDS.",
    },
    {
      title: "Pengumuman Tri Komando Rakyat (Trikora)",
      year: 1961,
      dateText: "19 Desember 1961",
      era: "ordelamabaru",
      emoji: "🚩",
      diff: 2,
      fact: "Presiden Soekarno mengumumkan Trikora di Yogyakarta untuk menggagalkan negara boneka Papua dan merebut Irian Barat.",
    },
    {
      title: "Indonesia Tuan Rumah Asian Games IV",
      year: 1962,
      dateText: "Tahun 1962",
      era: "ordelamabaru",
      emoji: "🏅",
      diff: 3,
      fact: "Ajang olahraga Asia keempat ini digelar di Jakarta dan mendorong pembangunan infrastruktur olahraga modern Indonesia.",
    },
    {
      title: "Indonesia Menyatakan Keluar dari PBB",
      year: 1965,
      dateText: "Januari 1965",
      era: "ordelamabaru",
      emoji: "🌐",
      diff: 3,
      fact: "Melalui surat Menlu Subandrio, Indonesia resmi menarik diri dari keanggotaan PBB sebelum bergabung kembali pada 1966.",
    },
    {
      title: "Peristiwa Gerakan 30 September (G30S)",
      year: 1965,
      dateText: "30 September – 1 Oktober 1965",
      era: "ordelamabaru",
      emoji: "🌑",
      diff: 1,
      fact: "Upaya kudeta yang menewaskan enam perwira tinggi TNI AD dan seorang perwira pertama di Jakarta.",
    },
    {
      title: "Terbitnya Surat Perintah 11 Maret (Supersemar)",
      year: 1966,
      dateText: "11 Maret 1966",
      era: "ordelamabaru",
      emoji: "📄",
      diff: 1,
      fact: "Mandat yang menjadi tonggak transisi kekuasaan dari masa Orde Lama menuju pemerintahan Orde Baru.",
    },
    {
      title: "Berdirinya ASEAN (Deklarasi Bangkok)",
      year: 1967,
      dateText: "8 Agustus 1967",
      era: "ordelamabaru",
      emoji: "🤝",
      diff: 2,
      fact: "Indonesia bersama empat negara Asia Tenggara lain menandatangani Deklarasi Bangkok untuk membentuk ASEAN.",
    },
    {
      title: "Pelantikan Soeharto sebagai Presiden RI ke-2",
      year: 1968,
      dateText: "Maret 1968",
      era: "ordelamabaru",
      emoji: "🏛️",
      diff: 2,
      fact: "Setelah sempat menjadi pejabat presiden sejak Maret 1967, Soeharto resmi dilantik sebagai Presiden RI ke-2.",
    },
    {
      title: "Peresmian Ejaan Yang Disempurnakan (EYD)",
      year: 1972,
      dateText: "17 Agustus 1972",
      era: "ordelamabaru",
      emoji: "📘",
      diff: 3,
      fact: "Melalui Keppres No. 57 Tahun 1972, ejaan bahasa Indonesia diseragamkan (misalnya 'dj' menjadi 'j').",
    },
    {
      title: "Peristiwa Malari (Demonstrasi Mahasiswa di Jakarta)",
      year: 1974,
      dateText: "15–16 Januari 1974",
      era: "ordelamabaru",
      emoji: "📢",
      diff: 3,
      fact: "Demonstrasi mahasiswa menolak ketimpangan investasi asing dan korupsi ini berujung kerusuhan besar di Jakarta.",
    },
    {
      title: "Peluncuran Satelit Palapa A1",
      year: 1976,
      dateText: "8 Juli 1976",
      era: "ordelamabaru",
      emoji: "🛰️",
      diff: 2,
      fact: "Satelit komunikasi pertama milik Indonesia ini diluncurkan dengan roket Delta 2914 dari Amerika Serikat.",
    },
    {
      title: "Awal Krisis Moneter Asia di Indonesia",
      year: 1997,
      dateText: "Agustus 1997",
      era: "ordelamabaru",
      emoji: "📉",
      diff: 2,
      fact: "Pada 14 Agustus 1997 pemerintah mengambangkan bebas nilai tukar rupiah sehingga kurs rupiah jatuh tajam.",
    },

    // === ERA REFORMASI 1998–SEKARANG (16 soal) ===
    {
      title: "Pengunduran Diri Soeharto / Awal Reformasi",
      year: 1998,
      dateText: "21 Mei 1998",
      era: "reformasi",
      emoji: "🕊️",
      diff: 1,
      fact: "Presiden Soeharto mengundurkan diri dan digantikan B.J. Habibie, menandai dimulainya Era Reformasi.",
    },
    {
      title: "Pemilu Pertama pada Era Reformasi",
      year: 1999,
      dateText: "7 Juni 1999",
      era: "reformasi",
      emoji: "🗳️",
      diff: 2,
      fact: "Pemilu demokratis pertama pasca-Orde Baru ini dipercepat dari jadwal semula dan diikuti 48 partai politik.",
    },
    {
      title: "Referendum Kemerdekaan Timor Timur",
      year: 1999,
      dateText: "30 Agustus 1999",
      era: "reformasi",
      emoji: "📍",
      diff: 2,
      fact: "Rakyat Timor Timur menggelar jajak pendapat yang berujung pada lepasnya wilayah tersebut menjadi negara Timor Leste.",
    },
    {
      title: "Pelantikan Megawati Soekarnoputri sebagai Presiden RI ke-5",
      year: 2001,
      dateText: "23 Juli 2001",
      era: "reformasi",
      emoji: "🏛️",
      diff: 2,
      fact: "Megawati Soekarnoputri dilantik menggantikan Abdurrahman Wahid (Gus Dur) sebagai presiden perempuan pertama Indonesia.",
    },
    {
      title: "Pengesahan Amandemen ke-IV Konstitusi RI",
      year: 2002,
      dateText: "Tahun 2002",
      era: "reformasi",
      emoji: "⚖️",
      diff: 3,
      fact: "Perubahan keempat UUD 1945 menjadi dasar hukum pemilihan presiden dan wakil presiden secara langsung oleh rakyat.",
    },
    {
      title: "Pilpres Langsung Pertama di Indonesia",
      year: 2004,
      dateText: "5 Juli 2004",
      era: "reformasi",
      emoji: "🗳️",
      diff: 1,
      fact: "Rakyat Indonesia memilih presiden secara langsung untuk pertama kali dan dimenangkan pasangan SBY–Jusuf Kalla.",
    },
    {
      title: "Gempa Bumi dan Tsunami Aceh",
      year: 2004,
      dateText: "26 Desember 2004",
      era: "reformasi",
      emoji: "🌊",
      diff: 1,
      fact: "Gempa dahsyat di Samudra Hindia memicu tsunami besar yang melanda Aceh serta pesisir negara sekitar.",
    },
    {
      title: "Penandatanganan Kesepakatan Damai Helsinki (RI–GAM)",
      year: 2005,
      dateText: "15 Agustus 2005",
      era: "reformasi",
      emoji: "🕊️",
      diff: 3,
      fact: "Pemerintah RI dan Gerakan Aceh Merdeka menandatangani nota kesepahaman damai di Helsinki yang difasilitasi Martti Ahtisaari.",
    },
    {
      title: "BPJS Kesehatan Mulai Beroperasi",
      year: 2014,
      dateText: "1 Januari 2014",
      era: "reformasi",
      emoji: "🏥",
      diff: 2,
      fact: "Program Jaminan Kesehatan Nasional melalui BPJS Kesehatan resmi beroperasi secara nasional untuk masyarakat Indonesia.",
    },
    {
      title: "Pelantikan Joko Widodo sebagai Presiden RI ke-7",
      year: 2014,
      dateText: "20 Oktober 2014",
      era: "reformasi",
      emoji: "🏛️",
      diff: 2,
      fact: "Joko Widodo resmi dilantik sebagai Presiden RI ke-7 bersama Wakil Presiden Jusuf Kalla.",
    },
    {
      title: "Peresmian Jalur Pertama MRT Jakarta",
      year: 2019,
      dateText: "24 Maret 2019",
      era: "reformasi",
      emoji: "🚇",
      diff: 2,
      fact: "MRT Jakarta rute Lebak Bulus–Bundaran HI diresmikan sebagai layanan kereta bawah tanah pertama di Indonesia.",
    },
    {
      title: "Konfirmasi Kasus Pertama COVID-19 di Indonesia",
      year: 2020,
      dateText: "2 Maret 2020",
      era: "reformasi",
      emoji: "😷",
      diff: 1,
      fact: "Pemerintah mengonfirmasi kasus positif COVID-19 pertama di Indonesia yang kemudian mengubah pola hidup dan belajar nasional.",
    },
    {
      title: "Pengesahan UU Ibu Kota Negara (IKN Nusantara)",
      year: 2022,
      dateText: "15 Februari 2022",
      era: "reformasi",
      emoji: "🏙️",
      diff: 2,
      fact: "Presiden mengesahkan UU No. 3 Tahun 2022 yang menandai dimulainya pembangunan Ibu Kota Nusantara secara hukum.",
    },
    {
      title: "Indonesia Tuan Rumah KTT G20 di Bali",
      year: 2022,
      dateText: "15–16 November 2022",
      era: "reformasi",
      emoji: "🌐",
      diff: 2,
      fact: "Presidensi G20 Indonesia mencapai puncaknya melalui Konferensi Tingkat Tinggi para pemimpin dunia di Bali.",
    },
    {
      title: "Peresmian Kereta Cepat Jakarta–Bandung (Whoosh)",
      year: 2023,
      dateText: "2 Oktober 2023",
      era: "reformasi",
      emoji: "🚄",
      diff: 2,
      fact: "Kereta cepat Whoosh diresmikan di Stasiun Halim sebagai tonggak transportasi rel cepat modern di Indonesia.",
    },
    {
      title: "Pelantikan Prabowo Subianto sebagai Presiden RI ke-8",
      year: 2024,
      dateText: "20 Oktober 2024",
      era: "reformasi",
      emoji: "🇮🇩",
      diff: 1,
      fact: "Prabowo Subianto bersama Gibran Rakabuming Raka resmi dilantik sebagai Presiden dan Wakil Presiden RI periode 2024–2029.",
    },
  ];

  /* -------------------- STATE GAME -------------------- */
  const state = {
    screen: "start",
    selectedEra: "kemerdekaan",
    playerName: "Penjelajah",
    score: 0,
    lives: MAX_LIVES,
    correctCount: 0,
    totalAnswered: 0,
    level: 1,
    round: 1,
    muted: false,
    // Pool & pertanyaan aktif
    buckets: { 1: [], 2: [], 3: [] },
    currentEvent: null,
    lastEventTitle: "",
    portalYears: [1945, 1947, 1949],
    selectedLane: 1,
    wrongLog: [],
    conqueredYears: [],
    // Timing & lock
    isLocked: false,
    rafId: null,
    factTimeoutId: null,
    factRafId: null,
    questionStartTime: 0,
    questionDurationMs: 10000,
    lastTickSecond: 10,
    factOpenedAt: 0,
    pendingGameOver: false,
  };

  /* -------------------- AUDIO SYNTH (WEB AUDIO API) -------------------- */
  let audioCtx = null;

  function ensureAudio() {
    if (state.muted) return null;
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function playTone(freq, duration, type = "sine", volume = 0.14, delay = 0, endFreq = null) {
    const ctx = ensureAudio();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.03);
  }

  function playWarp() {
    playTone(180, 0.34, "sawtooth", 0.06, 0, 760);
    playTone(260, 0.28, "triangle", 0.08, 0.04, 980);
  }

  function playCorrect() {
    playTone(523.25, 0.12, "triangle", 0.15, 0);
    playTone(659.25, 0.12, "triangle", 0.15, 0.08);
    playTone(783.99, 0.15, "triangle", 0.16, 0.16);
    playTone(1046.5, 0.26, "sine", 0.16, 0.24);
  }

  function playWrong() {
    playTone(240, 0.18, "sawtooth", 0.12, 0, 150);
    playTone(165, 0.28, "square", 0.1, 0.14, 92);
  }

  function playMove() {
    playTone(460, 0.06, "sine", 0.07, 0, 620);
  }

  function playTick() {
    playTone(880, 0.045, "square", 0.04, 0, 640);
  }

  function playLevelUp() {
    playTone(440, 0.12, "triangle", 0.14, 0);
    playTone(554.37, 0.12, "triangle", 0.14, 0.09);
    playTone(659.25, 0.12, "triangle", 0.14, 0.18);
    playTone(880, 0.34, "triangle", 0.16, 0.27);
  }

  function playGameOver() {
    playTone(392, 0.18, "triangle", 0.14, 0);
    playTone(349.23, 0.18, "triangle", 0.14, 0.16);
    playTone(329.63, 0.2, "triangle", 0.14, 0.32);
    playTone(220, 0.42, "sawtooth", 0.1, 0.48, 130);
  }

  /* -------------------- ELEMEN DOM -------------------- */
  const el = {
    starfield: document.getElementById("starfield"),
    warpOverlay: document.getElementById("warp-overlay"),
    // Screens
    screenStart: document.getElementById("screen-start"),
    screenGame: document.getElementById("screen-game"),
    screenGameOver: document.getElementById("screen-gameover"),
    // Start
    playerName: document.getElementById("player-name"),
    eraCards: Array.from(document.querySelectorAll(".era-card")),
    btnStart: document.getElementById("btn-start"),
    lbList: document.getElementById("leaderboard-list"),
    btnClearLb: document.getElementById("btn-clear-lb"),
    btnSoundStart: document.getElementById("btn-sound-start"),
    // Game HUD
    btnExitGame: document.getElementById("btn-exit-game"),
    btnSoundGame: document.getElementById("btn-sound-game"),
    hudScore: document.getElementById("hud-score"),
    hudLevel: document.getElementById("hud-level"),
    hudLives: document.getElementById("hud-lives"),
    hudProgressText: document.getElementById("hud-progress-text"),
    hudSpeed: document.getElementById("hud-speed"),
    hudRoundBadge: document.getElementById("hud-round-badge"),
    timerBar: document.getElementById("timer-bar"),
    timerText: document.getElementById("timer-text"),
    // Event Card
    eventEraBadge: document.getElementById("event-era-badge"),
    eventDifficulty: document.getElementById("event-difficulty"),
    eventEmoji: document.getElementById("event-emoji"),
    eventTitle: document.getElementById("event-title"),
    // Portals & Runner
    portalTrack: document.getElementById("portal-track"),
    portalBtns: Array.from(document.querySelectorAll(".portal-btn")),
    runnerAvatar: document.getElementById("runner-avatar"),
    btnSteerLeft: document.getElementById("btn-steer-left"),
    btnEnterPortal: document.getElementById("btn-enter-portal"),
    btnSteerRight: document.getElementById("btn-steer-right"),
    // Timeline
    timelineStartYear: document.getElementById("timeline-start-year"),
    timelineEndYear: document.getElementById("timeline-end-year"),
    timelineCurrentYear: document.getElementById("timeline-current-year"),
    timelineFill: document.getElementById("timeline-fill"),
    timelineDots: document.getElementById("timeline-dots"),
    timelineRunner: document.getElementById("timeline-runner"),
    // Popup Fakta
    factOverlay: document.getElementById("fact-overlay"),
    factCard: document.getElementById("fact-card"),
    factBadge: document.getElementById("fact-badge"),
    factYear: document.getElementById("fact-year"),
    factDate: document.getElementById("fact-date"),
    factText: document.getElementById("fact-text"),
    factBar: document.getElementById("fact-bar"),
    btnNextFact: document.getElementById("btn-next-fact"),
    // Game Over
    goTitle: document.getElementById("go-title"),
    goHighscoreBadge: document.getElementById("go-highscore-badge"),
    goScore: document.getElementById("go-score"),
    goCorrect: document.getElementById("go-correct"),
    goAccuracy: document.getElementById("go-accuracy"),
    goLevel: document.getElementById("go-level"),
    goWrongList: document.getElementById("go-wrong-list"),
    btnPlayAgain: document.getElementById("btn-play-again"),
    btnBackMenu: document.getElementById("btn-back-menu"),
  };

  /* -------------------- UTILITAS -------------------- */
  function shuffle(array) {
    const arr = array.slice();
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  function escapeHtml(text) {
    return String(text).replace(/[&<>"']/g, (ch) => {
      const map = {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      };
      return map[ch];
    });
  }

  function clearAllTimers() {
    if (state.rafId !== null) {
      cancelAnimationFrame(state.rafId);
      state.rafId = null;
    }
    if (state.factRafId !== null) {
      cancelAnimationFrame(state.factRafId);
      state.factRafId = null;
    }
    if (state.factTimeoutId !== null) {
      clearTimeout(state.factTimeoutId);
      state.factTimeoutId = null;
    }
  }

  function flashWarp(className) {
    el.warpOverlay.className = "";
    void el.warpOverlay.offsetWidth;
    el.warpOverlay.classList.add(className);
    setTimeout(() => {
      el.warpOverlay.classList.remove(className);
    }, 260);
  }

  function initStarfield() {
    const frag = document.createDocumentFragment();
    for (let i = 0; i < 28; i++) {
      const dot = document.createElement("span");
      dot.className = "star-dot";
      const size = (Math.random() * 2.5 + 1).toFixed(1);
      dot.style.width = `${size}px`;
      dot.style.height = `${size}px`;
      dot.style.left = `${(Math.random() * 100).toFixed(1)}%`;
      dot.style.top = `${(Math.random() * 100).toFixed(1)}%`;
      dot.style.animationDelay = `${(Math.random() * 3).toFixed(2)}s`;
      dot.style.animationDuration = `${(Math.random() * 2.5 + 2).toFixed(2)}s`;
      frag.appendChild(dot);
    }
    el.starfield.appendChild(frag);
  }

  /* -------------------- LOCALSTORAGE: MUTE & LEADERBOARD -------------------- */
  function loadMutePref() {
    try {
      state.muted = localStorage.getItem(STORAGE_KEY_MUTE) === "1";
    } catch {
      state.muted = false;
    }
    updateSoundButtons();
  }

  function toggleMute() {
    state.muted = !state.muted;
    try {
      localStorage.setItem(STORAGE_KEY_MUTE, state.muted ? "1" : "0");
    } catch {
      // Abaikan jika storage penuh / tidak diizinkan
    }
    updateSoundButtons();
    if (!state.muted) playMove();
  }

  function updateSoundButtons() {
    const icon = state.muted ? "🔇" : "🔊";
    el.btnSoundStart.textContent = icon;
    el.btnSoundGame.textContent = icon;
  }

  function loadLeaderboard() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_LB);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function saveLeaderboardScore(entry) {
    const list = loadLeaderboard();
    list.push(entry);
    list.sort((a, b) => b.score - a.score || b.accuracy - a.accuracy);
    const top5 = list.slice(0, 5);
    const isInTop5 = top5.some((item) => item.id === entry.id);
    try {
      localStorage.setItem(STORAGE_KEY_LB, JSON.stringify(top5));
    } catch {
      // Abaikan jika storage tidak tersedia
    }
    return { top5, isInTop5 };
  }

  function renderLeaderboard() {
    const list = loadLeaderboard();
    if (!list.length) {
      el.lbList.innerHTML = `<li class="lb-empty">Belum ada skor tersimpan. Jadilah penjelajah pertama!</li>`;
      return;
    }
    const medals = ["🥇", "🥈", "🥉", "4", "5"];
    el.lbList.innerHTML = list
      .slice(0, 5)
      .map((item, idx) => {
        const eraLabel = ERA_META[item.era]?.label || "Campuran";
        return `
          <li class="lb-item">
            <span class="lb-rank">${medals[idx] || idx + 1}</span>
            <div class="lb-info">
              <strong>${escapeHtml(item.name || "Penjelajah")}</strong>
              <small>${escapeHtml(eraLabel)} • Lv.${item.level || 1}</small>
            </div>
            <div class="lb-score">
              ${item.score} pts
              <small>Akurasi ${item.accuracy}%</small>
            </div>
          </li>`;
      })
      .join("");
  }

  /* -------------------- MANAJEMEN LAYAR -------------------- */
  function showScreen(name) {
    state.screen = name;
    el.screenStart.classList.toggle("active", name === "start");
    el.screenGame.classList.toggle("active", name === "game");
    el.screenGameOver.classList.toggle("active", name === "gameover");
    if (name === "start") {
      el.factOverlay.classList.add("hidden");
      renderLeaderboard();
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  /* -------------------- LOGIKA POOL SOAL & LEVEL -------------------- */
  function getEraEvents(eraKey) {
    if (eraKey === "campuran") return EVENTS_BANK.slice();
    return EVENTS_BANK.filter((ev) => ev.era === eraKey);
  }

  function refillBuckets() {
    const pool = getEraEvents(state.selectedEra);
    state.buckets = {
      1: shuffle(pool.filter((ev) => ev.diff === 1)),
      2: shuffle(pool.filter((ev) => ev.diff === 2)),
      3: shuffle(pool.filter((ev) => ev.diff === 3)),
    };
  }

  function pickNextEvent() {
    // Jika semua bucket kosong, mulai putaran berikutnya dengan acakan baru
    if (
      state.buckets[1].length === 0 &&
      state.buckets[2].length === 0 &&
      state.buckets[3].length === 0
    ) {
      state.round += 1;
      refillBuckets();
    }

    // Urutan prioritas kesulitan mengikuti level
    let priority;
    if (state.level === 1) {
      priority = [1, 2, 3];
    } else if (state.level === 2) {
      priority = [2, 1, 3];
    } else {
      priority = [3, 2, 1];
    }

    let chosen = null;
    for (const d of priority) {
      if (state.buckets[d].length > 0) {
        chosen = state.buckets[d].pop();
        break;
      }
    }

    // Hindari soal yang persis sama dua kali beruntun saat pindah putaran
    if (chosen && chosen.title === state.lastEventTitle) {
      for (const d of [1, 2, 3]) {
        if (state.buckets[d].length > 0) {
          const alt = state.buckets[d].pop();
          state.buckets[chosen.diff].unshift(chosen);
          chosen = alt;
          break;
        }
      }
    }

    state.lastEventTitle = chosen ? chosen.title : "";
    return chosen;
  }

  function getSpeedConfig(level) {
    // Mulai 10 detik di Level 1, makin cepat tiap naik level (tiap 5 benar)
    const configs = [
      { durationMs: 10000, speedLabel: "1.0x" },
      { durationMs: 9000, speedLabel: "1.1x" },
      { durationMs: 8000, speedLabel: "1.25x" },
      { durationMs: 7000, speedLabel: "1.4x" },
      { durationMs: 6000, speedLabel: "1.65x" },
    ];
    return configs[Math.min(level - 1, configs.length - 1)];
  }

  function generatePortalYears(correctYear, eraKey, level) {
    const years = new Set([correctYear]);
    const minBound = 1900;
    const maxBound = 2026;

    // Jarak pengecoh makin dekat & menjebak seiring kenaikan level
    let minGap, maxGap;
    if (eraKey === "kemerdekaan") {
      if (level === 1) {
        minGap = 3;
        maxGap = 9;
      } else if (level === 2) {
        minGap = 2;
        maxGap = 5;
      } else {
        minGap = 1;
        maxGap = 2;
      }
    } else {
      if (level === 1) {
        minGap = 6;
        maxGap = 18;
      } else if (level === 2) {
        minGap = 3;
        maxGap = 8;
      } else if (level === 3) {
        minGap = 1;
        maxGap = 4;
      } else {
        minGap = 1;
        maxGap = 2;
      }
    }

    let attempts = 0;
    while (years.size < 3 && attempts < 100) {
      attempts++;
      const step = Math.floor(Math.random() * (maxGap - minGap + 1)) + minGap;
      const sign = Math.random() < 0.5 ? -1 : 1;
      const candidate = correctYear + sign * step;
      if (candidate >= minBound && candidate <= maxBound) {
        years.add(candidate);
      }
    }

    // Fallback deterministik agar selalu tepat 3 tahun unik
    const fallbacks = [1, -1, 2, -2, 3, -3, 4, -4];
    for (const delta of fallbacks) {
      if (years.size >= 3) break;
      const c = correctYear + delta;
      if (c >= minBound && c <= maxBound) years.add(c);
    }

    return shuffle(Array.from(years));
  }

  /* -------------------- RENDER UI GAMEPLAY -------------------- */
  function updateHud() {
    el.hudScore.textContent = state.score;
    el.hudLevel.textContent = state.level;
    el.hudLives.textContent =
      "❤️".repeat(Math.max(0, state.lives)) + "🖤".repeat(Math.max(0, MAX_LIVES - state.lives));
    el.hudProgressText.textContent = `Benar: ${state.correctCount}`;
    const speedCfg = getSpeedConfig(state.level);
    el.hudSpeed.textContent = speedCfg.speedLabel;
    el.hudRoundBadge.textContent = `Putaran ${state.round}`;
    el.hudRoundBadge.classList.toggle("hidden", state.round <= 1);
  }

  function updateRunnerLane() {
    el.runnerAvatar.className = `runner-avatar lane-${state.selectedLane}`;
    el.portalBtns.forEach((btn, idx) => {
      btn.classList.toggle("focused", idx === state.selectedLane);
    });
  }

  function updateTimeline(activeYear = null) {
    const meta = ERA_META[state.selectedEra];
    const poolSize = getEraEvents(state.selectedEra).length;
    el.timelineStartYear.textContent = meta.minYear;
    el.timelineEndYear.textContent = meta.maxYear;

    const progressPct = Math.min(100, (state.conqueredYears.length / poolSize) * 100);
    el.timelineFill.style.width = `${progressPct}%`;
    el.timelineRunner.style.left = `${progressPct}%`;

    if (activeYear !== null) {
      el.timelineCurrentYear.textContent = `Tahun ${activeYear}`;
    } else if (state.conqueredYears.length > 0) {
      el.timelineCurrentYear.textContent = `${state.conqueredYears.length} lompatan berhasil`;
    } else {
      el.timelineCurrentYear.textContent = "Pilih portal tahun...";
    }

    // Tampilkan titik penanda tahun yang sudah berhasil dilewati
    const span = Math.max(1, meta.maxYear - meta.minYear);
    el.timelineDots.innerHTML = state.conqueredYears
      .slice(-16)
      .map((yr) => {
        const clamped = Math.max(meta.minYear, Math.min(meta.maxYear, yr));
        const pct = ((clamped - meta.minYear) / span) * 100;
        return `<span class="timeline-dot" style="left:${pct.toFixed(1)}%" title="${yr}"></span>`;
      })
      .join("");
  }

  function getDifficultyLabel(diff) {
    if (diff === 1) return "Dasar";
    if (diff === 2) return "Menengah";
    return "Menantang";
  }

  function getEventEraLabel(era) {
    if (era === "pramerdeka") return "Pra-Kemerdekaan";
    return ERA_META[era]?.label || "Sejarah RI";
  }

  /* -------------------- ALUR PERMAINAN -------------------- */
  function startGame() {
    clearAllTimers();
    ensureAudio();

    const cleanName = el.playerName.value.trim();
    state.playerName = cleanName || "Penjelajah";
    state.score = 0;
    state.lives = MAX_LIVES;
    state.correctCount = 0;
    state.totalAnswered = 0;
    state.level = 1;
    state.round = 1;
    state.lastEventTitle = "";
    state.wrongLog = [];
    state.conqueredYears = [];
    state.pendingGameOver = false;
    state.isLocked = false;
    state.selectedLane = 1;

    refillBuckets();
    showScreen("game");
    updateHud();
    updateTimeline();
    playWarp();
    flashWarp("flash-cyan");
    nextQuestion();
  }

  function nextQuestion() {
    clearAllTimers();
    el.factOverlay.classList.add("hidden");

    const ev = pickNextEvent();
    state.currentEvent = ev;
    state.portalYears = generatePortalYears(ev.year, state.selectedEra, state.level);
    state.selectedLane = 1;
    state.isLocked = false;

    // Render kartu peristiwa
    el.eventEraBadge.textContent = getEventEraLabel(ev.era);
    el.eventDifficulty.textContent = getDifficultyLabel(ev.diff);
    el.eventEmoji.textContent = ev.emoji;
    el.eventTitle.textContent = ev.title;

    // Render 3 portal tahun
    el.portalBtns.forEach((btn, idx) => {
      btn.disabled = false;
      btn.classList.remove("correct", "wrong", "focused");
      btn.querySelector(".portal-year").textContent = state.portalYears[idx];
    });
    updateRunnerLane();
    updateHud();

    // Atur timer & kecepatan pendekatan portal
    const cfg = getSpeedConfig(state.level);
    state.questionDurationMs = cfg.durationMs;
    state.questionStartTime = performance.now();
    state.lastTickSecond = Math.ceil(cfg.durationMs / 1000);

    el.timerBar.style.transform = "scaleX(1)";
    el.timerBar.classList.remove("warning", "danger");
    el.timerText.textContent = `${(cfg.durationMs / 1000).toFixed(1)}s`;
    el.portalTrack.style.transform = "scale(0.88)";

    state.rafId = requestAnimationFrame(tickQuestionLoop);
  }

  function tickQuestionLoop(now) {
    if (state.isLocked || state.screen !== "game") return;

    const elapsed = now - state.questionStartTime;
    const remaining = Math.max(0, state.questionDurationMs - elapsed);
    const ratio = remaining / state.questionDurationMs;
    const elapsedRatio = 1 - ratio;

    // Shrinking bar & angka
    el.timerBar.style.transform = `scaleX(${ratio.toFixed(4)})`;
    el.timerText.textContent = `${(remaining / 1000).toFixed(1)}s`;

    // Warna bar waktu
    if (remaining <= 3000) {
      el.timerBar.classList.add("danger");
      el.timerBar.classList.remove("warning");
      const sec = Math.ceil(remaining / 1000);
      if (sec < state.lastTickSecond && sec > 0) {
        state.lastTickSecond = sec;
        playTick();
      }
    } else if (remaining <= 5500) {
      el.timerBar.classList.add("warning");
    }

    // Efek portal mendekat di terowongan waktu
    const zoomScale = 0.88 + elapsedRatio * 0.16;
    el.portalTrack.style.transform = `scale(${zoomScale.toFixed(3)})`;

    if (remaining <= 0) {
      handleTimeout();
      return;
    }

    state.rafId = requestAnimationFrame(tickQuestionLoop);
  }

  function submitAnswer(laneIndex) {
    if (state.isLocked || state.screen !== "game") return;
    if (laneIndex < 0 || laneIndex > 2) return;

    state.isLocked = true;
    clearAllTimers();

    state.selectedLane = laneIndex;
    updateRunnerLane();

    const chosenYear = state.portalYears[laneIndex];
    const correctYear = state.currentEvent.year;
    const isCorrect = chosenYear === correctYear;

    state.totalAnswered += 1;

    el.portalBtns.forEach((btn, idx) => {
      btn.disabled = true;
      const yr = state.portalYears[idx];
      if (yr === correctYear) {
        btn.classList.add("correct");
      } else if (idx === laneIndex && !isCorrect) {
        btn.classList.add("wrong");
      }
    });

    let leveledUp = false;
    if (isCorrect) {
      state.score += POINTS_PER_CORRECT;
      state.correctCount += 1;
      state.conqueredYears.push(correctYear);

      const newLevel = Math.floor(state.correctCount / CORRECT_PER_LEVEL) + 1;
      if (newLevel > state.level) {
        state.level = newLevel;
        leveledUp = true;
        playLevelUp();
        flashWarp("flash-gold");
      } else {
        playCorrect();
        flashWarp("flash-cyan");
      }
      updateTimeline(correctYear);
    } else {
      state.lives -= 1;
      state.wrongLog.push({
        title: state.currentEvent.title,
        chosen: String(chosenYear),
        correctYear,
        dateText: state.currentEvent.dateText,
        fact: state.currentEvent.fact,
      });
      playWrong();
      flashWarp("flash-red");
    }

    updateHud();
    state.pendingGameOver = state.lives <= 0;

    showFactPopup({
      status: isCorrect ? "correct" : "wrong",
      leveledUp,
      ev: state.currentEvent,
      chosenYear,
    });
  }

  function handleTimeout() {
    if (state.isLocked || state.screen !== "game") return;
    state.isLocked = true;
    clearAllTimers();

    state.totalAnswered += 1;
    state.lives -= 1;

    const correctYear = state.currentEvent.year;
    el.portalBtns.forEach((btn, idx) => {
      btn.disabled = true;
      if (state.portalYears[idx] === correctYear) {
        btn.classList.add("correct");
      }
    });

    state.wrongLog.push({
      title: state.currentEvent.title,
      chosen: "Waktu habis",
      correctYear,
      dateText: state.currentEvent.dateText,
      fact: state.currentEvent.fact,
    });

    playWrong();
    flashWarp("flash-red");
    updateHud();

    state.pendingGameOver = state.lives <= 0;
    showFactPopup({
      status: "timeout",
      leveledUp: false,
      ev: state.currentEvent,
      chosenYear: null,
    });
  }

  /* -------------------- POPUP FAKTA SEJARAH (4 DETIK) -------------------- */
  function showFactPopup({ status, leveledUp, ev }) {
    el.factCard.classList.toggle("is-wrong", status !== "correct");

    if (status === "correct") {
      el.factBadge.textContent = leveledUp
        ? `⚡ BENAR! +100 • NAIK LEVEL ${state.level}!`
        : "✓ BENAR! +100 Poin";
    } else if (status === "timeout") {
      el.factBadge.textContent = "⏱ WAKTU HABIS! -1 Nyawa";
    } else {
      el.factBadge.textContent = "✗ KURANG TEPAT! -1 Nyawa";
    }

    el.factYear.textContent = ev.year;
    el.factDate.textContent = ev.dateText;
    el.factText.textContent = ev.fact;
    el.btnNextFact.textContent = state.pendingGameOver ? "Lihat Skor Akhir ▸" : "Lanjut sekarang ▸";

    el.factBar.style.transform = "scaleX(1)";
    el.factOverlay.classList.remove("hidden");
    state.factOpenedAt = performance.now();

    const animateFactBar = (now) => {
      const elapsed = now - state.factOpenedAt;
      const ratio = Math.max(0, 1 - elapsed / FACT_DURATION_MS);
      el.factBar.style.transform = `scaleX(${ratio.toFixed(4)})`;
      if (ratio > 0 && !el.factOverlay.classList.contains("hidden")) {
        state.factRafId = requestAnimationFrame(animateFactBar);
      }
    };
    state.factRafId = requestAnimationFrame(animateFactBar);

    state.factTimeoutId = setTimeout(closeFactAndProceed, FACT_DURATION_MS);
  }

  function closeFactAndProceed() {
    clearAllTimers();
    el.factOverlay.classList.add("hidden");
    if (state.pendingGameOver) {
      finishGame();
    } else {
      playWarp();
      nextQuestion();
    }
  }

  /* -------------------- GAME OVER -------------------- */
  function finishGame() {
    clearAllTimers();
    playGameOver();

    const accuracy =
      state.totalAnswered > 0
        ? Math.round((state.correctCount / state.totalAnswered) * 100)
        : 0;

    const entry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name: state.playerName,
      score: state.score,
      accuracy,
      era: state.selectedEra,
      level: state.level,
      date: new Date().toISOString().slice(0, 10),
    };

    const { isInTop5 } = saveLeaderboardScore(entry);

    el.goTitle.textContent = state.score > 0 ? "Perjalanan Waktu Selesai!" : "Coba Lagi, Penjelajah!";
    el.goHighscoreBadge.classList.toggle("hidden", !(isInTop5 && state.score > 0));
    el.goScore.textContent = state.score;
    el.goCorrect.textContent = state.correctCount;
    el.goAccuracy.textContent = `${accuracy}%`;
    el.goLevel.textContent = state.level;

    const wrongs = state.wrongLog.slice(0, 5);
    if (!wrongs.length) {
      el.goWrongList.innerHTML = `<div class="wrong-item" style="border-left-color:#34d399;">Semua jawabanmu tepat! Luar biasa!</div>`;
    } else {
      el.goWrongList.innerHTML = wrongs
        .map(
          (w) => `
          <div class="wrong-item">
            <strong>${escapeHtml(w.title)}</strong>
            <div class="wrong-meta">
              <span class="tag-correct">✓ Tahun benar: ${w.correctYear} (${escapeHtml(w.dateText)})</span>
              <span class="tag-chosen">✗ Jawabanmu: ${escapeHtml(w.chosen)}</span>
            </div>
            <p class="wrong-fact">${escapeHtml(w.fact)}</p>
          </div>`
        )
        .join("");
    }

    showScreen("gameover");
  }

  /* -------------------- EVENT LISTENERS -------------------- */
  function steerLane(delta) {
    if (state.isLocked || state.screen !== "game") return;
    const next = Math.max(0, Math.min(2, state.selectedLane + delta));
    if (next !== state.selectedLane) {
      state.selectedLane = next;
      updateRunnerLane();
      playMove();
    }
  }

  function bindEvents() {
    // Pilih Era di halaman Start
    el.eraCards.forEach((card) => {
      card.addEventListener("click", () => {
        el.eraCards.forEach((c) => c.classList.remove("selected"));
        card.classList.add("selected");
        state.selectedEra = card.dataset.era;
        playMove();
      });
    });

    // Mulai / Ulang / Keluar
    el.btnStart.addEventListener("click", startGame);
    el.btnPlayAgain.addEventListener("click", startGame);
    el.btnBackMenu.addEventListener("click", () => {
      clearAllTimers();
      showScreen("start");
    });
    el.btnExitGame.addEventListener("click", () => {
      clearAllTimers();
      showScreen("start");
    });

    // Mute
    el.btnSoundStart.addEventListener("click", toggleMute);
    el.btnSoundGame.addEventListener("click", toggleMute);

    // Reset Leaderboard
    el.btnClearLb.addEventListener("click", () => {
      try {
        localStorage.removeItem(STORAGE_KEY_LB);
      } catch {
        // Abaikan
      }
      renderLeaderboard();
    });

    // Tap portal langsung
    el.portalBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const lane = Number(btn.dataset.lane);
        submitAnswer(lane);
      });
    });

    // Tombol kemudi layar HP
    el.btnSteerLeft.addEventListener("click", () => steerLane(-1));
    el.btnSteerRight.addEventListener("click", () => steerLane(1));
    el.btnEnterPortal.addEventListener("click", () => submitAnswer(state.selectedLane));

    // Tombol tutup popup fakta lebih cepat
    el.btnNextFact.addEventListener("click", closeFactAndProceed);

    // Kontrol Keyboard (Laptop)
    document.addEventListener("keydown", (e) => {
      const tag = e.target.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") {
        if (e.key === "Enter" && state.screen === "start") {
          startGame();
        }
        return;
      }

      // Jika popup fakta sedang terbuka, Enter/Space bisa lanjut cepat (setelah jeda 350ms)
      if (!el.factOverlay.classList.contains("hidden")) {
        if ((e.key === "Enter" || e.key === " ") && performance.now() - state.factOpenedAt > 350) {
          e.preventDefault();
          closeFactAndProceed();
        }
        return;
      }

      if (state.screen !== "game" || state.isLocked) return;

      if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") {
        e.preventDefault();
        steerLane(-1);
      } else if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") {
        e.preventDefault();
        steerLane(1);
      } else if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        submitAnswer(state.selectedLane);
      } else if (e.key === "1") {
        e.preventDefault();
        submitAnswer(0);
      } else if (e.key === "2") {
        e.preventDefault();
        submitAnswer(1);
      } else if (e.key === "3") {
        e.preventDefault();
        submitAnswer(2);
      }
    });
  }

  /* -------------------- INISIALISASI -------------------- */
  initStarfield();
  loadMutePref();
  renderLeaderboard();
  bindEvents();
})();