// Game State
const gameState = {
    selectedCharacter: null,
    currentLevel: 1,
    lives: 5,
    isRunning: false,
    score: 0
};

// Camera
const camera = {
    x: 0,
    maxX: 1600 // 3 screens wide (800 * 3 = 2400) - 800 = 1600 max camera position
};

// Level configurations (3 screens wide = 2400px)
const levels = {
    1: {
        name: "The Office",
        description: "Avoid the annoying colleagues and reach the exit!",
        backgroundColor: "#f0f0f0",
        width: 2400,
        groundY: 550,
        // Static obstacles (placed in world)
        staticObstacles: [
            { x: 400, y: 490, width: 40, height: 60, type: "colleague", message: "Can you help me with Excel?", health: 2 },
            { x: 900, y: 490, width: 40, height: 60, type: "colleague", message: "Did you get my email?", health: 2 },
            { x: 1400, y: 490, width: 40, height: 60, type: "colleague", message: "Working hard or hardly working?", health: 2 },
            { x: 1800, y: 490, width: 40, height: 60, type: "colleague", message: "Can we have a quick chat?", health: 2 }
        ],
        // Dynamic obstacles spawn configuration
        dynamicSpawns: [
            { x: 600, type: "dropping", delay: 2000 },
            { x: 1100, type: "popping", delay: 3000 },
            { x: 1600, type: "dropping", delay: 2500 },
            { x: 2000, type: "popping", delay: 1500 }
        ],
        exit: { x: 2300, y: 480, width: 50, height: 70 }
    },
    2: {
        name: "The Gym",
        description: "Dodge the overly enthusiastic gym staff!",
        backgroundColor: "#2c3e50",
        width: 2400,
        groundY: 550,
        staticObstacles: [
            { x: 500, y: 490, width: 40, height: 60, type: "trainer", message: "JUST ONE MORE REP!!!", health: 3 },
            { x: 1000, y: 490, width: 40, height: 60, type: "trainer", message: "You call that a squat?", health: 3 },
            { x: 1500, y: 490, width: 40, height: 60, type: "trainer", message: "NO PAIN NO GAIN!", health: 3 },
            { x: 1900, y: 490, width: 40, height: 60, type: "trainer", message: "FEEL THE BURN!", health: 3 }
        ],
        dynamicSpawns: [
            { x: 700, type: "dropping", delay: 1800 },
            { x: 1200, type: "popping", delay: 2200 },
            { x: 1700, type: "dropping", delay: 2000 },
            { x: 2100, type: "popping", delay: 1600 }
        ],
        exit: { x: 2300, y: 480, width: 50, height: 70 }
    },
    3: {
        name: "The Supermarket",
        description: "Help! The grandparents need assistance everywhere!",
        backgroundColor: "#ecf0f1",
        width: 2400,
        groundY: 550,
        staticObstacles: [
            { x: 450, y: 490, width: 40, height: 60, type: "grandparent", message: "Dear, where are the tomatoes?", health: 1 },
            { x: 950, y: 490, width: 40, height: 60, type: "grandparent", message: "Can you reach that for me?", health: 1 },
            { x: 1450, y: 490, width: 40, height: 60, type: "grandparent", message: "Is this on sale?", health: 1 },
            { x: 1850, y: 490, width: 40, height: 60, type: "grandparent", message: "I can't find my glasses!", health: 1 }
        ],
        dynamicSpawns: [
            { x: 650, type: "popping", delay: 2000 },
            { x: 1150, type: "dropping", delay: 2500 },
            { x: 1650, type: "popping", delay: 1800 },
            { x: 2050, type: "dropping", delay: 2200 }
        ],
        exit: { x: 2300, y: 480, width: 50, height: 70 }
    }
};

// Canvas setup
const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');
canvas.width = 800;
canvas.height = 600;

// Player object
const player = {
    x: 100,
    y: 500,
    width: 40,
    height: 50,
    velocityX: 0,
    velocityY: 0,
    speed: 5,
    runSpeed: 9,
    jumpPower: 16,
    isJumping: false,
    isDucking: false,
    onGround: true,
    color: '#f093fb',
    duckedHeight: 25
};

