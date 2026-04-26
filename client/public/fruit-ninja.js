const video = document.getElementById('video');
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

let score = 0;
let lives = 3;
let fruits = [];
let slicedFruits = [];
let explosions = [];
let gameActive = true;

// Game data tracking for analytics
let gameSessionData = {
  reactionTimes: [],
  fruitSliced: 0,
  fruitsMissed: 0,
  bombsHit: 0,
  startTime: Date.now(),
  sessionStartTime: Date.now(),
  fatigueData: [],
};

// Get score and lives elements
const scoreEl = document.getElementById('score');
const livesEl = document.getElementById('lives');

// Position score and lives for better visibility during gameplay
// Remove existing score and lives elements if they exist
if (scoreEl) scoreEl.remove();
if (livesEl) livesEl.remove();

// Create new score and lives elements with proper styling
const scoreDisplay = document.createElement('div');
scoreDisplay.id = 'score';
scoreDisplay.style.position = 'absolute';
scoreDisplay.style.top = '30px';
scoreDisplay.style.left = '30px';
scoreDisplay.style.fontSize = '28px';
scoreDisplay.style.fontWeight = 'bold';
scoreDisplay.style.color = 'white';
scoreDisplay.style.textShadow = '2px 2px 4px #000, -2px -2px 4px #000, 2px -2px 4px #000, -2px 2px 4px #000';
scoreDisplay.style.zIndex = '1000';
document.body.appendChild(scoreDisplay);

const livesDisplay = document.createElement('div');
livesDisplay.id = 'lives';
livesDisplay.style.position = 'absolute';
livesDisplay.style.top = '30px';
livesDisplay.style.right = '30px';
livesDisplay.style.fontSize = '28px';
livesDisplay.style.fontWeight = 'bold';
livesDisplay.style.color = 'white';
livesDisplay.style.textShadow = '2px 2px 4px #000, -2px -2px 4px #000, 2px -2px 4px #000, -2px 2px 4px #000';
livesDisplay.style.zIndex = '1000';
document.body.appendChild(livesDisplay);

// Add restart button
const restartBtn = document.createElement('button');
restartBtn.id = 'restartBtn';
restartBtn.textContent = 'Restart Game';
restartBtn.style.position = 'absolute';
restartBtn.style.bottom = '30px';
restartBtn.style.left = '50%';
restartBtn.style.transform = 'translateX(-50%)';
restartBtn.style.padding = '10px 20px';
restartBtn.style.fontSize = '20px';
restartBtn.style.borderRadius = '5px';
restartBtn.style.border = 'none';
restartBtn.style.backgroundColor = '#4CAF50';
restartBtn.style.color = 'white';
restartBtn.style.cursor = 'pointer';
restartBtn.style.display = 'none';
restartBtn.style.zIndex = '1000';
restartBtn.onclick = restartGame;
document.body.appendChild(restartBtn);

function restartGame() {
    score = 0;
    lives = 3;
    fruits = [];
    slicedFruits = [];
    explosions = [];
    gameActive = true;
    
    // Reset game session data
    gameSessionData = {
      reactionTimes: [],
      fruitSliced: 0,
      fruitsMissed: 0,
      bombsHit: 0,
      startTime: Date.now(),
      sessionStartTime: Date.now(),
      fatigueData: [],
    };
    
    updateUI();
    restartBtn.style.display = 'none';
    if (typeof gameLoop !== 'undefined') {
        cancelAnimationFrame(gameLoop);
    }
    draw();
}

scoreDisplay.textContent = `Score: ${score}`;
livesDisplay.textContent = `Lives: ${lives}`;

// Initialize hand tracking variables
let handX = window.innerWidth / 2, handY = window.innerHeight / 2; // Start in the center
let hands, camera;
let lastHandUpdate = 0;

