/* =====================================================================
   MINESWEEPER MASTER — script.js
   Pure Vanilla JS (ES6+) | Web Audio API | localStorage | Pinch-to-Zoom
   ===================================================================== */

(() => {
  'use strict';

  const STORAGE_KEY = 'minesweeper_master_v1';
  const MIN_CELL_SIZE = 18;
  const MAX_CELL_SIZE = 54;
  const ZOOM_STEP = 4;
  const LONG_PRESS_MS = 420;
  const MOVE_CANCEL_PX = 10;
  const LOSE_BANNER_DELAY_MS = 1100;

  const DIFFICULTIES = {
    beginner: { key: 'beginner', label: 'Pemula', rows: 9, cols: 9, mines: 10 },
    intermediate: { key: 'intermediate', label: 'Menengah', rows: 16, cols: 16, mines: 40 },
    expert: { key: 'expert', label: 'Ahli', rows: 16, cols: 30, mines: 99 },
    custom: { key: 'custom', label: 'Kustom', rows: 12, cols: 12, mines: 20 }
  };

  /* ==================== SVG IKON TAJAM (TANPA FILE EKSTERNAL) ==================== */
  const SVG_FLAG = `
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <line x1="9" y1="3.5" x2="9" y2="19.5" stroke="#111827" stroke-width="2.2" stroke-linecap="round"/>
      <rect x="5" y="18.5" width="11" height="2.6" rx="1" fill="#111827"/>
      <polygon points="9,3.5 20.5,8.5 9,13.5" fill="#ef4444" stroke="#b91c1c" stroke-width="0.9" stroke-linejoin="round"/>
      <polygon points="9.8,5 16.5,8.2 9.8,9.8" fill="#fca5a5" opacity="0.45"/>
    </svg>`;

  const SVG_MINE = `
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <line x1="12" y1="1.8" x2="12" y2="22.2" stroke="#111827" stroke-width="2.3" stroke-linecap="round"/>
      <line x1="1.8" y1="12" x2="22.2" y2="12" stroke="#111827" stroke-width="2.3" stroke-linecap="round"/>
      <line x1="4.8" y1="4.8" x2="19.2" y2="19.2" stroke="#111827" stroke-width="2" stroke-linecap="round"/>
      <line x1="19.2" y1="4.8" x2="4.8" y2="19.2" stroke="#111827" stroke-width="2" stroke-linecap="round"/>
      <circle cx="12" cy="12" r="6.4" fill="#111827"/>
      <circle cx="9.6" cy="9.6" r="1.7" fill="#ffffff"/>
    </svg>`;

  const SVG_WRONG_FLAG = `
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <line x1="9" y1="3.5" x2="9" y2="19.5" stroke="#111827" stroke-width="2" stroke-linecap="round"/>
      <rect x="5" y="18.5" width="11" height="2.4" rx="1" fill="#111827"/>
      <polygon points="9,3.5 20,8.3 9,13" fill="#ef4444" opacity="0.72"/>
      <line x1="3.5" y1="3.5" x2="20.5" y2="20.5" stroke="#ffffff" stroke-width="5" stroke-linecap="round"/>
      <line x1="20.5" y1="3.5" x2="3.5" y2="20.5" stroke="#ffffff" stroke-width="5" stroke-linecap="round"/>
      <line x1="3.5" y1="3.5" x2="20.5" y2="20.5" stroke="#dc2626" stroke-width="2.8" stroke-linecap="round"/>
      <line x1="20.5" y1="3.5" x2="3.5" y2="20.5" stroke="#dc2626" stroke-width="2.8" stroke-linecap="round"/>
    </svg>`;

  /* ==================== PENYIMPANAN LOCALSTORAGE ==================== */
  function createDefaultData() {
    return {
      settings: {
        theme: 'classic',
        mode: 'light',
        sound: true
      },
      stats: {
        beginner: { played: 0, won: 0, bestTime: null },
        intermediate: { played: 0, won: 0, bestTime: null },
        expert: { played: 0, won: 0, bestTime: null },
        custom: { played: 0, won: 0, bestTime: null }
      }
    };
  }

  function loadData() {
    const defaults = createDefaultData();
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaults;
      const parsed = JSON.parse(raw);
      if (parsed.settings) {
        if (['classic', 'grass', 'modern'].includes(parsed.settings.theme)) {
          defaults.settings.theme = parsed.settings.theme;
        }
        if (['light', 'dark'].includes(parsed.settings.mode)) {
          defaults.settings.mode = parsed.settings.mode;
        }
        if (typeof parsed.settings.sound === 'boolean') {
          defaults.settings.sound = parsed.settings.sound;
        }
      }
      if (parsed.stats) {
        for (const key of Object.keys(defaults.stats)) {
          const s = parsed.stats[key];
          if (s && typeof s === 'object') {
            defaults.stats[key] = {
              played: Number.isFinite(s.played) && s.played >= 0 ? Math.floor(s.played) : 0,
              won: Number.isFinite(s.won) && s.won >= 0 ? Math.floor(s.won) : 0,
              bestTime: Number.isFinite(s.bestTime) && s.bestTime > 0 ? Math.floor(s.bestTime) : null
            };
          }
        }
      }
    } catch {
      // Abaikan error penyimpanan jika browser membatasi localStorage
    }
    return defaults;
  }

  function saveData(data) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Abaikan jika kuota penuh atau diblokir
    }
  }

  /* ==================== WEB AUDIO API (TANPA FILE EKSTERNAL) ==================== */
  class SoundEngine {
    constructor(enabled = true) {
      this.enabled = enabled;
      this.ctx = null;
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

    setEnabled(val) {
      this.enabled = Boolean(val);
    }

    playReveal(isCascade = false) {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(isCascade ? 440 : 380, now);
      osc.frequency.exponentialRampToValueAtTime(isCascade ? 660 : 540, now + 0.055);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + (isCascade ? 0.11 : 0.06));
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + (isCascade ? 0.12 : 0.065));

      if (isCascade) {
        const osc2 = ctx.createOscillator();
        const gain2 = ctx.createGain();
        osc2.type = 'sine';
        osc2.frequency.setValueAtTime(784, now + 0.04);
        gain2.gain.setValueAtTime(0.05, now + 0.04);
        gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
        osc2.connect(gain2);
        gain2.connect(ctx.destination);
        osc2.start(now + 0.04);
        osc2.stop(now + 0.17);
      }
    }

    playFlag(placed) {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      if (placed) {
        osc.frequency.setValueAtTime(560, now);
        osc.frequency.exponentialRampToValueAtTime(860, now + 0.065);
      } else {
        osc.frequency.setValueAtTime(520, now);
        osc.frequency.exponentialRampToValueAtTime(360, now + 0.065);
      }
      gain.gain.setValueAtTime(0.09, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.075);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.08);
    }

    playExplosion() {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;

      // Noise burst
      const duration = 0.65;
      const sampleCount = Math.floor(ctx.sampleRate * duration);
      const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
      const channel = buffer.getChannelData(0);
      for (let i = 0; i < sampleCount; i++) {
        channel[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / sampleCount, 1.4);
      }

      const noise = ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1100, now);
      filter.frequency.exponentialRampToValueAtTime(110, now + duration);

      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.32, now);
      nGain.gain.exponentialRampToValueAtTime(0.001, now + duration);

      noise.connect(filter);
      filter.connect(nGain);
      nGain.connect(ctx.destination);
      noise.start(now);

      // Sub boom pitch drop
      const sub = ctx.createOscillator();
      const sGain = ctx.createGain();
      sub.type = 'sawtooth';
      sub.frequency.setValueAtTime(125, now);
      sub.frequency.exponentialRampToValueAtTime(28, now + 0.45);
      sGain.gain.setValueAtTime(0.22, now);
      sGain.gain.exponentialRampToValueAtTime(0.001, now + 0.48);

      const subFilter = ctx.createBiquadFilter();
      subFilter.type = 'lowpass';
      subFilter.frequency.setValueAtTime(260, now);

      sub.connect(subFilter);
      subFilter.connect(sGain);
      sGain.connect(ctx.destination);
      sub.start(now);
      sub.stop(now + 0.5);
    }

    playWin() {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const notes = [523.25, 659.25, 783.99, 1046.5];

      notes.forEach((freq, i) => {
        const start = now + i * 0.1;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(0.001, start);
        gain.gain.linearRampToValueAtTime(0.14, start + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.36);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 0.38);
      });
    }

    playSoftTick() {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(190, now);
      gain.gain.setValueAtTime(0.05, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.05);
    }
  }

  /* ==================== ANIMASI CONFETTI (CANVAS) ==================== */
  class ConfettiRunner {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.particles = [];
      this.rafId = null;
      this.colors = ['#ef4444', '#f59e0b', '#22c55e', '#3b82f6', '#a855f7', '#ec4899', '#14b8a6'];
      this.handleResize = this.resize.bind(this);
      window.addEventListener('resize', this.handleResize);
      this.resize();
    }

    resize() {
      this.canvas.width = window.innerWidth;
      this.canvas.height = window.innerHeight;
    }

    burst(count = 130) {
      this.stop();
      this.resize();
      this.particles = [];
      const w = this.canvas.width;
      const h = this.canvas.height;
      for (let i = 0; i < count; i++) {
        this.particles.push({
          x: Math.random() * w,
          y: -15 - Math.random() * (h * 0.35),
          w: 7 + Math.random() * 7,
          h: 4 + Math.random() * 5,
          vx: (Math.random() - 0.5) * 3.8,
          vy: 2.5 + Math.random() * 4.5,
          rot: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 0.22,
          color: this.colors[Math.floor(Math.random() * this.colors.length)],
          opacity: 1
        });
      }
      this.loop();
    }

    loop() {
      const ctx = this.ctx;
      const w = this.canvas.width;
      const h = this.canvas.height;
      ctx.clearRect(0, 0, w, h);

      let alive = 0;
      for (const p of this.particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.04;
        p.rot += p.vRot;
        if (p.y > h - 60) {
          p.opacity -= 0.02;
        }
        if (p.opacity > 0 && p.y < h + 40) {
          alive++;
          ctx.save();
          ctx.globalAlpha = Math.max(0, p.opacity);
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
          ctx.restore();
        }
      }

      if (alive > 0) {
        this.rafId = requestAnimationFrame(() => this.loop());
      } else {
        this.stop();
      }
    }

    stop() {
      if (this.rafId !== null) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
      this.particles = [];
      this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }
  }

  /* ==================== INISIALISASI STATE & DOM ==================== */
  const data = loadData();
  const sound = new SoundEngine(data.settings.sound);
  const confetti = new ConfettiRunner(document.getElementById('confetti-canvas'));

  const dom = {
    body: document.body,
    startScreen: document.getElementById('start-screen'),
    gameScreen: document.getElementById('game-screen'),

    themeSelect: document.getElementById('theme-select'),
    themeSelectGame: document.getElementById('theme-select-game'),
    btnModeToggle: document.getElementById('btn-mode-toggle'),
    btnModeToggleGame: document.getElementById('btn-mode-toggle-game'),
    modeIcon: document.getElementById('mode-icon'),
    modeLabel: document.getElementById('mode-label'),
    modeIconGame: document.getElementById('mode-icon-game'),
    modeLabelGame: document.getElementById('mode-label-game'),
    btnSoundToggle: document.getElementById('btn-sound-toggle'),
    btnSoundToggleGame: document.getElementById('btn-sound-toggle-game'),
    soundIcon: document.getElementById('sound-icon'),
    soundLabel: document.getElementById('sound-label'),
    soundIconGame: document.getElementById('sound-icon-game'),
    soundLabelGame: document.getElementById('sound-label-game'),

    customRows: document.getElementById('custom-rows'),
    customCols: document.getElementById('custom-cols'),
    customMines: document.getElementById('custom-mines'),
    customHint: document.getElementById('custom-hint'),
    customError: document.getElementById('custom-error'),
    btnPlayCustom: document.getElementById('btn-play-custom'),
    btnResetStats: document.getElementById('btn-reset-stats'),

    btnBackMenu: document.getElementById('btn-back-menu'),
    currentDiffLabel: document.getElementById('current-diff-label'),
    currentSizeLabel: document.getElementById('current-size-label'),
    btnPause: document.getElementById('btn-pause'),
    pauseIcon: document.getElementById('pause-icon'),
    pauseLabel: document.getElementById('pause-label'),
    btnHowtoStart: document.getElementById('btn-howto-start'),
    btnHowtoGame: document.getElementById('btn-howto-game'),
    btnSettingsToggle: document.getElementById('btn-settings-toggle'),
    settingsPopover: document.getElementById('settings-popover'),
    gameToast: document.getElementById('game-toast'),

    mineCounter: document.getElementById('mine-counter'),
    timerDisplay: document.getElementById('timer-display'),
    btnFace: document.getElementById('btn-face'),
    faceEmoji: document.getElementById('face-emoji'),
    scrollZoomHint: document.getElementById('scroll-zoom-hint'),

    boardViewport: document.getElementById('board-viewport'),
    board: document.getElementById('board'),
    pauseOverlay: document.getElementById('pause-overlay'),
    btnResume: document.getElementById('btn-resume'),
    btnRestartFromPause: document.getElementById('btn-restart-from-pause'),
    btnMenuFromPause: document.getElementById('btn-menu-from-pause'),

    btnModeDig: document.getElementById('btn-mode-dig'),
    btnModeFlag: document.getElementById('btn-mode-flag'),
    btnZoomOut: document.getElementById('btn-zoom-out'),
    btnZoomIn: document.getElementById('btn-zoom-in'),
    btnZoomReset: document.getElementById('btn-zoom-reset'),
    zoomReadout: document.getElementById('zoom-readout'),

    loseBanner: document.getElementById('lose-banner'),
    loseSummary: document.getElementById('lose-summary'),
    btnRetryNew: document.getElementById('btn-retry-new'),
    btnRetrySame: document.getElementById('btn-retry-same'),
    btnLoseMenu: document.getElementById('btn-lose-menu'),
    btnLoseHide: document.getElementById('btn-lose-hide'),
    btnLoseReopen: document.getElementById('btn-lose-reopen'),

    winModal: document.getElementById('win-modal'),
    winRecordBadge: document.getElementById('win-record-badge'),
    winRetryNote: document.getElementById('win-retry-note'),
    winDiffValue: document.getElementById('win-diff-value'),
    winTimeValue: document.getElementById('win-time-value'),
    winBestValue: document.getElementById('win-best-value'),
    btnWinAgain: document.getElementById('btn-win-again'),
    btnWinMenu: document.getElementById('btn-win-menu'),
    btnWinClose: document.getElementById('btn-win-close'),

    howtoModal: document.getElementById('howto-modal'),
    btnHowtoClose: document.getElementById('btn-howto-close'),
    btnHowtoOk: document.getElementById('btn-howto-ok'),

    confirmModal: document.getElementById('confirm-modal'),
    confirmTitle: document.getElementById('confirm-title'),
    confirmMessage: document.getElementById('confirm-message'),
    btnConfirmCancel: document.getElementById('btn-confirm-cancel'),
    btnConfirmYes: document.getElementById('btn-confirm-yes')
  };

  /* ==================== STATE PERMAINAN ==================== */
  const state = {
    screen: 'start', // 'start' | 'game'
    diffKey: 'beginner',
    rows: 9,
    cols: 9,
    totalMines: 10,
    grid: [],
    cellEls: [],
    minesPlaced: false,
    gameStatus: 'idle', // 'idle' | 'playing' | 'won' | 'lost'
    isPaused: false,
    isRetryBoard: false,
    lastMinePositions: [],
    lastFirstClick: null,
    revealedCount: 0,
    flagsPlaced: 0,
    inputMode: 'dig', // 'dig' | 'flag'
    cellSize: 36,
    baseCellSize: 36,

    elapsedMs: 0,
    timerStartTs: null,
    timerInterval: null,
    loseBannerTimeout: null,
    toastTimeout: null,
    chordPreviewCells: [],
    confirmCallback: null
  };

  /* ==================== UTILITAS TEMA, MODE, SUARA ==================== */
  function applyAppearance() {
    dom.body.setAttribute('data-theme', data.settings.theme);
    dom.body.setAttribute('data-mode', data.settings.mode);
    dom.themeSelect.value = data.settings.theme;
    dom.themeSelectGame.value = data.settings.theme;

    const isDark = data.settings.mode === 'dark';
    dom.modeIcon.textContent = isDark ? '☀️' : '🌙';
    dom.modeLabel.textContent = isDark ? 'Terang' : 'Gelap';
    dom.modeIconGame.textContent = isDark ? '☀️' : '🌙';
    dom.modeLabelGame.textContent = isDark ? 'Terang' : 'Gelap';

    sound.setEnabled(data.settings.sound);
    dom.soundIcon.textContent = data.settings.sound ? '🔊' : '🔇';
    dom.soundLabel.textContent = data.settings.sound ? 'Suara' : 'Bisu';
    dom.soundIconGame.textContent = data.settings.sound ? '🔊' : '🔇';
    dom.soundLabelGame.textContent = data.settings.sound ? 'Aktif' : 'Bisu';
  }

  function setTheme(theme) {
    if (!['classic', 'grass', 'modern'].includes(theme)) return;
    data.settings.theme = theme;
    saveData(data);
    applyAppearance();
  }

  function toggleColorMode() {
    data.settings.mode = data.settings.mode === 'light' ? 'dark' : 'light';
    saveData(data);
    applyAppearance();
  }

  function toggleSound() {
    data.settings.sound = !data.settings.sound;
    saveData(data);
    applyAppearance();
    if (data.settings.sound) sound.playFlag(true);
  }

  /* ==================== FORMATTER & STATISTIK ==================== */
  function formatTimeCounter(seconds) {
    const s = Math.max(0, Math.floor(seconds));
    return String(s).padStart(3, '0');
  }

  function formatMineCounter(remaining) {
    if (remaining < 0) {
      return '-' + String(Math.abs(remaining)).padStart(2, '0');
    }
    return String(remaining).padStart(3, '0');
  }

  function formatBestTime(sec) {
    return sec === null ? '—' : `${sec} dtk`;
  }

  function renderAllStats() {
    for (const key of Object.keys(DIFFICULTIES)) {
      const container = document.getElementById(`stats-${key}`);
      if (!container) continue;
      const st = data.stats[key];
      const winRate = st.played > 0 ? Math.round((st.won / st.played) * 100) : 0;
      container.innerHTML = `
        <div class="stat-item">
          <span class="stat-label">Waktu Tercepat</span>
          <span class="stat-value best-highlight">${formatBestTime(st.bestTime)}</span>
        </div>
        <div class="stat-item">
          <span class="stat-label">Persen Menang</span>
          <span class="stat-value">${winRate}%</span>
        </div>
        <div class="stat-item">
          <span class="stat-label">Total Main</span>
          <span class="stat-value">${st.played}</span>
        </div>
        <div class="stat-item">
          <span class="stat-label">Total Menang</span>
          <span class="stat-value">${st.won}</span>
        </div>
      `;
    }
  }

  /* ==================== VALIDASI KUSTOM ==================== */
  function validateCustomInputs(showError = true) {
    const rawR = dom.customRows.value.trim();
    const rawC = dom.customCols.value.trim();
    const rawM = dom.customMines.value.trim();

    const rows = Number(rawR);
    const cols = Number(rawC);
    const mines = Number(rawM);

    const validRows = Number.isInteger(rows) && rows >= 5 && rows <= 40;
    const validCols = Number.isInteger(cols) && cols >= 5 && cols <= 50;

    if (!validRows || !validCols) {
      dom.customHint.textContent = 'Baris: 5–40 | Kolom: 5–50';
      if (showError) {
        dom.customError.textContent = 'Masukkan jumlah baris (5–40) dan kolom (5–50) berupa bilangan bulat.';
        dom.customError.classList.remove('hidden');
      }
      return { valid: false };
    }

    const totalCells = rows * cols;
    const maxMines = totalCells - 9; // Sisakan 3×3 bebas bom di klik pertama
    dom.customMines.max = String(maxMines);
    dom.customHint.textContent = `Maksimal bom: ${maxMines} (dari ${totalCells} kotak, sisakan 9 kotak aman di klik pertama)`;

    if (!Number.isInteger(mines) || mines < 1 || mines > maxMines) {
      if (showError) {
        if (!Number.isInteger(mines) || mines < 1) {
          dom.customError.textContent = 'Jumlah bom minimal 1 (bilangan bulat).';
        } else if (mines > totalCells) {
          dom.customError.textContent = `Jumlah bom (${mines}) melebihi jumlah kotak (${totalCells}). Maksimal ${maxMines} bom.`;
        } else {
          dom.customError.textContent = `Jumlah bom maksimal ${maxMines} agar 9 kotak klik pertama tetap bebas bom.`;
        }
        dom.customError.classList.remove('hidden');
      }
      return { valid: false };
    }

    dom.customError.classList.add('hidden');
    dom.customError.textContent = '';
    return { valid: true, rows, cols, mines };
  }

  /* ==================== HELPER GRID & KOORDINAT ==================== */
  function inBounds(r, c) {
    return r >= 0 && r < state.rows && c >= 0 && c < state.cols;
  }

  function getNeighbors(r, c) {
    const list = [];
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        if (dr === 0 && dc === 0) continue;
        const nr = r + dr;
        const nc = c + dc;
        if (inBounds(nr, nc)) list.push(state.grid[nr][nc]);
      }
    }
    return list;
  }

  function setFace(emoji) {
    dom.faceEmoji.textContent = emoji;
  }

  function showToast(msg, durationMs = 2800) {
    clearTimeout(state.toastTimeout);
    dom.gameToast.textContent = msg;
    dom.gameToast.classList.remove('hidden');
    state.toastTimeout = setTimeout(() => {
      dom.gameToast.classList.add('hidden');
    }, durationMs);
  }

  function hideToast() {
    clearTimeout(state.toastTimeout);
    dom.gameToast.classList.add('hidden');
  }

  /* ==================== TIMER AKURAT (PAUSE/RESUME) ==================== */
  function getElapsedSeconds() {
    const currentMs = state.timerStartTs !== null ? (Date.now() - state.timerStartTs) : 0;
    return Math.floor((state.elapsedMs + currentMs) / 1000);
  }

  function updateTimerDisplay() {
    dom.timerDisplay.textContent = formatTimeCounter(getElapsedSeconds());
  }

  function startTimer() {
    if (state.timerInterval !== null) return;
    state.timerStartTs = Date.now();
    state.timerInterval = setInterval(updateTimerDisplay, 250);
  }

  function stopTimer() {
    if (state.timerStartTs !== null) {
      state.elapsedMs += Date.now() - state.timerStartTs;
      state.timerStartTs = null;
    }
    if (state.timerInterval !== null) {
      clearInterval(state.timerInterval);
      state.timerInterval = null;
    }
    updateTimerDisplay();
  }

  function resetTimer() {
    stopTimer();
    state.elapsedMs = 0;
    state.timerStartTs = null;
    dom.timerDisplay.textContent = '000';
  }

  function updateMineCounter() {
    const remaining = state.totalMines - state.flagsPlaced;
    dom.mineCounter.textContent = formatMineCounter(remaining);
    dom.mineCounter.classList.toggle('negative', remaining < 0);
  }

  /* ==================== UKURAN KOTAK & ZOOM ==================== */
  function calcAutoCellSize(cols) {
    const availW = Math.max(280, Math.min(window.innerWidth - 36, 1140) - 24);
    const fit = Math.floor(availW / cols);
    if (cols <= 10) {
      return Math.max(32, Math.min(44, fit));
    }
    if (cols <= 18) {
      return Math.max(21, Math.min(34, fit));
    }
    // Papan lebar (Ahli 30 kolom / Kustom besar)
    if (window.innerWidth < 768) {
      return 28; // Nyaman diketuk di HP + bisa scroll & cubit zoom
    }
    return Math.max(24, Math.min(34, fit));
  }

  function setCellSize(size) {
    const clamped = Math.max(MIN_CELL_SIZE, Math.min(MAX_CELL_SIZE, Math.round(size)));
    state.cellSize = clamped;
    dom.board.style.setProperty('--cell-size', `${clamped}px`);
    const pct = Math.round((clamped / state.baseCellSize) * 100);
    dom.zoomReadout.textContent = `${pct}%`;
    updateScrollHint();
  }

  function updateScrollHint() {
    const boardPixelWidth = state.cols * state.cellSize;
    const viewportWidth = dom.boardViewport.clientWidth || window.innerWidth - 36;
    const needsScroll = state.diffKey === 'expert' || boardPixelWidth > viewportWidth + 6;
    dom.scrollZoomHint.classList.toggle('hidden', !needsScroll);
  }

  /* ==================== PEMBENTUKAN PAPAN & BOM ==================== */
  function startGame(diffKey, customConfig = null, options = {}) {
    const { retrySameBoard = false } = options;
    confetti.stop();
    clearTimeout(state.loseBannerTimeout);
    hideLoseUI();
    dom.winModal.classList.add('hidden');
    dom.settingsPopover.classList.add('hidden');
    dom.btnSettingsToggle.setAttribute('aria-expanded', 'false');
    hideToast();

    state.diffKey = diffKey;
    if (diffKey === 'custom' && customConfig) {
      DIFFICULTIES.custom.rows = customConfig.rows;
      DIFFICULTIES.custom.cols = customConfig.cols;
      DIFFICULTIES.custom.mines = customConfig.mines;
    }

    const cfg = DIFFICULTIES[diffKey];
    state.rows = cfg.rows;
    state.cols = cfg.cols;
    state.totalMines = cfg.mines;
    state.minesPlaced = false;
    state.gameStatus = 'idle';
    state.isPaused = false;
    state.isRetryBoard = retrySameBoard;
    state.revealedCount = 0;
    state.flagsPlaced = 0;
    state.chordPreviewCells = [];

    dom.pauseOverlay.classList.add('hidden');
    dom.pauseIcon.textContent = '⏸';
    dom.pauseLabel.textContent = 'Pause';
    dom.board.classList.remove('shake');

    // Reset grid data
    state.grid = [];
    for (let r = 0; r < state.rows; r++) {
      const rowArr = [];
      for (let c = 0; c < state.cols; c++) {
        rowArr.push({
          r,
          c,
          isMine: false,
          adjacentMines: 0,
          revealed: false,
          flagged: false,
          exploded: false,
          wrongFlag: false,
          retryHint: false
        });
      }
      state.grid.push(rowArr);
    }

    // Jika ULANGI PAPAN INI: pasang posisi bom persis sama
    if (retrySameBoard && state.lastMinePositions.length === state.totalMines) {
      for (const pos of state.lastMinePositions) {
        if (inBounds(pos.r, pos.c)) {
          state.grid[pos.r][pos.c].isMine = true;
        }
      }
      computeAdjacentCounts();
      state.minesPlaced = true;
      if (state.lastFirstClick && inBounds(state.lastFirstClick.r, state.lastFirstClick.c)) {
        state.grid[state.lastFirstClick.r][state.lastFirstClick.c].retryHint = true;
      }
      showToast('Posisi bom sama seperti sebelumnya. Titik hijau menandai kotak awal yang aman.', 4000);
    } else {
      state.lastMinePositions = [];
      state.lastFirstClick = null;
      state.isRetryBoard = false;
    }

    // Update label header
    dom.currentDiffLabel.textContent = cfg.label;
    dom.currentSizeLabel.textContent = `${state.cols}×${state.rows}`;

    // Pindah ke layar permainan
    state.screen = 'game';
    dom.startScreen.classList.remove('active');
    dom.gameScreen.classList.add('active');

    resetTimer();
    updateMineCounter();
    setFace('🙂');
    setInputMode('dig');

    // Render grid DOM
    buildBoardDOM();

    // Hitung ukuran kotak ideal & reset scroll
    state.baseCellSize = calcAutoCellSize(state.cols);
    setCellSize(state.baseCellSize);
    dom.boardViewport.scrollLeft = 0;
    dom.boardViewport.scrollTop = 0;
  }

  function buildBoardDOM() {
    dom.board.style.setProperty('--cols', String(state.cols));
    dom.board.style.setProperty('--rows', String(state.rows));
    dom.board.innerHTML = '';
    state.cellEls = [];

    const frag = document.createDocumentFragment();
    for (let r = 0; r < state.rows; r++) {
      const rowEls = [];
      for (let c = 0; c < state.cols; c++) {
        const el = document.createElement('div');
        el.className = 'cell closed' + ((r + c) % 2 === 1 ? ' alt' : '');
        el.dataset.r = String(r);
        el.dataset.c = String(c);
        el.setAttribute('role', 'gridcell');
        el.setAttribute('aria-label', `Kotak baris ${r + 1} kolom ${c + 1}`);
        if (state.grid[r][c].retryHint) {
          el.classList.add('retry-start-hint');
        }
        frag.appendChild(el);
        rowEls.push(el);
      }
      state.cellEls.push(rowEls);
    }
    dom.board.appendChild(frag);
  }

  /* Menempatkan bom acak SETELAH klik pertama (bebas di 3×3 sekitar klik pertama) */
  function placeMines(safeR, safeC) {
    const candidates = [];
    for (let r = 0; r < state.rows; r++) {
      for (let c = 0; c < state.cols; c++) {
        if (Math.abs(r - safeR) <= 1 && Math.abs(c - safeC) <= 1) continue;
        candidates.push({ r, c });
      }
    }

    // Fisher-Yates shuffle agar benar-benar acak merata
    for (let i = candidates.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = candidates[i];
      candidates[i] = candidates[j];
      candidates[j] = tmp;
    }

    state.lastMinePositions = [];
    const mineCount = Math.min(state.totalMines, candidates.length);
    for (let i = 0; i < mineCount; i++) {
      const { r, c } = candidates[i];
      state.grid[r][c].isMine = true;
      state.lastMinePositions.push({ r, c });
    }
    state.lastFirstClick = { r: safeR, c: safeC };
    computeAdjacentCounts();
    state.minesPlaced = true;
  }

  function computeAdjacentCounts() {
    for (let r = 0; r < state.rows; r++) {
      for (let c = 0; c < state.cols; c++) {
        const cell = state.grid[r][c];
        if (cell.isMine) {
          cell.adjacentMines = 0;
          continue;
        }
        let count = 0;
        for (const n of getNeighbors(r, c)) {
          if (n.isMine) count++;
        }
        cell.adjacentMines = count;
      }
    }
  }

  /* ==================== RENDER SATU KOTAK ==================== */
  function updateCellUI(r, c) {
    const cell = state.grid[r][c];
    const el = state.cellEls[r]?.[c];
    if (!el) return;

    const isAlt = (r + c) % 2 === 1;
    el.className = 'cell' + (isAlt ? ' alt' : '');
    el.removeAttribute('data-num');
    el.innerHTML = '';

    if (cell.wrongFlag) {
      el.classList.add('open', 'wrong-flag');
      el.innerHTML = SVG_WRONG_FLAG;
      el.setAttribute('aria-label', 'Bendera salah tempat');
      return;
    }

    if (cell.exploded) {
      el.classList.add('open', 'exploded');
      el.innerHTML = SVG_MINE;
      el.setAttribute('aria-label', 'Bom meledak');
      return;
    }

    if (cell.revealed) {
      el.classList.add('open');
      if (cell.isMine) {
        el.innerHTML = SVG_MINE;
        el.setAttribute('aria-label', 'Bom');
      } else if (cell.adjacentMines > 0) {
        el.classList.add('has-number');
        el.dataset.num = String(cell.adjacentMines);
        el.textContent = String(cell.adjacentMines);
        el.setAttribute('aria-label', `Angka ${cell.adjacentMines}`);
      } else {
        el.setAttribute('aria-label', 'Kosong terbuka');
      }
      return;
    }

    el.classList.add('closed');
    if (cell.flagged) {
      el.classList.add('flagged');
      el.innerHTML = SVG_FLAG;
      el.setAttribute('aria-label', 'Bendera terpasang');
    } else {
      el.setAttribute('aria-label', `Kotak tertutup baris ${r + 1} kolom ${c + 1}`);
    }
    if (cell.retryHint) {
      el.classList.add('retry-start-hint');
    }
  }

  /* ==================== LOGIKA UTAMA (GALI, FLOOD FILL, BENDERA, CHORD) ==================== */
  function clearRetryHints() {
    if (!state.lastFirstClick) return;
    const { r, c } = state.lastFirstClick;
    if (inBounds(r, c) && state.grid[r][c].retryHint) {
      state.grid[r][c].retryHint = false;
      updateCellUI(r, c);
    }
  }

  function handlePrimaryAction(r, c) {
    if (state.isPaused || state.gameStatus === 'won' || state.gameStatus === 'lost') return;
    if (!inBounds(r, c)) return;

    const cell = state.grid[r][c];
    if (state.inputMode === 'flag') {
      if (!cell.revealed) {
        toggleFlag(r, c);
      } else if (cell.adjacentMines > 0) {
        chordCell(r, c);
      }
      return;
    }

    // Mode Gali
    if (cell.flagged) return; // Kotak berbendera tidak bisa terbuka tidak sengaja

    if (cell.revealed) {
      if (cell.adjacentMines > 0) {
        chordCell(r, c);
      }
      return;
    }

    openCell(r, c);
  }

  function openCell(r, c) {
    const cell = state.grid[r][c];
    if (cell.revealed || cell.flagged) return;

    if (!state.minesPlaced) {
      placeMines(r, c);
    }

    if (state.gameStatus === 'idle') {
      state.gameStatus = 'playing';
      clearRetryHints();
      startTimer();
    }

    if (cell.isMine) {
      triggerLoss([{ r, c }]);
      return;
    }

    const revealedNow = revealFloodFill(r, c);
    sound.playReveal(revealedNow > 1);
    checkWin();
  }

  /* BFS Flood Fill Iteratif (aman tanpa risiko stack overflow pada papan besar) */
  function revealFloodFill(startR, startC) {
    const queue = [{ r: startR, c: startC }];
    let countOpened = 0;

    while (queue.length > 0) {
      const { r, c } = queue.shift();
      const cell = state.grid[r][c];
      if (cell.revealed || cell.flagged || cell.isMine) continue;

      cell.revealed = true;
      cell.retryHint = false;
      state.revealedCount++;
      countOpened++;
      updateCellUI(r, c);

      if (cell.adjacentMines === 0) {
        for (const n of getNeighbors(r, c)) {
          if (!n.revealed && !n.flagged && !n.isMine) {
            queue.push({ r: n.r, c: n.c });
          }
        }
      }
    }

    return countOpened;
  }

  function toggleFlag(r, c) {
    if (state.isPaused || state.gameStatus === 'won' || state.gameStatus === 'lost') return;
    if (!inBounds(r, c)) return;
    const cell = state.grid[r][c];
    if (cell.revealed) return;

    cell.flagged = !cell.flagged;
    state.flagsPlaced += cell.flagged ? 1 : -1;
    updateCellUI(r, c);
    updateMineCounter();
    sound.playFlag(cell.flagged);
    if (navigator.vibrate) {
      try { navigator.vibrate(25); } catch {}
    }
  }

  function chordCell(r, c) {
    const cell = state.grid[r][c];
    if (!cell.revealed || cell.adjacentMines === 0) return;

    const neighbors = getNeighbors(r, c);
    let flaggedCount = 0;
    const closedTargets = [];

    for (const n of neighbors) {
      if (n.flagged) {
        flaggedCount++;
      } else if (!n.revealed) {
        closedTargets.push(n);
      }
    }

    if (flaggedCount !== cell.adjacentMines || closedTargets.length === 0) {
      sound.playSoftTick();
      return;
    }

    const explodedMines = [];
    let openedTotal = 0;

    for (const target of closedTargets) {
      if (target.isMine) {
        explodedMines.push({ r: target.r, c: target.c });
      }
    }

    if (explodedMines.length > 0) {
      triggerLoss(explodedMines);
      return;
    }

    for (const target of closedTargets) {
      if (!target.revealed && !target.flagged) {
        openedTotal += revealFloodFill(target.r, target.c);
      }
    }

    if (openedTotal > 0) {
      sound.playReveal(openedTotal > 1);
      checkWin();
    }
  }

  function clearChordPreview() {
    for (const el of state.chordPreviewCells) {
      el.classList.remove('chord-preview');
    }
    state.chordPreviewCells = [];
  }

  function showChordPreview(r, c) {
    clearChordPreview();
    if (!inBounds(r, c)) return;
    const cell = state.grid[r][c];
    if (!cell.revealed || cell.adjacentMines === 0) return;
    for (const n of getNeighbors(r, c)) {
      if (!n.revealed && !n.flagged) {
        const el = state.cellEls[n.r][n.c];
        el.classList.add('chord-preview');
        state.chordPreviewCells.push(el);
      }
    }
  }

  /* ==================== MENANG & KALAH ==================== */
  function checkWin() {
    const safeCells = state.rows * state.cols - state.totalMines;
    if (state.revealedCount < safeCells) return;

    state.gameStatus = 'won';
    stopTimer();
    const finishSeconds = Math.max(1, getElapsedSeconds());
    dom.timerDisplay.textContent = formatTimeCounter(finishSeconds);
    setFace('😎');

    // Otomatis beri bendera pada semua bom tersisa sebagai penanda visual rapi
    for (let r = 0; r < state.rows; r++) {
      for (let c = 0; c < state.cols; c++) {
        const cell = state.grid[r][c];
        if (cell.isMine && !cell.flagged) {
          cell.flagged = true;
          state.flagsPlaced++;
          updateCellUI(r, c);
        }
      }
    }
    updateMineCounter();

    // Update statistik & cek rekor
    const st = data.stats[state.diffKey];
    st.played++;
    st.won++;
    let isNewRecord = false;
    if (!state.isRetryBoard) {
      if (st.bestTime === null || finishSeconds < st.bestTime) {
        st.bestTime = finishSeconds;
        isNewRecord = true;
      }
    }
    saveData(data);
    renderAllStats();

    // Suara + Confetti + Modal Menang
    sound.playWin();
    confetti.burst(150);

    dom.winDiffValue.textContent = `${DIFFICULTIES[state.diffKey].label} (${state.cols}×${state.rows})`;
    dom.winTimeValue.textContent = `${finishSeconds} detik`;
    dom.winBestValue.textContent = st.bestTime !== null ? `${st.bestTime} detik` : '—';
    dom.winRecordBadge.classList.toggle('hidden', !isNewRecord);
    dom.winRetryNote.classList.toggle('hidden', !state.isRetryBoard);
    dom.winModal.classList.remove('hidden');
  }

  function triggerLoss(explodedCoords) {
    state.gameStatus = 'lost';
    stopTimer();
    setFace('😵');
    clearChordPreview();

    const explodedSet = new Set(explodedCoords.map((p) => `${p.r},${p.c}`));

    // Tampilkan semua bom, bom meledak merah, dan bendera salah dengan silang
    for (let r = 0; r < state.rows; r++) {
      for (let c = 0; c < state.cols; c++) {
        const cell = state.grid[r][c];
        if (cell.isMine) {
          if (explodedSet.has(`${r},${c}`)) {
            cell.exploded = true;
            cell.revealed = true;
            updateCellUI(r, c);
          } else if (!cell.flagged) {
            cell.revealed = true;
            updateCellUI(r, c);
          }
        } else if (cell.flagged) {
          cell.wrongFlag = true;
          updateCellUI(r, c);
        }
      }
    }

    // Update statistik kalah
    data.stats[state.diffKey].played++;
    saveData(data);
    renderAllStats();

    // Efek getar & ledakan
    dom.board.classList.remove('shake');
    void dom.board.offsetWidth;
    dom.board.classList.add('shake');
    sound.playExplosion();

    const safeRemaining = (state.rows * state.cols - state.totalMines) - state.revealedCount;
    dom.loseSummary.textContent =
      `Waktu: ${getElapsedSeconds()} detik • Tersisa ${safeRemaining} kotak aman. Semua bom telah ditampilkan.`;

    // Tampilkan bom dulu, baru muncul tombol COBA LAGI / ULANGI PAPAN INI
    clearTimeout(state.loseBannerTimeout);
    state.loseBannerTimeout = setTimeout(() => {
      if (state.gameStatus === 'lost' && state.screen === 'game') {
        dom.loseBanner.classList.remove('hidden');
        dom.btnLoseReopen.classList.add('hidden');
      }
    }, LOSE_BANNER_DELAY_MS);
  }

  function hideLoseUI() {
    dom.loseBanner.classList.add('hidden');
    dom.btnLoseReopen.classList.add('hidden');
  }

  /* ==================== PAUSE & MODE ==================== */
  function togglePause(forceState = null) {
    if (state.screen !== 'game') return;
    if (state.gameStatus === 'won' || state.gameStatus === 'lost') return;

    const nextPause = forceState !== null ? forceState : !state.isPaused;
    if (nextPause === state.isPaused) return;
    state.isPaused = nextPause;

    if (state.isPaused) {
      if (state.gameStatus === 'playing') stopTimer();
      dom.pauseOverlay.classList.remove('hidden');
      dom.pauseIcon.textContent = '▶️';
      dom.pauseLabel.textContent = 'Lanjut';
    } else {
      dom.pauseOverlay.classList.add('hidden');
      dom.pauseIcon.textContent = '⏸';
      dom.pauseLabel.textContent = 'Pause';
      if (state.gameStatus === 'playing') startTimer();
    }
  }

  function setInputMode(mode) {
    state.inputMode = mode === 'flag' ? 'flag' : 'dig';
    const isFlag = state.inputMode === 'flag';
    dom.btnModeDig.classList.toggle('active', !isFlag);
    dom.btnModeDig.setAttribute('aria-pressed', String(!isFlag));
    dom.btnModeFlag.classList.toggle('active', isFlag);
    dom.btnModeFlag.setAttribute('aria-pressed', String(isFlag));
  }

  /* ==================== NAVIGASI & KONFIRMASI ==================== */
  function goToStartScreen() {
    confetti.stop();
    clearTimeout(state.loseBannerTimeout);
    stopTimer();
    hideLoseUI();
    hideToast();
    dom.winModal.classList.add('hidden');
    dom.pauseOverlay.classList.add('hidden');
    dom.settingsPopover.classList.add('hidden');
    dom.btnSettingsToggle.setAttribute('aria-expanded', 'false');
    state.isPaused = false;
    state.screen = 'start';
    dom.gameScreen.classList.remove('active');
    dom.startScreen.classList.add('active');
    renderAllStats();
  }

  function requestConfirm(title, message, onConfirm, yesLabel = 'Ya, Lanjutkan') {
    dom.confirmTitle.textContent = title;
    dom.confirmMessage.textContent = message;
    dom.btnConfirmYes.textContent = yesLabel;
    state.confirmCallback = onConfirm;
    dom.confirmModal.classList.remove('hidden');
  }

  function closeConfirm() {
    dom.confirmModal.classList.add('hidden');
    state.confirmCallback = null;
  }

  /* ==================== INPUT: LAPTOP (MOUSE) & HP (TOUCH + LONG PRESS + PINCH ZOOM) ==================== */
  let suppressMouseUntil = 0;
  let suppressClickUntil = 0;

  let longPressTimer = null;
  let longPressTriggered = false;
  let touchStartCell = null;
  let touchStartPos = null;
  let touchMoved = false;

  // Pinch-to-Zoom state
  let isPinching = false;
  let pinchStartDist = 0;
  let pinchStartSize = 32;
  let pinchMidX = 0;
  let pinchMidY = 0;

  function getCellCoordsFromTarget(target) {
    const cellEl = target.closest('.cell');
    if (!cellEl || !dom.board.contains(cellEl)) return null;
    return {
      r: Number(cellEl.dataset.r),
      c: Number(cellEl.dataset.c)
    };
  }

  function clearLongPress() {
    if (longPressTimer !== null) {
      clearTimeout(longPressTimer);
      longPressTimer = null;
    }
  }

  // Nonaktifkan menu klik kanan bawaan browser di area papan
  dom.boardViewport.addEventListener('contextmenu', (e) => {
    e.preventDefault();
  });

  dom.board.addEventListener('contextmenu', (e) => {
    e.preventDefault();
    if (Date.now() < suppressMouseUntil) return;
    const coords = getCellCoordsFromTarget(e.target);
    if (!coords) return;
    sound.ensureContext();
    toggleFlag(coords.r, coords.c);
  });

  // Mouse handlers (Laptop)
  dom.board.addEventListener('mousedown', (e) => {
    if (Date.now() < suppressMouseUntil) return;
    if (e.button !== 0 || e.ctrlKey) return;
    if (state.isPaused || state.gameStatus === 'won' || state.gameStatus === 'lost') return;
    const coords = getCellCoordsFromTarget(e.target);
    if (!coords) return;
    const cell = state.grid[coords.r][coords.c];
    if (!cell.flagged) {
      setFace('😮');
    }
    if (cell.revealed && cell.adjacentMines > 0) {
      showChordPreview(coords.r, coords.c);
    }
  });

  window.addEventListener('mouseup', () => {
    clearChordPreview();
    if (state.gameStatus === 'playing' || state.gameStatus === 'idle') {
      setFace('🙂');
    }
  });

  dom.board.addEventListener('mouseleave', () => {
    clearChordPreview();
  });

  dom.board.addEventListener('click', (e) => {
    if (Date.now() < suppressMouseUntil || Date.now() < suppressClickUntil) return;
    if (e.ctrlKey) return;
    const coords = getCellCoordsFromTarget(e.target);
    if (!coords) return;
    sound.ensureContext();
    handlePrimaryAction(coords.r, coords.c);
  });

  // Touch handlers (HP: Scroll, Pinch-to-Zoom, Long Press Bendera, Ketuk Akurat)
  dom.boardViewport.addEventListener('touchstart', (e) => {
    sound.ensureContext();
    suppressMouseUntil = Date.now() + 700;

    if (e.touches.length >= 2) {
      // Mulai pinch-to-zoom — batalkan long press & reset emoji
      clearLongPress();
      clearChordPreview();
      longPressTriggered = false;
      touchMoved = true;
      isPinching = true;

      const t1 = e.touches[0];
      const t2 = e.touches[1];
      pinchStartDist = Math.hypot(t1.clientX - t2.clientX, t1.clientY - t2.clientY);
      pinchStartSize = state.cellSize;

      const rect = dom.boardViewport.getBoundingClientRect();
      pinchMidX = (t1.clientX + t2.clientX) / 2 - rect.left;
      pinchMidY = (t1.clientY + t2.clientY) / 2 - rect.top;

      if (state.gameStatus === 'playing' || state.gameStatus === 'idle') {
        setFace('🙂');
      }
      return;
    }

    if (e.touches.length === 1 && !isPinching) {
      const touch = e.touches[0];
      touchStartPos = { x: touch.clientX, y: touch.clientY };
      touchMoved = false;
      longPressTriggered = false;
      touchStartCell = getCellCoordsFromTarget(e.target);

      if (touchStartCell && !state.isPaused && (state.gameStatus === 'idle' || state.gameStatus === 'playing')) {
        const cell = state.grid[touchStartCell.r][touchStartCell.c];
        if (!cell.flagged) {
          setFace('😮');
        }
        if (cell.revealed && cell.adjacentMines > 0) {
          showChordPreview(touchStartCell.r, touchStartCell.c);
        }
        if (!cell.revealed) {
          const targetCoords = { ...touchStartCell };
          longPressTimer = setTimeout(() => {
            if (!touchMoved && !isPinching) {
              longPressTriggered = true;
              toggleFlag(targetCoords.r, targetCoords.c);
              if (state.gameStatus === 'playing' || state.gameStatus === 'idle') {
                setFace('🙂');
              }
            }
          }, LONG_PRESS_MS);
        }
      }
    }
  }, { passive: true });

  dom.boardViewport.addEventListener('touchmove', (e) => {
    suppressMouseUntil = Date.now() + 700;

    if (e.touches.length >= 2 && isPinching) {
      e.preventDefault(); // Blokir zoom halaman bawaan saat cubit papan
      const t1 = e.touches[0];
      const t2 = e.touches[1];
      const currentDist = Math.hypot(t1.clientX - t2.clientX, t1.clientY - t2.clientY);
      if (pinchStartDist > 0) {
        const ratio = currentDist / pinchStartDist;
        const targetSize = Math.max(MIN_CELL_SIZE, Math.min(MAX_CELL_SIZE, Math.round(pinchStartSize * ratio)));
        if (targetSize !== state.cellSize) {
          const rect = dom.boardViewport.getBoundingClientRect();
          const midX = (t1.clientX + t2.clientX) / 2 - rect.left;
          const midY = (t1.clientY + t2.clientY) / 2 - rect.top;
          const oldScrollW = Math.max(1, dom.boardViewport.scrollWidth);
          const oldScrollH = Math.max(1, dom.boardViewport.scrollHeight);
          const anchorX = (dom.boardViewport.scrollLeft + (midX || pinchMidX)) / oldScrollW;
          const anchorY = (dom.boardViewport.scrollTop + (midY || pinchMidY)) / oldScrollH;

          setCellSize(targetSize);

          dom.boardViewport.scrollLeft = anchorX * dom.boardViewport.scrollWidth - (midX || pinchMidX);
          dom.boardViewport.scrollTop = anchorY * dom.boardViewport.scrollHeight - (midY || pinchMidY);
        }
      }
      return;
    }

    if (e.touches.length === 1 && touchStartPos && !touchMoved) {
      const touch = e.touches[0];
      const dist = Math.hypot(touch.clientX - touchStartPos.x, touch.clientY - touchStartPos.y);
      if (dist > MOVE_CANCEL_PX) {
        touchMoved = true;
        clearLongPress();
        clearChordPreview();
        if (state.gameStatus === 'playing' || state.gameStatus === 'idle') {
          setFace('🙂');
        }
      }
    }
  }, { passive: false });

  function handleTouchEnd(e) {
    suppressMouseUntil = Date.now() + 700;
    clearLongPress();
    clearChordPreview();

    if (state.gameStatus === 'playing' || state.gameStatus === 'idle') {
      setFace('🙂');
    }

    if (isPinching) {
      if (e.touches.length === 0) {
        isPinching = false;
        suppressClickUntil = Date.now() + 300;
        touchStartCell = null;
        touchStartPos = null;
      }
      return;
    }

    if (e.touches.length === 0) {
      if (!touchMoved && !longPressTriggered && touchStartCell && Date.now() >= suppressClickUntil) {
        handlePrimaryAction(touchStartCell.r, touchStartCell.c);
      }
      touchStartCell = null;
      touchStartPos = null;
      touchMoved = false;
      longPressTriggered = false;
    }
  }

  dom.boardViewport.addEventListener('touchend', handleTouchEnd, { passive: true });
  dom.boardViewport.addEventListener('touchcancel', handleTouchEnd, { passive: true });

  /* ==================== BINDING SEMUA TOMBOL & MODAL ==================== */
  // Tema, Mode Gelap/Terang, Suara
  dom.themeSelect.addEventListener('change', (e) => setTheme(e.target.value));
  dom.themeSelectGame.addEventListener('change', (e) => setTheme(e.target.value));
  dom.btnModeToggle.addEventListener('click', toggleColorMode);
  dom.btnModeToggleGame.addEventListener('click', toggleColorMode);
  dom.btnSoundToggle.addEventListener('click', toggleSound);
  dom.btnSoundToggleGame.addEventListener('click', toggleSound);

  // Pilih kesulitan
  document.querySelectorAll('.btn-play-diff').forEach((btn) => {
    btn.addEventListener('click', () => {
      sound.ensureContext();
      startGame(btn.dataset.diff);
    });
  });

  // Validasi & Mulai Kustom
  [dom.customRows, dom.customCols, dom.customMines].forEach((input) => {
    input.addEventListener('input', () => validateCustomInputs(true));
  });

  dom.btnPlayCustom.addEventListener('click', () => {
    sound.ensureContext();
    const res = validateCustomInputs(true);
    if (!res.valid) {
      sound.playSoftTick();
      return;
    }
    startGame('custom', { rows: res.rows, cols: res.cols, mines: res.mines });
  });

  // Reset Statistik
  dom.btnResetStats.addEventListener('click', () => {
    requestConfirm(
      'Reset Semua Statistik?',
      'Semua waktu tercepat, total main, total menang, dan persen kemenangan akan dihapus permanen.',
      () => {
        data.stats = createDefaultData().stats;
        saveData(data);
        renderAllStats();
      },
      'Ya, Reset'
    );
  });

  // Topbar Permainan
  dom.btnBackMenu.addEventListener('click', () => {
    if (state.gameStatus === 'playing') {
      requestConfirm(
        'Kembali ke Menu?',
        'Permainan yang sedang berlangsung akan dihentikan.',
        () => goToStartScreen(),
        'Ya, ke Menu'
      );
    } else {
      goToStartScreen();
    }
  });

  dom.btnPause.addEventListener('click', () => togglePause());
  dom.btnResume.addEventListener('click', () => togglePause(false));
  dom.btnRestartFromPause.addEventListener('click', () => startGame(state.diffKey));
  dom.btnMenuFromPause.addEventListener('click', () => goToStartScreen());

  // Popover tampilan di layar main
  dom.btnSettingsToggle.addEventListener('click', (e) => {
    e.stopPropagation();
    const isHidden = dom.settingsPopover.classList.toggle('hidden');
    dom.btnSettingsToggle.setAttribute('aria-expanded', String(!isHidden));
  });

  document.addEventListener('click', (e) => {
    if (!dom.settingsPopover.classList.contains('hidden')) {
      if (!dom.settingsPopover.contains(e.target) && !dom.btnSettingsToggle.contains(e.target)) {
        dom.settingsPopover.classList.add('hidden');
        dom.btnSettingsToggle.setAttribute('aria-expanded', 'false');
      }
    }
  });

  // Wajah emoji: klik untuk main ulang
  dom.btnFace.addEventListener('click', () => {
    sound.ensureContext();
    startGame(state.diffKey);
  });

  // Mode Gali / Mode Bendera
  dom.btnModeDig.addEventListener('click', () => setInputMode('dig'));
  dom.btnModeFlag.addEventListener('click', () => setInputMode('flag'));

  // Zoom controls
  dom.btnZoomOut.addEventListener('click', () => setCellSize(state.cellSize - ZOOM_STEP));
  dom.btnZoomIn.addEventListener('click', () => setCellSize(state.cellSize + ZOOM_STEP));
  dom.btnZoomReset.addEventListener('click', () => {
    state.baseCellSize = calcAutoCellSize(state.cols);
    setCellSize(state.baseCellSize);
  });

  // Banner Kalah
  dom.btnRetryNew.addEventListener('click', () => {
    sound.ensureContext();
    startGame(state.diffKey);
  });
  dom.btnRetrySame.addEventListener('click', () => {
    sound.ensureContext();
    startGame(state.diffKey, null, { retrySameBoard: true });
  });
  dom.btnLoseMenu.addEventListener('click', () => goToStartScreen());
  dom.btnLoseHide.addEventListener('click', () => {
    dom.loseBanner.classList.add('hidden');
    dom.btnLoseReopen.classList.remove('hidden');
  });
  dom.btnLoseReopen.addEventListener('click', () => {
    dom.btnLoseReopen.classList.add('hidden');
    dom.loseBanner.classList.remove('hidden');
  });

  // Modal Menang
  dom.btnWinAgain.addEventListener('click', () => {
    sound.ensureContext();
    startGame(state.diffKey);
  });
  dom.btnWinMenu.addEventListener('click', () => goToStartScreen());
  dom.btnWinClose.addEventListener('click', () => {
    confetti.stop();
    dom.winModal.classList.add('hidden');
  });

  // Modal Cara Bermain
  function openHowTo() {
    dom.howtoModal.classList.remove('hidden');
  }
  function closeHowTo() {
    dom.howtoModal.classList.add('hidden');
  }
  dom.btnHowtoStart.addEventListener('click', openHowTo);
  dom.btnHowtoGame.addEventListener('click', openHowTo);
  dom.btnHowtoClose.addEventListener('click', closeHowTo);
  dom.btnHowtoOk.addEventListener('click', closeHowTo);
  dom.howtoModal.addEventListener('click', (e) => {
    if (e.target === dom.howtoModal) closeHowTo();
  });

  // Modal Konfirmasi
  dom.btnConfirmCancel.addEventListener('click', closeConfirm);
  dom.btnConfirmYes.addEventListener('click', () => {
    const fn = state.confirmCallback;
    closeConfirm();
    if (typeof fn === 'function') fn();
  });
  dom.confirmModal.addEventListener('click', (e) => {
    if (e.target === dom.confirmModal) closeConfirm();
  });

  // Pintasan Keyboard
  document.addEventListener('keydown', (e) => {
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;

    if (e.key === 'Escape') {
      if (!dom.confirmModal.classList.contains('hidden')) {
        closeConfirm();
        return;
      }
      if (!dom.howtoModal.classList.contains('hidden')) {
        closeHowTo();
        return;
      }
      if (!dom.winModal.classList.contains('hidden')) {
        confetti.stop();
        dom.winModal.classList.add('hidden');
        return;
      }
      if (!dom.settingsPopover.classList.contains('hidden')) {
        dom.settingsPopover.classList.add('hidden');
        dom.btnSettingsToggle.setAttribute('aria-expanded', 'false');
        return;
      }
      if (state.screen === 'game') {
        togglePause();
      }
      return;
    }

    if (state.screen !== 'game') return;
    if (e.key.toLowerCase() === 'p') {
      togglePause();
    } else if (e.key.toLowerCase() === 'f') {
      setInputMode(state.inputMode === 'dig' ? 'flag' : 'dig');
    } else if (e.key.toLowerCase() === 'r') {
      if (dom.howtoModal.classList.contains('hidden') && dom.confirmModal.classList.contains('hidden')) {
        startGame(state.diffKey);
      }
    }
  });

  window.addEventListener('resize', () => {
    if (state.screen === 'game') {
      updateScrollHint();
    }
  });

  /* ==================== BOOT ==================== */
  applyAppearance();
  renderAllStats();
  validateCustomInputs(false);
})();