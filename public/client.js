const socket = io();

let mySymbol = null;
let myRoomId = null;
let myTurn = false;
let gameActive = false;

const findGameBtn = document.getElementById('find-game-btn');
const playAgainBtn = document.getElementById('play-again-btn');
const statusEl = document.getElementById('status');
const cells = document.querySelectorAll('.cell');

function setStatus(msg, colorClass = '') {
  statusEl.textContent = msg;
  statusEl.className = colorClass;
}

function resetBoard() {
  cells.forEach(cell => {
    cell.textContent = '';
    cell.disabled = true;
    cell.classList.remove('x', 'o', 'winner');
  });
  playAgainBtn.style.display = 'none';
  gameActive = false;
  myTurn = false;
}

function enableBoard(enable) {
  cells.forEach(cell => {
    if (!cell.textContent) {
      cell.disabled = !enable;
    }
  });
}

// Find Game button
findGameBtn.addEventListener('click', () => {
  findGameBtn.disabled = true;
  findGameBtn.classList.add('searching');
  resetBoard();
  setStatus('Searching for opponent...');
  socket.emit('find-game');
});

// Cell clicks
cells.forEach(cell => {
  cell.addEventListener('click', () => {
    if (!myTurn || !gameActive || cell.textContent) return;
    const index = parseInt(cell.dataset.index);
    socket.emit('make-move', { index, roomId: myRoomId });
  });
});

// Play Again button
playAgainBtn.addEventListener('click', () => {
  mySymbol = null;
  myRoomId = null;
  findGameBtn.disabled = true;
  findGameBtn.classList.add('searching');
  resetBoard();
  setStatus('Searching for opponent...');
  socket.emit('find-game');
});

// --- Socket events ---

socket.on('waiting', () => {
  setStatus('Waiting for another player...');
});

socket.on('game-start', ({ symbol, roomId }) => {
  mySymbol = symbol;
  myRoomId = roomId;
  gameActive = true;
  myTurn = symbol === 'X';
  findGameBtn.classList.remove('searching');
  setStatus(
    myTurn ? 'Your turn (X goes first)' : "Opponent's turn (X goes first)",
    myTurn ? 'turn-x' : 'turn-o'
  );
  enableBoard(myTurn);
});

socket.on('move-made', ({ index, symbol, board }) => {
  const cell = cells[index];
  cell.textContent = symbol;
  cell.classList.add(symbol.toLowerCase());
  cell.disabled = true;

  myTurn = symbol !== mySymbol;
  gameActive && enableBoard(myTurn);

  if (myTurn) {
    setStatus('Your turn', `turn-${mySymbol.toLowerCase()}`);
  } else {
    const opponentSymbol = mySymbol === 'X' ? 'o' : 'x';
    setStatus("Opponent's turn", `turn-${opponentSymbol}`);
  }
});

socket.on('game-over', ({ winner, isDraw, winningLine }) => {
  gameActive = false;
  enableBoard(false);
  playAgainBtn.style.display = 'inline-block';

  if (winningLine) {
    winningLine.forEach(i => cells[i].classList.add('winner'));
  }

  if (isDraw) {
    setStatus("It's a draw!");
  } else if (winner === mySymbol) {
    setStatus('You win!');
  } else {
    setStatus('You lose!');
  }
});

socket.on('opponent-left', () => {
  gameActive = false;
  enableBoard(false);
  setStatus('Opponent disconnected.');
  playAgainBtn.style.display = 'inline-block';
});

socket.on('disconnect', () => {
  gameActive = false;
  enableBoard(false);
  findGameBtn.disabled = false;
  setStatus('Disconnected from server. Refresh to reconnect.');
});
