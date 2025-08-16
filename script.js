const playerBoardEl = document.getElementById("player-board");
const computerBoardEl = document.getElementById("computer-board");
const statusText = document.getElementById("status-text");
const rotateBtn = document.getElementById("rotate-btn");
const randomizeBtn = document.getElementById("randomize-btn");
const startBtn = document.getElementById("start-btn");
const restartBtn = document.getElementById("restart-btn");

const boardSize = 10;
let isHorizontal = true;
let playerShips = [];
let computerShips = [];
let playerPlaced = false;
let gameStarted = false;
let playerTurn = true;

// Classic Battleship ships
const ships = [
  { name: "Carrier", size: 5 },
  { name: "Battleship", size: 4 },
  { name: "Cruiser", size: 3 },
  { name: "Submarine", size: 3 },
  { name: "Destroyer", size: 2 },
];

// Generate board
function createBoard(boardEl, clickable) {
  boardEl.innerHTML = "";
  for (let i = 0; i < boardSize * boardSize; i++) {
    const cell = document.createElement("div");
    cell.classList.add("cell");
    cell.dataset.index = i;
    if (clickable) {
      cell.addEventListener("click", () => handleAttack(i, boardEl));
    }
    boardEl.appendChild(cell);
  }
}

createBoard(playerBoardEl, false);
createBoard(computerBoardEl, true);

// Place ships randomly
function placeShipsRandomly(board, ships) {
  const positions = [];

  function isValidPosition(start, size, horizontal) {
    const row = Math.floor(start / boardSize);
    const col = start % boardSize;
    if (horizontal) {
      if (col + size > boardSize) return false;
      for (let i = 0; i < size; i++) {
        if (positions.includes(start + i)) return false;
      }
    } else {
      if (row + size > boardSize) return false;
      for (let i = 0; i < size; i++) {
        if (positions.includes(start + i * boardSize)) return false;
      }
    }
    return true;
  }

  ships.forEach(ship => {
    let placed = false;
    while (!placed) {
      const start = Math.floor(Math.random() * boardSize * boardSize);
      const horizontal = Math.random() < 0.5;
      if (isValidPosition(start, ship.size, horizontal)) {
        const coords = [];
        for (let i = 0; i < ship.size; i++) {
          const pos = horizontal ? start + i : start + i * boardSize;
          positions.push(pos);
          coords.push(pos);
        }
        ship.coords = coords;
        placed = true;
      }
    }
  });

  return ships;
}

// Place ships visually
function renderShips(boardEl, ships, show) {
  ships.forEach(ship => {
    ship.coords.forEach(index => {
      const cell = boardEl.querySelector(`.cell[data-index='${index}']`);
      if (cell && show) cell.classList.add("ship");
    });
  });
}

// Attack handling
function handleAttack(index, boardEl) {
  if (!gameStarted || !playerTurn) return;

  const cell = boardEl.querySelector(`.cell[data-index='${index}']`);
  if (cell.classList.contains("hit") || cell.classList.contains("miss")) return;

  const hit = computerShips.some(ship => {
    if (ship.coords.includes(index)) {
      cell.classList.add("hit");
      ship.coords = ship.coords.filter(c => c !== index);
      if (ship.coords.length === 0) {
        statusText.textContent = `You sank the enemy ${ship.name}!`;
      } else {
        statusText.textContent = "Hit!";
      }
      return true;
    }
    return false;
  });

  if (!hit) {
    cell.classList.add("miss");
    statusText.textContent = "Miss!";
  }

  if (checkWin(computerShips)) {
    statusText.textContent = "🎉 You win!";
    gameStarted = false;
    restartBtn.style.display = "inline-block";
    return;
  }

  playerTurn = false;
  setTimeout(computerMove, 1000);
}

// Computer attack
function computerMove() {
  const cells = playerBoardEl.querySelectorAll(".cell");
  let index;
  do {
    index = Math.floor(Math.random() * boardSize * boardSize);
  } while (
    cells[index].classList.contains("hit") ||
    cells[index].classList.contains("miss")
  );

  let hit = false;
  playerShips.forEach(ship => {
    if (ship.coords.includes(index)) {
      cells[index].classList.add("hit");
      ship.coords = ship.coords.filter(c => c !== index);
      statusText.textContent = "Enemy hit your ship!";
      hit = true;
    }
  });

  if (!hit) {
    cells[index].classList.add("miss");
    statusText.textContent = "Enemy missed!";
  }

  if (checkWin(playerShips)) {
    statusText.textContent = "💀 You lost!";
    gameStarted = false;
    restartBtn.style.display = "inline-block";
    return;
  }

  playerTurn = true;
}

// Check win
function checkWin(ships) {
  return ships.every(ship => ship.coords.length === 0);
}

// Controls
rotateBtn.addEventListener("click", () => {
  isHorizontal = !isHorizontal;
  statusText.textContent = isHorizontal
    ? "Placing ships horizontally"
    : "Placing ships vertically";
});

randomizeBtn.addEventListener("click", () => {
  playerShips = placeShipsRandomly(playerBoardEl, JSON.parse(JSON.stringify(ships)));
  createBoard(playerBoardEl, false);
  renderShips(playerBoardEl, playerShips, true);
  playerPlaced = true;
  statusText.textContent = "Fleet placed! Click Start to play.";
});

startBtn.addEventListener("click", () => {
  if (!playerPlaced) {
    statusText.textContent = "Place your ships first!";
    return;
  }
  computerShips = placeShipsRandomly(computerBoardEl, JSON.parse(JSON.stringify(ships)));
  gameStarted = true;
  statusText.textContent = "Game started! Your turn.";
});

restartBtn.addEventListener("click", () => {
  location.reload();
});
