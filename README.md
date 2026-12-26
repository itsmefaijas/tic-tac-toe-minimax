# Unbeatable Tic-Tac-Toe

Play tic-tac-toe against a computer that uses the minimax algorithm. On hard it can never lose, and the small score on every empty square shows exactly why it picks the move it does. A friendly way to learn how game AI searches ahead.

**Live demo:** https://itsmefaijas.github.io/tic-tac-toe-minimax/

## Features

- Hard (unbeatable), medium and easy computer, or two players on one device
- Play first as X or second as O
- Minimax score shown on every empty square (+ means a win, − a loss, 0 a draw) with the number of positions checked
- Undo, running score saved in your browser
- The tests play the hard computer against every possible sequence of opponent moves and confirm it never loses

## Use the engine

```js
const TTT = require('./ttt.js');
TTT.choose(['X', 'X', '', 'O', '', '', '', '', ''], 'O', 'hard').move; // 2 (blocks)
```

## Run locally

Open `index.html`. Tests: `node --test`.

## License

MIT © Faijas Thacharakkal
