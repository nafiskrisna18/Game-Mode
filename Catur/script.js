/* =====================================================================
   CATUR MASTER — Mesin Catur Lengkap, AI Minimax Alpha-Beta & UI
   100% Vanilla JS · Tanpa library eksternal
   ===================================================================== */
(() => {
  'use strict';

  /* ==================== KONSTANTA & TABEL POSISI ==================== */
  const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
  const CASTLE_WK = 1;
  const CASTLE_WQ = 2;
  const CASTLE_BK = 4;
  const CASTLE_BQ = 8;

  // Simbol solid + Variation Selector text (\uFE0E) agar tidak berubah menjadi emoji di HP
  const GLYPHS = {
    k: '\u265A\uFE0E',
    q: '\u265B\uFE0E',
    r: '\u265C\uFE0E',
    b: '\u265D\uFE0E',
    n: '\u265E\uFE0E',
    p: '\u265F\uFE0E'
  };

  const PIECE_NAMES_ID = {
    q: 'Ratu',
    r: 'Benteng',
    b: 'Gajah',
    n: 'Kuda',
    p: 'Pion',
    k: 'Raja'
  };

  // Nilai bidak AI (sesuai spesifikasi)
  const PIECE_VAL = {
    p: 100,
    n: 320,
    b: 330,
    r: 500,
    q: 900,
    k: 20000
  };

  // Nilai material standar tampilan UI (selisih keunggulan)
  const UI_MAT_VAL = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
  const CAPTURE_ORDER = { q: 0, r: 1, b: 2, n: 3, p: 4 };
  const MATE_SCORE = 100000;

  // Piece-Square Tables (dari perspektif Putih: row 0 = baris 8, row 7 = baris 1)
  const PST = {
    p: [
      [0,  0,  0,  0,  0,  0,  0,  0],
      [50, 50, 50, 50, 50, 50, 50, 50],
      [10, 10, 20, 30, 30, 20, 10, 10],
      [5,  5,  10, 27, 27, 10, 5,  5],
      [0,  0,  0,  24, 24, 0,  0,  0],
      [5, -5, -10, 0,  0, -10, -5, 5],
      [5,  10, 10,-22,-22, 10, 10, 5],
      [0,  0,  0,  0,  0,  0,  0,  0]
    ],
    n: [
      [-50,-40,-30,-30,-30,-30,-40,-50],
      [-40,-20,  0,  0,  0,  0,-20,-40],
      [-30,  0, 10, 15, 15, 10,  0,-30],
      [-30,  5, 15, 20, 20, 15,  5,-30],
      [-30,  0, 15, 20, 20, 15,  0,-30],
      [-30,  5, 10, 15, 15, 10,  5,-30],
      [-40,-20,  0,  5,  5,  0,-20,-40],
      [-50,-40,-30,-30,-30,-30,-40,-50]
    ],
    b: [
      [-20,-10,-10,-10,-10,-10,-10,-20],
      [-10,  0,  0,  0,  0,  0,  0,-10],
      [-10,  0,  8, 12, 12,  8,  0,-10],
      [-10,  6,  6, 12, 12,  6,  6,-10],
      [-10,  0, 12, 12, 12, 12,  0,-10],
      [-10, 10, 10, 10, 10, 10, 10,-10],
      [-10,  6,  0,  0,  0,  0,  6,-10],
      [-20,-10,-10,-10,-10,-10,-10,-20]
    ],
    r: [
      [0,  0,  0,  0,  0,  0,  0,  0],
      [6, 12, 12, 12, 12, 12, 12,  6],
      [-5, 0,  0,  0,  0,  0,  0, -5],
      [-5, 0,  0,  0,  0,  0,  0, -5],
      [-5, 0,  0,  0,  0,  0,  0, -5],
      [-5, 0,  0,  0,  0,  0,  0, -5],
      [-5, 0,  0,  0,  0,  0,  0, -5],
      [0,  0,  2,  6,  6,  2,  0,  0]
    ],
    q: [
      [-20,-10,-10, -5, -5,-10,-10,-20],
      [-10,  0,  0,  0,  0,  0,  0,-10],
      [-10,  0,  5,  5,  5,  5,  0,-10],
      [ -5,  0,  5,  5,  5,  5,  0, -5],
      [  0,  0,  5,  5,  5,  5,  0, -5],
      [-10,  5,  5,  5,  5,  5,  0,-10],
      [-10,  0,  5,  0,  0,  0,  0,-10],
      [-20,-10,-10, -5, -5,-10,-10,-20]
    ],
    kMid: [
      [-30,-40,-40,-50,-50,-40,-40,-30],
      [-30,-40,-40,-50,-50,-40,-40,-30],
      [-30,-40,-40,-50,-50,-40,-40,-30],
      [-30,-40,-40,-50,-50,-40,-40,-30],
      [-20,-30,-30,-40,-40,-30,-30,-20],
      [-10,-20,-20,-20,-20,-20,-20,-10],
      [ 20, 20,  0,  0,  0,  0, 20, 20],
      [ 20, 32, 10,  0,  0, 10, 32, 20]
    ],
    kEnd: [
      [-50,-40,-30,-20,-20,-30,-40,-50],
      [-30,-20,-10,  0,  0,-10,-20,-30],
      [-30,-10, 20, 30, 30, 20,-10,-30],
      [-30,-10, 30, 40, 40, 30,-10,-30],
      [-30,-10, 30, 40, 40, 30,-10,-30],
      [-30,-10, 20, 30, 30, 20,-10,-30],
      [-30,-30,  0,  0,  0,  0,-30,-30],
      [-50,-30,-30,-30,-30,-30,-30,-50]
    ]
  };

  const KNIGHT_DIRS = [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]];
  const BISHOP_DIRS = [[-1,-1],[-1,1],[1,-1],[1,1]];
  const ROOK_DIRS   = [[-1,0],[1,0],[0,-1],[0,1]];
  const KING_DIRS   = [[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]];

  const STORAGE_KEYS = {
    stats: 'catur_master_stats_v1',
    prefs: 'catur_master_prefs_v1'
  };

  /* ==================== UTILITAS BIDAK & KOORDINAT ==================== */
  const colorOf = p => (!p ? null : (p === p.toUpperCase() ? 'w' : 'b'));
  const typeOf  = p => (!p ? null : p.toLowerCase());
  const opp     = c => (c === 'w' ? 'b' : 'w');
  const inBounds = (r, c) => r >= 0 && r < 8 && c >= 0 && c < 8;
  const sqName  = (r, c) => FILES[c] + (8 - r);
  const cloneBoard = b => b.map(row => row.slice());

  function createInitialState() {
    const board = [
      ['r','n','b','q','k','b','n','r'],
      ['p','p','p','p','p','p','p','p'],
      [null,null,null,null,null,null,null,null],
      [null,null,null,null,null,null,null,null],
      [null,null,null,null,null,null,null,null],
      [null,null,null,null,null,null,null,null],
      ['P','P','P','P','P','P','P','P'],
      ['R','N','B','Q','K','B','N','R']
    ];
    return {
      board,
      turn: 'w',
      castling: CASTLE_WK | CASTLE_WQ | CASTLE_BK | CASTLE_BQ,
      enPassant: null,
      kingPos: { w: 7 * 8 + 4, b: 0 * 8 + 4 }
    };
  }

  /* ==================== DETEKSI SERANGAN & SKAK ==================== */
  function isSquareAttacked(state, tr, tc, byColor) {
    const b = state.board;

    // Pion
    const pawnChar = byColor === 'w' ? 'P' : 'p';
    const pawnRow = byColor === 'w' ? tr + 1 : tr - 1;
    if (pawnRow >= 0 && pawnRow < 8) {
      if (tc > 0 && b[pawnRow][tc - 1] === pawnChar) return true;
      if (tc < 7 && b[pawnRow][tc + 1] === pawnChar) return true;
    }

    // Kuda
    const knightChar = byColor === 'w' ? 'N' : 'n';
    for (let i = 0; i < 8; i++) {
      const nr = tr + KNIGHT_DIRS[i][0];
      const nc = tc + KNIGHT_DIRS[i][1];
      if (inBounds(nr, nc) && b[nr][nc] === knightChar) return true;
    }

    // Raja
    const kingChar = byColor === 'w' ? 'K' : 'k';
    for (let i = 0; i < 8; i++) {
      const kr = tr + KING_DIRS[i][0];
      const kc = tc + KING_DIRS[i][1];
      if (inBounds(kr, kc) && b[kr][kc] === kingChar) return true;
    }

    // Diagonal (Gajah / Ratu)
    const bChar = byColor === 'w' ? 'B' : 'b';
    const qChar = byColor === 'w' ? 'Q' : 'q';
    for (let i = 0; i < 4; i++) {
      const dr = BISHOP_DIRS[i][0];
      const dc = BISHOP_DIRS[i][1];
      let r = tr + dr;
      let c = tc + dc;
      while (inBounds(r, c)) {
        const p = b[r][c];
        if (p) {
          if (p === bChar || p === qChar) return true;
          break;
        }
        r += dr;
        c += dc;
      }
    }

    // Lurus (Benteng / Ratu)
    const rChar = byColor === 'w' ? 'R' : 'r';
    for (let i = 0; i < 4; i++) {
      const dr = ROOK_DIRS[i][0];
      const dc = ROOK_DIRS[i][1];
      let r = tr + dr;
      let c = tc + dc;
      while (inBounds(r, c)) {
        const p = b[r][c];
        if (p) {
          if (p === rChar || p === qChar) return true;
          break;
        }
        r += dr;
        c += dc;
      }
    }

    return false;
  }

  function isKingInCheck(state, color) {
    const pos = state.kingPos[color];
    return isSquareAttacked(state, pos >> 3, pos & 7, opp(color));
  }

  /* ==================== APPLY / REVERT LANGKAH ==================== */
  function applyMove(state, m) {
    const b = state.board;
    const movingColor = state.turn;
    const moved = b[m.fromR][m.fromC];
    const prevCastling = state.castling;
    const prevEP = state.enPassant;
    const prevKW = state.kingPos.w;
    const prevKB = state.kingPos.b;

    let captured = b[m.toR][m.toC];
    if (m.enPassant) {
      captured = b[m.fromR][m.toC];
      b[m.fromR][m.toC] = null;
    }

    b[m.fromR][m.fromC] = null;
    b[m.toR][m.toC] = m.promo
      ? (movingColor === 'w' ? m.promo.toUpperCase() : m.promo)
      : moved;

    if (moved === 'K') state.kingPos.w = m.toR * 8 + m.toC;
    else if (moved === 'k') state.kingPos.b = m.toR * 8 + m.toC;

    if (m.castle === 'K') {
      b[m.fromR][5] = b[m.fromR][7];
      b[m.fromR][7] = null;
    } else if (m.castle === 'Q') {
      b[m.fromR][3] = b[m.fromR][0];
      b[m.fromR][0] = null;
    }

    // Perbarui hak rokade (jika raja/benteng bergerak atau benteng dimakan di pojok asal)
    let cMask = state.castling;
    if (moved === 'K') cMask &= ~(CASTLE_WK | CASTLE_WQ);
    else if (moved === 'k') cMask &= ~(CASTLE_BK | CASTLE_BQ);
    if ((m.fromR === 7 && m.fromC === 7) || (m.toR === 7 && m.toC === 7)) cMask &= ~CASTLE_WK;
    if ((m.fromR === 7 && m.fromC === 0) || (m.toR === 7 && m.toC === 0)) cMask &= ~CASTLE_WQ;
    if ((m.fromR === 0 && m.fromC === 7) || (m.toR === 0 && m.toC === 7)) cMask &= ~CASTLE_BK;
    if ((m.fromR === 0 && m.fromC === 0) || (m.toR === 0 && m.toC === 0)) cMask &= ~CASTLE_BQ;
    state.castling = cMask;

    // En passant
    if (typeOf(moved) === 'p' && Math.abs(m.toR - m.fromR) === 2) {
      state.enPassant = { r: (m.fromR + m.toR) >> 1, c: m.fromC };
    } else {
      state.enPassant = null;
    }

    state.turn = opp(movingColor);

    return { moved, captured, prevCastling, prevEP, prevKW, prevKB, prevTurn: movingColor };
  }

  function revertMove(state, m, u) {
    const b = state.board;
    state.turn = u.prevTurn;
    state.castling = u.prevCastling;
    state.enPassant = u.prevEP;
    state.kingPos.w = u.prevKW;
    state.kingPos.b = u.prevKB;

    b[m.fromR][m.fromC] = u.moved;
    if (m.enPassant) {
      b[m.toR][m.toC] = null;
      b[m.fromR][m.toC] = u.captured;
    } else {
      b[m.toR][m.toC] = u.captured;
    }

    if (m.castle === 'K') {
      b[m.fromR][7] = b[m.fromR][5];
      b[m.fromR][5] = null;
    } else if (m.castle === 'Q') {
      b[m.fromR][0] = b[m.fromR][3];
      b[m.fromR][3] = null;
    }
  }

  /* ==================== GENERATOR LANGKAH RESMI ==================== */
  function generatePseudoMoves(state) {
    const b = state.board;
    const color = state.turn;
    const enemy = opp(color);
    const moves = [];
    const ep = state.enPassant;

    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const p = b[r][c];
        if (!p || colorOf(p) !== color) continue;
        const t = typeOf(p);

        if (t === 'p') {
          const dir = color === 'w' ? -1 : 1;
          const startR = color === 'w' ? 6 : 1;
          const promoR = color === 'w' ? 0 : 7;
          const r1 = r + dir;

          if (inBounds(r1, c)) {
            if (!b[r1][c]) {
              if (r1 === promoR) {
                moves.push({ fromR: r, fromC: c, toR: r1, toC: c, promo: 'q' });
                moves.push({ fromR: r, fromC: c, toR: r1, toC: c, promo: 'r' });
                moves.push({ fromR: r, fromC: c, toR: r1, toC: c, promo: 'b' });
                moves.push({ fromR: r, fromC: c, toR: r1, toC: c, promo: 'n' });
              } else {
                moves.push({ fromR: r, fromC: c, toR: r1, toC: c });
                if (r === startR && !b[r + dir * 2][c]) {
                  moves.push({ fromR: r, fromC: c, toR: r + dir * 2, toC: c });
                }
              }
            }

            // Makan diagonal & En passant
            for (const dc of [-1, 1]) {
              const nc = c + dc;
              if (nc < 0 || nc > 7) continue;
              const target = b[r1][nc];
              if (target && colorOf(target) === enemy) {
                if (r1 === promoR) {
                  moves.push({ fromR: r, fromC: c, toR: r1, toC: nc, promo: 'q', capture: true });
                  moves.push({ fromR: r, fromC: c, toR: r1, toC: nc, promo: 'r', capture: true });
                  moves.push({ fromR: r, fromC: c, toR: r1, toC: nc, promo: 'b', capture: true });
                  moves.push({ fromR: r, fromC: c, toR: r1, toC: nc, promo: 'n', capture: true });
                } else {
                  moves.push({ fromR: r, fromC: c, toR: r1, toC: nc, capture: true });
                }
              } else if (ep && ep.r === r1 && ep.c === nc) {
                moves.push({ fromR: r, fromC: c, toR: r1, toC: nc, enPassant: true, capture: true });
              }
            }
          }
        } else if (t === 'n') {
          for (let i = 0; i < 8; i++) {
            const nr = r + KNIGHT_DIRS[i][0];
            const nc = c + KNIGHT_DIRS[i][1];
            if (!inBounds(nr, nc)) continue;
            const target = b[nr][nc];
            if (!target) moves.push({ fromR: r, fromC: c, toR: nr, toC: nc });
            else if (colorOf(target) === enemy) moves.push({ fromR: r, fromC: c, toR: nr, toC: nc, capture: true });
          }
        } else if (t === 'b' || t === 'r' || t === 'q') {
          const dirs = t === 'b' ? BISHOP_DIRS : (t === 'r' ? ROOK_DIRS : KING_DIRS);
          for (let i = 0; i < dirs.length; i++) {
            const dr = dirs[i][0];
            const dc = dirs[i][1];
            let nr = r + dr;
            let nc = c + dc;
            while (inBounds(nr, nc)) {
              const target = b[nr][nc];
              if (!target) {
                moves.push({ fromR: r, fromC: c, toR: nr, toC: nc });
              } else {
                if (colorOf(target) === enemy) {
                  moves.push({ fromR: r, fromC: c, toR: nr, toC: nc, capture: true });
                }
                break;
              }
              nr += dr;
              nc += dc;
            }
          }
        } else if (t === 'k') {
          for (let i = 0; i < 8; i++) {
            const nr = r + KING_DIRS[i][0];
            const nc = c + KING_DIRS[i][1];
            if (!inBounds(nr, nc)) continue;
            const target = b[nr][nc];
            if (!target) moves.push({ fromR: r, fromC: c, toR: nr, toC: nc });
            else if (colorOf(target) === enemy) moves.push({ fromR: r, fromC: c, toR: nr, toC: nc, capture: true });
          }

          // Rokade (pendek & panjang)
          const homeR = color === 'w' ? 7 : 0;
          if (r === homeR && c === 4 && !isSquareAttacked(state, homeR, 4, enemy)) {
            const canK = color === 'w' ? (state.castling & CASTLE_WK) : (state.castling & CASTLE_BK);
            const canQ = color === 'w' ? (state.castling & CASTLE_WQ) : (state.castling & CASTLE_BQ);
            const rookChar = color === 'w' ? 'R' : 'r';

            if (canK && b[homeR][7] === rookChar && !b[homeR][5] && !b[homeR][6]) {
              if (!isSquareAttacked(state, homeR, 5, enemy) && !isSquareAttacked(state, homeR, 6, enemy)) {
                moves.push({ fromR: homeR, fromC: 4, toR: homeR, toC: 6, castle: 'K' });
              }
            }
            if (canQ && b[homeR][0] === rookChar && !b[homeR][1] && !b[homeR][2] && !b[homeR][3]) {
              if (!isSquareAttacked(state, homeR, 3, enemy) && !isSquareAttacked(state, homeR, 2, enemy)) {
                moves.push({ fromR: homeR, fromC: 4, toR: homeR, toC: 2, castle: 'Q' });
              }
            }
          }
        }
      }
    }

    return moves;
  }

  function generateLegalMoves(state) {
    const color = state.turn;
    const pseudo = generatePseudoMoves(state);
    const legal = [];
    for (let i = 0; i < pseudo.length; i++) {
      const m = pseudo[i];
      const u = applyMove(state, m);
      if (!isKingInCheck(state, color)) legal.push(m);
      revertMove(state, m, u);
    }
    return legal;
  }

  /* ==================== DETEKSI REMIS & NOTASI SAN ==================== */
  function getPositionKey(state, legalMoves) {
    const b = state.board;
    let key = '';
    for (let r = 0; r < 8; r++) {
      let empty = 0;
      for (let c = 0; c < 8; c++) {
        const p = b[r][c];
        if (!p) empty++;
        else {
          if (empty) { key += empty; empty = 0; }
          key += p;
        }
      }
      if (empty) key += empty;
      if (r < 7) key += '/';
    }
    key += ' ' + state.turn + ' ';
    let cast = '';
    if (state.castling & CASTLE_WK) cast += 'K';
    if (state.castling & CASTLE_WQ) cast += 'Q';
    if (state.castling & CASTLE_BK) cast += 'k';
    if (state.castling & CASTLE_BQ) cast += 'q';
    key += (cast || '-') + ' ';

    // Kunci en passant hanya dibedakan bila en passant memang sah dilakukan
    const hasLegalEP = state.enPassant && legalMoves.some(m => m.enPassant);
    key += hasLegalEP ? sqName(state.enPassant.r, state.enPassant.c) : '-';
    return key;
  }

  function isInsufficientMaterial(board) {
    let wMinors = [];
    let bMinors = [];
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const p = board[r][c];
        if (!p) continue;
        const t = typeOf(p);
        if (t === 'p' || t === 'r' || t === 'q') return false;
        if (t === 'b' || t === 'n') {
          const entry = { t, sqColor: (r + c) & 1 };
          if (colorOf(p) === 'w') wMinors.push(entry);
          else bMinors.push(entry);
        }
      }
    }
    const total = wMinors.length + bMinors.length;
    if (total <= 1) return true; // K vs K, K+B vs K, K+N vs K
    if (wMinors.length === 1 && bMinors.length === 1 &&
        wMinors[0].t === 'b' && bMinors[0].t === 'b' &&
        wMinors[0].sqColor === bMinors[0].sqColor) {
      return true; // K+B vs K+B pada warna petak sama
    }
    return false;
  }

  function formatSAN(stateBefore, move, legalBefore, givesCheck, givesMate) {
    if (move.castle === 'K') return 'O-O' + (givesMate ? '#' : (givesCheck ? '+' : ''));
    if (move.castle === 'Q') return 'O-O-O' + (givesMate ? '#' : (givesCheck ? '+' : ''));

    const piece = stateBefore.board[move.fromR][move.fromC];
    const t = typeOf(piece);
    const isCapture = Boolean(move.capture || move.enPassant || stateBefore.board[move.toR][move.toC]);
    let san = '';

    if (t === 'p') {
      if (isCapture) san += FILES[move.fromC] + 'x';
    } else {
      san += t.toUpperCase();
      // Disambiguasi bila bidak sejenis juga bisa menuju petak sama
      const ambig = legalBefore.filter(other => {
        if (other.fromR === move.fromR && other.fromC === move.fromC) return false;
        if (other.toR !== move.toR || other.toC !== move.toC) return false;
        return typeOf(stateBefore.board[other.fromR][other.fromC]) === t;
      });
      if (ambig.length > 0) {
        const sameFile = ambig.some(o => o.fromC === move.fromC);
        const sameRank = ambig.some(o => o.fromR === move.fromR);
        if (!sameFile) san += FILES[move.fromC];
        else if (!sameRank) san += (8 - move.fromR);
        else san += sqName(move.fromR, move.fromC);
      }
      if (isCapture) san += 'x';
    }

    san += sqName(move.toR, move.toC);
    if (move.promo) san += '=' + move.promo.toUpperCase();
    if (givesMate) san += '#';
    else if (givesCheck) san += '+';
    return san;
  }

  function getMaterialTotals(board) {
    let w = 0;
    let b = 0;
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const p = board[r][c];
        if (!p) continue;
        const v = UI_MAT_VAL[typeOf(p)];
        if (colorOf(p) === 'w') w += v;
        else b += v;
      }
    }
    return { w, b };
  }

  /* ==================== MESIN AI (MINIMAX + ALPHA-BETA) ==================== */
  function isEndgame(board) {
    let wQ = 0, bQ = 0, wMinor = 0, bMinor = 0;
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const p = board[r][c];
        if (!p) continue;
        const t = typeOf(p);
        if (t === 'q') { if (p === 'Q') wQ++; else bQ++; }
        else if (t === 'r' || t === 'b' || t === 'n') {
          if (colorOf(p) === 'w') wMinor++; else bMinor++;
        }
      }
    }
    return (wQ === 0 && bQ === 0) || (wQ <= 1 && bQ <= 1 && wMinor <= 1 && bMinor <= 1);
  }

  function evaluateState(state) {
    const b = state.board;
    const endgame = isEndgame(b);
    let score = 0;

    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const p = b[r][c];
        if (!p) continue;
        const isW = p === p.toUpperCase();
        const t = p.toLowerCase();
        const pstRow = isW ? r : 7 - r;
        let posScore = 0;

        if (t === 'k') {
          posScore = endgame ? PST.kEnd[pstRow][c] : PST.kMid[pstRow][c];
        } else {
          posScore = PST[t][pstRow][c];
        }

        const val = PIECE_VAL[t] + posScore;
        score += isW ? val : -val;
      }
    }

    return state.turn === 'w' ? score : -score;
  }

  function orderMoves(state, moves) {
    const b = state.board;
    return moves.sort((a, m2) => moveScoreHint(b, m2) - moveScoreHint(b, a));
  }

  function moveScoreHint(b, m) {
    let s = 0;
    const mover = b[m.fromR][m.fromC];
    const victim = m.enPassant ? 'p' : b[m.toR][m.toC];
    if (victim) s += 10000 + PIECE_VAL[typeOf(victim)] * 10 - PIECE_VAL[typeOf(mover)];
    if (m.promo) s += 8000 + PIECE_VAL[m.promo];
    if (m.castle) s += 300;
    // Bonus petak tengah ringan untuk ordering
    const centerDist = Math.abs(m.toR - 3.5) + Math.abs(m.toC - 3.5);
    s += (7 - centerDist) * 2;
    return s;
  }

  function negamax(state, depth, alpha, beta, ctx) {
    ctx.nodes++;
    if ((ctx.nodes & 511) === 0 && performance.now() >= ctx.deadline) {
      ctx.aborted = true;
      return 0;
    }

    const moves = generateLegalMoves(state);
    if (moves.length === 0) {
      if (isKingInCheck(state, state.turn)) return -(MATE_SCORE + depth);
      return 0; // Pat / stalemate
    }

    if (depth === 0) {
      return evaluateState(state);
    }

    orderMoves(state, moves);
    let best = -Infinity;

    for (let i = 0; i < moves.length; i++) {
      const m = moves[i];
      const u = applyMove(state, m);
      const val = -negamax(state, depth - 1, -beta, -alpha, ctx);
      revertMove(state, m, u);

      if (ctx.aborted) return 0;
      if (val > best) best = val;
      if (val > alpha) alpha = val;
      if (alpha >= beta) break;
    }

    return best;
  }

  function chooseAIMove(gameState, diff) {
    const state = {
      board: cloneBoard(gameState.board),
      turn: gameState.turn,
      castling: gameState.castling,
      enPassant: gameState.enPassant ? { ...gameState.enPassant } : null,
      kingPos: { w: gameState.kingPos.w, b: gameState.kingPos.b }
    };

    const rootMoves = generateLegalMoves(state);
    if (rootMoves.length === 0) return null;
    if (rootMoves.length === 1) return rootMoves[0];

    // Acak urutan awal agar skor seri tidak selalu memilih langkah yang sama
    for (let i = rootMoves.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [rootMoves[i], rootMoves[j]] = [rootMoves[j], rootMoves[i]];
    }

    // Mode Mudah: kadang bergerak acak, selebihnya depth 1
    if (diff === 'easy' && Math.random() < 0.45) {
      return rootMoves[Math.floor(Math.random() * rootMoves.length)];
    }

    const maxDepth = diff === 'easy' ? 1 : (diff === 'medium' ? 2 : 3);
    const ctx = {
      deadline: performance.now() + 900, // Batas aman di bawah 1 detik
      nodes: 0,
      aborted: false
    };

    orderMoves(state, rootMoves);
    let bestMove = rootMoves[0];

    for (let depth = 1; depth <= maxDepth; depth++) {
      let currentBest = rootMoves[0];
      let currentBestScore = -Infinity;
      let alpha = -Infinity;
      const beta = Infinity;

      for (let i = 0; i < rootMoves.length; i++) {
        const m = rootMoves[i];
        const u = applyMove(state, m);
        const val = -negamax(state, depth - 1, -beta, -alpha, ctx);
        revertMove(state, m, u);

        if (ctx.aborted) break;

        if (val > currentBestScore) {
          currentBestScore = val;
          currentBest = m;
        }
        if (val > alpha) alpha = val;
      }

      if (!ctx.aborted) {
        bestMove = currentBest;
        // Letakkan langkah terbaik di indeks 0 untuk iterative deepening berikutnya
        const idx = rootMoves.indexOf(bestMove);
        if (idx > 0) {
          rootMoves.splice(idx, 1);
          rootMoves.unshift(bestMove);
        }
        if (currentBestScore >= MATE_SCORE - 10) break;
      } else {
        break;
      }
    }

    return bestMove;
  }

  /* ==================== EFEK SUARA (WEB AUDIO API) ==================== */
  const SoundFX = (() => {
    let ctx = null;
    let enabled = true;

    function ensure() {
      if (!enabled) return null;
      if (!ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        ctx = new AC();
      }
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      return ctx;
    }

    function tone(freq, endFreq, dur, type, gainVal, delay = 0) {
      const c = ensure();
      if (!c) return;
      const t0 = c.currentTime + delay;
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t0);
      if (endFreq !== freq) osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), t0 + dur);
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.linearRampToValueAtTime(gainVal, t0 + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(t0);
      osc.stop(t0 + dur + 0.02);
    }

    function woodTap(freq, gainVal, delay = 0) {
      tone(freq, freq * 0.45, 0.075, 'triangle', gainVal, delay);
      tone(freq * 1.6, freq * 0.7, 0.04, 'sine', gainVal * 0.4, delay);
    }

    return {
      setEnabled(v) { enabled = Boolean(v); },
      isEnabled() { return enabled; },
      unlock() { ensure(); },
      move() { woodTap(260, 0.16); },
      capture() {
        woodTap(195, 0.24, 0);
        woodTap(380, 0.12, 0.025);
      },
      castle() {
        woodTap(250, 0.16, 0);
        woodTap(290, 0.16, 0.11);
      },
      check() {
        tone(587.33, 587.33, 0.11, 'triangle', 0.16, 0);
        tone(880, 880, 0.18, 'triangle', 0.18, 0.1);
      },
      promote() {
        [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
          tone(f, f, 0.14, 'sine', 0.12, idx * 0.065);
        });
      },
      win() {
        [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
          tone(f, f, 0.28, 'triangle', 0.15, idx * 0.09);
        });
      },
      lose() {
        [392, 369.99, 349.23, 293.66].forEach((f, idx) => {
          tone(f, f * 0.96, 0.24, 'triangle', 0.13, idx * 0.11);
        });
      },
      draw() {
        tone(440, 440, 0.18, 'sine', 0.12, 0);
        tone(523.25, 523.25, 0.22, 'sine', 0.12, 0.14);
      }
    };
  })();

  /* ==================== PENYIMPANAN LOKAL ==================== */
  function loadJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return fallback;
      return { ...fallback, ...JSON.parse(raw) };
    } catch {
      return fallback;
    }
  }

  function saveJSON(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Abaikan jika penyimpanan dibatasi browser
    }
  }

  const defaultStats = { total: 0, win: 0, lose: 0, draw: 0 };
  const defaultPrefs = { theme: 'dark', boardTheme: 'wood', sound: true };

  let stats = loadJSON(STORAGE_KEYS.stats, defaultStats);
  let prefs = loadJSON(STORAGE_KEYS.prefs, defaultPrefs);

  /* ==================== STATUS APLIKASI & PERMAINAN ==================== */
  const config = {
    mode: 'ai',          // 'ai' | 'pvp'
    humanColor: 'w',     // 'w' | 'b'
    difficulty: 'medium',// 'easy' | 'medium' | 'hard'
    timeControl: 300,    // 0 | 180 | 300 | 600
    autoRotate: false
  };

  let state = createInitialState();
  let legalMoves = [];
  let selectedSq = null;      // { r, c } | null
  let lastMove = null;        // { fromR, fromC, toR, toC } | null
  let history = [];           // Daftar snapshot sebelum langkah + san + posKey
  let posKeys = [];           // Kunci posisi dari awal permainan
  let capturedBy = { w: [], b: [] };
  let boardFlipped = false;
  let gameOver = false;
  let gameEndInfo = null;     // { title, reason, winner, icon }
  let statsRecorded = false;
  let aiThinking = false;
  let aiTimeoutId = null;
  let gameToken = 0;          // Mencegah ghost move AI setelah reset/undo
  let pendingPromo = null;    // { candidates }
  let clocks = { w: 300000, b: 300000 };
  let clockInterval = null;
  let lastTick = 0;
  let activeGhosts = [];
  let animTimers = [];
  let confirmCallback = null;
  let confirmCancelCallback = null;
  let toastTimer = null;
  let inGameScreen = false;

  /* ==================== REFERENSI DOM ==================== */
  const $ = id => document.getElementById(id);

  const elStartScreen   = $('start-screen');
  const elGameScreen    = $('game-screen');
  const elAiOptions     = $('ai-options');
  const elMenuRotate    = $('chk-menu-rotate');
  const elRotateHint    = $('rotate-hint');
  const elBoard         = $('board');
  const elCheckBanner   = $('check-banner');
  const elMoveList      = $('move-list');
  const elMoveCount     = $('move-count-badge');
  const elTurnChip      = $('turn-indicator');
  const elTurnLabel     = $('turn-label');
  const elStatusBadge   = $('status-badge');
  const elAiThinking    = $('ai-thinking');
  const elHeaderBadge   = $('header-mode-badge');
  const elTimeSelect    = $('select-time-control');

  const elTopStrip      = $('player-top');
  const elBottomStrip   = $('player-bottom');
  const elDotTop        = $('dot-top');
  const elDotBottom     = $('dot-bottom');
  const elNameTop       = $('name-top');
  const elNameBottom    = $('name-bottom');
  const elAdvTop        = $('adv-top');
  const elAdvBottom     = $('adv-bottom');
  const elCapTop        = $('captured-top');
  const elCapBottom     = $('captured-bottom');
  const elClockTop      = $('clock-top');
  const elClockBottom   = $('clock-bottom');

  const btnUndo         = $('btn-undo');
  const btnFlipBoard    = $('btn-flip-board');
  const btnOfferDraw    = $('btn-offer-draw');
  const btnResign       = $('btn-resign');
  const btnSoundPanel   = $('btn-sound-panel');
  const btnSoundHeader  = $('btn-sound-toggle');
  const btnSoundMenu    = $('btn-menu-sound');
  const btnDarkHeader   = $('btn-dark-toggle');
  const btnDarkMenu     = $('btn-menu-theme');

  const elPromoModal    = $('promotion-modal');
  const elPromoChoices  = $('promo-choices');
  const elConfirmModal  = $('confirm-modal');
  const elConfirmTitle  = $('confirm-title');
  const elConfirmMsg    = $('confirm-message');
  const elConfirmOk     = $('btn-confirm-ok');
  const elConfirmCancel = $('btn-confirm-cancel');
  const elGameOverModal = $('gameover-modal');
  const elHowToModal    = $('howto-modal');
  const elToast         = $('toast');

  /* ==================== TEMA, SUARA & TOAST ==================== */
  function applyPrefs() {
    document.documentElement.setAttribute('data-theme', prefs.theme);
    document.documentElement.setAttribute('data-board', prefs.boardTheme);
    SoundFX.setEnabled(prefs.sound);

    const soundIcon = prefs.sound ? '🔊' : '🔇';
    btnSoundMenu.textContent = soundIcon;
    btnSoundHeader.textContent = soundIcon;
    btnSoundPanel.textContent = `Suara: ${prefs.sound ? 'ON' : 'OFF'}`;

    const themeIcon = prefs.theme === 'dark' ? '☀️' : '🌙';
    btnDarkMenu.textContent = themeIcon;
    btnDarkHeader.textContent = themeIcon;

    document.querySelectorAll('[data-board-theme]').forEach(el => {
      el.classList.toggle('active', el.dataset.boardTheme === prefs.boardTheme);
    });
  }

  function showToast(msg, ms = 2400) {
    clearTimeout(toastTimer);
    elToast.textContent = msg;
    elToast.classList.remove('hidden');
    toastTimer = setTimeout(() => elToast.classList.add('hidden'), ms);
  }

  function renderStats() {
    $('m-stat-total').textContent = stats.total;
    $('m-stat-win').textContent   = stats.win;
    $('m-stat-lose').textContent  = stats.lose;
    $('m-stat-draw').textContent  = stats.draw;

    $('p-stat-total').textContent = stats.total;
    $('p-stat-win').textContent   = stats.win;
    $('p-stat-lose').textContent  = stats.lose;
    $('p-stat-draw').textContent  = stats.draw;

    $('g-stat-total').textContent = stats.total;
    $('g-stat-win').textContent   = stats.win;
    $('g-stat-lose').textContent  = stats.lose;
    $('g-stat-draw').textContent  = stats.draw;
  }

  /* ==================== PENGELOLAAN WAKTU ==================== */
  function formatClock(ms) {
    if (config.timeControl === 0) return '∞';
    const totalSec = Math.max(0, Math.ceil(ms / 1000));
    const m = Math.floor(totalSec / 60);
    const s = totalSec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  function isClockPaused() {
    return !inGameScreen || gameOver || config.timeControl === 0 ||
      !elHowToModal.classList.contains('hidden') ||
      !elConfirmModal.classList.contains('hidden');
  }

  function startClockLoop() {
    stopClockLoop();
    lastTick = Date.now();
    if (config.timeControl === 0) return;

    clockInterval = setInterval(() => {
      const now = Date.now();
      const delta = now - lastTick;
      lastTick = now;
      if (isClockPaused()) return;

      clocks[state.turn] = Math.max(0, clocks[state.turn] - delta);
      updateClockUI();

      if (clocks[state.turn] <= 0) {
        const loser = state.turn;
        const winner = opp(loser);
        endGame(winner, 'Waktu Habis');
      }
    }, 100);
  }

  function stopClockLoop() {
    if (clockInterval) {
      clearInterval(clockInterval);
      clockInterval = null;
    }
  }

  function updateClockUI() {
    const topColor = boardFlipped ? 'b' : 'w';
    const botColor = opp(topColor);
    const running = inGameScreen && !gameOver && config.timeControl > 0;

    elClockTop.textContent = formatClock(clocks[topColor]);
    elClockBottom.textContent = formatClock(clocks[botColor]);

    elClockTop.classList.toggle('running', running && state.turn === topColor);
    elClockBottom.classList.toggle('running', running && state.turn === botColor);

    elClockTop.classList.toggle('low-time', running && clocks[topColor] <= 20000);
    elClockBottom.classList.toggle('low-time', running && clocks[botColor] <= 20000);
  }

  /* ==================== ANIMASI PERPINDAHAN BIDAK ==================== */
  function clearAnimations() {
    animTimers.forEach(id => clearTimeout(id));
    animTimers = [];
    activeGhosts.forEach(g => g.remove());
    activeGhosts = [];
  }

  function captureRects(move) {
    const items = [];
    const pairs = [[move.fromR, move.fromC, move.toR, move.toC]];
    if (move.castle === 'K') pairs.push([move.fromR, 7, move.fromR, 5]);
    if (move.castle === 'Q') pairs.push([move.fromR, 0, move.fromR, 3]);

    for (const [fr, fc, tr, tc] of pairs) {
      const fromSq = elBoard.querySelector(`.square[data-r="${fr}"][data-c="${fc}"]`);
      const toSq   = elBoard.querySelector(`.square[data-r="${tr}"][data-c="${tc}"]`);
      if (!fromSq || !toSq) continue;
      const pieceChar = state.board[fr][fc];
      if (!pieceChar) continue;
      items.push({
        fromRect: fromSq.getBoundingClientRect(),
        toRect: toSq.getBoundingClientRect(),
        toR: tr,
        toC: tc,
        pieceChar
      });
    }
    return items;
  }

  function playSlideAnimations(items, onDone) {
    clearAnimations();
    if (!items.length) {
      if (onDone) onDone();
      return;
    }

    const hiddenEls = [];
    items.forEach(item => {
      const destPieceEl = elBoard.querySelector(`.square[data-r="${item.toR}"][data-c="${item.toC}"] .piece`);
      if (destPieceEl) {
        destPieceEl.classList.add('piece-hidden');
        hiddenEls.push(destPieceEl);
      }

      const ghost = document.createElement('div');
      const isW = colorOf(item.pieceChar) === 'w';
      ghost.className = `piece piece-ghost ${isW ? 'white' : 'black'}`;
      ghost.textContent = GLYPHS[typeOf(item.pieceChar)];
      ghost.style.left = `${item.fromRect.left}px`;
      ghost.style.top = `${item.fromRect.top}px`;
      ghost.style.width = `${item.fromRect.width}px`;
      ghost.style.height = `${item.fromRect.height}px`;
      ghost.style.transform = 'translate(0px, 0px)';
      document.body.appendChild(ghost);
      activeGhosts.push(ghost);

      const dx = item.toRect.left - item.fromRect.left;
      const dy = item.toRect.top - item.fromRect.top;
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          ghost.style.transform = `translate(${dx}px, ${dy}px)`;
        });
      });
    });

    const t = setTimeout(() => {
      hiddenEls.forEach(el => el.classList.remove('piece-hidden'));
      activeGhosts.forEach(g => g.remove());
      activeGhosts = [];
      if (onDone) onDone();
    }, 210);
    animTimers.push(t);
  }

  /* ==================== RENDER PAPAN & PANEL ==================== */
  function renderBoard() {
    elBoard.innerHTML = '';
    const checkNow = isKingInCheck(state, state.turn);
    const kingPos = state.kingPos[state.turn];
    const kingR = kingPos >> 3;
    const kingC = kingPos & 7;

    const targetMap = new Map();
    if (selectedSq) {
      for (const m of legalMoves) {
        if (m.fromR === selectedSq.r && m.fromC === selectedSq.c) {
          const key = `${m.toR},${m.toC}`;
          const isCap = Boolean(m.capture || m.enPassant || state.board[m.toR][m.toC]);
          targetMap.set(key, isCap);
        }
      }
    }

    for (let dr = 0; dr < 8; dr++) {
      for (let dc = 0; dc < 8; dc++) {
        const r = boardFlipped ? 7 - dr : dr;
        const c = boardFlipped ? 7 - dc : dc;

        const sq = document.createElement('div');
        sq.className = 'square ' + (((r + c) & 1) === 0 ? 'light' : 'dark');
        sq.dataset.r = r;
        sq.dataset.c = c;
        sq.setAttribute('role', 'gridcell');
        sq.setAttribute('aria-label', sqName(r, c));

        if (lastMove && ((lastMove.fromR === r && lastMove.fromC === c) || (lastMove.toR === r && lastMove.toC === c))) {
          sq.classList.add('last-move');
        }
        if (selectedSq && selectedSq.r === r && selectedSq.c === c) {
          sq.classList.add('selected');
        }
        if (checkNow && r === kingR && c === kingC) {
          sq.classList.add('in-check');
        }

        const tKey = `${r},${c}`;
        if (targetMap.has(tKey)) {
          sq.classList.add(targetMap.get(tKey) ? 'legal-capture' : 'legal-move');
        }

        // Koordinat 1-8 & a-h di pinggir papan
        if (dc === 0) {
          const rankEl = document.createElement('span');
          rankEl.className = 'coord coord-rank';
          rankEl.textContent = String(8 - r);
          sq.appendChild(rankEl);
        }
        if (dr === 7) {
          const fileEl = document.createElement('span');
          fileEl.className = 'coord coord-file';
          fileEl.textContent = FILES[c];
          sq.appendChild(fileEl);
        }

        const p = state.board[r][c];
        if (p) {
          const pe = document.createElement('span');
          pe.className = 'piece ' + (colorOf(p) === 'w' ? 'white' : 'black');
          pe.textContent = GLYPHS[typeOf(p)];
          sq.appendChild(pe);
        }

        elBoard.appendChild(sq);
      }
    }

    elCheckBanner.classList.toggle('hidden', !(checkNow && !gameOver));
  }

  function diffLabel(d) {
    return d === 'easy' ? 'Mudah' : (d === 'medium' ? 'Sedang' : 'Sulit');
  }

  function renderCapturedTray(container, list, capturedPieceColor) {
    const sorted = list.slice().sort((a, b) => CAPTURE_ORDER[a] - CAPTURE_ORDER[b]);
    container.innerHTML = sorted
      .map(t => `<span class="glyph-${capturedPieceColor}">${GLYPHS[t]}</span>`)
      .join('');
  }

  function renderPlayerStrips() {
    const topColor = boardFlipped ? 'b' : 'w';
    const botColor = opp(topColor);
    const mats = getMaterialTotals(state.board);

    const nameFor = c => {
      if (config.mode === 'pvp') return c === 'w' ? 'Pemain Putih' : 'Pemain Hitam';
      return c === config.humanColor
        ? `Anda (${c === 'w' ? 'Putih' : 'Hitam'})`
        : `Komputer (${diffLabel(config.difficulty)})`;
    };

    elDotTop.className = `player-dot ${topColor}`;
    elDotBottom.className = `player-dot ${botColor}`;
    elNameTop.textContent = nameFor(topColor);
    elNameBottom.textContent = nameFor(botColor);

    renderCapturedTray(elCapTop, capturedBy[topColor], opp(topColor));
    renderCapturedTray(elCapBottom, capturedBy[botColor], opp(botColor));

    const diffTop = mats[topColor] - mats[botColor];
    const diffBot = mats[botColor] - mats[topColor];

    elAdvTop.textContent = `+${diffTop}`;
    elAdvTop.classList.toggle('hidden', diffTop <= 0);
    elAdvBottom.textContent = `+${diffBot}`;
    elAdvBottom.classList.toggle('hidden', diffBot <= 0);

    elTopStrip.classList.toggle('active-turn', !gameOver && state.turn === topColor);
    elBottomStrip.classList.toggle('active-turn', !gameOver && state.turn === botColor);

    updateClockUI();
  }

  function renderMoveHistory() {
    const fullMoves = Math.ceil(history.length / 2);
    elMoveCount.textContent = `${fullMoves} langkah`;

    if (history.length === 0) {
      elMoveList.innerHTML = '<div class="empty-history">Belum ada langkah</div>';
      return;
    }

    let html = '';
    for (let i = 0; i < history.length; i += 2) {
      const moveNo = (i >> 1) + 1;
      const wSan = history[i].san;
      const bSan = history[i + 1] ? history[i + 1].san : '';
      const wLatest = i === history.length - 1 ? ' latest' : '';
      const bLatest = i + 1 === history.length - 1 ? ' latest' : '';

      html += `<div class="move-row">
        <span class="move-num">${moveNo}.</span>
        <span class="move-san${wLatest}">${wSan}</span>
        <span class="move-san${bLatest}">${bSan}</span>
      </div>`;
    }

    elMoveList.innerHTML = html;
    elMoveList.scrollTop = elMoveList.scrollHeight;
  }

  function renderStatusAndControls() {
    const checkNow = isKingInCheck(state, state.turn);
    elTurnChip.className = `turn-chip ${state.turn === 'w' ? 'white' : 'black'}`;
    elTurnLabel.textContent = gameOver
      ? 'Permainan Selesai'
      : `Giliran ${state.turn === 'w' ? 'Putih' : 'Hitam'}`;

    elStatusBadge.className = 'status-badge';
    if (gameOver && gameEndInfo) {
      elStatusBadge.textContent = `${gameEndInfo.title} · ${gameEndInfo.reason}`;
      elStatusBadge.classList.add('status-end');
    } else if (checkNow) {
      elStatusBadge.textContent = 'SKAK! Selamatkan Raja Anda';
      elStatusBadge.classList.add('status-check');
    } else {
      elStatusBadge.textContent = 'Permainan berjalan';
    }

    elAiThinking.classList.toggle('hidden', !(aiThinking && !gameOver));

    elHeaderBadge.textContent = config.mode === 'ai'
      ? `vs Komputer (${diffLabel(config.difficulty)})`
      : '2 Pemain';

    // Status tombol Undo
    const canUndo = !gameOver && !pendingPromo && (
      config.mode === 'pvp'
        ? history.length >= 1
        : (aiThinking ? history.length >= 1 : history.length >= 2)
    );
    btnUndo.disabled = !canUndo;
    btnResign.disabled = gameOver || Boolean(pendingPromo);

    // Tawaran Remis hanya aktif di mode 2 pemain
    btnOfferDraw.classList.toggle('hidden', config.mode !== 'pvp');
    btnOfferDraw.disabled = gameOver || history.length < 1 || Boolean(pendingPromo);

    // Putar papan label
    if (config.mode === 'pvp') {
      btnFlipBoard.textContent = config.autoRotate ? 'Putar Auto: ON' : 'Putar Auto: OFF';
      btnFlipBoard.classList.toggle('active-toggle', config.autoRotate);
    } else {
      btnFlipBoard.textContent = 'Putar Papan';
      btnFlipBoard.classList.toggle('active-toggle', boardFlipped !== (config.humanColor === 'b'));
    }

    elTimeSelect.value = String(config.timeControl);
  }

  function renderAll() {
    renderBoard();
    renderPlayerStrips();
    renderMoveHistory();
    renderStatusAndControls();
  }

  /* ==================== ALUR PERMAINAN ==================== */
  function startNewGame() {
    gameToken++;
    clearTimeout(aiTimeoutId);
    aiTimeoutId = null;
    aiThinking = false;
    pendingPromo = null;
    clearAnimations();

    state = createInitialState();
    legalMoves = generateLegalMoves(state);
    selectedSq = null;
    lastMove = null;
    history = [];
    posKeys = [getPositionKey(state, legalMoves)];
    capturedBy = { w: [], b: [] };
    gameOver = false;
    gameEndInfo = null;
    statsRecorded = false;
    clocks = {
      w: config.timeControl * 1000,
      b: config.timeControl * 1000
    };

    if (config.mode === 'ai') {
      boardFlipped = config.humanColor === 'b';
    } else {
      boardFlipped = false;
    }

    hideAllModals();
    elStartScreen.classList.add('hidden');
    elGameScreen.classList.remove('hidden');
    inGameScreen = true;

    renderAll();
    startClockLoop();
    maybeScheduleAI();
  }

  function backToMenu() {
    gameToken++;
    clearTimeout(aiTimeoutId);
    aiTimeoutId = null;
    aiThinking = false;
    pendingPromo = null;
    clearAnimations();
    stopClockLoop();
    hideAllModals();

    inGameScreen = false;
    elGameScreen.classList.add('hidden');
    elStartScreen.classList.remove('hidden');
    renderStats();
  }

  function hideAllModals() {
    elPromoModal.classList.add('hidden');
    elConfirmModal.classList.add('hidden');
    elGameOverModal.classList.add('hidden');
    elHowToModal.classList.add('hidden');
    confirmCallback = null;
    confirmCancelCallback = null;
  }

  function countKey(key) {
    let cnt = 0;
    for (let i = 0; i < posKeys.length; i++) {
      if (posKeys[i] === key) cnt++;
    }
    return cnt;
  }

  function commitMove(move) {
    const movingColor = state.turn;
    const isCastle = Boolean(move.castle);
    const isPromo = Boolean(move.promo);
    const slideData = captureRects(move);

    const snapshot = {
      board: cloneBoard(state.board),
      turn: state.turn,
      castling: state.castling,
      enPassant: state.enPassant ? { ...state.enPassant } : null,
      kingPos: { w: state.kingPos.w, b: state.kingPos.b },
      lastMove: lastMove ? { ...lastMove } : null,
      capturedBy: { w: capturedBy.w.slice(), b: capturedBy.b.slice() },
      clocks: { w: clocks.w, b: clocks.b }
    };

    const stateBeforeForSAN = {
      board: snapshot.board,
      turn: snapshot.turn
    };

    const undo = applyMove(state, move);
    const isCapture = Boolean(undo.captured);
    if (undo.captured) {
      capturedBy[movingColor].push(typeOf(undo.captured));
    }

    lastMove = { fromR: move.fromR, fromC: move.fromC, toR: move.toR, toC: move.toC };
    selectedSq = null;

    const nextMoves = generateLegalMoves(state);
    const inCheckNext = isKingInCheck(state, state.turn);
    const isMate = nextMoves.length === 0 && inCheckNext;
    const san = formatSAN(stateBeforeForSAN, move, legalMoves, inCheckNext, isMate);

    legalMoves = nextMoves;
    const posKey = getPositionKey(state, nextMoves);
    posKeys.push(posKey);
    history.push({ snapshot, san, posKey });

    // Evaluasi status akhir permainan
    let finished = false;
    let endWinner = null;
    let endReason = '';

    if (isMate) {
      finished = true;
      endWinner = movingColor;
      endReason = 'Skakmat';
    } else if (nextMoves.length === 0) {
      finished = true;
      endWinner = 'draw';
      endReason = 'Stalemate (Pat)';
    } else if (isInsufficientMaterial(state.board)) {
      finished = true;
      endWinner = 'draw';
      endReason = 'Bidak Tidak Cukup';
    } else if (countKey(posKey) >= 3) {
      finished = true;
      endWinner = 'draw';
      endReason = 'Pengulangan Posisi 3 Kali';
    }

    // Efek suara
    if (finished) {
      // Suara akhir dipanggil di endGame agar tidak bertumpuk
      if (isPromo) SoundFX.promote();
    } else if (inCheckNext) {
      SoundFX.check();
    } else if (isCastle) {
      SoundFX.castle();
    } else if (isPromo) {
      SoundFX.promote();
    } else if (isCapture) {
      SoundFX.capture();
    } else {
      SoundFX.move();
    }

    renderAll();

    playSlideAnimations(slideData, () => {
      if (finished) {
        endGame(endWinner, endReason);
        return;
      }

      // Putar papan otomatis di mode 2 pemain setelah animasi selesai
      if (config.mode === 'pvp' && config.autoRotate && !gameOver) {
        boardFlipped = state.turn === 'b';
        renderBoard();
        renderPlayerStrips();
      } else {
        maybeScheduleAI();
      }
    });
  }

  function endGame(winner, reason) {
    if (gameOver) return;
    gameOver = true;
    aiThinking = false;
    gameToken++;
    clearTimeout(aiTimeoutId);
    stopClockLoop();

    let title = 'PERMAINAN REMIS';
    let icon = '🤝';
    let isWinSound = false;
    let isLoseSound = false;

    if (winner === 'draw') {
      title = 'PERMAINAN REMIS';
      icon = '🤝';
    } else if (config.mode === 'ai') {
      if (winner === config.humanColor) {
        title = 'ANDA MENANG!';
        icon = '🏆';
        isWinSound = true;
      } else {
        title = 'ANDA KALAH';
        icon = '😔';
        isLoseSound = true;
      }
    } else {
      title = winner === 'w' ? 'PUTIH MENANG!' : 'HITAM MENANG!';
      icon = '🏆';
      isWinSound = true;
    }

    gameEndInfo = { title, reason, winner, icon };

    // Simpan statistik khusus lawan komputer (hanya sekali per game)
    if (config.mode === 'ai' && !statsRecorded) {
      statsRecorded = true;
      stats.total += 1;
      if (winner === 'draw') stats.draw += 1;
      else if (winner === config.humanColor) stats.win += 1;
      else stats.lose += 1;
      saveJSON(STORAGE_KEYS.stats, stats);
      renderStats();
    }

    if (winner === 'draw') SoundFX.draw();
    else if (isWinSound) SoundFX.win();
    else if (isLoseSound) SoundFX.lose();

    renderAll();

    // Tampilkan modal akhir permainan
    $('gameover-icon').textContent = icon;
    $('gameover-title').textContent = title;
    $('gameover-reason').textContent = reason;
    const fullMoves = Math.ceil(history.length / 2);
    $('gameover-moves').textContent = `${fullMoves} langkah (${history.length} giliran)`;
    $('gameover-mode').textContent = config.mode === 'ai'
      ? `vs AI (${diffLabel(config.difficulty)})`
      : '2 Pemain';
    $('gameover-stats').classList.toggle('hidden', config.mode !== 'ai');

    elGameOverModal.classList.remove('hidden');
  }

  function maybeScheduleAI() {
    if (gameOver || config.mode !== 'ai' || state.turn === config.humanColor) return;

    const myToken = gameToken;
    aiThinking = true;
    renderStatusAndControls();

    // Jeda singkat agar UI sempat menampilkan indikator "Komputer sedang berpikir..."
    aiTimeoutId = setTimeout(() => {
      if (myToken !== gameToken || gameOver) return;
      const move = chooseAIMove(state, config.difficulty);
      if (myToken !== gameToken || gameOver) return;
      aiThinking = false;
      aiTimeoutId = null;

      if (move) {
        commitMove(move);
      } else {
        renderStatusAndControls();
      }
    }, 80);
  }

  function undoMoves() {
    if (gameOver || pendingPromo) return;

    let steps = 1;
    if (config.mode === 'ai') {
      if (aiThinking) {
        gameToken++;
        clearTimeout(aiTimeoutId);
        aiTimeoutId = null;
        aiThinking = false;
        steps = 1;
      } else {
        steps = 2;
      }
    }

    if (history.length < steps) return;

    clearAnimations();
    selectedSq = null;

    let restored = null;
    for (let i = 0; i < steps; i++) {
      const item = history.pop();
      posKeys.pop();
      restored = item.snapshot;
    }

    state = {
      board: cloneBoard(restored.board),
      turn: restored.turn,
      castling: restored.castling,
      enPassant: restored.enPassant ? { ...restored.enPassant } : null,
      kingPos: { w: restored.kingPos.w, b: restored.kingPos.b }
    };
    lastMove = restored.lastMove ? { ...restored.lastMove } : null;
    capturedBy = {
      w: restored.capturedBy.w.slice(),
      b: restored.capturedBy.b.slice()
    };
    clocks = { w: restored.clocks.w, b: restored.clocks.b };
    legalMoves = generateLegalMoves(state);

    if (config.mode === 'pvp' && config.autoRotate) {
      boardFlipped = state.turn === 'b';
    }

    renderAll();
    showToast(steps === 2 ? 'Mundur 2 langkah' : 'Mundur 1 langkah', 1500);
  }

  /* ==================== MODAL PROMOSI & KONFIRMASI ==================== */
  function openPromotionModal(candidates) {
    pendingPromo = { candidates };
    const color = state.turn;
    const order = ['q', 'r', 'b', 'n'];
    elPromoChoices.innerHTML = '';

    for (const t of order) {
      const move = candidates.find(m => m.promo === t);
      if (!move) continue;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'promo-btn';
      btn.innerHTML = `
        <span class="promo-glyph glyph-${color}">${GLYPHS[t]}</span>
        <span class="promo-label">${PIECE_NAMES_ID[t]}</span>
      `;
      btn.addEventListener('click', () => {
        elPromoModal.classList.add('hidden');
        pendingPromo = null;
        commitMove(move);
      });
      elPromoChoices.appendChild(btn);
    }

    elPromoModal.classList.remove('hidden');
    renderStatusAndControls();
  }

  function openConfirm(title, message, okLabel, cancelLabel, onOk, onCancel) {
    elConfirmTitle.textContent = title;
    elConfirmMsg.textContent = message;
    elConfirmOk.textContent = okLabel || 'Ya';
    elConfirmCancel.textContent = cancelLabel || 'Batal';
    confirmCallback = onOk || null;
    confirmCancelCallback = onCancel || null;
    elConfirmModal.classList.remove('hidden');
    lastTick = Date.now();
  }

  /* ==================== INTERAKSI PAPAN ==================== */
  function handleSquareClick(r, c) {
    SoundFX.unlock();
    if (gameOver || aiThinking || pendingPromo) return;
    if (config.mode === 'ai' && state.turn !== config.humanColor) return;

    const clickedPiece = state.board[r][c];
    const clickedColor = colorOf(clickedPiece);

    if (selectedSq) {
      // Cari apakah kotak tujuan termasuk langkah sah
      const matching = legalMoves.filter(m =>
        m.fromR === selectedSq.r && m.fromC === selectedSq.c &&
        m.toR === r && m.toC === c
      );

      if (matching.length > 0) {
        if (matching.length > 1 || matching[0].promo) {
          openPromotionModal(matching);
        } else {
          commitMove(matching[0]);
        }
        return;
      }
    }

    // Jika klik bidak sendiri yang sedang giliran
    if (clickedPiece && clickedColor === state.turn) {
      if (selectedSq && selectedSq.r === r && selectedSq.c === c) {
        selectedSq = null;
      } else {
        selectedSq = { r, c };
      }
      renderBoard();
    } else {
      selectedSq = null;
      renderBoard();
    }
  }

  /* ==================== DIAGRAM MINI CARA BERMAIN ==================== */
  function buildHowToDiagrams() {
    const pieces = [
      {
        name: 'Pion',
        glyph: GLYPHS.p,
        desc: 'Maju 1 kotak (atau 2 kotak di langkah pertama). Makan secara diagonal 1 kotak ke depan.',
        center: [3, 2],
        dots: [[2,2],[1,2]],
        caps: [[2,1],[2,3]]
      },
      {
        name: 'Benteng',
        glyph: GLYPHS.r,
        desc: 'Bergerak lurus ke atas, bawah, kiri, atau kanan sejauh jalur masih kosong.',
        center: [2, 2],
        dots: [[0,2],[1,2],[3,2],[4,2],[2,0],[2,1],[2,3],[2,4]],
        caps: []
      },
      {
        name: 'Kuda',
        glyph: GLYPHS.n,
        desc: 'Melompat membentuk huruf L (2 kotak lalu 1 kotak belok). Bisa melompati bidak lain.',
        center: [2, 2],
        dots: [[0,1],[0,3],[1,0],[1,4],[3,0],[3,4],[4,1],[4,3]],
        caps: []
      },
      {
        name: 'Gajah',
        glyph: GLYPHS.b,
        desc: 'Bergerak miring (diagonal) sejauh jalur masih kosong pada warna petak yang sama.',
        center: [2, 2],
        dots: [[0,0],[1,1],[3,3],[4,4],[0,4],[1,3],[3,1],[4,0]],
        caps: []
      },
      {
        name: 'Ratu / Menteri',
        glyph: GLYPHS.q,
        desc: 'Bidak terkuat: gabungan gerakan Benteng (lurus) dan Gajah (diagonal) ke semua arah.',
        center: [2, 2],
        dots: [[0,2],[1,2],[3,2],[4,2],[2,0],[2,1],[2,3],[2,4],[0,0],[1,1],[3,3],[4,4],[0,4],[1,3],[3,1],[4,0]],
        caps: []
      },
      {
        name: 'Raja',
        glyph: GLYPHS.k,
        desc: 'Bergerak 1 kotak ke segala arah. Tidak boleh masuk ke kotak yang sedang diserang lawan.',
        center: [2, 2],
        dots: [[1,1],[1,2],[1,3],[2,1],[2,3],[3,1],[3,2],[3,3]],
        caps: []
      }
    ];

    const grid = $('howto-pieces-grid');
    grid.innerHTML = '';

    for (const info of pieces) {
      const card = document.createElement('div');
      card.className = 'piece-card';

      const mini = document.createElement('div');
      mini.className = 'mini-board';

      const dotSet = new Set(info.dots.map(([r, c]) => `${r},${c}`));
      const capSet = new Set(info.caps.map(([r, c]) => `${r},${c}`));

      for (let r = 0; r < 5; r++) {
        for (let c = 0; c < 5; c++) {
          const sq = document.createElement('div');
          sq.className = 'mini-sq ' + (((r + c) & 1) === 0 ? 'l' : 'd');
          const key = `${r},${c}`;
          if (r === info.center[0] && c === info.center[1]) {
            const sp = document.createElement('span');
            sp.className = 'glyph-w';
            sp.textContent = info.glyph;
            sq.appendChild(sp);
          } else if (dotSet.has(key)) {
            sq.classList.add('dot');
          } else if (capSet.has(key)) {
            sq.classList.add('cap');
          }
          mini.appendChild(sq);
        }
      }

      const textDiv = document.createElement('div');
      textDiv.className = 'piece-card-info';
      textDiv.innerHTML = `<h4>${info.name}</h4><p>${info.desc}</p>`;

      card.appendChild(mini);
      card.appendChild(textDiv);
      grid.appendChild(card);
    }
  }

  /* ==================== EVENT LISTENERS ==================== */
  function toggleSound() {
    prefs.sound = !prefs.sound;
    saveJSON(STORAGE_KEYS.prefs, prefs);
    applyPrefs();
    if (prefs.sound) SoundFX.move();
  }

  function toggleDarkLight() {
    prefs.theme = prefs.theme === 'dark' ? 'light' : 'dark';
    saveJSON(STORAGE_KEYS.prefs, prefs);
    applyPrefs();
  }

  function setBoardTheme(themeName) {
    prefs.boardTheme = themeName;
    saveJSON(STORAGE_KEYS.prefs, prefs);
    applyPrefs();
  }

  function bindEvents() {
    // Menu: Mode
    document.querySelectorAll('[data-mode]').forEach(btn => {
      btn.addEventListener('click', () => {
        config.mode = btn.dataset.mode;
        document.querySelectorAll('[data-mode]').forEach(b => b.classList.toggle('active', b === btn));
        elAiOptions.classList.toggle('hidden', config.mode !== 'ai');
        elRotateHint.textContent = config.mode === 'pvp'
          ? 'Mode 2 Pemain: papan otomatis berputar mengikuti giliran'
          : 'Putar papan dapat juga diubah kapan saja selama permainan';
      });
    });

    // Menu: Warna Putih/Hitam
    document.querySelectorAll('[data-color]').forEach(btn => {
      btn.addEventListener('click', () => {
        config.humanColor = btn.dataset.color;
        document.querySelectorAll('[data-color]').forEach(b => b.classList.toggle('active', b === btn));
      });
    });

    // Menu: Tingkat Kesulitan
    document.querySelectorAll('[data-diff]').forEach(btn => {
      btn.addEventListener('click', () => {
        config.difficulty = btn.dataset.diff;
        document.querySelectorAll('[data-diff]').forEach(b => b.classList.toggle('active', b === btn));
      });
    });

    // Menu: Waktu
    document.querySelectorAll('[data-time]').forEach(btn => {
      btn.addEventListener('click', () => {
        config.timeControl = Number(btn.dataset.time);
        document.querySelectorAll('[data-time]').forEach(b => b.classList.toggle('active', b === btn));
        elTimeSelect.value = String(config.timeControl);
      });
    });

    // Tema papan (menu & panel)
    document.querySelectorAll('[data-board-theme]').forEach(btn => {
      btn.addEventListener('click', () => setBoardTheme(btn.dataset.boardTheme));
    });

    // Menu: Auto Rotate
    elMenuRotate.addEventListener('change', () => {
      config.autoRotate = elMenuRotate.checked;
    });

    // Mulai Main
    $('btn-start-game').addEventListener('click', () => {
      SoundFX.unlock();
      startNewGame();
    });

    // Klik kotak papan
    elBoard.addEventListener('click', e => {
      const sq = e.target.closest('.square');
      if (!sq) return;
      handleSquareClick(Number(sq.dataset.r), Number(sq.dataset.c));
    });

    // Kontrol waktu dari panel samping
    elTimeSelect.addEventListener('change', () => {
      const val = Number(elTimeSelect.value);
      config.timeControl = val;
      document.querySelectorAll('[data-time]').forEach(b => b.classList.toggle('active', Number(b.dataset.time) === val));

      if (history.length === 0 && !gameOver) {
        clocks = { w: val * 1000, b: val * 1000 };
        startClockLoop();
        updateClockUI();
        showToast(val === 0 ? 'Waktu: Tanpa Batas' : `Waktu diatur: ${val / 60} menit`);
      } else {
        showToast('Waktu baru berlaku pada permainan berikutnya');
      }
    });

    // Tombol-tombol panel samping
    $('btn-new-game').addEventListener('click', () => {
      if (!gameOver && history.length > 0) {
        openConfirm('Permainan Baru?', 'Mulai ulang papan dari posisi awal?', 'Ya, Mulai Ulang', 'Batal', startNewGame);
      } else {
        startNewGame();
      }
    });

    btnUndo.addEventListener('click', undoMoves);

    btnFlipBoard.addEventListener('click', () => {
      if (config.mode === 'pvp') {
        config.autoRotate = !config.autoRotate;
        elMenuRotate.checked = config.autoRotate;
        if (config.autoRotate) boardFlipped = state.turn === 'b';
        showToast(config.autoRotate ? 'Putar papan otomatis: AKTIF' : 'Putar papan otomatis: NONAKTIF', 1800);
      } else {
        boardFlipped = !boardFlipped;
      }
      renderBoard();
      renderPlayerStrips();
      renderStatusAndControls();
    });

    btnResign.addEventListener('click', () => {
      if (gameOver || pendingPromo) return;
      const resigning = config.mode === 'ai' ? config.humanColor : state.turn;
      const msg = config.mode === 'ai'
        ? 'Anda yakin ingin menyerah? Kekalahan akan tercatat di statistik.'
        : `Pemain ${resigning === 'w' ? 'Putih' : 'Hitam'} yakin ingin menyerah?`;
      openConfirm('Menyerah?', msg, 'Ya, Menyerah', 'Batal', () => {
        endGame(opp(resigning), 'Menyerah');
      });
    });

    btnOfferDraw.addEventListener('click', () => {
      if (gameOver || config.mode !== 'pvp') return;
      const offerer = state.turn === 'w' ? 'Putih' : 'Hitam';
      const responder = state.turn === 'w' ? 'Hitam' : 'Putih';
      openConfirm(
        'Tawaran Remis',
        `Pemain ${offerer} menawarkan remis kepada ${responder}. Terima?`,
        'Terima Remis',
        'Tolak',
        () => endGame('draw', 'Kesepakatan Remis'),
        () => showToast('Tawaran remis ditolak')
      );
    });

    // Suara & Dark/Light Mode
    btnSoundMenu.addEventListener('click', toggleSound);
    btnSoundHeader.addEventListener('click', toggleSound);
    btnSoundPanel.addEventListener('click', toggleSound);
    btnDarkMenu.addEventListener('click', toggleDarkLight);
    btnDarkHeader.addEventListener('click', toggleDarkLight);

    // Menu & Reset Statistik
    $('btn-menu').addEventListener('click', () => {
      if (!gameOver && history.length > 0) {
        openConfirm('Kembali ke Menu?', 'Permainan saat ini akan berakhir.', 'Ya, ke Menu', 'Batal', backToMenu);
      } else {
        backToMenu();
      }
    });

    $('btn-reset-stats').addEventListener('click', () => {
      openConfirm('Reset Statistik?', 'Hapus semua data Menang, Kalah, dan Remis melawan komputer?', 'Reset', 'Batal', () => {
        stats = { ...defaultStats };
        saveJSON(STORAGE_KEYS.stats, stats);
        renderStats();
        showToast('Statistik telah direset');
      });
    });

    // Modal Promosi: Batal
    $('btn-promo-cancel').addEventListener('click', () => {
      elPromoModal.classList.add('hidden');
      pendingPromo = null;
      selectedSq = null;
      renderBoard();
      renderStatusAndControls();
    });

    // Modal Konfirmasi
    elConfirmOk.addEventListener('click', () => {
      const cb = confirmCallback;
      elConfirmModal.classList.add('hidden');
      confirmCallback = null;
      confirmCancelCallback = null;
      lastTick = Date.now();
      if (cb) cb();
    });

    elConfirmCancel.addEventListener('click', () => {
      const cb = confirmCancelCallback;
      elConfirmModal.classList.add('hidden');
      confirmCallback = null;
      confirmCancelCallback = null;
      lastTick = Date.now();
      if (cb) cb();
    });

    // Modal Game Over
    $('btn-play-again').addEventListener('click', startNewGame);
    $('btn-back-menu').addEventListener('click', backToMenu);
    $('btn-inspect-board').addEventListener('click', () => {
      elGameOverModal.classList.add('hidden');
    });

    // Modal Cara Bermain
    const openHowTo = () => {
      elHowToModal.classList.remove('hidden');
      lastTick = Date.now();
    };
    const closeHowTo = () => {
      elHowToModal.classList.add('hidden');
      lastTick = Date.now();
    };
    $('btn-menu-howto').addEventListener('click', openHowTo);
    $('btn-howto').addEventListener('click', openHowTo);
    $('btn-close-howto').addEventListener('click', closeHowTo);
    $('btn-howto-done').addEventListener('click', closeHowTo);

    // Tutup modal non-kritis dengan klik backdrop / tombol Escape
    elHowToModal.addEventListener('click', e => {
      if (e.target === elHowToModal) closeHowTo();
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') {
        if (!elHowToModal.classList.contains('hidden')) closeHowTo();
        else if (!elConfirmModal.classList.contains('hidden')) elConfirmCancel.click();
      }
    });
  }

  /* ==================== INISIALISASI ==================== */
  function init() {
    applyPrefs();
    renderStats();
    buildHowToDiagrams();
    bindEvents();
  }

  init();
})();