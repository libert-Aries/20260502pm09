const GameState = {
    canvas: null,
    ctx: null,
    currentLevel: 0,
    lives: 3,
    isPlaying: false,
    isGameOver: false,
    isLevelComplete: false,
    player: null,
    levelData: null,
    movingPlatforms: [],
    hiddenCoins: [],
    animFrame: 0,
    
    eventBus: null,
    inputHandler: null,
    collisionChecker: null,
    coinManager: null
};

function initGame() {
    GameState.canvas = document.getElementById('gameCanvas');
    GameState.ctx = GameState.canvas.getContext('2d');

    GameState.eventBus = new EventBus();
    GameState.inputHandler = new InputHandler();
    GameState.collisionChecker = new CollisionChecker(null, [], []);
    GameState.coinManager = new CoinManager(GameState.eventBus);

    setupEventListeners();

    GameState.eventBus.on('ui:update', (data) => {
        if (data.coins !== undefined) {
            GameState.coins = data.coins;
            updateUI();
        }
    });

    GameState.eventBus.on('player:die', handlePlayerDie);
    GameState.eventBus.on('level:complete', handleLevelComplete);

    if (typeof setCoinManager === 'function') {
        setCoinManager(GameState.coinManager);
    }

    updateUI();
    drawBackground();
}

function setupEventListeners() {
    document.getElementById('restartBtn').onclick = restartGame;
    document.getElementById('startBtn').onclick = startGame;
}

function startGame() {
    if (GameState.currentLevel >= LEVELS.length) {
        GameState.currentLevel = 0;
    }
    
    GameState.isPlaying = true;
    GameState.isGameOver = false;
    GameState.isLevelComplete = false;
    GameState.lives = 3;
    
    loadLevel(GameState.currentLevel);
    hideOverlay();
    updateUI();
    
    document.getElementById('startBtn').textContent = '开始游戏';
    document.getElementById('startBtn').onclick = startGame;
    
    requestAnimationFrame(gameLoop);
}

function loadLevel(levelIndex) {
    GameState.levelData = JSON.parse(JSON.stringify(LEVELS[levelIndex]));
    GameState.hiddenCoins = GameState.levelData.hiddenCoins || [];
    
    GameState.eventBus.emit('level:load', { level: levelIndex });
    
    GameState.collisionChecker.setLevelData(GameState.levelData);
    GameState.collisionChecker.setHiddenCoins(GameState.hiddenCoins);
    
    const startPos = GameState.levelData.playerStart;
    GameState.player = new Player(
        startPos.x * CONFIG.TILE_SIZE,
        (startPos.y - 1) * CONFIG.TILE_SIZE,
        GameState.inputHandler,
        GameState.collisionChecker,
        GameState.eventBus
    );

    GameState.movingPlatforms = [];
    for (let mpData of GameState.levelData.movingPlatforms) {
        GameState.movingPlatforms.push({
            ...mpData,
            currentX: mpData.col,
            velocityX: 0
        });
    }
    
    GameState.collisionChecker.setMovingPlatforms(GameState.movingPlatforms);
}

function respawnPlayer() {
    const startPos = GameState.levelData.playerStart;
    GameState.player.x = startPos.x * CONFIG.TILE_SIZE;
    GameState.player.y = (startPos.y - 1) * CONFIG.TILE_SIZE;
    GameState.player.vx = 0;
    GameState.player.vy = 0;
    GameState.player.isGrounded = false;
    GameState.player.jumpBufferTimer = 0;
    GameState.player.coyoteTimeTimer = 0;
}

function handlePlayerDie() {
    GameState.lives--;
    updateUI();

    if (GameState.lives <= 0) {
        gameOver();
    } else {
        respawnPlayer();
    }
}

function resetStartButton() {
    document.getElementById('startBtn').textContent = '开始游戏';
    document.getElementById('startBtn').onclick = startGame;
}

function handleLevelComplete() {
    GameState.isLevelComplete = true;
    showOverlay('关卡完成!', `收集了 ${GameState.coinManager.getCoins()} 枚金币`);
    document.getElementById('startBtn').textContent = '下一关';
    document.getElementById('startBtn').onclick = nextLevel;
}

function gameOver() {
    GameState.isGameOver = true;
    GameState.isPlaying = false;
    showOverlay('游戏结束', `总共收集: ${GameState.coinManager.getTotalCoins()} 金币`);
    document.getElementById('startBtn').textContent = '重新开始';
    document.getElementById('startBtn').onclick = startGame;
}

function nextLevel() {
    if (GameState.currentLevel >= LEVELS.length - 1) {
        showOverlay('恭喜通关!', `总共收集: ${GameState.coinManager.getTotalCoins()} 金币\n完成所有关卡!`);
        document.getElementById('startBtn').textContent = '重新开始';
        document.getElementById('startBtn').onclick = startGame;
        GameState.isPlaying = false;
        GameState.currentLevel = 0;
        return;
    }

    GameState.currentLevel++;
    GameState.isLevelComplete = false;
    GameState.isPlaying = true;

    loadLevel(GameState.currentLevel);
    hideOverlay();
    updateUI();
    
    resetStartButton();
    requestAnimationFrame(gameLoop);
}

function restartGame() {
    GameState.currentLevel = 0;
    GameState.lives = 3;
    
    GameState.eventBus.emit('game:restart');
    
    loadLevel(GameState.currentLevel);
    updateUI();
    
    if (!GameState.isPlaying) {
        showOverlay('像素闯关', '准备好了吗？');
    }
}

function gameLoop(timestamp) {
    if (!GameState.isPlaying || GameState.isLevelComplete || GameState.isGameOver) return;

    GameState.animFrame++;

    updateMovingPlatforms();
    GameState.player.update(1);
    render();

    GameState.inputHandler.update();

    requestAnimationFrame(gameLoop);
}

function updateMovingPlatforms() {
    for (let mp of GameState.movingPlatforms) {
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
    for (let i = 0; i < GameState.lives; i++) {
        hearts += '❤️';
    }
    document.getElementById('livesDisplay').textContent = hearts || '💔';
    document.getElementById('coinsDisplay').textContent = GameState.coinManager ? GameState.coinManager.getCoins() : 0;
    document.getElementById('levelDisplay').textContent = GameState.currentLevel + 1;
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
