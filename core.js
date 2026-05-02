class EventBus {
    constructor() {
        this.listeners = {};
    }

    on(event, callback) {
        if (!this.listeners[event]) {
            this.listeners[event] = [];
        }
        this.listeners[event].push(callback);
    }

    off(event, callback) {
        if (!this.listeners[event]) return;
        
        if (callback) {
            this.listeners[event] = this.listeners[event].filter(cb => cb !== callback);
        } else {
            delete this.listeners[event];
        }
    }

    emit(event, data) {
        if (!this.listeners[event]) return;
        
        for (let callback of this.listeners[event]) {
            callback(data);
        }
    }

    once(event, callback) {
        const wrapper = (data) => {
            callback(data);
            this.off(event, wrapper);
        };
        this.on(event, wrapper);
    }
}

class InputHandler {
    constructor() {
        this.currentKeys = {};
        this.previousKeys = {};
        
        document.addEventListener('keydown', (e) => {
            this.currentKeys[e.code] = true;
            if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
                e.preventDefault();
            }
        });

        document.addEventListener('keyup', (e) => {
            this.currentKeys[e.code] = false;
        });
    }

    update() {
        this.previousKeys = { ...this.currentKeys };
    }

    isLeftPressed() {
        return this.currentKeys['ArrowLeft'] || this.currentKeys['KeyA'];
    }

    isRightPressed() {
        return this.currentKeys['ArrowRight'] || this.currentKeys['KeyD'];
    }

    isJumpPressed() {
        return this.currentKeys['ArrowUp'] || this.currentKeys['Space'] || this.currentKeys['KeyW'];
    }

    isJumpJustPressed() {
        const currentJump = this.currentKeys['ArrowUp'] || this.currentKeys['Space'] || this.currentKeys['KeyW'];
        const previousJump = this.previousKeys['ArrowUp'] || this.previousKeys['Space'] || this.previousKeys['KeyW'];
        return currentJump && !previousJump;
    }

    isKeyPressed(code) {
        return this.currentKeys[code];
    }

    isKeyJustPressed(code) {
        return this.currentKeys[code] && !this.previousKeys[code];
    }
}

class CollisionChecker {
    constructor(levelData, movingPlatforms, hiddenCoins) {
        this.levelData = levelData;
        this.movingPlatforms = movingPlatforms;
        this.hiddenCoins = hiddenCoins;
    }

    setLevelData(levelData) {
        this.levelData = levelData;
    }

    setMovingPlatforms(movingPlatforms) {
        this.movingPlatforms = movingPlatforms;
    }

    setHiddenCoins(hiddenCoins) {
        this.hiddenCoins = hiddenCoins;
    }

    getTile(col, row) {
        if (!this.levelData || !this.levelData.map) return 0;
        if (col < 0 || col >= CONFIG.COLS || row < 0 || row >= CONFIG.ROWS) return 0;
        return this.levelData.map[row]?.[col] ?? 0;
    }

    getMovingPlatforms() {
        return this.movingPlatforms || [];
    }

    getHiddenCoins() {
        return this.hiddenCoins || [];
    }
}
