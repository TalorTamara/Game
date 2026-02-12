// Game Configuration
const CONFIG = {
    levels: [
        {
            id: 1,
            name: "Open Office",
            scene: "Office",
            time: 30,
            targetScore: 150,
            enemies: 5,
            enemyTypes: ['employee'],
            background: 'bg-office'
        },
        {
            id: 2,
            name: "Canteen",
            scene: "Canteen",
            time: 45,
            targetScore: 200,
            enemies: 5,
            enemyTypes: ['employee', 'canteen_worker'],
            background: 'bg-canteen'
        },
        {
            id: 3,
            name: "Coffee Kitchen",
            scene: "Kitchen",
            time: 60,
            targetScore: 280,
            enemies: 5,
            enemyTypes: ['receptionist', 'guest', 'employee', 'employee', 'employee'],
            background: 'bg-kitchen'
        },
        {
            id: 4,
            name: "IT Room",
            scene: "IT",
            time: 75,
            targetScore: 350,
            enemies: 5,
            enemyTypes: ['it_employee'],
            background: 'bg-it-room'
        },
        {
            id: 5,
            name: "CEO Office",
            scene: "CEO Office",
            time: 90,
            targetScore: 500,
            enemies: 1,
            enemyTypes: ['boss'],
            background: 'bg-ceo-office',
            isBoss: true
        }
    ],
    difficulties: {
        easy: {
            name: 'Marketing Operations',
            maxObjects: 2,
            spawnRate: 3000,
            objectVisibility: 3000
        },
        normal: {
            name: 'Finance',
            maxObjects: 3,
            spawnRate: 2000,
            objectVisibility: 2000
        },
        hard: {
            name: 'TAD',
            maxObjects: 5,
            spawnRate: 1200,
            objectVisibility: 1500
        }
    },
    scoring: {
        bodyHit: 5,
        headshot: 20,
        comboWindow: 1000
    },
    dialogues: {
        employee: [
            "Did you get my memo?",
            "We need to talk about TPS reports",
            "Can you work this weekend?",
            "Synergy!",
            "Let's circle back on this"
        ],
        canteen_worker: [
            "Soup or salad?",
            "We're out of coffee",
            "No substitutions!",
            "Cash only!",
            "That'll be $15"
        ],
        receptionist: [
            "Please hold",
            "I'll transfer you",
            "He's in a meeting",
            "Sign here please",
            "Take a number"
        ],
        guest: [
            "Where's the bathroom?",
            "I have an appointment",
            "This WiFi is slow",
            "Can I get a visitor pass?",
            "I'm here for the interview"
        ],
        it_employee: [
            "Have you tried turning it off?",
            "Clear your cache",
            "That's a feature, not a bug",
            "Update your drivers",
            "Submit a ticket"
        ],
        boss: [
            "INCREASE PRODUCTIVITY!",
            "NO EXCUSES!",
            "QUARTERLY TARGETS!",
            "SYNERGY INTENSIFIES!",
            "LEVERAGE THE BLOCKCHAIN!"
        ]
    }
};

// Game State
class GameState {
    constructor() {
        this.currentLevel = 1;
        this.score = 0;
        this.timeRemaining = 0;
        this.combo = 1;
        this.comboTimer = null;
        this.lastHitTime = 0;
        this.totalShots = 0;
        this.totalHits = 0;
        this.activeObjects = [];
        this.difficulty = 'normal';
        this.settings = {
            music: true,
            sfx: true
        };
        this.customization = {
            outfit: 'casual',
            accessory: 'none'
        };
        this.gameInterval = null;
        this.spawnInterval = null;
        this.isPaused = false;
        this.bossHealth = 100;
        this.bossMaxHealth = 100;
        this.bossShielded = false;
    }

    reset() {
        this.score = 0;
        this.combo = 1;
        this.totalShots = 0;
        this.totalHits = 0;
        this.activeObjects = [];
        this.bossHealth = 100;
        this.bossShielded = false;
    }

    resetLevel() {
        this.activeObjects = [];
        this.combo = 1;
        clearInterval(this.gameInterval);
        clearInterval(this.spawnInterval);
        if (this.comboTimer) clearTimeout(this.comboTimer);
    }
}

