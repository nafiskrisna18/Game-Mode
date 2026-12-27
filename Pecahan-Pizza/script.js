/* =========================================================
   PECAHAN PIZZA - Game Logic (Pure Vanilla JS + Web Audio)
   ========================================================= */
(function () {
  'use strict';

  const TOTAL_QUESTIONS = 10;
  const TIME_PER_QUESTION = 30;
  const MAX_HINTS = 3;
  const POINTS_PER_CORRECT = 10;
  const COMBO_STEP = 3;
  const COMBO_BONUS = 5;

  const STORAGE_KEYS = {
    scores: 'pecahan_pizza_scores_v1',
    theme: 'pecahan_pizza_theme_v1',
    sound: 'pecahan_pizza_sound_v1',
  };

  const MODE_META = {
    kenali: { label: 'Kenali Pecahan', icon: '🍕' },
    potong: { label: 'Potong Pizza', icon: '🔪' },
    bandingkan: { label: 'Bandingkan Pecahan', icon: '⚖️' },
    penjumlahan: { label: 'Penjumlahan Pecahan', icon: '➕' },
  };

  const LEVEL_META = {
    kelas3: {
      label: 'Kelas 3 SD',
      rank: 1,
      dens: [2, 4, 8],
      cutOptions: [2, 4, 6, 8],
      addDens: [4, 8],
    },
    kelas4: {
      label: 'Kelas 4 SD',
      rank: 2,
      dens: [2, 3, 4, 5, 6, 8, 10],
      cutOptions: [2, 3, 4, 5, 6, 8, 10],
      addDens: [3, 4, 5, 6, 8, 10],
    },
    kelas5: {
      label: 'Kelas 5 SD',
      rank: 3,
      dens: [2, 3, 4, 5, 6, 8, 9, 10, 12],
      cutOptions: [2, 3, 4, 5, 6, 8, 9, 10, 12],
      addDens: [4, 5, 6, 8, 9, 10, 12],
    },
  };

  /* -------------------- Penyimpanan Aman -------------------- */
  function readStorage(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw === null ? fallback : JSON.parse(raw);
    } catch {
      return fallback;
    }
  }

  function writeStorage(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Abaikan jika browser membatasi localStorage
    }
  }

  /* -------------------- Audio (Web Audio API) -------------------- */
  const SoundFX = {
    ctx: null,
    enabled: readStorage(STORAGE_KEYS.sound, true),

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

    tone(freq, duration, { type = 'sine', gain = 0.14, delay = 0, endFreq = null } = {}) {
      const ctx = this.ensureCtx();
      if (!ctx) return;
      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const vol = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (endFreq !== null) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
      }
      vol.gain.setValueAtTime(0.001, now);
      vol.gain.exponentialRampToValueAtTime(gain, now + 0.015);
      vol.gain.exponentialRampToValueAtTime(0.001, now + duration);
      osc.connect(vol);
      vol.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    },

    playSliceClick(added = true) {
      if (added) {
        this.tone(420, 0.09, { type: 'triangle', gain: 0.16, endFreq: 680 });
      } else {
        this.tone(360, 0.08, { type: 'sine', gain: 0.12, endFreq: 210 });
      }
    },

    playCountStep(stepIndex) {
      const scale = [392, 440, 494, 523, 587, 659, 740, 784, 880, 988, 1047, 1175];
      const f = scale[stepIndex % scale.length];
      this.tone(f, 0.14, { type: 'triangle', gain: 0.14 });
    },

    playCorrect() {
      this.tone(523.25, 0.12, { type: 'triangle', gain: 0.16, delay: 0 });
      this.tone(659.25, 0.12, { type: 'triangle', gain: 0.16, delay: 0.09 });
      this.tone(783.99, 0.24, { type: 'triangle', gain: 0.18, delay: 0.18 });
    },

    playWrong() {
      this.tone(290, 0.16, { type: 'sawtooth', gain: 0.075, delay: 0, endFreq: 220 });
      this.tone(215, 0.28, { type: 'sawtooth', gain: 0.075, delay: 0.14, endFreq: 140 });
    },

    playCombo() {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((f, i) => {
        this.tone(f, 0.16, { type: 'triangle', gain: 0.17, delay: i * 0.075 });
      });
    },

    playLevelUp() {
      const notes = [392, 493.88, 587.33, 783.99];
      notes.forEach((f, i) => {
        this.tone(f, 0.15, { type: 'sine', gain: 0.16, delay: i * 0.07 });
      });
    },

    playWin() {
      const fanfare = [
        [523.25, 0, 0.14],
        [523.25, 0.15, 0.14],
        [523.25, 0.30, 0.14],
        [659.25, 0.45, 0.20],
        [587.33, 0.66, 0.16],
        [783.99, 0.84, 0.42],
      ];
      fanfare.forEach(([f, d, dur]) => {
        this.tone(f, dur, { type: 'triangle', gain: 0.18, delay: d });
      });
    },

    playTick() {
      this.tone(720, 0.045, { type: 'square', gain: 0.04 });
    },
  };

  /* -------------------- Helper Matematika -------------------- */
  function gcd(a, b) {
    let x = Math.abs(a);
    let y = Math.abs(b);
    while (y !== 0) {
      const t = x % y;
      x = y;
      y = t;
    }
    return x || 1;
  }

  function reducedKey(n, d) {
    const g = gcd(n, d);
    return `${n / g}/${d / g}`;
  }

  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function shuffle(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function fracHTML(num, den) {
    return `<span class="frac"><span class="num">${num}</span><span class="den">${den}</span></span>`;
  }

  /* -------------------- State Utama -------------------- */
  const state = {
    selectedLevel: 'kelas3',
    currentMode: 'kenali',
    questions: [],
    qIndex: 0,
    score: 0,
    correctCount: 0,
    wrongCount: 0,
    streak: 0,
    comboBonusCount: 0,
    hintsLeft: MAX_HINTS,
    hintUsedOnQuestion: false,
    hintAnimating: false,
    timeLeft: TIME_PER_QUESTION,
    timerInterval: null,
    autoNextTimeout: null,
    autoNextCountdownInterval: null,
    hintTimeouts: [],
    answered: false,
    paused: false,
    cutCount: 1,
    selectedSlices: new Set(),
    highScores: readStorage(STORAGE_KEYS.scores, {}),
    resetScoresArmed: false,
  };

  /* -------------------- Referensi DOM -------------------- */
  const el = {
    html: document.documentElement,
    screenStart: document.getElementById('screen-start'),
    screenGame: document.getElementById('screen-game'),
    screenResult: document.getElementById('screen-result'),
    btnHome: document.getElementById('btn-home'),
    btnHowto: document.getElementById('btn-howto'),
    btnSound: document.getElementById('btn-sound'),
    soundIcon: document.getElementById('sound-icon'),
    soundLabel: document.getElementById('sound-label'),
    btnTheme: document.getElementById('btn-theme'),
    themeIcon: document.getElementById('theme-icon'),
    themeLabel: document.getElementById('theme-label'),
    btnOpenScores: document.getElementById('btn-open-scores'),
    btnResetScores: document.getElementById('btn-reset-scores'),
    startLevelChip: document.getElementById('start-level-chip'),
    heroPizza: document.getElementById('hero-pizza'),
    howtoExamplePizza: document.getElementById('howto-example-pizza'),
    comboPopup: document.getElementById('combo-popup'),
    toastMsg: document.getElementById('toast-msg'),

    btnChangeMode: document.getElementById('btn-change-mode'),
    btnChangeLevel: document.getElementById('btn-change-level'),
    btnRestartGame: document.getElementById('btn-restart-game'),
    btnHint: document.getElementById('btn-hint'),
    hintCount: document.getElementById('hint-count'),
    hintBanner: document.getElementById('hint-banner'),

    hudModeLabel: document.getElementById('hud-mode-label'),
    hudLevelLabel: document.getElementById('hud-level-label'),
    hudScore: document.getElementById('hud-score'),
    hudComboBadge: document.getElementById('hud-combo-badge'),
    hudStreak: document.getElementById('hud-streak'),
    hudTimerBox: document.getElementById('hud-timer-box'),
    hudTimer: document.getElementById('hud-timer'),
    hudQnum: document.getElementById('hud-qnum'),
    progressTrack: document.getElementById('progress-track'),
    progressFill: document.getElementById('progress-fill'),
    timerFill: document.getElementById('timer-fill'),

    qBadge: document.getElementById('q-badge'),
    qPrompt: document.getElementById('q-prompt'),
    qSubtext: document.getElementById('q-subtext'),
    pizzaStage: document.getElementById('pizza-stage'),
    controlsArea: document.getElementById('controls-area'),

    feedbackBox: document.getElementById('feedback-box'),
    feedbackIcon: document.getElementById('feedback-icon'),
    feedbackTitle: document.getElementById('feedback-title'),
    feedbackText: document.getElementById('feedback-text'),
    feedbackVisual: document.getElementById('feedback-visual'),
    autoNextText: document.getElementById('auto-next-text'),
    btnNextQ: document.getElementById('btn-next-q'),

    confettiLayer: document.getElementById('confetti-layer'),
    resultNewRecord: document.getElementById('result-new-record'),
    resultStars: document.getElementById('result-stars'),
    resultTitle: document.getElementById('result-title'),
    resultMessage: document.getElementById('result-message'),
    resultContext: document.getElementById('result-context'),
    resScore: document.getElementById('res-score'),
    resCorrect: document.getElementById('res-correct'),
    resWrong: document.getElementById('res-wrong'),
    resBest: document.getElementById('res-best'),
    resBonusNote: document.getElementById('res-bonus-note'),
    btnResReplay: document.getElementById('btn-res-replay'),
    btnResMode: document.getElementById('btn-res-mode'),
    btnResLevel: document.getElementById('btn-res-level'),

    scoresTbody: document.getElementById('scores-tbody'),
  };

  /* -------------------- Helper SVG Pizza -------------------- */
  const SVG_NS = 'http://www.w3.org/2000/svg';

  function svgEl(tag, attrs = {}) {
    const node = document.createElementNS(SVG_NS, tag);
    Object.entries(attrs).forEach(([k, v]) => {
      node.setAttribute(k, String(v));
    });
    return node;
  }

  function wedgePath(cx, cy, r, a0, a1) {
    const x0 = cx + r * Math.cos(a0);
    const y0 = cy + r * Math.sin(a0);
    const x1 = cx + r * Math.cos(a1);
    const y1 = cy + r * Math.sin(a1);
    const largeArc = a1 - a0 > Math.PI ? 1 : 0;
    return `M ${cx} ${cy} L ${x0.toFixed(2)} ${y0.toFixed(2)} A ${r} ${r} 0 ${largeArc} 1 ${x1.toFixed(2)} ${y1.toFixed(2)} Z`;
  }

  function getPepperoniLayout(n, rCheese) {
    if (n === 1) {
      return [
        [0, 0, 12],
        [rCheese * 0.56, 0, 11],
        [rCheese * 0.56, 1.05, 11],
        [rCheese * 0.56, 2.1, 11],
        [rCheese * 0.56, 3.14, 11],
        [rCheese * 0.56, 4.19, 11],
        [rCheese * 0.56, 5.24, 11],
      ];
    }
    if (n === 2) {
      return [
        [rCheese * 0.66, -0.58, 11.5],
        [rCheese * 0.66, 0.58, 11.5],
        [rCheese * 0.68, 0, 10.5],
        [rCheese * 0.34, 0, 10.5],
      ];
    }
    if (n === 3) {
      return [
        [rCheese * 0.68, -0.36, 10.5],
        [rCheese * 0.68, 0.36, 10.5],
        [rCheese * 0.38, 0, 9.5],
      ];
    }
    if (n === 4) {
      return [
        [rCheese * 0.70, -0.28, 9.5],
        [rCheese * 0.70, 0.28, 9.5],
        [rCheese * 0.38, 0, 8.5],
      ];
    }
    if (n === 5) {
      return [
        [rCheese * 0.72, -0.21, 8.5],
        [rCheese * 0.72, 0.21, 8.5],
        [rCheese * 0.41, 0, 7.5],
      ];
    }
    if (n === 6) {
      return [
        [rCheese * 0.72, 0, 9.5],
        [rCheese * 0.43, 0, 8],
      ];
    }
    if (n <= 9) {
      return [
        [rCheese * 0.73, 0, 8],
        [rCheese * 0.45, 0, 6.2],
      ];
    }
    return [
      [rCheese * 0.74, 0, 7],
      [rCheese * 0.47, 0, 5],
    ];
  }

  /**
   * Membuat elemen SVG pizza dengan topping pepperoni, keju, basil, dan garis potong jelas.
   * @param {Object} opts
   * @param {number} opts.total - Jumlah potong pizza (1 sampai 12)
   * @param {Set<number>} opts.activeSet - Indeks potongan berwarna/bertalu (merah tomat + keju + pepperoni)
   * @param {Set<number>} [opts.secondarySet] - Indeks potongan warna kedua (untuk penjelasan penjumlahan)
   * @param {string} [opts.sizeClass] - size-lg | size-md | size-sm | size-xs
   * @param {boolean} [opts.interactive] - Apakah tiap potong bisa diklik
   * @param {boolean} [opts.blankUncut] - Tampilan adonan polos untuk awal Mode Potong (n=1)
   * @param {Function} [opts.onSliceClick] - Callback klik potong (sliceIndex, sliceGroup)
   */
  function createPizzaSVG({
    total = 8,
    activeSet = new Set(),
    secondarySet = new Set(),
    sizeClass = 'size-lg',
    interactive = true,
    blankUncut = false,
    onSliceClick = null,
  } = {}) {
    const cx = 150;
    const cy = 150;
    const rBoard = 144;
    const rCrust = 132;
    const rSauce = 117;
    const rCheese = 111;

    const svg = svgEl('svg', {
      viewBox: '0 0 300 300',
      class: `pizza-svg ${sizeClass}`,
      role: 'img',
      'aria-label': blankUncut
        ? 'Pizza utuh belum dipotong'
        : `Pizza dibagi ${total} potong, ${activeSet.size + secondarySet.size} potong berwarna`,
    });

    // Papan kayu dasar
    svg.appendChild(svgEl('circle', {
      cx, cy, r: rBoard,
      fill: 'var(--board-outer)',
      stroke: 'var(--board-inner)',
      'stroke-width': 4,
    }));

    // Ring bayangan dalam papan
    svg.appendChild(svgEl('circle', {
      cx, cy, r: rCrust + 3,
      fill: 'rgba(0,0,0,0.14)',
    }));

    const slicesLayer = svgEl('g', { class: 'slices-layer' });
    const pepLayout = getPepperoniLayout(total, rCheese);

    for (let i = 0; i < total; i += 1) {
      const a0 = -Math.PI / 2 + (i * Math.PI * 2) / total;
      const a1 = -Math.PI / 2 + ((i + 1) * Math.PI * 2) / total;
      const mid = (a0 + a1) / 2;

      const isPrimary = activeSet.has(i);
      const isSecondary = !isPrimary && secondarySet.has(i);
      const isFilled = isPrimary || isSecondary;

      const g = svgEl('g', {
        class: `pizza-slice ${isFilled ? 'filled' : 'empty'}`,
        'data-slice': i,
        role: interactive ? 'button' : 'presentation',
        tabindex: interactive ? '0' : '-1',
        'aria-label': total === 1
          ? 'Pizza utuh'
          : `Potongan ke-${i + 1} dari ${total}${isFilled ? ', bertopping' : ', kosong'}`,
      });

      if (total === 1) {
        if (blankUncut || !isFilled) {
          g.appendChild(svgEl('circle', {
            cx, cy, r: rCrust,
            fill: 'var(--slice-empty-fill)',
            stroke: 'var(--slice-empty-stroke)',
            'stroke-width': 4,
            'stroke-dasharray': '10 6',
            class: 'slice-ring',
          }));
          g.appendChild(svgEl('circle', {
            cx, cy, r: rCheese * 0.88,
            fill: 'rgba(216,146,66,0.12)',
          }));
          const label = svgEl('text', {
            x: cx,
            y: cy - 4,
            'text-anchor': 'middle',
            'dominant-baseline': 'central',
            fill: 'var(--text-muted)',
            'font-family': 'Baloo 2, Fredoka, sans-serif',
            'font-size': 22,
            'font-weight': 800,
          });
          label.textContent = 'Pilih Potongan';
          const sub = svgEl('text', {
            x: cx,
            y: cy + 26,
            'text-anchor': 'middle',
            'dominant-baseline': 'central',
            fill: 'var(--text-muted)',
            'font-family': 'Fredoka, sans-serif',
            'font-size': 15,
            'font-weight': 600,
          });
          sub.textContent = 'di bawah 👇';
          g.appendChild(label);
          g.appendChild(sub);
        } else {
          g.appendChild(svgEl('circle', { cx, cy, r: rCrust, fill: '#d88c38', stroke: 'var(--pizza-divider)', 'stroke-width': 3, class: 'slice-ring' }));
          g.appendChild(svgEl('circle', { cx, cy, r: rSauce, fill: '#e53935' }));
          g.appendChild(svgEl('circle', { cx, cy, r: rCheese, fill: '#ffd54f' }));
        }
      } else {
        // Bentuk potongan
        if (isFilled) {
          // Pinggiran roti (crust)
          g.appendChild(svgEl('path', {
            d: wedgePath(cx, cy, rCrust, a0, a1),
            fill: isSecondary ? '#c97e2f' : '#d88c38',
            stroke: 'var(--pizza-divider)',
            'stroke-width': 3.5,
            'stroke-linejoin': 'round',
            class: 'slice-ring',
          }));
          // Saus tomat / saus pesto kedua
          g.appendChild(svgEl('path', {
            d: wedgePath(cx, cy, rSauce, a0, a1),
            fill: isSecondary ? '#2e7d32' : '#e53935',
          }));
          // Keju leleh
          g.appendChild(svgEl('path', {
            d: wedgePath(cx, cy, rCheese, a0, a1),
            fill: isSecondary ? '#aed581' : '#ffd54f',
          }));
          // Highlight tipis keju
          g.appendChild(svgEl('path', {
            d: wedgePath(cx, cy, rCheese * 0.8, a0, a1),
            fill: isSecondary ? '#c5e1a5' : '#ffe082',
            opacity: 0.55,
          }));
        } else {
          // Potongan sudah dimakan / kosong
          g.appendChild(svgEl('path', {
            d: wedgePath(cx, cy, rCrust, a0, a1),
            fill: 'var(--slice-empty-fill)',
            stroke: 'var(--slice-empty-stroke)',
            'stroke-width': 2.6,
            'stroke-dasharray': '7 5',
            'stroke-linejoin': 'round',
            class: 'slice-ring',
          }));
        }
      }

      // Topping pepperoni & daun basil untuk potongan aktif
      if (isFilled && !(total === 1 && blankUncut)) {
        pepLayout.forEach(([dist, angOff, pr]) => {
          const ang = mid + angOff;
          const px = cx + dist * Math.cos(ang);
          const py = cy + dist * Math.sin(ang);
          g.appendChild(svgEl('circle', {
            cx: px.toFixed(1),
            cy: py.toFixed(1),
            r: pr,
            fill: isSecondary ? '#ef6c00' : '#c62828',
            stroke: isSecondary ? '#e65100' : '#8e0000',
            'stroke-width': 1.2,
          }));
          // Titik kilap/rempah pepperoni
          g.appendChild(svgEl('circle', {
            cx: (px - pr * 0.28).toFixed(1),
            cy: (py - pr * 0.25).toFixed(1),
            r: (pr * 0.2).toFixed(1),
            fill: isSecondary ? '#ffe0b2' : '#ffab91',
            opacity: 0.85,
          }));
        });

        // Daun basil mungil
        if (total <= 10) {
          const bDist = rCheese * (total <= 4 ? 0.55 : 0.59);
          const bAng = total <= 4 ? mid + 0.08 : mid;
          const bx = cx + bDist * Math.cos(bAng);
          const by = cy + bDist * Math.sin(bAng);
          const rx = total <= 6 ? 6.2 : 4.6;
          const ry = total <= 6 ? 3.2 : 2.5;
          g.appendChild(svgEl('ellipse', {
            cx: bx.toFixed(1),
            cy: by.toFixed(1),
            rx,
            ry,
            fill: isSecondary ? '#1b5e20' : '#388e3c',
            transform: `rotate(${((bAng * 180) / Math.PI + 25).toFixed(1)} ${bx.toFixed(1)} ${by.toFixed(1)})`,
          }));
        }
      }

      if (interactive) {
        const triggerSlice = () => {
          animateSlicePop(g);
          if (typeof onSliceClick === 'function') {
            onSliceClick(i, g);
          } else {
            SoundFX.playSliceClick(isFilled);
          }
        };
        g.addEventListener('click', triggerSlice);
        g.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            triggerSlice();
          }
        });
      }

      slicesLayer.appendChild(g);
    }

    svg.appendChild(slicesLayer);

    // Garis potong tegas di atas agar pembagian sangat jelas
    if (total > 1) {
      const cutLines = svgEl('g', { class: 'cut-lines', 'pointer-events': 'none' });
      for (let i = 0; i < total; i += 1) {
        const a = -Math.PI / 2 + (i * Math.PI * 2) / total;
        cutLines.appendChild(svgEl('line', {
          x1: cx,
          y1: cy,
          x2: (cx + rCrust * Math.cos(a)).toFixed(2),
          y2: (cy + rCrust * Math.sin(a)).toFixed(2),
          stroke: 'var(--pizza-divider)',
          'stroke-width': 3.2,
          'stroke-linecap': 'round',
        }));
      }
      cutLines.appendChild(svgEl('circle', {
        cx, cy, r: 4.5,
        fill: 'var(--pizza-divider)',
      }));
      svg.appendChild(cutLines);
    }

    // Layer lencana angka untuk animasi Petunjuk
    svg.appendChild(svgEl('g', { class: 'hint-layer', 'pointer-events': 'none' }));

    return svg;
  }

  function animateSlicePop(sliceGroup) {
    if (!sliceGroup) return;
    sliceGroup.classList.remove('pop');
    // Force reflow agar animasi selalu berulang saat diklik cepat
    void sliceGroup.getBoundingClientRect();
    sliceGroup.classList.add('pop');
    window.setTimeout(() => sliceGroup.classList.remove('pop'), 210);
  }

  function addHintBadge(svg, sliceIndex, total, labelText) {
    const layer = svg.querySelector('.hint-layer');
    const slice = svg.querySelector(`.pizza-slice[data-slice="${sliceIndex}"]`);
    if (!layer || !slice) return;

    slice.classList.add('hint-active');
    const cx = 150;
    const cy = 150;
    const mid = total === 1
      ? -Math.PI / 2
      : -Math.PI / 2 + ((sliceIndex + 0.5) * Math.PI * 2) / total;
    const dist = total === 1 ? 0 : 72;
    const bx = cx + dist * Math.cos(mid);
    const by = cy + dist * Math.sin(mid);

    const badge = svgEl('g', { class: 'hint-badge' });
    badge.appendChild(svgEl('circle', { cx: bx.toFixed(1), cy: by.toFixed(1), r: 15 }));
    const txt = svgEl('text', { x: bx.toFixed(1), y: by.toFixed(1) });
    txt.textContent = String(labelText);
    badge.appendChild(txt);
    layer.appendChild(badge);
  }

  function clearHintVisuals() {
    document.querySelectorAll('.pizza-slice.hint-active').forEach((node) => {
      node.classList.remove('hint-active');
    });
    document.querySelectorAll('.hint-layer').forEach((layer) => {
      layer.innerHTML = '';
    });
    document.querySelectorAll('.cut-btn.hint-pulse').forEach((btn) => {
      btn.classList.remove('hint-pulse');
    });
  }

  /* -------------------- Generator Opsi Pilihan -------------------- */
  function buildFractionOptions(ansNum, ansDen, candidates) {
    const usedLabels = new Set([`${ansNum}/${ansDen}`]);
    const usedReduced = new Set([reducedKey(ansNum, ansDen)]);
    const options = [{ num: ansNum, den: ansDen, label: `${ansNum}/${ansDen}`, isCorrect: true }];

    const addOption = (n, d) => {
      if (options.length >= 4) return;
      if (n <= 0 || d <= 0 || !Number.isInteger(n) || !Number.isInteger(d)) return;
      const lbl = `${n}/${d}`;
      const rk = reducedKey(n, d);
      if (usedLabels.has(lbl) || usedReduced.has(rk)) return;
      usedLabels.add(lbl);
      usedReduced.add(rk);
      options.push({ num: n, den: d, label: lbl, isCorrect: false });
    };

    shuffle(candidates).forEach(([n, d]) => addOption(n, d));

    // Cadangan aman jika opsi kurang dari 4
    let tries = 0;
    while (options.length < 4 && tries < 60) {
      tries += 1;
      const d = pick([2, 3, 4, 5, 6, 8, 9, 10, 12, ansDen + 1, ansDen + 2]);
      const n = randInt(1, Math.max(1, d - 1));
      addOption(n, d);
    }

    return shuffle(options);
  }

  /* -------------------- Generator Soal per Mode -------------------- */
  function makeKenaliQuestions(level) {
    const meta = LEVEL_META[level];
    const questions = [];
    const seen = new Set();

    // Khusus Kelas 5: masukkan 3 soal pecahan senilai!
    if (level === 'kelas5') {
      const equivPool = shuffle([
        { showN: 2, showD: 4, ansN: 1, ansD: 2 },
        { showN: 4, showD: 8, ansN: 1, ansD: 2 },
        { showN: 6, showD: 8, ansN: 3, ansD: 4 },
        { showN: 2, showD: 8, ansN: 1, ansD: 4 },
        { showN: 2, showD: 6, ansN: 1, ansD: 3 },
        { showN: 4, showD: 6, ansN: 2, ansD: 3 },
        { showN: 3, showD: 9, ansN: 1, ansD: 3 },
        { showN: 6, showD: 9, ansN: 2, ansD: 3 },
        { showN: 4, showD: 10, ansN: 2, ansD: 5 },
        { showN: 6, showD: 10, ansN: 3, ansD: 5 },
        { showN: 3, showD: 12, ansN: 1, ansD: 4 },
        { showN: 4, showD: 12, ansN: 1, ansD: 3 },
        { showN: 6, showD: 12, ansN: 1, ansD: 2 },
        { showN: 8, showD: 12, ansN: 2, ansD: 3 },
        { showN: 9, showD: 12, ansN: 3, ansD: 4 },
        { showN: 10, showD: 12, ansN: 5, ansD: 6 },
      ]).slice(0, 3);

      equivPool.forEach((p) => {
        const comp = p.ansD - p.ansN;
        const candidates = [
          [comp, p.ansD],
          [p.ansN + 1, p.ansD],
          [Math.max(1, p.ansN - 1), p.ansD],
          [p.ansN, p.ansD + 1],
          [p.ansN, Math.max(2, p.ansD - 1)],
          [p.ansD, Math.max(1, p.ansN)],
        ];
        questions.push({
          mode: 'kenali',
          subType: 'senilai',
          den: p.showD,
          num: p.showN,
          eaten: p.showD - p.showN,
          ansNum: p.ansN,
          ansDen: p.ansD,
          options: buildFractionOptions(p.ansN, p.ansD, candidates),
        });
      });
    }

    // Sisa soal: kombinasi 'berwarna' dan 'dimakan_sisa'
    let guard = 0;
    while (questions.length < TOTAL_QUESTIONS && guard < 200) {
      guard += 1;
      const d = pick(meta.dens);
      const k = randInt(1, d - 1);
      const subType = Math.random() < 0.42 ? 'dimakan_sisa' : 'berwarna';
      const sig = `${subType}_${k}_${d}`;
      if (seen.has(sig) && guard < 120) continue;
      seen.add(sig);

      const eaten = d - k;
      const candidates = [
        [eaten, d],
        [k, Math.max(1, eaten)],
        [d, k],
        [Math.min(d, k + 1), d],
        [Math.max(1, k - 1), d],
        [k, d + 2],
        [eaten, d + 1],
      ];

      questions.push({
        mode: 'kenali',
        subType,
        den: d,
        num: k,
        eaten,
        ansNum: k,
        ansDen: d,
        options: buildFractionOptions(k, d, candidates),
      });
    }

    return shuffle(questions);
  }

  function makePotongQuestions(level) {
    const meta = LEVEL_META[level];
    const pool = [];
    meta.dens.forEach((d) => {
      for (let k = 1; k < d; k += 1) {
        pool.push({ num: k, den: d });
      }
    });

    const selected = [];
    const shuffled = shuffle(pool);
    const seenExact = new Set();

    // Khusus Kelas 5: sisipkan 3 perintah "senilai dengan"
    if (level === 'kelas5') {
      const equivTargets = shuffle([
        { num: 1, den: 2 },
        { num: 1, den: 3 },
        { num: 2, den: 3 },
        { num: 1, den: 4 },
        { num: 3, den: 4 },
        { num: 2, den: 5 },
        { num: 3, den: 5 },
        { num: 1, den: 6 },
      ]).slice(0, 3);
      equivTargets.forEach((t) => {
        selected.push({ mode: 'potong', subType: 'senilai', targetNum: t.num, targetDen: t.den });
        seenExact.add(`${t.num}/${t.den}`);
      });
    }

    // Pastikan ragam penyebut
    const denOrder = shuffle(meta.dens);
    denOrder.forEach((d) => {
      if (selected.length >= TOTAL_QUESTIONS) return;
      const found = shuffled.find((it) => it.den === d && !seenExact.has(`${it.num}/${it.den}`));
      if (found) {
        seenExact.add(`${found.num}/${found.den}`);
        selected.push({ mode: 'potong', subType: 'normal', targetNum: found.num, targetDen: found.den });
      }
    });

    for (const it of shuffled) {
      if (selected.length >= TOTAL_QUESTIONS) break;
      const key = `${it.num}/${it.den}`;
      if (seenExact.has(key)) continue;
      seenExact.add(key);
      selected.push({ mode: 'potong', subType: 'normal', targetNum: it.num, targetDen: it.den });
    }

    return shuffle(selected);
  }

  function makeBandingkanQuestions(level) {
    const meta = LEVEL_META[level];
    const eqPairsByLevel = {
      kelas3: [
        [1, 2, 2, 4], [1, 2, 4, 8], [2, 4, 4, 8], [1, 4, 2, 8], [3, 4, 6, 8],
        [2, 4, 1, 2], [4, 8, 1, 2], [6, 8, 3, 4],
      ],
      kelas4: [
        [1, 2, 2, 4], [1, 2, 3, 6], [1, 2, 5, 10], [1, 3, 2, 6], [2, 3, 4, 6],
        [1, 4, 2, 8], [3, 4, 6, 8], [1, 5, 2, 10], [2, 5, 4, 10], [3, 5, 6, 10],
        [4, 5, 8, 10], [2, 4, 4, 8], [3, 6, 5, 10],
      ],
      kelas5: [
        [1, 2, 6, 12], [1, 3, 4, 12], [2, 3, 8, 12], [1, 4, 3, 12], [3, 4, 9, 12],
        [1, 6, 2, 12], [5, 6, 10, 12], [1, 3, 3, 9], [2, 3, 6, 9], [2, 5, 4, 10],
        [3, 4, 6, 8], [2, 4, 6, 12], [3, 6, 4, 8], [4, 6, 8, 12],
      ],
    };

    const desiredRelations = shuffle(['=', '=', '=', '>', '>', '>', '<', '<', '<', pick(['=', '>', '<'])]);
    const used = new Set();
    const questions = [];

    const eqPool = shuffle(eqPairsByLevel[level]);

    desiredRelations.forEach((rel) => {
      let chosen = null;
      if (rel === '=') {
        for (const [n1, d1, n2, d2] of eqPool) {
          const k = `${n1}/${d1}_${n2}/${d2}`;
          const rk = `${n2}/${d2}_${n1}/${d1}`;
          if (!used.has(k) && !used.has(rk)) {
            used.add(k);
            chosen = Math.random() < 0.5 ? [n1, d1, n2, d2] : [n2, d2, n1, d1];
            break;
          }
        }
      }

      let tries = 0;
      while (!chosen && tries < 250) {
        tries += 1;
        const d1 = pick(meta.dens);
        const d2 = pick(meta.dens);
        if (d1 === d2 && Math.random() < 0.65) continue;
        const n1 = randInt(1, d1 - 1);
        const n2 = randInt(1, d2 - 1);
        const lhs = n1 * d2;
        const rhs = n2 * d1;
        if (rel === '>' && lhs <= rhs) continue;
        if (rel === '<' && lhs >= rhs) continue;
        if (rel === '=' && (lhs !== rhs || (n1 === n2 && d1 === d2))) continue;
        const k = `${n1}/${d1}_${n2}/${d2}`;
        if (used.has(k)) continue;
        used.add(k);
        chosen = [n1, d1, n2, d2];
      }

      if (!chosen) {
        chosen = [1, 2, 2, 4];
      }

      const [aNum, aDen, bNum, bDen] = chosen;
      const actualRel = aNum * bDen > bNum * aDen ? '>' : aNum * bDen < bNum * aDen ? '<' : '=';
      questions.push({
        mode: 'bandingkan',
        aNum,
        aDen,
        bNum,
        bDen,
        answer: actualRel,
      });
    });

    return shuffle(questions);
  }

  function makePenjumlahanQuestions(level) {
    const meta = LEVEL_META[level];
    const pool = [];
    meta.addDens.forEach((d) => {
      for (let a = 1; a < d; a += 1) {
        for (let b = 1; a + b <= d; b += 1) {
          pool.push({ a, b, d });
        }
      }
    });

    const shuffled = shuffle(pool);
    const chosen = [];
    const seen = new Set();

    // Utamakan ragam penyebut dulu
    shuffle(meta.addDens).forEach((d) => {
      if (chosen.length >= TOTAL_QUESTIONS) return;
      const item = shuffled.find((it) => it.d === d && !seen.has(`${it.a}+${it.b}/${it.d}`));
      if (item) {
        seen.add(`${item.a}+${item.b}/${item.d}`);
        chosen.push(item);
      }
    });

    for (const item of shuffled) {
      if (chosen.length >= TOTAL_QUESTIONS) break;
      const key = `${item.a}+${item.b}/${item.d}`;
      if (seen.has(key)) continue;
      seen.add(key);
      chosen.push(item);
    }

    return shuffle(chosen).map(({ a, b, d }) => {
      const sum = a + b;
      const candidates = [
        [sum, d * 2],            // miskonsepsi umum: menjumlahkan penyebut
        [Math.min(d + 2, sum + 1), d],
        [Math.max(1, sum - 1), d],
        [Math.max(1, Math.abs(a - b)), d],
        [a * b, d],
        [sum, d + 1],
      ];
      return {
        mode: 'penjumlahan',
        a,
        b,
        d,
        ansNum: sum,
        ansDen: d,
        options: buildFractionOptions(sum, d, candidates),
      };
    });
  }

  function generateSessionQuestions(mode, level) {
    if (mode === 'kenali') return makeKenaliQuestions(level);
    if (mode === 'potong') return makePotongQuestions(level);
    if (mode === 'bandingkan') return makeBandingkanQuestions(level);
    return makePenjumlahanQuestions(level);
  }

  /* -------------------- Pengelolaan Rekor -------------------- */
  function scoreKey(mode, level) {
    return `${mode}_${level}`;
  }

  function getBestScore(mode, level) {
    return Number(state.highScores[scoreKey(mode, level)] || 0);
  }

  function saveBestScore(mode, level, score) {
    const key = scoreKey(mode, level);
    const prev = getBestScore(mode, level);
    if (score > prev) {
      state.highScores[key] = score;
      writeStorage(STORAGE_KEYS.scores, state.highScores);
      return { isNew: true, best: score, prev };
    }
    return { isNew: false, best: prev, prev };
  }

  function refreshStartHighScores() {
    ['kenali', 'potong', 'bandingkan', 'penjumlahan'].forEach((mode) => {
      const span = document.getElementById(`best-${mode}`);
      if (span) span.textContent = String(getBestScore(mode, state.selectedLevel));
    });
    el.startLevelChip.textContent = LEVEL_META[state.selectedLevel].label;
  }

  function renderScoresTable() {
    const modes = ['kenali', 'potong', 'bandingkan', 'penjumlahan'];
    el.scoresTbody.innerHTML = modes
      .map((mode) => {
        const m = MODE_META[mode];
        return `
          <tr>
            <td>${m.icon} ${m.label}</td>
            <td>${getBestScore(mode, 'kelas3')}</td>
            <td>${getBestScore(mode, 'kelas4')}</td>
            <td>${getBestScore(mode, 'kelas5')}</td>
          </tr>
        `;
      })
      .join('');
  }

  /* -------------------- Utilitas Timer & UI -------------------- */
  function clearAllTimers() {
    if (state.timerInterval) {
      window.clearInterval(state.timerInterval);
      state.timerInterval = null;
    }
    if (state.autoNextTimeout) {
      window.clearTimeout(state.autoNextTimeout);
      state.autoNextTimeout = null;
    }
    if (state.autoNextCountdownInterval) {
      window.clearInterval(state.autoNextCountdownInterval);
      state.autoNextCountdownInterval = null;
    }
    state.hintTimeouts.forEach((id) => window.clearTimeout(id));
    state.hintTimeouts = [];
    state.hintAnimating = false;
  }

  function showToast(msg, duration = 2200) {
    el.toastMsg.textContent = msg;
    el.toastMsg.classList.remove('hidden');
    window.clearTimeout(showToast._tid);
    showToast._tid = window.setTimeout(() => {
      el.toastMsg.classList.add('hidden');
    }, duration);
  }

  function showComboPopup(streak) {
    el.comboPopup.textContent = `KOMBO x${streak}! +${COMBO_BONUS} Bonus 🎉`;
    el.comboPopup.classList.remove('hidden');
    window.clearTimeout(showComboPopup._tid);
    showComboPopup._tid = window.setTimeout(() => {
      el.comboPopup.classList.add('hidden');
    }, 2000);
  }

  function switchScreen(targetId) {
    [el.screenStart, el.screenGame, el.screenResult].forEach((sec) => {
      sec.classList.toggle('active', sec.id === targetId);
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function updateHUD() {
    el.hudModeLabel.textContent = MODE_META[state.currentMode].label;
    el.hudLevelLabel.textContent = LEVEL_META[state.selectedLevel].label;
    el.hudScore.textContent = String(state.score);
    el.hudQnum.textContent = String(Math.min(state.qIndex + 1, TOTAL_QUESTIONS));

    const pct = ((state.qIndex + 1) / TOTAL_QUESTIONS) * 100;
    el.progressFill.style.width = `${pct}%`;
    el.progressTrack.setAttribute('aria-valuenow', String(state.qIndex + 1));

    if (state.streak >= 2) {
      el.hudComboBadge.classList.remove('hidden');
      el.hudStreak.textContent = String(state.streak);
    } else {
      el.hudComboBadge.classList.add('hidden');
    }

    el.hintCount.textContent = String(state.hintsLeft);
    el.btnHint.disabled =
      state.hintsLeft <= 0 || state.answered || state.hintAnimating || state.hintUsedOnQuestion;

    updateTimerUI();
  }

  function updateTimerUI() {
    el.hudTimer.textContent = String(state.timeLeft);
    const pct = Math.max(0, (state.timeLeft / TIME_PER_QUESTION) * 100);
    el.timerFill.style.width = `${pct}%`;

    const isDanger = state.timeLeft <= 8;
    const isWarn = state.timeLeft <= 15 && !isDanger;

    el.hudTimerBox.classList.toggle('danger', isDanger);
    el.hudTimerBox.classList.toggle('warn', isWarn);
    el.timerFill.classList.toggle('danger', isDanger);
    el.timerFill.classList.toggle('warn', isWarn);
  }

  function startQuestionTimer() {
    if (state.timerInterval) window.clearInterval(state.timerInterval);
    state.timeLeft = TIME_PER_QUESTION;
    updateTimerUI();

    state.timerInterval = window.setInterval(() => {
      if (state.paused || state.answered) return;
      state.timeLeft -= 1;
      updateTimerUI();

      if (state.timeLeft <= 5 && state.timeLeft > 0) {
        SoundFX.playTick();
      }
      if (state.timeLeft <= 0) {
        window.clearInterval(state.timerInterval);
        state.timerInterval = null;
        handleTimeout();
      }
    }, 1000);
  }

  /* -------------------- Alur Permainan -------------------- */
  function startGame(mode, level = state.selectedLevel) {
    clearAllTimers();
    state.currentMode = mode;
    state.selectedLevel = level;
    state.questions = generateSessionQuestions(mode, level);
    state.qIndex = 0;
    state.score = 0;
    state.correctCount = 0;
    state.wrongCount = 0;
    state.streak = 0;
    state.comboBonusCount = 0;
    state.hintsLeft = MAX_HINTS;
    state.answered = false;
    state.paused = false;

    syncStartLevelButtons();
    refreshStartHighScores();
    el.confettiLayer.innerHTML = '';
    switchScreen('screen-game');
    renderCurrentQuestion();
  }

  function renderCurrentQuestion() {
    clearAllTimers();
    const q = state.questions[state.qIndex];
    if (!q) {
      finishGame();
      return;
    }

    state.answered = false;
    state.hintUsedOnQuestion = false;
    state.hintAnimating = false;
    state.cutCount = 1;
    state.selectedSlices = new Set();

    el.feedbackBox.classList.add('hidden');
    el.feedbackVisual.classList.add('hidden');
    el.feedbackVisual.innerHTML = '';
    el.autoNextText.classList.add('hidden');
    el.hintBanner.classList.add('hidden');
    el.hintBanner.textContent = '';
    el.pizzaStage.innerHTML = '';
    el.controlsArea.innerHTML = '';

    el.btnNextQ.textContent =
      state.qIndex === TOTAL_QUESTIONS - 1 ? 'Lihat Hasil 🏆' : 'Soal Berikutnya →';

    if (q.mode === 'kenali') renderKenali(q);
    else if (q.mode === 'potong') renderPotong(q);
    else if (q.mode === 'bandingkan') renderBandingkan(q);
    else if (q.mode === 'penjumlahan') renderPenjumlahan(q);

    updateHUD();
    startQuestionTimer();
  }

  /* --- Render Mode 1: Kenali Pecahan --- */
  function renderKenali(q) {
    const activeSet = new Set();
    for (let i = 0; i < q.num; i += 1) activeSet.add(i);

    if (q.subType === 'senilai') {
      el.qBadge.textContent = 'Pecahan Senilai';
      el.qPrompt.textContent = 'Pilih pecahan yang SENILAI dengan bagian pizza bertopping!';
      el.qSubtext.textContent = `Pizza dibagi ${q.den} potong, ${q.num} potong berwarna.`;
    } else if (q.subType === 'dimakan_sisa') {
      el.qBadge.textContent = 'Sisa Pizza';
      el.qPrompt.textContent = `Pizza dibagi ${q.den} potong, ${q.eaten} potong dimakan. Berapa sisa pizza?`;
      el.qSubtext.textContent = 'Potongan pudar = sudah dimakan. Hitung potongan bertopping!';
    } else {
      el.qBadge.textContent = 'Kenali Pecahan';
      el.qPrompt.textContent = 'Berapa bagian pizza yang bertopping (berwarna)?';
      el.qSubtext.textContent = 'Ketuk potongan pizza untuk membantu menghitung!';
    }

    const box = document.createElement('div');
    box.className = 'pizza-box';
    const svg = createPizzaSVG({
      total: q.den,
      activeSet,
      sizeClass: 'size-lg',
      interactive: true,
    });
    svg.id = 'main-pizza-svg';
    box.appendChild(svg);
    el.pizzaStage.appendChild(box);

    const grid = document.createElement('div');
    grid.className = 'options-grid';
    q.options.forEach((opt) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'option-btn';
      btn.innerHTML = fracHTML(opt.num, opt.den);
      btn.dataset.label = opt.label;
      btn.setAttribute('aria-label', `${opt.num} per ${opt.den}`);
      btn.addEventListener('click', () => {
        if (state.answered) return;
        evaluateChoice(opt.isCorrect, btn, `${q.ansNum}/${q.ansDen}`, q);
      });
      grid.appendChild(btn);
    });
    el.controlsArea.appendChild(grid);
  }

  /* --- Render Mode 2: Potong Pizza --- */
  function renderPotong(q) {
    const levelCfg = LEVEL_META[state.selectedLevel];
    el.qBadge.textContent = q.subType === 'senilai' ? 'Potong & Senilai' : 'Potong Pizza';
    if (q.subType === 'senilai') {
      el.qPrompt.innerHTML = `Potong & warnai pizza agar <span>SENILAI</span> dengan ${fracHTML(q.targetNum, q.targetDen)}`;
      el.qSubtext.textContent = 'Pilih jumlah potongan yang sesuai, lalu ketuk potongan yang ingin diberi topping.';
    } else {
      el.qPrompt.innerHTML = `Potong pizza jadi ${fracHTML(q.targetNum, q.targetDen)}`;
      el.qSubtext.textContent = `Langkah 1: pilih tombol jumlah potongan. Langkah 2: klik potongan untuk memberi topping.`;
    }

    const pizzaHolder = document.createElement('div');
    pizzaHolder.className = 'pizza-box';
    el.pizzaStage.appendChild(pizzaHolder);

    const cutPanel = document.createElement('div');
    cutPanel.className = 'cut-panel';
    cutPanel.innerHTML = `
      <p class="cut-label">Bagi pizza menjadi berapa potong?</p>
      <div class="cut-buttons" id="cut-buttons"></div>
      <div class="cut-status" id="cut-status">Pizza masih utuh • Pilih jumlah potongan dulu</div>
      <div class="cut-actions">
        <button type="button" class="btn-tertiary" id="btn-cut-reset">Bersihkan Topping</button>
        <button type="button" class="btn-primary" id="btn-cut-submit">Cek Jawaban ✓</button>
      </div>
    `;
    el.controlsArea.appendChild(cutPanel);

    const cutButtonsWrap = cutPanel.querySelector('#cut-buttons');
    const cutStatus = cutPanel.querySelector('#cut-status');
    const btnReset = cutPanel.querySelector('#btn-cut-reset');
    const btnSubmit = cutPanel.querySelector('#btn-cut-submit');

    function updateCutStatus() {
      if (state.cutCount === 1) {
        cutStatus.textContent = 'Pizza masih utuh • Pilih jumlah potongan di atas dulu';
      } else {
        cutStatus.textContent = `Dibagi ${state.cutCount} potong • Berwarna: ${state.selectedSlices.size} potong`;
      }
    }

    function drawPotongPizza() {
      pizzaHolder.innerHTML = '';
      const svg = createPizzaSVG({
        total: state.cutCount,
        activeSet: state.selectedSlices,
        sizeClass: 'size-lg',
        interactive: true,
        blankUncut: state.cutCount === 1,
        onSliceClick: (sliceIdx) => {
          if (state.answered) return;
          if (state.cutCount === 1) {
            SoundFX.playWrong();
            showToast('Pilih tombol jumlah potongan dulu ya!');
            cutButtonsWrap.querySelectorAll('.cut-btn').forEach((b) => {
              b.classList.add('hint-pulse');
              window.setTimeout(() => b.classList.remove('hint-pulse'), 900);
            });
            return;
          }
          if (state.selectedSlices.has(sliceIdx)) {
            state.selectedSlices.delete(sliceIdx);
            SoundFX.playSliceClick(false);
          } else {
            state.selectedSlices.add(sliceIdx);
            SoundFX.playSliceClick(true);
          }
          drawPotongPizza();
          updateCutStatus();
        },
      });
      svg.id = 'main-pizza-svg';
      pizzaHolder.appendChild(svg);
    }

    levelCfg.cutOptions.forEach((n) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'cut-btn';
      btn.dataset.cut = String(n);
      btn.textContent = String(n);
      btn.setAttribute('aria-label', `Bagi menjadi ${n} potong`);
      btn.addEventListener('click', () => {
        if (state.answered) return;
        SoundFX.playSliceClick(true);
        state.cutCount = n;
        state.selectedSlices = new Set();
        cutButtonsWrap.querySelectorAll('.cut-btn').forEach((b) => {
          b.classList.toggle('active', b === btn);
          b.classList.remove('hint-pulse');
        });
        clearHintVisuals();
        drawPotongPizza();
        updateCutStatus();
      });
      cutButtonsWrap.appendChild(btn);
    });

    btnReset.addEventListener('click', () => {
      if (state.answered) return;
      state.selectedSlices = new Set();
      SoundFX.playSliceClick(false);
      drawPotongPizza();
      updateCutStatus();
    });

    btnSubmit.addEventListener('click', () => {
      if (state.answered) return;
      if (state.cutCount === 1) {
        showToast('Potong pizza dulu dengan memilih tombol angka!');
        return;
      }
      if (state.selectedSlices.size === 0) {
        showToast('Klik minimal 1 potong pizza untuk diberi topping!');
        return;
      }
      const sel = state.selectedSlices.size;
      const tot = state.cutCount;
      const isCorrect = sel * q.targetDen === q.targetNum * tot;
      lockQuestionControls();
      finishAnswer(isCorrect, q, { userNum: sel, userDen: tot, timedOut: false });
    });

    drawPotongPizza();
    updateCutStatus();
  }

  /* --- Render Mode 3: Bandingkan Pecahan --- */
  function renderBandingkan(q) {
    el.qBadge.textContent = 'Bandingkan Pecahan';
    el.qPrompt.textContent = 'Bandingkan dua pizza berikut! Mana yang lebih besar?';
    el.qSubtext.textContent = 'Amati luas potongan bertopping Pizza A dan Pizza B.';

    const makeBox = (label, n, d, id) => {
      const box = document.createElement('div');
      box.className = 'pizza-box';
      const activeSet = new Set();
      for (let i = 0; i < n; i += 1) activeSet.add(i);
      const svg = createPizzaSVG({
        total: d,
        activeSet,
        sizeClass: 'size-md',
        interactive: true,
      });
      svg.id = id;
      const cap = document.createElement('div');
      cap.className = 'pizza-caption';
      cap.innerHTML = `<span>${label}:</span> ${fracHTML(n, d)}`;
      box.appendChild(svg);
      box.appendChild(cap);
      return box;
    };

    el.pizzaStage.appendChild(makeBox('Pizza A', q.aNum, q.aDen, 'compare-svg-a'));
    const vs = document.createElement('div');
    vs.className = 'stage-operator vs';
    vs.textContent = 'VS';
    el.pizzaStage.appendChild(vs);
    el.pizzaStage.appendChild(makeBox('Pizza B', q.bNum, q.bDen, 'compare-svg-b'));

    const choices = [
      { value: '>', title: 'A Lebih Besar (>)', sub: 'Pizza B lebih kecil' },
      { value: '=', title: 'Sama Besar (=)', sub: 'Nilai pecahan setara' },
      { value: '<', title: 'B Lebih Besar (<)', sub: 'Pizza A lebih kecil' },
    ];

    const grid = document.createElement('div');
    grid.className = 'compare-grid';
    choices.forEach((ch) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'compare-btn';
      btn.dataset.value = ch.value;
      btn.innerHTML = `<strong>${ch.title}</strong><small>${ch.sub}</small>`;
      btn.addEventListener('click', () => {
        if (state.answered) return;
        evaluateChoice(ch.value === q.answer, btn, q.answer, q, true);
      });
      grid.appendChild(btn);
    });
    el.controlsArea.appendChild(grid);
  }

  /* --- Render Mode 4: Penjumlahan Pecahan --- */
  function renderPenjumlahan(q) {
    el.qBadge.textContent = 'Penjumlahan Pecahan';
    el.qPrompt.innerHTML = `Berapa hasil ${fracHTML(q.a, q.d)} + ${fracHTML(q.b, q.d)} ?`;
    el.qSubtext.textContent = 'Penyebut sama: cukup jumlahkan pembilangnya (angka atas)!';

    const makeBox = (n, d, id, isSecond = false) => {
      const box = document.createElement('div');
      box.className = 'pizza-box';
      const activeSet = new Set();
      const secondarySet = new Set();
      for (let i = 0; i < n; i += 1) {
        if (isSecond) secondarySet.add(i);
        else activeSet.add(i);
      }
      const svg = createPizzaSVG({
        total: d,
        activeSet,
        secondarySet,
        sizeClass: 'size-md',
        interactive: true,
      });
      svg.id = id;
      const cap = document.createElement('div');
      cap.className = 'pizza-caption';
      cap.innerHTML = fracHTML(n, d);
      box.appendChild(svg);
      box.appendChild(cap);
      return box;
    };

    el.pizzaStage.appendChild(makeBox(q.a, q.d, 'add-svg-1', false));
    const plus = document.createElement('div');
    plus.className = 'stage-operator';
    plus.textContent = '+';
    el.pizzaStage.appendChild(plus);
    el.pizzaStage.appendChild(makeBox(q.b, q.d, 'add-svg-2', true));

    const grid = document.createElement('div');
    grid.className = 'options-grid';
    q.options.forEach((opt) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'option-btn';
      btn.innerHTML = fracHTML(opt.num, opt.den);
      btn.dataset.label = opt.label;
      btn.setAttribute('aria-label', `${opt.num} per ${opt.den}`);
      btn.addEventListener('click', () => {
        if (state.answered) return;
        evaluateChoice(opt.isCorrect, btn, `${q.ansNum}/${q.ansDen}`, q);
      });
      grid.appendChild(btn);
    });
    el.controlsArea.appendChild(grid);
  }

  /* -------------------- Evaluasi Jawaban -------------------- */
  function lockQuestionControls() {
    el.controlsArea.querySelectorAll('button').forEach((b) => {
      b.disabled = true;
    });
    el.btnHint.disabled = true;
  }

  function evaluateChoice(isCorrect, clickedBtn, correctKey, q, isCompare = false) {
    lockQuestionControls();
    if (isCorrect) {
      clickedBtn.classList.add('correct');
    } else {
      clickedBtn.classList.add('wrong');
      const selector = isCompare
        ? `.compare-btn[data-value="${correctKey}"]`
        : `.option-btn[data-label="${correctKey}"]`;
      const rightBtn = el.controlsArea.querySelector(selector);
      if (rightBtn) rightBtn.classList.add('correct');
    }
    finishAnswer(isCorrect, q, { timedOut: false });
  }

  function handleTimeout() {
    if (state.answered) return;
    const q = state.questions[state.qIndex];
    lockQuestionControls();
    if (q.mode === 'bandingkan') {
      const rightBtn = el.controlsArea.querySelector(`.compare-btn[data-value="${q.answer}"]`);
      if (rightBtn) rightBtn.classList.add('correct');
    } else if (q.mode === 'kenali' || q.mode === 'penjumlahan') {
      const rightBtn = el.controlsArea.querySelector(`.option-btn[data-label="${q.ansNum}/${q.ansDen}"]`);
      if (rightBtn) rightBtn.classList.add('correct');
    }
    finishAnswer(false, q, { timedOut: true });
  }

  function finishAnswer(isCorrect, q, extra = {}) {
    state.answered = true;
    if (state.timerInterval) {
      window.clearInterval(state.timerInterval);
      state.timerInterval = null;
    }
    // Hentikan animasi petunjuk yang masih berjalan
    state.hintTimeouts.forEach((id) => window.clearTimeout(id));
    state.hintTimeouts = [];
    state.hintAnimating = false;

    let gotCombo = false;
    if (isCorrect) {
      state.correctCount += 1;
      state.streak += 1;
      state.score += POINTS_PER_CORRECT;
      if (state.streak % COMBO_STEP === 0) {
        state.score += COMBO_BONUS;
        state.comboBonusCount += 1;
        gotCombo = true;
        SoundFX.playCombo();
        showComboPopup(state.streak);
      } else {
        SoundFX.playCorrect();
      }
    } else {
      state.wrongCount += 1;
      state.streak = 0;
      SoundFX.playWrong();
    }

    updateHUD();
    showFeedback(isCorrect, q, extra, gotCombo);

    // Jika waktu habis, lanjut otomatis ke soal berikutnya setelah 3 detik
    if (extra.timedOut) {
      let secs = 3;
      el.autoNextText.classList.remove('hidden');
      el.autoNextText.textContent = `Lanjut otomatis dalam ${secs} detik...`;
      state.autoNextCountdownInterval = window.setInterval(() => {
        secs -= 1;
        if (secs > 0) {
          el.autoNextText.textContent = `Lanjut otomatis dalam ${secs} detik...`;
        }
      }, 1000);
      state.autoNextTimeout = window.setTimeout(() => {
        goNextQuestion();
      }, 3000);
    }
  }

  function makeMiniFigure(caption, svgNode) {
    const fig = document.createElement('div');
    fig.className = 'mini-fig';
    fig.appendChild(svgNode);
    const span = document.createElement('span');
    span.innerHTML = caption;
    fig.appendChild(span);
    return fig;
  }

  function setFromCount(n) {
    const s = new Set();
    for (let i = 0; i < n; i += 1) s.add(i);
    return s;
  }

  function showFeedback(isCorrect, q, extra, gotCombo) {
    el.feedbackBox.classList.remove('hidden', 'ok', 'err');
    el.feedbackBox.classList.add(isCorrect ? 'ok' : 'err');
    el.feedbackVisual.innerHTML = '';

    if (isCorrect) {
      el.feedbackIcon.textContent = gotCombo ? '🔥' : '✅';
      el.feedbackTitle.textContent = gotCombo
        ? `Hebat! KOMBO x${state.streak} (+${POINTS_PER_CORRECT + COMBO_BONUS} poin)`
        : `Benar! (+${POINTS_PER_CORRECT} poin)`;
      el.feedbackText.textContent = buildSuccessNote(q, extra);
      el.feedbackVisual.classList.add('hidden');
      return;
    }

    el.feedbackIcon.textContent = extra.timedOut ? '⏰' : '❌';
    el.feedbackTitle.textContent = extra.timedOut ? 'Waktu Habis!' : 'Salah! Yuk lihat penjelasannya:';
    el.feedbackVisual.classList.remove('hidden');

    if (q.mode === 'kenali') {
      if (q.subType === 'senilai') {
        el.feedbackText.textContent = `${extra.timedOut ? 'Waktu habis! ' : 'Salah! '}Pizza dibagi ${q.den}, yang berwarna ${q.num} (${q.num}/${q.den}), senilai dengan ${q.ansNum}/${q.ansDen}.`;
        el.feedbackVisual.appendChild(makeMiniFigure(
          `${q.num}/${q.den}`,
          createPizzaSVG({ total: q.den, activeSet: setFromCount(q.num), sizeClass: 'size-sm', interactive: false })
        ));
        const eq = document.createElement('span');
        eq.className = 'mini-op';
        eq.textContent = '=';
        el.feedbackVisual.appendChild(eq);
        el.feedbackVisual.appendChild(makeMiniFigure(
          `${q.ansNum}/${q.ansDen}`,
          createPizzaSVG({ total: q.ansDen, activeSet: setFromCount(q.ansNum), sizeClass: 'size-sm', interactive: false })
        ));
      } else if (q.subType === 'dimakan_sisa') {
        el.feedbackText.textContent = `${extra.timedOut ? 'Waktu habis! ' : 'Salah! '}Pizza dibagi ${q.den}, yang dimakan ${q.eaten}, sisa berwarna ${q.num}, jadi jawabannya ${q.ansNum}/${q.ansDen}.`;
        el.feedbackVisual.appendChild(makeMiniFigure(
          `Sisa ${q.num}/${q.den}`,
          createPizzaSVG({ total: q.den, activeSet: setFromCount(q.num), sizeClass: 'size-sm', interactive: false })
        ));
      } else {
        el.feedbackText.textContent = `${extra.timedOut ? 'Waktu habis! ' : 'Salah! '}Pizza dibagi ${q.den}, yang berwarna ${q.num}, jadi jawabannya ${q.ansNum}/${q.ansDen}.`;
        el.feedbackVisual.appendChild(makeMiniFigure(
          `Benar: ${q.ansNum}/${q.ansDen}`,
          createPizzaSVG({ total: q.den, activeSet: setFromCount(q.num), sizeClass: 'size-sm', interactive: false })
        ));
      }
    } else if (q.mode === 'potong') {
      const targetStr = `${q.targetNum}/${q.targetDen}`;
      if (extra.timedOut) {
        el.feedbackText.textContent = `Waktu habis! Seharusnya pizza dibagi ${q.targetDen} potong dan diwarnai ${q.targetNum} potong sehingga menjadi ${targetStr}.`;
      } else {
        el.feedbackText.textContent = `Salah! Kamu membagi ${extra.userDen} dan mewarnai ${extra.userNum} (${extra.userNum}/${extra.userDen}). Seharusnya dibagi ${q.targetDen} dan diwarnai ${q.targetNum} jadi ${targetStr}.`;
        el.feedbackVisual.appendChild(makeMiniFigure(
          `Kamu: ${extra.userNum}/${extra.userDen}`,
          createPizzaSVG({ total: extra.userDen, activeSet: setFromCount(extra.userNum), sizeClass: 'size-xs', interactive: false })
        ));
        const arrow = document.createElement('span');
        arrow.className = 'mini-op';
        arrow.textContent = '→';
        el.feedbackVisual.appendChild(arrow);
      }
      el.feedbackVisual.appendChild(makeMiniFigure(
        `Benar: ${targetStr}`,
        createPizzaSVG({ total: q.targetDen, activeSet: setFromCount(q.targetNum), sizeClass: 'size-sm', interactive: false })
      ));
    } else if (q.mode === 'bandingkan') {
      const kpk = (q.aDen * q.bDen) / gcd(q.aDen, q.bDen);
      const aScaled = q.aNum * (kpk / q.aDen);
      const bScaled = q.bNum * (kpk / q.bDen);
      const ansWord = q.answer === '=' ? 'SAMA BESAR' : q.answer === '>' ? 'Pizza A lebih besar' : 'Pizza B lebih besar';
      const sameInfo = q.aDen === q.bDen
        ? `Penyebut sama (${q.aDen}): bandingkan ${q.aNum} dan ${q.bNum}.`
        : `Samakan penyebut jadi ${kpk}: ${q.aNum}/${q.aDen} = ${aScaled}/${kpk} dan ${q.bNum}/${q.bDen} = ${bScaled}/${kpk}.`;
      el.feedbackText.textContent = `${extra.timedOut ? 'Waktu habis! ' : 'Salah! '}${sameInfo} Jadi jawabannya ${ansWord}.`;

      el.feedbackVisual.appendChild(makeMiniFigure(
        `A: ${q.aNum}/${q.aDen}`,
        createPizzaSVG({ total: q.aDen, activeSet: setFromCount(q.aNum), sizeClass: 'size-xs', interactive: false })
      ));
      const sign = document.createElement('span');
      sign.className = 'mini-op';
      sign.textContent = q.answer;
      el.feedbackVisual.appendChild(sign);
      el.feedbackVisual.appendChild(makeMiniFigure(
        `B: ${q.bNum}/${q.bDen}`,
        createPizzaSVG({ total: q.bDen, activeSet: setFromCount(q.bNum), sizeClass: 'size-xs', interactive: false })
      ));
    } else if (q.mode === 'penjumlahan') {
      el.feedbackText.textContent = `${extra.timedOut ? 'Waktu habis! ' : 'Salah! '}Pizza dibagi ${q.d}: ${q.a} potong + ${q.b} potong = ${q.ansNum} potong. Penyebut tetap ${q.d}, jadi jawabannya ${q.ansNum}/${q.d}.`;

      const mergedPrimary = setFromCount(q.a);
      const mergedSecondary = new Set();
      for (let i = q.a; i < q.ansNum; i += 1) mergedSecondary.add(i);

      el.feedbackVisual.appendChild(makeMiniFigure(
        `${q.a}/${q.d}`,
        createPizzaSVG({ total: q.d, activeSet: setFromCount(q.a), sizeClass: 'size-xs', interactive: false })
      ));
      const plus = document.createElement('span');
      plus.className = 'mini-op';
      plus.textContent = '+';
      el.feedbackVisual.appendChild(plus);
      el.feedbackVisual.appendChild(makeMiniFigure(
        `${q.b}/${q.d}`,
        createPizzaSVG({ total: q.d, secondarySet: setFromCount(q.b), sizeClass: 'size-xs', interactive: false })
      ));
      const eq = document.createElement('span');
      eq.className = 'mini-op';
      eq.textContent = '=';
      el.feedbackVisual.appendChild(eq);
      el.feedbackVisual.appendChild(makeMiniFigure(
        `${q.ansNum}/${q.d}`,
        createPizzaSVG({ total: q.d, activeSet: mergedPrimary, secondarySet: mergedSecondary, sizeClass: 'size-sm', interactive: false })
      ));
    }
  }

  function buildSuccessNote(q, extra) {
    if (q.mode === 'kenali') {
      if (q.subType === 'senilai') {
        return `Tepat sekali! ${q.num}/${q.den} senilai dengan ${q.ansNum}/${q.ansDen}.`;
      }
      if (q.subType === 'dimakan_sisa') {
        return `Pizza dibagi ${q.den}, dimakan ${q.eaten}, sisa ${q.num}/${q.den}.`;
      }
      return `Pizza dibagi ${q.den} dan yang berwarna ${q.num}, jadi ${q.ansNum}/${q.ansDen}.`;
    }
    if (q.mode === 'potong') {
      if (extra.userDen !== q.targetDen) {
        return `Keren! ${extra.userNum}/${extra.userDen} senilai dengan ${q.targetNum}/${q.targetDen}.`;
      }
      return `Rapi sekali! Kamu membagi ${q.targetDen} potong dan mewarnai ${q.targetNum} potong (${q.targetNum}/${q.targetDen}).`;
    }
    if (q.mode === 'bandingkan') {
      if (q.answer === '=') return `${q.aNum}/${q.aDen} sama besar dengan ${q.bNum}/${q.bDen}.`;
      return q.answer === '>'
        ? `Benar, Pizza A (${q.aNum}/${q.aDen}) lebih besar dari Pizza B (${q.bNum}/${q.bDen}).`
        : `Benar, Pizza B (${q.bNum}/${q.bDen}) lebih besar dari Pizza A (${q.aNum}/${q.aDen}).`;
    }
    const g = gcd(q.ansNum, q.ansDen);
    const simpNote = g > 1 && q.ansNum < q.ansDen
      ? ` (juga senilai dengan ${q.ansNum / g}/${q.ansDen / g})`
      : q.ansNum === q.ansDen
      ? ' (1 pizza utuh!)'
      : '';
    return `${q.a}/${q.d} + ${q.b}/${q.d} = ${q.ansNum}/${q.ansDen}${simpNote}.`;
  }

  function goNextQuestion() {
    if (state.autoNextTimeout) {
      window.clearTimeout(state.autoNextTimeout);
      state.autoNextTimeout = null;
    }
    if (state.autoNextCountdownInterval) {
      window.clearInterval(state.autoNextCountdownInterval);
      state.autoNextCountdownInterval = null;
    }
    state.qIndex += 1;
    if (state.qIndex >= TOTAL_QUESTIONS) {
      finishGame();
    } else {
      renderCurrentQuestion();
    }
  }

  /* -------------------- Fitur Petunjuk (Animasi Menghitung) -------------------- */
  function useHint() {
    if (state.hintsLeft <= 0 || state.answered || state.hintAnimating || state.hintUsedOnQuestion) {
      return;
    }

    const q = state.questions[state.qIndex];
    state.hintsLeft -= 1;
    state.hintUsedOnQuestion = true;
    state.hintAnimating = true;
    updateHUD();
    clearHintVisuals();

    el.hintBanner.classList.remove('hidden');

    const schedule = (fn, delay) => {
      const id = window.setTimeout(fn, delay);
      state.hintTimeouts.push(id);
    };

    const finishAnim = (finalMsg) => {
      el.hintBanner.textContent = finalMsg;
      state.hintAnimating = false;
      updateHUD();
    };

    if (q.mode === 'kenali') {
      const svg = document.getElementById('main-pizza-svg');
      el.hintBanner.textContent = 'Menghitung potongan pizza bertopping...';
      for (let i = 0; i < q.num; i += 1) {
        schedule(() => {
          addHintBadge(svg, i, q.den, i + 1);
          SoundFX.playCountStep(i);
          el.hintBanner.textContent = `Menghitung: ${i + 1} dari ${q.den} potong pizza!`;
        }, i * 420);
      }
      schedule(() => {
        const extraMsg = q.subType === 'senilai'
          ? ` Ada ${q.num} dari ${q.den} potong (${q.num}/${q.den}). Cari pecahan yang senilai!`
          : ` Ada ${q.num} potong berwarna dari total ${q.den} potong.`;
        finishAnim(`Selesai menghitung!${extraMsg}`);
      }, q.num * 420 + 250);
    } else if (q.mode === 'potong') {
      const targetBtn = el.controlsArea.querySelector(`.cut-btn[data-cut="${q.targetDen}"]`);
      if (state.cutCount !== q.targetDen) {
        if (targetBtn) targetBtn.classList.add('hint-pulse');
        SoundFX.playCountStep(2);
        el.hintBanner.textContent = `Langkah 1: Tekan tombol angka "${q.targetDen}" untuk membagi pizza!`;
        schedule(() => {
          SoundFX.playCountStep(5);
          finishAnim(`Setelah dibagi ${q.targetDen}, warnai ${q.targetNum} potong pizza agar menjadi ${q.targetNum}/${q.targetDen}!`);
        }, 1200);
      } else {
        const svg = document.getElementById('main-pizza-svg');
        el.hintBanner.textContent = `Yuk hitung ${q.targetNum} potong yang harus diwarnai...`;
        for (let i = 0; i < q.targetNum; i += 1) {
          schedule(() => {
            addHintBadge(svg, i, state.cutCount, i + 1);
            SoundFX.playCountStep(i);
            el.hintBanner.textContent = `Warnai potong ke-${i + 1} (target: ${q.targetNum} potong)!`;
          }, i * 420);
        }
        schedule(() => {
          finishAnim(`Total ada ${q.targetNum} potong dari ${q.targetDen} yang perlu diberi topping!`);
        }, q.targetNum * 420 + 250);
      }
    } else if (q.mode === 'bandingkan') {
      const svgA = document.getElementById('compare-svg-a');
      const svgB = document.getElementById('compare-svg-b');
      let step = 0;
      el.hintBanner.textContent = 'Menghitung potongan Pizza A dulu...';
      for (let i = 0; i < q.aNum; i += 1) {
        const idx = i;
        schedule(() => {
          addHintBadge(svgA, idx, q.aDen, idx + 1);
          SoundFX.playCountStep(idx);
          el.hintBanner.textContent = `Pizza A: ${idx + 1} dari ${q.aDen} potong`;
        }, step * 350);
        step += 1;
      }
      step += 1;
      for (let j = 0; j < q.bNum; j += 1) {
        const idx = j;
        schedule(() => {
          addHintBadge(svgB, idx, q.bDen, idx + 1);
          SoundFX.playCountStep(idx + 3);
          el.hintBanner.textContent = `Pizza B: ${idx + 1} dari ${q.bDen} potong`;
        }, step * 350);
        step += 1;
      }
      schedule(() => {
        finishAnim(`Bandingkan area bertopping: ${q.aNum}/${q.aDen} (A) vs ${q.bNum}/${q.bDen} (B).`);
      }, step * 350 + 220);
    } else if (q.mode === 'penjumlahan') {
      const svg1 = document.getElementById('add-svg-1');
      const svg2 = document.getElementById('add-svg-2');
      let count = 0;
      el.hintBanner.textContent = 'Menghitung gabungan kedua pizza...';
      for (let i = 0; i < q.a; i += 1) {
        const c = ++count;
        const idx = i;
        schedule(() => {
          addHintBadge(svg1, idx, q.d, c);
          SoundFX.playCountStep(c - 1);
          el.hintBanner.textContent = `Pizza 1: ${c} potong...`;
        }, (c - 1) * 400);
      }
      for (let j = 0; j < q.b; j += 1) {
        const c = ++count;
        const idx = j;
        schedule(() => {
          addHintBadge(svg2, idx, q.d, c);
          SoundFX.playCountStep(c - 1);
          el.hintBanner.textContent = `Lanjut hitung Pizza 2: ${c} potong!`;
        }, (c - 1) * 400);
      }
      schedule(() => {
        finishAnim(`Total potongan: ${count} dari penyebut ${q.d}. Pilih jawabannya!`);
      }, count * 400 + 220);
    }
  }

  /* -------------------- Layar Hasil & Konfeti -------------------- */
  function finishGame() {
    clearAllTimers();
    const saved = saveBestScore(state.currentMode, state.selectedLevel, state.score);

    let stars = 1;
    let title = 'Tetap Semangat!';
    let msg = 'Latihan terus bikin makin jago! Coba lagi dan gunakan tombol Petunjuk kalau butuh bantuan.';

    if (state.correctCount >= 8) {
      stars = 3;
      title = 'Chef Pecahan Terbaik!';
      msg = 'Luar biasa hebat! Kamu menguasai pecahan pizza dengan sangat mantap!';
    } else if (state.correctCount >= 5) {
      stars = 2;
      title = 'Kerja Bagus!';
      msg = 'Sudah banyak yang benar! Sedikit latihan lagi pasti dapat 3 bintang penuh!';
    }

    el.resultStars.innerHTML = [1, 2, 3]
      .map((s) => `<span class="${s <= stars ? 'star-on' : 'star-off'}">⭐</span>`)
      .join('');

    el.resultTitle.textContent = title;
    el.resultMessage.textContent = msg;
    el.resultContext.textContent = `${MODE_META[state.currentMode].label} • ${LEVEL_META[state.selectedLevel].label}`;
    el.resScore.textContent = String(state.score);
    el.resCorrect.textContent = String(state.correctCount);
    el.resWrong.textContent = String(state.wrongCount);
    el.resBest.textContent = String(saved.best);
    el.resultNewRecord.classList.toggle('hidden', !saved.isNew);
    el.resBonusNote.textContent = state.comboBonusCount > 0
      ? `Termasuk bonus kombo ${state.comboBonusCount}× (+${state.comboBonusCount * COMBO_BONUS} poin)!`
      : 'Tips: Jawab benar 3 kali berturut-turut untuk bonus +5 poin KOMBO x3!';

    switchScreen('screen-result');
    SoundFX.playWin();
    launchConfetti(stars === 3 ? 65 : 32);
    refreshStartHighScores();
  }

  function launchConfetti(count) {
    el.confettiLayer.innerHTML = '';
    const colors = ['#e53935', '#ffb300', '#43a047', '#fb8c00', '#fff176', '#29b6f6'];
    for (let i = 0; i < count; i += 1) {
      const piece = document.createElement('div');
      piece.className = 'confetti-piece';
      piece.style.left = `${Math.random() * 100}vw`;
      piece.style.backgroundColor = pick(colors);
      piece.style.animationDuration = `${2.2 + Math.random() * 2.2}s`;
      piece.style.animationDelay = `${Math.random() * 0.7}s`;
      piece.style.width = `${7 + Math.random() * 7}px`;
      piece.style.height = `${10 + Math.random() * 10}px`;
      el.confettiLayer.appendChild(piece);
    }
    window.setTimeout(() => {
      el.confettiLayer.innerHTML = '';
    }, 5200);
  }

  /* -------------------- Tema & Suara -------------------- */
  function applyTheme(theme) {
    const isDark = theme === 'dark';
    el.html.setAttribute('data-theme', isDark ? 'dark' : 'light');
    el.themeIcon.textContent = isDark ? '☀️' : '🌙';
    el.themeLabel.textContent = isDark ? 'Terang' : 'Gelap';
    el.btnTheme.setAttribute('aria-pressed', String(isDark));
    el.btnTheme.setAttribute('aria-label', isDark ? 'Ganti ke mode terang' : 'Ganti ke mode gelap');
    writeStorage(STORAGE_KEYS.theme, theme);
  }

  function applySoundUI() {
    el.soundIcon.textContent = SoundFX.enabled ? '🔊' : '🔇';
    el.soundLabel.textContent = SoundFX.enabled ? 'Suara On' : 'Suara Off';
    el.btnSound.setAttribute('aria-pressed', String(SoundFX.enabled));
    el.btnSound.setAttribute('aria-label', SoundFX.enabled ? 'Matikan suara' : 'Nyalakan suara');
  }

  /* -------------------- Modal -------------------- */
  function openModal(id) {
    const modal = document.getElementById(id);
    if (!modal) return;
    modal.classList.remove('hidden');
    if (el.screenGame.classList.contains('active') && !state.answered) {
      state.paused = true;
    }
    if (id === 'modal-scores') {
      state.resetScoresArmed = false;
      el.btnResetScores.textContent = 'Reset Semua Rekor';
      renderScoresTable();
    }
    if (id === 'modal-level') {
      document.querySelectorAll('[data-switch-level]').forEach((btn) => {
        btn.classList.toggle('active', btn.dataset.switchLevel === state.selectedLevel);
      });
    }
  }

  function closeModal(id) {
    const modal = document.getElementById(id);
    if (!modal) return;
    modal.classList.add('hidden');
    const anyOpen = document.querySelector('.modal:not(.hidden)');
    if (!anyOpen) state.paused = false;
  }

  function syncStartLevelButtons() {
    document.querySelectorAll('.level-card').forEach((card) => {
      const active = card.dataset.level === state.selectedLevel;
      card.classList.toggle('selected', active);
      card.setAttribute('aria-pressed', String(active));
    });
  }

  /* -------------------- Inisialisasi Event -------------------- */
  function initVisualDecorations() {
    el.heroPizza.appendChild(
      createPizzaSVG({
        total: 8,
        activeSet: setFromCount(6),
        sizeClass: 'size-sm',
        interactive: false,
      })
    );
    el.heroPizza.querySelector('svg').style.width = '100%';

    el.howtoExamplePizza.appendChild(
      createPizzaSVG({
        total: 8,
        activeSet: setFromCount(5),
        sizeClass: 'size-sm',
        interactive: true,
      })
    );
    el.howtoExamplePizza.querySelector('svg').style.width = '150px';
  }

  function bindEvents() {
    // Global header
    el.btnHome.addEventListener('click', () => {
      clearAllTimers();
      state.paused = false;
      refreshStartHighScores();
      switchScreen('screen-start');
    });

    el.btnHowto.addEventListener('click', () => openModal('modal-howto'));
    el.btnOpenScores.addEventListener('click', () => openModal('modal-scores'));

    el.btnSound.addEventListener('click', () => {
      SoundFX.enabled = !SoundFX.enabled;
      writeStorage(STORAGE_KEYS.sound, SoundFX.enabled);
      applySoundUI();
      if (SoundFX.enabled) SoundFX.playSliceClick(true);
    });

    el.btnTheme.addEventListener('click', () => {
      const cur = el.html.getAttribute('data-theme');
      applyTheme(cur === 'dark' ? 'light' : 'dark');
      SoundFX.playSliceClick(true);
    });

    // Tutup modal
    document.querySelectorAll('[data-close]').forEach((node) => {
      node.addEventListener('click', () => closeModal(node.dataset.close));
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        document.querySelectorAll('.modal:not(.hidden)').forEach((m) => closeModal(m.id));
      }
    });

    // Pilih Kelas di layar awal
    document.querySelectorAll('.level-card').forEach((card) => {
      card.addEventListener('click', () => {
        const nextLevel = card.dataset.level;
        const wentUp = LEVEL_META[nextLevel].rank > LEVEL_META[state.selectedLevel].rank;
        state.selectedLevel = nextLevel;
        syncStartLevelButtons();
        refreshStartHighScores();
        if (wentUp) SoundFX.playLevelUp();
        else SoundFX.playSliceClick(true);
      });
    });

    // Pilih Mode di layar awal
    document.querySelectorAll('.mode-card').forEach((card) => {
      card.addEventListener('click', () => {
        SoundFX.playLevelUp();
        startGame(card.dataset.mode, state.selectedLevel);
      });
    });

    // Navigasi Game
    el.btnChangeMode.addEventListener('click', () => {
      clearAllTimers();
      state.paused = false;
      refreshStartHighScores();
      switchScreen('screen-start');
    });

    el.btnChangeLevel.addEventListener('click', () => openModal('modal-level'));

    el.btnRestartGame.addEventListener('click', () => {
      SoundFX.playSliceClick(true);
      startGame(state.currentMode, state.selectedLevel);
    });

    el.btnHint.addEventListener('click', useHint);
    el.btnNextQ.addEventListener('click', goNextQuestion);

    // Ganti Kelas dari Modal
    document.querySelectorAll('[data-switch-level]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextLevel = btn.dataset.switchLevel;
        const wentUp = LEVEL_META[nextLevel].rank > LEVEL_META[state.selectedLevel].rank;
        closeModal('modal-level');
        if (wentUp) SoundFX.playLevelUp();
        else SoundFX.playSliceClick(true);
        startGame(state.currentMode, nextLevel);
      });
    });

    // Tombol Layar Hasil
    el.btnResReplay.addEventListener('click', () => {
      SoundFX.playSliceClick(true);
      startGame(state.currentMode, state.selectedLevel);
    });
    el.btnResMode.addEventListener('click', () => {
      clearAllTimers();
      refreshStartHighScores();
      switchScreen('screen-start');
    });
    el.btnResLevel.addEventListener('click', () => openModal('modal-level'));

    // Reset Rekor (konfirmasi 2 kali klik)
    el.btnResetScores.addEventListener('click', () => {
      if (!state.resetScoresArmed) {
        state.resetScoresArmed = true;
        el.btnResetScores.textContent = 'Yakin? Klik Lagi untuk Reset';
        window.setTimeout(() => {
          state.resetScoresArmed = false;
          el.btnResetScores.textContent = 'Reset Semua Rekor';
        }, 4000);
        return;
      }
      state.highScores = {};
      writeStorage(STORAGE_KEYS.scores, {});
      state.resetScoresArmed = false;
      el.btnResetScores.textContent = 'Reset Semua Rekor';
      renderScoresTable();
      refreshStartHighScores();
      showToast('Semua rekor tertinggi berhasil direset.');
    });
  }

  /* -------------------- Boot -------------------- */
  function init() {
    applyTheme(readStorage(STORAGE_KEYS.theme, 'light'));
    applySoundUI();
    initVisualDecorations();
    syncStartLevelButtons();
    refreshStartHighScores();
    bindEvents();
  }

  document.addEventListener('DOMContentLoaded', init);
})();