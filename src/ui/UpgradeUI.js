export class UpgradeUI {
    constructor(container, upgradeManager, onComplete, onInterstitial) {
        this.container = container;
        this.upgradeManager = upgradeManager;
        this.onComplete = onComplete; // Callback to resume game
        this.onInterstitial = onInterstitial; // Callback to reset map/players
        this.overlay = null;
        this.phase = 'mutation'; // 'mutation' -> 'reinforcement'
        
        this.injectStyles();
    }

    injectStyles() {
        const style = document.createElement('style');
        style.textContent = `
            .upgrade-overlay {
                position: absolute;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background: rgba(0, 0, 0, 0.8);
                display: flex;
                flex-direction: column;
                justify-content: center;
                align-items: center;
                z-index: 100;
                backdrop-filter: blur(8px);
                animation: fadeIn 0.3s ease;
            }
            .upgrade-overlay.celebration-overlay {
                animation: fadeIn 0.5s ease;
                background: rgba(0, 0, 0, 0.9);
            }
            .upgrade-overlay.interstitial-overlay {
                animation: fadeIn 0.3s ease;
            }
            .celebration-message {
                font-size: 72px;
                font-weight: bold;
                color: #00ffcc;
                text-transform: uppercase;
                letter-spacing: 8px;
                text-shadow: 0 0 20px #00ffcc, 0 0 40px #00ffcc;
                animation: celebrationPulse 1.5s ease-in-out;
                pointer-events: none;
            }
            .interstitial-message {
                font-size: 64px;
                font-weight: bold;
                color: #fff;
                text-transform: uppercase;
                letter-spacing: 6px;
                text-shadow: 0 0 10px rgba(255, 255, 255, 0.5);
                animation: interstitialPulse 1.2s ease-in-out;
                pointer-events: none;
            }
            .upgrade-title {
                color: #fff;
                font-size: 32px;
                margin-bottom: 40px;
                text-transform: uppercase;
                letter-spacing: 4px;
                text-shadow: 0 0 10px #00ffcc;
            }
            .cards-container {
                display: flex;
                gap: 20px;
                padding: 20px;
                max-width: 100%;
                overflow-x: auto;
                animation: slideUp 0.4s ease;
            }
            .upgrade-card {
                background: linear-gradient(135deg, #1a1a1a 0%, #2a2a2a 100%);
                border: 1px solid #444;
                border-radius: 12px;
                width: 240px;
                height: 320px;
                padding: 20px;
                display: flex;
                flex-direction: column;
                cursor: pointer;
                transition: transform 0.2s, box-shadow 0.2s, border-color 0.2s;
                position: relative;
                overflow: hidden;
            }
            .upgrade-card:hover {
                transform: translateY(-10px);
                box-shadow: 0 10px 20px rgba(0, 255, 204, 0.2);
                border-color: #00ffcc;
            }
            .card-name {
                font-size: 20px;
                font-weight: bold;
                color: #00ffcc;
                margin-bottom: 10px;
            }
            .card-desc {
                font-size: 14px;
                color: #ccc;
                line-height: 1.4;
                flex-grow: 1;
            }
            .card-flavor {
                font-size: 12px;
                font-style: italic;
                color: #666;
                margin-top: 15px;
                border-top: 1px solid #333;
                padding-top: 10px;
            }
            .card-rarity {
                position: absolute;
                top: 10px;
                right: 10px;
                width: 8px;
                height: 8px;
                border-radius: 50%;
            }
            .rarity-common { background: #ccc; box-shadow: 0 0 5px #ccc; }
            .rarity-uncommon { background: #00ccff; box-shadow: 0 0 5px #00ccff; }
            .rarity-rare { background: #ffcc00; box-shadow: 0 0 5px #ffcc00; }
            
            @keyframes fadeIn {
                from { opacity: 0; }
                to { opacity: 1; }
            }
            @keyframes fadeOut {
                from { opacity: 1; }
                to { opacity: 0; }
            }
            @keyframes slideUp {
                from { opacity: 0; transform: translateY(20px); }
                to { opacity: 1; transform: translateY(0); }
            }
            @keyframes celebrationPulse {
                0% { opacity: 0; transform: scale(0.5); }
                50% { opacity: 1; transform: scale(1.1); }
                100% { opacity: 1; transform: scale(1); }
            }
            @keyframes interstitialPulse {
                0% { opacity: 0; transform: scale(0.8); }
                50% { opacity: 1; transform: scale(1.05); }
                100% { opacity: 1; transform: scale(1); }
            }
        `;
        document.head.appendChild(style);
    }

    getRandomCelebration() {
        const messages = [
            'SWARMTASTIC!',
            'FLOCKING AWESOME!',
            'WAVE COMPLETE!',
            'EVOLUTION TIME!',
            'MUTATION SURGE!'
        ];
        return messages[Math.floor(Math.random() * messages.length)];
    }

    show() {
        this.phase = 'mutation';
        this.showCelebration();
    }

    showCelebration() {
        this.overlay = document.createElement('div');
        this.overlay.className = 'upgrade-overlay celebration-overlay';
        
        const message = document.createElement('div');
        message.className = 'celebration-message';
        message.textContent = this.getRandomCelebration();
        
        this.overlay.appendChild(message);
        this.container.appendChild(this.overlay);
        
        // After delay, transition to mutation upgrades
        setTimeout(() => {
            this.transitionToUpgrades();
        }, 1500);
    }

    transitionToUpgrades() {
        if (!this.overlay) return;
        
        this.overlay.style.animation = 'fadeOut 0.4s ease forwards';
        
        setTimeout(() => {
            if (this.overlay) {
                this.overlay.remove();
            }
            this.showUpgrades();
        }, 400);
    }

    showUpgrades() {
        const isMutationPhase = this.phase === 'mutation';
        const category = isMutationPhase ? 'mutation' : 'reinforcement';
        const upgrades = this.upgradeManager.getRandomUpgrades(3, category);
        
        this.overlay = document.createElement('div');
        this.overlay.className = 'upgrade-overlay';
        
        const title = document.createElement('div');
        title.className = 'upgrade-title';
        title.textContent = isMutationPhase ? 'Mutation Imminent' : 'Reinforcements Ready';
        this.overlay.appendChild(title);

        const cardsContainer = document.createElement('div');
        cardsContainer.className = 'cards-container';

        upgrades.forEach(upgrade => {
            const card = document.createElement('div');
            card.className = 'upgrade-card';
            
            card.innerHTML = `
                <div class="card-rarity rarity-${upgrade.rarity}"></div>
                <div class="card-name">${upgrade.name}</div>
                <div class="card-desc">${upgrade.description}</div>
                <div class="card-flavor">"${upgrade.flavor}"</div>
            `;
            
            card.onclick = () => {
                this.selectUpgrade(upgrade);
            };

            cardsContainer.appendChild(card);
        });

        this.overlay.appendChild(cardsContainer);
        this.container.appendChild(this.overlay);
    }

    selectUpgrade(upgrade) {
        this.upgradeManager.applyUpgrade(upgrade);

        if (this.phase === 'mutation') {
            // After mutation selection, go to reinforcement selection
            if (this.overlay) {
                this.overlay.style.animation = 'fadeOut 0.3s ease forwards';
                setTimeout(() => {
                    if (this.overlay) {
                        this.overlay.remove();
                        this.overlay = null;
                    }
                    this.phase = 'reinforcement';
                    this.showUpgrades();
                }, 300);
            } else {
                this.phase = 'reinforcement';
                this.showUpgrades();
            }
            return;
        }

        // Reinforcement selection completes the reward; now trigger interstitial flow
        if (this.onInterstitial) {
            this.onInterstitial();
        }

        this.showInterstitial();
    }

    showInterstitial() {
        if (!this.overlay) {
            this.overlay = document.createElement('div');
        }
        
        this.overlay.style.animation = 'fadeOut 0.3s ease forwards';
        
        setTimeout(() => {
            if (this.overlay) {
                this.overlay.remove();
            }
            
            this.overlay = document.createElement('div');
            this.overlay.className = 'upgrade-overlay interstitial-overlay';
            
            const message = document.createElement('div');
            message.className = 'interstitial-message';
            message.textContent = 'WAVE INCOMING';
            
            this.overlay.appendChild(message);
            this.container.appendChild(this.overlay);
            
            // After 2 seconds, fade out and resume
            setTimeout(() => {
                this.transitionFromInterstitial();
            }, 2000);
        }, 300);
    }

    transitionFromInterstitial() {
        if (!this.overlay) return;
        
        this.overlay.style.animation = 'fadeOut 0.4s ease forwards';
        
        setTimeout(() => {
            this.hide();
            if (this.onComplete) this.onComplete();
        }, 400);
    }

    hide() {
        if (this.overlay) {
            this.overlay.remove();
            this.overlay = null;
        }
    }
}

