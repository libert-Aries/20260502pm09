class Player {
    constructor(x, y, inputHandler, collisionChecker, eventBus) {
        this.x = x;
        this.y = y;
        this.vx = 0;
        this.vy = 0;
        this.width = CONFIG.PLAYER_WIDTH;
        this.height = CONFIG.PLAYER_HEIGHT;
        
        this.isGrounded = false;
        this.wasGrounded = false;
        this.facingRight = true;
        this.walkFrame = 0;
        this.walkTimer = 0;
        
        this.jumpBufferTimer = 0;
        this.coyoteTimeTimer = 0;
        
        this.inputHandler = inputHandler;
        this.collisionChecker = collisionChecker;
        this.eventBus = eventBus;
    }

    update(dt) {
        this.wasGrounded = this.isGrounded;
        
        if (this.inputHandler.isLeftPressed()) {
            this.vx = -CONFIG.MOVE_SPEED;
            this.facingRight = false;
        } else if (this.inputHandler.isRightPressed()) {
            this.vx = CONFIG.MOVE_SPEED;
            this.facingRight = true;
        } else {
            this.vx *= 0.8;
            if (Math.abs(this.vx) < 0.1) this.vx = 0;
        }

        if (this.inputHandler.isJumpJustPressed()) {
            this.jumpBufferTimer = CONFIG.JUMP_BUFFER_FRAMES;
        }
        
        if (this.jumpBufferTimer > 0) {
            this.jumpBufferTimer--;
        }

        if (this.wasGrounded && !this.isGrounded) {
            this.coyoteTimeTimer = CONFIG.COYOTE_TIME_FRAMES;
        }
        
        if (this.coyoteTimeTimer > 0) {
            this.coyoteTimeTimer--;
        }

        const canJump = (this.isGrounded || this.coyoteTimeTimer > 0) && this.jumpBufferTimer > 0;
        if (canJump) {
            this.vy = CONFIG.JUMP_FORCE;
            this.jumpBufferTimer = 0;
            this.coyoteTimeTimer = 0;
            this.isGrounded = false;
        }

        this.vy += CONFIG.GRAVITY;
        if (this.vy > 15) this.vy = 15;

        this.x += this.vx;
        this.y += this.vy;

        if (Math.abs(this.vx) > 0.5) {
            this.walkTimer++;
            if (this.walkTimer > 8) {
                this.walkTimer = 0;
                this.walkFrame = (this.walkFrame + 1) % 4;
            }
        } else {
            this.walkFrame = 0;
            this.walkTimer = 0;
        }

        this.handleCollisions();
    }

    handleCollisions() {
        this.isGrounded = false;

        for (let mp of this.collisionChecker.getMovingPlatforms()) {
            const mpX = mp.currentX * CONFIG.TILE_SIZE;
            const mpY = mp.row * CONFIG.TILE_SIZE;
            const mpW = mp.width * CONFIG.TILE_SIZE;
            const mpH = CONFIG.TILE_SIZE;

            if (this.x < mpX + mpW &&
                this.x + this.width > mpX &&
                this.y < mpY + mpH &&
                this.y + this.height > mpY) {

                if (this.vy >= 0 && this.y + this.height - this.vy <= mpY + CONFIG.COLLISION_TOLERANCE) {
                    this.y = mpY - this.height;
                    this.vy = 0;
                    this.isGrounded = true;
                    this.x += mp.velocityX * CONFIG.TILE_SIZE;
                }
                else if (this.vy < 0 && this.y - this.vy >= mpY + mpH - CONFIG.COLLISION_TOLERANCE) {
                    this.y = mpY + mpH;
                    this.vy = 0;
                }
                else if (this.vx > 0 && 
                    this.x + this.width - this.vx <= mpX + CONFIG.COLLISION_TOLERANCE &&
                    this.y + this.height > mpY + CONFIG.COLLISION_TOLERANCE &&
                    this.y < mpY + mpH - CONFIG.COLLISION_TOLERANCE) {
                    this.x = mpX - this.width;
                    this.vx = 0;
                }
                else if (this.vx < 0 && 
                    this.x - this.vx >= mpX + mpW - CONFIG.COLLISION_TOLERANCE &&
                    this.y + this.height > mpY + CONFIG.COLLISION_TOLERANCE &&
                    this.y < mpY + mpH - CONFIG.COLLISION_TOLERANCE) {
                    this.x = mpX + mpW;
                    this.vx = 0;
                }
            }
        }

        const left = Math.floor(this.x / CONFIG.TILE_SIZE);
        const right = Math.floor((this.x + this.width - 1) / CONFIG.TILE_SIZE);
        const top = Math.floor(this.y / CONFIG.TILE_SIZE);
        const bottom = Math.floor((this.y + this.height - 1) / CONFIG.TILE_SIZE);

        for (let col = left; col <= right; col++) {
            for (let row = top; row <= bottom; row++) {
                if (col < 0 || col >= CONFIG.COLS || row < 0 || row >= CONFIG.ROWS) continue;

                const tile = this.collisionChecker.getTile(col, row);

                if (tile === 1 || tile === 2) {
                    const tileX = col * CONFIG.TILE_SIZE;
                    const tileY = row * CONFIG.TILE_SIZE;

                    if (this.vy >= 0 && 
                        this.y + this.height - this.vy <= tileY + CONFIG.COLLISION_TOLERANCE &&
                        this.y + this.height > tileY) {
                        this.y = tileY - this.height;
                        this.vy = 0;
                        this.isGrounded = true;
                    }
                    else if (this.vy < 0 && 
                        this.y - this.vy >= tileY + CONFIG.TILE_SIZE - CONFIG.COLLISION_TOLERANCE &&
                        this.y < tileY + CONFIG.TILE_SIZE) {
                        this.y = tileY + CONFIG.TILE_SIZE;
                        this.vy = 0;
                    }
                    else if (this.vx > 0 && 
                        this.x + this.width - this.vx <= tileX + CONFIG.COLLISION_TOLERANCE &&
                        this.y + this.height > tileY + CONFIG.COLLISION_TOLERANCE &&
                        this.y < tileY + CONFIG.TILE_SIZE - CONFIG.COLLISION_TOLERANCE) {
                        this.x = tileX - this.width;
                        this.vx = 0;
                    }
                    else if (this.vx < 0 && 
                        this.x - this.vx >= tileX + CONFIG.TILE_SIZE - CONFIG.COLLISION_TOLERANCE &&
                        this.y + this.height > tileY + CONFIG.COLLISION_TOLERANCE &&
                        this.y < tileY + CONFIG.TILE_SIZE - CONFIG.COLLISION_TOLERANCE) {
                        this.x = tileX + CONFIG.TILE_SIZE;
                        this.vx = 0;
                    }
                }
                else if (tile === 3) {
                    const tileX = col * CONFIG.TILE_SIZE;
                    const tileY = row * CONFIG.TILE_SIZE;
                    
                    if (this.intersectsSpike(tileX, tileY)) {
                        this.eventBus.emit('player:die');
                        return;
                    }
                }
                else if (tile === 4) {
                    this.eventBus.emit('coin:collect', { type: 'normal', col, row });
                }
                else if (tile === 5) {
                    this.eventBus.emit('level:complete');
                }
            }
        }

        const hiddenCoins = this.collisionChecker.getHiddenCoins();
        for (let hc of hiddenCoins) {
            const hcX = hc.col * CONFIG.TILE_SIZE;
            const hcY = hc.row * CONFIG.TILE_SIZE;
            
            if (this.x < hcX + CONFIG.TILE_SIZE &&
                this.x + this.width > hcX &&
                this.y < hcY + CONFIG.TILE_SIZE &&
                this.y + this.height > hcY) {
                this.eventBus.emit('coin:collect', { type: 'hidden', col: hc.col, row: hc.row });
            }
        }

        if (this.x < 0) this.x = 0;
        if (this.x + this.width > CONFIG.COLS * CONFIG.TILE_SIZE) {
            this.x = CONFIG.COLS * CONFIG.TILE_SIZE - this.width;
        }

        if (this.y > CONFIG.ROWS * CONFIG.TILE_SIZE + 50) {
            this.eventBus.emit('player:die');
        }
    }

    intersectsSpike(tileX, tileY) {
        const spikeTop = tileY + CONFIG.TILE_SIZE * 0.3;
        const playerCenterX = this.x + this.width / 2;
        
        if (playerCenterX > tileX + 3 && 
            playerCenterX < tileX + CONFIG.TILE_SIZE - 3 &&
            this.y + this.height > spikeTop + 5) {
            return true;
        }
        return false;
    }

    draw(ctx) {
        const x = Math.round(this.x);
        const y = Math.round(this.y);

        ctx.fillStyle = COLORS.PLAYER;
        ctx.fillRect(x + 2, y + 6, this.width - 4, this.height - 6);

        ctx.fillStyle = COLORS.PLAYER;
        ctx.fillRect(x + 3, y, this.width - 6, 8);

        const eyeOffsetX = this.facingRight ? 2 : -2;
        ctx.fillStyle = COLORS.EYE;
        ctx.fillRect(x + 8 + eyeOffsetX, y + 2, 4, 4);
        
        ctx.fillStyle = COLORS.PUPIL;
        const pupilX = this.facingRight ? x + 10 : x + 8;
        ctx.fillRect(pupilX + eyeOffsetX, y + 3, 2, 2);

        ctx.fillStyle = COLORS.PLAYER_DARK;
        ctx.fillRect(x + 2, y + this.height - 6, this.width - 4, 2);

        const legOffset = this.walkFrame % 2 === 1 ? 1 : 0;
        ctx.fillStyle = COLORS.PLAYER_DARK;
        ctx.fillRect(x + 3 + legOffset, y + this.height - 4, 5, 4);
        ctx.fillRect(x + this.width - 8 - legOffset, y + this.height - 4, 5, 4);
    }
}
