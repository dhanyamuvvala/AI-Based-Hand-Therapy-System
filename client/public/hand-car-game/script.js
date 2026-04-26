// --- Elements ---
const video = document.getElementById("video");
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const restartBtn = document.getElementById("restartBtn");

// --- Game Variables ---
let car, coins, obstacles, score, lives, handX;
let gameOver = false;

// --- Game Session Data Tracking ---
let gameSessionData = {
  startTime: Date.now(),
  collisions: 0,
  coinsCollected: 0,
  totalCoins: 0,
  deviations: [],
  reactionTimes: [],
  lastDeviationTime: Date.now(),
  lastCoinTime: Date.now()
};

// --- Load Images ---
const carImg = new Image();
carImg.src = "car.png"; // your car image

const coinImg = new Image();
coinImg.src = "coin.png"; // your coin image

const obstacleImg = new Image();
obstacleImg.src = "obstacle.png"; // optional (use rectangle if missing)

let carLoaded = false;
let coinLoaded = false;
let obstacleLoaded = false;

carImg.onload = () => { carLoaded = true; };
coinImg.onload = () => { coinLoaded = true; };
obstacleImg.onload = () => { obstacleLoaded = true; };

// --- Initialize Game ---
function initGame() {
  // Car size increased by 40%
  car = {
    x: canvas.width / 2 - 58, // adjusted center
    y: canvas.height - 150,
    width: 116, // 40% wider than 83
    height: 140 // 40% taller than 100
  };
  coins = [];
  obstacles = [];
  score = 0;
  lives = 3;
  handX = canvas.width / 2;
  gameOver = false;
  restartBtn.style.display = "none";
}

