(() => {
  'use strict';

  /* =====================================================================
   * 1. KONSTANTA, KONFIGURASI KESULITAN & TABEL KOMBINASI BITMASK (1–9)
   * ===================================================================== */
  const STORAGE_KEYS = {
    settings: 'csm_settings_v1',
    stats: 'csm_stats_v1',
    save: 'csm_save_v1'
  };

  const MAX_HINTS = 3;
  const MAX_CHECKS = 3;

  const DIFFICULTIES = {
    easy: {
      key: 'easy', label: 'Mudah', size: 6, minRun: 2, maxRun: 3,
      minWhite: 11, maxWhite: 18, blackProbRange: [0.22, 0.36], extremeBias: 0.72,
      baseScore: 500, parTime: 180, timeBonus: 400, hintCost: 75, checkCost: 50
    },
    medium: {
      key: 'medium', label: 'Sedang', size: 8, minRun: 2, maxRun: 4,
      minWhite: 24, maxWhite: 36, blackProbRange: [0.25, 0.38], extremeBias: 0.70,
      baseScore: 1000, parTime: 420, timeBonus: 800, hintCost: 120, checkCost: 80
    },
    hard: {
      key: 'hard', label: 'Sulit', size: 10, minRun: 2, maxRun: 5,
      minWhite: 38, maxWhite: 54, blackProbRange: [0.27, 0.40], extremeBias: 0.68,
      baseScore: 1800, parTime: 900, timeBonus: 1400, hintCost: 200, checkCost: 120
    },
    expert: {
      key: 'expert', label: 'Ahli', size: 12, minRun: 2, maxRun: 6,
      minWhite: 52, maxWhite: 72, blackProbRange: [0.30, 0.42], extremeBias: 0.74,
      baseScore: 3000, parTime: 1500, timeBonus: 2200, hintCost: 300, checkCost: 180
    }
  };

  // Precompute semua kombinasi subset unik dari angka {1..9}
  const COMBOS = Array.from({ length: 10 }, () => ({}));
  const COMBO_MASKS = Array.from({ length: 10 }, () => ({}));
  const MIN_SUM = new Array(10).fill(0);
  const MAX_SUM = new Array(10).fill(0);
  const POPCOUNT = new Uint8Array(512);
  const BIT_TO_DIGIT = {};

  for (let d = 1; d <= 9; d++) BIT_TO_DIGIT[1 << (d - 1)] = d;
  for (let len = 1; len <= 9; len++) {
    let mn = 0, mx = 0;
    for (let i = 1; i <= len; i++) { mn += i; mx += (10 - i); }
    MIN_SUM[len] = mn;
    MAX_SUM[len] = mx;
  }
  for (let mask = 1; mask < 512; mask++) {
    let len = 0, sum = 0;
    const digits = [];
    for (let d = 1; d <= 9; d++) {
      if (mask & (1 << (d - 1))) {
        len++;
        sum += d;
        digits.push(d);
      }
    }
    POPCOUNT[mask] = len;
    if (!COMBOS[len][sum]) {
      COMBOS[len][sum] = [];
      COMBO_MASKS[len][sum] = [];
    }
    COMBOS[len][sum].push({ mask, digits });
    COMBO_MASKS[len][sum].push(mask);
  }

  /* =====================================================================
   * 2. WEB AUDIO API (EFEK SUARA TANPA FILE EKSTERNAL)
   * ===================================================================== */
  const Sound = (() => {
    let ctx = null;

    function ensureContext() {
      if (!settings.sound) return null;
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

    function tone({ freq, endFreq = null, duration = 0.08, type = 'sine', gain = 0.14, delay = 0, filterFreq = 0 }) {
      const ac = ensureContext();
      if (!ac) return;
      const now = ac.currentTime + delay;
      const osc = ac.createOscillator();
      const vol = ac.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (endFreq !== null) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
      }

      vol.gain.setValueAtTime(0.0001, now);
      vol.gain.linearRampToValueAtTime(gain, now + 0.01);
      vol.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      if (filterFreq > 0) {
        const filter = ac.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(filterFreq, now);
        osc.connect(filter);
        filter.connect(vol);
      } else {
        osc.connect(vol);
      }
      vol.connect(ac.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    }

    return {
      unlock() { ensureContext(); },
      click() {
        tone({ freq: 580, endFreq: 420, duration: 0.04, type: 'triangle', gain: 0.07 });
      },
      input() {
        tone({ freq: 490, endFreq: 660, duration: 0.065, type: 'sine', gain: 0.11 });
      },
      note() {
        tone({ freq: 760, endFreq: 860, duration: 0.04, type: 'sine', gain: 0.06 });
      },
      erase() {
        tone({ freq: 340, endFreq: 210, duration: 0.06, type: 'triangle', gain: 0.08 });
      },
      undo() {
        tone({ freq: 440, endFreq: 330, duration: 0.07, type: 'sine', gain: 0.08 });
      },
      hint() {
        tone({ freq: 659.25, duration: 0.10, type: 'sine', gain: 0.10, delay: 0 });
        tone({ freq: 987.77, duration: 0.16, type: 'sine', gain: 0.11, delay: 0.07 });
      },
      runComplete() {
        tone({ freq: 523.25, duration: 0.11, type: 'triangle', gain: 0.11, delay: 0 });
        tone({ freq: 659.25, duration: 0.11, type: 'triangle', gain: 0.11, delay: 0.07 });
        tone({ freq: 783.99, duration: 0.18, type: 'triangle', gain: 0.12, delay: 0.14 });
      },
      duplicate() {
        tone({ freq: 210, endFreq: 165, duration: 0.11, type: 'sawtooth', gain: 0.09, delay: 0, filterFreq: 700 });
        tone({ freq: 185, endFreq: 140, duration: 0.13, type: 'sawtooth', gain: 0.09, delay: 0.12, filterFreq: 650 });
      },
      checkOk() {
        tone({ freq: 587.33, duration: 0.10, type: 'sine', gain: 0.10, delay: 0 });
        tone({ freq: 880, duration: 0.15, type: 'sine', gain: 0.10, delay: 0.08 });
      },
      win() {
        const notes = [523.25, 659.25, 783.99, 1046.5];
        notes.forEach((f, i) => {
          tone({ freq: f, duration: i === notes.length - 1 ? 0.45 : 0.16, type: 'triangle', gain: 0.13, delay: i * 0.09 });
        });
      }
    };
  })();

  /* =====================================================================
   * 3. UTILITAS PENYIMPANAN (LOCALSTORAGE AMAN) & HELPER UMUM
   * ===================================================================== */
  function loadJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function saveJSON(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch {
      /* Abaikan jika storage penuh / diblokir */
    }
  }

  function removeKey(key) {
    try {
      localStorage.removeItem(key);
    } catch {
      /* Abaikan */
    }
  }

  function randInt(min, max) {
    return min + Math.floor(Math.random() * (max - min + 1));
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

  function formatTime(sec) {
    const s = Math.max(0, Math.floor(sec));
    const hrs = Math.floor(s / 3600);
    const mins = Math.floor((s % 3600) / 60);
    const rem = s % 60;
    const mm = String(mins).padStart(2, '0');
    const ss = String(rem).padStart(2, '0');
    return hrs > 0 ? `${hrs}:${mm}:${ss}` : `${mm}:${ss}`;
  }

  /* =====================================================================
   * 4. GENERATOR POLA PAPAN, FILL BACKTRACKING & SOLVER KEUNIKAN
   * ===================================================================== */
  function clonePattern(p) {
    return p.map(row => row.slice());
  }

  // Pisahkan rangkaian putih yang melebihi maxRun
  function splitLongRuns(grid, size, maxRun, symmetric) {
    let changed = true;
    while (changed) {
      changed = false;
      // Cek baris (mendatar)
      for (let r = 1; r < size; r++) {
        let c = 1;
        while (c < size) {
          if (grid[r][c] === 0) { c++; continue; }
          let start = c;
          while (c < size && grid[r][c] === 1) c++;
          const len = c - start;
          if (len > maxRun) {
            const validSplits = [];
            for (let off = 2; off <= len - 3; off++) {
              if (off <= maxRun) validSplits.push(start + off);
            }
            let pick;
            if (validSplits.length > 0) {
              pick = validSplits[Math.floor(Math.random() * validSplits.length)];
            } else if (len === maxRun + 1) {
              pick = Math.random() < 0.5 ? start : c - 1;
            } else {
              pick = start + Math.floor(len / 2);
            }
            grid[r][pick] = 0;
            if (symmetric) grid[size - r][size - pick] = 0;
            changed = true;
          }
        }
      }
      // Cek kolom (menurun)
      for (let c = 1; c < size; c++) {
        let r = 1;
        while (r < size) {
          if (grid[r][c] === 0) { r++; continue; }
          let start = r;
          while (r < size && grid[r][c] === 1) r++;
          const len = r - start;
          if (len > maxRun) {
            const validSplits = [];
            for (let off = 2; off <= len - 3; off++) {
              if (off <= maxRun) validSplits.push(start + off);
            }
            let pick;
            if (validSplits.length > 0) {
              pick = validSplits[Math.floor(Math.random() * validSplits.length)];
            } else if (len === maxRun + 1) {
              pick = Math.random() < 0.5 ? start : r - 1;
            } else {
              pick = start + Math.floor(len / 2);
            }
            grid[pick][c] = 0;
            if (symmetric) grid[size - pick][size - c] = 0;
            changed = true;
          }
        }
      }
    }
  }

  // Hapus semua kotak putih yang hanya memiliki rangkaian panjang 1
  function pruneShortRuns(grid, size) {
    let changed = true;
    while (changed) {
      changed = false;
      for (let r = 1; r < size; r++) {
        for (let c = 1; c < size; c++) {
          if (grid[r][c] === 0) continue;
          const hSingle = (c === 1 || grid[r][c - 1] === 0) && (c === size - 1 || grid[r][c + 1] === 0);
          const vSingle = (r === 1 || grid[r - 1][c] === 0) && (r === size - 1 || grid[r + 1][c] === 0);
          if (hSingle || vSingle) {
            grid[r][c] = 0;
            changed = true;
          }
        }
      }
    }
  }

  // Pertahankan hanya 1 komponen terhubung terbesar (BFS 4-arah)
  function keepLargestComponent(grid, size) {
    const visited = Array.from({ length: size }, () => new Uint8Array(size));
    let best = [];
    const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];

    for (let r = 1; r < size; r++) {
      for (let c = 1; c < size; c++) {
        if (grid[r][c] === 0 || visited[r][c]) continue;
        const comp = [];
        const queue = [[r, c]];
        visited[r][c] = 1;
        while (queue.length > 0) {
          const [cr, cc] = queue.pop();
          comp.push([cr, cc]);
          for (const [dr, dc] of dirs) {
            const nr = cr + dr, nc = cc + dc;
            if (nr >= 1 && nr < size && nc >= 1 && nc < size && grid[nr][nc] === 1 && !visited[nr][nc]) {
              visited[nr][nc] = 1;
              queue.push([nr, nc]);
            }
          }
        }
        if (comp.length > best.length) best = comp;
      }
    }

    const keep = Array.from({ length: size }, () => new Uint8Array(size));
    for (const [r, c] of best) keep[r][c] = 1;
    for (let r = 1; r < size; r++) {
      for (let c = 1; c < size; c++) {
        if (grid[r][c] === 1 && !keep[r][c]) grid[r][c] = 0;
      }
    }
    return best.length;
  }

  function generateBoardPattern(cfg, maxRunOverride = null) {
    const size = cfg.size;
    const maxRun = maxRunOverride || cfg.maxRun;
    const [pMin, pMax] = cfg.blackProbRange;

    for (let attempt = 0; attempt < 260; attempt++) {
      const symmetric = attempt < 150 ? Math.random() < 0.72 : false;
      const blackProb = pMin + Math.random() * (pMax - pMin);
      const grid = Array.from({ length: size }, () => new Array(size).fill(0));

      // Area dapat dimainkan selalu dimulai dari baris 1 dan kolom 1
      for (let r = 1; r < size; r++) {
        for (let c = 1; c < size; c++) {
          if (symmetric) {
            const mr = size - r, mc = size - c;
            if (r > mr || (r === mr && c > mc)) continue;
            const isWhite = Math.random() >= blackProb ? 1 : 0;
            grid[r][c] = isWhite;
            grid[mr][mc] = isWhite;
          } else {
            grid[r][c] = Math.random() >= blackProb ? 1 : 0;
          }
        }
      }

      splitLongRuns(grid, size, maxRun, symmetric);
      pruneShortRuns(grid, size);
      const whiteCount = keepLargestComponent(grid, size);
      pruneShortRuns(grid, size);

      if (whiteCount < cfg.minWhite || whiteCount > cfg.maxWhite) continue;

      // Verifikasi ketat struktur (tidak ada run < 2 atau > maxRun, terhubung penuh)
      const built = buildPuzzleStruct(grid, size);
      if (built.cells.length < cfg.minWhite || built.cells.length > cfg.maxWhite) continue;
      if (built.runs.some(run => run.cells.length < cfg.minRun || run.cells.length > maxRun)) continue;
      if (built.cells.some(cell => cell.hRun === -1 || cell.vRun === -1)) continue;
      if (keepLargestComponent(clonePattern(grid), size) !== built.cells.length) continue;

      return built;
    }

    // Fallback pola tangga simetris dijamin valid untuk 6x6 jika acak sangat tidak beruntung
    const grid = Array.from({ length: size }, () => new Array(size).fill(0));
    for (let r = 1; r < size; r++) {
      const start = Math.max(1, r - 1);
      const end = Math.min(size - 1, r + 1);
      for (let c = start; c <= end; c++) grid[r][c] = 1;
    }
    splitLongRuns(grid, size, maxRun, false);
    pruneShortRuns(grid, size);
    keepLargestComponent(grid, size);
    return buildPuzzleStruct(grid, size);
  }

  function buildPuzzleStruct(pattern, size) {
    const cells = [];
    const coordToIdx = Array.from({ length: size }, () => new Int16Array(size).fill(-1));

    for (let r = 1; r < size; r++) {
      for (let c = 1; c < size; c++) {
        if (pattern[r][c] === 1) {
          const idx = cells.length;
          coordToIdx[r][c] = idx;
          cells.push({ idx, r, c, hRun: -1, vRun: -1 });
        }
      }
    }

    const runs = [];
    const clueMap = {};

    const ensureClue = (r, c) => {
      const k = `${r},${c}`;
      if (!clueMap[k]) clueMap[k] = { across: null, down: null };
      return clueMap[k];
    };

    // Ekstrak rangkaian mendatar (Across / Kanan)
    for (let r = 1; r < size; r++) {
      let c = 1;
      while (c < size) {
        if (pattern[r][c] === 0) { c++; continue; }
        const startC = c;
        const runCells = [];
        while (c < size && pattern[r][c] === 1) {
          runCells.push(coordToIdx[r][c]);
          c++;
        }
        const runId = runs.length;
        runs.push({ id: runId, dir: 'across', clueR: r, clueC: startC - 1, cells: runCells, sum: 0 });
        for (const ci of runCells) cells[ci].hRun = runId;
        ensureClue(r, startC - 1).across = runId;
      }
    }

    // Ekstrak rangkaian menurun (Down / Bawah)
    for (let c = 1; c < size; c++) {
      let r = 1;
      while (r < size) {
        if (pattern[r][c] === 0) { r++; continue; }
        const startR = r;
        const runCells = [];
        while (r < size && pattern[r][c] === 1) {
          runCells.push(coordToIdx[r][c]);
          r++;
        }
        const runId = runs.length;
        runs.push({ id: runId, dir: 'down', clueR: startR - 1, clueC: c, cells: runCells, sum: 0 });
        for (const ci of runCells) cells[ci].vRun = runId;
        ensureClue(startR - 1, c).down = runId;
      }
    }

    return { size, pattern, cells, runs, clueMap, solution: [] };
  }

  // Isi papan dengan jawaban valid memakai backtracking MRV + bias digit ekstrem
  function fillRandomSolution(puzzle, extremeBias, nodeLimit = 4000) {
    const numCells = puzzle.cells.length;
    const numRuns = puzzle.runs.length;
    const val = new Uint8Array(numCells);
    const runUsed = new Int32Array(numRuns);
    let nodes = 0;

    function pickCandidates(mask) {
      const extremes = [];
      const mids = [];
      for (let d = 1; d <= 9; d++) {
        if (mask & (1 << (d - 1))) {
          if (d <= 3 || d >= 7) extremes.push(d);
          else mids.push(d);
        }
      }
      shuffle(extremes);
      shuffle(mids);
      if (Math.random() < extremeBias) return extremes.concat(mids);
      const all = extremes.concat(mids);
      return shuffle(all);
    }

    function backtrack(filledCount) {
      if (filledCount === numCells) return true;
      if (++nodes > nodeLimit) return false;

      // Pilih kotak kosong dengan kandidat paling sedikit (MRV)
      let bestIdx = -1;
      let bestMask = 0;
      let bestPop = 10;

      for (let i = 0; i < numCells; i++) {
        if (val[i] !== 0) continue;
        const c = puzzle.cells[i];
        const allowed = 0x1FF & ~(runUsed[c.hRun] | runUsed[c.vRun]);
        const pop = POPCOUNT[allowed];
        if (pop === 0) return false;
        if (pop < bestPop || (pop === bestPop && Math.random() < 0.35)) {
          bestPop = pop;
          bestMask = allowed;
          bestIdx = i;
          if (pop === 1) break;
        }
      }

      const cell = puzzle.cells[bestIdx];
      const candidates = pickCandidates(bestMask);
      for (let k = 0; k < candidates.length; k++) {
        const d = candidates[k];
        const bit = 1 << (d - 1);
        val[bestIdx] = d;
        runUsed[cell.hRun] |= bit;
        runUsed[cell.vRun] |= bit;
        if (backtrack(filledCount + 1)) return true;
        val[bestIdx] = 0;
        runUsed[cell.hRun] ^= bit;
        runUsed[cell.vRun] ^= bit;
      }
      return false;
    }

    return backtrack(0) ? val : null;
  }

  function applySumsFromSolution(puzzle, sol) {
    for (let r = 0; r < puzzle.runs.length; r++) {
      const run = puzzle.runs[r];
      let sum = 0;
      for (let k = 0; k < run.cells.length; k++) sum += sol[run.cells[k]];
      run.sum = sum;
    }
  }

  // Solver Kakuro tepat & sangat cepat: Constraint Propagation + Hidden Singles + MRV
  function solveKakuro(puzzle, limit = 2, nodeLimit = 18000) {
    const cells = puzzle.cells;
    const runs = puzzle.runs;
    const numCells = cells.length;
    const numRuns = runs.length;

    const val = new Uint8Array(numCells);
    const runUsed = new Int32Array(numRuns);
    const runSum = new Int32Array(numRuns);
    const runEmpty = new Int32Array(numRuns);
    for (let r = 0; r < numRuns; r++) runEmpty[r] = runs[r].cells.length;

    const trail = [];
    const solutions = [];
    let nodes = 0;
    let aborted = false;

    function assign(idx, d) {
      if (val[idx] !== 0) return val[idx] === d;
      const bit = 1 << (d - 1);
      const c = cells[idx];
      const h = c.hRun, v = c.vRun;
      if ((runUsed[h] & bit) || (runUsed[v] & bit)) return false;

      const hRemE = runEmpty[h] - 1;
      const hRemS = runs[h].sum - (runSum[h] + d);
      if (hRemE === 0) { if (hRemS !== 0) return false; }
      else if (hRemS < MIN_SUM[hRemE] || hRemS > MAX_SUM[hRemE]) return false;

      const vRemE = runEmpty[v] - 1;
      const vRemS = runs[v].sum - (runSum[v] + d);
      if (vRemE === 0) { if (vRemS !== 0) return false; }
      else if (vRemS < MIN_SUM[vRemE] || vRemS > MAX_SUM[vRemE]) return false;

      val[idx] = d;
      runUsed[h] |= bit; runSum[h] += d; runEmpty[h] = hRemE;
      runUsed[v] |= bit; runSum[v] += d; runEmpty[v] = vRemE;
      trail.push(idx);
      return true;
    }

    function undoTo(mark) {
      while (trail.length > mark) {
        const idx = trail.pop();
        const d = val[idx];
        const bit = 1 << (d - 1);
        const c = cells[idx];
        const h = c.hRun, v = c.vRun;
        val[idx] = 0;
        runUsed[h] ^= bit; runSum[h] -= d; runEmpty[h]++;
        runUsed[v] ^= bit; runSum[v] -= d; runEmpty[v]++;
      }
    }

    function propagate(cellDom) {
      for (let i = 0; i < numCells; i++) {
        cellDom[i] = val[i] === 0 ? 0x1FF : (1 << (val[i] - 1));
      }

      let progress = true;
      while (progress) {
        progress = false;

        for (let r = 0; r < numRuns; r++) {
          const remE = runEmpty[r];
          if (remE === 0) {
            if (runSum[r] !== runs[r].sum) return false;
            continue;
          }
          const remS = runs[r].sum - runSum[r];
          if (remS < MIN_SUM[remE] || remS > MAX_SUM[remE]) return false;
          const masks = COMBO_MASKS[remE][remS];
          if (!masks) return false;

          const used = runUsed[r];
          const empties = [];
          let cellsUnion = 0;
          const rCells = runs[r].cells;
          for (let j = 0; j < rCells.length; j++) {
            const ci = rCells[j];
            if (val[ci] === 0) {
              empties.push(ci);
              cellsUnion |= cellDom[ci];
            }
          }

          let validUnion = 0;
          let mustMask = 0x1FF;
          let hasAny = false;
          for (let k = 0; k < masks.length; k++) {
            const m = masks[k];
            if ((m & used) !== 0) continue;
            if ((m & cellsUnion) !== m) continue;
            let ok = true;
            for (let j = 0; j < empties.length; j++) {
              if ((m & cellDom[empties[j]]) === 0) { ok = false; break; }
            }
            if (!ok) continue;
            validUnion |= m;
            mustMask &= m;
            hasAny = true;
          }
          if (!hasAny) return false;

          for (let j = 0; j < empties.length; j++) {
            const ci = empties[j];
            const nd = cellDom[ci] & validUnion;
            if (nd === 0) return false;
            if (nd !== cellDom[ci]) {
              cellDom[ci] = nd;
              progress = true;
            }
          }

          // Hidden Single: digit wajib yang hanya bisa masuk 1 kotak kosong
          let tmp = mustMask;
          while (tmp) {
            const b = tmp & -tmp;
            tmp ^= b;
            let count = 0;
            let onlyCell = -1;
            for (let j = 0; j < empties.length; j++) {
              const ci = empties[j];
              if (cellDom[ci] & b) {
                count++;
                onlyCell = ci;
                if (count > 1) break;
              }
            }
            if (count === 0) return false;
            if (count === 1 && cellDom[onlyCell] !== b) {
              cellDom[onlyCell] = b;
              progress = true;
            }
          }
        }

        // Terapkan semua naked singles
        for (let i = 0; i < numCells; i++) {
          if (val[i] === 0 && POPCOUNT[cellDom[i]] === 1) {
            if (!assign(i, BIT_TO_DIGIT[cellDom[i]])) return false;
            progress = true;
          }
        }
      }

      return true;
    }

    function search() {
      if (aborted || solutions.length >= limit) return;
      if (++nodes > nodeLimit) { aborted = true; return; }

      const mark = trail.length;
      const cellDom = new Int32Array(numCells);
      if (!propagate(cellDom)) {
        undoTo(mark);
        return;
      }

      let bestIdx = -1;
      let bestPop = 10;
      let bestTie = 99;
      for (let i = 0; i < numCells; i++) {
        if (val[i] !== 0) continue;
        const p = POPCOUNT[cellDom[i]];
        const c = cells[i];
        const tie = Math.min(runEmpty[c.hRun], runEmpty[c.vRun]);
        if (p < bestPop || (p === bestPop && tie < bestTie)) {
          bestPop = p;
          bestTie = tie;
          bestIdx = i;
        }
      }

      if (bestIdx === -1) {
        solutions.push(new Uint8Array(val));
        undoTo(mark);
        return;
      }

      let mask = cellDom[bestIdx];
      while (mask) {
        const b = mask & -mask;
        mask ^= b;
        const d = BIT_TO_DIGIT[b];
        const subMark = trail.length;
        if (assign(bestIdx, d)) {
          search();
          if (solutions.length >= limit || aborted) {
            undoTo(mark);
            return;
          }
        }
        undoTo(subMark);
      }

      undoTo(mark);
    }

    search();
    if (aborted) return { status: -1, solutions };
    return { status: solutions.length, solutions };
  }

  // Perbaikan terarah: ubah 1 kotak tempat 2 solusi berbeda untuk mempersempit kombinasi
  function mutateToBreakAmbiguity(puzzle, currentSol, sol1, sol2) {
    const diffs = [];
    for (let i = 0; i < currentSol.length; i++) {
      if (sol1[i] !== sol2[i]) diffs.push(i);
    }
    if (diffs.length === 0) return false;
    shuffle(diffs);

    const candidates = [];
    for (let t = 0; t < Math.min(diffs.length, 10); t++) {
      const idx = diffs[t];
      const cell = puzzle.cells[idx];
      const hRun = puzzle.runs[cell.hRun];
      const vRun = puzzle.runs[cell.vRun];
      const oldD = currentSol[idx];

      let hOtherUsed = 0, hOtherSum = 0;
      for (const ci of hRun.cells) {
        if (ci !== idx) { hOtherUsed |= 1 << (currentSol[ci] - 1); hOtherSum += currentSol[ci]; }
      }
      let vOtherUsed = 0, vOtherSum = 0;
      for (const ci of vRun.cells) {
        if (ci !== idx) { vOtherUsed |= 1 << (currentSol[ci] - 1); vOtherSum += currentSol[ci]; }
      }

      const hLen = hRun.cells.length;
      const vLen = vRun.cells.length;
      const forbidden = hOtherUsed | vOtherUsed;

      for (let d = 1; d <= 9; d++) {
        if (d === oldD) continue;
        if (forbidden & (1 << (d - 1))) continue;
        const hC = COMBO_MASKS[hLen][hOtherSum + d]?.length || 99;
        const vC = COMBO_MASKS[vLen][vOtherSum + d]?.length || 99;
        const score = hC + vC + Math.random() * 1.4;
        candidates.push({ idx, d, hRun, vRun, hSum: hOtherSum + d, vSum: vOtherSum + d, score });
      }
    }

    if (candidates.length === 0) return false;
    candidates.sort((a, b) => a.score - b.score);
    const chosen = candidates[Math.floor(Math.random() * Math.min(3, candidates.length))];

    currentSol[chosen.idx] = chosen.d;
    chosen.hRun.sum = chosen.hSum;
    chosen.vRun.sum = chosen.vSum;
    return true;
  }

  let activeGenToken = 0;

  function generateUniquePuzzleAsync(diffKey, onDone) {
    const cfg = DIFFICULTIES[diffKey];
    const token = ++activeGenToken;
    let patternTry = 0;

    function stepBatch() {
      if (token !== activeGenToken) return;
      const sliceStart = performance.now();

      while (performance.now() - sliceStart < 120) {
        patternTry++;
        // Jika 12x12 belum ketemu di banyak percobaan dengan run 6, izinkan maxRun 5 agar tetap cepat & unik
        const maxRunOverride = (diffKey === 'expert' && patternTry > 28) ? 5 : null;
        const puzzle = generateBoardPattern(cfg, maxRunOverride);
        const fills = diffKey === 'expert' ? 4 : 3;

        for (let f = 0; f < fills; f++) {
          const sol = fillRandomSolution(puzzle, cfg.extremeBias, 5000);
          if (!sol) continue;
          applySumsFromSolution(puzzle, sol);

          let check = solveKakuro(puzzle, 2, diffKey === 'expert' ? 22000 : 16000);
          if (check.status === 1) {
            puzzle.solution = Array.from(check.solutions[0]);
            onDone(puzzle);
            return;
          }

          if (check.status === 2) {
            const maxMut = diffKey === 'easy' ? 20 : 38;
            for (let m = 0; m < maxMut; m++) {
              const ok = mutateToBreakAmbiguity(puzzle, sol, check.solutions[0], check.solutions[1]);
              if (!ok) break;
              check = solveKakuro(puzzle, 2, diffKey === 'expert' ? 22000 : 16000);
              if (check.status === 1) {
                puzzle.solution = Array.from(check.solutions[0]);
                onDone(puzzle);
                return;
              }
              if (check.status !== 2) break;
            }
          }
        }
      }

      setTimeout(stepBatch, 0);
    }

    setTimeout(stepBatch, 20);
  }

  /* =====================================================================
   * 5. STATE APLIKASI & REFERENSI DOM
   * ===================================================================== */
  const defaultSettings = { theme: 'light', sound: true, showCombos: true };
  const defaultStats = {
    totalPlayed: 0,
    totalWon: 0,
    bestTimes: { easy: null, medium: null, hard: null, expert: null }
  };

  let settings = Object.assign({}, defaultSettings, loadJSON(STORAGE_KEYS.settings, {}));
  let stats = Object.assign({}, defaultStats, loadJSON(STORAGE_KEYS.stats, {}));
  stats.bestTimes = Object.assign({}, defaultStats.bestTimes, stats.bestTimes || {});

  let selectedDiff = 'easy';
  let timerInterval = null;
  let resetStatsTimer = null;
  let confettiAnimId = null;

  const game = {
    active: false,
    difficulty: 'easy',
    puzzle: null,
    userGrid: [],
    notes: [],
    locked: [],
    checkErrors: new Set(),
    undoStack: [],
    selectedIdx: -1,
    notesMode: false,
    paused: false,
    won: false,
    elapsed: 0,
    hintsLeft: MAX_HINTS,
    checksLeft: MAX_CHECKS,
    hintsUsed: 0,
    checksUsed: 0,
    mistakes: 0
  };

  // Cache referensi elemen
  const $ = id => document.getElementById(id);
  const el = {
    confettiCanvas: $('confettiCanvas'),
    startScreen: $('startScreen'),
    gameScreen: $('gameScreen'),
    loadingOverlay: $('loadingOverlay'),
    pauseOverlay: $('pauseOverlay'),
    winModal: $('winModal'),
    helpModal: $('helpModal'),
    statsModal: $('statsModal'),
    settingsModal: $('settingsModal'),
    toastContainer: $('toastContainer'),

    homeSoundBtn: $('homeSoundBtn'),
    homeThemeBtn: $('homeThemeBtn'),
    homeStatsBtn: $('homeStatsBtn'),
    homeSettingsBtn: $('homeSettingsBtn'),
    savedGameCard: $('savedGameCard'),
    savedGameInfo: $('savedGameInfo'),
    btnContinue: $('btnContinue'),
    btnNewFromSave: $('btnNewFromSave'),
    diffGrid: $('diffGrid'),
    btnPlay: $('btnPlay'),
    btnOpenHelpHome: $('btnOpenHelpHome'),

    btnHome: $('btnHome'),
    btnGameHelp: $('btnGameHelp'),
    btnGameStats: $('btnGameStats'),
    btnGameSettings: $('btnGameSettings'),
    btnPause: $('btnPause'),

    hudDiff: $('hudDiff'),
    hudTimer: $('hudTimer'),
    hudHints: $('hudHints'),
    hudChecks: $('hudChecks'),
    hudProgress: $('hudProgress'),
    hudScore: $('hudScore'),

    helperAcrossTitle: $('helperAcrossTitle'),
    helperAcrossStatus: $('helperAcrossStatus'),
    helperDownTitle: $('helperDownTitle'),
    helperDownStatus: $('helperDownStatus'),

    boardEl: $('boardEl'),
    comboPanel: $('comboPanel'),
    comboAcross: $('comboAcross'),
    comboDown: $('comboDown'),

    btnUndo: $('btnUndo'),
    btnErase: $('btnErase'),
    btnNotes: $('btnNotes'),
    btnCheck: $('btnCheck'),
    btnHint: $('btnHint'),
    checkBadge: $('checkBadge'),
    hintBadge: $('hintBadge'),
    keypadEl: $('keypadEl'),

    btnResume: $('btnResume'),
    btnRestartNew: $('btnRestartNew'),
    btnPauseHome: $('btnPauseHome'),

    winDiff: $('winDiff'),
    winTime: $('winTime'),
    winScore: $('winScore'),
    winHints: $('winHints'),
    winChecks: $('winChecks'),
    winMistakes: $('winMistakes'),
    winBestBadge: $('winBestBadge'),
    btnPlayAgain: $('btnPlayAgain'),
    btnChangeDiff: $('btnChangeDiff'),

    toggleTheme: $('toggleTheme'),
    toggleSound: $('toggleSound'),
    toggleCombos: $('toggleCombos'),
    btnCloseSettings: $('btnCloseSettings'),

    statPlayed: $('statPlayed'),
    statWon: $('statWon'),
    statRate: $('statRate'),
    bestEasy: $('bestEasy'),
    bestMedium: $('bestMedium'),
    bestHard: $('bestHard'),
    bestExpert: $('bestExpert'),
    btnResetStats: $('btnResetStats'),
    btnCloseStats: $('btnCloseStats'),

    btnCloseHelp: $('btnCloseHelp')
  };

  let cellDOMs = [];
  let clueDOMs = {}; // `${r},${c}` -> { acrossNum, acrossTri, downNum, downTri }

  /* =====================================================================
   * 6. IKON, TEMA, TOAST & PENGATURAN
   * ===================================================================== */
  const ICON_SUN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>';
  const ICON_MOON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';
  const ICON_VOL_ON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>';
  const ICON_VOL_OFF = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>';

  function applySettings() {
    document.documentElement.setAttribute('data-theme', settings.theme);
    el.homeThemeBtn.innerHTML = settings.theme === 'dark' ? ICON_SUN : ICON_MOON;
    el.homeSoundBtn.innerHTML = settings.sound ? ICON_VOL_ON : ICON_VOL_OFF;
    el.toggleTheme.checked = settings.theme === 'dark';
    el.toggleSound.checked = settings.sound;
    el.toggleCombos.checked = settings.showCombos;
    el.comboPanel.classList.toggle('hidden', !settings.showCombos);
    saveJSON(STORAGE_KEYS.settings, settings);
  }

  function showToast(msg, type = 'normal') {
    const t = document.createElement('div');
    t.className = 'toast' + (type === 'error' ? ' toast-error' : type === 'success' ? ' toast-success' : '');
    t.textContent = msg;
    el.toastContainer.appendChild(t);
    setTimeout(() => { t.remove(); }, 2400);
  }

  /* =====================================================================
   * 7. PERHITUNGAN SKOR, EVALUASI RANGKAIAN & SAVE/LOAD
   * ===================================================================== */
  function calculateScore(isWin = false) {
    if (!game.puzzle) return 0;
    const cfg = DIFFICULTIES[game.difficulty];
    const total = game.puzzle.cells.length;
    const filled = game.userGrid.filter(v => v >= 1 && v <= 9).length;
    const progress = total > 0 ? filled / total : 0;
    const decay = Math.max(0, 1 - game.elapsed / (cfg.parTime * 2));
    const timeBonus = filled > 0 ? Math.round(cfg.timeBonus * decay) : 0;
    const penalty = game.hintsUsed * cfg.hintCost + game.checksUsed * cfg.checkCost;
    const raw = Math.round(cfg.baseScore * progress + timeBonus - penalty);
    return isWin ? Math.max(100, raw) : Math.max(0, raw);
  }

  function evaluateRuns() {
    const puzzle = game.puzzle;
    const runStates = [];
    const dupCells = new Set();
    let allFilled = true;
    let allValid = true;

    for (let i = 0; i < puzzle.cells.length; i++) {
      if (game.userGrid[i] === 0) allFilled = false;
    }

    for (let r = 0; r < puzzle.runs.length; r++) {
      const run = puzzle.runs[r];
      const counts = new Int8Array(10);
      let sum = 0;
      let filled = 0;
      let usedMask = 0;

      for (const ci of run.cells) {
        const v = game.userGrid[ci];
        if (v >= 1 && v <= 9) {
          sum += v;
          filled++;
          counts[v]++;
          usedMask |= (1 << (v - 1));
        }
      }

      let hasDup = false;
      for (const ci of run.cells) {
        const v = game.userGrid[ci];
        if (v >= 1 && counts[v] >= 2) {
          dupCells.add(ci);
          hasDup = true;
        }
      }

      const isOver = sum > run.sum;
      const isComplete = filled === run.cells.length;
      const isCompleteValid = isComplete && sum === run.sum && !hasDup;
      if (!isCompleteValid) allValid = false;

      runStates.push({
        id: r,
        sum,
        target: run.sum,
        len: run.cells.length,
        filled,
        usedMask,
        hasDup,
        isOver,
        isComplete,
        isCompleteValid,
        remaining: run.sum - sum
      });
    }

    return { runStates, dupCells, isWin: allFilled && allValid };
  }

  function saveGameState() {
    if (!game.active || game.won || !game.puzzle) return;
    const payload = {
      difficulty: game.difficulty,
      puzzle: game.puzzle,
      userGrid: game.userGrid,
      notes: game.notes,
      locked: game.locked,
      checkErrors: Array.from(game.checkErrors),
      undoStack: game.undoStack.slice(-60),
      selectedIdx: game.selectedIdx,
      elapsed: game.elapsed,
      hintsLeft: game.hintsLeft,
      checksLeft: game.checksLeft,
      hintsUsed: game.hintsUsed,
      checksUsed: game.checksUsed,
      mistakes: game.mistakes
    };
    saveJSON(STORAGE_KEYS.save, payload);
  }

  function getValidSave() {
    const data = loadJSON(STORAGE_KEYS.save, null);
    if (!data || !data.puzzle || !Array.isArray(data.puzzle.cells) || !Array.isArray(data.userGrid)) return null;
    if (!DIFFICULTIES[data.difficulty]) return null;
    if (data.userGrid.length !== data.puzzle.cells.length) return null;
    return data;
  }

  function refreshSavedCard() {
    const saved = getValidSave();
    if (!saved) {
      el.savedGameCard.classList.add('hidden');
      return;
    }
    const cfg = DIFFICULTIES[saved.difficulty];
    const filled = saved.userGrid.filter(v => v >= 1 && v <= 9).length;
    const pct = Math.round((filled / saved.puzzle.cells.length) * 100);
    el.savedGameInfo.textContent = `${cfg.label} (${cfg.size}×${cfg.size}) • ${pct}% terisi • ${formatTime(saved.elapsed || 0)}`;
    el.savedGameCard.classList.remove('hidden');
  }

  /* =====================================================================
   * 8. RENDER PAPAN, HELPER, KOMBINASI & HUD
   * ===================================================================== */
  function buildBoardDOM() {
    const puzzle = game.puzzle;
    const size = puzzle.size;
    el.boardEl.innerHTML = '';
    el.boardEl.dataset.size = String(size);
    el.boardEl.style.gridTemplateColumns = `repeat(${size}, 1fr)`;
    el.boardEl.style.gridTemplateRows = `repeat(${size}, 1fr)`;

    cellDOMs = new Array(puzzle.cells.length);
    clueDOMs = {};

    // Peta koordinat -> index kotak putih
    const coordMap = Array.from({ length: size }, () => new Int16Array(size).fill(-1));
    for (const c of puzzle.cells) coordMap[c.r][c.c] = c.idx;

    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        const idx = coordMap[r][c];
        if (idx !== -1) {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'cell cell-white';
          btn.dataset.idx = String(idx);
          btn.setAttribute('role', 'gridcell');
          btn.addEventListener('click', () => {
            if (game.paused || game.won) return;
            Sound.unlock();
            selectCell(idx, true);
          });
          el.boardEl.appendChild(btn);
          cellDOMs[idx] = btn;
        } else {
          const key = `${r},${c}`;
          const info = puzzle.clueMap[key];
          if (info && (info.across !== null || info.down !== null)) {
            const box = document.createElement('div');
            box.className = 'cell cell-clue';
            const SVG_NS = 'http://www.w3.org/2000/svg';
            const svg = document.createElementNS(SVG_NS, 'svg');
            svg.setAttribute('class', 'clue-diag');
            svg.setAttribute('viewBox', '0 0 100 100');
            svg.setAttribute('preserveAspectRatio', 'none');
            svg.setAttribute('aria-hidden', 'true');

            let acrossTri = null, downTri = null, acrossNum = null, downNum = null;

            if (info.across !== null) {
              acrossTri = document.createElementNS(SVG_NS, 'polygon');
              acrossTri.setAttribute('points', '0,0 100,0 100,100');
              acrossTri.setAttribute('class', 'clue-tri');
              svg.appendChild(acrossTri);
            }
            if (info.down !== null) {
              downTri = document.createElementNS(SVG_NS, 'polygon');
              downTri.setAttribute('points', '0,0 0,100 100,100');
              downTri.setAttribute('class', 'clue-tri');
              svg.appendChild(downTri);
            }

            const line = document.createElementNS(SVG_NS, 'line');
            line.setAttribute('x1', '0');
            line.setAttribute('y1', '0');
            line.setAttribute('x2', '100');
            line.setAttribute('y2', '100');
            line.setAttribute('vector-effect', 'non-scaling-stroke');
            svg.appendChild(line);
            box.appendChild(svg);

            if (info.across !== null) {
              acrossNum = document.createElement('span');
              acrossNum.className = 'clue-num clue-across';
              acrossNum.textContent = String(puzzle.runs[info.across].sum);
              box.appendChild(acrossNum);
            }
            if (info.down !== null) {
              downNum = document.createElement('span');
              downNum.className = 'clue-num clue-down';
              downNum.textContent = String(puzzle.runs[info.down].sum);
              box.appendChild(downNum);
            }

            clueDOMs[key] = { acrossNum, acrossTri, downNum, downTri };
            el.boardEl.appendChild(box);
          } else {
            const solid = document.createElement('div');
            solid.className = 'cell cell-solid';
            el.boardEl.appendChild(solid);
          }
        }
      }
    }
  }

  function renderCellContent(idx) {
    const btn = cellDOMs[idx];
    if (!btn) return;
    const val = game.userGrid[idx];
    const cell = game.puzzle.cells[idx];
    if (val >= 1 && val <= 9) {
      btn.innerHTML = `<span class="cell-val">${val}</span>`;
      btn.setAttribute('aria-label', `Baris ${cell.r + 1} kolom ${cell.c + 1}, angka ${val}${game.locked[idx] ? ', terkunci' : ''}`);
    } else if (game.notes[idx] && game.notes[idx].length > 0) {
      const noteSet = new Set(game.notes[idx]);
      let html = '<div class="notes-grid">';
      for (let d = 1; d <= 9; d++) {
        html += `<span class="note-slot">${noteSet.has(d) ? d : ''}</span>`;
      }
      html += '</div>';
      btn.innerHTML = html;
      btn.setAttribute('aria-label', `Baris ${cell.r + 1} kolom ${cell.c + 1}, catatan ${game.notes[idx].join(',')}`);
    } else {
      btn.innerHTML = '';
      btn.setAttribute('aria-label', `Baris ${cell.r + 1} kolom ${cell.c + 1}, kosong`);
    }
  }

  function describeRunStatus(rs) {
    if (rs.isCompleteValid) return { text: 'Sisa: 0 (Pas!)', cls: 'is-ok' };
    if (rs.isOver) return { text: `Lebih ${Math.abs(rs.remaining)}!`, cls: 'is-bad' };
    if (rs.hasDup) return { text: `Sisa: ${rs.remaining} • Ada kembar!`, cls: 'is-bad' };
    if (rs.isComplete && rs.remaining > 0) return { text: `Kurang ${rs.remaining}!`, cls: 'is-bad' };
    if (rs.remaining === 0 && !rs.isComplete) return { text: 'Sisa: 0 (belum penuh)', cls: 'is-warn' };
    return { text: `Sisa: ${rs.remaining}`, cls: '' };
  }

  function renderComboList(container, rs) {
    container.innerHTML = '';
    if (!rs) {
      container.innerHTML = '<span class="combo-empty">Pilih kotak putih</span>';
      return;
    }
    if (rs.hasDup) {
      container.innerHTML = '<span class="combo-warn">Terdapat angka kembar di rangkaian ini</span>';
      return;
    }
    if (rs.isOver) {
      container.innerHTML = '<span class="combo-warn">Jumlah saat ini melebihi petunjuk</span>';
      return;
    }

    const list = COMBOS[rs.len][rs.target] || [];
    if (list.length === 0) {
      container.innerHTML = '<span class="combo-empty">—</span>';
      return;
    }

    let matchCount = 0;
    for (const combo of list) {
      const isMatch = rs.usedMask > 0 && (rs.usedMask & combo.mask) === rs.usedMask;
      if (isMatch) matchCount++;
      const pill = document.createElement('span');
      pill.className = 'combo-pill';
      if (rs.usedMask > 0) pill.classList.add(isMatch ? 'combo-match' : 'combo-dim');
      pill.innerHTML = combo.digits
        .map(d => (rs.usedMask & (1 << (d - 1))) ? `<span class="used-digit">${d}</span>` : String(d))
        .join('+');
      container.appendChild(pill);
    }

    if (rs.usedMask > 0 && matchCount === 0) {
      const warn = document.createElement('span');
      warn.className = 'combo-warn';
      warn.textContent = 'Tidak cocok dengan kombinasi sah!';
      container.prepend(warn);
    }
  }

  function updateUI(evalRes = null) {
    if (!game.puzzle) return;
    const { runStates, dupCells } = evalRes || evaluateRuns();
    const puzzle = game.puzzle;
    const activeCell = game.selectedIdx >= 0 ? puzzle.cells[game.selectedIdx] : null;
    const activeH = activeCell ? activeCell.hRun : -1;
    const activeV = activeCell ? activeCell.vRun : -1;

    // Update seluruh kotak putih
    for (let i = 0; i < puzzle.cells.length; i++) {
      const btn = cellDOMs[i];
      const cell = puzzle.cells[i];
      renderCellContent(i);
      btn.classList.toggle('is-selected', i === game.selectedIdx);
      btn.classList.toggle('is-in-run', i !== game.selectedIdx && (cell.hRun === activeH || cell.vRun === activeV));
      btn.classList.toggle('is-locked', !!game.locked[i]);
      btn.classList.toggle('is-duplicate', dupCells.has(i));
      btn.classList.toggle('is-check-error', game.checkErrors.has(i));
    }

    // Update sorotan & status kotak hitam petunjuk
    for (let r = 0; r < puzzle.runs.length; r++) {
      const run = puzzle.runs[r];
      const rs = runStates[r];
      const dom = clueDOMs[`${run.clueR},${run.clueC}`];
      if (!dom) continue;
      const isAct = (r === activeH || r === activeV);
      if (run.dir === 'across' && dom.acrossNum) {
        dom.acrossNum.classList.toggle('is-active', isAct && !rs.isOver && !rs.isCompleteValid);
        dom.acrossNum.classList.toggle('is-over', rs.isOver);
        dom.acrossNum.classList.toggle('is-done', rs.isCompleteValid);
        if (dom.acrossTri) {
          dom.acrossTri.classList.toggle('is-active', isAct && !rs.isOver);
          dom.acrossTri.classList.toggle('is-over', rs.isOver);
        }
      }
      if (run.dir === 'down' && dom.downNum) {
        dom.downNum.classList.toggle('is-active', isAct && !rs.isOver && !rs.isCompleteValid);
        dom.downNum.classList.toggle('is-over', rs.isOver);
        dom.downNum.classList.toggle('is-done', rs.isCompleteValid);
        if (dom.downTri) {
          dom.downTri.classList.toggle('is-active', isAct && !rs.isOver);
          dom.downTri.classList.toggle('is-over', rs.isOver);
        }
      }
    }

    // Update Helper Info di atas papan
    if (activeCell) {
      const hs = runStates[activeH];
      const vs = runStates[activeV];
      const hDesc = describeRunStatus(hs);
      const vDesc = describeRunStatus(vs);

      el.helperAcrossTitle.textContent = `Kanan: jumlah ${hs.target} untuk ${hs.len} kotak`;
      el.helperAcrossStatus.textContent = hDesc.text;
      el.helperAcrossStatus.className = 'helper-status ' + hDesc.cls;

      el.helperDownTitle.textContent = `Bawah: jumlah ${vs.target} untuk ${vs.len} kotak`;
      el.helperDownStatus.textContent = vDesc.text;
      el.helperDownStatus.className = 'helper-status ' + vDesc.cls;

      if (settings.showCombos) {
        renderComboList(el.comboAcross, hs);
        renderComboList(el.comboDown, vs);
      }
    } else {
      el.helperAcrossTitle.textContent = 'Kanan: —';
      el.helperAcrossStatus.textContent = 'Pilih kotak putih';
      el.helperAcrossStatus.className = 'helper-status';
      el.helperDownTitle.textContent = 'Bawah: —';
      el.helperDownStatus.textContent = 'Pilih kotak putih';
      el.helperDownStatus.className = 'helper-status';
      if (settings.showCombos) {
        renderComboList(el.comboAcross, null);
        renderComboList(el.comboDown, null);
      }
    }

    // Update HUD & tombol
    const filled = game.userGrid.filter(v => v >= 1 && v <= 9).length;
    const pct = Math.round((filled / puzzle.cells.length) * 100);
    el.hudDiff.textContent = DIFFICULTIES[game.difficulty].label;
    el.hudTimer.textContent = formatTime(game.elapsed);
    el.hudHints.textContent = `${game.hintsLeft}/${MAX_HINTS}`;
    el.hudChecks.textContent = `${game.checksLeft}/${MAX_CHECKS}`;
    el.hudProgress.textContent = `${pct}%`;
    el.hudScore.textContent = String(calculateScore(game.won));

    el.hintBadge.textContent = String(game.hintsLeft);
    el.checkBadge.textContent = String(game.checksLeft);
    el.btnHint.disabled = game.hintsLeft <= 0 || game.won;
    el.btnCheck.disabled = game.checksLeft <= 0 || game.won;
    el.btnUndo.disabled = game.undoStack.length === 0 || game.won;
    el.btnNotes.classList.toggle('is-active', game.notesMode);
    el.btnNotes.setAttribute('aria-pressed', String(game.notesMode));
    el.keypadEl.classList.toggle('notes-mode', game.notesMode);
  }

  function flashCompletedRuns(newlyCompletedIds) {
    for (const runId of newlyCompletedIds) {
      const run = game.puzzle.runs[runId];
      for (const ci of run.cells) {
        const btn = cellDOMs[ci];
        if (!btn) continue;
        btn.classList.remove('run-flash');
        void btn.offsetWidth;
        btn.classList.add('run-flash');
        setTimeout(() => btn.classList.remove('run-flash'), 900);
      }
    }
  }

  /* =====================================================================
   * 9. INTERAKSI PEMAIN: PILIH, ISI ANGKA, CATATAN, UNDO, HINT, PERIKSA
   * ===================================================================== */
  function selectCell(idx, playAudio = false) {
    if (!game.puzzle || idx < 0 || idx >= game.puzzle.cells.length) return;
    game.selectedIdx = idx;
    if (playAudio) Sound.click();
    updateUI();
  }

  function moveSelection(dr, dc) {
    if (!game.puzzle || game.paused || game.won) return;
    if (game.selectedIdx < 0) { selectCell(0, true); return; }
    const size = game.puzzle.size;
    const cur = game.puzzle.cells[game.selectedIdx];
    const coordMap = Array.from({ length: size }, () => new Int16Array(size).fill(-1));
    for (const c of game.puzzle.cells) coordMap[c.r][c.c] = c.idx;

    let nr = cur.r + dr, nc = cur.c + dc;
    while (nr >= 1 && nr < size && nc >= 1 && nc < size) {
      if (coordMap[nr][nc] !== -1) {
        selectCell(coordMap[nr][nc], true);
        return;
      }
      nr += dr;
      nc += dc;
    }
  }

  function handleDigitInput(d) {
    if (!game.active || game.paused || game.won || game.selectedIdx < 0) return;
    if (d === 0) {
      showToast('Hanya angka 1 sampai 9 yang diperbolehkan!', 'error');
      return;
    }
    if (d < 1 || d > 9) return;
    Sound.unlock();

    const idx = game.selectedIdx;
    if (game.locked[idx]) {
      showToast('Kotak petunjuk (Hint) terkunci dan tidak bisa diubah.');
      return;
    }

    const prevVal = game.userGrid[idx];
    const prevNotes = game.notes[idx].slice();
    const prevErr = game.checkErrors.has(idx);

    if (game.notesMode) {
      // Mode Catatan: tulis/hapus kandidat angka kecil
      if (prevVal !== 0) {
        game.userGrid[idx] = 0;
        game.checkErrors.delete(idx);
      }
      const nextNotes = new Set(prevNotes);
      if (nextNotes.has(d)) nextNotes.delete(d);
      else nextNotes.add(d);
      const sorted = Array.from(nextNotes).sort((a, b) => a - b);
      game.notes[idx] = sorted;

      game.undoStack.push({ idx, prevVal, newVal: 0, prevNotes, newNotes: sorted.slice(), prevErr });
      Sound.note();
      updateUI();
      saveGameState();
      return;
    }

    // Mode Isi Angka: jika angka sama ditekan lagi, kosongkan kotak
    const newVal = prevVal === d ? 0 : d;
    if (newVal === prevVal) return;

    const beforeEval = evaluateRuns();
    const prevDoneSet = new Set(beforeEval.runStates.filter(rs => rs.isCompleteValid).map(rs => rs.id));

    game.userGrid[idx] = newVal;
    game.notes[idx] = [];
    game.checkErrors.delete(idx);
    game.undoStack.push({ idx, prevVal, newVal, prevNotes, newNotes: [], prevErr });

    const afterEval = evaluateRuns();
    const cell = game.puzzle.cells[idx];
    const isDupNow = afterEval.dupCells.has(idx);
    const newlyCompleted = afterEval.runStates
      .filter(rs => rs.isCompleteValid && !prevDoneSet.has(rs.id))
      .map(rs => rs.id);

    updateUI(afterEval);

    if (afterEval.isWin) {
      handleWin();
      return;
    }

    if (isDupNow && newVal !== 0) {
      Sound.duplicate();
      showToast('Peringatan: angka kembar dalam satu rangkaian!', 'error');
    } else if (newlyCompleted.length > 0) {
      flashCompletedRuns(newlyCompleted);
      Sound.runComplete();
    } else if (newVal === 0) {
      Sound.erase();
    } else {
      Sound.input();
      if (afterEval.runStates[cell.hRun].isOver || afterEval.runStates[cell.vRun].isOver) {
        showToast('Jumlah melebihi petunjuk!', 'error');
      }
    }

    saveGameState();
  }

  function handleErase() {
    if (!game.active || game.paused || game.won || game.selectedIdx < 0) return;
    Sound.unlock();
    const idx = game.selectedIdx;
    if (game.locked[idx]) {
      showToast('Kotak petunjuk (Hint) tidak bisa dihapus.');
      return;
    }
    if (game.userGrid[idx] === 0 && game.notes[idx].length === 0) return;

    const prevVal = game.userGrid[idx];
    const prevNotes = game.notes[idx].slice();
    const prevErr = game.checkErrors.has(idx);

    game.userGrid[idx] = 0;
    game.notes[idx] = [];
    game.checkErrors.delete(idx);
    game.undoStack.push({ idx, prevVal, newVal: 0, prevNotes, newNotes: [], prevErr });

    Sound.erase();
    updateUI();
    saveGameState();
  }

  function handleUndo() {
    if (!game.active || game.paused || game.won) return;
    Sound.unlock();
    while (game.undoStack.length > 0) {
      const act = game.undoStack.pop();
      if (game.locked[act.idx]) continue; // Jangan pernah membatalkan kotak Hint terkunci
      game.userGrid[act.idx] = act.prevVal;
      game.notes[act.idx] = act.prevNotes.slice();
      if (act.prevErr) game.checkErrors.add(act.idx);
      else game.checkErrors.delete(act.idx);
      game.selectedIdx = act.idx;
      Sound.undo();
      updateUI();
      saveGameState();
      return;
    }
    updateUI();
  }

  function toggleNotesMode() {
    if (!game.active || game.paused || game.won) return;
    Sound.unlock();
    game.notesMode = !game.notesMode;
    Sound.click();
    updateUI();
    showToast(game.notesMode ? 'Mode Catatan AKTIF' : 'Mode Catatan NONAKTIF');
  }

  function handleCheck() {
    if (!game.active || game.paused || game.won) return;
    Sound.unlock();
    if (game.checksLeft <= 0) {
      showToast('Batas pemakaian Periksa (3×) sudah habis.', 'error');
      return;
    }

    const filledUnlocked = game.puzzle.cells.filter(c => !game.locked[c.idx] && game.userGrid[c.idx] > 0);
    if (filledUnlocked.length === 0) {
      showToast('Isi minimal satu kotak dulu sebelum memeriksa!');
      return;
    }

    game.checksLeft--;
    game.checksUsed++;
    game.mistakes++;

    let wrongCount = 0;
    for (const c of filledUnlocked) {
      if (game.userGrid[c.idx] !== game.puzzle.solution[c.idx]) {
        game.checkErrors.add(c.idx);
        wrongCount++;
      } else {
        game.checkErrors.delete(c.idx);
      }
    }

    updateUI();
    saveGameState();

    if (wrongCount > 0) {
      Sound.duplicate();
      showToast(`${wrongCount} angka salah ditandai merah (+1 catatan kesalahan).`, 'error');
    } else {
      Sound.checkOk();
      showToast('Semua angka yang terisi benar! (+1 pemakaian Periksa)', 'success');
    }
  }

  function handleHint() {
    if (!game.active || game.paused || game.won) return;
    Sound.unlock();
    if (game.hintsLeft <= 0) {
      showToast('Batas pemakaian Hint (3×) sudah habis.', 'error');
      return;
    }

    const candidates = [];
    for (let i = 0; i < game.puzzle.cells.length; i++) {
      if (game.locked[i]) continue;
      if (game.userGrid[i] !== game.puzzle.solution[i]) candidates.push(i);
    }
    if (candidates.length === 0) return;

    let targetIdx;
    if (game.selectedIdx >= 0 && candidates.includes(game.selectedIdx)) {
      targetIdx = game.selectedIdx;
    } else {
      targetIdx = candidates[Math.floor(Math.random() * candidates.length)];
    }

    const beforeEval = evaluateRuns();
    const prevDoneSet = new Set(beforeEval.runStates.filter(rs => rs.isCompleteValid).map(rs => rs.id));

    game.hintsLeft--;
    game.hintsUsed++;
    game.userGrid[targetIdx] = game.puzzle.solution[targetIdx];
    game.notes[targetIdx] = [];
    game.locked[targetIdx] = true;
    game.checkErrors.delete(targetIdx);
    game.selectedIdx = targetIdx;

    const afterEval = evaluateRuns();
    const newlyCompleted = afterEval.runStates
      .filter(rs => rs.isCompleteValid && !prevDoneSet.has(rs.id))
      .map(rs => rs.id);

    updateUI(afterEval);

    if (afterEval.isWin) {
      handleWin();
      return;
    }

    if (newlyCompleted.length > 0) {
      flashCompletedRuns(newlyCompleted);
      Sound.runComplete();
    } else {
      Sound.hint();
    }
    showToast('Hint terisi benar & dikunci hijau!', 'success');
    saveGameState();
  }

  /* =====================================================================
   * 10. TIMER, PAUSE, MENANG, CONFETTI & ALUR LAYAR
   * ===================================================================== */
  function startTimer() {
    stopTimer();
    timerInterval = setInterval(() => {
      if (!game.active || game.paused || game.won) return;
      game.elapsed++;
      el.hudTimer.textContent = formatTime(game.elapsed);
      el.hudScore.textContent = String(calculateScore(false));
      if (game.elapsed % 5 === 0) saveGameState();
    }, 1000);
  }

  function stopTimer() {
    if (timerInterval) {
      clearInterval(timerInterval);
      timerInterval = null;
    }
  }

  function setPaused(flag) {
    if (!game.active || game.won) return;
    game.paused = flag;
    el.pauseOverlay.classList.toggle('hidden', !flag);
    el.boardEl.classList.toggle('board-hidden', flag);
    if (flag) saveGameState();
  }

  function startNewGame(diffKey) {
    Sound.unlock();
    selectedDiff = diffKey;
    highlightSelectedDiff();
    stopConfetti();
    closeAllModals();
    el.loadingOverlay.classList.remove('hidden');

    generateUniquePuzzleAsync(diffKey, puzzle => {
      el.loadingOverlay.classList.add('hidden');
      removeKey(STORAGE_KEYS.save);

      game.active = true;
      game.difficulty = diffKey;
      game.puzzle = puzzle;
      game.userGrid = new Array(puzzle.cells.length).fill(0);
      game.notes = Array.from({ length: puzzle.cells.length }, () => []);
      game.locked = new Array(puzzle.cells.length).fill(false);
      game.checkErrors = new Set();
      game.undoStack = [];
      game.selectedIdx = puzzle.cells.length > 0 ? 0 : -1;
      game.notesMode = false;
      game.paused = false;
      game.won = false;
      game.elapsed = 0;
      game.hintsLeft = MAX_HINTS;
      game.checksLeft = MAX_CHECKS;
      game.hintsUsed = 0;
      game.checksUsed = 0;
      game.mistakes = 0;

      stats.totalPlayed++;
      saveJSON(STORAGE_KEYS.stats, stats);

      showGameScreen();
      buildBoardDOM();
      updateUI();
      startTimer();
      saveGameState();
    });
  }

  function continueSavedGame() {
    const saved = getValidSave();
    if (!saved) {
      showToast('Tidak ada permainan tersimpan.', 'error');
      refreshSavedCard();
      return;
    }
    Sound.unlock();
    closeAllModals();

    game.active = true;
    game.difficulty = saved.difficulty;
    game.puzzle = saved.puzzle;
    game.userGrid = saved.userGrid.slice();
    game.notes = Array.isArray(saved.notes)
      ? saved.notes.map(arr => Array.isArray(arr) ? arr.slice() : [])
      : Array.from({ length: saved.puzzle.cells.length }, () => []);
    game.locked = Array.isArray(saved.locked)
      ? saved.locked.slice()
      : new Array(saved.puzzle.cells.length).fill(false);
    game.checkErrors = new Set(Array.isArray(saved.checkErrors) ? saved.checkErrors : []);
    game.undoStack = Array.isArray(saved.undoStack) ? saved.undoStack.slice() : [];
    game.selectedIdx = (saved.selectedIdx >= 0 && saved.selectedIdx < saved.puzzle.cells.length) ? saved.selectedIdx : 0;
    game.notesMode = false;
    game.paused = false;
    game.won = false;
    game.elapsed = saved.elapsed || 0;
    game.hintsLeft = typeof saved.hintsLeft === 'number' ? saved.hintsLeft : MAX_HINTS;
    game.checksLeft = typeof saved.checksLeft === 'number' ? saved.checksLeft : MAX_CHECKS;
    game.hintsUsed = saved.hintsUsed || 0;
    game.checksUsed = saved.checksUsed || 0;
    game.mistakes = saved.mistakes || 0;

    showGameScreen();
    buildBoardDOM();
    updateUI();
    startTimer();
  }

  function showGameScreen() {
    el.startScreen.classList.add('hidden');
    el.gameScreen.classList.remove('hidden');
    el.pauseOverlay.classList.add('hidden');
    el.boardEl.classList.remove('board-hidden');
  }

  function goToHomeScreen() {
    if (game.active && !game.won) {
      setPaused(true);
      saveGameState();
    }
    stopTimer();
    stopConfetti();
    closeAllModals();
    el.gameScreen.classList.add('hidden');
    el.startScreen.classList.remove('hidden');
    highlightSelectedDiff();
    refreshSavedCard();
  }

  function handleWin() {
    if (game.won) return;
    game.won = true;
    game.paused = false;
    stopTimer();
    removeKey(STORAGE_KEYS.save);

    const finalScore = calculateScore(true);
    const prevBest = stats.bestTimes[game.difficulty];
    const isNewRecord = prevBest === null || game.elapsed < prevBest;

    stats.totalWon++;
    if (isNewRecord) stats.bestTimes[game.difficulty] = game.elapsed;
    saveJSON(STORAGE_KEYS.stats, stats);

    el.hudScore.textContent = String(finalScore);
    el.winDiff.textContent = DIFFICULTIES[game.difficulty].label;
    el.winTime.textContent = formatTime(game.elapsed);
    el.winScore.textContent = String(finalScore);
    el.winHints.textContent = `${game.hintsUsed}/${MAX_HINTS}`;
    el.winChecks.textContent = `${game.checksUsed}/${MAX_CHECKS}`;
    el.winMistakes.textContent = String(game.mistakes);
    el.winBestBadge.classList.toggle('hidden', !isNewRecord);

    Sound.win();
    launchConfetti();
    el.winModal.classList.remove('hidden');
  }

  // Animasi Confetti Canvas Murni
  function launchConfetti() {
    stopConfetti();
    const canvas = el.confettiCanvas;
    const ctx = canvas.getContext('2d');
    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();

    const colors = ['#2563eb', '#22c55e', '#f59e0b', '#ec4899', '#38bdf8', '#a855f7'];
    const particles = Array.from({ length: 140 }, () => ({
      x: Math.random() * canvas.width,
      y: -20 - Math.random() * canvas.height * 0.4,
      w: 6 + Math.random() * 8,
      h: 4 + Math.random() * 6,
      vx: (Math.random() - 0.5) * 4.5,
      vy: 2.8 + Math.random() * 4.2,
      rot: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 0.22,
      color: colors[Math.floor(Math.random() * colors.length)],
      alpha: 1
    }));

    const startTime = performance.now();

    function frame(now) {
      const elapsed = now - startTime;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      let alive = 0;

      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.04;
        p.rot += p.vRot;
        if (elapsed > 3200) p.alpha = Math.max(0, p.alpha - 0.018);

        if (p.alpha > 0 && p.y < canvas.height + 30) {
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

      if (alive > 0 && elapsed < 5600) {
        confettiAnimId = requestAnimationFrame(frame);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        confettiAnimId = null;
      }
    }

    confettiAnimId = requestAnimationFrame(frame);
  }

  function stopConfetti() {
    if (confettiAnimId) {
      cancelAnimationFrame(confettiAnimId);
      confettiAnimId = null;
    }
    const ctx = el.confettiCanvas.getContext('2d');
    if (ctx) ctx.clearRect(0, 0, el.confettiCanvas.width, el.confettiCanvas.height);
  }

  /* =====================================================================
   * 11. MODAL STATISTIK, PENGATURAN & PANDUAN
   * ===================================================================== */
  function openModal(modalEl, autoPause = true) {
    if (autoPause && game.active && !game.won && !el.gameScreen.classList.contains('hidden')) {
      setPaused(true);
    }
    modalEl.classList.remove('hidden');
  }

  function closeModal(modalEl) {
    modalEl.classList.add('hidden');
  }

  function closeAllModals() {
    el.helpModal.classList.add('hidden');
    el.statsModal.classList.add('hidden');
    el.settingsModal.classList.add('hidden');
    el.winModal.classList.add('hidden');
  }

  function isAnyModalOpen() {
    return !el.helpModal.classList.contains('hidden') ||
           !el.statsModal.classList.contains('hidden') ||
           !el.settingsModal.classList.contains('hidden') ||
           !el.winModal.classList.contains('hidden') ||
           !el.loadingOverlay.classList.contains('hidden');
  }

  function renderStatsModal() {
    el.statPlayed.textContent = String(stats.totalPlayed);
    el.statWon.textContent = String(stats.totalWon);
    const rate = stats.totalPlayed > 0 ? Math.round((stats.totalWon / stats.totalPlayed) * 100) : 0;
    el.statRate.textContent = `${rate}%`;
    el.bestEasy.textContent = stats.bestTimes.easy !== null ? formatTime(stats.bestTimes.easy) : '—';
    el.bestMedium.textContent = stats.bestTimes.medium !== null ? formatTime(stats.bestTimes.medium) : '—';
    el.bestHard.textContent = stats.bestTimes.hard !== null ? formatTime(stats.bestTimes.hard) : '—';
    el.bestExpert.textContent = stats.bestTimes.expert !== null ? formatTime(stats.bestTimes.expert) : '—';
  }

  function highlightSelectedDiff() {
    document.querySelectorAll('.diff-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.diff === selectedDiff);
    });
  }

  /* =====================================================================
   * 12. EVENT LISTENERS
   * ===================================================================== */
  function bindEvents() {
    // Pilih tingkat kesulitan
    el.diffGrid.addEventListener('click', e => {
      const btn = e.target.closest('.diff-btn');
      if (!btn) return;
      Sound.unlock();
      Sound.click();
      selectedDiff = btn.dataset.diff;
      highlightSelectedDiff();
    });

    // Tombol Layar Awal
    el.btnPlay.addEventListener('click', () => startNewGame(selectedDiff));
    el.btnContinue.addEventListener('click', continueSavedGame);
    el.btnNewFromSave.addEventListener('click', () => startNewGame(selectedDiff));
    el.btnOpenHelpHome.addEventListener('click', () => openModal(el.helpModal, false));

    el.homeThemeBtn.addEventListener('click', () => {
      settings.theme = settings.theme === 'dark' ? 'light' : 'dark';
      applySettings();
      Sound.click();
    });
    el.homeSoundBtn.addEventListener('click', () => {
      settings.sound = !settings.sound;
      applySettings();
      if (settings.sound) Sound.click();
    });
    el.homeStatsBtn.addEventListener('click', () => { renderStatsModal(); openModal(el.statsModal, false); });
    el.homeSettingsBtn.addEventListener('click', () => openModal(el.settingsModal, false));

    // Tombol Header Game
    el.btnHome.addEventListener('click', goToHomeScreen);
    el.btnGameHelp.addEventListener('click', () => openModal(el.helpModal, true));
    el.btnGameStats.addEventListener('click', () => { renderStatsModal(); openModal(el.statsModal, true); });
    el.btnGameSettings.addEventListener('click', () => openModal(el.settingsModal, true));
    el.btnPause.addEventListener('click', () => {
      Sound.unlock();
      Sound.click();
      setPaused(!game.paused);
    });

    // Pause Overlay
    el.btnResume.addEventListener('click', () => { Sound.click(); setPaused(false); });
    el.btnRestartNew.addEventListener('click', () => startNewGame(game.difficulty));
    el.btnPauseHome.addEventListener('click', goToHomeScreen);

    // Aksi Permainan
    el.btnUndo.addEventListener('click', handleUndo);
    el.btnErase.addEventListener('click', handleErase);
    el.btnNotes.addEventListener('click', toggleNotesMode);
    el.btnCheck.addEventListener('click', handleCheck);
    el.btnHint.addEventListener('click', handleHint);

    // Keypad
    el.keypadEl.addEventListener('click', e => {
      const btn = e.target.closest('.key-btn');
      if (!btn) return;
      if (btn.dataset.num) handleDigitInput(Number(btn.dataset.num));
      else if (btn.dataset.action === 'erase') handleErase();
    });

    // Layar Menang
    el.btnPlayAgain.addEventListener('click', () => startNewGame(game.difficulty));
    el.btnChangeDiff.addEventListener('click', goToHomeScreen);

    // Tutup Modal
    el.btnCloseHelp.addEventListener('click', () => closeModal(el.helpModal));
    el.btnCloseStats.addEventListener('click', () => closeModal(el.statsModal));
    el.btnCloseSettings.addEventListener('click', () => closeModal(el.settingsModal));

    // Klik backdrop untuk menutup modal non-kritis
    [el.helpModal, el.statsModal, el.settingsModal].forEach(m => {
      m.addEventListener('click', e => {
        if (e.target === m) closeModal(m);
      });
    });

    // Pengaturan Toggle
    el.toggleTheme.addEventListener('change', () => {
      settings.theme = el.toggleTheme.checked ? 'dark' : 'light';
      applySettings();
    });
    el.toggleSound.addEventListener('change', () => {
      settings.sound = el.toggleSound.checked;
      applySettings();
      if (settings.sound) Sound.click();
    });
    el.toggleCombos.addEventListener('change', () => {
      settings.showCombos = el.toggleCombos.checked;
      applySettings();
      if (game.active) updateUI();
    });

    // Reset Statistik 2-langkah (tanpa popup bawaan browser)
    el.btnResetStats.addEventListener('click', () => {
      if (!el.btnResetStats.classList.contains('armed')) {
        el.btnResetStats.classList.add('armed');
        el.btnResetStats.textContent = 'Klik Lagi untuk Konfirmasi Reset';
        clearTimeout(resetStatsTimer);
        resetStatsTimer = setTimeout(() => {
          el.btnResetStats.classList.remove('armed');
          el.btnResetStats.textContent = 'Reset Statistik';
        }, 4000);
        return;
      }
      clearTimeout(resetStatsTimer);
      stats = {
        totalPlayed: 0,
        totalWon: 0,
        bestTimes: { easy: null, medium: null, hard: null, expert: null }
      };
      saveJSON(STORAGE_KEYS.stats, stats);
      renderStatsModal();
      el.btnResetStats.classList.remove('armed');
      el.btnResetStats.textContent = 'Reset Statistik';
      showToast('Statistik berhasil direset.');
    });

    // Kontrol Keyboard Laptop
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') {
        if (!el.helpModal.classList.contains('hidden')) closeModal(el.helpModal);
        else if (!el.statsModal.classList.contains('hidden')) closeModal(el.statsModal);
        else if (!el.settingsModal.classList.contains('hidden')) closeModal(el.settingsModal);
        else if (game.active && !game.won && game.paused) setPaused(false);
        return;
      }

      if (el.gameScreen.classList.contains('hidden') || isAnyModalOpen() || !game.active || game.won) return;

      if (e.key === 'p' || e.key === 'P') {
        e.preventDefault();
        setPaused(!game.paused);
        return;
      }
      if (game.paused) return;

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        handleUndo();
        return;
      }
      if (e.key >= '1' && e.key <= '9') {
        e.preventDefault();
        handleDigitInput(Number(e.key));
      } else if (e.key === '0') {
        e.preventDefault();
        handleDigitInput(0);
      } else if (e.key === 'Backspace' || e.key === 'Delete') {
        e.preventDefault();
        handleErase();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        moveSelection(-1, 0);
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        moveSelection(1, 0);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        moveSelection(0, -1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        moveSelection(0, 1);
      } else if (e.key === 'n' || e.key === 'N') {
        e.preventDefault();
        toggleNotesMode();
      } else if (e.key === 'h' || e.key === 'H') {
        e.preventDefault();
        handleHint();
      } else if (e.key === 'u' || e.key === 'U') {
        e.preventDefault();
        handleUndo();
      }
    });

    // Jeda otomatis saat pindah tab + simpan saat halaman ditutup
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && game.active && !game.won && !el.gameScreen.classList.contains('hidden')) {
        setPaused(true);
      }
    });
    window.addEventListener('beforeunload', () => saveGameState());
  }

  /* =====================================================================
   * 13. INISIALISASI
   * ===================================================================== */
  applySettings();
  highlightSelectedDiff();
  refreshSavedCard();
  bindEvents();
})();