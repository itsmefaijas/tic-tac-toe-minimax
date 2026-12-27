(function () {
  'use strict';
  var T = window.TTT, $ = function (id) { return document.getElementById(id); }, G, b, turn, over, history, moves, KEY = 'ttt-score', score = { X: 0, O: 0, draw: 0 }, thinking = null, lastScores = null, hintAt = -1, rpos = 0;
  try { score = JSON.parse(localStorage.getItem(KEY)) || score; } catch (e) {}
  var cells = [];
  function build() {
    var p = $('board3').value.split(','), n = +p[0], k = +p[1]; G = T.Game(n, k, $('rule').value === 'misere');
    var box = $('board'); box.textContent = ''; box.style.gridTemplateColumns = 'repeat(' + n + ',1fr)'; box.dataset.n = n; cells = [];
    for (var i = 0; i < n * n; i++) { var c = document.createElement('button'); c.type = 'button'; c.dataset.i = i; c.setAttribute('aria-label', 'Square ' + (i + 1)); box.appendChild(c); cells.push(c); }
  }
  function vsComputer() { return $('level').value !== 'human'; }
  function ai() { return T.other($('side').value); }
  function render(view) {
    var bb = view || b, r = G.result(bb), showing = $('show').checked && !over && !view;
    lastScores = !over && !view && (showing || $('coach').checked) && !(vsComputer() && turn === ai()) ? G.scores(b, turn) : null;
    for (var i = 0; i < cells.length; i++) {
      var c = cells[i]; c.textContent = bb[i]; c.className = (bb[i] || '') + (r.line && r.line.indexOf(i) >= 0 ? ' win' : '') + (i === hintAt ? ' hint' : '');
      c.disabled = !!view || !!bb[i] || over || (vsComputer() && turn === ai());
      if (showing && lastScores && !bb[i] && lastScores.scores[i] !== undefined) { var s = document.createElement('small'), v = lastScores.scores[i], m = T.meaning(v); s.textContent = m.short; s.className = v > 0 ? 'pos' : v < 0 ? 'neg' : ''; s.title = turn + ' would ' + m.text; c.appendChild(s); }
    }
    if (showing && lastScores) $('nodes').textContent = 'Positions checked for this turn: ' + lastScores.nodes + (G.exact ? '.' : ', looking ' + (G.n === 4 ? 5 : 3) + ' moves ahead.');
    $('sX').textContent = score.X; $('sO').textContent = score.O; $('sD').textContent = score.draw; $('undo').disabled = !history.length; $('hint').disabled = over || (vsComputer() && turn === ai());
  }
  function finish(r) {
    over = true; score[r.winner === 'draw' ? 'draw' : r.winner]++; try { localStorage.setItem(KEY, JSON.stringify(score)); } catch (e) {}
    $('msg').textContent = r.winner === 'draw' ? (G.exact && !G.misere ? "It's a draw. With perfect play, tic-tac-toe always is." : "It's a draw.") : vsComputer() ? (r.winner === $('side').value ? 'You won!' : 'The computer won.') : r.winner + ' wins!';
    if (G.misere && r.winner !== 'draw') $('msg').textContent += ' (' + T.other(r.winner) + ' made the line.)';
    rpos = moves.length; $('replay').hidden = !moves.length; paintReplay();
  }
  function play(i) {
    if (over || b[i]) return; hintAt = -1;
    if ($('coach').checked && lastScores && vsComputer()) { var j = T.judge(lastScores.scores, i); $('coachMsg').textContent = j.ok ? '' : '⚠️ ' + j.text; } else $('coachMsg').textContent = '';
    history.push(b.slice()); moves.push(i); b[i] = turn; turn = T.other(turn);
    var r = G.result(b); if (r.winner) { finish(r); render(); return; }
    $('msg').textContent = vsComputer() ? (turn === ai() ? 'Computer is thinking…' : 'Your turn (' + turn + ').') : turn + ' to play.';
    render();
    if (vsComputer() && turn === ai()) thinking = setTimeout(function () { var c = G.choose(b, ai(), $('level').value); if (turn === ai()) playAI(c); }, 300);
  }
  function playAI(c) { moves.push(c.move); b[c.move] = turn; turn = T.other(turn); var r = G.result(b); if (r.winner) finish(r); else $('msg').textContent = 'Your turn (' + turn + ').' + (c.best != null ? ' The computer expects to ' + T.meaning(c.best).text + '.' : ''); render(); }
  function newGame() {
    clearTimeout(thinking); build(); b = Array(G.n * G.n).fill(''); turn = 'X'; over = false; history = []; moves = []; hintAt = -1; $('replay').hidden = true; $('coachMsg').textContent = '';
    $('msg').textContent = vsComputer() ? ($('side').value === 'X' ? 'Your turn (X).' : 'Computer is thinking…') : 'X to play.';
    render(); if (vsComputer() && ai() === 'X') thinking = setTimeout(function () { playAI(G.choose(b, 'X', $('level').value)); }, 300);
  }
  function paintReplay() { $('rPos').textContent = 'move ' + rpos + ' of ' + moves.length; var v = Array(G.n * G.n).fill(''); for (var k = 0; k < rpos; k++) v[moves[k]] = k % 2 ? 'O' : 'X'; render(rpos === moves.length ? null : v); if (rpos === moves.length) render(); }
  $('rFirst').onclick = function () { rpos = 0; paintReplay(); }; $('rPrev').onclick = function () { rpos = Math.max(0, rpos - 1); paintReplay(); };
  $('rNext').onclick = function () { rpos = Math.min(moves.length, rpos + 1); paintReplay(); }; $('rLast').onclick = function () { rpos = moves.length; paintReplay(); };
  $('board').addEventListener('click', function (e) { var c = e.target.closest('button'); if (c) play(+c.dataset.i); });
  $('again').onclick = newGame; ['level', 'side', 'board3', 'rule'].forEach(function (k) { $(k).onchange = newGame; }); $('show').onchange = function () { render(); }; $('coach').onchange = function () { render(); };
  $('hint').onclick = function () { if (over) return; var c = G.choose(b, turn, 'hard'); hintAt = c.move; $('coachMsg').textContent = '💡 Try the highlighted square: it lets you ' + T.meaning(c.best).text + '.'; render(); };
  $('undo').onclick = function () { clearTimeout(thinking); if (!history.length) return; b = history.pop(); moves = moves.slice(0, b.filter(Boolean).length); turn = b.filter(Boolean).length % 2 ? 'O' : 'X'; if (vsComputer() && turn === ai() && history.length) { b = history.pop(); moves = moves.slice(0, b.filter(Boolean).length); turn = b.filter(Boolean).length % 2 ? 'O' : 'X'; } over = false; hintAt = -1; $('replay').hidden = true; $('msg').textContent = 'Move taken back.'; $('coachMsg').textContent = ''; render(); };
  $('reset').onclick = function () { score = { X: 0, O: 0, draw: 0 }; try { localStorage.setItem(KEY, JSON.stringify(score)); } catch (e) {} render(); };
  newGame();
})();
