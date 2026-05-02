let coinManager = null;

function setCoinManager(manager) {
    coinManager = manager;
}

function drawBackground() {
    const ctx = GameState.ctx;
    ctx.fillStyle = COLORS.SKY;
    ctx.fillRect(0, 0, GameState.canvas.width, GameState.canvas.height);

    ctx.fillStyle = '#ffffff20';
    for (let i = 0; i < 20; i++) {
        const x = (i * 137 + GameState.animFrame * 0.1) % GameState.canvas.width;
        const y = (i * 97) % (GameState.canvas.height - 100);
        const size = 1 + (i % 3);
        ctx.fillRect(x, y, size, size);
    }
}

function drawLevel() {
    const ctx = GameState.ctx;
    const map = GameState.levelData.map;

    for (let row = 0; row < map.length; row++) {
        for (let col = 0; col < map[row].length; col++) {
            const tile = map[row][col];
            const x = col * CONFIG.TILE_SIZE;
            const y = row * CONFIG.TILE_SIZE;

            switch (tile) {
                case 1:
                    drawGround(ctx, x, y);
                    break;
                case 2:
                    drawPlatform(ctx, x, y);
                    break;
                case 3:
                    drawSpike(ctx, x, y);
                    break;
                case 4:
                    if (coinManager && !coinManager.isCollected(col, row)) {
                        drawCoin(ctx, x, y);
                    } else if (!coinManager) {
                        drawCoin(ctx, x, y);
                    }
                    break;
                case 5:
                    drawFlag(ctx, x, y);
                    break;
            }
        }
    }

    for (let hc of GameState.hiddenCoins) {
        if (coinManager && coinManager.isHiddenRevealed(hc.col, hc.row)) {
            const x = hc.col * CONFIG.TILE_SIZE;
            const y = hc.row * CONFIG.TILE_SIZE;
            drawCoin(ctx, x, y);
        } else if (!coinManager && hc.revealed) {
            const x = hc.col * CONFIG.TILE_SIZE;
            const y = hc.row * CONFIG.TILE_SIZE;
            drawCoin(ctx, x, y);
        }
    }
}

function drawGround(ctx, x, y) {
    ctx.fillStyle = COLORS.GROUND;
    ctx.fillRect(x, y, CONFIG.TILE_SIZE, CONFIG.TILE_SIZE);

    ctx.fillStyle = COLORS.GROUND_TOP;
    ctx.fillRect(x, y, CONFIG.TILE_SIZE, 5);

    ctx.fillStyle = '#4a3020';
    ctx.fillRect(x + 3, y + 10, 2, 2);
    ctx.fillRect(x + 12, y + 8, 3, 2);
    ctx.fillRect(x + 18, y + 15, 2, 2);
    ctx.fillRect(x + 8, y + 18, 3, 2);
}

function drawPlatform(ctx, x, y) {
    ctx.fillStyle = COLORS.PLATFORM;
    ctx.fillRect(x, y, CONFIG.TILE_SIZE, CONFIG.TILE_SIZE);

    ctx.fillStyle = COLORS.PLATFORM_TOP;
    ctx.fillRect(x, y, CONFIG.TILE_SIZE, 4);

    ctx.fillStyle = '#7a6345';
    ctx.fillRect(x + 2, y + 10, CONFIG.TILE_SIZE - 4, 2);
    ctx.fillRect(x + 2, y + 18, CONFIG.TILE_SIZE - 4, 2);
}

function drawSpike(ctx, x, y) {
    const size = CONFIG.TILE_SIZE;
    
    ctx.fillStyle = COLORS.SPIKE;
    ctx.beginPath();
    ctx.moveTo(x + size * 0.1, y + size);
    ctx.lineTo(x + size * 0.5, y + size * 0.3);
    ctx.lineTo(x + size * 0.9, y + size);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#ff8888';
    ctx.beginPath();
    ctx.moveTo(x + size * 0.35, y + size * 0.7);
    ctx.lineTo(x + size * 0.5, y + size * 0.45);
    ctx.lineTo(x + size * 0.55, y + size * 0.6);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(x + size * 0.5, y + size * 0.35);
    ctx.lineTo(x + size * 0.52, y + size * 0.45);
    ctx.lineTo(x + size * 0.48, y + size * 0.45);
    ctx.closePath();
    ctx.fill();
}

