const game = {
    canvas: null,
    ctx: null,
    currentLevel: 0,
    lives: 3,
    coins: 0,
    totalCoins: 0,
    isPlaying: false,
    isGameOver: false,
    isLevelComplete: false,
    player: null,
    keys: {},
    levelData: null,
    collectedCoins: new Set(),
    movingPlatforms: [],
    hiddenCoins: [],
    revealedHiddenCoins: new Set(),
    animFrame: 0
};

function initGame() {
    game.canvas = document.getElementById('gameCanvas');
    game.ctx = game.canvas.getContext('2d');

    document.addEventListener('keydown', (e) => {
        game.keys[e.code] = true;
        if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
            e.preventDefault();
        }
    });

    document.addEventListener('keyup', (e) => {
        game.keys[e.code] = false;
    });

    document.getElementById('restartBtn').onclick = restartGame;
    document.getElementById('startBtn').onclick = startGame;

    updateUI();
    drawBackground();
}

function startGame() {
    if (game.currentLevel >= LEVELS.length) {
        game.currentLevel = 0;
    }
    
    game.isPlaying = true;
    game.isGameOver = false;
    game.isLevelComplete = false;
    game.lives = 3;
    game.coins = 0;
    game.collectedCoins.clear();
    
    loadLevel(game.currentLevel);
    hideOverlay();
    updateUI();
    
    document.getElementById('startBtn').textContent = '开始游戏';
    document.getElementById('startBtn').onclick = startGame;
    
    requestAnimationFrame(gameLoop);
}

function loadLevel(levelIndex) {
    game.levelData = JSON.parse(JSON.stringify(LEVELS[levelIndex]));
    game.hiddenCoins = game.levelData.hiddenCoins || [];
    
    const startPos = game.levelData.playerStart;
    game.player = new Player(
        startPos.x * CONFIG.TILE_SIZE,
        (startPos.y - 1) * CONFIG.TILE_SIZE
    );

    game.movingPlatforms = [];
    for (let mpData of game.levelData.movingPlatforms) {
        game.movingPlatforms.push({
            ...mpData,
            currentX: mpData.col,
            velocityX: 0
        });
    }
}

function respawnPlayer() {
    const startPos = game.levelData.playerStart;
    game.player.x = startPos.x * CONFIG.TILE_SIZE;
    game.player.y = (startPos.y - 1) * CONFIG.TILE_SIZE;
    game.player.vx = 0;
    game.player.vy = 0;
    game.player.isGrounded = false;
}

function gameOver() {
    game.isGameOver = true;
    game.isPlaying = false;
    showOverlay('游戏结束', `总共收集: ${game.totalCoins} 金币`);
    document.getElementById('startBtn').textContent = '重新开始';
    game.totalCoins = 0;
}

function nextLevel() {
    game.currentLevel++;
    
    if (game.currentLevel >= LEVELS.length) {
        showOverlay('恭喜通关!', `总共收集: ${game.totalCoins} 金币\n完成所有关卡!`);
        document.getElementById('startBtn').textContent = '重新开始';
        game.isPlaying = false;
        game.currentLevel = 0;
        game.totalCoins = 0;
        return;
    }

    game.coins = 0;
    game.collectedCoins.clear();
    loadLevel(game.currentLevel);
    hideOverlay();
    updateUI();
    
    game.isLevelComplete = false;
    game.isPlaying = true;
}

function restartGame() {
    game.currentLevel = 0;
    game.totalCoins = 0;
    game.coins = 0;
    game.lives = 3;
    game.collectedCoins.clear();
    game.revealedHiddenCoins.clear();
    
    loadLevel(game.currentLevel);
    updateUI();
    
    if (!game.isPlaying) {
        showOverlay('像素闯关', '准备好了吗？');
    }
}

function gameLoop(timestamp) {
    if (!game.isPlaying || game.isLevelComplete || game.isGameOver) return;

    game.animFrame++;

    updateMovingPlatforms();
    game.player.update(1);
    render();

    requestAnimationFrame(gameLoop);
}

function updateMovingPlatforms() {
    for (let mp of game.movingPlatforms) {
        const oldX = mp.currentX;
        
        if (mp.type === 'horizontal') {
            mp.currentX += mp.speed * mp.direction;
            
            if (mp.currentX >= mp.maxCol) {
                mp.currentX = mp.maxCol;
                mp.direction = -1;
            } else if (mp.currentX <= mp.minCol) {
                mp.currentX = mp.minCol;
                mp.direction = 1;
            }
            
            mp.velocityX = mp.currentX - oldX;
        }
    }
}

function updateUI() {
    let hearts = '';
    for (let i = 0; i < game.lives; i++) {
        hearts += '❤️';
    }
    document.getElementById('livesDisplay').textContent = hearts || '💔';
    document.getElementById('coinsDisplay').textContent = game.coins;
    document.getElementById('levelDisplay').textContent = game.currentLevel + 1;
}

function showOverlay(title, text) {
    const overlay = document.getElementById('overlay');
    const overlayTitle = document.getElementById('overlayTitle');
    const overlayText = document.getElementById('overlayText');
    
    overlayTitle.textContent = title;
    overlayText.textContent = text;
    overlay.classList.remove('hidden');
}

function hideOverlay() {
    document.getElementById('overlay').classList.add('hidden');
}

window.onload = initGame;