// Physics
const gravity = 0.7;

// Controls
const keys = {
    left: false,
    right: false,
    jump: false,
    duck: false,
    shoot: false,
    run: false
};

// Bullets
let bullets = [];
const bulletSpeed = 12;

// Active obstacles
let activeObstacles = [];
let obstacleWarnings = [];

// Speech bubbles
let activeBubbles = [];

// Spawned obstacles tracker
let spawnedObstacles = new Set();

// Character Selection
document.querySelectorAll('.select-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
        const card = e.target.closest('.character-card');
        const character = card.dataset.character;
        selectCharacter(character);
    });
});

function selectCharacter(character) {
    gameState.selectedCharacter = character;
    
    if (character === 'tal') {
        player.color = '#f093fb';
    } else {
        player.color = '#4facfe';
    }
    
    document.getElementById('player-name').textContent = `Playing as: ${character.charAt(0).toUpperCase() + character.slice(1)}`;
    
    showLevelIntro(1);
}

function showLevelIntro(levelNum) {
    const level = levels[levelNum];
    document.getElementById('level-title').textContent = `Level ${levelNum}: ${level.name}`;
    document.getElementById('level-description').textContent = level.description;
    
    document.getElementById('character-selection').classList.add('hidden');
    document.getElementById('level-intro').classList.remove('hidden');
}

// Start Level Button
document.getElementById('start-level-btn').addEventListener('click', () => {
    document.getElementById('level-intro').classList.add('hidden');
    document.getElementById('game-container').classList.remove('hidden');
    startGame();
});

function startGame() {
    gameState.isRunning = true;
    resetLevel();
    gameLoop();
}

function resetLevel() {
    camera.x = 0;
    player.x = 100;
    player.y = 500;
    player.velocityX = 0;
    player.velocityY = 0;
    player.isJumping = false;
    player.isDucking = false;
    bullets = [];
    activeObstacles = [];
    obstacleWarnings = [];
    activeBubbles = [];
    spawnedObstacles.clear();
    
    // Copy static obstacles
    const currentLevel = levels[gameState.currentLevel];
    activeObstacles = JSON.parse(JSON.stringify(currentLevel.staticObstacles));
}

// Keyboard controls
document.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') keys.left = true;
    if (e.key === 'ArrowRight') keys.right = true;
    if (e.key === 'ArrowUp' || e.key === ' ') {
        e.preventDefault();
        keys.jump = true;
    }
    if (e.key === 'ArrowDown') {
        e.preventDefault();
        keys.duck = true;
    }
    if (e.key === 'x' || e.key === 'X') {
        e.preventDefault();
        keys.shoot = true;
    }
    if (e.key === 'Shift') keys.run = true;
});

document.addEventListener('keyup', (e) => {
    if (e.key === 'ArrowLeft') keys.left = false;
    if (e.key === 'ArrowRight') keys.right = false;
    if (e.key === 'ArrowUp' || e.key === ' ') keys.jump = false;
    if (e.key === 'ArrowDown') keys.duck = false;
    if (e.key === 'x' || e.key === 'X') keys.shoot = false;
    if (e.key === 'Shift') keys.run = false;
});

// Game Loop
let lastShootTime = 0;
const shootCooldown = 300; // milliseconds

function gameLoop() {
    if (!gameState.isRunning) return;
    
    update();
    draw();
    requestAnimationFrame(gameLoop);
}

