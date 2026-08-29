// Conexión con canvas y elementos del HTML
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const winScreen = document.getElementById("winScreen");
const loseScreen = document.getElementById("loseScreen");
const timerDisplay = document.getElementById("timerDisplay");
const retryBtn = document.getElementById("retryBtn");
const bgMusic = document.getElementById("bgMusic");

// Datos del corazón (ahora morado)
const heart = {
  x: 190,
  y: 190,
  size: 20,
  color: "purple"
};

const speed = 5; // velocidad del corazón

// Creamos varios obstáculos en vez de uno solo
const NUM_OBSTACLES = 6;
const obstacles = [];

function createObstacle() {
  return {
    x: Math.random() * (canvas.width - 20), // posición horizontal al azar
    y: Math.random() * -400,                // arrancan escalonados arriba, fuera de la caja
    width: 20,
    height: 20,
    color: "white",
    speed: 10 + Math.random() * 6 // entre 10 y 16, para que no todos vayan igual
  };
}

for (let i = 0; i < NUM_OBSTACLES; i++) {
  obstacles.push(createObstacle());
}

const WIN_TIME = 15;
let survivedTime = 0;
let gameOver = false;

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = heart.color;
  ctx.fillRect(heart.x, heart.y, heart.size, heart.size);

  obstacles.forEach((obstacle) => {
    ctx.fillStyle = obstacle.color;
    ctx.fillRect(obstacle.x, obstacle.y, obstacle.width, obstacle.height);
  });
}

draw();

document.addEventListener("keydown", (event) => {
  if (gameOver) return;

  // Al primer movimiento, intentamos arrancar la música
  bgMusic.play().catch(() => {});

  if (event.key === "ArrowUp") heart.y -= speed;
  if (event.key === "ArrowDown") heart.y += speed;
  if (event.key === "ArrowLeft") heart.x -= speed;
  if (event.key === "ArrowRight") heart.x += speed;

  if (heart.x < 0) heart.x = 0;
  if (heart.y < 0) heart.y = 0;
  if (heart.x + heart.size > canvas.width) heart.x = canvas.width - heart.size;
  if (heart.y + heart.size > canvas.height) heart.y = canvas.height - heart.size;

  draw();
});

function isColliding(obstacle) {
  return (
    heart.x < obstacle.x + obstacle.width &&
    heart.x + heart.size > obstacle.x &&
    heart.y < obstacle.y + obstacle.height &&
    heart.y + heart.size > obstacle.y
  );
}

function updateObstacles() {
  if (gameOver) return;

  let hit = false;

  obstacles.forEach((obstacle) => {
    obstacle.y += obstacle.speed;

    if (obstacle.y > canvas.height) {
      // en vez de solo reiniciar y, le damos nueva posición x al azar también
      obstacle.y = Math.random() * -100;
      obstacle.x = Math.random() * (canvas.width - obstacle.width);
    }

    if (isColliding(obstacle)) {
      hit = true;
    }
  });

  if (hit) {
    loseGame();
    return;
  }

  survivedTime += 0.03;

  timerDisplay.textContent =
    "Sobrevive: " + Math.min(survivedTime, WIN_TIME).toFixed(1) + " / " + WIN_TIME + "s";

  if (survivedTime >= WIN_TIME) {
    winGame();
  }

  draw();
}

function winGame() {
  gameOver = true;
  clearInterval(gameLoop);
  winScreen.classList.add("show");
}

function loseGame() {
  gameOver = true;
  clearInterval(gameLoop);
  loseScreen.classList.add("show");
}

retryBtn.addEventListener("click", () => {
  location.reload();
});

const gameLoop = setInterval(updateObstacles, 30);