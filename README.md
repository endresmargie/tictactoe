# Tic-Tac-Toe

A real-time multiplayer tic-tac-toe game built with Node.js, Express, Socket.io, and vanilla HTML/CSS/JS.

## How to Play

1. Open the game in two browser tabs (or two different browsers)
2. Click **Find Game** in both tabs
3. You'll be matched together automatically — one player gets X, the other O
4. X always goes first — take turns clicking cells to place your symbol
5. First to get three in a row (across, down, or diagonal) wins
6. Click **Play Again** after a game ends to find a new match

## Run Locally

```bash
# Clone the repo
git clone <your-repo-url>
cd tic-tac-toe

# Install dependencies
npm install

# Start the server
node server.js
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## How It Works

**Architecture:** The server is the single source of truth. Clients never decide if a move is valid — they send moves to the server, and the server broadcasts the result.

- **Express** serves the static frontend from `public/`
- **Socket.io** handles real-time bidirectional communication over WebSockets
- **Matchmaking** pairs players into private rooms as they join the queue
- **Game engine** (`game.js`) manages board state, turn enforcement, win/draw detection

**Key socket events:**

| Event | Direction | Description |
|-------|-----------|-------------|
| `find-game` | client → server | Join the matchmaking queue |
| `waiting` | server → client | No opponent yet, waiting |
| `game-start` | server → client | Matched — receive your symbol and room ID |
| `make-move` | client → server | Send a move (cell index) |
| `move-made` | server → room | Valid move broadcast with updated board |
| `game-over` | server → room | Game ended with winner or draw |
| `opponent-left` | server → client | Opponent disconnected mid-game |

## Tech Stack

- **Node.js** + **Express** — server and static file serving
- **Socket.io** — WebSocket communication
- **Vanilla HTML/CSS/JS** — no frontend framework
