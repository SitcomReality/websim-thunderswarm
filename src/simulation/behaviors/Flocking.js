import { GameConfig } from '../../config/GameConfig.js';

export class Flocking {
    // Tunable Parameters
    static SCOUT_PERCEPTION_BONUS = 1.3; // How much further scouts perceive
    
    constructor() {
        this.perceptionSq = GameConfig.PERCEPTION_RADIUS * GameConfig.PERCEPTION_RADIUS;
        this.separationSq = GameConfig.SEPARATION_DISTANCE * GameConfig.SEPARATION_DISTANCE;
        
        // Dynamic weights
        this.weightAlign = GameConfig.WEIGHT_ALIGNMENT;
        this.weightCohesion = GameConfig.WEIGHT_COHESION;
        this.weightSeparation = GameConfig.WEIGHT_SEPARATION;
    }

    setWeights(align, cohesion, separation) {
        this.weightAlign = align;
        this.weightCohesion = cohesion;
        this.weightSeparation = separation;
    }

    apply(pool, spatialHash) {
        const count = pool.count;
        const posX = pool.posX;
        const posY = pool.posY;
        const velX = pool.velX;
        const velY = pool.velY;
        const accX = pool.accX;
        const accY = pool.accY;
        const faction = pool.faction;
        const type = pool.type;

        // Local variables for accumulation to avoid object creation
        let alignX, alignY, cohX, cohY, sepX, sepY;
        let total;

        // Capture weights in local scope for the loop
        const wA = this.weightAlign;
        const wC = this.weightCohesion;
        const wS = this.weightSeparation;
        const maxNeighbors = GameConfig.MAX_NEIGHBORS;

        // Scout perception bonus
        const scoutPerceptionBonus = Flocking.SCOUT_PERCEPTION_BONUS;

        // Re-use logic
        const callback = (otherIdx, limitSq) => {
            if (total >= maxNeighbors) return true; // Stop searching if we have enough neighbors

            if (otherIdx === this.currentIdx) return;
            
            // Faction check: Only flock with own kind
            if (faction[otherIdx] !== this.currentFaction) return;

            // Exact distance check (box check was done in grid)
            const dx = posX[otherIdx] - this.currentX;
            const dy = posY[otherIdx] - this.currentY;
            const dSq = dx * dx + dy * dy;

            // Scouts have extended perception
            const effectivePerceptionSq = this.perceptionSq * 
                (type[this.currentIdx] === GameConfig.AGENT_TYPE_SCOUT ? (scoutPerceptionBonus * scoutPerceptionBonus) : 1.0);

            if (dSq < effectivePerceptionSq && dSq > 0) {
                // Alignment
                alignX += velX[otherIdx];
                alignY += velY[otherIdx];

                // Cohesion
                cohX += posX[otherIdx];
                cohY += posY[otherIdx];

                // Separation
                if (dSq < this.separationSq) {
                    const dist = Math.sqrt(dSq);
                    const force = (GameConfig.SEPARATION_DISTANCE - dist) / dist; // stronger when closer
                    sepX -= dx * force;
                    sepY -= dy * force;
                }

                total++;
            }
        };

        for (let i = 0; i < count; i++) {
            alignX = 0; alignY = 0;
            cohX = 0; cohY = 0;
            sepX = 0; sepY = 0;
            total = 0;

            this.currentIdx = i;
            this.currentFaction = faction[i];
            this.currentX = posX[i];
            this.currentY = posY[i];

            spatialHash.query(this.currentX, this.currentY, GameConfig.PERCEPTION_RADIUS, callback);

            if (total > 0) {
                // Average out
                alignX /= total;
                alignY /= total;
                cohX /= total;
                cohY /= total;

                // Cohesion is steering towards center
                // Vector from self to center
                cohX = (cohX - this.currentX);
                cohY = (cohY - this.currentY);

                // Normalize and weight (Simple version for now)
                // In a full steering system, we'd calculate desired velocity and steer force.
                // For raw performance "game feel", we can just add these vectors directly to acceleration.

                accX[i] += (alignX * wA + cohX * wC + sepX * wS);
                accY[i] += (alignY * wA + cohY * wC + sepY * wS);
            }
        }
    }
}