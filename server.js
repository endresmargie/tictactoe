const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const { addToQueue, handleDisconnect, activeGames, playerRooms } = require('./matchmaking');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static('public'));

io.on('connection', (socket) => {
  console.log('Player connected:', socket.id);

  socket.on('find-game', () => {
    addToQueue(socket, io);
  });

  socket.on('make-move', ({ index }) => {
    if (!Number.isInteger(index) || index < 0 || index > 8) return;

    const roomId = playerRooms.get(socket.id);
    if (!roomId) return;

    const room = activeGames.get(roomId);
    if (!room) return;

    // Verify it's this socket's turn
    const currentTurn = room.game.getState().currentTurn;
    if (room.players[currentTurn].id !== socket.id) return;

    const result = room.game.makeMove(index);
    if (!result.valid) return;

    io.to(roomId).emit('move-made', {
      index,
      symbol: result.symbol,
      board: result.board,
    });

    if (result.winner) {
      io.to(roomId).emit('game-over', { winner: result.winner, winningLine: result.winningLine });
      activeGames.delete(roomId);
      playerRooms.delete(room.players.X.id);
      playerRooms.delete(room.players.O.id);
    } else if (result.isDraw) {
      io.to(roomId).emit('game-over', { winner: null, isDraw: true, winningLine: null });
      activeGames.delete(roomId);
      playerRooms.delete(room.players.X.id);
      playerRooms.delete(room.players.O.id);
    }
  });

  socket.on('disconnect', () => {
    console.log('Player disconnected:', socket.id);
    handleDisconnect(socket, io);
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