function update() {
    const currentLevel = levels[gameState.currentLevel];
    const currentTime = Date.now();
    
    // Ducking
    if (keys.duck && player.onGround) {
        player.isDucking = true;
        player.height = player.duckedHeight;
    } else {
        player.isDucking = false;
        player.height = 50;
    }
    
    // Horizontal movement
    const currentSpeed = keys.run ? player.runSpeed : player.speed;
    
    if (keys.left) {
        player.velocityX = -currentSpeed;
    } else if (keys.right) {
        player.velocityX = currentSpeed;
    } else {
        player.velocityX = 0;
    }
    
    player.x += player.velocityX;
    
    // Keep player in world bounds
    if (player.x < 0) player.x = 0;
    if (player.x + player.width > currentLevel.width) {
        player.x = currentLevel.width - player.width;
    }
    
    // Update camera to follow player
    camera.x = player.x - canvas.width / 3;
    if (camera.x < 0) camera.x = 0;
    if (camera.x > camera.maxX) camera.x = camera.maxX;
    
    // Jumping
    if (keys.jump && player.onGround && !player.isJumping && !player.isDucking) {
        player.velocityY = -player.jumpPower;
        player.isJumping = true;
        player.onGround = false;
    }
    
    // Apply gravity
    player.velocityY += gravity;
    player.y += player.velocityY;
    
    // Ground collision
    if (player.y + player.height >= currentLevel.groundY) {
        player.y = currentLevel.groundY - player.height;
        player.velocityY = 0;
        player.onGround = true;
        player.isJumping = false;
    }
    
    // Shooting
    if (keys.shoot && currentTime - lastShootTime > shootCooldown) {
        shoot();
        lastShootTime = currentTime;
    }
    
    // Update bullets
    bullets = bullets.filter(bullet => {
        bullet.x += bullet.velocityX;
        
        // Remove if off screen
        if (bullet.x > camera.x + canvas.width || bullet.x < camera.x) {
            return false;
        }
        
        // Check collision with obstacles
        for (let i = activeObstacles.length - 1; i >= 0; i--) {
            const obstacle = activeObstacles[i];
            if (checkCollision(bullet, obstacle)) {
                obstacle.health--;
                if (obstacle.health <= 0) {
                    activeObstacles.splice(i, 1);
                }
                return false; // Remove bullet
            }
        }
        
        return true;
    });
    
    // Spawn dynamic obstacles based on player position
    currentLevel.dynamicSpawns.forEach((spawn, index) => {
        const spawnKey = `${gameState.currentLevel}-${index}`;
        const playerDistance = Math.abs(player.x - spawn.x);
        
        if (playerDistance < 400 && !spawnedObstacles.has(spawnKey)) {
            spawnedObstacles.add(spawnKey);
            
            if (spawn.type === 'dropping') {
                // Show warning first
                obstacleWarnings.push({
                    x: spawn.x,
                    y: 400,
                    type: 'dropping',
                    timer: 60, // frames
                    spawnX: spawn.x
                });
            } else if (spawn.type === 'popping') {
                // Show warning first
                obstacleWarnings.push({
                    x: spawn.x,
                    y: currentLevel.groundY - 20,
                    type: 'popping',
                    timer: 60,
                    spawnX: spawn.x
                });
            }
        }
    });
    
    // Update warnings and spawn obstacles
    obstacleWarnings = obstacleWarnings.filter(warning => {
        warning.timer--;
        
        if (warning.timer <= 0) {
            // Spawn the actual obstacle
            if (warning.type === 'dropping') {
                activeObstacles.push({
                    x: warning.spawnX,
                    y: 0,
                    width: 40,
                    height: 60,
                    velocityY: 5,
                    type: 'dropping',
                    message: "Watch out!",
                    health: 2
                });
            } else if (warning.type === 'popping') {
                activeObstacles.push({
                    x: warning.spawnX,
                    y: currentLevel.groundY - 60,
                    width: 40,
                    height: 60,
                    type: 'popping',
                    message: "Surprise!",
                    health: 2
                });
            }
            return false;
        }
        return true;
    });
    
    // Update dynamic obstacles
    activeObstacles.forEach(obstacle => {
        if (obstacle.type === 'dropping' && obstacle.velocityY) {
            obstacle.y += obstacle.velocityY;
            if (obstacle.y + obstacle.height >= currentLevel.groundY) {
                obstacle.y = currentLevel.groundY - obstacle.height;
                obstacle.velocityY = 0;
            }
        }
    });
    
    // Check obstacle collision with player
    activeBubbles = [];
    
    for (let i = activeObstacles.length - 1; i >= 0; i--) {
        const obstacle = activeObstacles[i];
        const distance = Math.abs((player.x + player.width/2) - (obstacle.x + obstacle.width/2));
        
        // Show speech bubble when close
        if (distance < 150 && obstacle.message) {
            activeBubbles.push({
                x: obstacle.x + obstacle.width/2,
                y: obstacle.y - 40,
                message: obstacle.message
            });
        }
        
        // Check collision
        if (checkCollision(player, obstacle)) {
            activeObstacles.splice(i, 1);
            loseLife();
        }
    }
    
    // Check if reached exit
    if (checkCollision(player, currentLevel.exit)) {
        levelComplete();
    }
}

