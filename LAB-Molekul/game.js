/* =========================================================
   LAB MOLEKUL - Racik Senyawa
   Pure Vanilla JS (Web Audio API + localStorage)
   ========================================================= */

(() => {
  "use strict";

  // -------------------- KONSTANTA GAME --------------------
  const INITIAL_TIME = 120;
  const MAX_LIVES = 3;
  const MAX_ATOMS_IN_TUBE = 36;
  const POINTS_CORRECT = 150;
  const POINTS_COMBO_BONUS = 300;
  const COMBO_TARGET = 3;
  const FACT_DURATION_MS = 3000;
  const LEADERBOARD_KEY = "lab_molekul_leaderboard_v1";
  const SOUND_KEY = "lab_molekul_sound_v1";

  // -------------------- DAFTAR ATOM (CPK) --------------------
  // Ditambahkan S (Belerang) agar H2SO4 dan senyawa sulfur bisa diracik
  const ATOMS = [
    { symbol: "H",  name: "Hidrogen", color: "#e2e8f0", tint: "rgba(186,230,253,0.45)", freq: 587 },
    { symbol: "O",  name: "Oksigen",  color: "#ef4444", tint: "rgba(252,165,165,0.42)", freq: 523 },
    { symbol: "C",  name: "Karbon",   color: "#1e293b", tint: "rgba(100,116,139,0.42)", freq: 392 },
    { symbol: "N",  name: "Nitrogen", color: "#2563eb", tint: "rgba(147,197,253,0.45)", freq: 494 },
    { symbol: "S",  name: "Belerang", color: "#facc15", tint: "rgba(254,240,138,0.48)", freq: 440 },
    { symbol: "Na", name: "Natrium",  color: "#7c3aed", tint: "rgba(196,181,253,0.45)", freq: 349 },
    { symbol: "Cl", name: "Klorin",   color: "#16a34a", tint: "rgba(134,239,172,0.45)", freq: 466 },
    { symbol: "Ca", name: "Kalsium",  color: "#0891b2", tint: "rgba(103,232,249,0.45)", freq: 330 },
    { symbol: "Fe", name: "Besi",     color: "#ea580c", tint: "rgba(253,186,116,0.45)", freq: 294 }
  ];

  const ATOM_MAP = Object.fromEntries(ATOMS.map((a) => [a.symbol, a]));

  // -------------------- BANK SOAL (27 SENYAWA NYATA) --------------------
  // Format maskedParts:
  //   { t: 'el', v: 'H' }    -> tampil simbol atom
  //   { t: 'sub-q' }         -> sembunyikan angka indeks sebagai "?"
  //   { t: 'el-q' }          -> sembunyikan simbol atom sebagai "?"
  //   { t: 'raw', v: '(' }   -> tanda baca/kurung biasa
  const COMPOUNDS = [
    // --- MUDAH (9) ---
    {
      id: "h2o",
      level: "mudah",
      name: "Air",
      formula: "H2O",
      displayFormula: "H₂O",
      atoms: { H: 2, O: 1 },
      maskedParts: [{ t: "el", v: "H" }, { t: "sub-q" }, { t: "el", v: "O" }],
      fact: "H₂O adalah air, terdiri dari 2 atom Hidrogen dan 1 atom Oksigen. Air menutupi sekitar 71% permukaan Bumi dan penting bagi kehidupan."
    },
    {
      id: "o2",
      level: "mudah",
      name: "Gas Oksigen",
      formula: "O2",
      displayFormula: "O₂",
      atoms: { O: 2 },
      maskedParts: [{ t: "el", v: "O" }, { t: "sub-q" }],
      fact: "O₂ adalah gas oksigen, terdiri dari 2 atom Oksigen. Gas ini menyusun sekitar 21% udara yang kita hirup untuk bernapas."
    },
    {
      id: "co2",
      level: "mudah",
      name: "Karbon Dioksida",
      formula: "CO2",
      displayFormula: "CO₂",
      atoms: { C: 1, O: 2 },
      maskedParts: [{ t: "el", v: "C" }, { t: "el", v: "O" }, { t: "sub-q" }],
      fact: "CO₂ adalah karbon dioksida, terdiri dari 1 atom Karbon dan 2 atom Oksigen. Tumbuhan menyerap CO₂ untuk fotosintesis."
    },
    {
      id: "h2",
      level: "mudah",
      name: "Gas Hidrogen",
      formula: "H2",
      displayFormula: "H₂",
      atoms: { H: 2 },
      maskedParts: [{ t: "el", v: "H" }, { t: "sub-q" }],
      fact: "H₂ adalah gas hidrogen, terdiri dari 2 atom Hidrogen. Hidrogen merupakan unsur paling ringan dan paling melimpah di alam semesta."
    },
    {
      id: "n2",
      level: "mudah",
      name: "Gas Nitrogen",
      formula: "N2",
      displayFormula: "N₂",
      atoms: { N: 2 },
      maskedParts: [{ t: "el", v: "N" }, { t: "sub-q" }],
      fact: "N₂ adalah gas nitrogen, terdiri dari 2 atom Nitrogen. Gas ini menyusun sekitar 78% atmosfer Bumi."
    },
    {
      id: "cl2",
      level: "mudah",
      name: "Gas Klorin",
      formula: "Cl2",
      displayFormula: "Cl₂",
      atoms: { Cl: 2 },
      maskedParts: [{ t: "el", v: "Cl" }, { t: "sub-q" }],
      fact: "Cl₂ adalah gas klorin berwarna hijau kekuningan, terdiri dari 2 atom Klorin. Senyawanya sering dipakai untuk disinfektan air."
    },
    {
      id: "co",
      level: "mudah",
      name: "Karbon Monoksida",
      formula: "CO",
      displayFormula: "CO",
      atoms: { C: 1, O: 1 },
      maskedParts: [{ t: "el", v: "C" }, { t: "el-q" }],
      fact: "CO adalah karbon monoksida, terdiri dari 1 atom Karbon dan 1 atom Oksigen. Gas beracun ini muncul dari pembakaran tidak sempurna."
    },
    {
      id: "o3",
      level: "mudah",
      name: "Ozon",
      formula: "O3",
      displayFormula: "O₃",
      atoms: { O: 3 },
      maskedParts: [{ t: "el", v: "O" }, { t: "sub-q" }],
      fact: "O₃ adalah ozon, terdiri dari 3 atom Oksigen. Lapisan ozon di stratosfer melindungi Bumi dari radiasi ultraviolet berbahaya."
    },
    {
      id: "no",
      level: "mudah",
      name: "Nitrogen Monoksida",
      formula: "NO",
      displayFormula: "NO",
      atoms: { N: 1, O: 1 },
      maskedParts: [{ t: "el-q" }, { t: "el", v: "O" }],
      fact: "NO adalah nitrogen monoksida, terdiri dari 1 atom Nitrogen dan 1 atom Oksigen. Di tubuh manusia, NO membantu melebarkan pembuluh darah."
    },

    // --- SEDANG (9) ---
    {
      id: "nacl",
      level: "sedang",
      name: "Garam Dapur (Natrium Klorida)",
      formula: "NaCl",
      displayFormula: "NaCl",
      atoms: { Na: 1, Cl: 1 },
      maskedParts: [{ t: "el", v: "Na" }, { t: "el-q" }],
      fact: "NaCl adalah natrium klorida (garam dapur), terdiri dari 1 atom Natrium dan 1 atom Klorin. Dipakai sebagai bumbu dan pengawet alami."
    },
    {
      id: "ch4",
      level: "sedang",
      name: "Metana",
      formula: "CH4",
      displayFormula: "CH₄",
      atoms: { C: 1, H: 4 },
      maskedParts: [{ t: "el", v: "C" }, { t: "el", v: "H" }, { t: "sub-q" }],
      fact: "CH₄ adalah metana, terdiri dari 1 atom Karbon dan 4 atom Hidrogen. Gas ini adalah komponen utama gas alam untuk bahan bakar."
    },
    {
      id: "nh3",
      level: "sedang",
      name: "Amonia",
      formula: "NH3",
      displayFormula: "NH₃",
      atoms: { N: 1, H: 3 },
      maskedParts: [{ t: "el", v: "N" }, { t: "el", v: "H" }, { t: "sub-q" }],
      fact: "NH₃ adalah amonia, terdiri dari 1 atom Nitrogen dan 3 atom Hidrogen. Berbau tajam dan menjadi bahan baku penting pembuatan pupuk."
    },
    {
      id: "hcl",
      level: "sedang",
      name: "Asam Klorida",
      formula: "HCl",
      displayFormula: "HCl",
      atoms: { H: 1, Cl: 1 },
      maskedParts: [{ t: "el-q" }, { t: "el", v: "Cl" }],
      fact: "HCl adalah asam klorida, terdiri dari 1 atom Hidrogen dan 1 atom Klorin. Asam ini terdapat di lambung untuk membantu mencerna makanan."
    },
    {
      id: "cao",
      level: "sedang",
      name: "Kalsium Oksida (Kapur Tohor)",
      formula: "CaO",
      displayFormula: "CaO",
      atoms: { Ca: 1, O: 1 },
      maskedParts: [{ t: "el", v: "Ca" }, { t: "el-q" }],
      fact: "CaO adalah kalsium oksida atau kapur tohor, terdiri dari 1 atom Kalsium dan 1 atom Oksigen. Banyak digunakan pada industri semen."
    },
    {
      id: "so2",
      level: "sedang",
      name: "Sulfur Dioksida",
      formula: "SO2",
      displayFormula: "SO₂",
      atoms: { S: 1, O: 2 },
      maskedParts: [{ t: "el", v: "S" }, { t: "el", v: "O" }, { t: "sub-q" }],
      fact: "SO₂ adalah sulfur dioksida, terdiri dari 1 atom Belerang dan 2 atom Oksigen. Gas berbau menyengat ini dapat memicu terjadinya hujan asam."
    },
    {
      id: "h2s",
      level: "sedang",
      name: "Hidrogen Sulfida",
      formula: "H2S",
      displayFormula: "H₂S",
      atoms: { H: 2, S: 1 },
      maskedParts: [{ t: "el", v: "H" }, { t: "sub-q" }, { t: "el", v: "S" }],
      fact: "H₂S adalah hidrogen sulfida, terdiri dari 2 atom Hidrogen dan 1 atom Belerang. Gas ini memiliki bau khas seperti telur busuk."
    },
    {
      id: "naoh",
      level: "sedang",
      name: "Natrium Hidroksida (Soda Api)",
      formula: "NaOH",
      displayFormula: "NaOH",
      atoms: { Na: 1, O: 1, H: 1 },
      maskedParts: [{ t: "el", v: "Na" }, { t: "el-q" }, { t: "el", v: "H" }],
      fact: "NaOH adalah natrium hidroksida (basa kuat), terdiri dari 1 Natrium, 1 Oksigen, dan 1 Hidrogen. Dipakai sebagai bahan utama sabun batang."
    },
    {
      id: "fes",
      level: "sedang",
      name: "Besi(II) Sulfida",
      formula: "FeS",
      displayFormula: "FeS",
      atoms: { Fe: 1, S: 1 },
      maskedParts: [{ t: "el", v: "Fe" }, { t: "el-q" }],
      fact: "FeS adalah besi(II) sulfida, terdiri dari 1 atom Besi dan 1 atom Belerang. Terbentuk saat serbuk besi dan belerang bereaksi dengan panas."
    },

    // --- SULIT (9) ---
    {
      id: "c6h12o6",
      level: "sulit",
      name: "Glukosa",
      formula: "C6H12O6",
      displayFormula: "C₆H₁₂O₆",
      atoms: { C: 6, H: 12, O: 6 },
      maskedParts: [
        { t: "el", v: "C" }, { t: "sub-q" },
        { t: "el", v: "H" }, { t: "sub-q" },
        { t: "el", v: "O" }, { t: "sub-q" }
      ],
      fact: "C₆H₁₂O₆ adalah glukosa, terdiri dari 6 atom Karbon, 12 atom Hidrogen, dan 6 atom Oksigen. Gula sederhana ini adalah sumber energi utama sel."
    },
    {
      id: "h2so4",
      level: "sulit",
      name: "Asam Sulfat",
      formula: "H2SO4",
      displayFormula: "H₂SO₄",
      atoms: { H: 2, S: 1, O: 4 },
      maskedParts: [
        { t: "el", v: "H" }, { t: "sub-q" },
        { t: "el", v: "S" },
        { t: "el", v: "O" }, { t: "sub-q" }
      ],
      fact: "H₂SO₄ adalah asam sulfat, terdiri dari 2 Hidrogen, 1 Belerang, dan 4 Oksigen. Asam kuat ini digunakan sebagai elektrolit pada aki kendaraan."
    },
    {
      id: "caco3",
      level: "sulit",
      name: "Kalsium Karbonat",
      formula: "CaCO3",
      displayFormula: "CaCO₃",
      atoms: { Ca: 1, C: 1, O: 3 },
      maskedParts: [
        { t: "el", v: "Ca" },
        { t: "el-q" },
        { t: "el", v: "O" }, { t: "sub-q" }
      ],
      fact: "CaCO₃ adalah kalsium karbonat, terdiri dari 1 Kalsium, 1 Karbon, dan 3 Oksigen. Penyusun utama batu kapur, marmer, dan cangkang telur."
    },
    {
      id: "c2h5oh",
      level: "sulit",
      name: "Etanol (Alkohol)",
      formula: "C2H5OH",
      displayFormula: "C₂H₅OH",
      atoms: { C: 2, H: 6, O: 1 },
      maskedParts: [
        { t: "el", v: "C" }, { t: "sub-q" },
        { t: "el", v: "H" }, { t: "sub-q" },
        { t: "el", v: "OH" }
      ],
      fact: "C₂H₅OH adalah etanol, terdiri dari 2 atom Karbon, 6 atom Hidrogen, dan 1 atom Oksigen. Dipakai pada cairan antiseptik dan bioetanol."
    },
    {
      id: "nahco3",
      level: "sulit",
      name: "Soda Kue (Natrium Bikarbonat)",
      formula: "NaHCO3",
      displayFormula: "NaHCO₃",
      atoms: { Na: 1, H: 1, C: 1, O: 3 },
      maskedParts: [
        { t: "el", v: "Na" },
        { t: "el", v: "H" },
        { t: "el-q" },
        { t: "el", v: "O" }, { t: "sub-q" }
      ],
      fact: "NaHCO₃ adalah natrium bikarbonat, terdiri dari 1 Na, 1 H, 1 C, dan 3 O. Bereaksi dengan asam melepas gas CO₂ sehingga mengembangkan kue."
    },
    {
      id: "hno3",
      level: "sulit",
      name: "Asam Nitrat",
      formula: "HNO3",
      displayFormula: "HNO₃",
      atoms: { H: 1, N: 1, O: 3 },
      maskedParts: [
        { t: "el", v: "H" },
        { t: "el", v: "N" },
        { t: "el", v: "O" }, { t: "sub-q" }
      ],
      fact: "HNO₃ adalah asam nitrat, terdiri dari 1 atom Hidrogen, 1 atom Nitrogen, dan 3 atom Oksigen. Asam kuat untuk bahan baku pupuk nitrat."
    },
    {
      id: "fe2o3",
      level: "sulit",
      name: "Besi(III) Oksida (Karat Besi)",
      formula: "Fe2O3",
      displayFormula: "Fe₂O₃",
      atoms: { Fe: 2, O: 3 },
      maskedParts: [
        { t: "el", v: "Fe" }, { t: "sub-q" },
        { t: "el", v: "O" }, { t: "sub-q" }
      ],
      fact: "Fe₂O₃ adalah besi(III) oksida atau karat besi, terdiri dari 2 atom Besi dan 3 atom Oksigen. Terbentuk saat besi teroksidasi oleh air dan udara."
    },
    {
      id: "caoh2",
      level: "sulit",
      name: "Kalsium Hidroksida (Kapur Mati)",
      formula: "Ca(OH)2",
      displayFormula: "Ca(OH)₂",
      atoms: { Ca: 1, O: 2, H: 2 },
      maskedParts: [
        { t: "el", v: "Ca" },
        { t: "raw", v: "(" },
        { t: "el", v: "O" },
        { t: "el", v: "H" },
        { t: "raw", v: ")" },
        { t: "sub-q" }
      ],
      fact: "Ca(OH)₂ adalah kalsium hidroksida, terdiri dari 1 Kalsium, 2 Oksigen, dan 2 Hidrogen. Sering dipakai menetralkan tanah pertanian yang masam."
    },
    {
      id: "h2co3",
      level: "sulit",
      name: "Asam Karbonat",
      formula: "H2CO3",
      displayFormula: "H₂CO₃",
      atoms: { H: 2, C: 1, O: 3 },
      maskedParts: [
        { t: "el", v: "H" }, { t: "sub-q" },
        { t: "el", v: "C" },
        { t: "el", v: "O" }, { t: "sub-q" }
      ],
      fact: "H₂CO₃ adalah asam karbonat, terdiri dari 2 Hidrogen, 1 Karbon, dan 3 Oksigen. Terbentuk saat gas CO₂ larut dalam air, misalnya minuman soda."
    }
  ];

  // -------------------- STATE GAME --------------------
  let audioCtx = null;
  let soundEnabled = loadSoundPreference();
  let selectedLevel = "mudah";
  let gamePhase = "start"; // 'start' | 'playing' | 'fact' | 'gameover'
  let isAnimating = false;

  let questionQueue = [];
  let currentIndex = 0;
  let currentCompound = null;
  let selectedAtoms = [];

  let score = 0;
  let timeLeft = INITIAL_TIME;
  let lives = MAX_LIVES;
  let streak = 0;
  let maxStreak = 0;
  let correctCount = 0;
  let wrongCount = 0;
  let failedMap = new Map();

  let timerInterval = null;
  let factTimeout = null;
  let busyTimeout = null;

  // -------------------- ELEMEN DOM --------------------
  const $ = (id) => document.getElementById(id);
  const screens = {
    start: $("screen-start"),
    game: $("screen-game"),
    gameover: $("screen-gameover")
  };

  const dom = {
    playerName: $("player-name"),
    levelCards: Array.from(document.querySelectorAll(".level-card")),
    btnStart: $("btn-start"),
    btnSoundStart: $("btn-sound-start"),
    btnSound: $("btn-sound"),
    btnHome: $("btn-home"),
    leaderboardList: $("leaderboard-list"),

    hudScore: $("hud-score"),
    hudTimer: $("hud-timer"),
    hudTimerWrap: $("hud-timer-wrap"),
    hudLives: $("hud-lives"),
    hudCombo: $("hud-combo"),
    targetProgress: $("target-progress"),
    targetLevelBadge: $("target-level-badge"),
    targetName: $("target-name"),
    targetMasked: $("target-masked"),

    tubeStage: $("tube-stage"),
    testTube: $("test-tube"),
    tubeLiquid: $("tube-liquid"),
    tubeAtoms: $("tube-atoms"),
    tubeFx: $("tube-fx"),
    feedbackBanner: $("feedback-banner"),

    selectedCount: $("selected-count"),
    selectedSummary: $("selected-summary"),
    btnUndo: $("btn-undo"),
    btnReset: $("btn-reset"),
    btnMix: $("btn-mix"),
    atomGrid: $("atom-grid"),

    factOverlay: $("fact-overlay"),
    factBadge: $("fact-badge"),
    factFormula: $("fact-formula"),
    factName: $("fact-name"),
    factPoints: $("fact-points"),
    factText: $("fact-text"),
    factProgressBar: $("fact-progress-bar"),
    btnFactNext: $("btn-fact-next"),

    gameoverTitle: $("gameover-title"),
    gameoverSubtitle: $("gameover-subtitle"),
    gameoverNewRecord: $("gameover-new-record"),
    finalScore: $("final-score"),
    finalCorrect: $("final-correct"),
    finalAccuracy: $("final-accuracy"),
    finalMaxStreak: $("final-max-streak"),
    failedList: $("failed-list"),
    btnPlayAgain: $("btn-play-again"),
    btnBackMenu: $("btn-back-menu")
  };

  // -------------------- WEB AUDIO API --------------------
  function ensureAudio() {
    if (!soundEnabled) return null;
    if (!audioCtx) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return null;
      audioCtx = new AudioContextClass();
    }
    if (audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function playTone(freq, duration, type = "sine", volume = 0.12, delay = 0, endFreq = null) {
    const ctx = ensureAudio();
    if (!ctx) return;

    const startTime = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), startTime + duration);
    }

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(volume, startTime + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.02);
  }

  function playAtomClick(symbol) {
    const atom = ATOM_MAP[symbol];
    const baseFreq = atom ? atom.freq : 440;
    playTone(baseFreq, 0.11, "triangle", 0.12, 0, baseFreq * 1.18);
  }

  function playSoftPop() {
    playTone(300, 0.08, "sine", 0.08, 0, 190);
  }

  function playSuccess(isCombo) {
    playTone(523.25, 0.14, "triangle", 0.13, 0);
    playTone(659.25, 0.14, "triangle", 0.13, 0.08);
    playTone(783.99, 0.16, "triangle", 0.14, 0.16);
    playTone(1046.5, 0.28, "sine", 0.15, 0.24);

    if (isCombo) {
      playTone(1174.66, 0.16, "sine", 0.13, 0.42);
      playTone(1318.51, 0.24, "sine", 0.14, 0.52);
      playTone(1567.98, 0.34, "sine", 0.14, 0.64);
    }
  }

  function playExplosion() {
    const ctx = ensureAudio();
    if (!ctx) return;

    // Ledakan noise tersaring
    const duration = 0.42;
    const sampleCount = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < sampleCount; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (sampleCount * 0.28));
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(1100, ctx.currentTime);
    filter.frequency.exponentialRampToValueAtTime(140, ctx.currentTime + duration);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.28, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start();

    // Dentuman frekuensi rendah
    playTone(145, 0.34, "sawtooth", 0.16, 0, 38);
  }

  function playUrgentTick() {
    playTone(880, 0.05, "sine", 0.05, 0, 660);
  }

  function playGameOver() {
    playTone(440, 0.2, "triangle", 0.12, 0);
    playTone(392, 0.2, "triangle", 0.12, 0.16);
    playTone(349.23, 0.34, "triangle", 0.13, 0.32);
  }

  // -------------------- STORAGE HELPERS --------------------
  function loadSoundPreference() {
    try {
      const saved = localStorage.getItem(SOUND_KEY);
      return saved === null ? true : saved === "true";
    } catch {
      return true;
    }
  }

  function saveSoundPreference() {
    try {
      localStorage.setItem(SOUND_KEY, String(soundEnabled));
    } catch {
      // Abaikan jika penyimpanan dibatasi
    }
  }

  function loadLeaderboard() {
    try {
      const raw = localStorage.getItem(LEADERBOARD_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function saveScoreToLeaderboard(entry) {
    const board = loadLeaderboard();
    board.push(entry);
    board.sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      if (b.correct !== a.correct) return b.correct - a.correct;
      return b.accuracy - a.accuracy;
    });
    const topFive = board.slice(0, 5);
    const madeTopFive = topFive.some((item) => item.id === entry.id);

    try {
      localStorage.setItem(LEADERBOARD_KEY, JSON.stringify(topFive));
    } catch {
      // Abaikan jika kuota/akses localStorage dibatasi
    }
    return madeTopFive;
  }

  // -------------------- UTILITAS --------------------
  function shuffle(array) {
    const copy = array.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function buildQueue(startLevel) {
    const mudah = shuffle(COMPOUNDS.filter((c) => c.level === "mudah"));
    const sedang = shuffle(COMPOUNDS.filter((c) => c.level === "sedang"));
    const sulit = shuffle(COMPOUNDS.filter((c) => c.level === "sulit"));

    if (startLevel === "sedang") return [...sedang, ...sulit, ...mudah];
    if (startLevel === "sulit") return [...sulit, ...sedang, ...mudah];
    return [...mudah, ...sedang, ...sulit];
  }

  function countAtoms(list) {
    const counts = {};
    for (const sym of list) {
      counts[sym] = (counts[sym] || 0) + 1;
    }
    return counts;
  }

  // Tidak peduli urutan klik, yang penting jumlah tiap atom cocok
  function isRecipeCorrect(chosenList, targetMap) {
    const chosenCounts = countAtoms(chosenList);
    const targetKeys = Object.keys(targetMap);
    const chosenKeys = Object.keys(chosenCounts);

    if (targetKeys.length !== chosenKeys.length) return false;
    return targetKeys.every((key) => chosenCounts[key] === targetMap[key]);
  }

  function capitalize(text) {
    return text.charAt(0).toUpperCase() + text.slice(1);
  }

  function showScreen(name) {
    Object.values(screens).forEach((el) => el.classList.remove("active"));
    screens[name].classList.add("active");
  }

  function clearTimers() {
    if (timerInterval) {
      clearInterval(timerInterval);
      timerInterval = null;
    }
    if (factTimeout) {
      clearTimeout(factTimeout);
      factTimeout = null;
    }
    if (busyTimeout) {
      clearTimeout(busyTimeout);
      busyTimeout = null;
    }
  }

  // -------------------- RENDER UI --------------------
  function updateSoundIcons() {
    const icon = soundEnabled ? "🔊" : "🔇";
    dom.btnSoundStart.textContent = icon;
    dom.btnSound.textContent = icon;
  }

  function renderLeaderboard() {
    const entries = loadLeaderboard();
    dom.leaderboardList.textContent = "";

    if (entries.length === 0) {
      const li = document.createElement("li");
      li.className = "lb-empty";
      li.textContent = "Belum ada rekor tersimpan. Jadilah ilmuwan pertama!";
      dom.leaderboardList.appendChild(li);
      return;
    }

    entries.forEach((item, index) => {
      const li = document.createElement("li");
      li.className = "lb-item";

      const rank = document.createElement("span");
      rank.className = "lb-rank";
      rank.textContent = String(index + 1);

      const name = document.createElement("span");
      name.className = "lb-name";
      name.textContent = item.name || "Ilmuwan Muda";

      const meta = document.createElement("span");
      meta.className = "lb-meta";
      meta.textContent = `${item.level} · ${item.correct} mol`;

      const scoreEl = document.createElement("span");
      scoreEl.className = "lb-score";
      scoreEl.textContent = String(item.score);

      li.append(rank, name, meta, scoreEl);
      dom.leaderboardList.appendChild(li);
    });
  }

  function buildAtomButtons() {
    dom.atomGrid.textContent = "";
    ATOMS.forEach((atom) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `atom-btn atom-${atom.symbol}`;
      btn.dataset.symbol = atom.symbol;
      btn.setAttribute("aria-label", `Tambah atom ${atom.name} (${atom.symbol})`);

      const sym = document.createElement("span");
      sym.className = "atom-symbol";
      sym.textContent = atom.symbol;

      const label = document.createElement("span");
      label.className = "atom-name";
      label.textContent = atom.name;

      const badge = document.createElement("span");
      badge.className = "atom-count-badge hidden";
      badge.id = `atom-badge-${atom.symbol}`;
      badge.textContent = "0";

      btn.append(sym, label, badge);
      btn.addEventListener("click", () => handleAddAtom(atom.symbol));
      dom.atomGrid.appendChild(btn);
    });
  }

  function renderMaskedFormula(parts) {
    dom.targetMasked.textContent = "";
    parts.forEach((part) => {
      if (part.t === "el" || part.t === "raw") {
        const span = document.createElement("span");
        span.textContent = part.v;
        dom.targetMasked.appendChild(span);
      } else if (part.t === "sub-q") {
        const sub = document.createElement("sub");
        sub.className = "mask-sub";
        sub.textContent = "?";
        dom.targetMasked.appendChild(sub);
      } else if (part.t === "el-q") {
        const q = document.createElement("span");
        q.className = "mask-el";
        q.textContent = "?";
        dom.targetMasked.appendChild(q);
      }
    });
  }

  function renderHud() {
    dom.hudScore.textContent = String(score);
    dom.hudTimer.textContent = `${timeLeft}s`;
    dom.hudTimerWrap.classList.toggle("urgent", timeLeft <= 15 && gamePhase === "playing");

    dom.hudLives.textContent = "";
    for (let i = 0; i < MAX_LIVES; i++) {
      const heart = document.createElement("span");
      heart.className = i < lives ? "heart" : "heart lost";
      heart.textContent = "❤️";
      dom.hudLives.appendChild(heart);
    }

    const comboCycle = streak % COMBO_TARGET;
    const isHot = comboCycle === COMBO_TARGET - 1 && streak > 0;
    dom.hudCombo.classList.toggle("hot", isHot);
    dom.hudCombo.textContent = isHot
      ? `Combo: ${comboCycle}/${COMBO_TARGET} (1 lagi +300!)`
      : `Combo: ${comboCycle} / ${COMBO_TARGET}`;

    dom.targetProgress.textContent = `Molekul #${correctCount + 1}`;
  }

  function renderTarget() {
    if (!currentCompound) return;
    dom.targetName.textContent = currentCompound.name;
    dom.targetLevelBadge.textContent = capitalize(currentCompound.level);
    dom.targetLevelBadge.className = `level-pill ${currentCompound.level}`;
    renderMaskedFormula(currentCompound.maskedParts);
  }

  function renderTubeAndSelection() {
    const counts = countAtoms(selectedAtoms);
    const total = selectedAtoms.length;

    // Tombol kontrol
    dom.btnUndo.disabled = total === 0 || isAnimating;
    dom.btnReset.disabled = total === 0 || isAnimating;
    dom.btnMix.disabled = total === 0 || isAnimating;
    dom.selectedCount.textContent = `${total} atom`;

    // Update badge pada setiap tombol atom
    ATOMS.forEach((atom) => {
      const badge = $(`atom-badge-${atom.symbol}`);
      const c = counts[atom.symbol] || 0;
      badge.textContent = String(c);
      badge.classList.toggle("hidden", c === 0);
    });

    // Ringkasan atom terpilih
    dom.selectedSummary.textContent = "";
    if (total === 0) {
      const hint = document.createElement("span");
      hint.className = "empty-hint";
      hint.textContent = "Klik tombol atom di bawah untuk mengisi tabung.";
      dom.selectedSummary.appendChild(hint);
    } else {
      ATOMS.forEach((atom) => {
        if (!counts[atom.symbol]) return;
        const chip = document.createElement("span");
        chip.className = "sel-chip";

        const dot = document.createElement("span");
        dot.className = "sel-dot";
        dot.style.background = atom.color;

        const txt = document.createElement("span");
        txt.textContent = `${atom.symbol} ×${counts[atom.symbol]}`;

        chip.append(dot, txt);
        dom.selectedSummary.appendChild(chip);
      });
    }

    // Tinggi dan warna cairan di tabung reaksi
    const liquidPct = total <= 12
      ? 14 + total * 4.2
      : Math.min(86, 64 + (total - 12) * 1.4);
    dom.tubeLiquid.style.height = `${liquidPct}%`;

    const lastSym = selectedAtoms[total - 1];
    const tintColor = lastSym && ATOM_MAP[lastSym]
      ? ATOM_MAP[lastSym].tint
      : "rgba(56,189,248,0.32)";
    dom.tubeLiquid.style.background = `linear-gradient(180deg, ${tintColor}, rgba(13,148,136,0.4))`;

    // Bola atom di dalam tabung
    dom.tubeAtoms.className = "tube-atoms";
    if (total > 18) dom.tubeAtoms.classList.add("ultra-dense");
    else if (total > 10) dom.tubeAtoms.classList.add("dense");

    dom.tubeAtoms.textContent = "";
    selectedAtoms.forEach((sym) => {
      const ball = document.createElement("div");
      ball.className = `tube-atom-ball atom-${sym}`;
      ball.textContent = sym;
      dom.tubeAtoms.appendChild(ball);
    });
  }

  function setFeedback(text, isError = false) {
    dom.feedbackBanner.textContent = text;
    dom.feedbackBanner.classList.toggle("error", isError);
  }

  // -------------------- ANIMASI EFEK LAB --------------------
  function spawnBubbleAnimation(floatingText, isCombo) {
    dom.testTube.classList.add("success-glow");
    dom.tubeFx.textContent = "";

    for (let i = 0; i < 20; i++) {
      const b = document.createElement("div");
      b.className = "fx-bubble";
      const size = 8 + Math.random() * 18;
      b.style.width = `${size}px`;
      b.style.height = `${size}px`;
      b.style.marginLeft = `${(Math.random() - 0.5) * 90}px`;
      b.style.setProperty("--dx", `${(Math.random() - 0.5) * 60}px`);
      b.style.setProperty("--dur", `${0.62 + Math.random() * 0.48}s`);
      b.style.animationDelay = `${Math.random() * 0.2}s`;
      dom.tubeFx.appendChild(b);
    }

    const label = document.createElement("div");
    label.className = `fx-float-text${isCombo ? " combo" : ""}`;
    label.textContent = floatingText;
    dom.tubeFx.appendChild(label);
  }

  function spawnExplosionAnimation() {
    dom.tubeStage.classList.remove("shake");
    dom.testTube.classList.remove("explode-flash");
    void dom.tubeStage.offsetWidth;
    dom.tubeStage.classList.add("shake");
    dom.testTube.classList.add("explode-flash");
    dom.tubeFx.textContent = "";

    // Kepulan asap & api kecil
    for (let i = 0; i < 7; i++) {
      const smoke = document.createElement("div");
      smoke.className = "fx-smoke";
      const size = 28 + Math.random() * 28;
      smoke.style.width = `${size}px`;
      smoke.style.height = `${size}px`;
      const angle = (Math.PI * 2 * i) / 7;
      const dist = 28 + Math.random() * 34;
      smoke.style.setProperty("--tx", `${Math.cos(angle) * dist}px`);
      smoke.style.setProperty("--ty", `${Math.sin(angle) * dist - 14}px`);
      dom.tubeFx.appendChild(smoke);
    }

    // Percikan
    const sparkColors = ["#ef4444", "#f97316", "#facc15"];
    for (let i = 0; i < 16; i++) {
      const sp = document.createElement("div");
      sp.className = "fx-spark";
      const size = 5 + Math.random() * 6;
      sp.style.width = `${size}px`;
      sp.style.height = `${size}px`;
      sp.style.background = sparkColors[i % sparkColors.length];
      const angle = Math.random() * Math.PI * 2;
      const dist = 48 + Math.random() * 58;
      sp.style.setProperty("--tx", `${Math.cos(angle) * dist}px`);
      sp.style.setProperty("--ty", `${Math.sin(angle) * dist - 10}px`);
      dom.tubeFx.appendChild(sp);
    }

    const label = document.createElement("div");
    label.className = "fx-float-text error";
    label.textContent = "-1 Nyawa!";
    dom.tubeFx.appendChild(label);
  }

  // -------------------- LOGIKA GAMEPLAY --------------------
  function startGame() {
    ensureAudio();
    clearTimers();

    questionQueue = buildQueue(selectedLevel);
    currentIndex = 0;
    currentCompound = questionQueue[0];
    selectedAtoms = [];

    score = 0;
    timeLeft = INITIAL_TIME;
    lives = MAX_LIVES;
    streak = 0;
    maxStreak = 0;
    correctCount = 0;
    wrongCount = 0;
    failedMap = new Map();
    isAnimating = false;
    gamePhase = "playing";

    dom.factOverlay.classList.add("hidden");
    dom.tubeFx.textContent = "";
    dom.testTube.classList.remove("success-glow", "explode-flash");
    setFeedback("");

    renderTarget();
    renderTubeAndSelection();
    renderHud();
    showScreen("game");

    timerInterval = setInterval(() => {
      if (gamePhase !== "playing") return;
      timeLeft -= 1;
      renderHud();

      if (timeLeft > 0 && timeLeft <= 10) {
        playUrgentTick();
      }
      if (timeLeft <= 0) {
        timeLeft = 0;
        renderHud();
        endGame("time");
      }
    }, 1000);
  }

  function handleAddAtom(symbol) {
    if (gamePhase !== "playing" || isAnimating) return;
    if (selectedAtoms.length >= MAX_ATOMS_IN_TUBE) {
      setFeedback(`Tabung penuh (maks. ${MAX_ATOMS_IN_TUBE} atom).`, true);
      playSoftPop();
      return;
    }

    selectedAtoms.push(symbol);
    setFeedback("");
    playAtomClick(symbol);
    renderTubeAndSelection();
  }

  function handleUndo() {
    if (gamePhase !== "playing" || isAnimating || selectedAtoms.length === 0) return;
    selectedAtoms.pop();
    setFeedback("");
    playSoftPop();
    renderTubeAndSelection();
  }

  function handleReset() {
    if (gamePhase !== "playing" || isAnimating || selectedAtoms.length === 0) return;
    selectedAtoms = [];
    setFeedback("");
    playSoftPop();
    renderTubeAndSelection();
  }

  function handleMix() {
    if (gamePhase !== "playing" || isAnimating || selectedAtoms.length === 0) return;
    isAnimating = true;
    renderTubeAndSelection();

    if (isRecipeCorrect(selectedAtoms, currentCompound.atoms)) {
      correctCount += 1;
      streak += 1;
      if (streak > maxStreak) maxStreak = streak;

      const isCombo = streak % COMBO_TARGET === 0;
      const earned = POINTS_CORRECT + (isCombo ? POINTS_COMBO_BONUS : 0);
      score += earned;

      playSuccess(isCombo);
      spawnBubbleAnimation(isCombo ? `+${earned} COMBO!` : `+${earned}`, isCombo);
      setFeedback(`Berhasil membuat ${currentCompound.name}!`);
      renderHud();

      busyTimeout = setTimeout(() => {
        dom.testTube.classList.remove("success-glow");
        dom.tubeFx.textContent = "";
        showFactCard(currentCompound, earned, isCombo);
      }, 720);
    } else {
      wrongCount += 1;
      streak = 0;
      lives -= 1;

      if (!failedMap.has(currentCompound.id)) {
        failedMap.set(currentCompound.id, { compound: currentCompound, count: 1 });
      } else {
        failedMap.get(currentCompound.id).count += 1;
      }

      playExplosion();
      spawnExplosionAnimation();
      setFeedback("Komposisi atom belum tepat! Periksa lagi lalu coba ulang.", true);
      renderHud();

      busyTimeout = setTimeout(() => {
        dom.tubeFx.textContent = "";
        isAnimating = false;
        if (lives <= 0) {
          endGame("lives");
        } else {
          renderTubeAndSelection();
        }
      }, 650);
    }
  }

  function showFactCard(compound, earned, isCombo) {
    gamePhase = "fact";

    dom.factBadge.textContent = isCombo ? "COMBO 3× BERUNTUN! +300" : "Racikan Tepat!";
    dom.factBadge.classList.toggle("combo", isCombo);
    dom.factFormula.textContent = compound.displayFormula;
    dom.factName.textContent = compound.name;
    dom.factPoints.textContent = isCombo
      ? `+${POINTS_CORRECT} + ${POINTS_COMBO_BONUS} bonus = +${earned} poin`
      : `+${earned} poin`;
    dom.factText.textContent = compound.fact;

    // Reset animasi progress bar 3 detik
    dom.factProgressBar.classList.remove("running");
    void dom.factProgressBar.offsetWidth;
    dom.factProgressBar.classList.add("running");

    dom.factOverlay.classList.remove("hidden");
    factTimeout = setTimeout(advanceToNextCompound, FACT_DURATION_MS);
  }

  function advanceToNextCompound() {
    if (gamePhase !== "fact") return;
    if (factTimeout) {
      clearTimeout(factTimeout);
      factTimeout = null;
    }

    dom.factOverlay.classList.add("hidden");
    currentIndex += 1;

    if (currentIndex >= questionQueue.length) {
      endGame("completed");
      return;
    }

    currentCompound = questionQueue[currentIndex];
    selectedAtoms = [];
    isAnimating = false;
    gamePhase = "playing";

    setFeedback("");
    renderTarget();
    renderTubeAndSelection();
    renderHud();
  }

  function endGame(reason) {
    clearTimers();
    gamePhase = "gameover";
    isAnimating = false;
    dom.factOverlay.classList.add("hidden");
    playGameOver();

    const totalAttempts = correctCount + wrongCount;
    const accuracy = totalAttempts === 0 ? 0 : Math.round((correctCount / totalAttempts) * 100);

    if (reason === "completed") {
      dom.gameoverTitle.textContent = "Luar Biasa, Semua Selesai!";
      dom.gameoverSubtitle.textContent = "Kamu berhasil meracik seluruh 27 senyawa di laboratorium!";
    } else if (reason === "lives") {
      dom.gameoverTitle.textContent = "Nyawa Habis!";
      dom.gameoverSubtitle.textContent = "Tabung reaksi meledak 3 kali. Pelajari rumus di bawah ya!";
    } else {
      dom.gameoverTitle.textContent = "Waktu Habis!";
      dom.gameoverSubtitle.textContent = "Kerja bagus! Ini ringkasan eksperimenmu.";
    }

    const playerName = dom.playerName.value.trim() || "Ilmuwan Muda";
    const entry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name: playerName,
      level: selectedLevel,
      score,
      correct: correctCount,
      accuracy
    };

    const madeTopFive = score > 0 && saveScoreToLeaderboard(entry);
    dom.gameoverNewRecord.classList.toggle("hidden", !madeTopFive);

    dom.finalScore.textContent = String(score);
    dom.finalCorrect.textContent = String(correctCount);
    dom.finalAccuracy.textContent = `${accuracy}%`;
    dom.finalMaxStreak.textContent = `${maxStreak}×`;

    // Daftar senyawa yang gagal beserta rumus benarnya
    dom.failedList.textContent = "";
    if (failedMap.size === 0) {
      const li = document.createElement("li");
      li.className = "failed-empty";
      li.textContent = "Sempurna! Tidak ada racikan yang salah.";
      dom.failedList.appendChild(li);
    } else {
      failedMap.forEach(({ compound, count }) => {
        const li = document.createElement("li");
        li.className = "failed-item";

        const nameEl = document.createElement("span");
        nameEl.className = "failed-name";
        nameEl.textContent = count > 1 ? `${compound.name} (${count}× salah)` : compound.name;

        const formulaEl = document.createElement("span");
        formulaEl.className = "failed-formula";
        formulaEl.textContent = compound.displayFormula;

        li.append(nameEl, formulaEl);
        dom.failedList.appendChild(li);
      });
    }

    renderLeaderboard();
    showScreen("gameover");
  }

  function returnToMenu() {
    clearTimers();
    gamePhase = "start";
    isAnimating = false;
    dom.factOverlay.classList.add("hidden");
    renderLeaderboard();
    showScreen("start");
  }

  function toggleSound() {
    soundEnabled = !soundEnabled;
    saveSoundPreference();
    updateSoundIcons();
    if (soundEnabled) playAtomClick("H");
  }

  // -------------------- EVENT LISTENERS --------------------
  function initEvents() {
    dom.levelCards.forEach((card) => {
      card.addEventListener("click", () => {
        selectedLevel = card.dataset.level;
        dom.levelCards.forEach((c) => c.classList.toggle("selected", c === card));
        playSoftPop();
      });
    });

    dom.btnStart.addEventListener("click", startGame);
    dom.btnPlayAgain.addEventListener("click", startGame);
    dom.btnBackMenu.addEventListener("click", returnToMenu);
    dom.btnHome.addEventListener("click", returnToMenu);
    dom.btnSoundStart.addEventListener("click", toggleSound);
    dom.btnSound.addEventListener("click", toggleSound);

    dom.btnUndo.addEventListener("click", handleUndo);
    dom.btnReset.addEventListener("click", handleReset);
    dom.btnMix.addEventListener("click", handleMix);
    dom.btnFactNext.addEventListener("click", advanceToNextCompound);

    // Pintasan keyboard untuk pengguna laptop/PC
    window.addEventListener("keydown", (e) => {
      if (gamePhase === "fact" && (e.key === "Enter" || e.key === " ")) {
        e.preventDefault();
        advanceToNextCompound();
        return;
      }
      if (gamePhase !== "playing") return;
      if (e.key === "Backspace") {
        e.preventDefault();
        handleUndo();
      } else if (e.key === "Escape") {
        handleReset();
      } else if (e.key === "Enter") {
        e.preventDefault();
        handleMix();
      }
    });
  }

  // -------------------- INISIALISASI --------------------
  function init() {
    updateSoundIcons();
    buildAtomButtons();
    renderLeaderboard();
    initEvents();
  }

  init();
})();