// Function to initialize webcam and hand tracking
function initWebcam() {
  // Start webcam
  navigator.mediaDevices.getUserMedia({ 
    video: { 
      width: { ideal: 1280 },
      height: { ideal: 720 },
      facingMode: 'user'
    } 
  })
  .then(stream => {
    video.srcObject = stream;
    video.onloadedmetadata = () => {
      video.play();
      
      // Initialize hand tracking
      hands = new Hands({ 
        locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}` 
      });
      
      hands.setOptions({
        maxNumHands: 1,
        modelComplexity: 1,
        minDetectionConfidence: 0.5,  // Lowered for better detection
        minTrackingConfidence: 0.3     // Lowered for smoother tracking
      });
      
      hands.onResults((results) => {
          if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
            const now = Date.now();
            // Only update position if it's been at least 8ms since last update (~120fps)
            if (now - lastHandUpdate > 8) {
              const tip = results.multiHandLandmarks[0][8]; // Index finger tip
              // Invert X-axis to match the mirrored video display (selfie camera mode)
              const targetX = (1 - tip.x) * canvas.width;
              const targetY = tip.y * canvas.height;
            // Add some smoothing for better control
            handX += (targetX - handX) * 0.95;  // Increased to 0.95 for maximum responsiveness
            handY += (targetY - handY) * 0.95;
            lastHandUpdate = now;
          }
        }
      });
      
      // Start the camera with hand tracking
      camera = new Camera(video, {
        onFrame: async () => {
          if (hands) {
            await hands.send({ image: video });
          }
        },
        width: canvas.width,
        height: canvas.height
      });
      
      camera.start();
    };
  })
  .catch(error => {
    console.error("Webcam error:", error);
    showCameraMessage();
    
    // Fallback to mouse controls if webcam fails
    document.addEventListener('mousemove', (e) => {
      handX = e.clientX;
      handY = e.clientY;
    });
    
    // Also respond to touch events for mobile
    document.addEventListener('touchmove', (e) => {
      e.preventDefault();
      const touch = e.touches[0];
      handX = touch.clientX;
      handY = touch.clientY;
    }, { passive: false });
  });
}

// Initialize the webcam when the page loads
initWebcam();

// Fruit/bomb spawner
function spawnFruitOrBomb() {
  if (!gameActive) return;
  
  const isBomb = Math.random() < 0.2;
  const x = Math.random() * (canvas.width - 100);
  const y = canvas.height + 50;
  const speed = Math.random() * 1 + 0.5;  // Slower speed
  const size = 50;
  
  const spawnTime = Date.now();
  
  if (isBomb) {
    fruits.push({ 
      x, y, speed, size,
      emoji: '💣',
      color: '#333',
      isBomb: true, 
      sliced: false,
      spawnTime: spawnTime
    });
  } else {
    const fruitsList = [
      { emoji: '🍎', color: '#ff0000' },
      { emoji: '🍌', color: '#ffd700' },
      { emoji: '🍍', color: '#ffd700' },
      { emoji: '🍓', color: '#ff0000' },
      { emoji: '🍊', color: '#ffa500' },
      { emoji: '🍋', color: '#ffff00' },
      { emoji: '🍉', color: '#ff6347' },
      { emoji: '🍇', color: '#800080' }
    ];
    const fruit = fruitsList[Math.floor(Math.random() * fruitsList.length)];
    
    fruits.push({ 
      x, y, speed, size,
      emoji: fruit.emoji,
      color: fruit.color,
      isBomb: false, 
      sliced: false,
      spawnTime: spawnTime
    });
  }
}

// Check for fruits that went off-screen
function checkMissedFruits() {
  for (let i = fruits.length - 1; i >= 0; i--) {
    if (fruits[i].y < -100 && !fruits[i].sliced) {
      // Track missed fruits
      if (!fruits[i].isBomb) {
        gameSessionData.fruitsMissed++;
      }
      fruits.splice(i, 1);
    }
  }
}

// Main game loop
let gameLoop;
function draw() {
  if (!gameActive) return;
  
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Draw a semi-transparent background if camera is not available
  if (!video.srcObject) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }

  // Update fruit positions and draw them
  for (let i = fruits.length - 1; i >= 0; i--) {
    const fruit = fruits[i];
    fruit.y -= fruit.speed;
    
    // Draw fruit
    ctx.font = `${fruit.size}px Arial`;
    ctx.fillStyle = fruit.color;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(fruit.emoji, fruit.x + fruit.size/2, fruit.y + fruit.size/2);
    
    // Check for slice
    const dist = Math.hypot(handX - (fruit.x + fruit.size/2), handY - (fruit.y + fruit.size/2));
    if (dist < fruit.size/2 && !fruit.sliced) {
      fruit.sliced = true;
      const now = Date.now();
      
      if (fruit.isBomb) {
        lives--;
        gameSessionData.bombsHit++;
        explosions.push({ 
          x: fruit.x, 
          y: fruit.y, 
          time: now,
          size: fruit.size * 2
        });
      } else {
        score += 2;
        gameSessionData.fruitSliced++;
        
        // Calculate reaction time (time from fruit spawn to slice)
        const reactionTime = now - fruit.spawnTime;
        gameSessionData.reactionTimes.push({
          fruit: gameSessionData.fruitSliced,
          time: reactionTime
        });
        
        // Track fatigue (performance over time)
        const sessionProgress = (now - gameSessionData.sessionStartTime) / 60000; // minutes
        const currentAccuracy = (gameSessionData.fruitSliced / (gameSessionData.fruitSliced + gameSessionData.fruitsMissed + gameSessionData.bombsHit)) * 100;
        gameSessionData.fatigueData.push({
          index: gameSessionData.fruitSliced,
          accuracy: currentAccuracy || 0,
          sessionProgress: sessionProgress
        });
        
        // Create two halves of the fruit
        slicedFruits.push({
          x: fruit.x,
          y: fruit.y,
          emoji: fruit.emoji,
          color: fruit.color,
          size: fruit.size,
          angle1: Math.random() * Math.PI / 2 - Math.PI/4,
          angle2: Math.random() * Math.PI / 2 + Math.PI*3/4,
          speed1: Math.random() * 3 + 2,
          speed2: Math.random() * 3 + 2,
          time: now
        });
      }
      
      fruits.splice(i, 1);
      updateUI();
      
      if (lives <= 0) {
        gameOver();
        return;
      }
    }
  }

  // Check for missed fruits
  checkMissedFruits();
  
  // Draw sliced fruits
  drawSlicedFruits();
  
  // Draw explosions
  drawExplosions();
  
  // Draw hand pointer (only if camera is available)
  if (video.srcObject) {
    drawHandPointer();
  } else {
    // Draw mouse pointer instead
    drawMousePointer();
  }
  
  gameLoop = requestAnimationFrame(draw);
}

let mouseX = 0;
let mouseY = 0;

// Track mouse movement for fallback controls
document.addEventListener('mousemove', (e) => {
  mouseX = e.clientX;
  mouseY = e.clientY;
});

// Track touch events for mobile
document.addEventListener('touchmove', (e) => {
  e.preventDefault();
  const touch = e.touches[0];
  mouseX = touch.clientX;
  mouseY = touch.clientY;
}, { passive: false });

function drawHandPointer() {
  // Draw a circle at the hand position with a trail effect
  const gradient = ctx.createRadialGradient(
    handX, handY, 5,
    handX, handY, 25
  );
  gradient.addColorStop(0, 'rgba(255, 0, 0, 0.8)');
  gradient.addColorStop(1, 'rgba(255, 100, 100, 0.2)');
  
  // Draw outer glow
  ctx.beginPath();
  ctx.arc(handX, handY, 25, 0, Math.PI * 2);
  ctx.fillStyle = gradient;
  ctx.fill();
  
  // Draw main circle
  ctx.beginPath();
  ctx.arc(handX, handY, 15, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255, 0, 0, 0.7)';
  ctx.fill();
  
  // Draw border
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
  ctx.stroke();
  
  // Draw center dot
  ctx.beginPath();
  ctx.arc(handX, handY, 5, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255, 255, 255, 1)';
  ctx.fill();
  
  // Draw crosshair for better visibility
  ctx.beginPath();
  ctx.moveTo(handX - 20, handY);
  ctx.lineTo(handX + 20, handY);
  ctx.moveTo(handX, handY - 20);
  ctx.lineTo(handX, handY + 20);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
  ctx.lineWidth = 1;
  ctx.stroke();
}

function drawMousePointer() {
  // Draw a circle at the mouse position
  ctx.beginPath();
  ctx.arc(mouseX, mouseY, 15, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(0, 150, 255, 0.5)';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#fff';
  ctx.stroke();
  
  // Draw a small circle in the center
  ctx.beginPath();
  ctx.arc(mouseX, mouseY, 5, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
  ctx.fill();
  
  // Update hand position to follow mouse when camera is not available
  handX = mouseX;
  handY = mouseY;
}

function drawSlicedFruits() {
  const now = Date.now();
  
  for (let i = slicedFruits.length - 1; i >= 0; i--) {
    const fruit = slicedFruits[i];
    const timeAlive = now - fruit.time;
    
    if (timeAlive > 1000) {
      slicedFruits.splice(i, 1);
      continue;
    }
    
    // Calculate position based on time and angle
    const progress = timeAlive / 1000;
    const distance1 = fruit.speed1 * timeAlive / 20;
    const distance2 = fruit.speed2 * timeAlive / 20;
    
    // Save the current context
    ctx.save();
    
    // Draw first half (top)
    ctx.save();
    ctx.font = `${fruit.size}px Arial`;
    ctx.fillStyle = fruit.color;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.translate(fruit.x + fruit.size/2, fruit.y + fruit.size/2);
    ctx.rotate(fruit.angle1 * progress);
    // Draw only half of the emoji by using a clipping path
    ctx.beginPath();
    ctx.rect(-fruit.size/2, -fruit.size/2, fruit.size, fruit.size/2);
    ctx.clip();
    ctx.fillText(fruit.emoji, 0, 0);
    ctx.restore();
    
    // Draw second half (bottom)
    ctx.save();
    ctx.font = `${fruit.size}px Arial`;
    ctx.fillStyle = fruit.color;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.translate(fruit.x + fruit.size/2, fruit.y + fruit.size/2);
    ctx.rotate(fruit.angle2 * progress);
    // Draw the other half of the emoji
    ctx.beginPath();
    ctx.rect(-fruit.size/2, 0, fruit.size, fruit.size/2);
    ctx.clip();
    ctx.fillText(fruit.emoji, 0, 0);
    ctx.restore();
    
    // Restore the context
    ctx.restore();
  }
}

function drawExplosions() {
  const now = Date.now();
  
  for (let i = explosions.length - 1; i >= 0; i--) {
    const exp = explosions[i];
    const timeAlive = now - exp.time;
    
    if (timeAlive > 500) {
      explosions.splice(i, 1);
      continue;
    }
    
    const progress = timeAlive / 500;
    const size = exp.size * (1 + progress * 2);
    const alpha = 1 - progress;
    
    ctx.save();
    ctx.font = `${size}px Arial`;
    ctx.globalAlpha = alpha;
    ctx.fillText('💥', exp.x, exp.y);
    ctx.restore();
  }
}

function updateUI() {
  scoreDisplay.textContent = `Score: ${score}`;
  livesDisplay.textContent = `Lives: ${lives}`;
}

async function saveGameData() {
  try {
    // Calculate overall accuracy
    const totalAttempts = gameSessionData.fruitSliced + gameSessionData.fruitsMissed + gameSessionData.bombsHit;
    const accuracy = totalAttempts > 0 ? (gameSessionData.fruitSliced / totalAttempts) * 100 : 0;
    
    // Calculate average reaction time
    const avgReactionTime = gameSessionData.reactionTimes.length > 0
      ? gameSessionData.reactionTimes.reduce((sum, rt) => sum + rt.time, 0) / gameSessionData.reactionTimes.length
      : 0;
    
    const gameData = {
      accuracy: accuracy,
      fruitSliced: gameSessionData.fruitSliced,
      fruitsMissed: gameSessionData.fruitsMissed,
      bombsHit: gameSessionData.bombsHit,
      avgReactionTime: avgReactionTime,
      reactionTimes: gameSessionData.reactionTimes,
      fatigueData: gameSessionData.fatigueData,
      score: score,
      sessionEndTime: Date.now(),
      sessionDuration: Date.now() - gameSessionData.sessionStartTime
    };
    
    // Store in localStorage to pass to parent window
    localStorage.setItem('latestGameData', JSON.stringify(gameData));
    
    // Also save to history (keep last 5 games)
    let gameHistoryCount = parseInt(localStorage.getItem('gameHistoryCount') || '0');
    gameHistoryCount++;
    
    // Shift games: game_4 -> game_3, game_3 -> game_2, etc.
    for (let i = 4; i >= 1; i--) {
      const oldKey = `gameData_${i - 1}`;
      const newKey = `gameData_${i}`;
      const oldData = localStorage.getItem(oldKey);
      if (oldData) {
        localStorage.setItem(newKey, oldData);
      }
    }
    
    // Save current game as game_0 (most recent)
    localStorage.setItem('gameData_0', JSON.stringify(gameData));
    localStorage.setItem('gameHistoryCount', gameHistoryCount.toString());
    
    console.log('Game data saved to history:', gameData);
    console.log('Total games played:', gameHistoryCount);
  } catch (error) {
    console.error('Error saving game data:', error);
  }
}

function gameOver() {
  gameActive = false;
  
  // Save game data
  saveGameData();
  
  ctx.fillStyle = "rgba(0,0,0,0.85)";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  
  // Game over text
  ctx.fillStyle = "#fff";
  ctx.font = "bold 48px Arial";
  ctx.textAlign = 'center';
  ctx.fillText("Game Over!", canvas.width / 2, canvas.height / 2 - 40);
  
  // Final score
  ctx.font = "32px Arial";
  ctx.fillText(`Final Score: ${score}`, canvas.width / 2, canvas.height / 2 + 20);
  
  // Show restart button
  restartBtn.style.display = 'block';
  
  // Reset text alignment
  ctx.textAlign = 'left';
}

// Show a message about camera access
function showCameraMessage() {
  ctx.fillStyle = "rgba(0,0,0,0.7)";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#fff";
  ctx.font = "24px Arial";
  ctx.fillText("Please allow camera access to play", canvas.width / 2 - 200, canvas.height / 2);
}

// Start the game
setInterval(spawnFruitOrBomb, 1500);  // Fewer fruits overall

// Start with a few fruits immediately
for (let i = 0; i < 2; i++) {  // Start with fewer fruits
  setTimeout(spawnFruitOrBomb, i * 500);
}

draw();

// Handle window resize
window.addEventListener('resize', () => {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  
  // Reinitialize camera if it exists
  if (camera) {
    camera = new Camera(video, {
      onFrame: async () => {
        if (hands) {
          await hands.send({ image: video });
        }
      },
      width: canvas.width,
      height: canvas.height
    });
    camera.start();
  }
});