function drawCoin(ctx, x, y) {
    const centerX = x + CONFIG.TILE_SIZE / 2;
    const centerY = y + CONFIG.TILE_SIZE / 2;
    const radius = 8;
    
    const bobOffset = Math.sin(GameState.animFrame * 0.08) * 2;

    ctx.fillStyle = COLORS.COIN_SHADOW;
    ctx.beginPath();
    ctx.arc(centerX, centerY + bobOffset + 2, radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = COLORS.COIN;
    ctx.beginPath();
    ctx.arc(centerX, centerY + bobOffset, radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffeb3b';
    ctx.beginPath();
    ctx.arc(centerX - 2, centerY + bobOffset - 2, radius * 0.4, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#c9a227';
    ctx.font = 'bold 10px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('$', centerX, centerY + bobOffset);
}

function drawFlag(ctx, x, y) {
    const poleX = x + CONFIG.TILE_SIZE * 0.3;

    ctx.fillStyle = COLORS.FLAG_POLE;
    ctx.fillRect(poleX, y - CONFIG.TILE_SIZE * 1.5, 4, CONFIG.TILE_SIZE * 2.5);

    ctx.fillStyle = '#a0522d';
    ctx.beginPath();
    ctx.arc(poleX + 2, y - CONFIG.TILE_SIZE * 1.5, 4, 0, Math.PI * 2);
    ctx.fill();

    const waveOffset = Math.sin(GameState.animFrame * 0.05) * 3;
    
    ctx.fillStyle = COLORS.FLAG;
    ctx.beginPath();
    ctx.moveTo(poleX + 4, y - CONFIG.TILE_SIZE * 1.4);
    ctx.quadraticCurveTo(
        poleX + 15 + waveOffset, y - CONFIG.TILE_SIZE,
        poleX + 4, y - CONFIG.TILE_SIZE * 0.6
    );
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#ff8877';
    ctx.beginPath();
    ctx.moveTo(poleX + 6, y - CONFIG.TILE_SIZE * 1.3);
    ctx.quadraticCurveTo(
        poleX + 12 + waveOffset * 0.5, y - CONFIG.TILE_SIZE,
        poleX + 6, y - CONFIG.TILE_SIZE * 0.8
    );
    ctx.closePath();
    ctx.fill();
}

function drawMovingPlatforms() {
    const ctx = GameState.ctx;

    for (let mp of GameState.movingPlatforms) {
        const x = mp.currentX * CONFIG.TILE_SIZE;
        const y = mp.row * CONFIG.TILE_SIZE;
        const width = mp.width * CONFIG.TILE_SIZE;

        ctx.fillStyle = COLORS.MOVING_PLATFORM;
        ctx.fillRect(x, y, width, CONFIG.TILE_SIZE);

        ctx.fillStyle = COLORS.MOVING_PLATFORM_TOP;
        ctx.fillRect(x, y, width, 4);

        ctx.fillStyle = '#3a72a4';
        ctx.fillRect(x + 4, y + 10, width - 8, 2);
        ctx.fillRect(x + 4, y + 18, width - 8, 2);

        ctx.fillStyle = '#5a92d4';
        const indicatorX = x + width / 2;
        ctx.fillRect(indicatorX - 3, y + CONFIG.TILE_SIZE / 2 - 2, 6, 4);

        if (mp.direction > 0) {
            ctx.fillRect(indicatorX + 5, y + CONFIG.TILE_SIZE / 2 - 1, 4, 2);
        } else {
            ctx.fillRect(indicatorX - 9, y + CONFIG.TILE_SIZE / 2 - 1, 4, 2);
        }
    }
}

function render() {
    const ctx = GameState.ctx;
    
    drawBackground();
    drawLevel();
    drawMovingPlatforms();
    GameState.player.draw(ctx);
}