// Main Game Controller
class Game {
    constructor() {
        this.state = new GameState();
        this.audioContext = null;
        this.initializeAudio();
        this.setupEventListeners();
    }

    initializeAudio() {
        // Placeholder for audio - would load actual audio files
        this.sounds = {
            shoot: () => this.playSound('pew'),
            hit: () => this.playSound('hit'),
            miss: () => this.playSound('miss'),
            combo: () => this.playSound('combo'),
            victory: () => this.playSound('victory'),
            gameover: () => this.playSound('gameover')
        };
    }

    playSound(type) {
        if (!this.state.settings.sfx) return;
        // Placeholder - would play actual sound
        console.log(`Playing sound: ${type}`);
    }

    playMusic(track) {
        if (!this.state.settings.music) return;
        // Placeholder - would play background music
        console.log(`Playing music: ${track}`);
    }

    setupEventListeners() {
        document.addEventListener('mousemove', (e) => {
            const crosshair = document.getElementById('crosshair');
            crosshair.style.left = e.clientX - 20 + 'px';
            crosshair.style.top = e.clientY - 20 + 'px';
        });

        document.getElementById('game-screen').addEventListener('click', (e) => {
            if (e.target.closest('.object')) {
                this.handleObjectClick(e);
            } else {
                this.handleMiss(e);
            }
        });
    }

    // Screen Management
    showScreen(screenId) {
        document.querySelectorAll('.screen').forEach(screen => {
            screen.classList.remove('active');
        });
        document.getElementById(screenId).classList.add('active');
        
        // Show crosshair only on game screen
        const crosshair = document.getElementById('crosshair');
        crosshair.style.display = screenId === 'game-screen' ? 'block' : 'none';
    }

    showWelcome() {
        this.showScreen('welcome-screen');
        this.playMusic('menu');
    }

    showOptions() {
        this.showScreen('options-screen');
    }

    showSettings() {
        this.showScreen('settings-screen');
    }

    // Customization
    selectOutfit(outfit) {
        document.querySelectorAll('.outfit-options .option-item').forEach(item => {
            item.classList.remove('selected');
        });
        document.querySelector(`[data-outfit="${outfit}"]`).classList.add('selected');
        this.state.customization.outfit = outfit;
    }

    selectAccessory(accessory) {
        document.querySelectorAll('.accessory-options .option-item').forEach(item => {
            item.classList.remove('selected');
        });
        document.querySelector(`[data-accessory="${accessory}"]`).classList.add('selected');
        this.state.customization.accessory = accessory;
    }

    saveCustomization() {
        // Apply customization to player sprite
        this.updatePlayerAppearance();
        this.showWelcome();
    }

    updatePlayerAppearance() {
        // Placeholder for updating player sprite based on customization
        console.log('Updating player appearance:', this.state.customization);
    }

    // Settings
    toggleMusic() {
        this.state.settings.music = !this.state.settings.music;
        const toggle = document.getElementById('music-toggle');
        toggle.classList.toggle('active');
    }

    toggleSFX() {
        this.state.settings.sfx = !this.state.settings.sfx;
        const toggle = document.getElementById('sfx-toggle');
        toggle.classList.toggle('active');
    }

    setDifficulty(difficulty) {
        this.state.difficulty = difficulty;
    }

    // Game Flow
    startGame() {
        this.state.currentLevel = 1;
        this.state.reset();
        this.showLevelIntro();
    }

    showLevelIntro() {
        const level = CONFIG.levels[this.state.currentLevel - 1];
        document.getElementById('level-intro-title').textContent = `Level ${level.id}: ${level.name}`;
        document.getElementById('level-intro-time').textContent = `Time: ${level.time} seconds`;
        document.getElementById('level-intro-target').textContent = `Target Score: ${level.targetScore}`;
        document.getElementById('level-intro-enemies').textContent = 
            level.isBoss ? 'Boss Fight!' : `Enemies: ${level.enemies} targets`;
        
        this.showScreen('level-intro-screen');
        this.playMusic(`level${level.id}`);
    }

