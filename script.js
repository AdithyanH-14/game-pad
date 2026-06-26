// Canvas and context
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// DOM Elements
const leftScoreElement = document.getElementById('leftPlayerScore');
const rightScoreElement = document.getElementById('rightPlayerScore');
const timerElement = document.getElementById('timer');
const startButton = document.getElementById('startButton');
const stopButton = document.getElementById('stopButton');
const restartButton = document.getElementById('restartButton');
const exitButton = document.getElementById('exitButton');
const modeSelect = document.getElementById('modeSelect');

// Ball properties
let ball = {
  x: canvas.width / 2,
  y: canvas.height / 2,
  radius: 15,
  dx: 0,
  dy: 0
};

// Paddle properties
const paddleHeight = 75;
const paddleWidth = 10;

let leftPaddleY = (canvas.height - paddleHeight) / 2;
let rightPaddleY = (canvas.height - paddleHeight) / 2;

// Scores and timer
let leftPlayerScore = 0;
let rightPlayerScore = 0;
const gameDuration = 60; // seconds
let timeLeft = gameDuration;

// Game Control State
let gameStarted = false;
let gamePaused = false;
let animationId = null;
let timerInterval = null;

// Controls state
let wPressed = false;
let sPressed = false;
let upPressed = false;
let downPressed = false;

// Current game mode
let gameMode = modeSelect.value; // 'computer' or 'twoplayer'

// --- Event Listeners ---

// Keyboard handlers
document.addEventListener('keydown', e => {
  if (gameMode === 'twoplayer') {
    if (e.key === 'w' || e.key === 'W') wPressed = true;
    if (e.key === 's' || e.key === 'S') sPressed = true;
  }
  if (e.key === 'ArrowUp') upPressed = true;
  if (e.key === 'ArrowDown') downPressed = true;

  // Exit game on Escape key
  if (e.key === 'Escape') {
    exitGame();
  }
});
document.addEventListener('keyup', e => {
  if (gameMode === 'twoplayer') {
    if (e.key === 'w' || e.key === 'W') wPressed = false;
    if (e.key === 's' || e.key === 'S') sPressed = false;
  }
  if (e.key === 'ArrowUp') upPressed = false;
  if (e.key === 'ArrowDown') downPressed = false;
});

// Mode selector
modeSelect.addEventListener('change', e => {
  gameMode = e.target.value;
  resetGameAndUI();
});

// Button listeners
startButton.addEventListener('click', () => {
  if (!gameStarted) {
    startGame();
    updateButtonStates();
  }
});

stopButton.addEventListener('click', () => {
  if (!gamePaused) {
    pauseGame();
    stopButton.textContent = 'Resume Game';
  } else {
    resumeGame();
    stopButton.textContent = 'Stop Game';
  }
  gamePaused = !gamePaused;
});

restartButton.addEventListener('click', () => {
  if (gameStarted) {
    restartGame();
  }
});

exitButton.addEventListener('click', () => {
  if (gameStarted) {
    exitGame();
  }
});

// --- Game Functions ---

function updateButtonStates() {
  startButton.disabled = gameStarted;
  stopButton.disabled = !gameStarted;
  restartButton.disabled = !gameStarted;
  exitButton.disabled = !gameStarted;
  modeSelect.disabled = gameStarted; // disable mode selection during game
}

function resetGameAndUI() {
  gameStarted = false;
  gamePaused = false;
  clearInterval(timerInterval);
  if (animationId) {
    cancelAnimationFrame(animationId);
    animationId = null;
  }
  leftPlayerScore = 0;
  rightPlayerScore = 0;
  timeLeft = gameDuration;
  leftScoreElement.textContent = leftPlayerScore;
  rightScoreElement.textContent = rightPlayerScore;
  timerElement.textContent = `Time: ${timeLeft}`;
  leftPaddleY = (canvas.height - paddleHeight) / 2;
  rightPaddleY = (canvas.height - paddleHeight) / 2;
  resetBall(false); // Reset ball without launching
  drawInitial();
  updateButtonStates();
}

function startGame() {
  gameStarted = true;
  gamePaused = false;

  leftPlayerScore = 0;
  rightPlayerScore = 0;
  timeLeft = gameDuration;
  leftScoreElement.textContent = leftPlayerScore;
  rightScoreElement.textContent = rightPlayerScore;
  timerElement.textContent = `Time: ${timeLeft}`;

  leftPaddleY = (canvas.height - paddleHeight) / 2;
  rightPaddleY = (canvas.height - paddleHeight) / 2;

  resetBall(true);

  // Timer interval
  if (timerInterval) clearInterval(timerInterval);
  timerInterval = setInterval(() => {
    if (!gamePaused) {
      timeLeft--;
      timerElement.textContent = `Time: ${timeLeft}`;
      if (timeLeft <= 0) endGame();
    }
  }, 1000);

  if (!animationId) update();
  updateButtonStates();
}

function pauseGame() {
  if (animationId) {
    cancelAnimationFrame(animationId);
    animationId = null;
  }
}

function resumeGame() {
  if (!animationId) update();
}

function restartGame() {
  leftPlayerScore = 0;
  rightPlayerScore = 0;
  timeLeft = gameDuration;
  leftScoreElement.textContent = leftPlayerScore;
  rightScoreElement.textContent = rightPlayerScore;
  timerElement.textContent = `Time: ${timeLeft}`;

  leftPaddleY = (canvas.height - paddleHeight) / 2;
  rightPaddleY = (canvas.height - paddleHeight) / 2;

  resetBall(true);

  gamePaused = false;
  stopButton.textContent = 'Stop Game';

  if (timerInterval) clearInterval(timerInterval);
  timerInterval = setInterval(() => {
    if (!gamePaused) {
      timeLeft--;
      timerElement.textContent = `Time: ${timeLeft}`;
      if (timeLeft <= 0) endGame();
    }
  }, 1000);

  if (!animationId) update();
  updateButtonStates();
}

