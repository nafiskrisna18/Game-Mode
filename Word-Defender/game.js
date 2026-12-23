(() => {
  "use strict";

  /* =========================================================
     1. BANK SOAL (Min. 40 kosakata nyata per kategori)
     ========================================================= */
  const VOCAB_BANK = {
    "buah-hewan": [
      // Buah (24)
      { en: "APPLE", id: "Apel" },
      { en: "BANANA", id: "Pisang" },
      { en: "ORANGE", id: "Jeruk" },
      { en: "MANGO", id: "Mangga" },
      { en: "GRAPE", id: "Anggur" },
      { en: "WATERMELON", id: "Semangka" },
      { en: "PINEAPPLE", id: "Nanas" },
      { en: "STRAWBERRY", id: "Stroberi" },
      { en: "PAPAYA", id: "Pepaya" },
      { en: "GUAVA", id: "Jambu Biji" },
      { en: "AVOCADO", id: "Alpukat" },
      { en: "COCONUT", id: "Kelapa" },
      { en: "LEMON", id: "Lemon" },
      { en: "MELON", id: "Melon" },
      { en: "PEAR", id: "Pir" },
      { en: "CHERRY", id: "Ceri" },
      { en: "DURIAN", id: "Durian" },
      { en: "JACKFRUIT", id: "Nangka" },
      { en: "RAMBUTAN", id: "Rambutan" },
      { en: "LYCHEE", id: "Leci" },
      { en: "KIWI", id: "Kiwi" },
      { en: "PEACH", id: "Persik" },
      { en: "DRAGON FRUIT", id: "Buah Naga" },
      { en: "STARFRUIT", id: "Belimbing" },
      // Hewan (24)
      { en: "CAT", id: "Kucing" },
      { en: "DOG", id: "Anjing" },
      { en: "BIRD", id: "Burung" },
      { en: "FISH", id: "Ikan" },
      { en: "COW", id: "Sapi" },
      { en: "GOAT", id: "Kambing" },
      { en: "SHEEP", id: "Domba" },
      { en: "HORSE", id: "Kuda" },
      { en: "CHICKEN", id: "Ayam" },
      { en: "DUCK", id: "Bebek" },
      { en: "RABBIT", id: "Kelinci" },
      { en: "TIGER", id: "Harimau" },
      { en: "LION", id: "Singa" },
      { en: "ELEPHANT", id: "Gajah" },
      { en: "GIRAFFE", id: "Jerapah" },
      { en: "MONKEY", id: "Monyet" },
      { en: "SNAKE", id: "Ular" },
      { en: "TURTLE", id: "Kura-kura" },
      { en: "FROG", id: "Katak" },
      { en: "BUTTERFLY", id: "Kupu-kupu" },
      { en: "ANT", id: "Semut" },
      { en: "BEE", id: "Lebah" },
      { en: "DOLPHIN", id: "Lumba-lumba" },
      { en: "WHALE", id: "Paus" }
    ],
    sekolah: [
      { en: "BOOK", id: "Buku" },
      { en: "NOTEBOOK", id: "Buku Tulis" },
      { en: "PEN", id: "Pulpen" },
      { en: "PENCIL", id: "Pensil" },
      { en: "ERASER", id: "Penghapus" },
      { en: "RULER", id: "Penggaris" },
      { en: "SHARPENER", id: "Rautan" },
      { en: "BAG", id: "Tas" },
      { en: "PENCIL CASE", id: "Kotak Pensil" },
      { en: "DESK", id: "Meja Belajar" },
      { en: "CHAIR", id: "Kursi" },
      { en: "WHITEBOARD", id: "Papan Tulis Putih" },
      { en: "CUPBOARD", id: "Lemari" },
      { en: "MARKER", id: "Spidol" },
      { en: "CHALK", id: "Kapur" },
      { en: "SCISSORS", id: "Gunting" },
      { en: "GLUE", id: "Lem" },
      { en: "PAPER", id: "Kertas" },
      { en: "MAP", id: "Peta" },
      { en: "GLOBE", id: "Bola Dunia" },
      { en: "CLOCK", id: "Jam Dinding" },
      { en: "DOOR", id: "Pintu" },
      { en: "WINDOW", id: "Jendela" },
      { en: "FAN", id: "Kipas Angin" },
      { en: "LAMP", id: "Lampu" },
      { en: "BROOM", id: "Sapu" },
      { en: "TRASH CAN", id: "Tempat Sampah" },
      { en: "UNIFORM", id: "Seragam" },
      { en: "SHOES", id: "Sepatu" },
      { en: "DICTIONARY", id: "Kamus" },
      { en: "COMPUTER", id: "Komputer" },
      { en: "KEYBOARD", id: "Papan Ketik" },
      { en: "MOUSE", id: "Tetikus" },
      { en: "PRINTER", id: "Mesin Cetak" },
      { en: "PROJECTOR", id: "Proyektor" },
      { en: "CALCULATOR", id: "Kalkulator" },
      { en: "FLAG", id: "Bendera" },
      { en: "FLOOR", id: "Lantai" },
      { en: "WALL", id: "Dinding" },
      { en: "BOOKSHELF", id: "Rak Buku" },
      { en: "MICROSCOPE", id: "Mikroskop" },
      { en: "FOLDER", id: "Map Berkas" },
      { en: "CALENDAR", id: "Kalender" },
      { en: "BELL", id: "Bel Sekolah" }
    ],
    verb: [
      { en: "READ", id: "Membaca" },
      { en: "WRITE", id: "Menulis" },
      { en: "LISTEN", id: "Mendengarkan" },
      { en: "SPEAK", id: "Berbicara" },
      { en: "STUDY", id: "Belajar" },
      { en: "TEACH", id: "Mengajar" },
      { en: "EAT", id: "Makan" },
      { en: "DRINK", id: "Minum" },
      { en: "SLEEP", id: "Tidur" },
      { en: "WAKE UP", id: "Bangun Tidur" },
      { en: "WALK", id: "Berjalan" },
      { en: "RUN", id: "Berlari" },
      { en: "JUMP", id: "Melompat" },
      { en: "SWIM", id: "Berenang" },
      { en: "FLY", id: "Terbang" },
      { en: "SING", id: "Bernyanyi" },
      { en: "DANCE", id: "Menari" },
      { en: "DRAW", id: "Menggambar" },
      { en: "PAINT", id: "Melukis" },
      { en: "PLAY", id: "Bermain" },
      { en: "WORK", id: "Bekerja" },
      { en: "COOK", id: "Memasak" },
      { en: "WASH", id: "Mencuci" },
      { en: "CLEAN", id: "Membersihkan" },
      { en: "OPEN", id: "Membuka" },
      { en: "CLOSE", id: "Menutup" },
      { en: "PUSH", id: "Mendorong" },
      { en: "PULL", id: "Menarik" },
      { en: "BUY", id: "Membeli" },
      { en: "SELL", id: "Menjual" },
      { en: "GIVE", id: "Memberi" },
      { en: "TAKE", id: "Mengambil" },
      { en: "HELP", id: "Membantu" },
      { en: "ASK", id: "Bertanya" },
      { en: "ANSWER", id: "Menjawab" },
      { en: "THINK", id: "Berpikir" },
      { en: "KNOW", id: "Mengetahui" },
      { en: "FORGET", id: "Melupakan" },
      { en: "REMEMBER", id: "Mengingat" },
      { en: "BUILD", id: "Membangun" },
      { en: "FIX", id: "Memperbaiki" },
      { en: "CUT", id: "Memotong" },
      { en: "BRING", id: "Membawa" },
      { en: "SEND", id: "Mengirim" },
      { en: "CATCH", id: "Menangkap" },
      { en: "THROW", id: "Melempar" }
    ]
  };

  VOCAB_BANK.campuran = [
    ...VOCAB_BANK["buah-hewan"],
    ...VOCAB_BANK.sekolah,
    ...VOCAB_BANK.verb
  ];

  const CATEGORY_LABELS = {
    "buah-hewan": "Buah & Hewan",
    sekolah: "Benda di Sekolah",
    verb: "Kata Kerja (Verb)",
    campuran: "Campuran"
  };

  const LEVEL_CONFIG = {
    mudah: { label: "Mudah", fallSeconds: 9.5, maxWords: 1, spawnInterval: 1.5, quickRespawn: 0.32 },
    sedang: { label: "Sedang", fallSeconds: 6.2, maxWords: 1, spawnInterval: 1.1, quickRespawn: 0.25 },
    sulit: { label: "Sulit", fallSeconds: 5.2, maxWords: 3, spawnInterval: 1.85, quickRespawn: 0.45 }
  };

  const STORAGE_KEYS = {
    leaderboard: "word_defender_leaderboard_v1",
    muted: "word_defender_muted_v1",
    playerName: "word_defender_player_v1"
  };

  const GAME_DURATION = 90;
  const MAX_LIVES = 3;
  const POINTS_PER_WORD = 100;
  const COMBO_TARGET = 5;
  const COMBO_BONUS = 250;

  /* =========================================================
     2. WEB AUDIO API (Efek Suara Tanpa File Eksternal)
     ========================================================= */
  class SoundFX {
    constructor() {
      this.ctx = null;
      this.noiseBuffer = null;
      this.muted = this.loadMuteState();
    }

    loadMuteState() {
      try {
        return localStorage.getItem(STORAGE_KEYS.muted) === "1";
      } catch {
        return false;
      }
    }

    saveMuteState() {
      try {
        localStorage.setItem(STORAGE_KEYS.muted, this.muted ? "1" : "0");
      } catch {
        /* abaikan error storage */
      }
    }

    unlock() {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      if (!this.ctx) {
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
    }

    toggleMute() {
      this.muted = !this.muted;
      this.saveMuteState();
      return this.muted;
    }

    getNoiseBuffer() {
      if (!this.ctx) return null;
      if (this.noiseBuffer) return this.noiseBuffer;
      const sampleRate = this.ctx.sampleRate;
      const length = Math.floor(sampleRate * 0.28);
      const buffer = this.ctx.createBuffer(1, length, sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      this.noiseBuffer = buffer;
      return buffer;
    }

    playTone(freqStart, freqEnd, duration, type = "triangle", volume = 0.14, delay = 0) {
      if (this.muted || !this.ctx) return;
      const now = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freqStart, now);
      if (freqEnd !== freqStart) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + duration);
      }
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(volume, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    }

    playStart() {
      this.unlock();
      this.playTone(330, 440, 0.09, "square", 0.08, 0);
      this.playTone(440, 660, 0.14, "square", 0.08, 0.09);
    }

    playCorrect() {
      this.unlock();
      this.playTone(523.25, 587.33, 0.08, "triangle", 0.14, 0);
      this.playTone(659.25, 783.99, 0.12, "triangle", 0.14, 0.06);
    }

    playExplosion() {
      if (this.muted || !this.ctx) return;
      const buffer = this.getNoiseBuffer();
      if (!buffer) return;
      const now = this.ctx.currentTime;
      const src = this.ctx.createBufferSource();
      src.buffer = buffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(1600, now);
      filter.frequency.exponentialRampToValueAtTime(160, now + 0.24);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);
      src.start(now);
      src.stop(now + 0.27);
    }

    playCombo() {
      this.unlock();
      this.playTone(523.25, 523.25, 0.09, "square", 0.09, 0);
      this.playTone(659.25, 659.25, 0.09, "square", 0.09, 0.07);
      this.playTone(783.99, 783.99, 0.09, "square", 0.09, 0.14);
      this.playTone(1046.5, 1046.5, 0.22, "triangle", 0.14, 0.21);
    }

    playWrong() {
      this.unlock();
      this.playTone(230, 120, 0.22, "sawtooth", 0.12, 0);
    }

    playMiss() {
      this.unlock();
      this.playTone(165, 65, 0.28, "sawtooth", 0.14, 0);
    }

    playLevelUp() {
      this.unlock();
      this.playTone(440, 880, 0.16, "triangle", 0.1, 0);
      this.playTone(660, 1174, 0.18, "triangle", 0.1, 0.08);
    }

    playGameOver() {
      this.unlock();
      this.playTone(392, 349.23, 0.16, "triangle", 0.12, 0);
      this.playTone(329.63, 293.66, 0.18, "triangle", 0.12, 0.14);
      this.playTone(261.63, 196, 0.34, "triangle", 0.12, 0.3);
    }
  }

  /* =========================================================
     3. LEADERBOARD (localStorage Top 5)
     ========================================================= */
  function loadLeaderboard() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.leaderboard);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function saveLeaderboard(entries) {
    try {
      localStorage.setItem(STORAGE_KEYS.leaderboard, JSON.stringify(entries));
    } catch {
      /* abaikan error storage */
    }
  }

  function recordScore(entry) {
    const list = loadLeaderboard();
    list.push(entry);
    list.sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return (b.accuracy || 0) - (a.accuracy || 0);
    });
    const top5 = list.slice(0, 5);
    saveLeaderboard(top5);
    const isTop5 = top5.some((item) => item.id === entry.id);
    return { top5, isTop5 };
  }

  /* =========================================================
     4. UTILITAS & DOM REFERENCES
     ========================================================= */
  function shuffleArray(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  const els = {
    startScreen: document.getElementById("start-screen"),
    gameScreen: document.getElementById("game-screen"),
    gameOverScreen: document.getElementById("gameover-screen"),

    playerName: document.getElementById("player-name"),
    categoryBtns: Array.from(document.querySelectorAll(".category-btn")),
    levelBtns: Array.from(document.querySelectorAll(".level-btn")),
    btnStart: document.getElementById("btn-start"),
    btnMuteStart: document.getElementById("btn-mute-start"),
    btnMuteGame: document.getElementById("btn-mute-game"),
    btnQuitGame: document.getElementById("btn-quit-game"),
    btnResetLb: document.getElementById("btn-reset-lb"),
    leaderboardList: document.getElementById("leaderboard-list"),

    hudScore: document.getElementById("hud-score"),
    hudLives: document.getElementById("hud-lives"),
    hudTimer: document.getElementById("hud-timer"),
    timerPill: document.getElementById("timer-pill"),
    hudCombo: document.getElementById("hud-combo"),
    hudSpeed: document.getElementById("hud-speed"),
    hudCategoryLabel: document.getElementById("hud-category-label"),
    hudLevelLabel: document.getElementById("hud-level-label"),

    arena: document.getElementById("arena"),
    fxCanvas: document.getElementById("fx-canvas"),
    wordsLayer: document.getElementById("words-layer"),
    floatLayer: document.getElementById("float-layer"),
    comboBanner: document.getElementById("combo-banner"),
    dangerGround: document.getElementById("danger-ground"),
    targetIndicator: document.getElementById("target-indicator"),
    optionBtns: Array.from(document.querySelectorAll(".option-btn")),

    goBadge: document.getElementById("go-badge"),
    goTitle: document.getElementById("go-title"),
    goSummaryMeta: document.getElementById("go-summary-meta"),
    goScore: document.getElementById("go-score"),
    goCorrect: document.getElementById("go-correct"),
    goAccuracy: document.getElementById("go-accuracy"),
    goBestCombo: document.getElementById("go-best-combo"),
    wrongList: document.getElementById("wrong-list"),
    btnPlayAgain: document.getElementById("btn-play-again"),
    btnBackMenu: document.getElementById("btn-back-menu")
  };

  const sfx = new SoundFX();
  const fxCtx = els.fxCanvas.getContext("2d");

  const config = {
    category: "buah-hewan",
    level: "mudah",
    playerName: "Pemain"
  };

  const state = {
    running: false,
    rafId: null,
    lastFrame: 0,
    score: 0,
    lives: MAX_LIVES,
    timeLeft: GAME_DURATION,
    combo: 0,
    bestCombo: 0,
    correctCount: 0,
    wrongCount: 0,
    missedCount: 0,
    speedTier: 0,
    deck: [],
    lastWordEn: "",
    words: [],
    nextWordId: 1,
    activeWordId: null,
    currentOptions: [],
    spawnTimer: 0,
    wrongHistory: [],
    particles: [],
    rings: [],
    arenaW: 360,
    arenaH: 400
  };

  /* =========================================================
     5. RENDER UI HELPER
     ========================================================= */
  function showScreen(screenEl) {
    [els.startScreen, els.gameScreen, els.gameOverScreen].forEach((s) => {
      s.classList.remove("active");
    });
    screenEl.classList.add("active");
  }

  function updateMuteButtons() {
    const icon = sfx.muted ? "🔇" : "🔊";
    els.btnMuteStart.textContent = icon;
    els.btnMuteGame.textContent = icon;
  }

  function renderLeaderboard() {
    const list = loadLeaderboard();
    els.leaderboardList.innerHTML = "";

    if (list.length === 0) {
      const empty = document.createElement("div");
      empty.className = "lb-empty";
      empty.textContent = "Belum ada skor tersimpan. Jadilah juara pertama!";
      els.leaderboardList.appendChild(empty);
      return;
    }

    list.forEach((item, idx) => {
      const row = document.createElement("div");
      row.className = "lb-row" + (idx === 0 ? " rank-1" : "");

      const rank = document.createElement("div");
      rank.className = "lb-rank";
      rank.textContent = String(idx + 1);

      const info = document.createElement("div");
      info.className = "lb-info";

      const name = document.createElement("div");
      name.className = "lb-name";
      name.textContent = item.name || "Pemain";

      const meta = document.createElement("div");
      meta.className = "lb-meta";
      const catLabel = CATEGORY_LABELS[item.category] || item.category;
      const lvlLabel = (LEVEL_CONFIG[item.level] && LEVEL_CONFIG[item.level].label) || item.level;
      meta.textContent = `${catLabel} • ${lvlLabel} • Akurasi ${item.accuracy ?? 0}%`;

      info.appendChild(name);
      info.appendChild(meta);

      const score = document.createElement("div");
      score.className = "lb-score";
      score.textContent = String(item.score);

      row.appendChild(rank);
      row.appendChild(info);
      row.appendChild(score);
      els.leaderboardList.appendChild(row);
    });
  }

  function updateHUD() {
    els.hudScore.textContent = String(state.score);

    const hearts = els.hudLives.querySelectorAll(".heart");
    hearts.forEach((h, i) => {
      h.classList.toggle("lost", i >= state.lives);
      h.classList.toggle("alive", i < state.lives);
    });

    const secLeft = Math.ceil(Math.max(0, state.timeLeft));
    els.hudTimer.textContent = String(secLeft);
    els.timerPill.classList.toggle("urgent", secLeft <= 15);

    els.hudCombo.textContent = `COMBO ${state.combo}`;
    els.hudCombo.classList.toggle("hot", state.combo >= 3);

    els.hudSpeed.textContent = `SPD ${state.speedTier + 1}`;
  }

  function showFloatingText(text, x, y, variant = "good") {
    const el = document.createElement("div");
    el.className = `float-text ${variant}`;
    el.textContent = text;
    const clampedX = Math.max(60, Math.min(state.arenaW - 60, x));
    const clampedY = Math.max(30, Math.min(state.arenaH - 30, y));
    el.style.left = `${clampedX}px`;
    el.style.top = `${clampedY}px`;
    els.floatLayer.appendChild(el);
    window.setTimeout(() => el.remove(), 980);
  }

  function showBanner(text, isSpeed = false) {
    els.comboBanner.className = "combo-banner";
    void els.comboBanner.offsetWidth; // reset animasi CSS
    els.comboBanner.textContent = text;
    els.comboBanner.classList.add("show");
    if (isSpeed) els.comboBanner.classList.add("speed");
  }

  function triggerShake() {
    els.arena.classList.remove("shake");
    void els.arena.offsetWidth;
    els.arena.classList.add("shake");
  }

  function flashGroundHit() {
    els.dangerGround.classList.add("hit");
    window.setTimeout(() => els.dangerGround.classList.remove("hit"), 260);
  }

  /* =========================================================
     6. CANVAS PARTIKEL LEDAKAN
     ========================================================= */
  function resizeCanvas() {
    const rect = els.arena.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    state.arenaW = rect.width;
    state.arenaH = rect.height;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    els.fxCanvas.width = Math.floor(rect.width * dpr);
    els.fxCanvas.height = Math.floor(rect.height * dpr);
    fxCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function spawnExplosion(x, y, palette, count = 28) {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35;
      const speed = 75 + Math.random() * 230;
      state.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 35,
        size: 3 + Math.random() * 4.5,
        color: palette[Math.floor(Math.random() * palette.length)],
        life: 0,
        maxLife: 0.42 + Math.random() * 0.36
      });
    }

    state.rings.push({
      x,
      y,
      radius: 10,
      maxRadius: count > 32 ? 95 : 68,
      color: palette[0],
      life: 0,
      maxLife: 0.34
    });
  }

  function updateAndDrawFX(dt) {
    fxCtx.clearRect(0, 0, state.arenaW, state.arenaH);

    // Shockwave rings
    for (let i = state.rings.length - 1; i >= 0; i--) {
      const r = state.rings[i];
      r.life += dt;
      if (r.life >= r.maxLife) {
        state.rings.splice(i, 1);
        continue;
      }
      const p = r.life / r.maxLife;
      const radius = r.radius + (r.maxRadius - r.radius) * p;
      fxCtx.beginPath();
      fxCtx.arc(r.x, r.y, radius, 0, Math.PI * 2);
      fxCtx.strokeStyle = r.color;
      fxCtx.globalAlpha = 1 - p;
      fxCtx.lineWidth = Math.max(1, 4 * (1 - p));
      fxCtx.stroke();
    }

    // Particles
    for (let i = state.particles.length - 1; i >= 0; i--) {
      const pt = state.particles[i];
      pt.life += dt;
      if (pt.life >= pt.maxLife) {
        state.particles.splice(i, 1);
        continue;
      }
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vy += 320 * dt; // gravitasi ringan
      const alpha = 1 - pt.life / pt.maxLife;
      fxCtx.fillStyle = pt.color;
      fxCtx.globalAlpha = alpha;
      fxCtx.beginPath();
      fxCtx.arc(pt.x, pt.y, pt.size * alpha + 0.8, 0, Math.PI * 2);
      fxCtx.fill();
    }

    fxCtx.globalAlpha = 1;
  }

  /* =========================================================
     7. LOGIKA KATA JATUH & PILIHAN JAWABAN
     ========================================================= */
  function refillDeck() {
    const source = VOCAB_BANK[config.category] || VOCAB_BANK["buah-hewan"];
    let shuffled = shuffleArray(source);
    if (shuffled.length > 1 && shuffled[0].en === state.lastWordEn) {
      [shuffled[0], shuffled[shuffled.length - 1]] = [shuffled[shuffled.length - 1], shuffled[0]];
    }
    state.deck = shuffled;
  }

  function drawNextVocab() {
    if (state.deck.length === 0) refillDeck();
    const vocab = state.deck.pop();
    state.lastWordEn = vocab.en;
    return vocab;
  }

  function buildOptions(correctVocab) {
    const pool = VOCAB_BANK[config.category] || VOCAB_BANK["buah-hewan"];
    const correctMeaning = correctVocab.idMeaning;
    const distractors = [];
    const usedMeanings = new Set([correctMeaning]);
    const shuffledPool = shuffleArray(pool);

    for (const candidate of shuffledPool) {
      if (!usedMeanings.has(candidate.id)) {
        usedMeanings.add(candidate.id);
        distractors.push(candidate.id);
      }
      if (distractors.length === 3) break;
    }

    return shuffleArray([correctMeaning, ...distractors]);
  }

  function getActiveWord() {
    return state.words.find((w) => w.id === state.activeWordId) || null;
  }

  function renderOptionButtons() {
    const target = getActiveWord();
    if (!target) {
      els.targetIndicator.textContent = "-";
      els.optionBtns.forEach((btn) => {
        btn.disabled = true;
        btn.querySelector(".opt-text").textContent = "...";
      });
      return;
    }

    els.targetIndicator.textContent = target.en;
    state.currentOptions = buildOptions(target);
    els.optionBtns.forEach((btn, idx) => {
      btn.disabled = false;
      btn.querySelector(".opt-text").textContent = state.currentOptions[idx] || "-";
    });
  }

  function updateTargetClasses() {
    state.words.forEach((w) => {
      w.el.classList.toggle("is-target", w.id === state.activeWordId);
    });
  }

  function setTargetWord(wordId) {
    if (state.activeWordId === wordId) return;
    state.activeWordId = wordId;
    updateTargetClasses();
    renderOptionButtons();
  }

  function pickLowestWordAsTarget() {
    if (state.words.length === 0) {
      state.activeWordId = null;
      renderOptionButtons();
      return;
    }
    let lowest = state.words[0];
    for (let i = 1; i < state.words.length; i++) {
      if (state.words[i].y > lowest.y) lowest = state.words[i];
    }
    setTargetWord(lowest.id);
  }

  function chooseSpawnXRatio() {
    // Cari posisi horizontal agar kata di mode sulit tidak saling menumpuk
    let bestRatio = 0.5;
    let bestMinDist = -1;

    for (let attempt = 0; attempt < 10; attempt++) {
      const candidate = 0.18 + Math.random() * 0.64;
      let minDist = Infinity;
      for (const w of state.words) {
        if (w.y < state.arenaH * 0.58) {
          minDist = Math.min(minDist, Math.abs(candidate - w.xRatio));
        }
      }
      if (minDist > bestMinDist) {
        bestMinDist = minDist;
        bestRatio = candidate;
      }
    }
    return bestRatio;
  }

  function spawnWord() {
    const vocab = drawNextVocab();
    const el = document.createElement("div");
    el.className = "falling-word";
    el.textContent = vocab.en;

    const wordId = state.nextWordId++;
    const xRatio = chooseSpawnXRatio();

    els.wordsLayer.appendChild(el);
    const width = el.offsetWidth || 120;
    const height = el.offsetHeight || 48;
    const startY = -height - 8;

    const wordObj = {
      id: wordId,
      en: vocab.en,
      idMeaning: vocab.id,
      xRatio,
      width,
      height,
      x: 0,
      y: startY,
      el
    };

    positionWordElement(wordObj);

    el.addEventListener("pointerdown", (e) => {
      e.stopPropagation();
      if (!state.running) return;
      setTargetWord(wordId);
    });

    state.words.push(wordObj);

    if (state.activeWordId === null) {
      setTargetWord(wordId);
    }
  }

  function positionWordElement(w) {
    const margin = 10;
    const center = w.xRatio * state.arenaW;
    const left = Math.max(margin, Math.min(state.arenaW - w.width - margin, center - w.width / 2));
    w.x = left;
    w.el.style.transform = `translate3d(${left}px, ${w.y}px, 0)`;
  }

  function removeWord(wordObj) {
    const idx = state.words.indexOf(wordObj);
    if (idx !== -1) state.words.splice(idx, 1);
    wordObj.el.remove();
  }

  function recordMistake(wordObj, status) {
    state.wrongHistory.push({
      en: wordObj.en,
      id: wordObj.idMeaning,
      status
    });
  }

  function getSpeedMultiplier() {
    return Math.min(2.6, 1 + state.speedTier * 0.15);
  }

  function handleAnswer(optionIndex) {
    if (!state.running) return;
    sfx.unlock();

    const target = getActiveWord();
    if (!target) return;

    const chosenMeaning = state.currentOptions[optionIndex];
    if (typeof chosenMeaning !== "string") return;

    const btn = els.optionBtns[optionIndex];
    const cx = target.x + target.width / 2;
    const cy = Math.max(40, target.y + target.height / 2);

    if (chosenMeaning === target.idMeaning) {
      // JAWABAN BENAR
      if (btn) {
        btn.classList.add("flash-correct");
        window.setTimeout(() => btn.classList.remove("flash-correct"), 170);
      }

      state.correctCount += 1;
      state.combo += 1;
      if (state.combo > state.bestCombo) state.bestCombo = state.combo;
      state.score += POINTS_PER_WORD;

      sfx.playCorrect();
      sfx.playExplosion();

      const isComboMilestone = state.combo > 0 && state.combo % COMBO_TARGET === 0;
      if (isComboMilestone) {
        state.score += COMBO_BONUS;
        sfx.playCombo();
        spawnExplosion(cx, cy, ["#ffe600", "#39ff14", "#ffffff", "#ffea70"], 46);
        showFloatingText(`+${POINTS_PER_WORD} +${COMBO_BONUS} BONUS!`, cx, cy, "bonus");
        showBanner(`COMBO x${state.combo}!`);
      } else {
        spawnExplosion(cx, cy, ["#39ff14", "#ffe600", "#d4ff9e"], 28);
        showFloatingText(`+${POINTS_PER_WORD}`, cx, cy, "good");
      }

      // Tambah kecepatan setiap 10 jawaban benar
      const newSpeedTier = Math.floor(state.correctCount / 10);
      if (newSpeedTier > state.speedTier) {
        state.speedTier = newSpeedTier;
        sfx.playLevelUp();
        window.setTimeout(() => {
          if (state.running) showBanner("KECEPATAN NAIK!", true);
        }, isComboMilestone ? 550 : 0);
      }

      removeWord(target);
      state.activeWordId = null;
      pickLowestWordAsTarget();

      const cfg = LEVEL_CONFIG[config.level];
      if (state.words.length === 0) {
        state.spawnTimer = Math.min(state.spawnTimer, cfg.quickRespawn);
      }

      updateHUD();
    } else {
      // JAWABAN SALAH
      if (btn) {
        btn.classList.add("flash-wrong");
        window.setTimeout(() => btn.classList.remove("flash-wrong"), 220);
      }

      state.wrongCount += 1;
      state.combo = 0;
      state.lives = Math.max(0, state.lives - 1);

      sfx.playWrong();
      triggerShake();
      spawnExplosion(cx, cy, ["#ff3b5c", "#ff9f1c", "#ffccd5"], 20);
      showFloatingText(`SALAH! ${target.en} = ${target.idMeaning}`, cx, cy, "bad");
      recordMistake(target, "Salah");

      removeWord(target);
      state.activeWordId = null;
      pickLowestWordAsTarget();

      const cfg = LEVEL_CONFIG[config.level];
      if (state.words.length === 0) {
        state.spawnTimer = Math.min(state.spawnTimer, cfg.quickRespawn);
      }

      updateHUD();

      if (state.lives <= 0) {
        endGame("lives");
      }
    }
  }

  function handleWordMissed(wordObj) {
    const cx = wordObj.x + wordObj.width / 2;
    const cy = Math.max(40, state.arenaH - 34);

    state.missedCount += 1;
    state.combo = 0;
    state.lives = Math.max(0, state.lives - 1);

    sfx.playMiss();
    triggerShake();
    flashGroundHit();
    spawnExplosion(cx, state.arenaH - 12, ["#ff3b5c", "#ff8c00", "#ffd166"], 22);
    showFloatingText(`TERLEWAT! ${wordObj.en} = ${wordObj.idMeaning}`, cx, cy, "bad");
    recordMistake(wordObj, "Terlewat");

    const wasTarget = wordObj.id === state.activeWordId;
    removeWord(wordObj);

    if (wasTarget) {
      state.activeWordId = null;
      pickLowestWordAsTarget();
    }

    const cfg = LEVEL_CONFIG[config.level];
    if (state.words.length === 0) {
      state.spawnTimer = Math.min(state.spawnTimer, cfg.quickRespawn);
    }

    updateHUD();

    if (state.lives <= 0) {
      endGame("lives");
    }
  }

  /* =========================================================
     8. GAME LOOP UTAMA
     ========================================================= */
  function startGame() {
    sfx.playStart();

    const typedName = els.playerName.value.trim();
    config.playerName = typedName || "Pemain";
    try {
      localStorage.setItem(STORAGE_KEYS.playerName, typedName);
    } catch {
      /* abaikan error storage */
    }

    // Reset state
    stopLoop();
    state.running = true;
    state.score = 0;
    state.lives = MAX_LIVES;
    state.timeLeft = GAME_DURATION;
    state.combo = 0;
    state.bestCombo = 0;
    state.correctCount = 0;
    state.wrongCount = 0;
    state.missedCount = 0;
    state.speedTier = 0;
    state.lastWordEn = "";
    state.words = [];
    state.activeWordId = null;
    state.currentOptions = [];
    state.wrongHistory = [];
    state.particles = [];
    state.rings = [];
    state.spawnTimer = 0.2;

    els.wordsLayer.innerHTML = "";
    els.floatLayer.innerHTML = "";
    els.comboBanner.className = "combo-banner";
    els.hudCategoryLabel.textContent = `Kategori: ${CATEGORY_LABELS[config.category]}`;
    els.hudLevelLabel.textContent = `Level: ${LEVEL_CONFIG[config.level].label}`;

    refillDeck();
    updateHUD();
    showScreen(els.gameScreen);
    resizeCanvas();

    spawnWord();
    const cfg = LEVEL_CONFIG[config.level];
    state.spawnTimer = cfg.spawnInterval;

    state.lastFrame = performance.now();
    state.rafId = requestAnimationFrame(gameLoop);
  }

  function stopLoop() {
    state.running = false;
    if (state.rafId !== null) {
      cancelAnimationFrame(state.rafId);
      state.rafId = null;
    }
  }

  function gameLoop(now) {
    if (!state.running) return;
    const rawDt = (now - state.lastFrame) / 1000;
    const dt = Math.min(0.05, Math.max(0.001, rawDt));
    state.lastFrame = now;

    // Timer
    const prevSec = Math.ceil(state.timeLeft);
    state.timeLeft -= dt;
    const curSec = Math.ceil(Math.max(0, state.timeLeft));
    if (curSec !== prevSec) {
      els.hudTimer.textContent = String(curSec);
      els.timerPill.classList.toggle("urgent", curSec <= 15);
    }

    if (state.timeLeft <= 0) {
      updateAndDrawFX(dt);
      endGame("timeout");
      return;
    }

    // Spawn kata baru
    const cfg = LEVEL_CONFIG[config.level];
    const speedMult = getSpeedMultiplier();
    if (state.words.length < cfg.maxWords) {
      state.spawnTimer -= dt;
      if (state.spawnTimer <= 0) {
        spawnWord();
        const scaledInterval = Math.max(0.95, cfg.spawnInterval / Math.pow(speedMult, 0.55));
        state.spawnTimer = scaledInterval;
      }
    }

    // Gerakkan semua kata yang sedang jatuh
    const fallSpeed = (state.arenaH / cfg.fallSeconds) * speedMult;
    const groundY = state.arenaH - 10;

    for (let i = state.words.length - 1; i >= 0; i--) {
      const w = state.words[i];
      w.y += fallSpeed * dt;
      positionWordElement(w);

      const dangerLine = groundY * 0.72;
      w.el.classList.toggle("is-danger", w.y + w.height >= dangerLine);

      if (w.y + w.height >= groundY) {
        handleWordMissed(w);
        if (!state.running) return;
      }
    }

    updateAndDrawFX(dt);
    state.rafId = requestAnimationFrame(gameLoop);
  }

  function endGame(reason) {
    stopLoop();
    sfx.playGameOver();

    const totalAttempts = state.correctCount + state.wrongCount + state.missedCount;
    const accuracy = totalAttempts > 0
      ? Math.round((state.correctCount / totalAttempts) * 100)
      : 0;

    const entry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name: config.playerName,
      score: state.score,
      correct: state.correctCount,
      accuracy,
      category: config.category,
      level: config.level
    };

    const { isTop5 } = state.score > 0 ? recordScore(entry) : { isTop5: false };

    els.goTitle.textContent = reason === "timeout" ? "WAKTU HABIS!" : "NYAWA HABIS!";
    els.goBadge.classList.toggle("hidden", !isTop5);
    els.goSummaryMeta.textContent =
      `${CATEGORY_LABELS[config.category]} • Level ${LEVEL_CONFIG[config.level].label} • Salah: ${state.wrongCount}, Terlewat: ${state.missedCount}`;

    els.goScore.textContent = String(state.score);
    els.goCorrect.textContent = String(state.correctCount);
    els.goAccuracy.textContent = `${accuracy}%`;
    els.goBestCombo.textContent = String(state.bestCombo);

    els.wrongList.innerHTML = "";
    if (state.wrongHistory.length === 0) {
      const perfect = document.createElement("div");
      perfect.className = "perfect-msg";
      perfect.textContent = "Luar biasa! Tidak ada kata yang salah atau terlewat!";
      els.wrongList.appendChild(perfect);
    } else {
      state.wrongHistory.forEach((item) => {
        const row = document.createElement("div");
        row.className = "wrong-item";

        const pair = document.createElement("div");
        pair.className = "wrong-pair";
        const en = document.createElement("strong");
        en.textContent = item.en;
        const eq = document.createElement("span");
        eq.textContent = ` = ${item.id}`;
        pair.appendChild(en);
        pair.appendChild(eq);

        const badge = document.createElement("span");
        badge.className = `wrong-status ${item.status === "Salah" ? "salah" : "terlewat"}`;
        badge.textContent = item.status;

        row.appendChild(pair);
        row.appendChild(badge);
        els.wrongList.appendChild(row);
      });
    }

    renderLeaderboard();
    showScreen(els.gameOverScreen);
  }

  /* =========================================================
     9. EVENT LISTENERS
     ========================================================= */
  els.categoryBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      sfx.unlock();
      config.category = btn.dataset.category;
      els.categoryBtns.forEach((b) => b.classList.toggle("selected", b === btn));
    });
  });

  els.levelBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      sfx.unlock();
      config.level = btn.dataset.level;
      els.levelBtns.forEach((b) => b.classList.toggle("selected", b === btn));
    });
  });

  els.btnStart.addEventListener("click", startGame);
  els.btnPlayAgain.addEventListener("click", startGame);

  els.btnBackMenu.addEventListener("click", () => {
    renderLeaderboard();
    showScreen(els.startScreen);
  });

  els.btnQuitGame.addEventListener("click", () => {
    stopLoop();
    renderLeaderboard();
    showScreen(els.startScreen);
  });

  function handleMuteToggle() {
    sfx.unlock();
    sfx.toggleMute();
    updateMuteButtons();
  }

  els.btnMuteStart.addEventListener("click", handleMuteToggle);
  els.btnMuteGame.addEventListener("click", handleMuteToggle);

  els.btnResetLb.addEventListener("click", () => {
    if (loadLeaderboard().length === 0) return;
    if (window.confirm("Hapus semua data 5 skor terbaik di perangkat ini?")) {
      saveLeaderboard([]);
      renderLeaderboard();
    }
  });

  els.optionBtns.forEach((btn, idx) => {
    btn.addEventListener("click", () => handleAnswer(idx));
  });

  // Kontrol keyboard 1-2-3-4
  window.addEventListener("keydown", (e) => {
    if (!state.running || e.repeat) return;
    const keyMap = { "1": 0, "2": 1, "3": 2, "4": 3 };
    if (Object.prototype.hasOwnProperty.call(keyMap, e.key)) {
      const idx = keyMap[e.key];
      const btn = els.optionBtns[idx];
      if (btn) {
        btn.classList.add("pressed");
        window.setTimeout(() => btn.classList.remove("pressed"), 110);
      }
      handleAnswer(idx);
    }
  });

  window.addEventListener("resize", () => {
    if (state.running) {
      resizeCanvas();
      state.words.forEach((w) => {
        w.width = w.el.offsetWidth || w.width;
        w.height = w.el.offsetHeight || w.height;
        positionWordElement(w);
      });
    }
  });

  /* =========================================================
     10. INISIALISASI
     ========================================================= */
  try {
    const savedName = localStorage.getItem(STORAGE_KEYS.playerName);
    if (savedName) els.playerName.value = savedName;
  } catch {
    /* abaikan error storage */
  }
  updateMuteButtons();
  renderLeaderboard();
})();