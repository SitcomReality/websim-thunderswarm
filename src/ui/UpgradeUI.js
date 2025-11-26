export class UpgradeUI {
    constructor(container, upgradeManager, onComplete, onInterstitial) {
        this.container = container;
        this.upgradeManager = upgradeManager;
        this.onComplete = onComplete; // Callback to resume game
        this.onInterstitial = onInterstitial; // Callback to reset map/players
        this.overlay = null;
        this.phase = 'mutation'; // 'mutation' -> 'reinforcement'
        
        // Styles are now provided via external CSS in src/styles/ui/upgrade-ui.css
        // This keeps UI styling declarative and centralized.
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

