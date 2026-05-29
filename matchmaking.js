const TicTacToeGame = require('./game');

// Players waiting for a match
const waitingQueue = [];

// Active game rooms: roomId -> { game, players: { X: socket, O: socket } }
const activeGames = new Map();

// Which room each player is in: socket.id -> roomId
const playerRooms = new Map();

let roomCounter = 0;

function addToQueue(socket, io) {
  // Don't queue a socket that's already waiting or in a game
  if (waitingQueue.includes(socket) || playerRooms.has(socket.id)) return;

  if (waitingQueue.length > 0) {
    const opponent = waitingQueue.shift();

    const roomId = `room_${Date.now()}_${++roomCounter}`;
    const [symbolA, symbolB] = Math.random() < 0.5 ? ['X', 'O'] : ['O', 'X'];

    socket.join(roomId);
    opponent.join(roomId);

    playerRooms.set(socket.id, roomId);
    playerRooms.set(opponent.id, roomId);

    const game = new TicTacToeGame();

    activeGames.set(roomId, {
      game,
      players: {
        [symbolA]: socket,
        [symbolB]: opponent,
      },
    });

    socket.emit('game-start', { symbol: symbolA, roomId });
    opponent.emit('game-start', { symbol: symbolB, roomId });
  } else {
    waitingQueue.push(socket);
    socket.emit('waiting');
  }
}

function removeFromQueue(socket) {
  const index = waitingQueue.indexOf(socket);
  if (index !== -1) {
    waitingQueue.splice(index, 1);
  }
}

function handleDisconnect(socket, io) {
  removeFromQueue(socket);

  const roomId = playerRooms.get(socket.id);
  if (roomId && activeGames.has(roomId)) {
    const { players } = activeGames.get(roomId);
    const opponent = Object.values(players).find(s => s.id !== socket.id);
    if (opponent) {
      opponent.emit('opponent-left');
    }
    activeGames.delete(roomId);
    playerRooms.delete(socket.id);
    if (opponent) playerRooms.delete(opponent.id);
  }
}

module.exports = { addToQueue, removeFromQueue, handleDisconnect, activeGames, playerRooms };
