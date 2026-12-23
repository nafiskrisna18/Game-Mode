'use strict';

(() => {
  /* =========================================================
     KONSTANTA & KONFIGURASI
     ========================================================= */
  const STORAGE_KEYS = {
    LEADERBOARD: 'math_runner_leaderboard_v1',
    BEST_CORRECT: 'math_runner_best_correct_v1',
    PLAYER_NAME: 'math_runner_player_name_v1',
    MUTED: 'math_runner_muted_v1',
  };

  const GAME_CONFIG = {
    INITIAL_TIME: 60,
    MAX_LIVES: 3,
    POINTS_PER_CORRECT: 100,
    ANSWERS_PER_LEVEL: 5,
    MAX_LEADERBOARD: 5,
    MAX_SPEED_MULTIPLIER: 2.15,
    SPEED_STEP: 0.14,
  };

  const DIFFICULTY_META = {
    mudah: { label: 'Mudah', baseDuration: 5.2, baseScrollSpeed: 190 },
    sedang: { label: 'Sedang', baseDuration: 4.6, baseScrollSpeed: 220 },
    sulit: { label: 'Sulit', baseDuration: 4.2, baseScrollSpeed: 250 },
  };

  /* =========================================================
     AUDIO ENGINE (WEB AUDIO API - TANPA FILE EKSTERNAL)
     ========================================================= */
  const SoundEngine = (() => {
    let ctx = null;
    let muted = false;

    function loadMuteState() {
      try {
        muted = localStorage.getItem(STORAGE_KEYS.MUTED) === 'true';
      } catch {
        muted = false;
      }
      return muted;
    }

    function ensureContext() {
      if (muted) return null;
      if (!ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        ctx = new AudioCtx();
      }
      if (ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
      return ctx;
    }

    function playTone({ freq, endFreq = null, type = 'sine', start = 0, duration = 0.12, gain = 0.16 }) {
      const audio = ensureContext();
      if (!audio) return;

      const now = audio.currentTime + start;
      const osc = audio.createOscillator();
      const vol = audio.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (endFreq !== null) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
      }

      vol.gain.setValueAtTime(0.001, now);
      vol.gain.linearRampToValueAtTime(gain, now + 0.015);
      vol.gain.exponentialRampToValueAtTime(0.001, now + duration);

      osc.connect(vol);
      vol.connect(audio.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    }

    return {
      init: loadMuteState,
      unlock: ensureContext,
      isMuted: () => muted,
      toggleMute() {
        muted = !muted;
        try {
          localStorage.setItem(STORAGE_KEYS.MUTED, String(muted));
        } catch {
          // Abaikan jika penyimpanan diblokir
        }
        if (!muted) {
          this.click();
        }
        return muted;
      },
      click() {
        playTone({ freq: 520, endFreq: 640, type: 'triangle', duration: 0.06, gain: 0.09 });
      },
      jump() {
        playTone({ freq: 270, endFreq: 490, type: 'triangle', duration: 0.085, gain: 0.09 });
      },
      correct() {
        playTone({ freq: 523.25, type: 'sine', start: 0, duration: 0.11, gain: 0.16 });
        playTone({ freq: 659.25, type: 'sine', start: 0.075, duration: 0.12, gain: 0.16 });
        playTone({ freq: 783.99, type: 'triangle', start: 0.15, duration: 0.18, gain: 0.15 });
      },
      wrong() {
        playTone({ freq: 220, endFreq: 115, type: 'sawtooth', start: 0, duration: 0.24, gain: 0.09 });
        playTone({ freq: 155, endFreq: 95, type: 'square', start: 0.08, duration: 0.2, gain: 0.05 });
      },
      levelUp() {
        const notes = [523.25, 659.25, 783.99, 1046.5];
        notes.forEach((n, idx) => {
          playTone({ freq: n, type: 'triangle', start: idx * 0.075, duration: 0.18, gain: 0.15 });
        });
      },
      tick() {
        playTone({ freq: 880, type: 'sine', duration: 0.045, gain: 0.055 });
      },
      gameOver(isRecord) {
        if (isRecord) {
          const notes = [523.25, 659.25, 783.99, 987.77, 1046.5];
          notes.forEach((n, idx) => {
            playTone({ freq: n, type: 'triangle', start: idx * 0.09, duration: 0.22, gain: 0.14 });
          });
        } else {
          const notes = [392.0, 349.23, 329.63, 261.63];
          notes.forEach((n, idx) => {
            playTone({ freq: n, type: 'triangle', start: idx * 0.11, duration: 0.22, gain: 0.13 });
          });
        }
      },
    };
  })();

  /* =========================================================
     PENYIMPANAN LOCALSTORAGE (LEADERBOARD & REKOR)
     ========================================================= */
  const Storage = {
    getLeaderboard() {
      try {
        const raw = localStorage.getItem(STORAGE_KEYS.LEADERBOARD);
        const parsed = raw ? JSON.parse(raw) : [];
        return Array.isArray(parsed) ? parsed.slice(0, GAME_CONFIG.MAX_LEADERBOARD) : [];
      } catch {
        return [];
      }
    },

    saveScore(entry) {
      const list = this.getLeaderboard();
      list.push(entry);
      list.sort((a, b) => {
        if (b.score !== a.score) return b.score - a.score;
        if (b.correct !== a.correct) return b.correct - a.correct;
        return b.timestamp - a.timestamp;
      });
      const trimmed = list.slice(0, GAME_CONFIG.MAX_LEADERBOARD);
      const madeTop5 = trimmed.some((item) => item.id === entry.id);

      try {
        localStorage.setItem(STORAGE_KEYS.LEADERBOARD, JSON.stringify(trimmed));
      } catch {
        // Abaikan jika penyimpanan penuh/diblokir
      }
      return { madeTop5, list: trimmed };
    },

    clearLeaderboard() {
      try {
        localStorage.removeItem(STORAGE_KEYS.LEADERBOARD);
      } catch {
        // Abaikan
      }
    },

    getBestCorrect() {
      try {
        const val = parseInt(localStorage.getItem(STORAGE_KEYS.BEST_CORRECT) || '0', 10);
        return Number.isFinite(val) ? val : 0;
      } catch {
        return 0;
      }
    },

    updateBestCorrect(currentCorrect) {
      const best = this.getBestCorrect();
      if (currentCorrect > best) {
        try {
          localStorage.setItem(STORAGE_KEYS.BEST_CORRECT, String(currentCorrect));
        } catch {
          // Abaikan
        }
        return currentCorrect;
      }
      return best;
    },

    getPlayerName() {
      try {
        return localStorage.getItem(STORAGE_KEYS.PLAYER_NAME) || '';
      } catch {
        return '';
      }
    },

    setPlayerName(name) {
      try {
        localStorage.setItem(STORAGE_KEYS.PLAYER_NAME, name);
      } catch {
        // Abaikan
      }
    },
  };

  /* =========================================================
     GENERATOR SOAL MATEMATIKA (ACAK & ADAPTIF)
     ========================================================= */
  const QuestionGen = (() => {
    let recentKeys = [];
    let lastCorrectLane = -1;
    let sameLaneStreak = 0;

    function randInt(min, max) {
      return Math.floor(Math.random() * (max - min + 1)) + min;
    }

    function shuffle(arr) {
      for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
      }
      return arr;
    }

    function buildQuestion(difficulty, speedLevel) {
      if (difficulty === 'mudah') {
        let a, b;
        if (speedLevel === 1) {
          a = randInt(1, 5);
          b = randInt(1, 5);
        } else if (speedLevel === 2) {
          a = randInt(2, 5);
          b = randInt(2, 5);
        } else if (speedLevel === 3) {
          a = randInt(2, 5);
          b = randInt(2, 7);
        } else {
          a = randInt(2, 6);
          b = randInt(3, 9);
        }
        if (Math.random() < 0.5) [a, b] = [b, a];
        return {
          text: `${a} × ${b} = ?`,
          answer: a * b,
          badge: 'Perkalian',
          meta: { type: 'mul', a, b },
        };
      }

      if (difficulty === 'sedang') {
        let a, b;
        if (speedLevel === 1) {
          a = randInt(2, 7);
          b = randInt(2, 8);
        } else if (speedLevel === 2) {
          a = randInt(2, 10);
          b = randInt(2, 10);
        } else if (speedLevel === 3) {
          a = randInt(4, 10);
          b = randInt(4, 10);
        } else {
          a = randInt(5, 12);
          b = randInt(4, 10);
        }
        if (Math.random() < 0.5) [a, b] = [b, a];
        return {
          text: `${a} × ${b} = ?`,
          answer: a * b,
          badge: 'Perkalian',
          meta: { type: 'mul', a, b },
        };
      }

      // Level Sulit: Perkalian + Pembagian + Campuran
      const roll = Math.random();
      if (roll < 0.32) {
        const minF = speedLevel >= 3 ? 6 : 4;
        const maxF = Math.min(14, 9 + speedLevel);
        const a = randInt(minF, maxF);
        const b = randInt(3, Math.min(12, 8 + speedLevel));
        return {
          text: `${a} × ${b} = ?`,
          answer: a * b,
          badge: 'Perkalian',
          meta: { type: 'mul', a, b },
        };
      }

      if (roll < 0.62) {
        const b = randInt(2, Math.min(12, 7 + speedLevel));
        const q = randInt(2, Math.min(15, 9 + speedLevel));
        const a = b * q;
        return {
          text: `${a} ÷ ${b} = ?`,
          answer: q,
          badge: 'Pembagian',
          meta: { type: 'div', a, b },
        };
      }

      // Operasi Campuran (selalu bilangan bulat >= 0)
      const mixType = randInt(1, speedLevel >= 3 ? 5 : 4);
      if (mixType === 1) {
        const a = randInt(2, 6 + Math.min(4, speedLevel));
        const b = randInt(2, 8);
        const c = randInt(2, 12 + speedLevel * 2);
        return {
          text: `${a} × ${b} + ${c} = ?`,
          answer: a * b + c,
          badge: 'Campuran',
          meta: { type: 'mix' },
        };
      }

      if (mixType === 2) {
        const a = randInt(3, 8 + Math.min(3, speedLevel));
        const b = randInt(3, 8);
        const prod = a * b;
        const c = randInt(2, Math.min(prod - 1, 15 + speedLevel * 2));
        return {
          text: `${a} × ${b} − ${c} = ?`,
          answer: prod - c,
          badge: 'Campuran',
          meta: { type: 'mix' },
        };
      }

      if (mixType === 3) {
        const a = randInt(2, 9);
        const b = randInt(2, 9);
        const c = randInt(2, 5 + Math.min(3, speedLevel));
        return {
          text: `(${a} + ${b}) × ${c} = ?`,
          answer: (a + b) * c,
          badge: 'Campuran',
          meta: { type: 'mix' },
        };
      }

      if (mixType === 4) {
        const b = randInt(2, 9);
        const q = randInt(2, 10);
        const a = b * q;
        const c = randInt(2, 14);
        return {
          text: `${a} ÷ ${b} + ${c} = ?`,
          answer: q + c,
          badge: 'Campuran',
          meta: { type: 'mix' },
        };
      }

      // mixType === 5: (a - b) × c
      const b = randInt(2, 7);
      const a = b + randInt(2, 9);
      const c = randInt(3, 8);
      return {
        text: `(${a} − ${b}) × ${c} = ?`,
        answer: (a - b) * c,
        badge: 'Campuran',
        meta: { type: 'mix' },
      };
    }

    function createDistractors(answer, meta) {
      const candidates = [];
      if (meta && meta.type === 'mul') {
        const { a, b } = meta;
        candidates.push(
          (a + 1) * b, (a - 1) * b,
          a * (b + 1), a * (b - 1),
          answer + 10, answer - 10,
          answer + 2, answer - 2,
          answer + 1, answer - 1
        );
      } else if (meta && meta.type === 'div') {
        candidates.push(
          answer + 1, answer - 1,
          answer + 2, answer - 2,
          answer + 3, answer - 3,
          answer + 4, answer * 2
        );
      } else {
        candidates.push(
          answer + 1, answer - 1,
          answer + 2, answer - 2,
          answer + 3, answer - 3,
          answer + 4, answer - 4,
          answer + 5, answer - 5,
          answer + 10, answer - 10
        );
      }

      shuffle(candidates);
      const wrongSet = new Set();

      for (const val of candidates) {
        if (wrongSet.size >= 2) break;
        const minValid = answer <= 2 ? 0 : 1;
        if (Number.isInteger(val) && val >= minValid && val !== answer) {
          wrongSet.add(val);
        }
      }

      let offset = 1;
      while (wrongSet.size < 2) {
        const up = answer + offset;
        const down = answer - offset;
        if (!wrongSet.has(up) && up !== answer) wrongSet.add(up);
        else if (down >= 0 && !wrongSet.has(down) && down !== answer) wrongSet.add(down);
        offset++;
      }

      return Array.from(wrongSet);
    }

    return {
      reset() {
        recentKeys = [];
        lastCorrectLane = -1;
        sameLaneStreak = 0;
      },

      next(difficulty, speedLevel) {
        let q = null;
        for (let attempt = 0; attempt < 25; attempt++) {
          const candidate = buildQuestion(difficulty, speedLevel);
          if (!recentKeys.includes(candidate.text)) {
            q = candidate;
            break;
          }
          q = candidate;
        }

        recentKeys.push(q.text);
        if (recentKeys.length > 12) recentKeys.shift();

        const distractors = createDistractors(q.answer, q.meta);
        const options = shuffle([
          { value: q.answer, isCorrect: true },
          { value: distractors[0], isCorrect: false },
          { value: distractors[1], isCorrect: false },
        ]);

        // Cegah jawaban benar di jalur sama lebih dari 2× berturut-turut
        let correctLane = options.findIndex((o) => o.isCorrect);
        if (correctLane === lastCorrectLane) {
          sameLaneStreak++;
          if (sameLaneStreak >= 2) {
            const swapTarget = (correctLane + randInt(1, 2)) % 3;
            [options[correctLane], options[swapTarget]] = [options[swapTarget], options[correctLane]];
            correctLane = swapTarget;
            sameLaneStreak = 0;
          }
        } else {
          lastCorrectLane = correctLane;
          sameLaneStreak = 0;
        }

        return {
          text: q.text,
          badge: q.badge,
          answer: q.answer,
          options: options.map((o) => o.value),
          correctLane,
        };
      },
    };
  })();

  /* =========================================================
     REFERENSI ELEMEN DOM
     ========================================================= */
  const el = {
    screens: {
      start: document.getElementById('start-screen'),
      game: document.getElementById('game-screen'),
      gameover: document.getElementById('gameover-screen'),
    },
    playerName: document.getElementById('player-name'),
    soundStart: document.getElementById('sound-toggle-start'),
    soundGame: document.getElementById('sound-toggle-game'),
    diffBtns: Array.from(document.querySelectorAll('.diff-btn')),
    btnStart: document.getElementById('btn-start'),
    leaderboardList: document.getElementById('leaderboard-list'),
    btnResetLb: document.getElementById('btn-reset-lb'),

    livesDisplay: document.getElementById('lives-display'),
    scoreDisplay: document.getElementById('score-display'),
    levelDisplay: document.getElementById('level-display'),
    speedDisplay: document.getElementById('speed-display'),
    timerBox: document.getElementById('timer-box'),
    timerDisplay: document.getElementById('timer-display'),
    timerBarFill: document.getElementById('timer-bar-fill'),
    btnPause: document.getElementById('btn-pause'),

    questionBadge: document.getElementById('question-badge'),
    levelProgressText: document.getElementById('level-progress-text'),
    questionText: document.getElementById('question-text'),

    arena: document.getElementById('arena'),
    road: document.getElementById('road'),
    roadLines: document.getElementById('road-lines'),
    hillsFar: document.getElementById('hills-far'),
    hillsNear: document.getElementById('hills-near'),
    clouds: [
      { el: document.getElementById('cloud-1'), speed: 0.14, x: 0 },
      { el: document.getElementById('cloud-2'), speed: 0.09, x: 240 },
      { el: document.getElementById('cloud-3'), speed: 0.2, x: 460 },
    ],

    runner: document.getElementById('runner'),
    gateGroup: document.getElementById('gate-group'),
    gates: Array.from(document.querySelectorAll('.gate')),
    ctrlBtns: Array.from(document.querySelectorAll('.ctrl-btn')),
    fxLayer: document.getElementById('fx-layer'),
    levelUpBanner: document.getElementById('levelup-banner'),

    pauseOverlay: document.getElementById('pause-overlay'),
    btnResume: document.getElementById('btn-resume'),
    btnQuitMenu: document.getElementById('btn-quit-menu'),

    goIcon: document.getElementById('go-icon'),
    goTitle: document.getElementById('go-title'),
    goSubtitle: document.getElementById('go-subtitle'),
    goRecordBadge: document.getElementById('go-record-badge'),
    goScore: document.getElementById('go-score'),
    goCorrect: document.getElementById('go-correct'),
    goBestCorrect: document.getElementById('go-best-correct'),
    goMaxLevel: document.getElementById('go-max-level'),
    goAccuracy: document.getElementById('go-accuracy'),
    btnPlayAgain: document.getElementById('btn-play-again'),
    btnBackMenu: document.getElementById('btn-back-menu'),
  };

  /* =========================================================
     STATE PERMAINAN
     ========================================================= */
  const state = {
    mode: 'start', // 'start' | 'playing' | 'paused' | 'ending' | 'gameover'
    difficulty: 'mudah',
    playerName: '',
    score: 0,
    lives: GAME_CONFIG.MAX_LIVES,
    timeLeft: GAME_CONFIG.INITIAL_TIME,
    lastTickSecond: GAME_CONFIG.INITIAL_TIME,
    correctCount: 0,
    wrongCount: 0,
    speedLevel: 1,
    speedMultiplier: 1,
    currentLane: 1, // 0=Atas, 1=Tengah, 2=Bawah
    currentQuestion: null,

    // Koordinat & animasi
    gateProgress: 1.0, // 1.0 (sisi kanan masuk) -> 0.0 (sejajar pelari) -> negatif (keluar kiri)
    gateResolved: false,
    spawnCooldown: 0,
    roadOffset: 0,
    hillsFarOffset: 0,
    hillsNearOffset: 0,

    // Timer & rAF
    rafId: null,
    lastTimestamp: 0,
    timers: [],
    resetLbConfirm: false,
  };

  /* =========================================================
     UTILITAS TAMPILAN
     ========================================================= */
  function scheduleTimeout(fn, delay) {
    const id = window.setTimeout(() => {
      state.timers = state.timers.filter((t) => t !== id);
      fn();
    }, delay);
    state.timers.push(id);
    return id;
  }

  function clearScheduledTimeouts() {
    state.timers.forEach((id) => window.clearTimeout(id));
    state.timers = [];
  }

  function switchScreen(name) {
    Object.entries(el.screens).forEach(([key, screen]) => {
      screen.classList.toggle('active', key === name);
    });
  }

  function updateSoundIcons() {
    const icon = SoundEngine.isMuted() ? '🔇' : '🔊';
    el.soundStart.querySelector('.sound-icon').textContent = icon;
    el.soundGame.querySelector('.sound-icon').textContent = icon;
    el.soundStart.setAttribute('aria-label', SoundEngine.isMuted() ? 'Suara Nonaktif' : 'Suara Aktif');
    el.soundGame.setAttribute('aria-label', SoundEngine.isMuted() ? 'Suara Nonaktif' : 'Suara Aktif');
  }

  function formatDateShort(ts) {
    try {
      return new Date(ts).toLocaleDateString('id-ID', { day: '2-digit', month: 'short' });
    } catch {
      return '';
    }
  }

  function renderLeaderboard() {
    const list = Storage.getLeaderboard();
    el.leaderboardList.innerHTML = '';

    if (list.length === 0) {
      const empty = document.createElement('li');
      empty.className = 'lb-empty';
      empty.textContent = 'Belum ada skor tersimpan. Jadilah pelari pertama!';
      el.leaderboardList.appendChild(empty);
      return;
    }

    list.forEach((item, index) => {
      const li = document.createElement('li');
      li.className = 'lb-item';

      const rank = document.createElement('span');
      rank.className = 'lb-rank';
      rank.textContent = String(index + 1);

      const info = document.createElement('div');
      info.className = 'lb-info';

      const nameEl = document.createElement('span');
      nameEl.className = 'lb-name';
      nameEl.textContent = item.name || 'Pelari';

      const meta = document.createElement('span');
      meta.className = 'lb-meta';
      const diffLabel = (DIFFICULTY_META[item.difficulty] || {}).label || item.difficulty;
      meta.textContent = `${diffLabel} • Lv.${item.level} • ${item.correct} benar • ${formatDateShort(item.timestamp)}`;

      info.appendChild(nameEl);
      info.appendChild(meta);

      const scoreEl = document.createElement('span');
      scoreEl.className = 'lb-score';
      scoreEl.textContent = String(item.score);

      li.appendChild(rank);
      li.appendChild(info);
      li.appendChild(scoreEl);
      el.leaderboardList.appendChild(li);
    });
  }

  function updateHUD() {
    el.scoreDisplay.textContent = String(state.score);
    el.levelDisplay.textContent = `Lv. ${state.speedLevel}`;
    el.speedDisplay.textContent = `${state.speedMultiplier.toFixed(1)}× SPEED`;

    const secDisplay = Math.max(0, Math.ceil(state.timeLeft));
    el.timerDisplay.textContent = `${secDisplay}s`;
    el.timerBox.classList.toggle('warning', secDisplay <= 10 && secDisplay > 0);
    el.timerBarFill.style.transform = `scaleX(${Math.max(0, state.timeLeft / GAME_CONFIG.INITIAL_TIME)})`;

    const hearts = el.livesDisplay.querySelectorAll('.heart');
    hearts.forEach((heart, idx) => {
      heart.classList.toggle('lost', idx >= state.lives);
    });

    const towardNext = state.correctCount % GAME_CONFIG.ANSWERS_PER_LEVEL;
    el.levelProgressText.textContent = `Menuju Lv. ${state.speedLevel + 1}: ${towardNext}/${GAME_CONFIG.ANSWERS_PER_LEVEL}`;

    const runCycle = Math.max(0.24, 0.48 / Math.sqrt(state.speedMultiplier));
    document.documentElement.style.setProperty('--run-cycle', `${runCycle.toFixed(3)}s`);

    const tier = state.speedLevel >= 4 ? 4 : state.speedLevel;
    el.arena.setAttribute('data-speed-tier', String(tier));
  }

  function updateLaneVisuals(withJump = false) {
    el.runner.setAttribute('data-lane', String(state.currentLane));
    el.ctrlBtns.forEach((btn, idx) => {
      btn.classList.toggle('active', idx === state.currentLane);
    });
    el.gates.forEach((gate, idx) => {
      gate.classList.toggle('gate-selected', idx === state.currentLane && !state.gateResolved);
    });

    if (withJump) {
      el.runner.classList.remove('jumping');
      void el.runner.offsetWidth; // reset animasi
      el.runner.classList.add('jumping');
    }
  }

  function selectLane(laneIndex) {
    if (state.mode !== 'playing') return;
    const clamped = Math.max(0, Math.min(2, laneIndex));
    if (clamped !== state.currentLane) {
      state.currentLane = clamped;
      SoundEngine.jump();
      updateLaneVisuals(true);
    }
  }

  /* =========================================================
     EFEK VISUAL (PARTIKEL & POPUP)
     ========================================================= */
  function getRunnerCoords() {
    const roadRect = el.road.getBoundingClientRect();
    const runnerX = el.runner.offsetLeft;
    const laneHeight = roadRect.height / 3;
    const runnerY = laneHeight * (state.currentLane + 0.5);
    return { x: runnerX, y: runnerY, width: roadRect.width, height: roadRect.height };
  }

  function spawnPopup(text, x, y, type = 'good') {
    const popup = document.createElement('div');
    popup.className = `fx-popup ${type}`;
    popup.textContent = text;
    popup.style.left = `${x}px`;
    popup.style.top = `${y - 16}px`;
    el.fxLayer.appendChild(popup);
    scheduleTimeout(() => popup.remove(), 800);
  }

  function spawnParticles(x, y, colors, count = 12) {
    for (let i = 0; i < count; i++) {
      const p = document.createElement('span');
      p.className = 'fx-particle';
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const dist = 36 + Math.random() * 44;
      p.style.left = `${x}px`;
      p.style.top = `${y}px`;
      p.style.background = colors[i % colors.length];
      p.style.setProperty('--dx', `${Math.cos(angle) * dist}px`);
      p.style.setProperty('--dy', `${Math.sin(angle) * dist}px`);
      el.fxLayer.appendChild(p);
      scheduleTimeout(() => p.remove(), 580);
    }
  }

  function triggerLevelUpBanner(newLevel) {
    el.levelUpBanner.textContent = `LEVEL ${newLevel}! ⚡ Makin Cepat!`;
    el.levelUpBanner.classList.remove('show');
    void el.levelUpBanner.offsetWidth;
    el.levelUpBanner.classList.add('show');
  }

  /* =========================================================
     ALUR SOAL & GERBANG
     ========================================================= */
  function spawnNextWave() {
    const q = QuestionGen.next(state.difficulty, state.speedLevel);
    state.currentQuestion = q;
    state.gateResolved = false;
    state.gateProgress = 1.0;

    el.questionBadge.textContent = q.badge;
    el.questionText.textContent = q.text;
    el.questionText.classList.remove('pop');
    void el.questionText.offsetWidth;
    el.questionText.classList.add('pop');

    el.gates.forEach((gate, idx) => {
      gate.classList.remove('gate-correct', 'gate-wrong', 'gate-reveal', 'gate-dimmed');
      gate.querySelector('.gate-value').textContent = String(q.options[idx]);
    });

    updateLaneVisuals(false);
    positionGates();
  }

  function positionGates() {
    const roadWidth = el.road.clientWidth || 360;
    const gateWidth = el.gateGroup.offsetWidth || 100;
    const runnerX = el.runner.offsetLeft || roadWidth * 0.16;

    // Posisi kontak saat bagian depan gerbang tepat mengenai pelari (gateProgress = 0)
    const startX = roadWidth + 24;
    const contactX = runnerX + 8 - gateWidth * 0.25;
    const x = contactX + state.gateProgress * (startX - contactX);
    el.gateGroup.style.transform = `translate3d(${x.toFixed(1)}px, 0, 0)`;
  }

  function resolveGateCollision() {
    if (state.gateResolved || !state.currentQuestion) return;
    state.gateResolved = true;

    const chosenLane = state.currentLane;
    const correctLane = state.currentQuestion.correctLane;
    const isCorrect = chosenLane === correctLane;
    const pos = getRunnerCoords();

    el.gates.forEach((gate, idx) => {
      gate.classList.remove('gate-selected');
      if (isCorrect) {
        if (idx === correctLane) gate.classList.add('gate-correct');
        else gate.classList.add('gate-dimmed');
      } else {
        if (idx === chosenLane) gate.classList.add('gate-wrong');
        else if (idx === correctLane) gate.classList.add('gate-reveal');
        else gate.classList.add('gate-dimmed');
      }
    });

    if (isCorrect) {
      state.score += GAME_CONFIG.POINTS_PER_CORRECT;
      state.correctCount++;

      el.runner.classList.remove('cheering');
      void el.runner.offsetWidth;
      el.runner.classList.add('cheering');

      spawnPopup(`+${GAME_CONFIG.POINTS_PER_CORRECT}`, pos.x + 28, pos.y - 8, 'good');
      spawnParticles(pos.x + 24, pos.y, ['#facc15', '#4ade80', '#38bdf8', '#fb923c'], 14);

      if (state.correctCount % GAME_CONFIG.ANSWERS_PER_LEVEL === 0) {
        state.speedLevel++;
        state.speedMultiplier = Math.min(
          GAME_CONFIG.MAX_SPEED_MULTIPLIER,
          1 + (state.speedLevel - 1) * GAME_CONFIG.SPEED_STEP
        );
        SoundEngine.levelUp();
        triggerLevelUpBanner(state.speedLevel);
      } else {
        SoundEngine.correct();
      }

      updateHUD();
      state.spawnCooldown = 0.52;
    } else {
      state.wrongCount++;
      state.lives = Math.max(0, state.lives - 1);

      el.arena.classList.remove('shake');
      void el.arena.offsetWidth;
      el.arena.classList.add('shake');

      el.runner.classList.remove('stumbling');
      void el.runner.offsetWidth;
      el.runner.classList.add('stumbling');

      spawnPopup('-1 Nyawa!', pos.x + 28, pos.y - 8, 'bad');
      spawnParticles(pos.x + 20, pos.y, ['#ef4444', '#fca5a5', '#f97316'], 10);
      SoundEngine.wrong();
      updateHUD();

      if (state.lives <= 0) {
        state.mode = 'ending';
        scheduleTimeout(() => finishGame('lives'), 750);
        return;
      }

      state.spawnCooldown = 0.65;
    }
  }

  /* =========================================================
     LOOP UTAMA (REQUESTANIMATIONFRAME)
     ========================================================= */
  function updateParallax(dt, scrollSpeed) {
    const arenaWidth = el.arena.clientWidth || 400;

    state.roadOffset = (state.roadOffset + dt * scrollSpeed) % 76;
    state.hillsFarOffset = (state.hillsFarOffset + dt * scrollSpeed * 0.16) % 240;
    state.hillsNearOffset = (state.hillsNearOffset + dt * scrollSpeed * 0.34) % 180;

    el.roadLines.style.backgroundPositionX = `${-state.roadOffset.toFixed(1)}px`;
    el.hillsFar.style.backgroundPositionX = `${-state.hillsFarOffset.toFixed(1)}px`;
    el.hillsNear.style.backgroundPositionX = `${-state.hillsNearOffset.toFixed(1)}px`;

    el.clouds.forEach((c) => {
      c.x -= dt * scrollSpeed * c.speed;
      if (c.x < -100) c.x = arenaWidth + 40 + Math.random() * 80;
      c.el.style.transform = `translate3d(${c.x.toFixed(1)}px, 0, 0)`;
    });
  }

  function gameLoop(timestamp) {
    if (state.mode !== 'playing') return;

    if (!state.lastTimestamp) state.lastTimestamp = timestamp;
    const dt = Math.min((timestamp - state.lastTimestamp) / 1000, 0.05);
    state.lastTimestamp = timestamp;

    const cfg = DIFFICULTY_META[state.difficulty];
    const scrollSpeed = cfg.baseScrollSpeed * state.speedMultiplier;
    const effectiveDuration = Math.max(1.85, cfg.baseDuration / state.speedMultiplier);

    // Update latar bergerak
    updateParallax(dt, scrollSpeed);

    // Update timer 60 detik
    state.timeLeft -= dt;
    const ceilSec = Math.ceil(state.timeLeft);
    if (ceilSec < state.lastTickSecond) {
      state.lastTickSecond = ceilSec;
      if (ceilSec <= 10 && ceilSec > 0) {
        SoundEngine.tick();
      }
      updateHUD();
    } else {
      el.timerBarFill.style.transform = `scaleX(${Math.max(0, state.timeLeft / GAME_CONFIG.INITIAL_TIME)})`;
    }

    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      updateHUD();
      finishGame('time');
      return;
    }

    // Gerakkan gerbang ke kiri menuju karakter
    state.gateProgress -= dt / effectiveDuration;
    positionGates();

    if (!state.gateResolved && state.gateProgress <= 0) {
      resolveGateCollision();
    }

    if (state.gateResolved && state.mode === 'playing') {
      state.spawnCooldown -= dt;
      if (state.spawnCooldown <= 0) {
        spawnNextWave();
      }
    }

    state.rafId = window.requestAnimationFrame(gameLoop);
  }

  function startLoop() {
    if (state.rafId) window.cancelAnimationFrame(state.rafId);
    state.lastTimestamp = 0;
    state.rafId = window.requestAnimationFrame(gameLoop);
  }

  function stopLoop() {
    if (state.rafId) {
      window.cancelAnimationFrame(state.rafId);
      state.rafId = null;
    }
  }

  /* =========================================================
     KONTROL SESI PERMAINAN
     ========================================================= */
  function startNewGame() {
    SoundEngine.unlock();
    SoundEngine.click();
    clearScheduledTimeouts();
    stopLoop();

    const typedName = el.playerName.value.trim().slice(0, 16);
    state.playerName = typedName || 'Pelari';
    if (typedName) Storage.setPlayerName(typedName);

    state.mode = 'playing';
    state.score = 0;
    state.lives = GAME_CONFIG.MAX_LIVES;
    state.timeLeft = GAME_CONFIG.INITIAL_TIME;
    state.lastTickSecond = GAME_CONFIG.INITIAL_TIME;
    state.correctCount = 0;
    state.wrongCount = 0;
    state.speedLevel = 1;
    state.speedMultiplier = 1;
    state.currentLane = 1;
    state.spawnCooldown = 0;
    state.gateResolved = false;

    el.fxLayer.innerHTML = '';
    el.pauseOverlay.hidden = true;
    el.levelUpBanner.classList.remove('show');
    el.arena.classList.remove('shake');

    QuestionGen.reset();
    switchScreen('game');

    // Inisialisasi posisi awal awan
    const w = el.arena.clientWidth || 420;
    el.clouds[0].x = w * 0.25;
    el.clouds[1].x = w * 0.65;
    el.clouds[2].x = w * 0.92;

    updateHUD();
    spawnNextWave();
    startLoop();
  }

  function togglePause() {
    if (state.mode === 'playing') {
      state.mode = 'paused';
      stopLoop();
      el.pauseOverlay.hidden = false;
      SoundEngine.click();
    } else if (state.mode === 'paused') {
      state.mode = 'playing';
      el.pauseOverlay.hidden = true;
      SoundEngine.click();
      startLoop();
    }
  }

  function returnToMenu() {
    clearScheduledTimeouts();
    stopLoop();
    state.mode = 'start';
    el.pauseOverlay.hidden = true;
    renderLeaderboard();
    switchScreen('start');
  }

  function finishGame(reason) {
    clearScheduledTimeouts();
    stopLoop();
    state.mode = 'gameover';

    const bestCorrect = Storage.updateBestCorrect(state.correctCount);
    const totalAttempts = state.correctCount + state.wrongCount;
    const accuracy = totalAttempts > 0 ? Math.round((state.correctCount / totalAttempts) * 100) : 0;

    let madeTop5 = false;
    if (state.score > 0) {
      const entry = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        name: state.playerName,
        score: state.score,
        correct: state.correctCount,
        level: state.speedLevel,
        difficulty: state.difficulty,
        timestamp: Date.now(),
      };
      madeTop5 = Storage.saveScore(entry).madeTop5;
    }

    SoundEngine.gameOver(madeTop5);

    if (reason === 'lives') {
      el.goIcon.textContent = '💔';
      el.goTitle.textContent = 'Nyawa Habis!';
      el.goSubtitle.textContent = 'Jangan menyerah, ayo ulangi dan kalahkan rekor terbaikmu!';
    } else {
      el.goIcon.textContent = madeTop5 ? '🎉' : '🏁';
      el.goTitle.textContent = 'Waktu Habis!';
      el.goSubtitle.textContent = state.score > 0
        ? `Hebat ${state.playerName}, kamu berhasil bertahan 60 detik!`
        : 'Ayo coba lagi dan pilih gerbang jawaban yang tepat!';
    }

    el.goRecordBadge.hidden = !madeTop5;
    el.goScore.textContent = String(state.score);
    el.goCorrect.textContent = String(state.correctCount);
    el.goBestCorrect.textContent = String(bestCorrect);
    el.goMaxLevel.textContent = `Lv. ${state.speedLevel}`;
    el.goAccuracy.textContent = `${accuracy}%`;

    renderLeaderboard();
    switchScreen('gameover');
  }

  /* =========================================================
     EVENT LISTENERS
     ========================================================= */
  function bindEvents() {
    // Toggle suara
    [el.soundStart, el.soundGame].forEach((btn) => {
      btn.addEventListener('click', () => {
        SoundEngine.toggleMute();
        updateSoundIcons();
      });
    });

    // Pilihan level
    el.diffBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        SoundEngine.unlock();
        SoundEngine.click();
        state.difficulty = btn.dataset.diff;
        el.diffBtns.forEach((b) => {
          const active = b === btn;
          b.classList.toggle('active', active);
          b.setAttribute('aria-pressed', String(active));
        });
      });
    });

    // Mulai / Main Lagi / Navigasi
    el.btnStart.addEventListener('click', startNewGame);
    el.btnPlayAgain.addEventListener('click', startNewGame);
    el.btnBackMenu.addEventListener('click', () => {
      SoundEngine.click();
      returnToMenu();
    });

    el.btnPause.addEventListener('click', togglePause);
    el.btnResume.addEventListener('click', togglePause);
    el.btnQuitMenu.addEventListener('click', () => {
      SoundEngine.click();
      returnToMenu();
    });

    // Reset leaderboard (konfirmasi inline 2-klik tanpa dialog alert)
    let resetTimer = null;
    el.btnResetLb.addEventListener('click', () => {
      if (!state.resetLbConfirm) {
        state.resetLbConfirm = true;
        el.btnResetLb.textContent = 'Yakin hapus?';
        el.btnResetLb.classList.add('confirming');
        resetTimer = window.setTimeout(() => {
          state.resetLbConfirm = false;
          el.btnResetLb.textContent = 'Hapus';
          el.btnResetLb.classList.remove('confirming');
        }, 3000);
      } else {
        window.clearTimeout(resetTimer);
        state.resetLbConfirm = false;
        el.btnResetLb.textContent = 'Hapus';
        el.btnResetLb.classList.remove('confirming');
        Storage.clearLeaderboard();
        renderLeaderboard();
        SoundEngine.click();
      }
    });

    // Kontrol sentuh (pointerdown agar nol delay di HP)
    el.ctrlBtns.forEach((btn) => {
      btn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        SoundEngine.unlock();
        selectLane(Number(btn.dataset.lane));
      });
    });

    // Tap/klik langsung pada gerbang
    el.gates.forEach((gate) => {
      gate.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        SoundEngine.unlock();
        selectLane(Number(gate.dataset.lane));
      });
    });

    // Kontrol keyboard (Panah Kiri / Atas / Kanan + cadangan WASD/1-3/Bawah)
    window.addEventListener('keydown', (e) => {
      const tag = document.activeElement ? document.activeElement.tagName : '';
      if (tag === 'INPUT') return;

      if (e.code === 'Escape' || e.code === 'KeyP') {
        if (state.mode === 'playing' || state.mode === 'paused') {
          e.preventDefault();
          togglePause();
        }
        return;
      }

      if (state.mode !== 'playing') return;

      switch (e.code) {
        case 'ArrowLeft':
        case 'KeyA':
        case 'Digit1':
        case 'Numpad1':
          e.preventDefault();
          selectLane(0);
          break;
        case 'ArrowUp':
        case 'KeyW':
        case 'Digit2':
        case 'Numpad2':
          e.preventDefault();
          selectLane(1);
          break;
        case 'ArrowRight':
        case 'KeyD':
        case 'Digit3':
        case 'Numpad3':
          e.preventDefault();
          selectLane(2);
          break;
        case 'ArrowDown':
        case 'KeyS':
          e.preventDefault();
          selectLane(Math.min(2, state.currentLane + 1));
          break;
        default:
          break;
      }
    });

    // Auto-pause saat pindah tab browser
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && state.mode === 'playing') {
        togglePause();
      }
    });

    // Sesuaikan posisi gerbang saat ukuran layar berubah
    window.addEventListener('resize', () => {
      if (state.mode === 'playing' || state.mode === 'paused') {
        positionGates();
      }
    });
  }

  /* =========================================================
     INISIALISASI
     ========================================================= */
  function init() {
    SoundEngine.init();
    updateSoundIcons();
    el.playerName.value = Storage.getPlayerName();
    renderLeaderboard();
    bindEvents();
  }

  init();
})();