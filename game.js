// Game State
const gameState = {
    selectedCharacter: null,
    currentLevel: 1,
    lives: 3,
    isRunning: false
};

// Level configurations
const levels = {
    1: {
        name: "The Office",
        description: "Avoid the annoying colleagues and reach the exit!",
        backgroundColor: "#f0f0f0",
        platforms: [
            { x: 0, y: 550, width: 800, height: 50 }, // Ground
            { x: 200, y: 450, width: 150, height: 20 }, // Platform 1
            { x: 450, y: 350, width: 150, height: 20 }, // Platform 2
            { x: 150, y: 250, width: 120, height: 20 }, // Platform 3
            { x: 500, y: 150, width: 150, height: 20 }  // Platform 4
        ],
        obstacles: [
            { x: 300, y: 490, width: 40, height: 60, type: "colleague", message: "Can you help me with Excel?" },
            { x: 500, y: 290, width: 40, height: 60, type: "colleague", message: "Did you get my email?" },
            { x: 650, y: 90, width: 40, height: 60, type: "colleague", message: "Working hard or hardly working?" }
        ],
        exit: { x: 720, y: 80, width: 50, height: 70 }
    },
    2: {
        name: "The Gym",
        description: "Dodge the overly enthusiastic gym staff!",
        backgroundColor: "#2c3e50",
        platforms: [
            { x: 0, y: 550, width: 800, height: 50 },
            { x: 150, y: 450, width: 120, height: 20 },
            { x: 400, y: 350, width: 150, height: 20 },
            { x: 250, y: 250, width: 100, height: 20 },
            { x: 550, y: 200, width: 150, height: 20 }
        ],
        obstacles: [
            { x: 250, y: 490, width: 40, height: 60, type: "trainer", message: "JUST ONE MORE REP!!!" },
            { x: 450, y: 290, width: 40, height: 60, type: "trainer", message: "You call that a squat?" },
            { x: 600, y: 140, width: 40, height: 60, type: "trainer", message: "NO PAIN NO GAIN!" }
        ],
        exit: { x: 720, y: 130, width: 50, height: 70 }
    },
    3: {
        name: "The Supermarket",
        description: "Help! The grandparents need assistance everywhere!",
        backgroundColor: "#ecf0f1",
        platforms: [
            { x: 0, y: 550, width: 800, height: 50 },
            { x: 100, y: 450, width: 150, height: 20 },
            { x: 350, y: 350, width: 120, height: 20 },
            { x: 200, y: 250, width: 130, height: 20 },
            { x: 500, y: 180, width: 150, height: 20 }
        ],
        obstacles: [
            { x: 350, y: 490, width: 40, height: 60, type: "grandparent", message: "Dear, where are the tomatoes?" },
            { x: 400, y: 290, width: 40, height: 60, type: "grandparent", message: "Can you reach that for me?" },
            { x: 550, y: 120, width: 40, height: 60, type: "grandparent", message: "Is this on sale?" }
        ],
        exit: { x: 720, y: 110, width: 50, height: 70 }
    }
};

// Canvas setup
const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');
canvas.width = 800;
canvas.height = 600;

// Player object
const player = {
    x: 50,
    y: 400,
    width: 40,
    height: 50,
    velocityX: 0,
    velocityY: 0,
    speed: 5,
    runSpeed: 8,
    jumpPower: 15,
    isJumping: false,
    onGround: false,
    color: '#f093fb' // Default color, will change based on character
};

// Physics
const gravity = 0.6;

// Controls
const keys = {
    left: false,
    right: false,
    jump: false,
    run: false
};

// Speech bubbles
let activeBubbles = [];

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
    
    // Set player color based on character
    if (character === 'tal') {
        player.color = '#f093fb';
    } else {
        player.color = '#4facfe';
    }
    
    // Update HUD
    document.getElementById('player-name').textContent = `Playing as: ${character.charAt(0).toUpperCase() + character.slice(1)}`;
    
    // Show level intro
    showLevelIntro(1);
}

function showLevelIntro(levelNum) {
    const level = levels[levelNum];
    document.getElementById('level-title').textContent = `Level ${levelNum}: ${level.name}`;
    document.getElementById('level-description').textContent = level.description;
    
    // Hide character selection, show level intro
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
    resetPlayer();
    gameLoop();
}

function resetPlayer() {
    player.x = 50;
    player.y = 400;
    player.velocityX = 0;
    player.velocityY = 0;
    player.isJumping = false;
}

// Keyboard controls
document.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') keys.left = true;
    if (e.key === 'ArrowRight') keys.right = true;
    if (e.key === ' ') {
        e.preventDefault();
        keys.jump = true;
    }
    if (e.key === 'Shift') keys.run = true;
});

document.addEventListener('keyup', (e) => {
    if (e.key === 'ArrowLeft') keys.left = false;
    if (e.key === 'ArrowRight') keys.right = false;
    if (e.key === ' ') keys.jump = false;
    if (e.key === 'Shift') keys.run = false;
});

// Game Loop
function gameLoop() {
    if (!gameState.isRunning) return;
    
    update();
    draw();
    requestAnimationFrame(gameLoop);
}