    startLevel() {
        const level = CONFIG.levels[this.state.currentLevel - 1];
        this.state.resetLevel();
        this.state.timeRemaining = level.time;
        
        // Setup game screen
        this.showScreen('game-screen');
        const gameArea = document.getElementById('game-area');
        gameArea.innerHTML = '';
        
        // Set background
        const background = document.querySelector('.game-background');
        background.className = `game-background ${level.background}`;
        
        // Update HUD
        this.updateHUD();
        
        // Start game loop
        this.startGameLoop(level);
    }

    startGameLoop(level) {
        // Timer countdown
        this.state.gameInterval = setInterval(() => {
            this.state.timeRemaining--;
            this.updateHUD();
            
            if (this.state.timeRemaining <= 0) {
                this.endLevel();
            }
        }, 1000);

        // Object spawning
        const difficulty = CONFIG.difficulties[this.state.difficulty];
        
        if (level.isBoss) {
            this.spawnBoss();
        } else {
            this.state.spawnInterval = setInterval(() => {
                if (this.state.activeObjects.length < difficulty.maxObjects) {
                    this.spawnObject(level);
                }
            }, difficulty.spawnRate);
        }
    }

    spawnObject(level) {
        const difficulty = CONFIG.difficulties[this.state.difficulty];
        const enemyType = level.enemyTypes[Math.floor(Math.random() * level.enemyTypes.length)];
        
        const obj = this.createObject(enemyType);
        this.state.activeObjects.push(obj);
        
        // Position randomly (avoid overlaps)
        const position = this.getRandomPosition();
        obj.element.style.left = position.x + 'px';
        obj.element.style.top = position.y + 'px';
        
        document.getElementById('game-area').appendChild(obj.element);
        
        // Show dialogue randomly
        if (Math.random() > 0.7) {
            this.showDialogue(obj);
        }
        
        // Animate slight movement
        this.animateObject(obj);
        
        // Auto-remove after visibility time
        setTimeout(() => {
            this.removeObject(obj);
        }, difficulty.objectVisibility);
    }

    createObject(type) {
        const obj = {
            id: Date.now() + Math.random(),
            type: type,
            element: document.createElement('div')
        };
        
        obj.element.className = 'object';
        obj.element.innerHTML = `
            <div class="object-container">
                <div class="object-dialogue">${this.getRandomDialogue(type)}</div>
                <div class="object-head" data-hitbox="head"></div>
                <div class="object-body" data-hitbox="body"></div>
            </div>
        `;
        
        obj.element.dataset.objectId = obj.id;
        obj.element.dataset.type = type;
        
        return obj;
    }

    spawnBoss() {
        const boss = {
            id: 'boss',
            type: 'boss',
            element: document.createElement('div'),
            health: 20,
            maxHealth: 20,
            shielded: false
        };
        
        boss.element.className = 'object boss';
        boss.element.innerHTML = `
            <div class="object-container">
                <div class="boss-health">
                    <div class="boss-health-bar" style="width: 100%"></div>
                </div>
                <div class="object-dialogue">${this.getRandomDialogue('boss')}</div>
                <div class="object-head" data-hitbox="head"></div>
                <div class="object-body" data-hitbox="body"></div>
                <div class="boss-shield"></div>
            </div>
        `;
        
        boss.element.dataset.objectId = boss.id;
        boss.element.dataset.type = 'boss';
        
        this.state.activeObjects.push(boss);
        this.state.bossHealth = boss.health;
        this.state.bossMaxHealth = boss.maxHealth;
        
        const position = this.getRandomPosition();
        boss.element.style.left = position.x + 'px';
        boss.element.style.top = position.y + 'px';
        
        document.getElementById('game-area').appendChild(boss.element);
        
        // Boss behavior
        this.animateBoss(boss);
        this.bossShieldCycle(boss);
    }

    animateBoss(boss) {
        setInterval(() => {
            if (!boss.element.parentElement) return;
            
            const position = this.getRandomPosition();
            boss.element.style.transition = 'all 1s ease';
            boss.element.style.left = position.x + 'px';
            boss.element.style.top = position.y + 'px';
            
            // Show dialogue
            this.showDialogue(boss);
        }, 2000);
    }