function endGame() {
  gameStarted = false;
  gamePaused = false;
  clearInterval(timerInterval);

  alert(`Game Over!\nLeft Player: ${leftPlayerScore}\nRight Player: ${rightPlayerScore}`);

  ball.dx = 0;
  ball.dy = 0;

  startButton.disabled = false;
  stopButton.disabled = true;
  restartButton.disabled = true;
  exitButton.disabled = true;
  stopButton.textContent = 'Stop Game';

  if (animationId) {
    cancelAnimationFrame(animationId);
    animationId = null;
  }
  modeSelect.disabled = false;
  updateButtonStates();
}

function exitGame() {
  if (!gameStarted) return;

  gameStarted = false;
  gamePaused = false;

  clearInterval(timerInterval);
  if (animationId) {
    cancelAnimationFrame(animationId);
    animationId = null;
  }

  ball.dx = 0;
  ball.dy = 0;

  startButton.disabled = false;
  stopButton.disabled = true;
  restartButton.disabled = true;
  exitButton.disabled = true;
  stopButton.textContent = 'Stop Game';
  modeSelect.disabled = false;

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.font = "24px Arial";
  ctx.fillStyle = "black";
  ctx.textAlign = "center";
  ctx.fillText("Game exited. Press Start to play again.", canvas.width / 2, canvas.height / 2);

  updateButtonStates();

  console.log('Game exited via Exit button or Escape key');
}

function resetBall(launch = true) {
  ball.x = canvas.width / 2;
  ball.y = canvas.height / 2;
  ball.dx = 0;
  ball.dy = 0;

  if (launch) {
    setTimeout(() => {
      if (gameStarted && !gamePaused) {
        ball.dx = 4 * (Math.random() < 0.5 ? 1 : -1);
        ball.dy = 4 * (Math.random() < 0.5 ? 1 : -1);
      }
    }, 1000);
  } else {
    drawInitial();
  }
}

function drawInitial() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawBall();
  drawPaddles();
}

function drawBall() {
  ctx.beginPath();
  ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
  ctx.fillStyle = 'royalblue';
  ctx.fill();
  ctx.closePath();
}

function drawPaddles() {
  ctx.fillStyle = 'black';
  ctx.fillRect(0, leftPaddleY, paddleWidth, paddleHeight);
  ctx.fillRect(canvas.width - paddleWidth, rightPaddleY, paddleWidth, paddleHeight);
}

function movePlayerPaddles() {
  const paddleSpeed = 5;
  if (gameMode === 'twoplayer') {
    if (wPressed && leftPaddleY > 0) leftPaddleY -= paddleSpeed;
    if (sPressed && leftPaddleY < canvas.height - paddleHeight) leftPaddleY += paddleSpeed;
  } else {
    moveComputerPaddle();
  }
  if (upPressed && rightPaddleY > 0) rightPaddleY -= paddleSpeed;
  if (downPressed && rightPaddleY < canvas.height - paddleHeight) rightPaddleY += paddleSpeed;
}

function moveComputerPaddle() {
  const paddleSpeed = 4;
  const paddleCenter = leftPaddleY + paddleHeight / 2;

  if (ball.y < paddleCenter - 10) {
    leftPaddleY -= paddleSpeed;
  } else if (ball.y > paddleCenter + 10) {
    leftPaddleY += paddleSpeed;
  }
  if (leftPaddleY < 0) leftPaddleY = 0;
  if (leftPaddleY + paddleHeight > canvas.height) leftPaddleY = canvas.height - paddleHeight;
}

function paddleCollision() {
  // Left paddle collision
  if (ball.x - ball.radius < paddleWidth) {
    if (ball.y > leftPaddleY && ball.y < leftPaddleY + paddleHeight) {
      ball.dx = -ball.dx;
      ball.x = paddleWidth + ball.radius;
    }
  }
  // Right paddle collision
  if (ball.x + ball.radius > canvas.width - paddleWidth) {
    if (ball.y > rightPaddleY && ball.y < rightPaddleY + paddleHeight) {
      ball.dx = -ball.dx;
      ball.x = canvas.width - paddleWidth - ball.radius;
    }
  }
}

function update() {
  if (!gamePaused) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    drawBall();
    drawPaddles();

    movePlayerPaddles();

    // Move ball
    ball.x += ball.dx;
    ball.y += ball.dy;

    // Bounce ball off top/bottom walls
    if (ball.y + ball.radius > canvas.height) {
      ball.y = canvas.height - ball.radius;
      ball.dy = -ball.dy;
    }
    if (ball.y - ball.radius < 0) {
      ball.y = ball.radius;
      ball.dy = -ball.dy;
    }

    // Paddle collisions
    paddleCollision();

    // Scoring
    if (ball.x - ball.radius < 0) {
      rightPlayerScore++;
      rightScoreElement.textContent = rightPlayerScore;
      resetBall(true);
    } else if (ball.x + ball.radius > canvas.width) {
      leftPlayerScore++;
      leftScoreElement.textContent = leftPlayerScore;
      resetBall(true);
    }
  }
  animationId = requestAnimationFrame(update);
}

// Initialize game display on page load
resetGameAndUI();
