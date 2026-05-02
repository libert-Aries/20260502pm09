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
        this.keys = {};
        
        document.addEventListener('keydown', (e) => {
            this.keys[e.code] = true;
            if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
                e.preventDefault();
            }
        });

        document.addEventListener('keyup', (e) => {
            this.keys[e.code] = false;
        });
    }

    isLeftPressed() {
        return this.keys['ArrowLeft'] || this.keys['KeyA'];
    }

    isRightPressed() {
        return this.keys['ArrowRight'] || this.keys['KeyD'];
    }

    isJumpPressed() {
        return this.keys['ArrowUp'] || this.keys['Space'] || this.keys['KeyW'];
    }

    isKeyPressed(code) {
        return this.keys[code];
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
