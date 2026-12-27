(() => {
  'use strict';

  /* =========================================================
     Configuration & Constants
     ========================================================= */
  const STORAGE_KEYS = {
    save: 'sudoku_master_save_v1',
    stats: 'sudoku_master_stats_v1',
    prefs: 'sudoku_master_prefs_v1',
  };

  const MAX_MISTAKES = 3;
  const MAX_HINTS = 3;
  const MAX_UNDO_HISTORY = 200;
  const FULL_MASK = 0x3fe; // bits 1..9

  const DIFFICULTY_CONFIG = {
    easy: {
      key: 'easy',
      label: 'Mudah',
      clues: 40,
      baseScore: 1000,
      maxTimeBonus: 1000,
      parTime: 600,
      cellPoints: 25,
      mistakePenalty: 150,
      hintPenalty: 100,
    },
    medium: {
      key: 'medium',
      label: 'Sedang',
      clues: 32,
      baseScore: 2000,
      maxTimeBonus: 1500,
      parTime: 900,
      cellPoints: 40,
      mistakePenalty: 250,
      hintPenalty: 175,
    },
    hard: {
      key: 'hard',
      label: 'Sulit',
      clues: 26,
      baseScore: 3500,
      maxTimeBonus: 2500,
      parTime: 1500,
      cellPoints: 60,
      mistakePenalty: 400,
      hintPenalty: 250,
    },
    expert: {
      key: 'expert',
      label: 'Ahli',
      clues: 22,
      baseScore: 5000,
      maxTimeBonus: 4000,
      parTime: 2400,
      cellPoints: 80,
      mistakePenalty: 550,
      hintPenalty: 350,
    },
  };

  const ICONS = {
    soundOn: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 5L6 9H2v6h4l5 4V5zM15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    soundOff: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 5L6 9H2v6h4l5 4V5zM23 9l-6 6M17 9l6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    moon: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8z" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    sun: `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`,
    pause: `<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="4" width="4" height="16" rx="1" fill="currentColor"/><rect x="14" y="4" width="4" height="16" rx="1" fill="currentColor"/></svg>`,
    play: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4l13 8-13 8V4z" fill="currentColor"/></svg>`,
  };

  /* =========================================================
     Web Audio Synthesizer (Zero External Files)
     ========================================================= */
  const SoundEngine = {
    ctx: null,
    enabled: true,

    ensureCtx() {
      if (!this.enabled) return null;
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      if (!this.ctx) {
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    },

    tone({ freq, endFreq = null, duration = 0.08, type = 'sine', gain = 0.12, delay = 0, filterFreq = null }) {
      const ctx = this.ensureCtx();
      if (!ctx) return;
      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const amp = ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (endFreq !== null) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
      }

      amp.gain.setValueAtTime(0.0001, now);
      amp.gain.linearRampToValueAtTime(gain, now + 0.01);
      amp.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      if (filterFreq) {
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(filterFreq, now);
        osc.connect(filter);
        filter.connect(amp);
      } else {
        osc.connect(amp);
      }

      amp.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    },

    click() {
      this.tone({ freq: 520, endFreq: 360, duration: 0.045, type: 'sine', gain: 0.07 });
    },

    note() {
      this.tone({ freq: 720, endFreq: 640, duration: 0.038, type: 'triangle', gain: 0.05 });
    },

    erase() {
      this.tone({ freq: 340, endFreq: 210, duration: 0.06, type: 'triangle', gain: 0.06 });
    },

    correct() {
      this.tone({ freq: 587.33, endFreq: 659.25, duration: 0.085, type: 'sine', gain: 0.11, delay: 0 });
      this.tone({ freq: 880, duration: 0.14, type: 'triangle', gain: 0.1, delay: 0.06 });
    },

    hint() {
      this.tone({ freq: 659.25, duration: 0.09, type: 'sine', gain: 0.1, delay: 0 });
      this.tone({ freq: 987.77, duration: 0.11, type: 'sine', gain: 0.1, delay: 0.07 });
      this.tone({ freq: 1318.5, duration: 0.18, type: 'triangle', gain: 0.09, delay: 0.14 });
    },

    wrong() {
      this.tone({ freq: 195, endFreq: 130, duration: 0.19, type: 'sawtooth', gain: 0.11, filterFreq: 520 });
      this.tone({ freq: 150, endFreq: 105, duration: 0.18, type: 'square', gain: 0.05, delay: 0.05, filterFreq: 420 });
    },

    unitComplete() {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((freq, i) => {
        this.tone({ freq, duration: 0.16, type: 'triangle', gain: 0.1, delay: i * 0.065 });
      });
    },

    win() {
      const melody = [523.25, 659.25, 783.99, 1046.5, 1318.5];
      melody.forEach((freq, i) => {
        this.tone({ freq, duration: i === melody.length - 1 ? 0.45 : 0.16, type: 'triangle', gain: 0.11, delay: i * 0.085 });
      });
      this.tone({ freq: 523.25, duration: 0.5, type: 'sine', gain: 0.07, delay: 0.34 });
      this.tone({ freq: 659.25, duration: 0.5, type: 'sine', gain: 0.07, delay: 0.34 });
      this.tone({ freq: 783.99, duration: 0.5, type: 'sine', gain: 0.07, delay: 0.34 });
    },

    gameOver() {
      const notes = [329.63, 277.18, 220, 174.61];
      notes.forEach((freq, i) => {
        this.tone({ freq, duration: i === notes.length - 1 ? 0.38 : 0.19, type: 'sawtooth', gain: 0.08, delay: i * 0.12, filterFreq: 680 });
      });
    },
  };

  /* =========================================================
     Safe Storage Helpers
     ========================================================= */
  function readStorage(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function writeStorage(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Ignore quota / private browsing errors
    }
  }

  function removeStorage(key) {
    try {
      localStorage.removeItem(key);
    } catch {
      // Ignore
    }
  }

  /* =========================================================
     Grid Helpers & Sudoku Engine (Backtracking + Unique Solver)
     ========================================================= */
  function createEmptyGrid(fillValue = 0) {
    return Array.from({ length: 9 }, () => Array(9).fill(fillValue));
  }

  function cloneGrid(grid) {
    return grid.map((row) => row.slice());
  }

  function createEmptyNotes() {
    return Array.from({ length: 9 }, () => Array.from({ length: 9 }, () => []));
  }

  function shuffle(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  }

  function boxIndexOf(r, c) {
    return ((r / 3) | 0) * 3 + ((c / 3) | 0);
  }

  /**
   * 1. Generates a complete, valid, randomized 9x9 Sudoku board
   * using backtracking with shuffled candidates.
   */
  function generateFullBoard() {
    const grid = createEmptyGrid(0);
    const rows = new Int32Array(9);
    const cols = new Int32Array(9);
    const boxes = new Int32Array(9);

    function fill(pos) {
      if (pos === 81) return true;
      const r = (pos / 9) | 0;
      const c = pos % 9;
      const b = boxIndexOf(r, c);
      const candidates = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]);

      for (let i = 0; i < 9; i++) {
        const d = candidates[i];
        const bit = 1 << d;
        if ((rows[r] & bit) || (cols[c] & bit) || (boxes[b] & bit)) continue;

        grid[r][c] = d;
        rows[r] |= bit;
        cols[c] |= bit;
        boxes[b] |= bit;

        if (fill(pos + 1)) return true;

        grid[r][c] = 0;
        rows[r] ^= bit;
        cols[c] ^= bit;
        boxes[b] ^= bit;
      }
      return false;
    }

    fill(0);
    return grid;
  }

  /**
   * Counts Sudoku solutions up to `limit` using bitmask + MRV backtracking.
   * Returns 0, 1, >= limit, or -1 if node budget is exceeded (conservatively treated as non-unique).
   */
  function countSolutions(grid, limit = 2, maxNodes = 150000) {
    const rows = new Int32Array(9);
    const cols = new Int32Array(9);
    const boxes = new Int32Array(9);
    const empties = [];

    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        const val = grid[r][c];
        if (val === 0) {
          empties.push(r * 9 + c);
        } else {
          const bit = 1 << val;
          const b = boxIndexOf(r, c);
          if ((rows[r] & bit) || (cols[c] & bit) || (boxes[b] & bit)) {
            return 0;
          }
          rows[r] |= bit;
          cols[c] |= bit;
          boxes[b] |= bit;
        }
      }
    }

    const totalEmpty = empties.length;
    let solutions = 0;
    let nodes = 0;
    let aborted = false;

    function backtrack(depth) {
      if (solutions >= limit || aborted) return;
      nodes++;
      if (nodes > maxNodes) {
        aborted = true;
        return;
      }
      if (depth === totalEmpty) {
        solutions++;
        return;
      }

      // Minimum Remaining Values (MRV) cell selection
      let bestPos = -1;
      let bestCount = 10;
      let bestMask = 0;

      for (let i = depth; i < totalEmpty; i++) {
        const idx = empties[i];
        const r = (idx / 9) | 0;
        const c = idx % 9;
        const b = boxIndexOf(r, c);
        const mask = FULL_MASK & ~(rows[r] | cols[c] | boxes[b]);
        if (mask === 0) return;

        let m = mask;
        let cnt = 0;
        while (m) {
          m &= m - 1;
          cnt++;
        }

        if (cnt < bestCount) {
          bestCount = cnt;
          bestMask = mask;
          bestPos = i;
          if (cnt === 1) break;
        }
      }

      const cellIdx = empties[bestPos];
      empties[bestPos] = empties[depth];
      empties[depth] = cellIdx;

      const r = (cellIdx / 9) | 0;
      const c = cellIdx % 9;
      const b = boxIndexOf(r, c);

      let m = bestMask;
      while (m && solutions < limit && !aborted) {
        const bit = m & -m;
        m -= bit;

        rows[r] |= bit;
        cols[c] |= bit;
        boxes[b] |= bit;

        backtrack(depth + 1);

        rows[r] ^= bit;
        cols[c] ^= bit;
        boxes[b] ^= bit;
      }

      empties[depth] = empties[bestPos];
      empties[bestPos] = cellIdx;
    }

    backtrack(0);
    return aborted ? -1 : solutions;
  }

  /**
   * 2. Removes digits one by one while re-verifying uniqueness (exact 1 solution)
   * on EVERY removal. Restores the digit immediately if uniqueness breaks.
   */
  async function generateUniquePuzzleAsync(targetClues, token) {
    const yieldFrame = () => new Promise((resolve) => setTimeout(resolve, 0));
    const maxDigTries = targetClues <= 24 ? 10 : 3;

    while (token === generationToken) {
      const solution = generateFullBoard();
      const puzzle = cloneGrid(solution);
      let clues = 81;
      const removed = [];
      const order = shuffle(Array.from({ length: 81 }, (_, i) => i));

      // Initial greedy removal pass
      for (const idx of order) {
        const r = (idx / 9) | 0;
        const c = idx % 9;
        const backup = puzzle[r][c];
        puzzle[r][c] = 0;

        if (countSolutions(puzzle, 2, 150000) === 1) {
          clues--;
          removed.push(idx);
          if (clues === targetClues) {
            return { puzzle, solution };
          }
        } else {
          puzzle[r][c] = backup;
        }
      }

      // Escaping local minima for harder levels (still checking uniqueness on every removal)
      for (let dig = 0; dig < maxDigTries && clues > targetClues; dig++) {
        if (token !== generationToken) return null;
        if (removed.length < 3) break;

        const restoredSet = new Set();
        for (let k = 0; k < 3; k++) {
          const pickPos = Math.floor(Math.random() * removed.length);
          const cellIdx = removed.splice(pickPos, 1)[0];
          const rr = (cellIdx / 9) | 0;
          const cc = cellIdx % 9;
          puzzle[rr][cc] = solution[rr][cc];
          clues++;
          restoredSet.add(cellIdx);
        }

        const otherFilled = [];
        const justRestored = [];
        for (let i = 0; i < 81; i++) {
          const rr = (i / 9) | 0;
          const cc = i % 9;
          if (puzzle[rr][cc] !== 0) {
            if (restoredSet.has(i)) justRestored.push(i);
            else otherFilled.push(i);
          }
        }
        const candidates = shuffle(otherFilled).concat(shuffle(justRestored));

        for (const idx of candidates) {
          const r = (idx / 9) | 0;
          const c = idx % 9;
          const backup = puzzle[r][c];
          puzzle[r][c] = 0;

          if (countSolutions(puzzle, 2, 150000) === 1) {
            clues--;
            removed.push(idx);
            if (clues === targetClues) {
              return { puzzle, solution };
            }
          } else {
            puzzle[r][c] = backup;
          }
        }
      }

      await yieldFrame();
    }

    return null;
  }

  /* =========================================================
     Application State
     ========================================================= */
  let prefs = loadPrefs();
  let stats = loadStats();
  let selectedMenuDifficulty = 'easy';
  let generationToken = 0;
  let timerInterval = null;
  let gameOverTimeout = null;
  let toastTimeout = null;
  let resetStatsTimer = null;
  let resetStatsArmed = false;

  let game = null; // Active game state object
  let selectedCell = null; // { r, c } | null
  let notesMode = false;
  let isPaused = false;
  let gameStatus = 'menu'; // 'menu' | 'playing' | 'gameover-pending' | 'gameover' | 'won'
  let currentScreen = 'start'; // 'start' | 'game'

  // DOM References
  const dom = {
    btnHome: document.getElementById('btn-home'),
    btnStats: document.getElementById('btn-stats'),
    btnSound: document.getElementById('btn-sound'),
    btnTheme: document.getElementById('btn-theme'),

    screenStart: document.getElementById('screen-start'),
    savedGameCard: document.getElementById('saved-game-card'),
    savedGameInfo: document.getElementById('saved-game-info'),
    btnContinue: document.getElementById('btn-continue'),
    btnNewFromSaved: document.getElementById('btn-new-from-saved'),
    difficultyGrid: document.getElementById('difficulty-grid'),
    btnPlay: document.getElementById('btn-play'),

    statStartPlayed: document.getElementById('stat-start-played'),
    statStartWon: document.getElementById('stat-start-won'),
    statStartBest: {
      easy: document.getElementById('stat-start-best-easy'),
      medium: document.getElementById('stat-start-best-medium'),
      hard: document.getElementById('stat-start-best-hard'),
      expert: document.getElementById('stat-start-best-expert'),
    },

    screenGame: document.getElementById('screen-game'),
    hudDifficulty: document.getElementById('hud-difficulty'),
    hudMistakes: document.getElementById('hud-mistakes'),
    hudHints: document.getElementById('hud-hints'),
    hudScore: document.getElementById('hud-score'),
    hudTimer: document.getElementById('hud-timer'),
    btnPause: document.getElementById('btn-pause'),

    boardWrapper: document.getElementById('board-wrapper'),
    board: document.getElementById('board'),
    pauseOverlay: document.getElementById('pause-overlay'),
    btnResume: document.getElementById('btn-resume'),

    btnUndo: document.getElementById('btn-undo'),
    btnErase: document.getElementById('btn-erase'),
    btnNotes: document.getElementById('btn-notes'),
    notesBadge: document.getElementById('notes-badge'),
    btnHint: document.getElementById('btn-hint'),
    hintBadge: document.getElementById('hint-badge'),
    keypad: document.getElementById('keypad'),

    modalWin: document.getElementById('modal-win'),
    winBadgeRecord: document.getElementById('win-badge-record'),
    winDiff: document.getElementById('win-diff'),
    winTime: document.getElementById('win-time'),
    winMistakes: document.getElementById('win-mistakes'),
    winHints: document.getElementById('win-hints'),
    winScore: document.getElementById('win-score'),
    winBreakdown: document.getElementById('win-breakdown'),
    btnPlayAgain: document.getElementById('btn-play-again'),
    btnChangeDiff: document.getElementById('btn-change-diff'),

    modalGameOver: document.getElementById('modal-gameover'),
    overDiff: document.getElementById('over-diff'),
    overTime: document.getElementById('over-time'),
    overScore: document.getElementById('over-score'),
    btnRetrySame: document.getElementById('btn-retry-same'),
    btnNewPuzzle: document.getElementById('btn-new-puzzle'),

    modalStats: document.getElementById('modal-stats'),
    btnCloseStats: document.getElementById('btn-close-stats'),
    statsPlayed: document.getElementById('stats-played'),
    statsWon: document.getElementById('stats-won'),
    statsWinrate: document.getElementById('stats-winrate'),
    statsBest: {
      easy: document.getElementById('stats-best-easy'),
      medium: document.getElementById('stats-best-medium'),
      hard: document.getElementById('stats-best-hard'),
      expert: document.getElementById('stats-best-expert'),
    },
    btnResetStats: document.getElementById('btn-reset-stats'),

    loadingOverlay: document.getElementById('loading-overlay'),
    loadingText: document.getElementById('loading-text'),
    confettiCanvas: document.getElementById('confetti-canvas'),
    toast: document.getElementById('toast'),
  };

  // Pre-built DOM cell matrices for flicker-free updates & intact CSS animations
  const cellRefs = Array.from({ length: 9 }, () => Array(9).fill(null));
  const keyRefs = [];

  /* =========================================================
     Preferences & Stats Persistence
     ========================================================= */
  function loadPrefs() {
    const prefersDark =
      window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    const saved = readStorage(STORAGE_KEYS.prefs, null);
    return {
      theme: saved && (saved.theme === 'dark' || saved.theme === 'light')
        ? saved.theme
        : prefersDark ? 'dark' : 'light',
      sound: saved && typeof saved.sound === 'boolean' ? saved.sound : true,
    };
  }

  function savePrefs() {
    writeStorage(STORAGE_KEYS.prefs, prefs);
  }

  function loadStats() {
    const saved = readStorage(STORAGE_KEYS.stats, null);
    const base = {
      totalPlayed: 0,
      totalWon: 0,
      bestTimes: { easy: null, medium: null, hard: null, expert: null },
    };
    if (!saved || typeof saved !== 'object') return base;
    return {
      totalPlayed: Number.isFinite(saved.totalPlayed) ? saved.totalPlayed : 0,
      totalWon: Number.isFinite(saved.totalWon) ? saved.totalWon : 0,
      bestTimes: {
        easy: Number.isFinite(saved.bestTimes?.easy) ? saved.bestTimes.easy : null,
        medium: Number.isFinite(saved.bestTimes?.medium) ? saved.bestTimes.medium : null,
        hard: Number.isFinite(saved.bestTimes?.hard) ? saved.bestTimes.hard : null,
        expert: Number.isFinite(saved.bestTimes?.expert) ? saved.bestTimes.expert : null,
      },
    };
  }

  function saveStats() {
    writeStorage(STORAGE_KEYS.stats, stats);
  }

  function isValid9x9(arr) {
    return Array.isArray(arr) && arr.length === 9 && arr.every((row) => Array.isArray(row) && row.length === 9);
  }

  function loadSavedGame() {
    const saved = readStorage(STORAGE_KEYS.save, null);
    if (!saved || typeof saved !== 'object') return null;
    if (!DIFFICULTY_CONFIG[saved.difficulty]) return null;
    if (
      !isValid9x9(saved.initialPuzzle) ||
      !isValid9x9(saved.solution) ||
      !isValid9x9(saved.board) ||
      !isValid9x9(saved.given) ||
      !isValid9x9(saved.hinted) ||
      !isValid9x9(saved.wrong) ||
      !isValid9x9(saved.notes)
    ) {
      return null;
    }
    if (!Number.isFinite(saved.mistakes) || saved.mistakes >= MAX_MISTAKES) return null;

    return {
      difficulty: saved.difficulty,
      initialPuzzle: cloneGrid(saved.initialPuzzle),
      solution: cloneGrid(saved.solution),
      board: cloneGrid(saved.board),
      given: cloneGrid(saved.given),
      hinted: cloneGrid(saved.hinted),
      wrong: cloneGrid(saved.wrong),
      notes: saved.notes.map((row) => row.map((list) => (Array.isArray(list) ? list.filter((n) => n >= 1 && n <= 9) : []))),
      elapsed: Number.isFinite(saved.elapsed) ? Math.max(0, Math.floor(saved.elapsed)) : 0,
      mistakes: Math.max(0, Math.min(MAX_MISTAKES - 1, Math.floor(saved.mistakes))),
      hintsUsed: Number.isFinite(saved.hintsUsed) ? Math.max(0, Math.min(MAX_HINTS, Math.floor(saved.hintsUsed))) : 0,
      undoStack: Array.isArray(saved.undoStack) ? saved.undoStack.slice(-MAX_UNDO_HISTORY) : [],
    };
  }

  function saveActiveGame() {
    if (!game || gameStatus !== 'playing') return;
    writeStorage(STORAGE_KEYS.save, game);
  }

  /* =========================================================
     Formatting & Scoring
     ========================================================= */
  function formatTime(totalSeconds) {
    const s = Math.max(0, Math.floor(totalSeconds));
    const hrs = Math.floor(s / 3600);
    const mins = Math.floor((s % 3600) / 60);
    const secs = s % 60;
    const mm = String(mins).padStart(2, '0');
    const ss = String(secs).padStart(2, '0');
    return hrs > 0 ? `${hrs}:${mm}:${ss}` : `${mm}:${ss}`;
  }

  function calculateScoreDetails(state, isCompleted = false) {
    const cfg = DIFFICULTY_CONFIG[state.difficulty];
    let correctPlayerCells = 0;

    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        if (
          state.board[r][c] === state.solution[r][c] &&
          !state.given[r][c] &&
          !state.hinted[r][c]
        ) {
          correctPlayerCells++;
        }
      }
    }

    const base = isCompleted ? cfg.baseScore : 0;
    const cellScore = correctPlayerCells * cfg.cellPoints;
    // Strictly decreases as elapsed time grows: faster finish always yields higher score
    const speedBonus = isCompleted
      ? Math.round(cfg.maxTimeBonus * (cfg.parTime / (cfg.parTime + state.elapsed)))
      : 0;
    const mistakePenalty = state.mistakes * cfg.mistakePenalty;
    const hintPenalty = state.hintsUsed * cfg.hintPenalty;
    const total = Math.max(0, base + cellScore + speedBonus - mistakePenalty - hintPenalty);

    return { total, base, cellScore, speedBonus, mistakePenalty, hintPenalty };
  }

  function getRemainingDigitCounts() {
    const used = Array(10).fill(0);
    if (game) {
      for (let r = 0; r < 9; r++) {
        for (let c = 0; c < 9; c++) {
          const val = game.board[r][c];
          if (val >= 1 && val <= 9 && val === game.solution[r][c]) {
            used[val]++;
          }
        }
      }
    }
    const remaining = Array(10).fill(9);
    for (let d = 1; d <= 9; d++) {
      remaining[d] = Math.max(0, 9 - used[d]);
    }
    return remaining;
  }

  /* =========================================================
     UI Initialization (Board & Keypad created once)
     ========================================================= */
  function buildBoardDOM() {
    const frag = document.createDocumentFragment();
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        const cell = document.createElement('div');
        cell.className = 'cell';
        cell.dataset.r = String(r);
        cell.dataset.c = String(c);
        cell.setAttribute('role', 'gridcell');

        const valueEl = document.createElement('span');
        valueEl.className = 'cell-value hidden-layer';

        const notesEl = document.createElement('div');
        notesEl.className = 'cell-notes hidden-layer';
        const noteSpans = [];
        for (let n = 1; n <= 9; n++) {
          const ns = document.createElement('span');
          ns.className = 'note-num';
          ns.textContent = String(n);
          notesEl.appendChild(ns);
          noteSpans.push(ns);
        }

        cell.appendChild(valueEl);
        cell.appendChild(notesEl);
        frag.appendChild(cell);
        cellRefs[r][c] = { cell, valueEl, notesEl, noteSpans };
      }
    }
    dom.board.appendChild(frag);
  }

  function buildKeypadDOM() {
    const frag = document.createDocumentFragment();
    for (let d = 1; d <= 9; d++) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'key-btn';
      btn.dataset.digit = String(d);

      const digitSpan = document.createElement('span');
      digitSpan.className = 'key-digit';
      digitSpan.textContent = String(d);

      const remSpan = document.createElement('span');
      remSpan.className = 'key-rem';
      remSpan.textContent = '9';

      btn.appendChild(digitSpan);
      btn.appendChild(remSpan);
      frag.appendChild(btn);
      keyRefs[d] = { btn, remSpan };
    }
    dom.keypad.appendChild(frag);
  }

  function applyTheme() {
    document.documentElement.setAttribute('data-theme', prefs.theme);
    const isDark = prefs.theme === 'dark';
    dom.btnTheme.innerHTML = isDark ? ICONS.sun : ICONS.moon;
    dom.btnTheme.setAttribute('aria-label', isDark ? 'Ganti ke Mode Terang' : 'Ganti ke Mode Gelap');
    dom.btnTheme.title = isDark ? 'Mode Terang' : 'Mode Gelap';
  }

  function applySoundUI() {
    SoundEngine.enabled = prefs.sound;
    dom.btnSound.innerHTML = prefs.sound ? ICONS.soundOn : ICONS.soundOff;
    dom.btnSound.setAttribute('aria-label', prefs.sound ? 'Suara On' : 'Suara Off');
    dom.btnSound.setAttribute('aria-pressed', String(prefs.sound));
    dom.btnSound.title = prefs.sound ? 'Suara On' : 'Suara Off';
  }

  function showToast(message) {
    dom.toast.textContent = message;
    dom.toast.classList.remove('hidden');
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
      dom.toast.classList.add('hidden');
    }, 2200);
  }

  function setLoading(visible, text = 'Menyusun soal unik...') {
    dom.loadingText.textContent = text;
    dom.loadingOverlay.classList.toggle('hidden', !visible);
  }

  /* =========================================================
     Rendering Functions
     ========================================================= */
  function renderStatsUI() {
    dom.statStartPlayed.textContent = String(stats.totalPlayed);
    dom.statStartWon.textContent = String(stats.totalWon);
    dom.statsPlayed.textContent = String(stats.totalPlayed);
    dom.statsWon.textContent = String(stats.totalWon);

    const rate = stats.totalPlayed > 0
      ? Math.round((stats.totalWon / stats.totalPlayed) * 100)
      : 0;
    dom.statsWinrate.textContent = `${rate}%`;

    ['easy', 'medium', 'hard', 'expert'].forEach((diff) => {
      const best = stats.bestTimes[diff];
      const text = best !== null ? formatTime(best) : '--:--';
      dom.statStartBest[diff].textContent = text;
      dom.statsBest[diff].textContent = text;
    });
  }

  function refreshSavedGameCard() {
    const saved = loadSavedGame();
    if (!saved) {
      dom.savedGameCard.classList.add('hidden');
      return;
    }
    const label = DIFFICULTY_CONFIG[saved.difficulty].label;
    dom.savedGameInfo.textContent = `${label} • ${formatTime(saved.elapsed)} • Salah ${saved.mistakes}/${MAX_MISTAKES}`;
    dom.savedGameCard.classList.remove('hidden');
  }

  function renderDifficultySelection() {
    dom.difficultyGrid.querySelectorAll('.diff-card').forEach((card) => {
      const isActive = card.dataset.diff === selectedMenuDifficulty;
      card.classList.toggle('active', isActive);
      card.setAttribute('aria-checked', String(isActive));
    });
  }

  function renderHUD() {
    if (!game) return;
    const cfg = DIFFICULTY_CONFIG[game.difficulty];
    const hintsLeft = MAX_HINTS - game.hintsUsed;
    const score = calculateScoreDetails(game, gameStatus === 'won').total;

    dom.hudDifficulty.textContent = cfg.label;
    dom.hudMistakes.textContent = `${game.mistakes}/${MAX_MISTAKES}`;
    dom.hudHints.textContent = `${hintsLeft}/${MAX_HINTS}`;
    dom.hudScore.textContent = score.toLocaleString('id-ID');
    dom.hudTimer.textContent = formatTime(game.elapsed);

    dom.btnPause.innerHTML = isPaused ? ICONS.play : ICONS.pause;
    dom.btnPause.setAttribute('aria-label', isPaused ? 'Lanjutkan permainan' : 'Jeda permainan');

    dom.btnUndo.disabled = isPaused || gameStatus !== 'playing' || game.undoStack.length === 0;
    dom.btnErase.disabled = isPaused || gameStatus !== 'playing';
    dom.btnNotes.disabled = isPaused || gameStatus !== 'playing';
    dom.btnHint.disabled = isPaused || gameStatus !== 'playing' || hintsLeft <= 0;

    dom.btnNotes.classList.toggle('active', notesMode);
    dom.btnNotes.setAttribute('aria-pressed', String(notesMode));
    dom.notesBadge.textContent = notesMode ? 'ON' : 'OFF';
    dom.hintBadge.textContent = String(hintsLeft);
  }

  function renderKeypad() {
    const remaining = getRemainingDigitCounts();
    for (let d = 1; d <= 9; d++) {
      const ref = keyRefs[d];
      const rem = remaining[d];
      ref.remSpan.textContent = rem > 0 ? String(rem) : '0';
      ref.btn.disabled = isPaused || gameStatus !== 'playing' || rem === 0;
      ref.btn.classList.toggle('notes-active', notesMode);
      ref.btn.setAttribute('aria-label', rem > 0 ? `Angka ${d}, sisa ${rem}` : `Angka ${d}, sudah lengkap`);
    }
  }

  function renderBoard() {
    if (!game) return;
    const sr = selectedCell ? selectedCell.r : -1;
    const sc = selectedCell ? selectedCell.c : -1;
    const sBox = selectedCell ? boxIndexOf(sr, sc) : -1;
    const selectedVal = selectedCell ? game.board[sr][sc] : 0;

    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        const ref = cellRefs[r][c];
        const val = game.board[r][c];
        const isSelected = r === sr && c === sc;
        const isRelated =
          selectedCell !== null &&
          !isSelected &&
          (r === sr || c === sc || boxIndexOf(r, c) === sBox);
        const isSameNumber = selectedVal !== 0 && !isSelected && val === selectedVal;

        const isGiven = game.given[r][c];
        const isHint = game.hinted[r][c];
        const isWrong = game.wrong[r][c];
        const isUserCorrect = val !== 0 && !isGiven && !isHint && !isWrong;

        ref.cell.classList.toggle('selected', isSelected);
        ref.cell.classList.toggle('related', isRelated);
        ref.cell.classList.toggle('same-number', isSameNumber);
        ref.cell.classList.toggle('given', isGiven);
        ref.cell.classList.toggle('hint', isHint);
        ref.cell.classList.toggle('wrong', isWrong);
        ref.cell.classList.toggle('user-correct', isUserCorrect);

        if (val !== 0) {
          ref.valueEl.textContent = String(val);
          ref.valueEl.classList.remove('hidden-layer');
          ref.notesEl.classList.add('hidden-layer');
          ref.cell.setAttribute('aria-label', `Baris ${r + 1} Kolom ${c + 1}, angka ${val}${isGiven ? ' petunjuk awal' : ''}`);
        } else {
          ref.valueEl.classList.add('hidden-layer');
          const cellNotes = game.notes[r][c];
          if (cellNotes.length > 0) {
            ref.notesEl.classList.remove('hidden-layer');
            for (let n = 1; n <= 9; n++) {
              const ns = ref.noteSpans[n - 1];
              const has = cellNotes.includes(n);
              ns.classList.toggle('visible', has);
              ns.classList.toggle('note-match', has && selectedVal === n);
            }
          } else {
            ref.notesEl.classList.add('hidden-layer');
          }
          ref.cell.setAttribute('aria-label', `Baris ${r + 1} Kolom ${c + 1}, kosong`);
        }
      }
    }
  }

  function renderAllGame() {
    dom.boardWrapper.classList.toggle('is-paused', isPaused);
    dom.pauseOverlay.classList.toggle('hidden', !isPaused);
    renderBoard();
    renderHUD();
    renderKeypad();
  }

  function triggerCellAnimation(r, c, className) {
    const el = cellRefs[r][c].cell;
    el.classList.remove(className);
    void el.offsetWidth;
    el.classList.add(className);
  }

  function getCompletedUnitCells(r, c) {
    const cells = new Map();
    const addCell = (rr, cc) => cells.set(`${rr},${cc}`, { r: rr, c: cc });

    // Check row r
    let rowDone = true;
    for (let cc = 0; cc < 9; cc++) {
      if (game.board[r][cc] !== game.solution[r][cc]) {
        rowDone = false;
        break;
      }
    }
    if (rowDone) {
      for (let cc = 0; cc < 9; cc++) addCell(r, cc);
    }

    // Check column c
    let colDone = true;
    for (let rr = 0; rr < 9; rr++) {
      if (game.board[rr][c] !== game.solution[rr][c]) {
        colDone = false;
        break;
      }
    }
    if (colDone) {
      for (let rr = 0; rr < 9; rr++) addCell(rr, c);
    }

    // Check 3x3 box
    const br = ((r / 3) | 0) * 3;
    const bc = ((c / 3) | 0) * 3;
    let boxDone = true;
    for (let dr = 0; dr < 3; dr++) {
      for (let dc = 0; dc < 3; dc++) {
        if (game.board[br + dr][bc + dc] !== game.solution[br + dr][bc + dc]) {
          boxDone = false;
          break;
        }
      }
      if (!boxDone) break;
    }
    if (boxDone) {
      for (let dr = 0; dr < 3; dr++) {
        for (let dc = 0; dc < 3; dc++) {
          addCell(br + dr, bc + dc);
        }
      }
    }

    return Array.from(cells.values());
  }

  function flashCompletedCells(list) {
    list.forEach(({ r, c }, idx) => {
      const el = cellRefs[r][c].cell;
      el.classList.remove('unit-flash');
      el.style.animationDelay = `${(idx % 9) * 28}ms`;
      void el.offsetWidth;
      el.classList.add('unit-flash');
      setTimeout(() => {
        el.classList.remove('unit-flash');
        el.style.animationDelay = '';
      }, 950);
    });
  }

  function isBoardComplete() {
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        if (game.board[r][c] !== game.solution[r][c]) return false;
      }
    }
    return true;
  }

  /* =========================================================
     Screen & Timer Management
     ========================================================= */
  function hideAllModals() {
    dom.modalWin.classList.add('hidden');
    dom.modalGameOver.classList.add('hidden');
    dom.modalStats.classList.add('hidden');
  }

  function showStartScreen() {
    generationToken++;
    setLoading(false);
    stopTimer();
    stopConfetti();
    clearTimeout(gameOverTimeout);
    hideAllModals();

    if (game && gameStatus === 'playing') {
      saveActiveGame();
    }

    currentScreen = 'start';
    gameStatus = 'menu';
    isPaused = false;
    dom.screenStart.classList.remove('hidden');
    dom.screenGame.classList.add('hidden');
    dom.btnHome.classList.add('hidden');

    renderDifficultySelection();
    renderStatsUI();
    refreshSavedGameCard();
  }

  function showGameScreen() {
    hideAllModals();
    currentScreen = 'game';
    dom.screenStart.classList.add('hidden');
    dom.screenGame.classList.remove('hidden');
    dom.btnHome.classList.remove('hidden');
    renderAllGame();
  }

  function startTimer() {
    stopTimer();
    timerInterval = setInterval(() => {
      if (!game || currentScreen !== 'game' || gameStatus !== 'playing' || isPaused) return;
      game.elapsed++;
      dom.hudTimer.textContent = formatTime(game.elapsed);
      if (game.elapsed % 5 === 0) {
        saveActiveGame();
      }
    }, 1000);
  }

  function stopTimer() {
    if (timerInterval !== null) {
      clearInterval(timerInterval);
      timerInterval = null;
    }
  }

  function togglePause(forcePause = null) {
    if (!game || currentScreen !== 'game' || gameStatus !== 'playing') return;
    const next = forcePause !== null ? forcePause : !isPaused;
    if (next === isPaused) return;
    isPaused = next;
    SoundEngine.click();
    renderAllGame();
    saveActiveGame();
  }

  /* =========================================================
     Game Lifecycle
     ========================================================= */
  function createGameStateFromPuzzle(difficulty, puzzle, solution) {
    const given = createEmptyGrid(false);
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        given[r][c] = puzzle[r][c] !== 0;
      }
    }
    return {
      difficulty,
      initialPuzzle: cloneGrid(puzzle),
      solution: cloneGrid(solution),
      board: cloneGrid(puzzle),
      given,
      hinted: createEmptyGrid(false),
      wrong: createEmptyGrid(false),
      notes: createEmptyNotes(),
      elapsed: 0,
      mistakes: 0,
      hintsUsed: 0,
      undoStack: [],
    };
  }

  function findFirstEmptyCell(board) {
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        if (board[r][c] === 0) return { r, c };
      }
    }
    return null;
  }

  async function startNewGame(difficulty) {
    const cfg = DIFFICULTY_CONFIG[difficulty] || DIFFICULTY_CONFIG.easy;
    const token = ++generationToken;
    stopTimer();
    stopConfetti();
    clearTimeout(gameOverTimeout);
    hideAllModals();

    setLoading(true, `Menyusun soal ${cfg.label} (${cfg.clues} angka)...`);

    // Allow browser to paint loading overlay before solver starts
    await new Promise((resolve) => setTimeout(resolve, 25));

    const result = await generateUniquePuzzleAsync(cfg.clues, token);
    if (!result || token !== generationToken) return;

    setLoading(false);

    game = createGameStateFromPuzzle(cfg.key, result.puzzle, result.solution);
    selectedCell = findFirstEmptyCell(game.board);
    notesMode = false;
    isPaused = false;
    gameStatus = 'playing';

    stats.totalPlayed++;
    saveStats();
    saveActiveGame();
    renderStatsUI();

    showGameScreen();
    startTimer();
  }

  function retrySamePuzzle() {
    if (!game) return;
    stopTimer();
    stopConfetti();
    clearTimeout(gameOverTimeout);
    hideAllModals();

    game = createGameStateFromPuzzle(game.difficulty, game.initialPuzzle, game.solution);
    selectedCell = findFirstEmptyCell(game.board);
    notesMode = false;
    isPaused = false;
    gameStatus = 'playing';

    stats.totalPlayed++;
    saveStats();
    saveActiveGame();
    renderStatsUI();

    showGameScreen();
    startTimer();
  }

  function continueSavedGame() {
    const saved = loadSavedGame();
    if (!saved) {
      refreshSavedGameCard();
      return;
    }
    stopConfetti();
    clearTimeout(gameOverTimeout);

    game = saved;
    selectedCell = findFirstEmptyCell(game.board);
    notesMode = false;
    isPaused = false;
    gameStatus = 'playing';

    showGameScreen();
    startTimer();
  }

  function handleWin() {
    gameStatus = 'won';
    stopTimer();
    removeStorage(STORAGE_KEYS.save);

    const cfg = DIFFICULTY_CONFIG[game.difficulty];
    const details = calculateScoreDetails(game, true);

    stats.totalWon++;
    const prevBest = stats.bestTimes[game.difficulty];
    const isNewRecord = prevBest === null || game.elapsed < prevBest;
    if (isNewRecord) {
      stats.bestTimes[game.difficulty] = game.elapsed;
    }
    saveStats();
    renderStatsUI();
    renderHUD();
    renderKeypad();

    dom.winBadgeRecord.classList.toggle('hidden', !isNewRecord);
    dom.winDiff.textContent = cfg.label;
    dom.winTime.textContent = formatTime(game.elapsed);
    dom.winMistakes.textContent = `${game.mistakes}/${MAX_MISTAKES}`;
    dom.winHints.textContent = `${game.hintsUsed}/${MAX_HINTS}`;
    dom.winScore.textContent = details.total.toLocaleString('id-ID');

    const penParts = [];
    if (details.mistakePenalty > 0) penParts.push(`-${details.mistakePenalty.toLocaleString('id-ID')} salah`);
    if (details.hintPenalty > 0) penParts.push(`-${details.hintPenalty.toLocaleString('id-ID')} petunjuk`);
    const penText = penParts.length > 0 ? ` • Penalti ${penParts.join(', ')}` : '';
    dom.winBreakdown.textContent =
      `Dasar +${details.base.toLocaleString('id-ID')} • Sel Benar +${details.cellScore.toLocaleString('id-ID')} • Bonus Waktu +${details.speedBonus.toLocaleString('id-ID')}${penText}`;

    SoundEngine.win();
    launchConfetti();
    dom.modalWin.classList.remove('hidden');
  }

  function triggerGameOver() {
    gameStatus = 'gameover-pending';
    stopTimer();
    removeStorage(STORAGE_KEYS.save);
    renderHUD();
    renderKeypad();

    gameOverTimeout = setTimeout(() => {
      gameStatus = 'gameover';
      const cfg = DIFFICULTY_CONFIG[game.difficulty];
      const score = calculateScoreDetails(game, false).total;

      dom.overDiff.textContent = cfg.label;
      dom.overTime.textContent = formatTime(game.elapsed);
      dom.overScore.textContent = score.toLocaleString('id-ID');

      SoundEngine.gameOver();
      dom.modalGameOver.classList.remove('hidden');
    }, 520);
  }

  /* =========================================================
     Core Gameplay Actions
     ========================================================= */
  function pushUndoEntry(changes) {
    if (!changes || changes.length === 0) return;
    game.undoStack.push({ changes });
    if (game.undoStack.length > MAX_UNDO_HISTORY) {
      game.undoStack.shift();
    }
  }

  function collectPeerNoteCleanups(r, c, digit) {
    const cleanups = [];
    const seen = new Set();
    const br = ((r / 3) | 0) * 3;
    const bc = ((c / 3) | 0) * 3;

    const visit = (rr, cc) => {
      if (rr === r && cc === c) return;
      const key = `${rr},${cc}`;
      if (seen.has(key)) return;
      seen.add(key);

      const list = game.notes[rr][cc];
      if (game.board[rr][cc] === 0 && list.includes(digit)) {
        const prevNotes = list.slice();
        const nextNotes = list.filter((n) => n !== digit);
        game.notes[rr][cc] = nextNotes;
        cleanups.push({
          r: rr,
          c: cc,
          prevVal: 0,
          prevWrong: false,
          prevNotes,
          nextVal: 0,
          nextWrong: false,
          nextNotes,
        });
      }
    };

    for (let i = 0; i < 9; i++) {
      visit(r, i);
      visit(i, c);
    }
    for (let dr = 0; dr < 3; dr++) {
      for (let dc = 0; dc < 3; dc++) {
        visit(br + dr, bc + dc);
      }
    }

    return cleanups;
  }

  function handleSelectCell(r, c) {
    if (!game || currentScreen !== 'game' || isPaused || gameStatus !== 'playing') return;
    selectedCell = { r, c };
    SoundEngine.click();
    renderBoard();
  }

  function handleInputDigit(digit) {
    if (!game || currentScreen !== 'game' || isPaused || gameStatus !== 'playing') return;
    if (!selectedCell) {
      showToast('Pilih kotak kosong terlebih dahulu.');
      return;
    }

    const remaining = getRemainingDigitCounts();
    if (remaining[digit] === 0) return;

    const { r, c } = selectedCell;
    if (game.given[r][c] || game.hinted[r][c]) {
      showToast('Angka ini tidak dapat diubah.');
      return;
    }

    // Protect already-correct blue cells from accidental overwrite (player can Erase first)
    if (game.board[r][c] === game.solution[r][c]) {
      return;
    }

    const prevVal = game.board[r][c];
    const prevWrong = game.wrong[r][c];
    const prevNotes = game.notes[r][c].slice();

    // Notes / Pencil mode
    if (notesMode) {
      let nextNotes = prevNotes.slice();
      if (nextNotes.includes(digit)) {
        nextNotes = nextNotes.filter((n) => n !== digit);
      } else {
        nextNotes.push(digit);
        nextNotes.sort((a, b) => a - b);
      }

      game.board[r][c] = 0;
      game.wrong[r][c] = false;
      game.notes[r][c] = nextNotes;

      pushUndoEntry([
        { r, c, prevVal, prevWrong, prevNotes, nextVal: 0, nextWrong: false, nextNotes: nextNotes.slice() },
      ]);
      SoundEngine.note();
      renderAllGame();
      saveActiveGame();
      return;
    }

    // Do not penalize re-entering the exact same wrong digit in the same cell
    if (prevVal === digit && prevWrong) {
      SoundEngine.wrong();
      triggerCellAnimation(r, c, 'shake');
      return;
    }

    game.board[r][c] = digit;
    game.notes[r][c] = [];

    if (digit === game.solution[r][c]) {
      game.wrong[r][c] = false;
      const peerCleanups = collectPeerNoteCleanups(r, c, digit);
      pushUndoEntry([
        { r, c, prevVal, prevWrong, prevNotes, nextVal: digit, nextWrong: false, nextNotes: [] },
        ...peerCleanups,
      ]);

      renderAllGame();
      triggerCellAnimation(r, c, 'pop');

      const completedCells = getCompletedUnitCells(r, c);
      if (completedCells.length > 0) {
        flashCompletedCells(completedCells);
      }

      if (isBoardComplete()) {
        handleWin();
      } else {
        if (completedCells.length > 0) {
          SoundEngine.unitComplete();
        } else {
          SoundEngine.correct();
        }
        saveActiveGame();
      }
    } else {
      game.wrong[r][c] = true;
      game.mistakes++;
      pushUndoEntry([
        { r, c, prevVal, prevWrong, prevNotes, nextVal: digit, nextWrong: true, nextNotes: [] },
      ]);

      SoundEngine.wrong();
      renderAllGame();
      triggerCellAnimation(r, c, 'shake');

      if (game.mistakes >= MAX_MISTAKES) {
        triggerGameOver();
      } else {
        saveActiveGame();
      }
    }
  }

  function handleErase() {
    if (!game || currentScreen !== 'game' || isPaused || gameStatus !== 'playing') return;
    if (!selectedCell) return;

    const { r, c } = selectedCell;
    if (game.given[r][c] || game.hinted[r][c]) {
      showToast('Angka petunjuk tidak bisa dihapus.');
      return;
    }

    const prevVal = game.board[r][c];
    const prevWrong = game.wrong[r][c];
    const prevNotes = game.notes[r][c].slice();
    if (prevVal === 0 && prevNotes.length === 0) return;

    game.board[r][c] = 0;
    game.wrong[r][c] = false;
    game.notes[r][c] = [];

    pushUndoEntry([
      { r, c, prevVal, prevWrong, prevNotes, nextVal: 0, nextWrong: false, nextNotes: [] },
    ]);
    SoundEngine.erase();
    renderAllGame();
    saveActiveGame();
  }

  function handleUndo() {
    if (!game || currentScreen !== 'game' || isPaused || gameStatus !== 'playing') return;
    if (game.undoStack.length === 0) return;

    const entry = game.undoStack.pop();
    let focusCell = null;

    for (const ch of entry.changes) {
      if (game.given[ch.r][ch.c] || game.hinted[ch.r][ch.c]) continue;
      game.board[ch.r][ch.c] = ch.prevVal;
      game.wrong[ch.r][ch.c] = ch.prevWrong;
      game.notes[ch.r][ch.c] = Array.isArray(ch.prevNotes) ? ch.prevNotes.slice() : [];
      if (!focusCell) focusCell = { r: ch.r, c: ch.c };
    }

    if (focusCell) selectedCell = focusCell;
    SoundEngine.click();
    renderAllGame();
    saveActiveGame();
  }

  function handleHint() {
    if (!game || currentScreen !== 'game' || isPaused || gameStatus !== 'playing') return;
    if (game.hintsUsed >= MAX_HINTS) {
      showToast('Petunjuk sudah habis.');
      return;
    }

    let target = null;
    if (
      selectedCell &&
      !game.given[selectedCell.r][selectedCell.c] &&
      !game.hinted[selectedCell.r][selectedCell.c] &&
      game.board[selectedCell.r][selectedCell.c] !== game.solution[selectedCell.r][selectedCell.c]
    ) {
      target = selectedCell;
    } else {
      const candidates = [];
      for (let r = 0; r < 9; r++) {
        for (let c = 0; c < 9; c++) {
          if (game.board[r][c] !== game.solution[r][c]) {
            candidates.push({ r, c });
          }
        }
      }
      if (candidates.length === 0) return;
      target = candidates[Math.floor(Math.random() * candidates.length)];
    }

    const { r, c } = target;
    const answer = game.solution[r][c];
    game.board[r][c] = answer;
    game.wrong[r][c] = false;
    game.hinted[r][c] = true;
    game.notes[r][c] = [];
    game.hintsUsed++;
    collectPeerNoteCleanups(r, c, answer);

    selectedCell = { r, c };
    renderAllGame();
    triggerCellAnimation(r, c, 'pop');

    const completedCells = getCompletedUnitCells(r, c);
    if (completedCells.length > 0) {
      flashCompletedCells(completedCells);
    }

    if (isBoardComplete()) {
      handleWin();
    } else {
      SoundEngine.hint();
      saveActiveGame();
    }
  }

  function handleToggleNotes() {
    if (!game || currentScreen !== 'game' || isPaused || gameStatus !== 'playing') return;
    notesMode = !notesMode;
    SoundEngine.click();
    renderHUD();
    renderKeypad();
  }

  function moveSelection(dr, dc) {
    if (!game || currentScreen !== 'game' || isPaused || gameStatus !== 'playing') return;
    if (!selectedCell) {
      selectedCell = { r: 0, c: 0 };
    } else {
      selectedCell = {
        r: Math.max(0, Math.min(8, selectedCell.r + dr)),
        c: Math.max(0, Math.min(8, selectedCell.c + dc)),
      };
    }
    SoundEngine.click();
    renderBoard();
  }

  /* =========================================================
     Confetti Canvas Animation
     ========================================================= */
  let confettiRaf = null;
  let confettiParticles = [];

  function stopConfetti() {
    if (confettiRaf !== null) {
      cancelAnimationFrame(confettiRaf);
      confettiRaf = null;
    }
    confettiParticles = [];
    const ctx = dom.confettiCanvas.getContext('2d');
    if (ctx) {
      ctx.clearRect(0, 0, dom.confettiCanvas.width, dom.confettiCanvas.height);
    }
  }

  function launchConfetti() {
    stopConfetti();
    const canvas = dom.confettiCanvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const width = window.innerWidth;
    const height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const colors = ['#2563eb', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6', '#06b6d4', '#ef4444'];
    confettiParticles = Array.from({ length: 130 }, () => ({
      x: Math.random() * width,
      y: -20 - Math.random() * height * 0.65,
      w: 6 + Math.random() * 7,
      h: 4 + Math.random() * 5,
      vx: -2.2 + Math.random() * 4.4,
      vy: 2.6 + Math.random() * 3.8,
      rot: Math.random() * Math.PI * 2,
      vRot: -0.14 + Math.random() * 0.28,
      color: colors[Math.floor(Math.random() * colors.length)],
      alpha: 1,
    }));

    const startTime = performance.now();

    function frame(now) {
      ctx.clearRect(0, 0, width, height);
      const elapsed = now - startTime;
      const fading = elapsed > 3800;
      let alive = 0;

      for (const p of confettiParticles) {
        p.x += p.vx + Math.sin(elapsed * 0.002 + p.rot) * 0.6;
        p.y += p.vy;
        p.rot += p.vRot;
        if (fading) p.alpha = Math.max(0, p.alpha - 0.018);

        if (p.alpha > 0 && p.y < height + 30) {
          alive++;
          ctx.save();
          ctx.globalAlpha = p.alpha;
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
          ctx.restore();
        }
      }

      if (alive > 0 && elapsed < 6500) {
        confettiRaf = requestAnimationFrame(frame);
      } else {
        stopConfetti();
      }
    }

    confettiRaf = requestAnimationFrame(frame);
  }

  /* =========================================================
     Event Binding
     ========================================================= */
  function bindEvents() {
    // Global header
    dom.btnHome.addEventListener('click', () => {
      SoundEngine.click();
      showStartScreen();
    });

    dom.btnTheme.addEventListener('click', () => {
      prefs.theme = prefs.theme === 'dark' ? 'light' : 'dark';
      applyTheme();
      savePrefs();
      SoundEngine.click();
    });

    dom.btnSound.addEventListener('click', () => {
      prefs.sound = !prefs.sound;
      applySoundUI();
      savePrefs();
      if (prefs.sound) SoundEngine.click();
    });

    dom.btnStats.addEventListener('click', () => {
      SoundEngine.click();
      renderStatsUI();
      resetStatsArmed = false;
      dom.btnResetStats.textContent = 'Reset Statistik';
      dom.modalStats.classList.remove('hidden');
    });

    dom.btnCloseStats.addEventListener('click', () => {
      SoundEngine.click();
      dom.modalStats.classList.add('hidden');
    });

    dom.modalStats.addEventListener('click', (e) => {
      if (e.target === dom.modalStats) {
        dom.modalStats.classList.add('hidden');
      }
    });

    dom.btnResetStats.addEventListener('click', () => {
      if (!resetStatsArmed) {
        resetStatsArmed = true;
        dom.btnResetStats.textContent = 'Yakin Reset? Klik Lagi';
        clearTimeout(resetStatsTimer);
        resetStatsTimer = setTimeout(() => {
          resetStatsArmed = false;
          dom.btnResetStats.textContent = 'Reset Statistik';
        }, 3000);
        return;
      }
      resetStatsArmed = false;
      clearTimeout(resetStatsTimer);
      dom.btnResetStats.textContent = 'Reset Statistik';
      stats = {
        totalPlayed: 0,
        totalWon: 0,
        bestTimes: { easy: null, medium: null, hard: null, expert: null },
      };
      saveStats();
      renderStatsUI();
      SoundEngine.erase();
      showToast('Statistik berhasil direset.');
    });

    // Start screen
    dom.difficultyGrid.addEventListener('click', (e) => {
      const card = e.target.closest('.diff-card');
      if (!card) return;
      selectedMenuDifficulty = card.dataset.diff;
      renderDifficultySelection();
      SoundEngine.click();
    });

    dom.btnPlay.addEventListener('click', () => {
      SoundEngine.click();
      startNewGame(selectedMenuDifficulty);
    });

    dom.btnContinue.addEventListener('click', () => {
      SoundEngine.click();
      continueSavedGame();
    });

    dom.btnNewFromSaved.addEventListener('click', () => {
      SoundEngine.click();
      startNewGame(selectedMenuDifficulty);
    });

    // Game board click delegation
    dom.board.addEventListener('click', (e) => {
      const cell = e.target.closest('.cell');
      if (!cell) return;
      const r = Number(cell.dataset.r);
      const c = Number(cell.dataset.c);
      handleSelectCell(r, c);
    });

    // Action buttons
    dom.btnPause.addEventListener('click', () => togglePause());
    dom.btnResume.addEventListener('click', () => togglePause(false));
    dom.btnUndo.addEventListener('click', handleUndo);
    dom.btnErase.addEventListener('click', handleErase);
    dom.btnNotes.addEventListener('click', handleToggleNotes);
    dom.btnHint.addEventListener('click', handleHint);

    // Keypad delegation
    dom.keypad.addEventListener('click', (e) => {
      const btn = e.target.closest('.key-btn');
      if (!btn || btn.disabled) return;
      handleInputDigit(Number(btn.dataset.digit));
    });

    // Win modal actions
    dom.btnPlayAgain.addEventListener('click', () => {
      SoundEngine.click();
      startNewGame(game ? game.difficulty : selectedMenuDifficulty);
    });

    dom.btnChangeDiff.addEventListener('click', () => {
      SoundEngine.click();
      if (game) selectedMenuDifficulty = game.difficulty;
      showStartScreen();
    });

    // Game Over modal actions
    dom.btnRetrySame.addEventListener('click', () => {
      SoundEngine.click();
      retrySamePuzzle();
    });

    dom.btnNewPuzzle.addEventListener('click', () => {
      SoundEngine.click();
      startNewGame(game ? game.difficulty : selectedMenuDifficulty);
    });

    // Keyboard controls
    document.addEventListener('keydown', (e) => {
      if (currentScreen !== 'game') return;

      // Close stats modal with Escape
      if (!dom.modalStats.classList.contains('hidden')) {
        if (e.key === 'Escape') dom.modalStats.classList.add('hidden');
        return;
      }

      if (gameStatus !== 'playing') return;

      if (e.key === 'Escape' || e.code === 'Space') {
        if (e.target && e.target.tagName === 'BUTTON' && e.code === 'Space') return;
        e.preventDefault();
        togglePause();
        return;
      }

      if (isPaused) return;

      if (e.key >= '1' && e.key <= '9') {
        e.preventDefault();
        handleInputDigit(Number(e.key));
        return;
      }

      switch (e.key) {
        case 'ArrowUp':
          e.preventDefault();
          moveSelection(-1, 0);
          break;
        case 'ArrowDown':
          e.preventDefault();
          moveSelection(1, 0);
          break;
        case 'ArrowLeft':
          e.preventDefault();
          moveSelection(0, -1);
          break;
        case 'ArrowRight':
          e.preventDefault();
          moveSelection(0, 1);
          break;
        case 'Backspace':
        case 'Delete':
        case '0':
          e.preventDefault();
          handleErase();
          break;
        case 'n':
        case 'N':
        case 'p':
        case 'P':
          e.preventDefault();
          handleToggleNotes();
          break;
        case 'h':
        case 'H':
          e.preventDefault();
          handleHint();
          break;
        case 'u':
        case 'U':
          e.preventDefault();
          handleUndo();
          break;
        case 'z':
        case 'Z':
          if (e.ctrlKey || e.metaKey) {
            e.preventDefault();
            handleUndo();
          }
          break;
        default:
          break;
      }
    });

    // Auto-pause & save when tab goes hidden
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && currentScreen === 'game' && gameStatus === 'playing') {
        if (!isPaused) {
          isPaused = true;
          renderAllGame();
        }
        saveActiveGame();
      }
    });

    window.addEventListener('beforeunload', () => {
      if (game && gameStatus === 'playing') {
        saveActiveGame();
      }
    });
  }

  /* =========================================================
     Bootstrap
     ========================================================= */
  function init() {
    buildBoardDOM();
    buildKeypadDOM();
    applyTheme();
    applySoundUI();
    renderDifficultySelection();
    renderStatsUI();
    refreshSavedGameCard();
    bindEvents();
  }

  init();
})();