function selectTower(type) {
    // If the same tower is selected, remove selection
    if (gameState.selectedTower === type) {
        gameState.selectedTower = null;
        document.getElementById(`${type}TowerBtn`).classList.remove('ring-2', 'ring-primary');
        return;
    }

    const towerType = TOWER_TYPES[type];
    if (gameState.money >= towerType.cost) {
        // Unactivate sell mode if it is active
        if (gameState.sellMode) {
            toggleSellMode();
        }

        gameState.selectedTower = type;

        // Visual feedback - remove previous selection
        document.querySelectorAll('[id$="TowerBtn"]').forEach(btn => {
            btn.classList.remove('ring-2', 'ring-primary');
        });

        // Add selection of the new tower
        document.getElementById(`${type}TowerBtn`).classList.add('ring-2', 'ring-primary');
    }
}

function placeTower(x, y) {
    const gridX = Math.floor(x / GRID_SIZE) * GRID_SIZE;
    const gridY = Math.floor(y / GRID_SIZE) * GRID_SIZE;

    if (isValidTowerPosition(gridX, gridY)) {
        const towerType = TOWER_TYPES[gameState.selectedTower];
        gameState.money -= towerType.cost;

        const newTower = {
            x: gridX + GRID_SIZE / 2,
            y: gridY + GRID_SIZE / 2,
            type: gameState.selectedTower,
            lastFire: 0,
            ...towerType
        };
        gameState.towers.push(newTower);

        // Visual Effect for tower placement
        createTowerPlacementEffect(newTower.x, newTower.y, towerType.color);

        // Remove selection of the tower after placing
        gameState.selectedTower = null;
        document.querySelectorAll('[id$="TowerBtn"]').forEach(btn => {
            btn.classList.remove('ring-2', 'ring-primary');
        });

        updateUI();
    }
}

function isValidTowerPosition(x, y) {
    // Check if position is on path
    for (let i = 0; i < PATH.length - 1; i++) {
        const start = PATH[i];
        const end = PATH[i + 1];
        if (isPointOnPathSegment(x + GRID_SIZE/2, y + GRID_SIZE/2, start, end, 30)) {
            return false;
        }
    }

    // Check if position is occupied by another tower
    return !gameState.towers.some(tower =>
        Math.abs(tower.x - (x + GRID_SIZE/2)) < GRID_SIZE &&
        Math.abs(tower.y - (y + GRID_SIZE/2)) < GRID_SIZE
    );
}

function isPointOnPathSegment(px, py, start, end, width) {
    const A = px - start.x;
    const B = py - start.y;
    const C = end.x - start.x;
    const D = end.y - start.y;

    const dot = A * C + B * D;
    const lenSq = C * C + D * D;
    let param = -1;
    if (lenSq !== 0) param = dot / lenSq;

    let xx, yy;
    if (param < 0) {
        xx = start.x;
        yy = start.y;
    } else if (param > 1) {
        xx = end.x;
        yy = end.y;
    } else {
        xx = start.x + param * C;
        yy = start.y + param * D;
    }

    const dx = px - xx;
    const dy = py - yy;
    return Math.sqrt(dx * dx + dy * dy) <= width;
}

function findNearestEnemy(tower) {
    let nearest = null;
    let minDistance = tower.range;

    gameState.enemies.forEach(enemy => {
        const distance = Math.sqrt(
            Math.pow(enemy.x - tower.x, 2) + Math.pow(enemy.y - tower.y, 2)
        );
        if (distance < minDistance) {
            minDistance = distance;
            nearest = enemy;
        }
    });

    return nearest;
}

function sellTower(towerIndex) {
    if (towerIndex >= 0 && towerIndex < gameState.towers.length) {
        const soldTower = gameState.towers[towerIndex];
        const sellPrice = Math.floor(TOWER_TYPES[soldTower.type].cost * 0.7); // 70% value
        gameState.money += sellPrice;
        gameState.towers.splice(towerIndex, 1);
        updateUI();
        // Does not exit sell mode automatically
    }
}

function upgradeTowerStat(stat) {
    if (!currentUpgradeTowerType) return;

    const upgrades = TOWER_UPGRADES[currentUpgradeTowerType];
    let cost;

    switch (stat) {
        case 'damage':
            cost = 50 + upgrades.damage * 25;
            break;
        case 'range':
            cost = 40 + upgrades.range * 20;
            break;
        case 'fireRate':
            cost = 60 + upgrades.fireRate * 30;
            break;
        case 'special':
            cost = 80 + upgrades.special * 40;
            break;
    }

    if (gameState.money >= cost) {
        gameState.money -= cost;
        upgrades[stat]++;
        updateUI();
        showTowerUpgrade(currentUpgradeTowerType); // Refresh popup
    }
}

function getTowerTarget(tower) {
    let target = null;
    let bestValue = Infinity;

    const upgrades = TOWER_UPGRADES[tower.type];
    const modifiedRange = tower.range + (upgrades.range * 20);

    gameState.enemies.forEach(enemy => {
        const dx = tower.x - enemy.x;
        const dy = tower.y - enemy.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance <= modifiedRange) {
            let value;
            switch(tower.targetPriority || 'closest') {
                case 'closest':
                    value = distance;
                    break;
                case 'strongest':
                    value = -enemy.health; // Negative to get the largest
                    break;
                case 'weakest':
                    value = enemy.health;
                    break;
                default:
                    value = distance;
            }

            if (value < bestValue) {
                bestValue = value;
                target = enemy;
            }
        }
    });

    return target;
}

function updateTowers() {
    gameState.towers.forEach(tower => {
        tower.lastFire += gameSpeed;

        const upgrades = TOWER_UPGRADES[tower.type];
        const modifiedFireRate = Math.max(20, tower.fireRate - (upgrades.fireRate * 10));

        if (tower.lastFire >= modifiedFireRate) {
            const target = getTowerTarget(tower);
            if (target) {
                fireProjectile(tower, target);
                tower.lastFire = 0;
            }
        }
    });
}
