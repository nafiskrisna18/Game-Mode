/* =========================================================
   TETRIS MASTER — Pure HTML5 Canvas + Vanilla JavaScript
   ========================================================= */

(() => {
  'use strict';

  // ---------------- Konstanta Permainan ----------------
  const COLS = 10;
  const ROWS = 20;
  const NEXT_PREVIEW_COUNT = 3;
  const CLEAR_DURATION = 320; // ms animasi baris berkedip
  const LOCK_DELAY = 360;     // ms toleransi sebelum balok terkunci
  const MAX_LOCK_RESETS = 6;
  const DAS_DELAY = 160;      // ms jeda sebelum geser berulang
  const ARR_INTERVAL = 50;    // ms kecepatan geser berulang
  const SOFT_DROP_INTERVAL = 45;

  const STORAGE_KEYS = {
    highScore: 'tetris_master_high_score_v1',
    theme: 'tetris_master_theme_v1',
    sound: 'tetris_master_sound_v1',
  };

  const LINE_SCORES = [0, 100, 300, 500, 800];

  const DIFFICULTIES = {
    santai: { label: 'Santai', startLevel: 1 },
    normal: { label: 'Normal', startLevel: 3 },
    cepat: { label: 'Cepat', startLevel: 6 },
  };

  const PIECE_TYPES = ['I', 'O', 'T', 'S', 'Z', 'J', 'L'];

  const PIECE_COLORS = {
    I: { base: '#06d6f0', light: '#8af4ff', dark: '#02849e', stroke: '#04596b' },
    O: { base: '#facc15', light: '#fef08a', dark: '#b58900', stroke: '#7c5d00' },
    T: { base: '#a855f7', light: '#d8b4fe', dark: '#6b21a8', stroke: '#4c147a' },
    S: { base: '#22c55e', light: '#86efac', dark: '#15803d', stroke: '#0f5629' },
    Z: { base: '#f43f5e', light: '#fda4af', dark: '#be123c', stroke: '#880d2b' },
    J: { base: '#3b82f6', light: '#93c5fd', dark: '#1d4ed8', stroke: '#13379c' },
    L: { base: '#f97316', light: '#fdba74', dark: '#c2410c', stroke: '#872b07' },
  };

  // Matriks rotasi searah jarum jam (SRS)
  const SHAPES = {
    I: [
      [[0, 0, 0, 0], [1, 1, 1, 1], [0, 0, 0, 0], [0, 0, 0, 0]],
      [[0, 0, 1, 0], [0, 0, 1, 0], [0, 0, 1, 0], [0, 0, 1, 0]],
      [[0, 0, 0, 0], [0, 0, 0, 0], [1, 1, 1, 1], [0, 0, 0, 0]],
      [[0, 1, 0, 0], [0, 1, 0, 0], [0, 1, 0, 0], [0, 1, 0, 0]],
    ],
    O: [
      [[1, 1], [1, 1]],
      [[1, 1], [1, 1]],
      [[1, 1], [1, 1]],
      [[1, 1], [1, 1]],
    ],
    T: [
      [[0, 1, 0], [1, 1, 1], [0, 0, 0]],
      [[0, 1, 0], [0, 1, 1], [0, 1, 0]],
      [[0, 0, 0], [1, 1, 1], [0, 1, 0]],
      [[0, 1, 0], [1, 1, 0], [0, 1, 0]],
    ],
    S: [
      [[0, 1, 1], [1, 1, 0], [0, 0, 0]],
      [[0, 1, 0], [0, 1, 1], [0, 0, 1]],
      [[0, 0, 0], [0, 1, 1], [1, 1, 0]],
      [[1, 0, 0], [1, 1, 0], [0, 1, 0]],
    ],
    Z: [
      [[1, 1, 0], [0, 1, 1], [0, 0, 0]],
      [[0, 0, 1], [0, 1, 1], [0, 1, 0]],
      [[0, 0, 0], [1, 1, 0], [0, 1, 1]],
      [[0, 1, 0], [1, 1, 0], [1, 0, 0]],
    ],
    J: [
      [[1, 0, 0], [1, 1, 1], [0, 0, 0]],
      [[0, 1, 1], [0, 1, 0], [0, 1, 0]],
      [[0, 0, 0], [1, 1, 1], [0, 0, 1]],
      [[0, 1, 0], [0, 1, 0], [1, 1, 0]],
    ],
    L: [
      [[0, 0, 1], [1, 1, 1], [0, 0, 0]],
      [[0, 1, 0], [0, 1, 0], [0, 1, 1]],
      [[0, 0, 0], [1, 1, 1], [1, 0, 0]],
      [[1, 1, 0], [0, 1, 0], [0, 1, 0]],
    ],
  };

  // Tabel Wall Kick SRS (koordinat layar: Y positif = ke bawah)
  const KICKS_JLSTZ = {
    0: [[0, 0], [-1, 0], [-1, -1], [0, 2], [-1, 2]],
    1: [[0, 0], [1, 0], [1, 1], [0, -2], [1, -2]],
    2: [[0, 0], [1, 0], [1, -1], [0, 2], [1, 2]],
    3: [[0, 0], [-1, 0], [-1, 1], [0, -2], [-1, -2]],
  };

  const KICKS_I = {
    0: [[0, 0], [-2, 0], [1, 0], [-2, 1], [1, -2]],
    1: [[0, 0], [-1, 0], [2, 0], [-1, -2], [2, 1]],
    2: [[0, 0], [2, 0], [-1, 0], [2, -1], [-1, 2]],
    3: [[0, 0], [1, 0], [-2, 0], [1, 2], [-2, -1]],
  };

  // ---------------- Util Storage ----------------
  function safeGetStorage(key) {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  }

  function safeSetStorage(key, value) {
    try {
      window.localStorage.setItem(key, String(value));
    } catch {
      // Abaikan jika browser membatasi localStorage
    }
  }

  // ---------------- Audio Web Audio API ----------------
  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.enabled = safeGetStorage(STORAGE_KEYS.sound) !== 'off';
    }

    ensureContext() {
      if (!this.enabled) return null;
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    unlock() {
      if (!this.enabled) return;
      this.ensureContext();
    }

    setEnabled(flag) {
      this.enabled = Boolean(flag);
      safeSetStorage(STORAGE_KEYS.sound, this.enabled ? 'on' : 'off');
      if (this.enabled) this.unlock();
    }

    playTone({ freqStart, freqEnd = null, duration = 0.08, type = 'sine', gain = 0.08, delay = 0 }) {
      const ctx = this.ensureContext();
      if (!ctx) return;

      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const amp = ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freqStart, now);
      if (freqEnd !== null) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(30, freqEnd), now + duration);
      }

      amp.gain.setValueAtTime(0.0001, now);
      amp.gain.linearRampToValueAtTime(gain, now + 0.008);
      amp.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(amp);
      amp.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.015);
    }

    move() {
      this.playTone({ freqStart: 250, freqEnd: 210, duration: 0.038, type: 'triangle', gain: 0.045 });
    }

    rotate() {
      this.playTone({ freqStart: 360, freqEnd: 560, duration: 0.055, type: 'triangle', gain: 0.065 });
    }

    hold() {
      this.playTone({ freqStart: 310, freqEnd: 460, duration: 0.06, type: 'sine', gain: 0.06 });
      this.playTone({ freqStart: 460, freqEnd: 520, duration: 0.055, type: 'sine', gain: 0.045, delay: 0.055 });
    }

    land(isHardDrop = false) {
      if (isHardDrop) {
        this.playTone({ freqStart: 190, freqEnd: 58, duration: 0.11, type: 'triangle', gain: 0.13 });
      } else {
        this.playTone({ freqStart: 140, freqEnd: 72, duration: 0.075, type: 'sine', gain: 0.085 });
      }
    }

    lineClear(count) {
      const notes = count >= 3
        ? [523.25, 659.25, 783.99, 1046.5]
        : count === 2
          ? [493.88, 659.25, 880]
          : [440, 587.33];
      notes.forEach((freq, i) => {
        this.playTone({ freqStart: freq, duration: 0.14, type: 'triangle', gain: 0.085, delay: i * 0.055 });
      });
    }

    tetris() {
      const fanfare = [523.25, 659.25, 783.99, 1046.5, 1318.5];
      fanfare.forEach((freq, i) => {
        this.playTone({
          freqStart: freq,
          duration: i === fanfare.length - 1 ? 0.34 : 0.15,
          type: 'square',
          gain: 0.06,
          delay: i * 0.06,
        });
        this.playTone({
          freqStart: freq * 0.5,
          duration: 0.18,
          type: 'triangle',
          gain: 0.055,
          delay: i * 0.06,
        });
      });
    }

    levelUp() {
      const notes = [587.33, 739.99, 880, 1174.66];
      notes.forEach((freq, i) => {
        this.playTone({ freqStart: freq, duration: 0.16, type: 'sine', gain: 0.085, delay: i * 0.065 });
      });
    }

    gameOver() {
      const notes = [392, 349.23, 311.13, 261.63];
      notes.forEach((freq, i) => {
        this.playTone({
          freqStart: freq,
          freqEnd: freq * 0.9,
          duration: i === notes.length - 1 ? 0.42 : 0.18,
          type: 'sawtooth',
          gain: 0.055,
          delay: i * 0.14,
        });
      });
    }
  }

  // ---------------- Elemen DOM ----------------
  const els = {
    root: document.documentElement,
    body: document.body,
    themeToggleBtn: document.getElementById('themeToggleBtn'),
    themeIconSun: document.getElementById('themeIconSun'),
    themeIconMoon: document.getElementById('themeIconMoon'),
    soundToggleBtn: document.getElementById('soundToggleBtn'),
    soundIconOn: document.getElementById('soundIconOn'),
    soundIconOff: document.getElementById('soundIconOff'),
    restartBtn: document.getElementById('restartBtn'),
    pauseBtn: document.getElementById('pauseBtn'),
    pauseIconPause: document.getElementById('pauseIconPause'),
    pauseIconPlay: document.getElementById('pauseIconPlay'),

    holdCard: document.getElementById('holdCard'),
    boardStage: document.getElementById('boardStage'),
    boardWrapper: document.getElementById('boardWrapper'),
    gameCanvas: document.getElementById('gameCanvas'),
    holdCanvas: document.getElementById('holdCanvas'),
    nextCanvas: document.getElementById('nextCanvas'),

    scoreValue: document.getElementById('scoreValue'),
    highScoreValue: document.getElementById('highScoreValue'),
    levelValue: document.getElementById('levelValue'),
    linesValue: document.getElementById('linesValue'),

    pauseOverlay: document.getElementById('pauseOverlay'),
    resumeBtn: document.getElementById('resumeBtn'),
    pauseRestartBtn: document.getElementById('pauseRestartBtn'),
    pauseMenuBtn: document.getElementById('pauseMenuBtn'),

    startModal: document.getElementById('startModal'),
    menuHighScore: document.getElementById('menuHighScore'),
    difficultyGroup: document.getElementById('difficultyGroup'),
    startBtn: document.getElementById('startBtn'),
    howToBtn: document.getElementById('howToBtn'),

    howToModal: document.getElementById('howToModal'),
    closeHowToBtn: document.getElementById('closeHowToBtn'),

    gameOverModal: document.getElementById('gameOverModal'),
    newHighScoreBadge: document.getElementById('newHighScoreBadge'),
    finalScoreValue: document.getElementById('finalScoreValue'),
    finalHighScoreValue: document.getElementById('finalHighScoreValue'),
    finalLevelValue: document.getElementById('finalLevelValue'),
    finalLinesValue: document.getElementById('finalLinesValue'),
    playAgainBtn: document.getElementById('playAgainBtn'),
    backToMenuBtn: document.getElementById('backToMenuBtn'),

    btnHold: document.getElementById('btnHold'),
    btnRotate: document.getElementById('btnRotate'),
    btnHardDrop: document.getElementById('btnHardDrop'),
    btnLeft: document.getElementById('btnLeft'),
    btnDown: document.getElementById('btnDown'),
    btnRight: document.getElementById('btnRight'),
  };

  const gameCtx = els.gameCanvas.getContext('2d');
  const holdCtx = els.holdCanvas.getContext('2d');
  const nextCtx = els.nextCanvas.getContext('2d');
  const audio = new SoundEngine();

  // ---------------- State Permainan ----------------
  let state = 'menu'; // 'menu' | 'playing' | 'clearing' | 'paused' | 'gameover'
  let previousState = 'playing';

  let selectedDifficulty = 'normal';
  let startLevel = DIFFICULTIES[selectedDifficulty].startLevel;

  let board = createEmptyBoard();
  let bag = [];
  let nextQueue = [];
  let currentPiece = null;
  let holdType = null;
  let canHold = true;

  let score = 0;
  let highScore = loadHighScore();
  let level = startLevel;
  let lines = 0;
  let isNewHighScore = false;

  let cellSize = 24;
  let boardW = COLS * cellSize;
  let boardH = ROWS * cellSize;
  let isDesktopLayout = window.innerWidth >= 780;

  // Timing & Efek
  let lastFrameTime = 0;
  let dropAccumulator = 0;
  let lockTimer = 0;
  let lockResets = 0;
  let clearingRows = [];
  let clearTimer = 0;
  let floatingTexts = [];
  let dropTrails = [];
  let shakeTimer = 0;
  let shakeMagnitude = 0;
  let levelUpTimeoutId = null;

  // Input Repeat (DAS / ARR)
  const holdInput = {
    left: false,
    right: false,
    down: false,
    dir: 0, // -1 atau 1
    dasTimer: 0,
    arrTimer: 0,
    softDropTimer: 0,
  };

  // ---------------- Fungsi Bantu ----------------
  function createEmptyBoard() {
    return Array.from({ length: ROWS }, () => Array(COLS).fill(null));
  }

  function loadHighScore() {
    const val = parseInt(safeGetStorage(STORAGE_KEYS.highScore), 10);
    return Number.isFinite(val) && val > 0 ? val : 0;
  }

  function saveHighScore() {
    safeSetStorage(STORAGE_KEYS.highScore, highScore);
  }

  function getDropInterval(lvl) {
    // Kecepatan jatuh makin cepat setiap level (dalam ms)
    const table = [
      950, 830, 700, 590, 490, 400, 330, 270, 220, 180,
      150, 128, 110, 96, 85,
    ];
    if (lvl <= 1) return table[0];
    if (lvl <= table.length) return table[lvl - 1];
    return Math.max(70, 85 - (lvl - table.length) * 3);
  }

  function shuffleBag(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  function drawFromBag() {
    if (bag.length === 0) {
      bag = shuffleBag([...PIECE_TYPES]);
    }
    return bag.pop();
  }

  function ensureNextQueue() {
    while (nextQueue.length < NEXT_PREVIEW_COUNT) {
      nextQueue.push(drawFromBag());
    }
  }

  function createPiece(type) {
    const x = type === 'O' ? 4 : 3;
    const y = type === 'I' ? -1 : 0;
    return { type, rotation: 0, x, y };
  }

  function collides(piece, dx = 0, dy = 0, shapeOverride = null) {
    const shape = shapeOverride || SHAPES[piece.type][piece.rotation];
    for (let r = 0; r < shape.length; r++) {
      for (let c = 0; c < shape[r].length; c++) {
        if (!shape[r][c]) continue;
        const nx = piece.x + c + dx;
        const ny = piece.y + r + dy;
        if (nx < 0 || nx >= COLS || ny >= ROWS) return true;
        if (ny >= 0 && board[ny][nx] !== null) return true;
      }
    }
    return false;
  }

  function getGhostY() {
    if (!currentPiece) return 0;
    let y = currentPiece.y;
    while (!collides(currentPiece, 0, y - currentPiece.y + 1)) {
      y++;
    }
    return y;
  }

  function updateHighScore() {
    if (score > highScore) {
      highScore = score;
      isNewHighScore = true;
      saveHighScore();
    }
  }

  function updateHUD() {
    els.scoreValue.textContent = score.toLocaleString('id-ID');
    els.highScoreValue.textContent = highScore.toLocaleString('id-ID');
    els.menuHighScore.textContent = highScore.toLocaleString('id-ID');
    els.levelValue.textContent = String(level);
    els.linesValue.textContent = String(lines);
    els.holdCard.classList.toggle('used', !canHold && state === 'playing');
  }

  function updateTopButtons() {
    const inRun = state === 'playing' || state === 'clearing' || state === 'paused';
    els.pauseBtn.disabled = !inRun;
    els.restartBtn.disabled = state === 'menu';

    const isPaused = state === 'paused';
    els.pauseIconPause.classList.toggle('hidden', isPaused);
    els.pauseIconPlay.classList.toggle('hidden', !isPaused);
    els.pauseBtn.setAttribute('aria-label', isPaused ? 'Lanjutkan' : 'Pause');
    els.pauseBtn.setAttribute('title', isPaused ? 'Lanjutkan (P)' : 'Pause (P)');

    els.body.classList.toggle('playing-lock', state === 'playing' || state === 'clearing');
  }

  function clearInputHolds() {
    holdInput.left = false;
    holdInput.right = false;
    holdInput.down = false;
    holdInput.dir = 0;
    holdInput.dasTimer = 0;
    holdInput.arrTimer = 0;
    holdInput.softDropTimer = 0;
    [els.btnLeft, els.btnRight, els.btnDown].forEach((b) => b.classList.remove('is-pressed'));
  }

  // ---------------- Tema & Suara ----------------
  function applyTheme(theme) {
    const normalized = theme === 'light' ? 'light' : 'dark';
    els.root.setAttribute('data-theme', normalized);
    safeSetStorage(STORAGE_KEYS.theme, normalized);

    const isLight = normalized === 'light';
    els.themeIconSun.classList.toggle('hidden', isLight);
    els.themeIconMoon.classList.toggle('hidden', !isLight);

    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', isLight ? '#e9eff8' : '#0b1020');
    }

    renderAll();
  }

  function updateSoundUI() {
    els.soundIconOn.classList.toggle('hidden', !audio.enabled);
    els.soundIconOff.classList.toggle('hidden', audio.enabled);
    els.soundToggleBtn.setAttribute('aria-pressed', String(audio.enabled));
  }

  // ---------------- Responsif & Ukuran Canvas ----------------
  function setHiDPICanvas(canvas, ctx, cssW, cssH) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.style.width = `${cssW}px`;
    canvas.style.height = `${cssH}px`;
    canvas.width = Math.round(cssW * dpr);
    canvas.height = Math.round(cssH * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function resizeCanvases() {
    isDesktopLayout = window.innerWidth >= 780;

    // Hitung ukuran sel arena berdasarkan ruang tersedia
    const stageRect = els.boardStage.getBoundingClientRect();
    const availW = Math.max(140, stageRect.width - 8);
    const availH = Math.max(280, stageRect.height - 8);
    cellSize = Math.floor(Math.min(availW / COLS, availH / ROWS));
    cellSize = Math.max(14, Math.min(34, cellSize));

    boardW = cellSize * COLS;
    boardH = cellSize * ROWS;
    setHiDPICanvas(els.gameCanvas, gameCtx, boardW, boardH);

    // Ukuran kanvas Hold & Next menyesuaikan HP vs Laptop
    if (isDesktopLayout) {
      setHiDPICanvas(els.holdCanvas, holdCtx, 128, 76);
      setHiDPICanvas(els.nextCanvas, nextCtx, 144, 246);
    } else if (window.innerWidth >= 420) {
      setHiDPICanvas(els.holdCanvas, holdCtx, 50, 38);
      setHiDPICanvas(els.nextCanvas, nextCtx, 120, 38);
    } else {
      setHiDPICanvas(els.holdCanvas, holdCtx, 40, 34);
      setHiDPICanvas(els.nextCanvas, nextCtx, 102, 34);
    }

    renderAll();
  }

  // ---------------- Logika Aksi Pemain ----------------
  function spawnSpecificPiece(type) {
    currentPiece = createPiece(type);
    dropAccumulator = 0;
    lockTimer = 0;
    lockResets = 0;

    if (collides(currentPiece, 0, 0)) {
      triggerGameOver();
    }
  }

  function spawnNextPiece() {
    ensureNextQueue();
    const nextType = nextQueue.shift();
    ensureNextQueue();
    spawnSpecificPiece(nextType);
    drawNextPreview();
  }

  function moveHorizontal(dir) {
    if (state !== 'playing' || !currentPiece) return false;
    if (!collides(currentPiece, dir, 0)) {
      currentPiece.x += dir;
      if (collides(currentPiece, 0, 1) && lockResets < MAX_LOCK_RESETS) {
        lockTimer = 0;
        lockResets++;
      }
      audio.move();
      return true;
    }
    return false;
  }

  function moveDown(isSoftDrop = false) {
    if (state !== 'playing' || !currentPiece) return false;
    if (!collides(currentPiece, 0, 1)) {
      currentPiece.y += 1;
      dropAccumulator = 0;
      lockTimer = 0;
      if (isSoftDrop) {
        score += 1;
        updateHighScore();
        updateHUD();
      }
      return true;
    }
    return false;
  }

  function rotatePiece() {
    if (state !== 'playing' || !currentPiece) return false;
    if (currentPiece.type === 'O') return false;

    const fromRot = currentPiece.rotation;
    const toRot = (fromRot + 1) % 4;
    const nextShape = SHAPES[currentPiece.type][toRot];
    const kicks = currentPiece.type === 'I' ? KICKS_I[fromRot] : KICKS_JLSTZ[fromRot];

    for (const [kx, ky] of kicks) {
      if (!collides(currentPiece, kx, ky, nextShape)) {
        currentPiece.x += kx;
        currentPiece.y += ky;
        currentPiece.rotation = toRot;
        if (collides(currentPiece, 0, 1) && lockResets < MAX_LOCK_RESETS) {
          lockTimer = 0;
          lockResets++;
        }
        audio.rotate();
        return true;
      }
    }
    return false;
  }

  function holdPiece() {
    if (state !== 'playing' || !currentPiece || !canHold) return;
    audio.hold();
    canHold = false;

    if (holdType === null) {
      holdType = currentPiece.type;
      spawnNextPiece();
    } else {
      const previousHold = holdType;
      holdType = currentPiece.type;
      spawnSpecificPiece(previousHold);
    }

    drawHoldPreview();
    updateHUD();
  }

  function hardDrop() {
    if (state !== 'playing' || !currentPiece) return;
    const startY = currentPiece.y;
    const targetY = getGhostY();
    const distance = targetY - startY;

    if (distance > 0) {
      const shape = SHAPES[currentPiece.type][currentPiece.rotation];
      const color = PIECE_COLORS[currentPiece.type].base;
      for (let r = 0; r < shape.length; r++) {
        for (let c = 0; c < shape[r].length; c++) {
          if (!shape[r][c]) continue;
          dropTrails.push({
            col: currentPiece.x + c,
            yStart: startY + r,
            yEnd: targetY + r,
            color,
            age: 0,
            maxAge: 170,
          });
        }
      }

      currentPiece.y = targetY;
      score += distance * 2;
      updateHighScore();
      updateHUD();
    }

    shakeTimer = 95;
    shakeMagnitude = distance >= 4 ? 3 : 1.5;
    lockPiece(true);
  }

  function lockPiece(isHardDrop = false) {
    if (!currentPiece) return;

    const shape = SHAPES[currentPiece.type][currentPiece.rotation];
    let toppedOut = false;

    for (let r = 0; r < shape.length; r++) {
      for (let c = 0; c < shape[r].length; c++) {
        if (!shape[r][c]) continue;
        const bx = currentPiece.x + c;
        const by = currentPiece.y + r;
        if (by < 0) {
          toppedOut = true;
        } else if (by < ROWS && bx >= 0 && bx < COLS) {
          board[by][bx] = currentPiece.type;
        }
      }
    }

    if (toppedOut) {
      currentPiece = null;
      triggerGameOver();
      return;
    }

    // Cek baris penuh
    const fullRows = [];
    for (let r = 0; r < ROWS; r++) {
      if (board[r].every((cell) => cell !== null)) {
        fullRows.push(r);
      }
    }

    if (fullRows.length > 0) {
      clearingRows = fullRows;
      clearTimer = 0;
      state = 'clearing';
      currentPiece = null;

      if (fullRows.length === 4) {
        audio.tetris();
        shakeTimer = 220;
        shakeMagnitude = 5;
      } else {
        audio.lineClear(fullRows.length);
      }
    } else {
      audio.land(isHardDrop);
      canHold = true;
      spawnNextPiece();
      updateHUD();
    }
  }

  function finishLineClear() {
    const count = clearingRows.length;
    const avgRow = clearingRows.reduce((acc, r) => acc + r, 0) / count;
    const rowSet = new Set(clearingRows);

    const remaining = board.filter((_, r) => !rowSet.has(r));
    while (remaining.length < ROWS) {
      remaining.unshift(Array(COLS).fill(null));
    }
    board = remaining;

    const points = (LINE_SCORES[count] || 0) * level;
    score += points;
    lines += count;

    const newLevel = startLevel + Math.floor(lines / 10);
    const leveledUp = newLevel > level;
    level = newLevel;
    updateHighScore();

    // Teks melayang
    const textY = Math.max(cellSize * 2.4, Math.min(boardH - cellSize * 1.4, (avgRow + 0.5) * cellSize));
    if (count === 4) {
      addFloatingText(`TETRIS! +${points}`, boardW / 2, textY, 'tetris');
    } else if (count === 3) {
      addFloatingText(`TRIPLE! +${points}`, boardW / 2, textY, 'triple');
    } else if (count === 2) {
      addFloatingText(`DOUBLE! +${points}`, boardW / 2, textY, 'double');
    } else {
      addFloatingText(`+${points}`, boardW / 2, textY, 'single');
    }

    if (leveledUp) {
      addFloatingText(`LEVEL ${level}!`, boardW / 2, Math.max(cellSize * 1.8, textY - cellSize * 1.5), 'level');
      if (levelUpTimeoutId) clearTimeout(levelUpTimeoutId);
      levelUpTimeoutId = setTimeout(() => {
        if (state === 'playing' || state === 'clearing') {
          audio.levelUp();
        }
      }, 210);
    }

    clearingRows = [];
    clearTimer = 0;
    canHold = true;
    state = 'playing';

    spawnNextPiece();
    updateHUD();
  }

  function addFloatingText(text, x, y, kind) {
    floatingTexts.push({
      text,
      x,
      y,
      kind,
      age: 0,
      maxAge: kind === 'tetris' ? 1350 : kind === 'level' ? 1150 : 880,
    });
  }

  // ---------------- Siklus Hidup Game ----------------
  function startNewGame() {
    audio.unlock();
    if (levelUpTimeoutId) {
      clearTimeout(levelUpTimeoutId);
      levelUpTimeoutId = null;
    }

    startLevel = DIFFICULTIES[selectedDifficulty].startLevel;
    board = createEmptyBoard();
    bag = [];
    nextQueue = [];
    currentPiece = null;
    holdType = null;
    canHold = true;

    score = 0;
    lines = 0;
    level = startLevel;
    isNewHighScore = false;

    dropAccumulator = 0;
    lockTimer = 0;
    lockResets = 0;
    clearingRows = [];
    clearTimer = 0;
    floatingTexts = [];
    dropTrails = [];
    shakeTimer = 0;
    clearInputHolds();

    els.startModal.classList.add('hidden');
    els.howToModal.classList.add('hidden');
    els.gameOverModal.classList.add('hidden');
    els.pauseOverlay.classList.add('hidden');

    state = 'playing';
    ensureNextQueue();
    spawnNextPiece();
    drawHoldPreview();
    updateHUD();
    updateTopButtons();
    lastFrameTime = performance.now();
  }

  function togglePause() {
    if (state === 'playing' || state === 'clearing') {
      previousState = state;
      state = 'paused';
      clearInputHolds();
      els.pauseOverlay.classList.remove('hidden');
      updateTopButtons();
    } else if (state === 'paused') {
      state = previousState;
      els.pauseOverlay.classList.add('hidden');
      lastFrameTime = performance.now();
      updateTopButtons();
    }
  }

  function returnToMenu() {
    if (levelUpTimeoutId) {
      clearTimeout(levelUpTimeoutId);
      levelUpTimeoutId = null;
    }
    clearInputHolds();
    state = 'menu';
    board = createEmptyBoard();
    currentPiece = null;
    holdType = null;
    nextQueue = [];
    clearingRows = [];
    floatingTexts = [];
    dropTrails = [];

    els.pauseOverlay.classList.add('hidden');
    els.gameOverModal.classList.add('hidden');
    els.howToModal.classList.add('hidden');
    els.startModal.classList.remove('hidden');

    updateHUD();
    updateTopButtons();
    renderAll();
  }

  function triggerGameOver() {
    clearInputHolds();
    state = 'gameover';
    updateHighScore();
    audio.gameOver();

    els.finalScoreValue.textContent = score.toLocaleString('id-ID');
    els.finalHighScoreValue.textContent = highScore.toLocaleString('id-ID');
    els.finalLevelValue.textContent = String(level);
    els.finalLinesValue.textContent = String(lines);
    els.newHighScoreBadge.classList.toggle('hidden', !isNewHighScore);

    els.pauseOverlay.classList.add('hidden');
    els.gameOverModal.classList.remove('hidden');
    updateHUD();
    updateTopButtons();
  }

  // ---------------- Rendering Canvas (3D Sederhana) ----------------
  function isLightTheme() {
    return els.root.getAttribute('data-theme') === 'light';
  }

  function drawBevelBlock(ctx, x, y, size, type, alpha = 1) {
    const col = PIECE_COLORS[type];
    const bevel = Math.max(2, Math.round(size * 0.17));

    ctx.save();
    ctx.globalAlpha = alpha;

    // Warna dasar
    ctx.fillStyle = col.base;
    ctx.fillRect(x, y, size, size);

    // Sisi atas terang
    ctx.fillStyle = col.light;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + size, y);
    ctx.lineTo(x + size - bevel, y + bevel);
    ctx.lineTo(x + bevel, y + bevel);
    ctx.closePath();
    ctx.fill();

    // Sisi kiri agak terang
    ctx.fillStyle = 'rgba(255, 255, 255, 0.24)';
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + bevel, y + bevel);
    ctx.lineTo(x + bevel, y + size - bevel);
    ctx.lineTo(x, y + size);
    ctx.closePath();
    ctx.fill();

    // Sisi bawah gelap
    ctx.fillStyle = col.dark;
    ctx.beginPath();
    ctx.moveTo(x, y + size);
    ctx.lineTo(x + bevel, y + size - bevel);
    ctx.lineTo(x + size - bevel, y + size - bevel);
    ctx.lineTo(x + size, y + size);
    ctx.closePath();
    ctx.fill();

    // Sisi kanan agak gelap
    ctx.fillStyle = 'rgba(0, 0, 0, 0.24)';
    ctx.beginPath();
    ctx.moveTo(x + size, y);
    ctx.lineTo(x + size, y + size);
    ctx.lineTo(x + size - bevel, y + size - bevel);
    ctx.lineTo(x + size - bevel, y + bevel);
    ctx.closePath();
    ctx.fill();

    // Bidang tengah mengilap halus
    ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.fillRect(x + bevel, y + bevel, size - bevel * 2, Math.max(1, (size - bevel * 2) * 0.45));

    // Garis tepi tegas
    ctx.strokeStyle = isLightTheme() ? col.stroke : 'rgba(0, 0, 0, 0.38)';
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 0.5, y + 0.5, size - 1, size - 1);

    ctx.restore();
  }

  function drawGhostBlock(ctx, x, y, size, type) {
    const col = PIECE_COLORS[type];
    const lightMode = isLightTheme();

    ctx.save();
    ctx.fillStyle = col.base;
    ctx.globalAlpha = lightMode ? 0.2 : 0.16;
    ctx.fillRect(x + 1, y + 1, size - 2, size - 2);

    ctx.globalAlpha = lightMode ? 0.72 : 0.58;
    ctx.strokeStyle = col.base;
    ctx.lineWidth = Math.max(1.2, size * 0.07);
    ctx.setLineDash([Math.max(2, size * 0.16), Math.max(2, size * 0.12)]);
    ctx.strokeRect(x + 2, y + 2, size - 4, size - 4);
    ctx.restore();
  }

  function drawBoard() {
    const ctx = gameCtx;
    const lightMode = isLightTheme();

    // Reset background
    ctx.save();
    ctx.fillStyle = lightMode ? '#f4f7fc' : '#0c1224';
    ctx.fillRect(0, 0, boardW, boardH);

    // Getaran ringan saat Hard Drop / Tetris
    if (shakeTimer > 0) {
      const ratio = shakeTimer / 220;
      const ox = (Math.random() - 0.5) * shakeMagnitude * 2 * ratio;
      const oy = (Math.random() - 0.5) * shakeMagnitude * 2 * ratio;
      ctx.translate(ox, oy);
    }

    // Garis grid halus
    ctx.strokeStyle = lightMode ? 'rgba(15, 23, 42, 0.085)' : 'rgba(255, 255, 255, 0.06)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let c = 1; c < COLS; c++) {
      const x = c * cellSize + 0.5;
      ctx.moveTo(x, 0);
      ctx.lineTo(x, boardH);
    }
    for (let r = 1; r < ROWS; r++) {
      const y = r * cellSize + 0.5;
      ctx.moveTo(0, y);
      ctx.lineTo(boardW, y);
    }
    ctx.stroke();

    // Jejak Hard Drop halus
    for (const trail of dropTrails) {
      const progress = trail.age / trail.maxAge;
      const alpha = (1 - progress) * (lightMode ? 0.22 : 0.18);
      ctx.save();
      const grad = ctx.createLinearGradient(0, trail.yStart * cellSize, 0, (trail.yEnd + 1) * cellSize);
      grad.addColorStop(0, 'rgba(255,255,255,0)');
      grad.addColorStop(1, trail.color);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = grad;
      ctx.fillRect(
        trail.col * cellSize + 2,
        Math.max(0, trail.yStart * cellSize),
        cellSize - 4,
        (trail.yEnd - trail.yStart + 1) * cellSize
      );
      ctx.restore();
    }

    // Balok terkunci di arena
    const clearSet = new Set(clearingRows);
    for (let r = 0; r < ROWS; r++) {
      if (state === 'clearing' && clearSet.has(r)) continue;
      for (let c = 0; c < COLS; c++) {
        const cell = board[r][c];
        if (cell) {
          drawBevelBlock(ctx, c * cellSize, r * cellSize, cellSize, cell);
        }
      }
    }

    // Animasi berkedip baris penuh
    if (clearingRows.length > 0) {
      const flashPhase = Math.floor(clearTimer / 55) % 2 === 0;
      const fade = Math.max(0, 1 - clearTimer / CLEAR_DURATION);
      const isTetris = clearingRows.length === 4;

      for (const r of clearingRows) {
        const ry = r * cellSize;
        for (let c = 0; c < COLS; c++) {
          const cell = board[r][c];
          if (cell && !flashPhase) {
            drawBevelBlock(ctx, c * cellSize, ry, cellSize, cell, fade * 0.85);
          }
        }
        ctx.save();
        ctx.globalAlpha = flashPhase ? 0.92 * fade + 0.15 : 0.25 * fade;
        ctx.fillStyle = isTetris ? '#fef08a' : '#ffffff';
        ctx.fillRect(0, ry, boardW, cellSize);
        ctx.restore();
      }
    }

    // Ghost Piece + Balok Aktif
    if (currentPiece && (state === 'playing' || state === 'paused')) {
      const shape = SHAPES[currentPiece.type][currentPiece.rotation];
      const ghostY = getGhostY();

      if (ghostY !== currentPiece.y) {
        for (let r = 0; r < shape.length; r++) {
          for (let c = 0; c < shape[r].length; c++) {
            if (!shape[r][c]) continue;
            const py = (ghostY + r) * cellSize;
            if (ghostY + r >= 0) {
              drawGhostBlock(ctx, (currentPiece.x + c) * cellSize, py, cellSize, currentPiece.type);
            }
          }
        }
      }

      for (let r = 0; r < shape.length; r++) {
        for (let c = 0; c < shape[r].length; c++) {
          if (!shape[r][c]) continue;
          const by = currentPiece.y + r;
          if (by >= 0) {
            drawBevelBlock(
              ctx,
              (currentPiece.x + c) * cellSize,
              by * cellSize,
              cellSize,
              currentPiece.type
            );
          }
        }
      }
    }

    // Teks melayang (TETRIS! +800, DOUBLE, TRIPLE, LEVEL UP)
    for (const ft of floatingTexts) {
      const t = ft.age / ft.maxAge;
      const easeOut = 1 - Math.pow(1 - t, 3);
      const y = ft.y - easeOut * (ft.kind === 'tetris' ? 54 : 38);
      const alpha = t < 0.65 ? 1 : Math.max(0, 1 - (t - 0.65) / 0.35);
      const pop = t < 0.14 ? 0.65 + (t / 0.14) * 0.45 : t < 0.25 ? 1.1 - ((t - 0.14) / 0.11) * 0.1 : 1;

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(ft.x, y);
      ctx.scale(pop, pop);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      let fontSize;
      let fill;
      let stroke;
      if (ft.kind === 'tetris') {
        fontSize = Math.max(17, Math.round(cellSize * 0.92));
        fill = '#facc15';
        stroke = '#0f172a';
      } else if (ft.kind === 'level') {
        fontSize = Math.max(14, Math.round(cellSize * 0.72));
        fill = '#38bdf8';
        stroke = '#0f172a';
      } else if (ft.kind === 'triple') {
        fontSize = Math.max(15, Math.round(cellSize * 0.76));
        fill = '#c084fc';
        stroke = '#0f172a';
      } else if (ft.kind === 'double') {
        fontSize = Math.max(14, Math.round(cellSize * 0.7));
        fill = '#4ade80';
        stroke = '#0f172a';
      } else {
        fontSize = Math.max(13, Math.round(cellSize * 0.62));
        fill = lightMode ? '#0f172a' : '#f8fafc';
        stroke = lightMode ? '#ffffff' : '#0f172a';
      }

      ctx.font = `800 ${fontSize}px Poppins, sans-serif`;
      ctx.lineWidth = Math.max(3, fontSize * 0.22);
      ctx.lineJoin = 'round';
      ctx.strokeStyle = stroke;
      ctx.strokeText(ft.text, 0, 0);
      ctx.fillStyle = fill;
      ctx.fillText(ft.text, 0, 0);
      ctx.restore();
    }

    ctx.restore();
  }

  function drawCenteredShape(ctx, type, slotX, slotY, slotW, slotH, blockSize, alpha = 1) {
    const shape = SHAPES[type][0];
    let minR = 4;
    let maxR = -1;
    let minC = 4;
    let maxC = -1;

    for (let r = 0; r < shape.length; r++) {
      for (let c = 0; c < shape[r].length; c++) {
        if (shape[r][c]) {
          if (r < minR) minR = r;
          if (r > maxR) maxR = r;
          if (c < minC) minC = c;
          if (c > maxC) maxC = c;
        }
      }
    }

    const shapeW = (maxC - minC + 1) * blockSize;
    const shapeH = (maxR - minR + 1) * blockSize;
    const ox = Math.round(slotX + (slotW - shapeW) / 2);
    const oy = Math.round(slotY + (slotH - shapeH) / 2);

    for (let r = minR; r <= maxR; r++) {
      for (let c = minC; c <= maxC; c++) {
        if (!shape[r][c]) continue;
        drawBevelBlock(ctx, ox + (c - minC) * blockSize, oy + (r - minR) * blockSize, blockSize, type, alpha);
      }
    }
  }

  function drawHoldPreview() {
    const w = parseFloat(els.holdCanvas.style.width) || 40;
    const h = parseFloat(els.holdCanvas.style.height) || 34;
    holdCtx.clearRect(0, 0, w, h);

    if (!holdType) return;
    const blockSize = isDesktopLayout ? 22 : w >= 48 ? 10 : 8;
    const alpha = canHold || state !== 'playing' ? 1 : 0.42;
    drawCenteredShape(holdCtx, holdType, 0, 0, w, h, blockSize, alpha);
  }

  function drawNextPreview() {
    const w = parseFloat(els.nextCanvas.style.width) || 102;
    const h = parseFloat(els.nextCanvas.style.height) || 34;
    nextCtx.clearRect(0, 0, w, h);

    if (nextQueue.length === 0) return;

    if (isDesktopLayout) {
      const slotH = h / NEXT_PREVIEW_COUNT;
      const blockSize = 20;
      for (let i = 0; i < NEXT_PREVIEW_COUNT; i++) {
        const type = nextQueue[i];
        if (!type) continue;
        drawCenteredShape(nextCtx, type, 0, i * slotH, w, slotH, blockSize, 1);
      }
    } else {
      const slotW = w / NEXT_PREVIEW_COUNT;
      const blockSize = w >= 115 ? 8 : 7;
      for (let i = 0; i < NEXT_PREVIEW_COUNT; i++) {
        const type = nextQueue[i];
        if (!type) continue;
        drawCenteredShape(nextCtx, type, i * slotW, 0, slotW, h, blockSize, 1);
      }
    }
  }

  function renderAll() {
    drawBoard();
    drawHoldPreview();
    drawNextPreview();
  }

  // ---------------- Loop Utama (requestAnimationFrame) ----------------
  function updateEffects(dt) {
    if (shakeTimer > 0) {
      shakeTimer = Math.max(0, shakeTimer - dt);
    }

    for (let i = floatingTexts.length - 1; i >= 0; i--) {
      floatingTexts[i].age += dt;
      if (floatingTexts[i].age >= floatingTexts[i].maxAge) {
        floatingTexts.splice(i, 1);
      }
    }

    for (let i = dropTrails.length - 1; i >= 0; i--) {
      dropTrails[i].age += dt;
      if (dropTrails[i].age >= dropTrails[i].maxAge) {
        dropTrails.splice(i, 1);
      }
    }
  }

  function updateInputRepeat(dt) {
    if (holdInput.dir !== 0) {
      holdInput.dasTimer += dt;
      if (holdInput.dasTimer >= DAS_DELAY) {
        holdInput.arrTimer += dt;
        while (holdInput.arrTimer >= ARR_INTERVAL) {
          holdInput.arrTimer -= ARR_INTERVAL;
          moveHorizontal(holdInput.dir);
        }
      }
    }

    if (holdInput.down) {
      holdInput.softDropTimer += dt;
      const interval = Math.min(SOFT_DROP_INTERVAL, getDropInterval(level) / 3);
      while (holdInput.softDropTimer >= interval) {
        holdInput.softDropTimer -= interval;
        moveDown(true);
      }
    }
  }

  function gameLoop(timestamp) {
    const dt = lastFrameTime ? Math.min(timestamp - lastFrameTime, 100) : 16;
    lastFrameTime = timestamp;

    if (state === 'playing') {
      updateInputRepeat(dt);
      updateEffects(dt);

      const dropInterval = getDropInterval(level);
      if (currentPiece) {
        const grounded = collides(currentPiece, 0, 1);
        if (grounded) {
          lockTimer += dt;
          if (lockTimer >= LOCK_DELAY) {
            lockPiece(false);
          }
        } else {
          lockTimer = 0;
          dropAccumulator += dt;
          if (dropAccumulator >= dropInterval) {
            dropAccumulator -= dropInterval;
            moveDown(false);
          }
        }
      }
    } else if (state === 'clearing') {
      updateEffects(dt);
      clearTimer += dt;
      if (clearTimer >= CLEAR_DURATION) {
        finishLineClear();
      }
    } else if (state === 'gameover') {
      updateEffects(dt);
    }

    drawBoard();
    requestAnimationFrame(gameLoop);
  }

  // ---------------- Event Keyboard ----------------
  function setHorizontalHold(dir, active) {
    if (dir === -1) holdInput.left = active;
    if (dir === 1) holdInput.right = active;

    let newDir = 0;
    if (active) {
      newDir = dir;
    } else if (holdInput.left) {
      newDir = -1;
    } else if (holdInput.right) {
      newDir = 1;
    }

    if (newDir !== holdInput.dir) {
      holdInput.dir = newDir;
      holdInput.dasTimer = 0;
      holdInput.arrTimer = 0;
    }
  }

  window.addEventListener('keydown', (e) => {
    const gameKeys = ['ArrowLeft', 'ArrowRight', 'ArrowDown', 'ArrowUp', 'Space'];
    if (gameKeys.includes(e.code) && state !== 'menu' && state !== 'gameover') {
      e.preventDefault();
    }

    if (e.code === 'KeyP' && !e.repeat) {
      if (state === 'playing' || state === 'clearing' || state === 'paused') {
        togglePause();
      }
      return;
    }

    if (state !== 'playing') return;

    switch (e.code) {
      case 'ArrowLeft':
        if (!e.repeat) {
          audio.unlock();
          moveHorizontal(-1);
          setHorizontalHold(-1, true);
        }
        break;
      case 'ArrowRight':
        if (!e.repeat) {
          audio.unlock();
          moveHorizontal(1);
          setHorizontalHold(1, true);
        }
        break;
      case 'ArrowDown':
        if (!e.repeat) {
          audio.unlock();
          moveDown(true);
          holdInput.down = true;
          holdInput.softDropTimer = 0;
        }
        break;
      case 'ArrowUp':
      case 'KeyX':
        if (!e.repeat) {
          audio.unlock();
          rotatePiece();
        }
        break;
      case 'Space':
        if (!e.repeat) {
          audio.unlock();
          hardDrop();
        }
        break;
      case 'KeyC':
        if (!e.repeat) {
          audio.unlock();
          holdPiece();
        }
        break;
      default:
        break;
    }
  }, { passive: false });

  window.addEventListener('keyup', (e) => {
    if (e.code === 'ArrowLeft') setHorizontalHold(-1, false);
    if (e.code === 'ArrowRight') setHorizontalHold(1, false);
    if (e.code === 'ArrowDown') {
      holdInput.down = false;
      holdInput.softDropTimer = 0;
    }
  });

  // Auto-pause saat pindah tab / aplikasi HP
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && (state === 'playing' || state === 'clearing')) {
      togglePause();
    }
  });

  window.addEventListener('blur', clearInputHolds);

  // ---------------- Event Tombol UI ----------------
  function bindButtonClick(btn, handler) {
    btn.addEventListener('click', () => {
      btn.blur();
      handler();
    });
  }

  bindButtonClick(els.themeToggleBtn, () => {
    const next = isLightTheme() ? 'dark' : 'light';
    applyTheme(next);
  });

  bindButtonClick(els.soundToggleBtn, () => {
    audio.setEnabled(!audio.enabled);
    updateSoundUI();
    if (audio.enabled) audio.rotate();
  });

  bindButtonClick(els.restartBtn, startNewGame);
  bindButtonClick(els.pauseBtn, togglePause);
  bindButtonClick(els.resumeBtn, togglePause);
  bindButtonClick(els.pauseRestartBtn, startNewGame);
  bindButtonClick(els.pauseMenuBtn, returnToMenu);

  bindButtonClick(els.startBtn, startNewGame);
  bindButtonClick(els.playAgainBtn, startNewGame);
  bindButtonClick(els.backToMenuBtn, returnToMenu);

  bindButtonClick(els.howToBtn, () => {
    els.howToModal.classList.remove('hidden');
  });

  bindButtonClick(els.closeHowToBtn, () => {
    els.howToModal.classList.add('hidden');
  });

  // Tutup modal Cara Bermain saat klik backdrop
  els.howToModal.addEventListener('click', (e) => {
    if (e.target === els.howToModal) {
      els.howToModal.classList.add('hidden');
    }
  });

  // Pilihan tingkat awal
  els.difficultyGroup.querySelectorAll('.diff-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      btn.blur();
      const diff = btn.dataset.difficulty;
      if (!DIFFICULTIES[diff]) return;
      selectedDifficulty = diff;
      els.difficultyGroup.querySelectorAll('.diff-btn').forEach((b) => {
        b.classList.toggle('active', b === btn);
      });
      audio.unlock();
      audio.move();
    });
  });

  // ---------------- Event Tombol Sentuh (HP / Tablet) ----------------
  function bindRepeatablePointer(btn, onStart, onStop) {
    const preventContext = (e) => e.preventDefault();
    btn.addEventListener('contextmenu', preventContext);

    btn.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      audio.unlock();
      btn.classList.add('is-pressed');
      if (state === 'playing') onStart();
    });

    const release = () => {
      btn.classList.remove('is-pressed');
      onStop();
    };

    btn.addEventListener('pointerup', release);
    btn.addEventListener('pointercancel', release);
    btn.addEventListener('pointerleave', release);
  }

  function bindInstantPointer(btn, action) {
    btn.addEventListener('contextmenu', (e) => e.preventDefault());
    btn.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      audio.unlock();
      btn.classList.add('is-pressed');
      if (state === 'playing') action();
    });
    const release = () => btn.classList.remove('is-pressed');
    btn.addEventListener('pointerup', release);
    btn.addEventListener('pointercancel', release);
    btn.addEventListener('pointerleave', release);
  }

  bindRepeatablePointer(
    els.btnLeft,
    () => {
      moveHorizontal(-1);
      setHorizontalHold(-1, true);
    },
    () => setHorizontalHold(-1, false)
  );

  bindRepeatablePointer(
    els.btnRight,
    () => {
      moveHorizontal(1);
      setHorizontalHold(1, true);
    },
    () => setHorizontalHold(1, false)
  );

  bindRepeatablePointer(
    els.btnDown,
    () => {
      moveDown(true);
      holdInput.down = true;
      holdInput.softDropTimer = 0;
    },
    () => {
      holdInput.down = false;
      holdInput.softDropTimer = 0;
    }
  );

  bindInstantPointer(els.btnRotate, rotatePiece);
  bindInstantPointer(els.btnHardDrop, hardDrop);
  bindInstantPointer(els.btnHold, holdPiece);

  // ---------------- Gestur Swipe & Tap di Canvas HP ----------------
  let touchData = null;

  els.gameCanvas.addEventListener('touchstart', (e) => {
    if (e.touches.length !== 1) return;
    audio.unlock();
    const t = e.touches[0];
    touchData = {
      startX: t.clientX,
      startY: t.clientY,
      lastStepX: t.clientX,
      startTime: Date.now(),
      movedHorizontally: false,
      hardDropped: false,
    };
  }, { passive: true });

  els.gameCanvas.addEventListener('touchmove', (e) => {
    if (state === 'playing' || state === 'clearing') {
      e.preventDefault(); // cegah halaman ikut scroll saat bermain
    }
    if (!touchData || state !== 'playing' || e.touches.length !== 1) return;

    const t = e.touches[0];
    const totalDx = t.clientX - touchData.startX;
    const totalDy = t.clientY - touchData.startY;
    const stepDx = t.clientX - touchData.lastStepX;
    const stepThreshold = Math.max(20, cellSize * 0.9);

    // Swipe bawah untuk hard drop
    if (
      !touchData.hardDropped &&
      !touchData.movedHorizontally &&
      totalDy > 50 &&
      Math.abs(totalDy) > Math.abs(totalDx) * 1.45
    ) {
      hardDrop();
      touchData.hardDropped = true;
      return;
    }

    // Swipe kiri / kanan untuk geser
    if (!touchData.hardDropped && Math.abs(stepDx) >= stepThreshold && Math.abs(totalDx) >= Math.abs(totalDy) * 0.75) {
      const steps = Math.trunc(stepDx / stepThreshold);
      const dir = steps > 0 ? 1 : -1;
      for (let i = 0; i < Math.abs(steps); i++) {
        moveHorizontal(dir);
      }
      touchData.lastStepX += steps * stepThreshold;
      touchData.movedHorizontally = true;
    }
  }, { passive: false });

  els.gameCanvas.addEventListener('touchend', (e) => {
    if (!touchData) return;
    if (state === 'playing' && !touchData.movedHorizontally && !touchData.hardDropped) {
      const changed = e.changedTouches[0];
      if (changed) {
        const elapsed = Date.now() - touchData.startTime;
        const dist = Math.hypot(changed.clientX - touchData.startX, changed.clientY - touchData.startY);
        if (elapsed < 260 && dist < 12) {
          rotatePiece();
        }
      }
    }
    touchData = null;
  }, { passive: true });

  els.gameCanvas.addEventListener('touchcancel', () => {
    touchData = null;
  }, { passive: true });

  // Resize responsif
  let resizeTimer = null;
  window.addEventListener('resize', () => {
    if (resizeTimer) clearTimeout(resizeTimer);
    resizeTimer = setTimeout(resizeCanvases, 60);
  });

  // ---------------- Inisialisasi Awal ----------------
  const savedTheme = safeGetStorage(STORAGE_KEYS.theme) || 'dark';
  applyTheme(savedTheme);
  updateSoundUI();
  updateHUD();
  updateTopButtons();
  resizeCanvases();
  requestAnimationFrame(gameLoop);
})();