function update() {
    const currentLevel = levels[gameState.currentLevel];
    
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
    
    // Keep player in bounds
    if (player.x < 0) player.x = 0;
    if (player.x + player.width > canvas.width) player.x = canvas.width - player.width;
    
    // Jumping
    if (keys.jump && player.onGround && !player.isJumping) {
        player.velocityY = -player.jumpPower;
        player.isJumping = true;
        player.onGround = false;
    }
    
    // Apply gravity
    player.velocityY += gravity;
    player.y += player.velocityY;
    
    // Platform collision
    player.onGround = false;
    
    currentLevel.platforms.forEach(platform => {
        if (checkCollision(player, platform)) {
            // Collision from top
            if (player.velocityY > 0 && player.y + player.height - player.velocityY <= platform.y) {
                player.y = platform.y - player.height;
                player.velocityY = 0;
                player.onGround = true;
                player.isJumping = false;
            }
        }
    });
    
    // Check obstacle collision
    activeBubbles = [];
    currentLevel.obstacles.forEach(obstacle => {
        const distance = Math.abs((player.x + player.width/2) - (obstacle.x + obstacle.width/2));
        
        if (distance < 100) {
            // Show speech bubble
            activeBubbles.push({
                x: obstacle.x + obstacle.width/2,
                y: obstacle.y - 40,
                message: obstacle.message
            });
        }
        
        if (checkCollision(player, obstacle)) {
            // Hit an obstacle - lose a life
            loseLife();
        }
    });
    
    // Check if reached exit
    if (checkCollision(player, currentLevel.exit)) {
        levelComplete();
    }
    
    // Fall off the map
    if (player.y > canvas.height) {
        loseLife();
    }
}

function draw() {
    const currentLevel = levels[gameState.currentLevel];
    
    // Clear canvas
    ctx.fillStyle = currentLevel.backgroundColor;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Draw platforms
    ctx.fillStyle = '#8B4513';
    currentLevel.platforms.forEach(platform => {
        ctx.fillRect(platform.x, platform.y, platform.width, platform.height);
        // Platform edge
        ctx.strokeStyle = '#654321';
        ctx.lineWidth = 2;
        ctx.strokeRect(platform.x, platform.y, platform.width, platform.height);
    });
    
    // Draw obstacles
    currentLevel.obstacles.forEach(obstacle => {
        // Body
        ctx.fillStyle = '#e74c3c';
        ctx.fillRect(obstacle.x, obstacle.y, obstacle.width, obstacle.height);
        // Head
        ctx.fillStyle = '#f39c12';
        ctx.beginPath();
        ctx.arc(obstacle.x + obstacle.width/2, obstacle.y - 10, 15, 0, Math.PI * 2);
        ctx.fill();
        // Eyes
        ctx.fillStyle = '#000';
        ctx.fillRect(obstacle.x + obstacle.width/2 - 7, obstacle.y - 15, 4, 4);
        ctx.fillRect(obstacle.x + obstacle.width/2 + 3, obstacle.y - 15, 4, 4);
    });
    
    // Draw exit (door)
    ctx.fillStyle = '#27ae60';
    ctx.fillRect(currentLevel.exit.x, currentLevel.exit.y, currentLevel.exit.width, currentLevel.exit.height);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 20px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('EXIT', currentLevel.exit.x + currentLevel.exit.width/2, currentLevel.exit.y + 40);
    
    // Draw player
    ctx.fillStyle = player.color;
    ctx.fillRect(player.x, player.y, player.width, player.height);
    // Player head
    ctx.fillStyle = '#f39c12';
    ctx.beginPath();
    ctx.arc(player.x + player.width/2, player.y - 10, 15, 0, Math.PI * 2);
    ctx.fill();
    // Eyes
    ctx.fillStyle = '#000';
    ctx.fillRect(player.x + player.width/2 - 7, player.y - 15, 4, 4);
    ctx.fillRect(player.x + player.width/2 + 3, player.y - 15, 4, 4);
    
    // Draw speech bubbles
    activeBubbles.forEach(bubble => {
        drawSpeechBubble(bubble.x, bubble.y, bubble.message);
    });
}

function drawSpeechBubble(x, y, message) {
    const padding = 10;
    const maxWidth = 150;
    
    ctx.font = '14px Arial';
    const lines = wrapText(message, maxWidth);
    const lineHeight = 18;
    const bubbleHeight = lines.length * lineHeight + padding * 2;
    const bubbleWidth = maxWidth + padding * 2;
    
    // Bubble background
    ctx.fillStyle = '#fff';
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 2;
    
    const bubbleX = x - bubbleWidth/2;
    const bubbleY = y - bubbleHeight;
    
    ctx.beginPath();
    ctx.roundRect(bubbleX, bubbleY, bubbleWidth, bubbleHeight, 10);
    ctx.fill();
    ctx.stroke();
    
    // Pointer
    ctx.beginPath();
    ctx.moveTo(x - 10, bubbleY + bubbleHeight);
    ctx.lineTo(x, bubbleY + bubbleHeight + 10);
    ctx.lineTo(x + 10, bubbleY + bubbleHeight);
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
        resetPlayer();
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
        document.getElementById('game-over-message').textContent = `Great job! Ready for the next challenge?`;
        document.getElementById('next-level-btn').style.display = 'inline-block';
    } else {
        document.getElementById('game-over-title').textContent = 'You Win!';
        document.getElementById('game-over-message').textContent = `You've completed all levels! Amazing!`;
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
        'Oops! Try again!';
    
    document.getElementById('game-container').classList.add('hidden');
    document.getElementById('game-over').classList.remove('hidden');
}

// Next Level Button
document.getElementById('next-level-btn').addEventListener('click', () => {
    gameState.currentLevel++;
    gameState.lives = 3;
    updateLivesDisplay();
    document.getElementById('level-info').textContent = `Level ${gameState.currentLevel}: ${levels[gameState.currentLevel].name}`;
    showLevelIntro(gameState.currentLevel);
    document.getElementById('game-over').classList.add('hidden');
});

// Restart Button
document.getElementById('restart-btn').addEventListener('click', () => {
    gameState.currentLevel = 1;
    gameState.lives = 3;
    updateLivesDisplay();
    document.getElementById('level-info').textContent = `Level 1: ${levels[1].name}`;
    showLevelIntro(1);
    document.getElementById('game-over').classList.add('hidden');
});