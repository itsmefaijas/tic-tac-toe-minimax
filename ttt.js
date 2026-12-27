/* Tic-tac-toe with minimax. Browser: window.TTT. Node: require('./ttt.js'). Board: array of 9, values 'X', 'O' or ''. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.TTT = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
  /** {winner:'X'|'O'|'draw'|null, line} */
  function result(b) { for (var i = 0; i < LINES.length; i++) { var l = LINES[i]; if (b[l[0]] && b[l[0]] === b[l[1]] && b[l[1]] === b[l[2]]) return { winner: b[l[0]], line: l }; } return { winner: b.every(Boolean) ? 'draw' : null, line: null }; }
  function other(p) { return p === 'X' ? 'O' : 'X'; }
  function free(b) { var o = []; for (var i = 0; i < 9; i++) if (!b[i]) o.push(i); return o; }
  /** score from `me`'s view: +10 - depth win, -10 + depth loss, 0 draw */
  function minimax(b, turn, me, depth, alpha, beta, stats) {
    stats.nodes++; var r = result(b);
    if (r.winner === me) return 10 - depth; if (r.winner === other(me)) return depth - 10; if (r.winner === 'draw') return 0;
    var best = turn === me ? -Infinity : Infinity, moves = free(b);
    for (var k = 0; k < moves.length; k++) {
      b[moves[k]] = turn; var s = minimax(b, other(turn), me, depth + 1, alpha, beta, stats); b[moves[k]] = '';
      if (turn === me) { if (s > best) best = s; if (best > alpha) alpha = best; } else { if (s < best) best = s; if (best < beta) beta = best; }
      if (beta <= alpha) break;
    }
    return best;
  }
  /** score every free square for player `me` (full search, no pruning at the top so every score is exact) */
  function scores(b, me) {
    var out = {}, stats = { nodes: 0 }; b = b.slice();
    free(b).forEach(function (i) { b[i] = me; out[i] = minimax(b, other(me), me, 1, -Infinity, Infinity, stats); b[i] = ''; });
    return { scores: out, nodes: stats.nodes };
  }
  /** choose a move. level: 'easy' (random), 'medium' (best move 60% of the time), 'hard' (always best) */
  function choose(b, me, level, r) {
    r = r || Math.random; var moves = free(b); if (!moves.length) return { move: -1, scores: {}, nodes: 0 };
    var sc = scores(b, me), best = Math.max.apply(null, moves.map(function (m) { return sc.scores[m]; })), top = moves.filter(function (m) { return sc.scores[m] === best; });
    var pickBest = level === 'hard' || (level === 'medium' && r() < 0.6);
    var move = pickBest ? top[Math.floor(r() * top.length)] : moves[Math.floor(r() * moves.length)];
    return { move: move, scores: sc.scores, nodes: sc.nodes, best: best };
  }
  function explain(s) { if (s > 0) return 'win in ' + (11 - s) + ' move' + (11 - s === 1 ? '' : 's'); if (s < 0) return 'lose in ' + (11 + s) + (11 + s === 1 ? ' move' : ' moves'); return 'draw'; }
  /** a game on an n×n board where k in a row wins (or loses, in misère). Bigger boards search a few moves ahead and then estimate. */
  function Game(n, k, misere) {
    var lines = [], size = n * n, x, y, d;
    for (y = 0; y < n; y++) for (x = 0; x < n; x++) [[1, 0], [0, 1], [1, 1], [1, -1]].forEach(function (v) { var ex = x + v[0] * (k - 1), ey = y + v[1] * (k - 1); if (ex < 0 || ex >= n || ey < 0 || ey >= n) return; var l = []; for (d = 0; d < k; d++) l.push((y + v[1] * d) * n + x + v[0] * d); lines.push(l); });
    var maxDepth = n === 3 ? 9 : n === 4 ? 5 : 3, order = [];
    for (var i = 0; i < size; i++) order.push(i); var c = (n - 1) / 2; order.sort(function (a, b) { return (Math.abs(a % n - c) + Math.abs(((a / n) | 0) - c)) - (Math.abs(b % n - c) + Math.abs(((b / n) | 0) - c)); });
    function res(b) { for (var i = 0; i < lines.length; i++) { var l = lines[i], p = b[l[0]]; if (!p) continue; var same = true; for (var j = 1; j < k; j++) if (b[l[j]] !== p) { same = false; break; } if (same) return { winner: misere ? other(p) : p, line: l }; } return { winner: b.every(Boolean) ? 'draw' : null, line: null }; }
    function freeO(b) { return order.filter(function (i) { return !b[i]; }); }
    var W = [0, 1, 4, 16, 64, 256];
    function estimate(b, me) { var h = 0; lines.forEach(function (l) { var a = 0, o = 0; l.forEach(function (i) { if (b[i] === me) a++; else if (b[i]) o++; }); if (a && !o) h += W[a]; else if (o && !a) h -= W[o]; }); if (misere) h = -h; return Math.round(40 * h / (Math.abs(h) + 40)); }
    function search(b, turn, me, depth, alpha, beta, st, memo) {
      st.nodes++; var r = res(b);
      if (r.winner === me) return 100 - depth; if (r.winner === other(me)) return depth - 100; if (r.winner === 'draw') return 0;
      if (depth >= maxDepth) return estimate(b, me);
      var key = b.join(',') + turn + depth; if (memo[key] !== undefined && n > 3) return memo[key];
      var best = turn === me ? -Infinity : Infinity, mv = freeO(b);
      for (var q = 0; q < mv.length; q++) { b[mv[q]] = turn; var s = search(b, other(turn), me, depth + 1, alpha, beta, st, memo); b[mv[q]] = '';
        if (turn === me) { if (s > best) best = s; if (best > alpha) alpha = best; } else { if (s < best) best = s; if (best < beta) beta = best; } if (beta <= alpha) break; }
      if (n > 3) memo[key] = best; return best;
    }
    function scores(b, me) { var out = {}, st = { nodes: 0 }, memo = {}; b = b.slice(); freeO(b).forEach(function (i) { b[i] = me; out[i] = search(b, other(me), me, 1, -Infinity, Infinity, st, memo); b[i] = ''; }); return { scores: out, nodes: st.nodes }; }
    function choose(b, me, level, r) {
      r = r || Math.random; var mv = freeO(b); if (!mv.length) return { move: -1, scores: {}, nodes: 0 };
      if (level === 'easy' && r() < 0.7) return { move: mv[Math.floor(r() * mv.length)], scores: {}, nodes: 0, best: null };
      var sc = scores(b, me), best = Math.max.apply(null, mv.map(function (m) { return sc.scores[m]; })), top = mv.filter(function (m) { return sc.scores[m] === best; });
      var pickBest = level === 'hard' || level === 'easy' || (level === 'medium' && r() < 0.6);
      return { move: pickBest ? top[Math.floor(r() * top.length)] : mv[Math.floor(r() * mv.length)], scores: sc.scores, nodes: sc.nodes, best: best };
    }
    return { n: n, k: k, misere: !!misere, lines: lines, exact: n === 3, result: res, free: freeO, scores: scores, choose: choose, estimate: estimate };
  }
  /** what a score from Game() means */
  function meaning(s) { if (s >= 50) return { kind: 'win', moves: 100 - s, text: 'win in ' + (100 - s) + (100 - s === 1 ? ' move' : ' moves'), short: 'W' + (100 - s) }; if (s <= -50) return { kind: 'loss', moves: 100 + s, text: 'lose in ' + (100 + s) + (100 + s === 1 ? ' move' : ' moves'), short: 'L' + (100 + s) }; if (s === 0) return { kind: 'even', text: 'draw or even', short: '0' }; return { kind: s > 0 ? 'better' : 'worse', text: s > 0 ? 'be ahead' : 'be behind', short: (s > 0 ? '+' : '') + s }; }
  /** was a move a mistake? compares it with the best score before the move */
  function judge(sc, move) { var vals = Object.keys(sc).map(function (k) { return sc[k]; }), best = Math.max.apply(null, vals), got = sc[move], a = meaning(best).kind, g = meaning(got).kind, rank = { win: 3, better: 2, even: 1, worse: 0, loss: -1 }; if (got === best) return { ok: true, text: 'Best move.' }; if (rank[g] < rank[a]) return { ok: false, text: 'That move changed the game from "' + meaning(best).text + '" to "' + meaning(got).text + '".' }; return { ok: true, text: 'Fine, but a quicker or stronger move was there.' }; }
  return { Game: Game, meaning: meaning, judge: judge, LINES: LINES, result: result, other: other, free: free, scores: scores, choose: choose, explain: explain };
});
