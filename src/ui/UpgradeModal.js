import { GameConfig } from '../config/GameConfig.js';

export class UpgradeModal {
    constructor() {
        this.isOpen = false;
        this.selectedCallback = null;
        this.createDOM();
    }

    createDOM() {
        // Modal backdrop
        this.backdrop = document.createElement('div');
        this.backdrop.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.7);
            display: none;
            z-index: 100;
            align-items: center;
            justify-content: center;
        `;
        document.body.appendChild(this.backdrop);

        // Modal container
        this.modal = document.createElement('div');
        this.modal.style.cssText = `
            background: rgba(20, 20, 20, 0.95);
            border: 2px solid #00ffcc;
            border-radius: 12px;
            padding: 40px 30px;
            max-width: 500px;
            width: 90%;
            backdrop-filter: blur(8px);
        `;

        const title = document.createElement('h2');
        title.textContent = 'Choose an Upgrade';
        title.style.cssText = `
            color: #00ffcc;
            margin: 0 0 30px 0;
            text-align: center;
            font-family: 'Segoe UI', sans-serif;
            font-size: 24px;
        `;
        this.modal.appendChild(title);

        // Cards container
        this.cardsContainer = document.createElement('div');
        this.cardsContainer.style.cssText = `
            display: flex;
            flex-direction: column;
            gap: 15px;
        `;
        this.modal.appendChild(this.cardsContainer);

        this.backdrop.appendChild(this.modal);
    }

    show(upgrades, onSelect) {
        this.selectedCallback = onSelect;
        this.cardsContainer.innerHTML = '';

        upgrades.forEach(upgrade => {
            const card = document.createElement('button');
            card.style.cssText = `
                background: rgba(255, 255, 255, 0.05);
                border: 1px solid rgba(0, 255, 204, 0.3);
                border-radius: 8px;
                padding: 16px;
                color: #eee;
                text-align: left;
                cursor: pointer;
                transition: all 0.2s ease;
                font-family: 'Segoe UI', sans-serif;
            `;

            const nameEl = document.createElement('div');
            nameEl.textContent = upgrade.name;
            nameEl.style.cssText = `
                color: #00ffcc;
                font-weight: 600;
                font-size: 16px;
                margin-bottom: 8px;
            `;
            card.appendChild(nameEl);

            const descEl = document.createElement('div');
            descEl.textContent = upgrade.description;
            descEl.style.cssText = `
                color: rgba(255, 255, 255, 0.6);
                font-size: 14px;
            `;
            card.appendChild(descEl);

            card.onmouseenter = () => {
                card.style.background = 'rgba(0, 255, 204, 0.1)';
                card.style.borderColor = 'rgba(0, 255, 204, 0.6)';
            };

            card.onmouseleave = () => {
                card.style.background = 'rgba(255, 255, 255, 0.05)';
                card.style.borderColor = 'rgba(0, 255, 204, 0.3)';
            };

            card.onclick = () => {
                this.hide();
                if (this.selectedCallback) {
                    this.selectedCallback(upgrade);
                }
            };

            this.cardsContainer.appendChild(card);
        });

        this.backdrop.style.display = 'flex';
        this.isOpen = true;
    }

    hide() {
        this.backdrop.style.display = 'none';
        this.isOpen = false;
    }
}