    bossShieldCycle(boss) {
        setInterval(() => {
            if (!boss.element.parentElement) return;
            
            boss.shielded = !boss.shielded;
            if (boss.shielded) {
                boss.element.classList.add('shielded');
            } else {
                boss.element.classList.remove('shielded');
            }
        }, 3000);
    }

    getRandomPosition() {
        // Get random position avoiding overlaps and player area
        const margin = 100;
        const x = margin + Math.random() * (window.innerWidth - margin * 2 - 200);
        const y = 100 + Math.random() * (window.innerHeight - 400);
        
        // Check for overlaps
        for (const obj of this.state.activeObjects) {
            if (!obj.element.parentElement) continue;
            const rect = obj.element.getBoundingClientRect();
            const distance = Math.sqrt(
                Math.pow(x - rect.left, 2) + Math.pow(y - rect.top, 2)
            );
            if (distance < 150) {
                // Too close, try again
                return this.getRandomPosition();
            }
        }
        
        return { x, y };
    }

    animateObject(obj) {
        const moveX = (Math.random() - 0.5) * 50;
        const moveY = (Math.random() - 0.5) * 30;
        
        obj.element.style.transition = 'transform 2s ease-in-out';
        obj.element.style.transform = `translate(${moveX}px, ${moveY}px)`;
    }

    showDialogue(obj) {
        obj.element.classList.add('speaking');
        setTimeout(() => {
            obj.element.classList.remove('speaking');
        }, 1500);
    }

    getRandomDialogue(type) {
        const dialogues = CONFIG.dialogues[type] || CONFIG.dialogues.employee;
        return dialogues[Math.floor(Math.random() * dialogues.length)];
    }

    removeObject(obj) {
        const index = this.state.activeObjects.findIndex(o => o.id === obj.id);
        if (index !== -1) {
            this.state.activeObjects.splice(index, 1);
        }
        if (obj.element.parentElement) {
            obj.element.remove();
        }
    }

    // Combat
    handleObjectClick(event) {
        event.stopPropagation();
        this.state.totalShots++;
        
        const objectElement = event.target.closest('.object');
        const hitbox = event.target.dataset.hitbox;
        
        if (!hitbox) {
            this.handleMiss(event);
            return;
        }
        
        this.showMuzzleFlash();
        this.sounds.shoot();
        
        const objId = objectElement.dataset.objectId;
        const obj = this.state.activeObjects.find(o => o.id == objId);
        
        if (!obj) return;
        
        // Check if boss is shielded
        if (obj.type === 'boss' && obj.shielded) {
            this.showHitEffect(event.clientX, event.clientY, 'BLOCKED!', 'body-hit');
            return;
        }
        
        const isHeadshot = hitbox === 'head';
        const points = isHeadshot ? CONFIG.scoring.headshot : CONFIG.scoring.bodyHit;
        const finalPoints = points * this.state.combo;
        
        this.state.score += finalPoints;
        this.state.totalHits++;
        
        // Update combo
        const now = Date.now();
        if (now - this.state.lastHitTime < CONFIG.scoring.comboWindow) {
            this.state.combo++;
            this.showCombo();
        } else {
            this.state.combo = 1;
        }
        this.state.lastHitTime = now;
        
        // Reset combo timer
        if (this.state.comboTimer) clearTimeout(this.state.comboTimer);
        this.state.comboTimer = setTimeout(() => {
            this.state.combo = 1;
            this.updateHUD();
        }, CONFIG.scoring.comboWindow);
        
        // Show hit effect
        this.showHitEffect(
            event.clientX, 
            event.clientY, 
            `+${finalPoints}`, 
            isHeadshot ? 'head-hit' : 'body-hit'
        );
        
        this.sounds.hit();
        
        // Handle boss
        if (obj.type === 'boss') {
            obj.health--;
            this.state.bossHealth = obj.health;
            const healthPercent = (obj.health / obj.maxHealth) * 100;
            const healthBar = obj.element.querySelector('.boss-health-bar');
            if (healthBar) {
                healthBar.style.width = healthPercent + '%';
            }
            
            if (obj.health <= 0) {
                this.removeObject(obj);
                setTimeout(() => this.endLevel(), 500);
            }
        } else {
            // Remove regular object
            this.removeObject(obj);
        }
        
        this.updateHUD();
    }

