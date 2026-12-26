// Visual Effect functions
function createTowerPlacementEffect(x, y, color) {
    for (let i = 0; i < 12; i++) {
        gameState.effects.push({
            type: 'explosion',
            x: x + (Math.random() - 0.5) * 40,
            y: y + (Math.random() - 0.5) * 40,
            vx: (Math.random() - 0.5) * 8,
            vy: (Math.random() - 0.5) * 8,
            color: color,
            life: 30,
            maxLife: 30,
            size: Math.random() * 8 + 4
        });
    }
}

function createHitEffect(x, y, damage) {
    for (let i = 0; i < 8; i++) {
        gameState.effects.push({
            type: 'damage',
            x: x + (Math.random() - 0.5) * 20,
            y: y + (Math.random() - 0.5) * 20,
            vx: (Math.random() - 0.5) * 4,
            vy: (Math.random() - 0.5) * 4,
            color: '#ff6b35',
            life: 20,
            maxLife: 20,
            size: Math.random() * 4 + 2
        });
    }

    // Damage text
    gameState.effects.push({
        type: 'text',
        x: x,
        y: y,
        text: `-${damage}`,
        color: '#ff6b35',
        life: 60,
        maxLife: 60,
        vy: -2
    });
}

function createKillEffect(x, y, money) {
    for (let i = 0; i < 8; i++) {
        gameState.effects.push({
            type: 'explosion',
            x: x + (Math.random() - 0.5) * 20,
            y: y + (Math.random() - 0.5) * 20,
            vx: (Math.random() - 0.5) * 6,
            vy: (Math.random() - 0.5) * 6,
            color: '#ffd700',
            life: 25,
            maxLife: 25,
            size: Math.random() * 6 + 3
        });
    }

    // Money text
    gameState.effects.push({
        type: 'text',
        x: x,
        y: y - 20,
        text: `+${money}💰`,
        color: '#ffd700',
        life: 90,
        maxLife: 90,
        vy: -1.5
    });
}

function createLifeLossEffect() {
    // Position the explosion of the exit for enemies (end of PATH)
    const exitPoint = PATH[PATH.length - 1];
    for (let i = 0; i < 20; i++) {
        gameState.effects.push({
            type: 'explosion',
            x: exitPoint.x + (Math.random() - 0.5) * 60,
            y: exitPoint.y + (Math.random() - 0.5) * 60,
            vx: (Math.random() - 0.5) * 12,
            vy: (Math.random() - 0.5) * 12,
            color: '#ef4444',
            life: 50,
            maxLife: 50,
            size: Math.random() * 15 + 8
        });
    }
}

function updateEffects() {
    // Limit number of visual effects for preformance
    if (gameState.effects.length > 500) {
        gameState.effects.splice(0, gameState.effects.length - 500);
    }

    gameState.effects.forEach((effect, index) => {
        effect.life -= gameSpeed;

        if (effect.type === 'explosion' || effect.type === 'damage' || effect.type === 'ice' || effect.type === 'poison') {
            effect.x += effect.vx * gameSpeed;
            effect.y += effect.vy * gameSpeed;
            effect.vx *= 0.98;
            effect.vy *= 0.98;
        } else if (effect.type === 'text') {
            effect.y += effect.vy * gameSpeed;
        }

        if (effect.life <= 0) {
            gameState.effects.splice(index, 1);
        }
    });
}
