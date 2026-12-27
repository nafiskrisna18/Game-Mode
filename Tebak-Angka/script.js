(() => {
  'use strict';

  /* ==================== CONSTANTS ==================== */
  const STORAGE_KEY = 'tebakAngkaData_v1';

  const DIFFICULTIES = {
    mudah: {
      id: 'mudah',
      label: 'Mudah',
      min: 1,
      max: 50,
      maxAttempts: 10,
      heatEnabled: true,
      baseScore: 100,
      bonusPerAttempt: 25
    },
    sedang: {
      id: 'sedang',
      label: 'Sedang',
      min: 1,
      max: 100,
      maxAttempts: 7,
      heatEnabled: true,
      baseScore: 200,
      bonusPerAttempt: 50
    },
    sulit: {
      id: 'sulit',
      label: 'Sulit',
      min: 1,
      max: 500,
      maxAttempts: 9,
      heatEnabled: true,
      baseScore: 350,
      bonusPerAttempt: 80
    },
    mustahil: {
      id: 'mustahil',
      label: 'Mustahil',
      min: 1,
      max: 1000,
      maxAttempts: 10,
      heatEnabled: false,
      baseScore: 500,
      bonusPerAttempt: 120
    }
  };

  const MODE_DESCRIPTIONS = {
    solo: 'Lawan komputer dan tebak angka rahasia sebelum kesempatanmu habis.',
    timeAttack: 'Waktu 60 detik! Setiap jawaban benar memberi angka baru & +15 detik.',
    twoPlayer: 'Main bergantian di 1 HP. Siapa menebak paling sedikit percobaan, dia menang!'
  };

  const HEAT_LEVELS = [
    { level: 0, label: 'Sangat Dingin', freq: 196.0 },
    { level: 1, label: 'Dingin', freq: 261.63 },
    { level: 2, label: 'Hangat', freq: 349.23 },
    { level: 3, label: 'Panas', freq: 466.16 },
    { level: 4, label: 'Sangat Panas', freq: 587.33 }
  ];

  const TIME_ATTACK_START = 60;
  const TIME_ATTACK_BONUS = 15;

  /* ==================== PERSISTENCE ==================== */
  function loadStore() {
    const prefersDark =
      window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    const defaults = {
      highScores: {
        mudah: 0,
        sedang: 0,
        sulit: 0,
        mustahil: 0,
        timeAttack: 0
      },
      stats: {
        totalPlayed: 0,
        totalWins: 0,
        fastestGuess: null
      },
      soundEnabled: true,
      theme: prefersDark ? 'dark' : 'light'
    };

    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaults;
      const parsed = JSON.parse(raw);
      return {
        highScores: { ...defaults.highScores, ...(parsed.highScores || {}) },
        stats: { ...defaults.stats, ...(parsed.stats || {}) },
        soundEnabled:
          typeof parsed.soundEnabled === 'boolean' ? parsed.soundEnabled : defaults.soundEnabled,
        theme: parsed.theme === 'dark' || parsed.theme === 'light' ? parsed.theme : defaults.theme
      };
    } catch {
      return defaults;
    }
  }

  function saveStore() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
    } catch {
      // Abaikan jika penyimpanan browser dibatasi
    }
  }

  let store = loadStore();

  /* ==================== STATE ==================== */
  let selectedMode = 'solo'; // 'solo' | 'timeAttack' | 'twoPlayer'
  let selectedDiff = 'sedang';
  let activeScreen = 'start';

  // Active Game Round State
  let game = {
    mode: 'solo',
    diffId: 'sedang',
    secret: 0,
    initMin: 1,
    initMax: 100,
    curMin: 1,
    curMax: 100,
    maxAttempts: 7,
    attempts: 0,
    heatEnabled: true,
    guesses: [], // { value, status: 'low'|'high'|'win', heatObj }
    guessedSet: new Set(),
    lastGuess: null,
    isTransitioning: false,
    // Time attack fields
    timeLeft: TIME_ATTACK_START,
    taSolved: 0,
    // Reset timer refs
    timerId: null,
    transitionTimerId: null
  };

  // Two-Player Session State
  let tp = {
    names: ['Pemain 1', 'Pemain 2'],
    roundNumber: 1,
    phase: 'p1_sets', // 'p1_sets' | 'p2_guesses' | 'p2_sets' | 'p1_guesses'
    pendingSecret: 0,
    pendingMin: 1,
    pendingMax: 100,
    currentRound: {
      p2: null, // { attempts, min, max, forfeited }
      p1: null
    },
    wins: [0, 0], // [p1Wins, p2Wins]
    roundsHistory: [] // { round, p1Attempts, p2Attempts, p1Range, p2Range, winnerText }
  };

  let resetStatsArmed = false;
  let resetStatsTimer = null;

  /* ==================== DOM REFS ==================== */
  const el = {
    html: document.documentElement,
    confettiCanvas: document.getElementById('confetti-canvas'),
    btnSound: document.getElementById('btn-sound'),
    soundIcon: document.getElementById('sound-icon'),
    soundLabel: document.getElementById('sound-label'),
    btnTheme: document.getElementById('btn-theme'),
    themeIcon: document.getElementById('theme-icon'),
    themeLabel: document.getElementById('theme-label'),

    screens: {
      start: document.getElementById('screen-start'),
      '2p-setup': document.getElementById('screen-2p-setup'),
      '2p-handoff': document.getElementById('screen-2p-handoff'),
      game: document.getElementById('screen-game'),
      '2p-turn-done': document.getElementById('screen-2p-turn-done'),
      result: document.getElementById('screen-result'),
      '2p-scoreboard': document.getElementById('screen-2p-scoreboard')
    },

    // Start
    modeTabs: document.querySelectorAll('.mode-tab'),
    modeDesc: document.getElementById('mode-description'),
    difficultyPanel: document.getElementById('difficulty-panel'),
    diffCards: document.querySelectorAll('.diff-card'),
    timeAttackBestRow: document.getElementById('time-attack-best-row'),
    bestMudah: document.getElementById('best-mudah'),
    bestSedang: document.getElementById('best-sedang'),
    bestSulit: document.getElementById('best-sulit'),
    bestMustahil: document.getElementById('best-mustahil'),
    bestTimeAttack: document.getElementById('best-timeAttack'),
    twoPlayerPanel: document.getElementById('two-player-panel'),
    p1NameInput: document.getElementById('p1-name'),
    p2NameInput: document.getElementById('p2-name'),
    btnStartGame: document.getElementById('btn-start-game'),
    btnResetStats: document.getElementById('btn-reset-stats'),
    statPlayed: document.getElementById('stat-played'),
    statWins: document.getElementById('stat-wins'),
    statFastest: document.getElementById('stat-fastest'),

    // 2P Setup
    btn2pCancelSetup: document.getElementById('btn-2p-cancel-setup'),
    p2SetupRoundPill: document.getElementById('p2-setup-round-pill'),
    p2SetupTitle: document.getElementById('p2-setup-title'),
    p2SetupSubtitle: document.getElementById('p2-setup-subtitle'),
    presetChips: document.querySelectorAll('.chip-btn'),
    p2MinInput: document.getElementById('p2-min-input'),
    p2MaxInput: document.getElementById('p2-max-input'),
    p2SecretInput: document.getElementById('p2-secret-input'),
    btnToggleSecret: document.getElementById('btn-toggle-secret'),
    p2SetupError: document.getElementById('p2-setup-error'),
    btn2pConfirmSecret: document.getElementById('btn-2p-confirm-secret'),

    // 2P Handoff
    handoffTitle: document.getElementById('handoff-title'),
    handoffDesc: document.getElementById('handoff-desc'),
    handoffRangeInfo: document.getElementById('handoff-range-info'),
    btn2pReady: document.getElementById('btn-2p-ready'),

    // Game
    btnBackMenu: document.getElementById('btn-back-menu'),
    btnQuickRestart: document.getElementById('btn-quick-restart'),
    gameModeBadge: document.getElementById('game-mode-badge'),
    gameCounterBadge: document.getElementById('game-counter-badge'),
    timerWrap: document.getElementById('timer-wrap'),
    timerText: document.getElementById('timer-text'),
    taScoreText: document.getElementById('ta-score-text'),
    timerBar: document.getElementById('timer-bar'),
    mysteryCard: document.getElementById('mystery-card'),
    mysteryBack: document.getElementById('mystery-back'),
    mysteryNum: document.getElementById('mystery-num'),
    mysteryCaption: document.getElementById('mystery-caption'),
    heatLabel: document.getElementById('heat-label'),
    heatTrackWrap: document.getElementById('heat-track-wrap'),
    heatDim: document.getElementById('heat-dim'),
    heatThumb: document.getElementById('heat-thumb'),
    heatDisabledMsg: document.getElementById('heat-disabled-msg'),
    rangeText: document.getElementById('range-text'),
    rangeElimLeft: document.getElementById('range-elim-left'),
    rangeActive: document.getElementById('range-active'),
    rangeElimRight: document.getElementById('range-elim-right'),
    rangePin: document.getElementById('range-pin'),
    rangeInitMin: document.getElementById('range-init-min'),
    rangeInitMax: document.getElementById('range-init-max'),
    gameFeedback: document.getElementById('game-feedback'),
    guessInput: document.getElementById('guess-input'),
    btnGuess: document.getElementById('btn-guess'),
    btnToggleKeypad: document.getElementById('btn-toggle-keypad'),
    btn2pForfeit: document.getElementById('btn-2p-forfeit'),
    gameKeypad: document.getElementById('game-keypad'),
    historyCount: document.getElementById('history-count'),
    historyList: document.getElementById('history-list'),

    // 2P Turn Done
    p2MidEmoji: document.getElementById('p2-mid-emoji'),
    p2MidTitle: document.getElementById('p2-mid-title'),
    p2MidSubtitle: document.getElementById('p2-mid-subtitle'),
    p2MidSecret: document.getElementById('p2-mid-secret'),
    p2MidAttempts: document.getElementById('p2-mid-attempts'),
    p2MidRange: document.getElementById('p2-mid-range'),
    btn2pNextTurn: document.getElementById('btn-2p-next-turn'),

    // Result
    resultEmoji: document.getElementById('result-emoji'),
    resultTitle: document.getElementById('result-title'),
    resultPlayerTitleWrap: document.getElementById('result-player-title-wrap'),
    resultPlayerTitle: document.getElementById('result-player-title'),
    resultNewRecord: document.getElementById('result-new-record'),
    resultSecretWrap: document.getElementById('result-secret-wrap'),
    resultSecretLabel: document.getElementById('result-secret-label'),
    resultSecretNum: document.getElementById('result-secret-num'),
    resStat1Label: document.getElementById('res-stat1-label'),
    resStat1Val: document.getElementById('res-stat1-val'),
    resStat2Label: document.getElementById('res-stat2-label'),
    resStat2Val: document.getElementById('res-stat2-val'),
    resStat3Label: document.getElementById('res-stat3-label'),
    resStat3Val: document.getElementById('res-stat3-val'),
    btnResultReplay: document.getElementById('btn-result-replay'),
    btnResultMenu: document.getElementById('btn-result-menu'),

    // 2P Scoreboard
    p2WinnerHeadline: document.getElementById('p2-winner-headline'),
    p2WinnerSub: document.getElementById('p2-winner-sub'),
    sbCardP1: document.getElementById('sb-card-p1'),
    sbCardP2: document.getElementById('sb-card-p2'),
    sbP1Name: document.getElementById('sb-p1-name'),
    sbP1Attempts: document.getElementById('sb-p1-attempts'),
    sbP1Range: document.getElementById('sb-p1-range'),
    sbP1Wins: document.getElementById('sb-p1-wins'),
    sbP2Name: document.getElementById('sb-p2-name'),
    sbP2Attempts: document.getElementById('sb-p2-attempts'),
    sbP2Range: document.getElementById('sb-p2-range'),
    sbP2Wins: document.getElementById('sb-p2-wins'),
    p2RoundCount: document.getElementById('p2-round-count'),
    p2RoundsList: document.getElementById('p2-rounds-list'),
    btn2pNewRound: document.getElementById('btn-2p-new-round'),
    btn2pMenu: document.getElementById('btn-2p-menu')
  };

  /* ==================== WEB AUDIO API ==================== */
  let audioCtx = null;

  function ensureAudio() {
    if (!store.soundEnabled) return null;
    try {
      if (!audioCtx) {
        const AudioClass = window.AudioContext || window.webkitAudioContext;
        if (!AudioClass) return null;
        audioCtx = new AudioClass();
      }
      if (audioCtx.state === 'suspended') {
        audioCtx.resume().catch(() => {});
      }
      return audioCtx;
    } catch {
      return null;
    }
  }

  function playTone(freq, duration, type = 'sine', volume = 0.14, delay = 0, endFreq = null) {
    const ctx = ensureAudio();
    if (!ctx) return;
    try {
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
      osc.stop(now + duration + 0.02);
    } catch {
      // Aman diabaikan jika audio gagal
    }
  }

  const sfx = {
    click() {
      playTone(540, 0.055, 'triangle', 0.07);
    },
    warn() {
      playTone(210, 0.09, 'sawtooth', 0.07, 0);
      playTone(170, 0.12, 'sawtooth', 0.07, 0.1);
    },
    wrongNeutral() {
      playTone(240, 0.16, 'triangle', 0.13, 0, 180);
    },
    wrongHeat(heatLevel) {
      const base = HEAT_LEVELS[heatLevel]?.freq || 260;
      const wave = heatLevel >= 3 ? 'triangle' : 'sine';
      playTone(base, 0.18, wave, 0.14, 0, base * (heatLevel >= 3 ? 1.12 : 0.94));
      if (heatLevel === 4) {
        playTone(base * 1.18, 0.16, 'sine', 0.12, 0.09);
      }
    },
    bonus() {
      playTone(523.25, 0.11, 'triangle', 0.13, 0);
      playTone(659.25, 0.11, 'triangle', 0.13, 0.08);
      playTone(783.99, 0.22, 'triangle', 0.15, 0.16);
    },
    tick() {
      playTone(880, 0.045, 'sine', 0.05);
    },
    win() {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((f, i) => playTone(f, i === 3 ? 0.42 : 0.14, 'triangle', 0.15, i * 0.095));
    },
    lose() {
      playTone(392.0, 0.2, 'sawtooth', 0.09, 0, 349.23);
      playTone(329.63, 0.22, 'sawtooth', 0.09, 0.19, 293.66);
      playTone(261.63, 0.45, 'sawtooth', 0.1, 0.4, 196.0);
    }
  };

  /* ==================== CONFETTI ==================== */
  let confettiParticles = [];
  let confettiRaf = null;

  function stopConfetti() {
    if (confettiRaf) {
      cancelAnimationFrame(confettiRaf);
      confettiRaf = null;
    }
    confettiParticles = [];
    const ctx = el.confettiCanvas.getContext('2d');
    if (ctx) ctx.clearRect(0, 0, el.confettiCanvas.width, el.confettiCanvas.height);
  }

  function launchConfetti() {
    stopConfetti();
    const canvas = el.confettiCanvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth;
    const h = window.innerHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const colors = ['#6366f1', '#8b5cf6', '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#ec4899'];
    const count = 110;
    for (let i = 0; i < count; i++) {
      confettiParticles.push({
        x: w * 0.5 + (Math.random() - 0.5) * w * 0.35,
        y: -20 - Math.random() * 140,
        vx: (Math.random() - 0.5) * 7,
        vy: 2.5 + Math.random() * 4.2,
        size: 6 + Math.random() * 7,
        color: colors[i % colors.length],
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.2,
        life: 160 + Math.random() * 80
      });
    }

    function step() {
      ctx.clearRect(0, 0, w, h);
      let alive = 0;
      for (const p of confettiParticles) {
        if (p.life <= 0 || p.y > h + 30) continue;
        alive++;
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.06;
        p.vx *= 0.992;
        p.rot += p.vRot;
        p.life -= 1;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.globalAlpha = Math.min(1, p.life / 45);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size * 0.55);
        ctx.restore();
      }
      if (alive > 0) {
        confettiRaf = requestAnimationFrame(step);
      } else {
        stopConfetti();
      }
    }

    confettiRaf = requestAnimationFrame(step);
  }

  /* ==================== HELPERS ==================== */
  const mobileMedia = window.matchMedia('(max-width: 768px), (pointer: coarse)');

  function syncInputReadOnlyMode() {
    const isMobile = mobileMedia.matches;
    if (isMobile) {
      el.guessInput.readOnly = true;
      el.guessInput.setAttribute('inputmode', 'none');
      el.p2SecretInput.readOnly = true;
      el.p2SecretInput.setAttribute('inputmode', 'none');
    } else {
      el.guessInput.readOnly = false;
      el.guessInput.setAttribute('inputmode', 'numeric');
      el.p2SecretInput.readOnly = false;
      el.p2SecretInput.setAttribute('inputmode', 'numeric');
    }
  }

  function randomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function sanitizeDigits(str) {
    return String(str || '').replace(/[^0-9]/g, '');
  }

  function clearAllTimers() {
    if (game.timerId) {
      clearInterval(game.timerId);
      game.timerId = null;
    }
    if (game.transitionTimerId) {
      clearTimeout(game.transitionTimerId);
      game.transitionTimerId = null;
    }
  }

  function showScreen(name) {
    activeScreen = name;
    Object.entries(el.screens).forEach(([key, node]) => {
      node.classList.toggle('active', key === name);
    });
    if (name !== 'result') {
      stopConfetti();
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function shakeElement(node) {
    node.classList.remove('shake');
    void node.offsetWidth; // trigger reflow
    node.classList.add('shake');
  }

  function getHeatInfo(guess, secret, initMin, initMax) {
    const distance = Math.abs(guess - secret);
    const span = Math.max(1, initMax - initMin);
    const ratio = distance / span;

    let levelIdx = 0;
    if (distance === 0 || ratio <= 0.04 || (span >= 10 && distance <= 2)) {
      levelIdx = 4;
    } else if (ratio <= 0.10) {
      levelIdx = 3;
    } else if (ratio <= 0.22) {
      levelIdx = 2;
    } else if (ratio <= 0.40) {
      levelIdx = 1;
    } else {
      levelIdx = 0;
    }

    const rawPct = Math.round((1 - ratio) * 100);
    const pct = distance === 0 ? 100 : Math.max(6, Math.min(96, rawPct));
    return { ...HEAT_LEVELS[levelIdx], pct, distance };
  }

  function getPlayerTitle(attempts) {
    if (attempts <= 3) return 'Master Tebak Angka';
    if (attempts <= 5) return 'Ahli Logika';
    if (attempts <= 7) return 'Penebak Handal';
    return 'Pejuang Gigih';
  }

  function applyTheme(theme) {
    store.theme = theme;
    el.html.setAttribute('data-theme', theme);
    if (theme === 'dark') {
      el.themeIcon.textContent = '☀️';
      el.themeLabel.textContent = 'Terang';
    } else {
      el.themeIcon.textContent = '🌙';
      el.themeLabel.textContent = 'Gelap';
    }
    saveStore();
  }

  function applySoundUI() {
    if (store.soundEnabled) {
      el.soundIcon.textContent = '🔊';
      el.soundLabel.textContent = 'Suara On';
    } else {
      el.soundIcon.textContent = '🔇';
      el.soundLabel.textContent = 'Suara Off';
    }
  }

  function renderStartScreen() {
    el.bestMudah.textContent = store.highScores.mudah;
    el.bestSedang.textContent = store.highScores.sedang;
    el.bestSulit.textContent = store.highScores.sulit;
    el.bestMustahil.textContent = store.highScores.mustahil;
    el.bestTimeAttack.textContent = `${store.highScores.timeAttack} angka`;

    el.statPlayed.textContent = store.stats.totalPlayed;
    el.statWins.textContent = store.stats.totalWins;
    el.statFastest.textContent =
      store.stats.fastestGuess !== null ? `${store.stats.fastestGuess}x` : '-';

    el.modeTabs.forEach((tab) => {
      const active = tab.dataset.mode === selectedMode;
      tab.classList.toggle('active', active);
      tab.setAttribute('aria-selected', String(active));
    });
    el.modeDesc.textContent = MODE_DESCRIPTIONS[selectedMode];

    el.diffCards.forEach((card) => {
      card.classList.toggle('active', card.dataset.diff === selectedDiff);
    });

    if (selectedMode === 'twoPlayer') {
      el.difficultyPanel.classList.add('hidden');
      el.twoPlayerPanel.classList.remove('hidden');
    } else {
      el.difficultyPanel.classList.remove('hidden');
      el.twoPlayerPanel.classList.add('hidden');
      el.timeAttackBestRow.classList.toggle('hidden', selectedMode !== 'timeAttack');
    }
  }

  /* ==================== GAME RENDERING ==================== */
  function setFeedback(text, kind = 'neutral') {
    el.gameFeedback.textContent = text;
    el.gameFeedback.className = `feedback-banner ${kind}`;
  }

  function resetMysteryBox() {
    el.mysteryCard.classList.remove('is-flipped');
    el.mysteryBack.classList.remove('lose');
    el.mysteryNum.textContent = '';
  }

  function revealMysteryBox(secret, isWin) {
    el.mysteryNum.textContent = String(secret);
    el.mysteryBack.classList.toggle('lose', !isWin);
    el.mysteryCard.classList.add('is-flipped');
  }

  function updateHeatMeter(heatObj) {
    if (!game.heatEnabled) {
      el.heatTrackWrap.classList.add('hidden');
      el.heatDisabledMsg.classList.remove('hidden');
      el.heatLabel.textContent = 'Nonaktif';
      el.heatLabel.className = 'heat-badge neutral';
      return;
    }

    el.heatTrackWrap.classList.remove('hidden');
    el.heatDisabledMsg.classList.add('hidden');

    if (!heatObj) {
      el.heatLabel.textContent = 'Belum ada tebakan';
      el.heatLabel.className = 'heat-badge neutral';
      el.heatThumb.style.left = '0%';
      el.heatDim.style.width = '100%';
      return;
    }

    el.heatLabel.textContent = heatObj.label;
    el.heatLabel.className = `heat-badge t-${heatObj.level}`;
    el.heatThumb.style.left = `${heatObj.pct}%`;
    el.heatDim.style.width = `${100 - heatObj.pct}%`;
  }

  function updateRangeBar() {
    const totalCount = Math.max(1, game.initMax - game.initMin + 1);
    const leftCount = Math.max(0, game.curMin - game.initMin);
    const rightCount = Math.max(0, game.initMax - game.curMax);
    const activeCount = Math.max(0, game.curMax - game.curMin + 1);

    const leftPct = (leftCount / totalCount) * 100;
    const rightPct = (rightCount / totalCount) * 100;
    const activePct = (activeCount / totalCount) * 100;

    el.rangeElimLeft.style.width = `${leftPct}%`;
    el.rangeElimRight.style.width = `${rightPct}%`;
    el.rangeActive.style.left = `${leftPct}%`;
    el.rangeActive.style.width = `${activePct}%`;

    el.rangeInitMin.textContent = String(game.initMin);
    el.rangeInitMax.textContent = String(game.initMax);
    el.rangeText.textContent = `${game.curMin} – ${game.curMax}`;

    if (game.lastGuess !== null && game.lastGuess >= game.initMin && game.lastGuess <= game.initMax) {
      const span = Math.max(1, game.initMax - game.initMin);
      const pinPct = ((game.lastGuess - game.initMin) / span) * 100;
      el.rangePin.style.left = `${pinPct}%`;
      el.rangePin.classList.remove('hidden');
    } else {
      el.rangePin.classList.add('hidden');
    }
  }

  function updateHistoryList() {
    el.historyCount.textContent = `${game.guesses.length} tebakan`;
    el.historyList.innerHTML = '';

    if (game.guesses.length === 0) {
      const li = document.createElement('li');
      li.className = 'history-empty';
      li.textContent = 'Belum ada tebakan. Yuk mulai menebak!';
      el.historyList.appendChild(li);
      return;
    }

    // Tebakan terakhir paling atas
    for (let i = game.guesses.length - 1; i >= 0; i--) {
      const item = game.guesses[i];
      const li = document.createElement('li');
      li.className = 'history-row';

      const numSpan = document.createElement('span');
      numSpan.className = 'history-num';
      numSpan.textContent = String(item.value);

      const statusSpan = document.createElement('span');
      statusSpan.className = `history-status ${item.status}`;
      const arrow = document.createElement('span');
      arrow.className = 'history-arrow';

      if (item.status === 'low') {
        arrow.textContent = '↑';
        statusSpan.append(arrow, 'Terlalu Kecil');
      } else if (item.status === 'high') {
        arrow.textContent = '↓';
        statusSpan.append(arrow, 'Terlalu Besar');
      } else {
        arrow.textContent = '✓';
        statusSpan.append(arrow, 'BENAR');
      }

      li.append(numSpan, statusSpan);

      if (game.heatEnabled && item.heatObj) {
        const badge = document.createElement('span');
        badge.className = `history-temp heat-badge t-${item.heatObj.level}`;
        badge.textContent = item.heatObj.label;
        li.appendChild(badge);
      }

      el.historyList.appendChild(li);
    }
  }

  function updateGameHeaderUI() {
    if (game.mode === 'solo') {
      const diff = DIFFICULTIES[game.diffId];
      const remaining = Math.max(0, game.maxAttempts - game.attempts);
      el.gameModeBadge.textContent = `Solo • ${diff.label}`;
      el.gameCounterBadge.textContent = `Sisa: ${remaining}`;
      el.timerWrap.classList.add('hidden');
      el.btn2pForfeit.classList.add('hidden');
      el.btnQuickRestart.classList.remove('hidden');
    } else if (game.mode === 'timeAttack') {
      const diff = DIFFICULTIES[game.diffId];
      el.gameModeBadge.textContent = `Waktu • ${diff.label}`;
      el.gameCounterBadge.textContent = `Benar: ${game.taSolved}`;
      el.timerWrap.classList.remove('hidden');
      el.btn2pForfeit.classList.add('hidden');
      el.btnQuickRestart.classList.remove('hidden');
      updateTimerUI();
    } else {
      const guesserName = tp.phase === 'p2_guesses' ? tp.names[1] : tp.names[0];
      el.gameModeBadge.textContent = `Giliran: ${guesserName}`;
      el.gameCounterBadge.textContent = `Percobaan: ${game.attempts}`;
      el.timerWrap.classList.add('hidden');
      el.btn2pForfeit.classList.remove('hidden');
      el.btnQuickRestart.classList.add('hidden');
    }
  }

  function updateTimerUI() {
    const t = Math.max(0, game.timeLeft);
    el.timerText.textContent = `${t}d`;
    el.taScoreText.textContent = String(game.taSolved);
    const pct = Math.min(100, (t / TIME_ATTACK_START) * 100);
    el.timerBar.style.width = `${pct}%`;
    el.timerBar.classList.toggle('low', t <= 20 && t > 10);
    el.timerBar.classList.toggle('critical', t <= 10);
  }

  function prepareRoundVisuals() {
    resetMysteryBox();
    el.mysteryCaption.textContent = `Tebak angka rahasia antara ${game.initMin} – ${game.initMax}`;
    el.guessInput.value = '';
    el.guessInput.placeholder = `${game.initMin}-${game.initMax}`;
    updateGameHeaderUI();
    updateHeatMeter(null);
    updateRangeBar();
    updateHistoryList();
    setFeedback(`Masukkan angka antara ${game.initMin} dan ${game.initMax}!`, 'neutral');
    if (!mobileMedia.matches) {
      setTimeout(() => el.guessInput.focus(), 60);
    }
  }

  /* ==================== GAME MODES INIT ==================== */
  function startSoloGame(diffId = selectedDiff) {
    clearAllTimers();
    const diff = DIFFICULTIES[diffId];
    game = {
      mode: 'solo',
      diffId,
      secret: randomInt(diff.min, diff.max),
      initMin: diff.min,
      initMax: diff.max,
      curMin: diff.min,
      curMax: diff.max,
      maxAttempts: diff.maxAttempts,
      attempts: 0,
      heatEnabled: diff.heatEnabled,
      guesses: [],
      guessedSet: new Set(),
      lastGuess: null,
      isTransitioning: false,
      timeLeft: 0,
      taSolved: 0,
      timerId: null,
      transitionTimerId: null
    };
    showScreen('game');
    prepareRoundVisuals();
  }

  function startTimeAttack(diffId = selectedDiff) {
    clearAllTimers();
    const diff = DIFFICULTIES[diffId];
    game = {
      mode: 'timeAttack',
      diffId,
      secret: randomInt(diff.min, diff.max),
      initMin: diff.min,
      initMax: diff.max,
      curMin: diff.min,
      curMax: diff.max,
      maxAttempts: Infinity,
      attempts: 0,
      heatEnabled: diff.heatEnabled,
      guesses: [],
      guessedSet: new Set(),
      lastGuess: null,
      isTransitioning: false,
      timeLeft: TIME_ATTACK_START,
      taSolved: 0,
      timerId: null,
      transitionTimerId: null
    };
    showScreen('game');
    prepareRoundVisuals();
    resumeTimeAttackTimer();
  }

  function resumeTimeAttackTimer() {
    if (game.timerId) clearInterval(game.timerId);
    game.timerId = setInterval(() => {
      if (game.isTransitioning) return;
      game.timeLeft -= 1;
      updateTimerUI();
      if (game.timeLeft > 0 && game.timeLeft <= 10) {
        sfx.tick();
      }
      if (game.timeLeft <= 0) {
        clearAllTimers();
        finishTimeAttack();
      }
    }, 1000);
  }

  function nextTimeAttackNumber() {
    const diff = DIFFICULTIES[game.diffId];
    game.secret = randomInt(diff.min, diff.max);
    game.initMin = diff.min;
    game.initMax = diff.max;
    game.curMin = diff.min;
    game.curMax = diff.max;
    game.attempts = 0;
    game.guesses = [];
    game.guessedSet = new Set();
    game.lastGuess = null;
    game.isTransitioning = false;
    prepareRoundVisuals();
    setFeedback(`Angka baru siap! +${TIME_ATTACK_BONUS} detik ditambahkan.`, 'info');
  }

  function finishTimeAttack() {
    game.isTransitioning = true;
    const solved = game.taSolved;
    const isNewRecord = solved > store.highScores.timeAttack;
    if (isNewRecord) {
      store.highScores.timeAttack = solved;
    }

    store.stats.totalPlayed += 1;
    if (solved >= 1) {
      store.stats.totalWins += 1;
    }
    saveStore();

    revealMysteryBox(game.secret, solved >= 1);

    game.transitionTimerId = setTimeout(() => {
      el.resultEmoji.textContent = solved >= 1 ? '⏱️🏆' : '⏰';
      el.resultTitle.textContent =
        solved >= 1 ? 'Waktu Habis! Hebat!' : 'Waktu Habis!';

      if (solved >= 1) {
        const title = solved >= 5 ? 'Master Kecepatan' : solved >= 3 ? 'Penebak Cepat' : 'Pejuang Waktu';
        el.resultPlayerTitle.textContent = title;
        el.resultPlayerTitleWrap.classList.remove('hidden');
        sfx.win();
        launchConfetti();
      } else {
        el.resultPlayerTitleWrap.classList.add('hidden');
        sfx.lose();
      }

      el.resultNewRecord.classList.toggle('hidden', !isNewRecord || solved === 0);
      el.resultSecretLabel.textContent = 'Angka Terakhir';
      el.resultSecretNum.textContent = String(game.secret);
      el.resultSecretWrap.classList.toggle('lose', solved === 0);

      el.resStat1Label.textContent = 'Tertebak';
      el.resStat1Val.textContent = `${solved} angka`;
      el.resStat2Label.textContent = 'Kesulitan';
      el.resStat2Val.textContent = DIFFICULTIES[game.diffId].label;
      el.resStat3Label.textContent = 'Rekor';
      el.resStat3Val.textContent = `${store.highScores.timeAttack}`;

      el.btnResultReplay.textContent = 'MAIN LAGI';
      showScreen('result');
    }, 950);
  }

  /* ==================== TWO PLAYER FLOW ==================== */
  function startNewTwoPlayerSession() {
    clearAllTimers();
    const p1 = el.p1NameInput.value.trim() || 'Pemain 1';
    const p2 = el.p2NameInput.value.trim() || 'Pemain 2';
    tp = {
      names: [p1, p2],
      roundNumber: 1,
      phase: 'p1_sets',
      pendingSecret: 0,
      pendingMin: 1,
      pendingMax: 100,
      currentRound: { p1: null, p2: null },
      wins: [0, 0],
      roundsHistory: []
    };
    open2PSetup();
  }

  function open2PSetup() {
    const isP1Setting = tp.phase === 'p1_sets';
    const setterName = isP1Setting ? tp.names[0] : tp.names[1];
    const guesserName = isP1Setting ? tp.names[1] : tp.names[0];

    el.p2SetupRoundPill.textContent = `Babak ${tp.roundNumber}`;
    el.p2SetupTitle.textContent = `${setterName}: Atur Angka Rahasia`;
    el.p2SetupSubtitle.textContent = `Masukkan angka rahasia untuk ditebak oleh ${guesserName}. Jangan sampai terlihat!`;
    el.p2SecretInput.value = '';
    el.p2SecretInput.type = 'password';
    el.btnToggleSecret.textContent = '👁️';
    el.p2SetupError.classList.add('hidden');
    showScreen('2p-setup');
  }

  function confirm2PSecret() {
    const min = parseInt(el.p2MinInput.value, 10);
    const max = parseInt(el.p2MaxInput.value, 10);
    const rawSecret = sanitizeDigits(el.p2SecretInput.value);
    const secret = rawSecret === '' ? NaN : parseInt(rawSecret, 10);

    if (Number.isNaN(min) || Number.isNaN(max) || min < 0 || max > 9999 || max <= min) {
      el.p2SetupError.textContent = 'Rentang tidak valid! Batas bawah minimal 0 dan batas atas harus lebih besar.';
      el.p2SetupError.classList.remove('hidden');
      sfx.warn();
      return;
    }

    if (Number.isNaN(secret) || secret < min || secret > max) {
      el.p2SetupError.textContent = `Angka rahasia harus berupa angka antara ${min} dan ${max}!`;
      el.p2SetupError.classList.remove('hidden');
      shakeElement(el.p2SecretInput);
      sfx.warn();
      return;
    }

    sfx.click();
    tp.pendingMin = min;
    tp.pendingMax = max;
    tp.pendingSecret = secret;
    // Kosongkan dari DOM agar aman dari intipan
    el.p2SecretInput.value = '';
    el.p2SetupError.classList.add('hidden');

    const guesserName = tp.phase === 'p1_sets' ? tp.names[1] : tp.names[0];
    tp.phase = tp.phase === 'p1_sets' ? 'p2_guesses' : 'p1_guesses';

    el.handoffTitle.textContent = `Berikan HP ke ${guesserName}!`;
    el.handoffDesc.textContent = `Angka rahasia sudah dikunci aman. Tekan tombol di bawah jika ${guesserName} siap menebak!`;
    el.handoffRangeInfo.textContent = `Rentang: ${min} – ${max}`;
    showScreen('2p-handoff');
  }

  function launch2PGuessTurn() {
    clearAllTimers();
    game = {
      mode: 'twoPlayer',
      diffId: 'custom',
      secret: tp.pendingSecret,
      initMin: tp.pendingMin,
      initMax: tp.pendingMax,
      curMin: tp.pendingMin,
      curMax: tp.pendingMax,
      maxAttempts: Infinity,
      attempts: 0,
      heatEnabled: true,
      guesses: [],
      guessedSet: new Set(),
      lastGuess: null,
      isTransitioning: false,
      timeLeft: 0,
      taSolved: 0,
      timerId: null,
      transitionTimerId: null
    };
    showScreen('game');
    prepareRoundVisuals();
  }

  function finish2PTurn(forfeited = false) {
    game.isTransitioning = true;
    const isP2Turn = tp.phase === 'p2_guesses';
    const guesserName = isP2Turn ? tp.names[1] : tp.names[0];
    const nextSetterName = isP2Turn ? tp.names[1] : tp.names[0];
    const nextGuesserName = isP2Turn ? tp.names[0] : tp.names[1];

    const record = {
      attempts: forfeited ? Infinity : game.attempts,
      displayAttempts: forfeited ? 'Menyerah' : `${game.attempts}x`,
      min: game.initMin,
      max: game.initMax,
      forfeited
    };

    if (isP2Turn) {
      tp.currentRound.p2 = record;
    } else {
      tp.currentRound.p1 = record;
    }

    revealMysteryBox(game.secret, !forfeited);
    if (forfeited) {
      sfx.lose();
    } else {
      sfx.win();
    }

    game.transitionTimerId = setTimeout(() => {
      if (isP2Turn) {
        el.p2MidEmoji.textContent = forfeited ? '😅' : '🎉';
        el.p2MidTitle.textContent = forfeited
          ? `${guesserName} Menyerah`
          : `${guesserName} Berhasil Menebak!`;
        el.p2MidSubtitle.textContent = `Sekarang giliran ${nextSetterName} mengatur angka rahasia untuk ${nextGuesserName}.`;
        el.p2MidSecret.textContent = String(game.secret);
        el.p2MidAttempts.textContent = record.displayAttempts;
        el.p2MidRange.textContent = `${game.initMin}–${game.initMax}`;
        el.btn2pNextTurn.textContent = `GILIRAN ${nextSetterName.toUpperCase()} ATUR ANGKA`;
        showScreen('2p-turn-done');
      } else {
        show2PScoreboard();
      }
    }, 950);
  }

  function show2PScoreboard() {
    const r = tp.currentRound;
    const p1A = r.p1.attempts;
    const p2A = r.p2.attempts;

    let winnerText = 'Seri!';
    let subText = `Keduanya sama-sama menebak dalam ${r.p1.displayAttempts}!`;
    el.sbCardP1.classList.remove('winner');
    el.sbCardP2.classList.remove('winner');

    if (p1A < p2A) {
      tp.wins[0] += 1;
      winnerText = `${tp.names[0]} Menang Babak ${tp.roundNumber}!`;
      subText = `${tp.names[0]} menebak dengan percobaan lebih sedikit.`;
      el.sbCardP1.classList.add('winner');
    } else if (p2A < p1A) {
      tp.wins[1] += 1;
      winnerText = `${tp.names[1]} Menang Babak ${tp.roundNumber}!`;
      subText = `${tp.names[1]} menebak dengan percobaan lebih sedikit.`;
      el.sbCardP2.classList.add('winner');
    }

    if (p1A !== p2A || (!r.p1.forfeited && !r.p2.forfeited)) {
      if (p1A === p2A && r.p1.forfeited) {
        subText = 'Keduanya menyerah pada babak ini.';
      }
    }

    tp.roundsHistory.unshift({
      round: tp.roundNumber,
      p1Display: r.p1.displayAttempts,
      p2Display: r.p2.displayAttempts,
      winnerText
    });

    el.p2WinnerHeadline.textContent = winnerText;
    el.p2WinnerSub.textContent = subText;

    el.sbP1Name.textContent = tp.names[0];
    el.sbP1Attempts.textContent = r.p1.forfeited ? 'Menyerah' : `${r.p1.attempts} tebakan`;
    el.sbP1Range.textContent = `Rentang: ${r.p1.min}–${r.p1.max}`;
    el.sbP1Wins.textContent = `Total menang: ${tp.wins[0]}`;

    el.sbP2Name.textContent = tp.names[1];
    el.sbP2Attempts.textContent = r.p2.forfeited ? 'Menyerah' : `${r.p2.attempts} tebakan`;
    el.sbP2Range.textContent = `Rentang: ${r.p2.min}–${r.p2.max}`;
    el.sbP2Wins.textContent = `Total menang: ${tp.wins[1]}`;

    el.p2RoundCount.textContent = `${tp.roundsHistory.length} babak`;
    el.p2RoundsList.innerHTML = '';
    tp.roundsHistory.forEach((entry) => {
      const li = document.createElement('li');
      li.className = 'history-row';

      const roundLabel = document.createElement('span');
      roundLabel.className = 'history-num';
      roundLabel.textContent = `B${entry.round}`;

      const detail = document.createElement('span');
      detail.style.fontSize = '0.78rem';
      detail.textContent = `${tp.names[0]}: ${entry.p1Display} • ${tp.names[1]}: ${entry.p2Display}`;

      li.append(roundLabel, detail);
      el.p2RoundsList.appendChild(li);
    });

    launchConfetti();
    showScreen('2p-scoreboard');
  }

  /* ==================== GUESS HANDLING ==================== */
  function submitGuess() {
    if (activeScreen !== 'game' || game.isTransitioning) return;

    const raw = sanitizeDigits(el.guessInput.value);
    if (raw === '') {
      setFeedback('Masukkan angka bulat yang valid terlebih dahulu!', 'warning');
      shakeElement(el.guessInput);
      sfx.warn();
      return;
    }

    const val = parseInt(raw, 10);
    el.guessInput.value = '';

    // 1. Cek luar rentang awal atau tersisa (kesempatan tidak berkurang)
    if (val < game.initMin || val > game.initMax) {
      setFeedback(
        `Angka di luar rentang! Masukkan angka antara ${game.initMin} dan ${game.initMax}.`,
        'warning'
      );
      shakeElement(el.guessInput);
      sfx.warn();
      focusDesktopInput();
      return;
    }

    // 2. Cek duplikat (kesempatan tidak berkurang)
    if (game.guessedSet.has(val)) {
      setFeedback('Angka ini sudah pernah ditebak! Coba angka lain.', 'warning');
      shakeElement(el.guessInput);
      sfx.warn();
      focusDesktopInput();
      return;
    }

    // 3. Cek sudah tereliminasi oleh rentang menyempit (kesempatan tidak berkurang)
    if (val < game.curMin || val > game.curMax) {
      setFeedback(
        `Angka di luar rentang tersisa! Coba antara ${game.curMin} dan ${game.curMax}.`,
        'warning'
      );
      shakeElement(el.guessInput);
      sfx.warn();
      focusDesktopInput();
      return;
    }

    // Valid guess!
    game.guessedSet.add(val);
    game.attempts += 1;
    game.lastGuess = val;

    const heatObj = game.heatEnabled
      ? getHeatInfo(val, game.secret, game.initMin, game.initMax)
      : null;

    if (val === game.secret) {
      // MENANG!
      game.guesses.push({ value: val, status: 'win', heatObj });
      updateHeatMeter(heatObj);
      updateRangeBar();
      updateHistoryList();
      updateGameHeaderUI();
      setFeedback(`BENAR! Angka rahasianya adalah ${game.secret}!`, 'success');

      if (game.mode === 'solo') {
        handleSoloWin();
      } else if (game.mode === 'timeAttack') {
        handleTimeAttackCorrect();
      } else {
        finish2PTurn(false);
      }
      return;
    }

    // Salah: Terlalu Kecil / Terlalu Besar
    let status = 'low';
    if (val < game.secret) {
      status = 'low';
      game.curMin = Math.max(game.curMin, val + 1);
      setFeedback(
        `Terlalu Kecil! Coba lebih besar dari ${val}${heatObj ? ` • ${heatObj.label}` : ''}.`,
        'info'
      );
    } else {
      status = 'high';
      game.curMax = Math.min(game.curMax, val - 1);
      setFeedback(
        `Terlalu Besar! Coba lebih kecil dari ${val}${heatObj ? ` • ${heatObj.label}` : ''}.`,
        'info'
      );
    }

    game.guesses.push({ value: val, status, heatObj });
    updateHeatMeter(heatObj);
    updateRangeBar();
    updateHistoryList();
    updateGameHeaderUI();

    if (game.heatEnabled && heatObj) {
      sfx.wrongHeat(heatObj.level);
    } else {
      sfx.wrongNeutral();
    }

    // Cek kehabisan kesempatan di Mode Solo
    if (game.mode === 'solo' && game.attempts >= game.maxAttempts) {
      handleSoloLose();
      return;
    }

    focusDesktopInput();
  }

  function focusDesktopInput() {
    if (!mobileMedia.matches) {
      el.guessInput.focus();
    }
  }

  function handleSoloWin() {
    game.isTransitioning = true;
    const diff = DIFFICULTIES[game.diffId];
    const remaining = Math.max(0, game.maxAttempts - game.attempts);
    const score = diff.baseScore + remaining * diff.bonusPerAttempt;

    const isNewRecord = score > store.highScores[game.diffId];
    if (isNewRecord) {
      store.highScores[game.diffId] = score;
    }

    store.stats.totalPlayed += 1;
    store.stats.totalWins += 1;
    if (store.stats.fastestGuess === null || game.attempts < store.stats.fastestGuess) {
      store.stats.fastestGuess = game.attempts;
    }
    saveStore();

    revealMysteryBox(game.secret, true);
    sfx.win();
    launchConfetti();

    game.transitionTimerId = setTimeout(() => {
      el.resultEmoji.textContent = '🎉🏆';
      el.resultTitle.textContent = 'Selamat, Kamu Menang!';
      el.resultPlayerTitle.textContent = getPlayerTitle(game.attempts);
      el.resultPlayerTitleWrap.classList.remove('hidden');
      el.resultNewRecord.classList.toggle('hidden', !isNewRecord);

      el.resultSecretLabel.textContent = 'Angka Rahasia';
      el.resultSecretNum.textContent = String(game.secret);
      el.resultSecretWrap.classList.remove('lose');

      el.resStat1Label.textContent = 'Jumlah Tebakan';
      el.resStat1Val.textContent = `${game.attempts}`;
      el.resStat2Label.textContent = 'Skor';
      el.resStat2Val.textContent = `${score}`;
      el.resStat3Label.textContent = 'Skor Tertinggi';
      el.resStat3Val.textContent = `${store.highScores[game.diffId]}`;

      el.btnResultReplay.textContent = 'MAIN LAGI';
      showScreen('result');
    }, 1050);
  }

  function handleSoloLose() {
    game.isTransitioning = true;
    store.stats.totalPlayed += 1;
    saveStore();

    revealMysteryBox(game.secret, false);
    setFeedback(`Kesempatan habis! Angka rahasianya adalah ${game.secret}.`, 'danger');
    sfx.lose();

    game.transitionTimerId = setTimeout(() => {
      el.resultEmoji.textContent = '😢';
      el.resultTitle.textContent = 'Yah, Kesempatan Habis!';
      el.resultPlayerTitleWrap.classList.add('hidden');
      el.resultNewRecord.classList.add('hidden');

      el.resultSecretLabel.textContent = 'Angka yang Benar';
      el.resultSecretNum.textContent = String(game.secret);
      el.resultSecretWrap.classList.add('lose');

      el.resStat1Label.textContent = 'Tebakan Dipakai';
      el.resStat1Val.textContent = `${game.attempts}/${game.maxAttempts}`;
      el.resStat2Label.textContent = 'Skor';
      el.resStat2Val.textContent = '0';
      el.resStat3Label.textContent = 'Skor Tertinggi';
      el.resStat3Val.textContent = `${store.highScores[game.diffId]}`;

      el.btnResultReplay.textContent = 'COBA LAGI';
      showScreen('result');
    }, 1100);
  }

  function handleTimeAttackCorrect() {
    game.isTransitioning = true;
    game.taSolved += 1;
    game.timeLeft += TIME_ATTACK_BONUS;

    if (store.stats.fastestGuess === null || game.attempts < store.stats.fastestGuess) {
      store.stats.fastestGuess = game.attempts;
      saveStore();
    }

    updateTimerUI();
    revealMysteryBox(game.secret, true);
    setFeedback(`BENAR! +${TIME_ATTACK_BONUS} detik! Menyiapkan angka baru...`, 'success');
    sfx.bonus();

    game.transitionTimerId = setTimeout(() => {
      nextTimeAttackNumber();
    }, 950);
  }

  /* ==================== KEYPAD HANDLER ==================== */
  function handleKeypadPress(target, key) {
    const isSecret = target === 'p2-secret';
    const input = isSecret ? el.p2SecretInput : el.guessInput;

    if (!isSecret && game.isTransitioning) return;

    if (key === 'del') {
      sfx.click();
      input.value = sanitizeDigits(input.value).slice(0, -1);
      return;
    }

    if (key === 'submit') {
      if (isSecret) {
        confirm2PSecret();
      } else {
        submitGuess();
      }
      return;
    }

    const maxLen = isSecret ? 4 : Math.max(4, String(game.initMax).length + 1);
    const current = sanitizeDigits(input.value);
    if (current.length < maxLen) {
      sfx.click();
      input.value = current + key;
    }
  }

  /* ==================== EVENT LISTENERS ==================== */
  // Theme & Sound
  el.btnTheme.addEventListener('click', () => {
    sfx.click();
    applyTheme(store.theme === 'dark' ? 'light' : 'dark');
  });

  el.btnSound.addEventListener('click', () => {
    store.soundEnabled = !store.soundEnabled;
    saveStore();
    applySoundUI();
    if (store.soundEnabled) sfx.click();
  });

  // Start Screen Mode Tabs
  el.modeTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      sfx.click();
      selectedMode = tab.dataset.mode;
      renderStartScreen();
    });
  });

  // Difficulty Cards
  el.diffCards.forEach((card) => {
    card.addEventListener('click', () => {
      sfx.click();
      selectedDiff = card.dataset.diff;
      renderStartScreen();
    });
  });

  // Start Game Button
  el.btnStartGame.addEventListener('click', () => {
    sfx.click();
    if (selectedMode === 'solo') {
      startSoloGame(selectedDiff);
    } else if (selectedMode === 'timeAttack') {
      startTimeAttack(selectedDiff);
    } else {
      startNewTwoPlayerSession();
    }
  });

  // Reset Statistics (2-tap safe confirmation)
  el.btnResetStats.addEventListener('click', () => {
    if (!resetStatsArmed) {
      resetStatsArmed = true;
      el.btnResetStats.textContent = 'Klik lagi untuk yakin?';
      sfx.warn();
      clearTimeout(resetStatsTimer);
      resetStatsTimer = setTimeout(() => {
        resetStatsArmed = false;
        el.btnResetStats.textContent = 'Reset Statistik';
      }, 3500);
      return;
    }

    clearTimeout(resetStatsTimer);
    resetStatsArmed = false;
    el.btnResetStats.textContent = 'Reset Statistik';
    store.highScores = { mudah: 0, sedang: 0, sulit: 0, mustahil: 0, timeAttack: 0 };
    store.stats = { totalPlayed: 0, totalWins: 0, fastestGuess: null };
    saveStore();
    renderStartScreen();
    sfx.click();
  });

  // 2P Setup Controls
  el.btn2pCancelSetup.addEventListener('click', () => {
    sfx.click();
    clearAllTimers();
    renderStartScreen();
    showScreen('start');
  });

  el.presetChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      sfx.click();
      el.presetChips.forEach((c) => c.classList.remove('active'));
      chip.classList.add('active');
      el.p2MinInput.value = chip.dataset.min;
      el.p2MaxInput.value = chip.dataset.max;
    });
  });

  el.btnToggleSecret.addEventListener('click', () => {
    sfx.click();
    const isHidden = el.p2SecretInput.type === 'password';
    el.p2SecretInput.type = isHidden ? 'text' : 'password';
    el.btnToggleSecret.textContent = isHidden ? '🙈' : '👁️';
  });

  el.p2SecretInput.addEventListener('input', () => {
    el.p2SecretInput.value = sanitizeDigits(el.p2SecretInput.value).slice(0, 4);
  });

  el.btn2pConfirmSecret.addEventListener('click', confirm2PSecret);

  // 2P Handoff
  el.btn2pReady.addEventListener('click', () => {
    sfx.click();
    launch2PGuessTurn();
  });

  // Game Controls
  el.btnBackMenu.addEventListener('click', () => {
    sfx.click();
    clearAllTimers();
    renderStartScreen();
    showScreen('start');
  });

  el.btnQuickRestart.addEventListener('click', () => {
    sfx.click();
    if (game.mode === 'solo') {
      startSoloGame(game.diffId);
    } else if (game.mode === 'timeAttack') {
      startTimeAttack(game.diffId);
    }
  });

  el.guessInput.addEventListener('input', () => {
    const maxLen = Math.max(4, String(game.initMax).length + 1);
    el.guessInput.value = sanitizeDigits(el.guessInput.value).slice(0, maxLen);
  });

  el.btnGuess.addEventListener('click', submitGuess);

  el.btnToggleKeypad.addEventListener('click', () => {
    sfx.click();
    const shown = el.gameKeypad.classList.contains('force-show');
    el.gameKeypad.classList.toggle('force-show', !shown);
    el.btnToggleKeypad.textContent = shown ? '⌨️ Tampilkan Keypad' : '⌨️ Sembunyikan Keypad';
  });

  el.btn2pForfeit.addEventListener('click', () => {
    if (game.isTransitioning || game.mode !== 'twoPlayer') return;
    finish2PTurn(true);
  });

  // All Built-in Keypads
  document.querySelectorAll('.keypad').forEach((pad) => {
    pad.addEventListener('click', (e) => {
      const btn = e.target.closest('.key-btn');
      if (!btn) return;
      handleKeypadPress(pad.dataset.target, btn.dataset.key);
    });
  });

  // Keyboard Enter Support
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter') return;
    if (e.target && e.target.tagName === 'BUTTON') return;

    if (activeScreen === 'game' && !game.isTransitioning) {
      e.preventDefault();
      submitGuess();
    } else if (activeScreen === '2p-setup') {
      e.preventDefault();
      confirm2PSecret();
    }
  });

  // 2P Mid-Turn Button
  el.btn2pNextTurn.addEventListener('click', () => {
    sfx.click();
    tp.phase = 'p2_sets';
    open2PSetup();
  });

  // Result Buttons
  el.btnResultReplay.addEventListener('click', () => {
    sfx.click();
    if (game.mode === 'timeAttack') {
      startTimeAttack(game.diffId);
    } else {
      startSoloGame(game.diffId);
    }
  });

  el.btnResultMenu.addEventListener('click', () => {
    sfx.click();
    clearAllTimers();
    renderStartScreen();
    showScreen('start');
  });

  // 2P Scoreboard Buttons
  el.btn2pNewRound.addEventListener('click', () => {
    sfx.click();
    tp.roundNumber += 1;
    tp.phase = 'p1_sets';
    tp.currentRound = { p1: null, p2: null };
    open2PSetup();
  });

  el.btn2pMenu.addEventListener('click', () => {
    sfx.click();
    clearAllTimers();
    renderStartScreen();
    showScreen('start');
  });

  // Responsive listener for input readOnly toggling
  if (mobileMedia.addEventListener) {
    mobileMedia.addEventListener('change', syncInputReadOnlyMode);
  }

  /* ==================== INIT ==================== */
  applyTheme(store.theme);
  applySoundUI();
  syncInputReadOnlyMode();
  renderStartScreen();
})();