// --- MediaPipe Hand Tracking ---
const hands = new Hands({
  locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`,
});
hands.setOptions({
  maxNumHands: 1,
  modelComplexity: 1,
  minDetectionConfidence: 0.5,
  minTrackingConfidence: 0.5,
});
hands.onResults((results) => {
  if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
    // Use index finger tip (landmark 8) instead of wrist for better control
    const indexTip = results.multiHandLandmarks[0][8];
    handX = (1 - indexTip.x) * canvas.width;
  }
});

// --- Camera Setup ---
const camera = new Camera(video, {
  onFrame: async () => { await hands.send({ image: video }); },
  width: 640,
  height: 480,
});
video.width = 640;
video.height = 480;
camera.start();

// --- Game Functions ---
function drawCar() {
  if (carLoaded) ctx.drawImage(carImg, car.x, car.y, car.width, car.height);
  else { ctx.fillStyle = "red"; ctx.fillRect(car.x, car.y, car.width, car.height); }
}

function drawCoins() {
  coins.forEach(c => {
    if (coinLoaded) ctx.drawImage(coinImg, c.x, c.y, 40, 40);
    else {
      ctx.beginPath();
      ctx.arc(c.x + 20, c.y + 20, 20, 0, Math.PI * 2);
      ctx.fillStyle = "gold";
      ctx.fill();
      ctx.closePath();
    }
  });
}

function drawObstacles() {
  obstacles.forEach(o => {
    if (obstacleLoaded) ctx.drawImage(obstacleImg, o.x, o.y, 50, 50);
    else { ctx.fillStyle = "black"; ctx.fillRect(o.x, o.y, 50, 50); }
  });
}

function spawnCoin() {
  if (Math.random() < 0.02) {
    coins.push({ x: Math.random() * (canvas.width - 40), y: -40 });
    gameSessionData.totalCoins++;
    // Mark when new coin spawns
    gameSessionData.lastCoinTime = Date.now();
  }
}

function spawnObstacle() {
  if (Math.random() < 0.01)
    obstacles.push({ x: Math.random() * (canvas.width - 50), y: -50 });
}

// --- Make coins and obstacles slower ---
function moveCoins() {
  coins.forEach(c => c.y += 2.5); // slower (was 5)
  coins = coins.filter(c => c.y < canvas.height);
}

function moveObstacles() {
  obstacles.forEach(o => o.y += 3); // slower (was 6)
  obstacles = obstacles.filter(o => o.y < canvas.height);
}

function detectCollisions() {
  coins.forEach((c, i) => {
    if (car.x < c.x + 40 && car.x + car.width > c.x && car.y < c.y + 40 && car.y + car.height > c.y) {
      coins.splice(i, 1);
      score += 10;
      gameSessionData.coinsCollected++;
      gameSessionData.totalCoins++;
      
      // Track reaction time (time since last coin spawn)
      const now = Date.now();
      const reactionTime = now - gameSessionData.lastCoinTime;
      gameSessionData.reactionTimes.push(reactionTime);
      gameSessionData.lastCoinTime = now;
    }
  });

  obstacles.forEach((o, i) => {
    if (car.x < o.x + 50 && car.x + car.width > o.x && car.y < o.y + 50 && car.y + car.height > o.y) {
      obstacles.splice(i, 1);
      lives--;
      gameSessionData.collisions++;
      if (lives <= 0) {
        gameOver = true;
        restartBtn.style.display = "inline-block";
        saveHandCarGameData();
      }
    }
  });
}

function updateCar() {
  const speed = 0.2;
  car.x += (handX - car.x - car.width / 2) * speed;
  if (car.x < 0) car.x = 0;
  if (car.x > canvas.width - car.width) car.x = canvas.width - car.width;
  
  // Track path deviation (center position = canvas.width/2)
  const centerX = canvas.width / 2;
  const deviation = Math.abs(car.x + car.width/2 - centerX);
  const now = Date.now();
  if (now - gameSessionData.lastDeviationTime > 100) { // Sample every 100ms
    gameSessionData.deviations.push(deviation);
    gameSessionData.lastDeviationTime = now;
  }
}

function drawScore() {
  ctx.fillStyle = "black";
  ctx.font = "24px Arial";
  ctx.fillText("Score: " + score, 20, 40);
  ctx.fillText("Lives: " + lives, 20, 70);
}

// --- Game Loop ---
function gameLoop() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#a9a9a9";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  if (!gameOver) {
    spawnCoin();
    spawnObstacle();
    moveCoins();
    moveObstacles();
    detectCollisions();
    updateCar();
    drawCoins();
    drawObstacles();
    drawCar();
    drawScore();
    requestAnimationFrame(gameLoop);
  } else {
    ctx.fillStyle = "black";
    ctx.font = "48px Arial";
    ctx.fillText("Game Over", canvas.width / 2 - 120, canvas.height / 2);
    drawCar();
    drawCoins();
    drawObstacles();
    drawScore();
  }
}

function saveHandCarGameData() {
  const accuracy = gameSessionData.totalCoins > 0 
    ? (gameSessionData.coinsCollected / gameSessionData.totalCoins) * 100 
    : 0;
  
  // Calculate average reaction time
  const avgReactionTime = gameSessionData.reactionTimes.length > 0
    ? gameSessionData.reactionTimes.reduce((a, b) => a + b, 0) / gameSessionData.reactionTimes.length
    : 0;
    
  const gameData = {
    accuracy: Math.round(accuracy),
    collisions: gameSessionData.collisions,
    coinsCollected: gameSessionData.coinsCollected,
    score: score,
    deviations: gameSessionData.deviations,
    reactionTimes: gameSessionData.reactionTimes,
    avgReactionTime: Math.round(avgReactionTime),
    gameType: "Hand Car Game",
    timestamp: Date.now()
  };
  
  // Save as latest game
  localStorage.setItem('latestHandCarGame', JSON.stringify(gameData));
  
  // Shift old games and add new one
  for (let i = 4; i > 0; i--) {
    const old = localStorage.getItem(`handCarGameData_${i - 1}`);
    if (old) {
      localStorage.setItem(`handCarGameData_${i}`, old);
    }
  }
  localStorage.setItem('handCarGameData_0', JSON.stringify(gameData));
  
  console.log('Hand Car Game data saved:', gameData);
}

// --- Restart Button ---
restartBtn.addEventListener("click", () => {
  initGame();
  gameSessionData = {
    startTime: Date.now(),
    collisions: 0,
    coinsCollected: 0,
    totalCoins: 0,
    deviations: [],
    reactionTimes: [],
    lastDeviationTime: Date.now(),
    lastCoinTime: Date.now()
  };
  gameLoop();
});

// --- Initialize Game ---
function initGame() {
  // Reset game session data
  gameSessionData = {
    startTime: Date.now(),
    collisions: 0,
    coinsCollected: 0,
    totalCoins: 0,
    deviations: [],
    reactionTimes: [],
    lastDeviationTime: Date.now(),
    lastCoinTime: Date.now()
  };
  
  // Car size increased by 40%
  car = {
    x: canvas.width / 2 - 58, // adjusted center
    y: canvas.height - 150,
    width: 116, // 40% wider than 83
    height: 140 // 40% taller than 100
  };
  coins = [];
  obstacles = [];
  score = 0;
  lives = 3;
  handX = canvas.width / 2;
  gameOver = false;
  restartBtn.style.display = "none";
}

// --- Start Game ---
initGame();
gameLoop();