function shoot() {
    const bulletY = player.isDucking ? player.y + player.height / 2 : player.y + player.height / 2;
    
    bullets.push({
        x: player.x + player.width,
        y: bulletY,
        width: 10,
        height: 5,
        velocityX: bulletSpeed
    });
}

function draw() {
    const currentLevel = levels[gameState.currentLevel];
    
    // Clear canvas
    ctx.fillStyle = currentLevel.backgroundColor;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Draw ground
    ctx.fillStyle = '#8B4513';
    ctx.fillRect(0 - camera.x, currentLevel.groundY, currentLevel.width, 50);
    
    // Draw distance markers (every 800px = 1 screen)
    ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
    for (let i = 800; i < currentLevel.width; i += 800) {
        ctx.fillRect(i - camera.x, 0, 2, canvas.height);
    }
    
    // Draw warnings
    obstacleWarnings.forEach(warning => {
        const screenX = warning.x - camera.x;
        
        if (warning.type === 'dropping') {
            // Shadow on ground
            ctx.fillStyle = `rgba(0, 0, 0, ${0.3 + (60 - warning.timer) / 100})`;
            ctx.beginPath();
            ctx.ellipse(screenX + 20, currentLevel.groundY - 5, 30, 10, 0, 0, Math.PI * 2);
            ctx.fill();
            
            // Flashing indicator
            if (Math.floor(warning.timer / 10) % 2 === 0) {
                ctx.fillStyle = 'rgba(255, 0, 0, 0.5)';
                ctx.fillRect(screenX, warning.y, 40, 20);
                ctx.fillStyle = '#fff';
                ctx.font = 'bold 16px Arial';
                ctx.textAlign = 'center';
                ctx.fillText('!', screenX + 20, warning.y + 15);
            }
        } else if (warning.type === 'popping') {
            // Ground cracks
            ctx.strokeStyle = `rgba(139, 69, 19, ${0.5 + (60 - warning.timer) / 100})`;
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(screenX + 10, warning.y);
            ctx.lineTo(screenX + 15, warning.y + 10);
            ctx.moveTo(screenX + 30, warning.y);
            ctx.lineTo(screenX + 25, warning.y + 10);
            ctx.stroke();
            
            // Flashing indicator
            if (Math.floor(warning.timer / 10) % 2 === 0) {
                ctx.fillStyle = 'rgba(255, 165, 0, 0.7)';
                ctx.fillRect(screenX, warning.y - 30, 40, 20);
                ctx.fillStyle = '#fff';
                ctx.font = 'bold 16px Arial';
                ctx.textAlign = 'center';
                ctx.fillText('!', screenX + 20, warning.y - 15);
            }
        }
    });
    
    // Draw obstacles
    activeObstacles.forEach(obstacle => {
        const screenX = obstacle.x - camera.x;
        
        // Body
        ctx.fillStyle = obstacle.type === 'trainer' ? '#c0392b' : 
                       obstacle.type === 'grandparent' ? '#95a5a6' : '#e74c3c';
        ctx.fillRect(screenX, obstacle.y, obstacle.width, obstacle.height);
        
        // Head
        ctx.fillStyle = '#f39c12';
        ctx.beginPath();
        ctx.arc(screenX + obstacle.width/2, obstacle.y - 10, 15, 0, Math.PI * 2);
        ctx.fill();
        
        // Eyes
        ctx.fillStyle = '#000';
        ctx.fillRect(screenX + obstacle.width/2 - 7, obstacle.y - 15, 4, 4);
        ctx.fillRect(screenX + obstacle.width/2 + 3, obstacle.y - 15, 4, 4);
        
        // Health bar (if damaged)
        if (obstacle.health < (obstacle.type === 'trainer' ? 3 : obstacle.type === 'grandparent' ? 1 : 2)) {
            const maxHealth = obstacle.type === 'trainer' ? 3 : obstacle.type === 'grandparent' ? 1 : 2;
            const healthWidth = 40;
            const healthHeight = 5;
            
            ctx.fillStyle = '#000';
            ctx.fillRect(screenX, obstacle.y - 30, healthWidth, healthHeight);
            ctx.fillStyle = '#0f0';
            ctx.fillRect(screenX, obstacle.y - 30, (obstacle.health / maxHealth) * healthWidth, healthHeight);
        }
    });
    
    // Draw exit
    const exitX = currentLevel.exit.x - camera.x;
    ctx.fillStyle = '#27ae60';
    ctx.fillRect(exitX, currentLevel.exit.y, currentLevel.exit.width, currentLevel.exit.height);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 16px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('EXIT', exitX + currentLevel.exit.width/2, currentLevel.exit.y + 35);
    
    // Draw player
    const playerScreenX = player.x - camera.x;
    
    // Body
    ctx.fillStyle = player.color;
    ctx.fillRect(playerScreenX, player.y, player.width, player.height);
    
    // Head (only if not ducking completely)
    if (!player.isDucking || player.height > 20) {
        ctx.fillStyle = '#f39c12';
        ctx.beginPath();
        const headY = player.isDucking ? player.y - 5 : player.y - 10;
        ctx.arc(playerScreenX + player.width/2, headY, 15, 0, Math.PI * 2);
        ctx.fill();
        
        // Eyes
        ctx.fillStyle = '#000';
        ctx.fillRect(playerScreenX + player.width/2 - 7, headY - 5, 4, 4);
        ctx.fillRect(playerScreenX + player.width/2 + 3, headY - 5, 4, 4);
    }
    
    // Draw bullets
    ctx.fillStyle = '#FFD700';
    bullets.forEach(bullet => {
        const bulletScreenX = bullet.x - camera.x;
        ctx.fillRect(bulletScreenX, bullet.y, bullet.width, bullet.height);
        // Add glow
        ctx.fillStyle = 'rgba(255, 215, 0, 0.5)';
        ctx.fillRect(bulletScreenX - 2, bullet.y - 1, bullet.width + 4, bullet.height + 2);
        ctx.fillStyle = '#FFD700';
    });
    
    // Draw speech bubbles
    activeBubbles.forEach(bubble => {
        drawSpeechBubble(bubble.x - camera.x, bubble.y, bubble.message);
    });
    
    // Draw progress bar
    const progressBarWidth = 200;
    const progressBarHeight = 20;
    const progressBarX = canvas.width - progressBarWidth - 20;
    const progressBarY = 10;
    
    const progress = player.x / currentLevel.width;
    
    ctx.fillStyle = '#000';
    ctx.fillRect(progressBarX, progressBarY, progressBarWidth, progressBarHeight);
    ctx.fillStyle = '#27ae60';
    ctx.fillRect(progressBarX, progressBarY, progressBarWidth * progress, progressBarHeight);
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 2;
    ctx.strokeRect(progressBarX, progressBarY, progressBarWidth, progressBarHeight);
    
    ctx.fillStyle = '#fff';
    ctx.font = '12px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('Progress', progressBarX + progressBarWidth/2, progressBarY + 15);
}

