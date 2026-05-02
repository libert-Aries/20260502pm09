class CoinManager {
    constructor(eventBus) {
        this.eventBus = eventBus;
        this.collectedCoins = new Set();
        this.revealedHiddenCoins = new Set();
        this.currentLevel = 0;
        this.coins = 0;
        this.totalCoins = 0;
        
        this.eventBus.on('coin:collect', (data) => this.handleCollect(data));
        this.eventBus.on('level:load', (data) => this.handleLevelLoad(data));
        this.eventBus.on('game:restart', () => this.handleGameRestart());
    }

    handleCollect(data) {
        const { type, col, row } = data;
        const coinKey = `${this.currentLevel}-${col}-${row}`;
        
        if (type === 'normal') {
            if (!this.collectedCoins.has(coinKey)) {
                this.collectedCoins.add(coinKey);
                this.coins++;
                this.totalCoins++;
                this.eventBus.emit('ui:update', { coins: this.coins });
            }
        } else if (type === 'hidden') {
            if (!this.revealedHiddenCoins.has(coinKey)) {
                this.revealedHiddenCoins.add(coinKey);
                this.coins++;
                this.totalCoins++;
                this.eventBus.emit('ui:update', { coins: this.coins });
            }
        }
    }

    handleLevelLoad(data) {
        this.currentLevel = data.level;
        this.coins = 0;
        this.collectedCoins.clear();
    }

    handleGameRestart() {
        this.totalCoins = 0;
        this.revealedHiddenCoins.clear();
    }

    isCollected(col, row) {
        const coinKey = `${this.currentLevel}-${col}-${row}`;
        return this.collectedCoins.has(coinKey);
    }

    isHiddenRevealed(col, row) {
        const coinKey = `${this.currentLevel}-${col}-${row}`;
        return this.revealedHiddenCoins.has(coinKey);
    }

    getCoins() {
        return this.coins;
    }

    getTotalCoins() {
        return this.totalCoins;
    }
}
