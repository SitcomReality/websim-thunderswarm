import { GameConfig } from '../../config/GameConfig.js';

export class Flocking {
    static SCOUT_PERCEPTION_BONUS = 1.3;

    constructor() {
        this.perceptionSq  = GameConfig.PERCEPTION_RADIUS * GameConfig.PERCEPTION_RADIUS;
        this.separationSq  = GameConfig.SEPARATION_DISTANCE * GameConfig.SEPARATION_DISTANCE;
        this.weightAlign   = GameConfig.WEIGHT_ALIGNMENT;
        this.weightCohesion = GameConfig.WEIGHT_COHESION;
        this.weightSeparation = GameConfig.WEIGHT_SEPARATION;
    }

    setWeights(align, cohesion, separation) {
        this.weightAlign     = align;
        this.weightCohesion  = cohesion;
        this.weightSeparation = separation;
    }

    apply(pool, spatialHash) {
        const count   = pool.count;
        const posX    = pool.posX;
        const posY    = pool.posY;
        const velX    = pool.velX;
        const velY    = pool.velY;
        const accX    = pool.accX;
        const accY    = pool.accY;
        const faction = pool.faction;
        const type    = pool.type;

        const wA          = this.weightAlign;
        const wC          = this.weightCohesion;
        const wS          = this.weightSeparation;
        const maxNeighbors = GameConfig.MAX_NEIGHBORS;
        const basePSq     = this.perceptionSq;
        const sepSq       = this.separationSq;
        const sepDist     = GameConfig.SEPARATION_DISTANCE;
        const scoutBonusSq = Flocking.SCOUT_PERCEPTION_BONUS * Flocking.SCOUT_PERCEPTION_BONUS;
        const SCOUT        = GameConfig.AGENT_TYPE_SCOUT;

        // Mutable locals captured by the callback — defined once outside the loop
        // to avoid allocating a new closure on every iteration.
        let alignX, alignY, cohX, cohY, sepX, sepY, total;
        let curI, curFaction, curX, curY, curPercSq;

        const callback = (otherIdx) => {
            if (total >= maxNeighbors) return true; // signal spatial hash to stop
            if (otherIdx === curI) return;
            if (faction[otherIdx] !== curFaction) return;

            const dx  = posX[otherIdx] - curX;
            const dy  = posY[otherIdx] - curY;
            const dSq = dx * dx + dy * dy;

            if (dSq < curPercSq && dSq > 0) {
                alignX += velX[otherIdx];
                alignY += velY[otherIdx];
                cohX   += posX[otherIdx];
                cohY   += posY[otherIdx];

                if (dSq < sepSq) {
                    const dist  = Math.sqrt(dSq);
                    const force = (sepDist - dist) / dist;
                    sepX -= dx * force;
                    sepY -= dy * force;
                }

                total++;
            }
        };

        for (let i = 0; i < count; i++) {
            alignX = 0; alignY = 0;
            cohX   = 0; cohY   = 0;
            sepX   = 0; sepY   = 0;
            total  = 0;

            curI       = i;
            curFaction = faction[i];
            curX       = posX[i];
            curY       = posY[i];
            curPercSq  = basePSq * (type[i] === SCOUT ? scoutBonusSq : 1.0);

            spatialHash.query(curX, curY, GameConfig.PERCEPTION_RADIUS, callback);

            if (total > 0) {
                const inv = 1 / total;
                alignX *= inv;
                alignY *= inv;

                // Cohesion: steer toward average neighbour position
                cohX = cohX * inv - curX;
                cohY = cohY * inv - curY;

                accX[i] += alignX * wA + cohX * wC + sepX * wS;
                accY[i] += alignY * wA + cohY * wC + sepY * wS;
            }
        }
    }
}