function drawSpeechBubble(x, y, message) {
    const padding = 10;
    const maxWidth = 150;
    
    ctx.font = '14px Arial';
    const lines = wrapText(message, maxWidth);
    const lineHeight = 18;
    const bubbleHeight = lines.length * lineHeight + padding * 2;
    const bubbleWidth = maxWidth + padding * 2;
    
    const bubbleX = x - bubbleWidth/2;
    const bubbleY = y - bubbleHeight;
    
    // Check if bubble would be off screen
    if (bubbleX < 10 || bubbleX + bubbleWidth > canvas.width - 10) return;
    
    ctx.fillStyle = '#fff';
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 2;
    
    ctx.beginPath();
    ctx.roundRect(bubbleX, bubbleY, bubbleWidth, bubbleHeight, 10);
    ctx.fill();
    ctx.stroke();
    
    // Pointer
    ctx.beginPath();
    ctx.moveTo(x - 10, bubbleY + bubbleHeight);
    ctx.lineTo(x, bubbleY + bubbleHeight + 10);
    ctx.lineTo(x + 10, bubbleY + bubbleHeight);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    
    // Text
    ctx.fillStyle = '#000';
    ctx.textAlign = 'center';
    lines.forEach((line, i) => {
        ctx.fillText(line, x, bubbleY + padding + lineHeight * (i + 1));
    });
}