    handleMiss(event) {
        this.state.totalShots++;
        this.showMuzzleFlash();
        this.sounds.shoot();
        
        // Reset combo on miss
        this.state.combo = 1;
        this.updateHUD();
    }

    showMuzzleFlash() {
        const flash = document.getElementById('muzzle-flash');
        flash.style.display = 'block';
        flash.style.left = window.innerWidth / 2 - 50 + 'px';
        flash.style.bottom = '200px';
        
        setTimeout(() => {
            flash.style.display = 'none';
        }, 100);
    }

    showHitEffect(x, y, text, className) {
        const effect = document.createElement('div');
        effect.className = `hit-effect ${className}`;
        effect.textContent = text;
        effect.style.left = x + 'px';
        effect.style.top = y + 'px';
        
        document.getElementById('game-area').appendChild(effect);
        
        setTimeout(() => effect.remove(), 800);
    }

    showCombo() {
        const comboPopup = document.getElementById('combo-popup');
        comboPopup.textContent = `${this.state.combo}x COMBO!`;
        comboPopup.style.display = 'block';
        
        setTimeout(() => {
            comboPopup.style.display = 'none';
        }, 500);
        
        this.sounds.combo();
    }

    updateHUD() {
        document.getElementById('score-display').textContent = this.state.score;
        document.getElementById('timer-display').textContent = this.state.timeRemaining;
        document.getElementById('level-display').textContent = this.state.currentLevel;
        document.getElementById('combo-display').textContent = `x${this.state.combo}`;
    }

    // Level End
    endLevel() {
        this.state.resetLevel();
        
        const level = CONFIG.levels[this.state.currentLevel - 1];
        const timeBonus = this.state.timeRemaining * 10;
        const accuracy = this.state.totalShots > 0 
            ? Math.round((this.state.totalHits / this.state.totalShots) * 100) 
            : 0;
        
        // Check if level completed
        if (this.state.score >= level.targetScore) {
            // Move to next level or victory
            if (this.state.currentLevel < CONFIG.levels.length) {
                this.state.currentLevel++;
                setTimeout(() => this.showLevelIntro(), 1500);
            } else {
                this.showVictory(timeBonus, accuracy);
            }
        } else {
            // Level failed - show game over screen
            this.showGameOver(level.targetScore, accuracy);
        }
    }

    showVictory(timeBonus, accuracy) {
        const totalScore = this.state.score + timeBonus;
        
        document.getElementById('final-score').textContent = this.state.score;
        document.getElementById('final-accuracy').textContent = accuracy + '%';
        document.getElementById('time-bonus').textContent = timeBonus;
        document.getElementById('total-score').textContent = totalScore;
        
        this.showScreen('victory-screen');
        this.playMusic('victory');
        this.sounds.victory();
    }

    showGameOver(targetScore, accuracy) {
        document.getElementById('gameover-score').textContent = this.state.score;
        document.getElementById('gameover-target').textContent = targetScore;
        document.getElementById('gameover-accuracy').textContent = accuracy + '%';
        document.getElementById('gameover-level').textContent = this.state.currentLevel;
        
        // Update message based on how close they were
        const scorePercentage = (this.state.score / targetScore) * 100;
        let message = '';
        
        if (scorePercentage >= 90) {
            message = 'So close! Just a bit more!';
        } else if (scorePercentage >= 70) {
            message = 'Good effort! Try aiming for headshots!';
        } else if (scorePercentage >= 50) {
            message = 'Keep practicing! You can do better!';
        } else {
            message = 'You didn\'t meet the target score!';
        }
        
        document.getElementById('gameover-message').textContent = message;
        
        this.showScreen('gameover-screen');
        this.playMusic('gameover');
        this.sounds.gameover();
    }

    retryLevel() {
        // Reset score and stats for retry
        this.state.score = 0;
        this.state.combo = 1;
        this.state.totalShots = 0;
        this.state.totalHits = 0;
        this.state.activeObjects = [];
        
        // Restart the same level
        this.showLevelIntro();
    }

    restart() {
        this.state = new GameState();
        this.showWelcome();
    }
}

// Initialize game
const game = new Game();

// Prevent context menu on right click
document.addEventListener('contextmenu', e => e.preventDefault());