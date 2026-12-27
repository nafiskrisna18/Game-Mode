(() => {
  'use strict';

  // ===== Konstanta Game =====
  const GRID_SIZE = 20;
  const MAX_LIVES = 3;
  const QUESTION_TIME_MS = 15000;
  const BASE_SPEED_MS = 260;
  const SPEED_STEP_MS = 16;
  const MIN_SPEED_MS = 115;

  const STORAGE_KEYS = {
    highScores: 'snake_matematika_highscores',
    theme: 'snake_matematika_theme',
    sound: 'snake_matematika_sound'
  };

  const DIRECTIONS = {
    UP: { x: 0, y: -1, name: 'UP' },
    DOWN: { x: 0, y: 1, name: 'DOWN' },
    LEFT: { x: -1, y: 0, name: 'LEFT' },
    RIGHT: { x: 1, y: 0, name: 'RIGHT' }
  };

  // ===== Referensi Elemen DOM =====
  const menuScreen = document.getElementById('menuScreen');
  const gameScreen = document.getElementById('gameScreen');
  const gameOverScreen = document.getElementById('gameOverScreen');

  const soundToggleBtn = document.getElementById('soundToggleBtn');
  const soundIcon = document.getElementById('soundIcon');
  const soundLabel = document.getElementById('soundLabel');
  const themeToggleBtn = document.getElementById('themeToggleBtn');
  const themeIcon = document.getElementById('themeIcon');

  const tingkatButtons = document.querySelectorAll('.tingkat-btn');
  const operasiButtons = document.querySelectorAll('.operasi-btn');
  const hsSD = document.getElementById('hsSD');
  const hsSMP = document.getElementById('hsSMP');
  const hsSMK = document.getElementById('hsSMK');
  const timerToggle = document.getElementById('timerToggle');
  const startBtn = document.getElementById('startBtn');

  const backMenuBtn = document.getElementById('backMenuBtn');
  const hudTingkat = document.getElementById('hudTingkat');
  const hudOperasi = document.getElementById('hudOperasi');
  const pauseBtn = document.getElementById('pauseBtn');

  const statScore = document.getElementById('statScore');
  const statHighScore = document.getElementById('statHighScore');
  const statLevel = document.getElementById('statLevel');
  const statCorrect = document.getElementById('statCorrect');
  const statWrong = document.getElementById('statWrong');
  const heartsDisplay = document.getElementById('heartsDisplay');

  const questionText = document.getElementById('questionText');
  const timerText = document.getElementById('timerText');
  const timerContainer = document.getElementById('timerContainer');
  const timerBar = document.getElementById('timerBar');

  const arenaWrapper = document.getElementById('arenaWrapper');
  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');
  const feedbackToast = document.getElementById('feedbackToast');

  const pauseOverlay = document.getElementById('pauseOverlay');
  const resumeBtn = document.getElementById('resumeBtn');
  const restartFromPauseBtn = document.getElementById('restartFromPauseBtn');
  const menuFromPauseBtn = document.getElementById('menuFromPauseBtn');

  const dpadButtons = document.querySelectorAll('.dpad-btn');

  const goReason = document.getElementById('goReason');
  const newRecordBadge = document.getElementById('newRecordBadge');
  const goScore = document.getElementById('goScore');
  const goCorrect = document.getElementById('goCorrect');
  const goWrong = document.getElementById('goWrong');
  const goAccuracy = document.getElementById('goAccuracy');
  const goLevel = document.getElementById('goLevel');
  const goHighScore = document.getElementById('goHighScore');
  const goTingkatLabel = document.getElementById('goTingkatLabel');
  const wrongReviewList = document.getElementById('wrongReviewList');
  const playAgainBtn = document.getElementById('playAgainBtn');
  const backToMenuBtn = document.getElementById('backToMenuBtn');

  // ===== Penyimpanan Aman (localStorage) =====
  function readStorage(key, fallback) {
    try {
      const value = localStorage.getItem(key);
      return value !== null ? value : fallback;
    } catch {
      return fallback;
    }
  }

  function writeStorage(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch {
      // Abaikan jika browser membatasi localStorage
    }
  }

  function loadHighScores() {
    try {
      const raw = readStorage(STORAGE_KEYS.highScores, null);
      if (!raw) return { SD: 0, SMP: 0, SMK: 0 };
      const parsed = JSON.parse(raw);
      return {
        SD: Number(parsed.SD) || 0,
        SMP: Number(parsed.SMP) || 0,
        SMK: Number(parsed.SMK) || 0
      };
    } catch {
      return { SD: 0, SMP: 0, SMK: 0 };
    }
  }

  function saveHighScores() {
    writeStorage(STORAGE_KEYS.highScores, JSON.stringify(highScores));
  }

  // ===== Web Audio API (Tanpa File Eksternal) =====
  const SoundFX = (() => {
    let audioCtx = null;

    function getContext() {
      if (!soundEnabled) return null;
      const AudioCtor = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtor) return null;
      if (!audioCtx) {
        audioCtx = new AudioCtor();
      }
      if (audioCtx.state === 'suspended') {
        audioCtx.resume().catch(() => {});
      }
      return audioCtx;
    }

    function playTone(freq, startOffset, duration, type = 'sine', volume = 0.14, endFreq = null) {
      const ac = getContext();
      if (!ac) return;
      const now = ac.currentTime + startOffset;
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (endFreq !== null) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
      }
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(volume, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    }

    return {
      unlock() {
        getContext();
      },
      correct() {
        playTone(523.25, 0, 0.12, 'triangle', 0.15);
        playTone(659.25, 0.08, 0.12, 'triangle', 0.15);
        playTone(783.99, 0.16, 0.22, 'triangle', 0.16);
      },
      wrong() {
        playTone(230, 0, 0.16, 'sawtooth', 0.1, 165);
        playTone(170, 0.14, 0.24, 'sawtooth', 0.1, 110);
      },
      levelUp() {
        playTone(523.25, 0, 0.11, 'square', 0.08);
        playTone(659.25, 0.09, 0.11, 'square', 0.08);
        playTone(783.99, 0.18, 0.11, 'square', 0.08);
        playTone(1046.5, 0.27, 0.28, 'triangle', 0.15);
      },
      gameOver() {
        playTone(392, 0, 0.18, 'triangle', 0.13);
        playTone(349.23, 0.16, 0.18, 'triangle', 0.13);
        playTone(311.13, 0.32, 0.22, 'triangle', 0.13);
        playTone(261.63, 0.5, 0.42, 'sawtooth', 0.09, 196);
      }
    };
  })();

  // ===== State Game =====
  let highScores = loadHighScores();
  let soundEnabled = readStorage(STORAGE_KEYS.sound, 'on') !== 'off';
  let currentTheme = readStorage(STORAGE_KEYS.theme, 'light') === 'dark' ? 'dark' : 'light';

  let selectedTingkat = 'SD';
  let selectedOperasi = 'Campuran';
  let timerDisabled = false;

  let gameState = 'menu'; // 'menu' | 'playing' | 'paused' | 'gameover'
  let snake = [];
  let currentDir = DIRECTIONS.RIGHT;
  let dirQueue = [];
  let apples = []; // [{ x, y, value, isCorrect }]

  let currentQuestion = null;
  let score = 0;
  let lives = MAX_LIVES;
  let level = 1;
  let correctCount = 0;
  let wrongCount = 0;
  let wrongHistory = [];
  let isNewRecord = false;
  let timeRemainingMs = QUESTION_TIME_MS;

  let rafId = null;
  let lastFrameTime = 0;
  let moveAccumulator = 0;
  let pulsePhase = 0;
  let toastTimeout = null;
  let canvasLogicalSize = 400;
  let swipeStart = null;

  // ===== Utilitas Matematika =====
  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function pickRandom(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function shuffle(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function formatSigned(n) {
    return n < 0 ? `(${n})` : `${n}`;
  }

  function buildDistractors(answer, candidateList, allowNegative) {
    const maxGap = Math.max(18, Math.round(Math.abs(answer) * 0.45) + 12);
    const validSet = new Set();

    candidateList.forEach((val) => {
      if (
        Number.isInteger(val) &&
        val !== answer &&
        (allowNegative || val >= 0) &&
        Math.abs(val - answer) <= maxGap
      ) {
        validSet.add(val);
      }
    });

    const selected = shuffle(Array.from(validSet)).slice(0, 2);

    const fallbackOffsets = [1, -1, 2, -2, 10, -10, 3, -3, 4, -4, 5, -5, 6, -6];
    let idx = 0;
    while (selected.length < 2 && idx < fallbackOffsets.length) {
      const candidate = answer + fallbackOffsets[idx++];
      if (
        candidate !== answer &&
        (allowNegative || candidate >= 0) &&
        !selected.includes(candidate)
      ) {
        selected.push(candidate);
      }
    }

    // Pengaman akhir
    let extra = 1;
    while (selected.length < 2) {
      const candidate = answer + extra++;
      if (!selected.includes(candidate)) {
        selected.push(candidate);
      }
    }

    return selected;
  }

  function swapDigitsIfPossible(n) {
    const abs = Math.abs(n);
    if (abs < 12 || abs > 99) return null;
    const tens = Math.floor(abs / 10);
    const ones = abs % 10;
    if (tens === ones || ones === 0) return null;
    const swapped = ones * 10 + tens;
    return n < 0 ? -swapped : swapped;
  }

  function generateQuestion(tingkat, operasi, currentLevel) {
    const scale = Math.min(currentLevel - 1, 8);
    let q = null;

    if (tingkat === 'SD') {
      q = generateSDQuestion(operasi, scale);
    } else if (tingkat === 'SMP') {
      q = generateSMPQuestion(operasi, scale);
    } else {
      q = generateSMKQuestion(operasi, scale);
    }

    const distractors = buildDistractors(q.answer, q.candidates, q.allowNegative);
    return {
      text: q.text,
      isWord: Boolean(q.isWord),
      answer: q.answer,
      choices: shuffle([q.answer, distractors[0], distractors[1]])
    };
  }

  function generateSDQuestion(operasi, scale) {
    let op = operasi;
    if (op === 'Campuran') {
      op = pickRandom(['Penjumlahan', 'Pengurangan', 'Perkalian']);
    }

    const addMax = 20 + scale * 3;
    if (op === 'Penjumlahan') {
      const a = randInt(1, addMax);
      const b = randInt(1, addMax);
      const ans = a + b;
      return {
        text: `${a} + ${b} = ?`,
        answer: ans,
        allowNegative: false,
        candidates: [ans + 1, ans - 1, ans + 2, ans - 2, ans + 10, ans - 10, Math.abs(a - b)]
      };
    }

    if (op === 'Pengurangan') {
      const a = randInt(2, addMax);
      const b = randInt(1, a);
      const ans = a - b;
      return {
        text: `${a} − ${b} = ?`,
        answer: ans,
        allowNegative: false,
        candidates: [ans + 1, ans - 1, ans + 2, ans - 2, ans + 10, ans - 10, b]
      };
    }

    if (op === 'Perkalian') {
      const multMax = Math.min(10 + Math.floor(scale / 2), 12);
      const a = randInt(1, multMax);
      const b = randInt(1, multMax);
      const ans = a * b;
      const swapped = swapDigitsIfPossible(ans);
      const candidates = [
        ans + 1, ans - 1, ans + 2, ans - 2, ans + 10, ans - 10,
        (a + 1) * b, (a - 1) * b, a * (b + 1), a * (b - 1), a + b
      ];
      if (swapped !== null) candidates.push(swapped);
      return {
        text: `${a} × ${b} = ?`,
        answer: ans,
        allowNegative: false,
        candidates
      };
    }

    // Pembagian bulat untuk SD jika dipilih manual
    const divMax = Math.min(10 + Math.floor(scale / 2), 12);
    const divisor = randInt(2, divMax);
    const quotient = randInt(1, divMax);
    const dividend = divisor * quotient;
    return {
      text: `${dividend} ÷ ${divisor} = ?`,
      answer: quotient,
      allowNegative: false,
      candidates: [
        quotient + 1, quotient - 1, quotient + 2, quotient - 2,
        quotient + 10, divisor, dividend - divisor
      ]
    };
  }

  function generateSMPQuestion(operasi, scale) {
    if (operasi === 'Campuran') {
      const type = pickRandom(['mul', 'div', 'neg', 'square']);
      if (type === 'mul') return makeSMPMul(scale);
      if (type === 'div') return makeSMPDiv(scale);
      if (type === 'neg') return makeSMPNeg(scale);
      return makeSMPSquare(scale);
    }
    if (operasi === 'Penjumlahan') return makeSMPNeg(scale, 'add');
    if (operasi === 'Pengurangan') return makeSMPNeg(scale, 'sub');
    if (operasi === 'Perkalian') return makeSMPMul(scale);
    return makeSMPDiv(scale);
  }

  function makeSMPMul(scale) {
    const useNeg = Math.random() < 0.35;
    let a = randInt(2, 10 + Math.floor(scale / 2));
    const maxB = Math.max(2, Math.floor((100 + scale * 12) / a));
    let b = randInt(2, Math.min(12 + Math.floor(scale / 2), maxB));
    if (useNeg) {
      if (Math.random() < 0.5) a = -a;
      else b = -b;
    }
    const ans = a * b;
    const swapped = swapDigitsIfPossible(ans);
    const candidates = [
      ans + 1, ans - 1, ans + 2, ans - 2, ans + 10, ans - 10,
      (a + 1) * b, (a - 1) * b, a * (b + 1), a * (b - 1), -ans
    ];
    if (swapped !== null) candidates.push(swapped);
    return {
      text: `${formatSigned(a)} × ${formatSigned(b)} = ?`,
      answer: ans,
      allowNegative: true,
      candidates
    };
  }

  function makeSMPDiv(scale) {
    const useNeg = Math.random() < 0.3;
    let divisor = randInt(2, 10 + Math.floor(scale / 2));
    const maxQ = Math.max(2, Math.floor((100 + scale * 12) / divisor));
    let quotient = randInt(2, Math.min(12 + Math.floor(scale / 2), maxQ));
    let dividend = divisor * quotient;
    if (useNeg) {
      dividend = -dividend;
      quotient = -quotient;
    }
    return {
      text: `${formatSigned(dividend)} ÷ ${divisor} = ?`,
      answer: quotient,
      allowNegative: true,
      candidates: [
        quotient + 1, quotient - 1, quotient + 2, quotient - 2,
        quotient + 10, quotient - 10, -quotient, divisor
      ]
    };
  }

  function makeSMPNeg(scale, mode = null) {
    const chosen = mode || (Math.random() < 0.5 ? 'add' : 'sub');
    const limit = 15 + scale * 4;
    let a = randInt(-limit, limit);
    let b = randInt(1, limit);
    if (a === 0) a = -randInt(2, 9);

    if (chosen === 'add') {
      if (a > 0 && Math.random() < 0.7) b = -b;
      const ans = a + b;
      return {
        text: `${formatSigned(a)} + ${formatSigned(b)} = ?`,
        answer: ans,
        allowNegative: true,
        candidates: [ans + 1, ans - 1, ans + 2, ans - 2, ans + 10, ans - 10, a - b, -ans]
      };
    }

    if (a > b && Math.random() < 0.65) {
      const temp = a;
      a = b;
      b = temp;
    }
    const ans = a - b;
    return {
      text: `${formatSigned(a)} − ${b} = ?`,
      answer: ans,
      allowNegative: true,
      candidates: [ans + 1, ans - 1, ans + 2, ans - 2, ans + 10, ans - 10, a + b, -ans]
    };
  }

  function makeSMPSquare(scale) {
    const maxBase = Math.min(12 + Math.floor(scale / 2), 16);
    const n = randInt(2, maxBase);
    const ans = n * n;
    const swapped = swapDigitsIfPossible(ans);
    const candidates = [
      (n - 1) * (n - 1),
      (n + 1) * (n + 1),
      n * 2,
      ans + 1, ans - 1, ans + 2, ans - 2, ans + 10, ans - 10
    ];
    if (swapped !== null) candidates.push(swapped);
    return {
      text: `${n}² = ?`,
      answer: ans,
      allowNegative: false,
      candidates
    };
  }

  function generateSMKQuestion(operasi, scale) {
    if (operasi === 'Campuran') {
      const type = pickRandom(['mixed', 'percent', 'word']);
      if (type === 'mixed') return makeSMKMixed(scale);
      if (type === 'percent') return makeSMKPercent(scale);
      return makeSMKWord(scale);
    }

    if (operasi === 'Penjumlahan') {
      const a = randInt(18, 60 + scale * 10);
      const b = randInt(12, 45 + scale * 8);
      const c = randInt(5, 25 + scale * 4);
      const ans = a + b + c;
      return {
        text: `${a} + ${b} + ${c} = ?`,
        answer: ans,
        allowNegative: false,
        candidates: [ans + 1, ans - 1, ans + 2, ans - 2, ans + 10, ans - 10]
      };
    }

    if (operasi === 'Pengurangan') {
      const a = randInt(60, 140 + scale * 15);
      const b = randInt(15, 45 + scale * 5);
      const c = randInt(5, 25);
      const ans = a - b - c;
      return {
        text: `${a} − ${b} − ${c} = ?`,
        answer: ans,
        allowNegative: true,
        candidates: [ans + 1, ans - 1, ans + 2, ans - 2, ans + 10, ans - 10, a - b + c]
      };
    }

    if (operasi === 'Perkalian') {
      const a = randInt(11, 19 + scale * 2);
      const b = randInt(3, 9 + Math.floor(scale / 2));
      const ans = a * b;
      return {
        text: `${a} × ${b} = ?`,
        answer: ans,
        allowNegative: false,
        candidates: [
          ans + 1, ans - 1, ans + 2, ans - 2, ans + 10, ans - 10,
          (a + 1) * b, (a - 1) * b, a * (b + 1), a * (b - 1)
        ]
      };
    }

    // Pembagian bulat lebih besar untuk SMK
    const divisor = randInt(4, 15 + Math.floor(scale / 2));
    const quotient = randInt(6, 18 + scale);
    const dividend = divisor * quotient;
    return {
      text: `${dividend} ÷ ${divisor} = ?`,
      answer: quotient,
      allowNegative: false,
      candidates: [
        quotient + 1, quotient - 1, quotient + 2, quotient - 2,
        quotient + 10, quotient - 10, divisor
      ]
    };
  }

  function makeSMKMixed(scale) {
    const pattern = pickRandom(['addMul', 'parenMul', 'divAdd', 'mulSub']);
    if (pattern === 'addMul') {
      const a = randInt(4, 18 + scale * 2);
      const b = randInt(2, 9 + Math.floor(scale / 2));
      const c = randInt(2, 9 + Math.floor(scale / 2));
      const ans = a + b * c;
      return {
        text: `${a} + ${b} × ${c} = ?`,
        answer: ans,
        allowNegative: false,
        candidates: [(a + b) * c, ans + 1, ans - 1, ans + 2, ans - 2, ans + 10, ans - 10]
      };
    }
    if (pattern === 'parenMul') {
      const a = randInt(5, 16 + scale);
      const b = randInt(2, 10 + Math.floor(scale / 2));
      const c = randInt(2, 6 + Math.floor(scale / 2));
      const ans = (a + b) * c;
      return {
        text: `(${a} + ${b}) × ${c} = ?`,
        answer: ans,
        allowNegative: false,
        candidates: [a + b * c, ans + 1, ans - 1, ans + 2, ans - 2, ans + 10, ans - 10]
      };
    }
    if (pattern === 'divAdd') {
      const b = randInt(2, 10);
      const q = randInt(3, 12 + Math.floor(scale / 2));
      const a = b * q;
      const c = randInt(4, 20 + scale * 2);
      const ans = q + c;
      return {
        text: `${a} ÷ ${b} + ${c} = ?`,
        answer: ans,
        allowNegative: false,
        candidates: [ans + 1, ans - 1, ans + 2, ans - 2, ans + 10, ans - 10, q - c]
      };
    }
    const a = randInt(4, 12 + Math.floor(scale / 2));
    const b = randInt(3, 10);
    const c = randInt(2, Math.min(a * b - 1, 25 + scale * 2));
    const ans = a * b - c;
    return {
      text: `${a} × ${b} − ${c} = ?`,
      answer: ans,
      allowNegative: false,
      candidates: [a * b + c, ans + 1, ans - 1, ans + 2, ans - 2, ans + 10, ans - 10]
    };
  }

  function makeSMKPercent(scale) {
    const percents = [10, 15, 20, 25, 30, 40, 50, 75];
    const bases = [40, 60, 80, 100, 120, 160, 200, 240, 280, 300, 320, 400];
    const pairs = [];
    percents.forEach((p) => {
      bases.forEach((b) => {
        if ((p * b) % 100 === 0 && (b <= 240 + scale * 20)) {
          pairs.push({ p, b });
        }
      });
    });
    const chosen = pickRandom(pairs);
    const ans = (chosen.p * chosen.b) / 100;
    return {
      text: `${chosen.p}% dari ${chosen.b} = ?`,
      answer: ans,
      allowNegative: false,
      candidates: [
        ans + 1, ans - 1, ans + 2, ans - 2,
        ans + 5, ans - 5, ans + 10, ans - 10,
        Math.round(ans * 1.5)
      ]
    };
  }

  function makeSMKWord(scale) {
    const type = pickRandom(['discount', 'buy', 'share', 'distance', 'stock', 'change']);

    if (type === 'discount') {
      const discs = [10, 20, 25, 30, 50];
      const prices = [20, 40, 60, 80, 100, 120, 160, 200];
      const valid = [];
      prices.forEach((price) => {
        discs.forEach((d) => {
          if ((price * (100 - d)) % 100 === 0) valid.push({ price, d });
        });
      });
      const { price, d } = pickRandom(valid);
      const ans = (price * (100 - d)) / 100;
      const cut = (price * d) / 100;
      return {
        text: `Harga ${price}rb diskon ${d}%. Jadi bayar (rb)?`,
        isWord: true,
        answer: ans,
        allowNegative: false,
        candidates: [cut, ans + 2, ans - 2, ans + 5, ans - 5, ans + 10, ans - 10]
      };
    }

    if (type === 'buy') {
      const qty = randInt(3, 8 + Math.floor(scale / 2));
      const harga = randInt(4, 15 + scale);
      const ans = qty * harga;
      return {
        text: `Beli ${qty} barang @${harga}rb. Total (rb)?`,
        isWord: true,
        answer: ans,
        allowNegative: false,
        candidates: [
          ans + harga, ans - harga, ans + 1, ans - 1, ans + 2, ans - 2, ans + 10, ans - 10
        ]
      };
    }

    if (type === 'share') {
      const orang = randInt(3, 9);
      const perOrang = randInt(5, 16 + scale);
      const total = orang * perOrang;
      return {
        text: `${total} kue dibagi rata ${orang} kotak. Isi tiap kotak?`,
        isWord: true,
        answer: perOrang,
        allowNegative: false,
        candidates: [
          perOrang + 1, perOrang - 1, perOrang + 2, perOrang - 2, perOrang + 10, orang
        ]
      };
    }

    if (type === 'distance') {
      const v = pickRandom([20, 30, 40, 50, 60, 70, 80]);
      const t = randInt(2, 5);
      const ans = v * t;
      return {
        text: `Melaju ${v} km/jam selama ${t} jam. Jarak (km)?`,
        isWord: true,
        answer: ans,
        allowNegative: false,
        candidates: [ans + v, ans - v, ans + 10, ans - 10, ans + 2, ans - 2]
      };
    }

    if (type === 'stock') {
      const awal = randInt(30, 80 + scale * 5);
      const laku = randInt(10, 25);
      const masuk = randInt(5, 20);
      const ans = awal - laku + masuk;
      return {
        text: `Stok ${awal}, laku ${laku}, tambah ${masuk}. Sisa?`,
        isWord: true,
        answer: ans,
        allowNegative: false,
        candidates: [awal - laku - masuk, ans + 1, ans - 1, ans + 2, ans - 2, ans + 10, ans - 10]
      };
    }

    const bayar = pickRandom([50, 100]);
    const belanja = randInt(14, bayar - 8);
    const ans = bayar - belanja;
    return {
      text: `Bayar ${bayar}rb, belanja ${belanja}rb. Kembali (rb)?`,
      isWord: true,
      answer: ans,
      allowNegative: false,
      candidates: [ans + 1, ans - 1, ans + 2, ans - 2, ans + 10, ans - 10]
    };
  }

  // ===== Inisialisasi Tampilan Tema, Suara & Rekor =====
  function applyTheme(theme) {
    currentTheme = theme === 'dark' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', currentTheme);
    themeIcon.textContent = currentTheme === 'dark' ? '☀️' : '🌙';
    writeStorage(STORAGE_KEYS.theme, currentTheme);
    if (gameState !== 'menu') {
      drawFrame();
    }
  }

  function applySoundUI() {
    soundIcon.textContent = soundEnabled ? '🔊' : '🔇';
    soundLabel.textContent = soundEnabled ? 'On' : 'Off';
  }

  function updateMenuHighScores() {
    hsSD.textContent = highScores.SD;
    hsSMP.textContent = highScores.SMP;
    hsSMK.textContent = highScores.SMK;
  }

  function updateHUD() {
    statScore.textContent = score;
    statHighScore.textContent = highScores[selectedTingkat];
    statLevel.textContent = level;
    statCorrect.textContent = correctCount;
    statWrong.textContent = wrongCount;
    heartsDisplay.textContent = '❤️'.repeat(lives) + '🤍'.repeat(MAX_LIVES - lives);
    heartsDisplay.setAttribute('aria-label', `${lives} dari ${MAX_LIVES} nyawa`);
  }

  function updateTimerUI() {
    if (timerDisabled) {
      timerText.textContent = 'Mode Santai ∞';
      timerContainer.classList.add('hidden');
      return;
    }
    timerContainer.classList.remove('hidden');
    const ratio = Math.max(0, Math.min(1, timeRemainingMs / QUESTION_TIME_MS));
    timerBar.style.width = `${ratio * 100}%`;
    const seconds = Math.ceil(timeRemainingMs / 1000);
    timerText.textContent = `${seconds} dtk`;

    timerBar.classList.remove('warn', 'danger');
    if (ratio <= 0.3) {
      timerBar.classList.add('danger');
    } else if (ratio <= 0.55) {
      timerBar.classList.add('warn');
    }
  }

  function showToast(message, type = 'correct', duration = 1250) {
    feedbackToast.textContent = message;
    feedbackToast.className = `feedback-toast ${type}`;
    if (toastTimeout) clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
      feedbackToast.classList.add('hidden');
    }, duration);
  }

  function triggerArenaEffect(effect) {
    arenaWrapper.classList.remove('shake', 'flash-wrong', 'flash-correct');
    void arenaWrapper.offsetWidth; // paksa reflow agar animasi terulang mulus
    if (effect === 'wrong') {
      arenaWrapper.classList.add('shake', 'flash-wrong');
      setTimeout(() => arenaWrapper.classList.remove('flash-wrong'), 420);
    } else if (effect === 'correct') {
      arenaWrapper.classList.add('flash-correct');
      setTimeout(() => arenaWrapper.classList.remove('flash-correct'), 300);
    }
  }

  function getSpeedMs() {
    return Math.max(MIN_SPEED_MS, BASE_SPEED_MS - (level - 1) * SPEED_STEP_MS);
  }

  // ===== Spawn Soal & 3 Apel di Arena =====
  function spawnQuestionAndApples() {
    currentQuestion = generateQuestion(selectedTingkat, selectedOperasi, level);
    questionText.textContent = currentQuestion.text;
    questionText.classList.toggle('is-word', currentQuestion.isWord);

    timeRemainingMs = QUESTION_TIME_MS;
    updateTimerUI();

    const occupied = new Set(snake.map((seg) => `${seg.x},${seg.y}`));
    const head = snake[0];
    // Hindari spawn tepat di depan kepala ular agar pemain sempat membaca soal
    for (let step = 1; step <= 2; step++) {
      const fx = head.x + currentDir.x * step;
      const fy = head.y + currentDir.y * step;
      if (fx >= 0 && fx < GRID_SIZE && fy >= 0 && fy < GRID_SIZE) {
        occupied.add(`${fx},${fy}`);
      }
    }

    function findCandidates(minMargin, minDist) {
      const list = [];
      for (let y = minMargin; y < GRID_SIZE - minMargin; y++) {
        for (let x = minMargin; x < GRID_SIZE - minMargin; x++) {
          if (!occupied.has(`${x},${y}`)) {
            list.push({ x, y });
          }
        }
      }
      return { list, minDist };
    }

    const chosenPositions = [];
    const attempts = [
      findCandidates(1, 4),
      findCandidates(1, 3),
      findCandidates(0, 2),
      findCandidates(0, 1)
    ];

    for (const attempt of attempts) {
      if (chosenPositions.length >= 3) break;
      const pool = shuffle(attempt.list);
      for (const pos of pool) {
        if (chosenPositions.length >= 3) break;
        const alreadyPicked = chosenPositions.some((p) => p.x === pos.x && p.y === pos.y);
        if (alreadyPicked) continue;
        const tooClose = chosenPositions.some(
          (p) => Math.max(Math.abs(p.x - pos.x), Math.abs(p.y - pos.y)) < attempt.minDist
        );
        if (!tooClose) {
          chosenPositions.push(pos);
        }
      }
    }

    apples = currentQuestion.choices.map((val, index) => ({
      x: chosenPositions[index].x,
      y: chosenPositions[index].y,
      value: val,
      isCorrect: val === currentQuestion.answer
    }));
  }

  // ===== Kontrol Layar & Siklus Permainan =====
  function showScreen(target) {
    menuScreen.classList.toggle('hidden', target !== 'menu');
    gameScreen.classList.toggle('hidden', target !== 'game');
    gameOverScreen.classList.toggle('hidden', target !== 'gameover');
  }

  function resizeCanvas() {
    const rect = arenaWrapper.getBoundingClientRect();
    const size = Math.max(240, Math.floor(rect.width));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvasLogicalSize = size;
    canvas.width = Math.floor(size * dpr);
    canvas.height = Math.floor(size * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (gameState !== 'menu') {
      drawFrame();
    }
  }

  function startGame() {
    SoundFX.unlock();
    selectedTingkat = document.querySelector('.tingkat-btn.active')?.dataset.tingkat || 'SD';
    selectedOperasi = document.querySelector('.operasi-btn.active')?.dataset.operasi || 'Campuran';
    timerDisabled = timerToggle.checked;

    hudTingkat.textContent = selectedTingkat;
    hudOperasi.textContent = selectedOperasi;

    snake = [
      { x: 10, y: 10 },
      { x: 9, y: 10 },
      { x: 8, y: 10 }
    ];
    currentDir = DIRECTIONS.RIGHT;
    dirQueue = [];
    score = 0;
    lives = MAX_LIVES;
    level = 1;
    correctCount = 0;
    wrongCount = 0;
    wrongHistory = [];
    isNewRecord = false;
    moveAccumulator = 0;
    pauseOverlay.classList.add('hidden');
    feedbackToast.classList.add('hidden');
    pauseBtn.textContent = '⏸ Pause';

    showScreen('game');
    gameState = 'playing';

    resizeCanvas();
    spawnQuestionAndApples();
    updateHUD();
    drawFrame();

    lastFrameTime = performance.now();
    if (rafId) cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(gameLoop);
  }

  function togglePause() {
    if (gameState === 'playing') {
      gameState = 'paused';
      pauseOverlay.classList.remove('hidden');
      pauseBtn.textContent = '▶ Lanjut';
    } else if (gameState === 'paused') {
      gameState = 'playing';
      pauseOverlay.classList.add('hidden');
      pauseBtn.textContent = '⏸ Pause';
      lastFrameTime = performance.now();
    }
  }

  function returnToMenu() {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    gameState = 'menu';
    pauseOverlay.classList.add('hidden');
    updateMenuHighScores();
    showScreen('menu');
  }

  function endGame(reason) {
    gameState = 'gameover';
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    SoundFX.gameOver();

    if (score > highScores[selectedTingkat]) {
      highScores[selectedTingkat] = score;
      saveHighScores();
      isNewRecord = true;
    }

    goReason.textContent = reason;
    newRecordBadge.classList.toggle('hidden', !isNewRecord);
    goScore.textContent = score;
    goCorrect.textContent = correctCount;
    goWrong.textContent = wrongCount;
    const totalAttempts = correctCount + wrongCount;
    const accuracy = totalAttempts > 0 ? Math.round((correctCount / totalAttempts) * 100) : 0;
    goAccuracy.textContent = `${accuracy}%`;
    goLevel.textContent = level;
    goTingkatLabel.textContent = selectedTingkat;
    goHighScore.textContent = highScores[selectedTingkat];

    renderWrongReviewList();
    updateMenuHighScores();
    showScreen('gameover');
  }

  function renderWrongReviewList() {
    wrongReviewList.innerHTML = '';
    if (wrongHistory.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'wrong-empty';
      empty.textContent = 'Hebat! Tidak ada soal yang dijawab salah.';
      wrongReviewList.appendChild(empty);
      return;
    }

    wrongHistory.forEach((item, index) => {
      const row = document.createElement('div');
      row.className = 'wrong-item';

      const left = document.createElement('div');
      const qEl = document.createElement('div');
      qEl.className = 'wrong-q';
      qEl.textContent = `${index + 1}. ${item.question}`;

      const metaEl = document.createElement('div');
      metaEl.className = 'wrong-meta';
      metaEl.textContent =
        item.chosen === 'TIMEOUT'
          ? 'Waktu habis (tidak terjawab)'
          : `Jawabanmu: ${item.chosen}`;

      left.appendChild(qEl);
      left.appendChild(metaEl);

      const ansBadge = document.createElement('span');
      ansBadge.className = 'wrong-ans';
      ansBadge.textContent = item.correct;

      row.appendChild(left);
      row.appendChild(ansBadge);
      wrongReviewList.appendChild(row);
    });
  }

  // ===== Logika Arah & Pergerakan =====
  function queueDirection(nextDir) {
    if (gameState !== 'playing') return;
    const refDir = dirQueue.length > 0 ? dirQueue[dirQueue.length - 1] : currentDir;
    // Cegah berbalik 180 derajat atau mengulang arah yang sama
    if (nextDir.x === -refDir.x && nextDir.y === -refDir.y) return;
    if (nextDir.x === refDir.x && nextDir.y === refDir.y) return;
    if (dirQueue.length < 2) {
      dirQueue.push(nextDir);
    }
  }

  function handleWrongOrTimeout(chosenValue, isTimeout = false) {
    lives -= 1;
    wrongCount += 1;
    score = Math.max(0, score - 10);
    wrongHistory.push({
      question: currentQuestion.text,
      chosen: isTimeout ? 'TIMEOUT' : chosenValue,
      correct: currentQuestion.answer
    });

    SoundFX.wrong();
    triggerArenaEffect('wrong');
    updateHUD();

    const msg = isTimeout
      ? `WAKTU HABIS! Jawaban benar: ${currentQuestion.answer}`
      : `SALAH! Jawaban yang benar adalah ${currentQuestion.answer}`;
    showToast(msg, 'wrong', 1800);

    if (lives <= 0) {
      setTimeout(() => {
        if (gameState === 'playing') {
          endGame(isTimeout ? 'Nyawa habis (waktu habis)!' : 'Nyawa habis!');
        }
      }, 260);
      return;
    }

    spawnQuestionAndApples();
  }

  function stepSnake() {
    if (dirQueue.length > 0) {
      currentDir = dirQueue.shift();
    }

    const head = snake[0];
    const newHead = {
      x: head.x + currentDir.x,
      y: head.y + currentDir.y
    };

    // Tabrak dinding
    if (newHead.x < 0 || newHead.x >= GRID_SIZE || newHead.y < 0 || newHead.y >= GRID_SIZE) {
      triggerArenaEffect('wrong');
      endGame('Menabrak dinding arena!');
      return;
    }

    // Cek apel yang disentuh
    const eatenApple = apples.find((a) => a.x === newHead.x && a.y === newHead.y);
    const willGrow = Boolean(eatenApple && eatenApple.isCorrect);

    // Tabrak badan sendiri (ekor yang bergeser pergi aman jika tidak bertambah panjang)
    const bodyToCheck = willGrow ? snake : snake.slice(0, snake.length - 1);
    const hitSelf = bodyToCheck.some((seg) => seg.x === newHead.x && seg.y === newHead.y);
    if (hitSelf) {
      triggerArenaEffect('wrong');
      endGame('Menabrak badan sendiri!');
      return;
    }

    // Pindahkan kepala
    snake.unshift(newHead);
    if (!willGrow) {
      snake.pop();
    }

    if (eatenApple) {
      if (eatenApple.isCorrect) {
        score += 20;
        correctCount += 1;

        if (score > highScores[selectedTingkat]) {
          highScores[selectedTingkat] = score;
          saveHighScores();
          isNewRecord = true;
        }

        const newLevel = Math.floor(correctCount / 5) + 1;
        if (newLevel > level) {
          level = newLevel;
          SoundFX.levelUp();
          showToast(`BENAR! +20 • LEVEL ${level}!`, 'levelup', 1600);
        } else {
          SoundFX.correct();
          showToast('BENAR! +20', 'correct', 1100);
        }

        triggerArenaEffect('correct');
        updateHUD();
        spawnQuestionAndApples();
      } else {
        handleWrongOrTimeout(eatenApple.value, false);
      }
    }
  }

  // ===== Loop Animasi Utama =====
  function gameLoop(timestamp) {
    rafId = requestAnimationFrame(gameLoop);
    const rawDt = timestamp - lastFrameTime;
    lastFrameTime = timestamp;
    const dt = Math.min(rawDt, 80);

    if (gameState === 'playing') {
      pulsePhase += dt * 0.005;

      if (!timerDisabled) {
        timeRemainingMs -= dt;
        updateTimerUI();
        if (timeRemainingMs <= 0) {
          handleWrongOrTimeout('TIMEOUT', true);
          moveAccumulator = 0;
          drawFrame();
          return;
        }
      }

      moveAccumulator += dt;
      const stepMs = getSpeedMs();
      if (moveAccumulator >= stepMs) {
        moveAccumulator -= stepMs;
        stepSnake();
      }
    }

    drawFrame();
  }

  // ===== Rendering Canvas =====
  function drawRoundedRect(x, y, w, h, r) {
    const radius = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.arcTo(x + w, y, x + w, y + h, radius);
    ctx.arcTo(x + w, y + h, x, y + h, radius);
    ctx.arcTo(x, y + h, x, y, radius);
    ctx.arcTo(x, y, x + w, y, radius);
    ctx.closePath();
  }

  function drawFrame() {
    const size = canvasLogicalSize;
    const cell = size / GRID_SIZE;
    const isDark = currentTheme === 'dark';

    // 1. Latar kotak-kotak arena 20x20
    const tileLight = isDark ? '#152e27' : '#ecfdf5';
    const tileDark = isDark ? '#1b3a31' : '#d1fae5';
    for (let y = 0; y < GRID_SIZE; y++) {
      for (let x = 0; x < GRID_SIZE; x++) {
        ctx.fillStyle = (x + y) % 2 === 0 ? tileLight : tileDark;
        ctx.fillRect(x * cell, y * cell, cell + 0.5, cell + 0.5);
      }
    }

    // 2. Penanda halus sel tepat tempat apel berada (membantu meluruskan baris/kolom)
    apples.forEach((apple) => {
      ctx.save();
      ctx.fillStyle = isDark ? 'rgba(248, 113, 113, 0.25)' : 'rgba(239, 68, 68, 0.16)';
      ctx.strokeStyle = isDark ? 'rgba(252, 165, 165, 0.6)' : 'rgba(220, 38, 38, 0.45)';
      ctx.lineWidth = 1.5;
      drawRoundedRect(apple.x * cell + 1, apple.y * cell + 1, cell - 2, cell - 2, cell * 0.25);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    });

    // 3. Gambar ular hijau dengan mata lucu
    drawSnake(cell, isDark);

    // 4. Gambar 3 apel (warna & tampilan SAMA PERSIS)
    apples.forEach((apple) => drawApple(apple, cell));
  }

  function drawSnake(cell, isDark) {
    // Badan dari ekor ke kepala
    for (let i = snake.length - 1; i >= 0; i--) {
      const seg = snake[i];
      const isHead = i === 0;
      const ratio = i / Math.max(1, snake.length - 1);
      const pad = isHead ? cell * 0.04 : cell * (0.09 + ratio * 0.1);
      const x = seg.x * cell + pad;
      const y = seg.y * cell + pad;
      const s = cell - pad * 2;

      if (isHead) {
        const grad = ctx.createRadialGradient(
          x + s * 0.35, y + s * 0.3, s * 0.1,
          x + s * 0.5, y + s * 0.5, s * 0.72
        );
        grad.addColorStop(0, isDark ? '#4ade80' : '#4ade80');
        grad.addColorStop(1, isDark ? '#16a34a' : '#15803d');
        ctx.fillStyle = grad;
        drawRoundedRect(x, y, s, s, s * 0.42);
        ctx.fill();

        drawSnakeFace(seg.x * cell + cell / 2, seg.y * cell + cell / 2, cell);
      } else {
        ctx.fillStyle = i % 2 === 0
          ? (isDark ? '#22c55e' : '#16a34a')
          : (isDark ? '#16a34a' : '#22c55e');
        drawRoundedRect(x, y, s, s, s * 0.36);
        ctx.fill();

        // Kilap tipis di badan
        ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
        drawRoundedRect(x + s * 0.18, y + s * 0.16, s * 0.35, s * 0.22, s * 0.12);
        ctx.fill();
      }
    }
  }

  function drawSnakeFace(cx, cy, cell) {
    const dx = currentDir.x;
    const dy = currentDir.y;
    const px = -dy;
    const py = dx;

    // Lidah merah mungil berkedip pelan
    if (Math.sin(pulsePhase * 2.2) > 0.72 && gameState === 'playing') {
      const tx = cx + dx * cell * 0.58;
      const ty = cy + dy * cell * 0.58;
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = Math.max(1.5, cell * 0.08);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx + dx * cell * 0.38, cy + dy * cell * 0.38);
      ctx.lineTo(tx, ty);
      ctx.stroke();
    }

    // Pipi merona mungil
    ctx.fillStyle = 'rgba(251, 113, 133, 0.55)';
    [-1, 1].forEach((side) => {
      ctx.beginPath();
      ctx.arc(
        cx + dx * cell * 0.05 + px * side * cell * 0.31,
        cy + dy * cell * 0.05 + py * side * cell * 0.31,
        cell * 0.09,
        0,
        Math.PI * 2
      );
      ctx.fill();
    });

    // Mata putih bulat besar + pupil menghadap arah gerak
    const eyeRadius = cell * 0.21;
    const pupilRadius = cell * 0.1;
    [-1, 1].forEach((side) => {
      const ex = cx + dx * cell * 0.14 + px * side * cell * 0.24;
      const ey = cy + dy * cell * 0.14 + py * side * cell * 0.24;

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(ex, ey, eyeRadius, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(ex + dx * eyeRadius * 0.34, ey + dy * eyeRadius * 0.34, pupilRadius, 0, Math.PI * 2);
      ctx.fill();

      // Kilau mata
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(
        ex + dx * eyeRadius * 0.2 - eyeRadius * 0.2,
        ey + dy * eyeRadius * 0.2 - eyeRadius * 0.25,
        pupilRadius * 0.38,
        0,
        Math.PI * 2
      );
      ctx.fill();
    });
  }

  function drawApple(apple, cell) {
    const rawCx = (apple.x + 0.5) * cell;
    const rawCy = (apple.y + 0.5) * cell;
    const pulse = 1 + Math.sin(pulsePhase) * 0.035;
    // Ukuran visual sedikit lebih besar dari 1 sel agar angka terbaca jelas dari jauh
    const radius = cell * 0.72 * pulse;

    // Pastikan gambar apel tidak terpotong di tepi canvas bila fallback ke sel tepi
    const cx = Math.max(radius + 2, Math.min(canvasLogicalSize - radius - 2, rawCx));
    const cy = Math.max(radius + 4, Math.min(canvasLogicalSize - radius - 2, rawCy));

    ctx.save();

    // Bayangan lembut
    ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
    ctx.beginPath();
    ctx.ellipse(cx, cy + radius * 0.85, radius * 0.72, radius * 0.24, 0, 0, Math.PI * 2);
    ctx.fill();

    // Tangkai cokelat
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = Math.max(2, cell * 0.13);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx, cy - radius * 0.65);
    ctx.quadraticCurveTo(cx + radius * 0.1, cy - radius * 1.15, cx + radius * 0.28, cy - radius * 1.2);
    ctx.stroke();

    // Daun hijau
    ctx.fillStyle = '#22c55e';
    ctx.beginPath();
    ctx.ellipse(cx - radius * 0.28, cy - radius * 0.96, radius * 0.34, radius * 0.16, -0.45, 0, Math.PI * 2);
    ctx.fill();

    // Badan apel merah (IDENTIK untuk jawaban benar maupun salah)
    const grad = ctx.createRadialGradient(
      cx - radius * 0.3, cy - radius * 0.32, radius * 0.12,
      cx, cy, radius * 1.05
    );
    grad.addColorStop(0, '#ff6b6b');
    grad.addColorStop(0.65, '#ef4444');
    grad.addColorStop(1, '#b91c1c');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.fill();

    // Outline putih tipis agar kontras terhadap latar gelap maupun terang
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.lineWidth = Math.max(1.5, cell * 0.08);
    ctx.stroke();

    // Kilap apel
    ctx.fillStyle = 'rgba(255, 255, 255, 0.34)';
    ctx.beginPath();
    ctx.ellipse(cx - radius * 0.38, cy - radius * 0.38, radius * 0.2, radius * 0.12, -0.6, 0, Math.PI * 2);
    ctx.fill();

    // Angka jawaban besar & jelas
    const label = String(apple.value);
    let fontSize = radius * 1.05;
    if (label.length === 2) fontSize = radius * 0.94;
    else if (label.length === 3) fontSize = radius * 0.78;
    else if (label.length >= 4) fontSize = radius * 0.62;

    ctx.font = `800 ${fontSize}px Poppins, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.lineWidth = Math.max(3, fontSize * 0.24);
    ctx.strokeStyle = '#7f1d1d';
    ctx.strokeText(label, cx, cy + 1);
    ctx.fillStyle = '#ffffff';
    ctx.fillText(label, cx, cy + 1);

    ctx.restore();
  }

  // ===== Event Listener UI & Kontrol =====
  tingkatButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      tingkatButtons.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      selectedTingkat = btn.dataset.tingkat;
    });
  });

  operasiButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      operasiButtons.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      selectedOperasi = btn.dataset.operasi;
    });
  });

  soundToggleBtn.addEventListener('click', () => {
    soundEnabled = !soundEnabled;
    writeStorage(STORAGE_KEYS.sound, soundEnabled ? 'on' : 'off');
    applySoundUI();
    if (soundEnabled) {
      SoundFX.unlock();
      SoundFX.correct();
    }
  });

  themeToggleBtn.addEventListener('click', () => {
    applyTheme(currentTheme === 'light' ? 'dark' : 'light');
  });

  startBtn.addEventListener('click', startGame);
  playAgainBtn.addEventListener('click', startGame);
  restartFromPauseBtn.addEventListener('click', startGame);

  backMenuBtn.addEventListener('click', returnToMenu);
  menuFromPauseBtn.addEventListener('click', returnToMenu);
  backToMenuBtn.addEventListener('click', returnToMenu);

  pauseBtn.addEventListener('click', togglePause);
  resumeBtn.addEventListener('click', togglePause);

  // Tombol arah di layar
  dpadButtons.forEach((btn) => {
    const handleDirInput = (e) => {
      e.preventDefault();
      SoundFX.unlock();
      const dirKey = btn.dataset.dir;
      if (DIRECTIONS[dirKey]) {
        queueDirection(DIRECTIONS[dirKey]);
      }
    };
    btn.addEventListener('pointerdown', handleDirInput);
  });

  // Kontrol keyboard (Panah, WASD, Spasi untuk Pause)
  window.addEventListener('keydown', (e) => {
    if (gameState !== 'playing' && gameState !== 'paused') return;
    const key = e.key.toLowerCase();

    if (e.code === 'Space') {
      e.preventDefault();
      togglePause();
      return;
    }

    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(key)) {
      e.preventDefault();
    }

    if (key === 'arrowup' || key === 'w') queueDirection(DIRECTIONS.UP);
    else if (key === 'arrowdown' || key === 's') queueDirection(DIRECTIONS.DOWN);
    else if (key === 'arrowleft' || key === 'a') queueDirection(DIRECTIONS.LEFT);
    else if (key === 'arrowright' || key === 'd') queueDirection(DIRECTIONS.RIGHT);
  });

  // Kontrol swipe di arena HP (cegah halaman ikut scroll)
  arenaWrapper.addEventListener(
    'touchstart',
    (e) => {
      if (gameState === 'playing') {
        e.preventDefault();
      }
      if (e.touches.length === 0) return;
      SoundFX.unlock();
      swipeStart = {
        x: e.touches[0].clientX,
        y: e.touches[0].clientY
      };
    },
    { passive: false }
  );

  arenaWrapper.addEventListener(
    'touchmove',
    (e) => {
      if (gameState === 'playing') {
        e.preventDefault();
      }
      if (!swipeStart || e.touches.length === 0 || gameState !== 'playing') return;
      const dx = e.touches[0].clientX - swipeStart.x;
      const dy = e.touches[0].clientY - swipeStart.y;
      const threshold = 20;

      if (Math.abs(dx) >= threshold || Math.abs(dy) >= threshold) {
        if (Math.abs(dx) > Math.abs(dy)) {
          queueDirection(dx > 0 ? DIRECTIONS.RIGHT : DIRECTIONS.LEFT);
        } else {
          queueDirection(dy > 0 ? DIRECTIONS.DOWN : DIRECTIONS.UP);
        }
        // Reset titik awal agar bisa belok beruntun dalam satu usapan panjang
        swipeStart = {
          x: e.touches[0].clientX,
          y: e.touches[0].clientY
        };
      }
    },
    { passive: false }
  );

  arenaWrapper.addEventListener('touchend', () => {
    swipeStart = null;
  });

  window.addEventListener('resize', () => {
    if (gameState !== 'menu') {
      resizeCanvas();
    }
  });

  // Inisialisasi awal saat halaman dibuka
  applyTheme(currentTheme);
  applySoundUI();
  updateMenuHighScores();
})();