function wrapText(text, maxWidth) {
    const words = text.split(' ');
    const lines = [];
    let currentLine = '';
    
    words.forEach(word => {
        const testLine = currentLine + word + ' ';
        const metrics = ctx.measureText(testLine);
        
        if (metrics.width > maxWidth && currentLine !== '') {
            lines.push(currentLine.trim());
            currentLine = word + ' ';
        } else {
            currentLine = testLine;
        }
    });
    
    lines.push(currentLine.trim());
    return lines;
}

function checkCollision(rect1, rect2) {
    return rect1.x < rect2.x + rect2.width &&
           rect1.x + rect1.width > rect2.x &&
           rect1.y < rect2.y + rect2.height &&
           rect1.y + rect1.height > rect2.y;
}

function loseLife() {
    gameState.lives--;
    updateLivesDisplay();
    
    if (gameState.lives <= 0) {
        gameOver(false);
    } else {
        // Brief invincibility - move player back
        player.x = Math.max(50, player.x - 100);
    }
}

function updateLivesDisplay() {
    const hearts = '❤️'.repeat(gameState.lives);
    document.getElementById('lives').textContent = `Lives: ${hearts}`;
}

function levelComplete() {
    gameState.isRunning = false;
    
    if (gameState.currentLevel < 3) {
        document.getElementById('game-over-title').textContent = 'Level Complete!';
        document.getElementById('game-over-message').textContent = `You survived ${levels[gameState.currentLevel].name}! Ready for the next challenge?`;
        document.getElementById('next-level-btn').style.display = 'inline-block';
    } else {
        document.getElementById('game-over-title').textContent = 'You Win!';
        document.getElementById('game-over-message').textContent = `You've survived all the annoying people! You're a legend!`;
        document.getElementById('next-level-btn').style.display = 'none';
    }
    
    document.getElementById('game-container').classList.add('hidden');
    document.getElementById('game-over').classList.remove('hidden');
}

function gameOver(won) {
    gameState.isRunning = false;
    
    document.getElementById('game-over-title').textContent = won ? 'Level Complete!' : 'Game Over!';
    document.getElementById('game-over-message').textContent = won ? 
        'Great job avoiding those annoying people!' : 
        'You got caught! Try again!';
    
    document.getElementById('game-container').classList.add('hidden');
    document.getElementById('game-over').classList.remove('hidden');
}

// Next Level Button
document.getElementById('next-level-btn').addEventListener('click', () => {
    gameState.currentLevel++;
    gameState.lives = 5;
    updateLivesDisplay();
    document.getElementById('level-info').textContent = `Level ${gameState.currentLevel}: ${levels[gameState.currentLevel].name}`;
    showLevelIntro(gameState.currentLevel);
    document.getElementById('game-over').classList.add('hidden');
});

// Restart Button
document.getElementById('restart-btn').addEventListener('click', () => {
    gameState.currentLevel = 1;
    gameState.lives = 5;
    updateLivesDisplay();
    document.getElementById('level-info').textContent = `Level 1: ${levels[1].name}`;
    showLevelIntro(1);
    document.getElementById('game-over').classList.add('hidden');
});