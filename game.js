const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');
const highScoreEl = document.getElementById('high-score');
const levelEl = document.getElementById('level');
const overlay = document.getElementById('overlay');
const overlayTitle = document.getElementById('overlay-title');
const overlayMsg = document.getElementById('overlay-msg');
const startBtn = document.getElementById('start-btn');

const GRID = 20;           // number of cells per row/column
const CELL = canvas.width / GRID; // pixel size of each cell

const COLORS = {
  snakeHead: '#4ecca3',
  snakeBody: '#38b892',
  snakeOutline: '#0f3460',
  food: '#e94560',
  foodGlow: '#e9456066',
  gridLine: '#0d2d52',
};

// Directions
const DIR = { UP: 0, RIGHT: 1, DOWN: 2, LEFT: 3 };

let snake, direction, nextDirection, food, score, highScore, level, speed, gameLoop, paused, gameOver;

highScore = Number(localStorage.getItem('snakeHighScore')) || 0;
highScoreEl.textContent = highScore;

function initGame() {
  snake = [
    { x: 10, y: 10 },
    { x: 9, y: 10 },
    { x: 8, y: 10 },
  ];
  direction = DIR.RIGHT;
  nextDirection = DIR.RIGHT;
  score = 0;
  level = 1;
  speed = 150;
  paused = false;
  gameOver = false;

  scoreEl.textContent = 0;
  levelEl.textContent = 1;

  placeFood();
}

function placeFood() {
  let pos;
  do {
    pos = {
      x: Math.floor(Math.random() * GRID),
      y: Math.floor(Math.random() * GRID),
    };
  } while (snake.some(s => s.x === pos.x && s.y === pos.y));
  food = pos;
}

function update() {
  if (paused || gameOver) return;

  direction = nextDirection;

  const head = { ...snake[0] };
  if (direction === DIR.UP)    head.y -= 1;
  if (direction === DIR.DOWN)  head.y += 1;
  if (direction === DIR.LEFT)  head.x -= 1;
  if (direction === DIR.RIGHT) head.x += 1;

  // Wall collision
  if (head.x < 0 || head.x >= GRID || head.y < 0 || head.y >= GRID) {
    endGame();
    return;
  }

  // Self collision
  if (snake.some(s => s.x === head.x && s.y === head.y)) {
    endGame();
    return;
  }

  snake.unshift(head);

  if (head.x === food.x && head.y === food.y) {
    score += 10 * level;
    scoreEl.textContent = score;

    if (score > highScore) {
      highScore = score;
      highScoreEl.textContent = highScore;
      localStorage.setItem('snakeHighScore', highScore);
    }

    // Level up every 50 points
    const newLevel = Math.floor(score / 50) + 1;
    if (newLevel > level) {
      level = newLevel;
      levelEl.textContent = level;
      speed = Math.max(60, 150 - (level - 1) * 15);
      restartLoop();
    }

    placeFood();
  } else {
    snake.pop();
  }

  draw();
}

function draw() {
  // Background
  ctx.fillStyle = '#0f3460';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Grid lines
  ctx.strokeStyle = COLORS.gridLine;
  ctx.lineWidth = 0.5;
  for (let i = 0; i <= GRID; i++) {
    ctx.beginPath();
    ctx.moveTo(i * CELL, 0);
    ctx.lineTo(i * CELL, canvas.height);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i * CELL);
    ctx.lineTo(canvas.width, i * CELL);
    ctx.stroke();
  }

  // Food with glow effect
  ctx.shadowColor = COLORS.foodGlow;
  ctx.shadowBlur = 12;
  ctx.fillStyle = COLORS.food;
  ctx.beginPath();
  const fx = food.x * CELL + CELL / 2;
  const fy = food.y * CELL + CELL / 2;
  ctx.arc(fx, fy, CELL / 2 - 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;

  // Snake
  snake.forEach((seg, i) => {
    const isHead = i === 0;
    ctx.fillStyle = isHead ? COLORS.snakeHead : COLORS.snakeBody;
    ctx.strokeStyle = COLORS.snakeOutline;
    ctx.lineWidth = 1.5;

    const x = seg.x * CELL + 1;
    const y = seg.y * CELL + 1;
    const size = CELL - 2;
    const radius = isHead ? 5 : 3;

    roundRect(x, y, size, size, radius);

    // Eyes on head
    if (isHead) {
      ctx.fillStyle = '#0f3460';
      const eyeSize = 3;
      const eyeOffset = 4;
      let e1, e2;
      if (direction === DIR.RIGHT) {
        e1 = { x: x + size - eyeOffset, y: y + eyeOffset };
        e2 = { x: x + size - eyeOffset, y: y + size - eyeOffset };
      } else if (direction === DIR.LEFT) {
        e1 = { x: x + eyeOffset - eyeSize, y: y + eyeOffset };
        e2 = { x: x + eyeOffset - eyeSize, y: y + size - eyeOffset };
      } else if (direction === DIR.UP) {
        e1 = { x: x + eyeOffset, y: y + eyeOffset - eyeSize };
        e2 = { x: x + size - eyeOffset, y: y + eyeOffset - eyeSize };
      } else {
        e1 = { x: x + eyeOffset, y: y + size - eyeOffset };
        e2 = { x: x + size - eyeOffset, y: y + size - eyeOffset };
      }
      ctx.beginPath();
      ctx.arc(e1.x, e1.y, eyeSize, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(e2.x, e2.y, eyeSize, 0, Math.PI * 2);
      ctx.fill();
    }
  });
}

function roundRect(x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
}

function endGame() {
  gameOver = true;
  clearInterval(gameLoop);
  overlayTitle.textContent = '游戏结束';
  overlayMsg.textContent = `得分: ${score}  最高分: ${highScore}`;
  startBtn.textContent = '再来一局';
  overlay.classList.remove('hidden');
}

function startGame() {
  overlay.classList.add('hidden');
  initGame();
  draw();
  restartLoop();
}

function restartLoop() {
  clearInterval(gameLoop);
  gameLoop = setInterval(update, speed);
}

// Controls
document.addEventListener('keydown', e => {
  const key = e.key;

  if (key === ' ') {
    e.preventDefault();
    if (!gameOver) {
      paused = !paused;
      if (paused) {
        overlayTitle.textContent = '已暂停';
        overlayMsg.textContent = '按空格键继续';
        startBtn.textContent = '继续游戏';
        overlay.classList.remove('hidden');
      } else {
        overlay.classList.add('hidden');
      }
    }
    return;
  }

  const map = {
    ArrowUp: DIR.UP, w: DIR.UP, W: DIR.UP,
    ArrowDown: DIR.DOWN, s: DIR.DOWN, S: DIR.DOWN,
    ArrowLeft: DIR.LEFT, a: DIR.LEFT, A: DIR.LEFT,
    ArrowRight: DIR.RIGHT, d: DIR.RIGHT, D: DIR.RIGHT,
  };

  if (key in map) {
    e.preventDefault();
    const newDir = map[key];
    // Prevent reversing
    const opposite = { [DIR.UP]: DIR.DOWN, [DIR.DOWN]: DIR.UP, [DIR.LEFT]: DIR.RIGHT, [DIR.RIGHT]: DIR.LEFT };
    if (newDir !== opposite[direction]) {
      nextDirection = newDir;
    }
  }
});

startBtn.addEventListener('click', () => {
  if (paused) {
    paused = false;
    overlay.classList.add('hidden');
  } else {
    startGame();
  }
});

// Initial draw
initGame();
draw();
