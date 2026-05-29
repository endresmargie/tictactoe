class TicTacToeGame {
  constructor() {
    this.board = Array(9).fill(null);
    this.currentTurn = 'X';
    this.winner = null;
    this.isDraw = false;
    this.winningLine = null;
  }

  makeMove(cellIndex) {
    if (cellIndex < 0 || cellIndex > 8) {
      return { valid: false };
    }
    if (this.board[cellIndex] !== null) {
      return { valid: false };
    }
    if (this.winner || this.isDraw) {
      return { valid: false };
    }

    const symbol = this.currentTurn;
    this.board[cellIndex] = symbol;

    const { winner, line } = this._checkWinner();
    const isDraw = !winner && this.board.every(cell => cell !== null);

    if (winner) {
      this.winner = winner;
      this.winningLine = line;
    } else if (isDraw) {
      this.isDraw = true;
    } else {
      this.currentTurn = this.currentTurn === 'X' ? 'O' : 'X';
    }

    return {
      valid: true,
      symbol,
      winner: winner || null,
      winningLine: line || null,
      isDraw,
      board: this.board,
    };
  }

  getState() {
    return {
      board: this.board,
      currentTurn: this.currentTurn,
      winner: this.winner,
      isDraw: this.isDraw,
    };
  }

  _checkWinner() {
    const lines = [
      [0, 1, 2], [3, 4, 5], [6, 7, 8], // rows
      [0, 3, 6], [1, 4, 7], [2, 5, 8], // columns
      [0, 4, 8], [2, 4, 6],             // diagonals
    ];

    for (const line of lines) {
      const [a, b, c] = line;
      if (this.board[a] && this.board[a] === this.board[b] && this.board[a] === this.board[c]) {
        return { winner: this.board[a], line };
      }
    }
    return { winner: null, line: null };
  }
}

module.exports = TicTacToeGame;
