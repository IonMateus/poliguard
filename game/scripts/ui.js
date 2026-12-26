function updateUI() {
    document.getElementById('money').textContent = gameState.money;
    document.getElementById('lives').textContent = gameState.lives;
    document.getElementById('score').textContent = gameState.score;
    document.getElementById('wave').textContent = gameState.wave;

    // Update tower button states
    Object.keys(TOWER_TYPES).forEach(type => {
        const btn = document.getElementById(type + 'TowerBtn');
        if (gameState.money < TOWER_TYPES[type].cost) {
            btn.classList.add('opacity-50', 'cursor-not-allowed');
            btn.disabled = true;
        } else {
            btn.classList.remove('opacity-50', 'cursor-not-allowed');
            btn.disabled = false;
        }
    });
}

function showTowerUpgrade(towerType) {
    currentUpgradeTowerType = towerType;
    const tower = TOWER_TYPES[towerType];
    const upgrades = TOWER_UPGRADES[towerType];

    document.getElementById('towerUpgradeTitle').textContent = tower.name;
    document.getElementById('towerUpgradeContent').innerHTML = `
        <p><strong>Description:</strong> ${tower.description}</p>
        <p><strong>Initial Cost:</strong> ${tower.cost}💰</p>
    `;

    // Update values of the stats
    document.getElementById('damageValue').textContent = tower.damage + upgrades.damage;
    document.getElementById('rangeValue').textContent = tower.range + (upgrades.range * 20);
    document.getElementById('fireRateValue').textContent = Math.max(20, tower.fireRate - (upgrades.fireRate * 10));

    document.getElementById('damageLevel').textContent = `Level ${upgrades.damage + 1}`;
    document.getElementById('rangeLevel').textContent = `Level ${upgrades.range + 1}`;
    document.getElementById('fireRateLevel').textContent = `Level ${upgrades.fireRate + 1}`;
    document.getElementById('specialLevel').textContent = `Level ${upgrades.special + 1}`;

    // Update costs
    document.getElementById('damageBuy').innerHTML = `+${towerType === 'strong' ? 10 : towerType === 'sniper' ? 15 : 5} (${50 + upgrades.damage * 25}💰)`;
    document.getElementById('rangeBuy').innerHTML = `+20 (${40 + upgrades.range * 20}💰)`;
    document.getElementById('fireRateBuy').innerHTML = `+10 (${60 + upgrades.fireRate * 30}💰)`;

    // Configure special upgrade based on type
    const specialUpgrade = document.getElementById('specialUpgrade');
    const specialLabel = specialUpgrade.querySelector('label');
    const specialValue = document.getElementById('specialValue');
    const specialBuy = document.getElementById('specialBuy');

    if (towerType === 'splash') {
        specialLabel.innerHTML = `Exploding Ray <span id="specialLevel">Level ${upgrades.special + 1}</span>`;
        specialValue.textContent = 50 + (upgrades.special * 15);
        specialBuy.innerHTML = `+15 (${80 + upgrades.special * 40}💰)`;
    } else if (towerType === 'slow') {
        specialLabel.innerHTML = `Ice Intensity <span id="specialLevel">Level ${upgrades.special + 1}</span>`;
        specialValue.textContent = `${Math.round((0.5 - upgrades.special * 0.1) * 100)}%`;
        specialBuy.innerHTML = `+10% (${80 + upgrades.special * 40}💰)`;
    } else if (towerType === 'poison') {
        specialLabel.innerHTML = `Poison Intensity <span id="specialLevel">Level ${upgrades.special + 1}</span>`;
        specialValue.textContent = `${3 + upgrades.special}/s por ${4 + upgrades.special}s`;
        specialBuy.innerHTML = `+1 damage/s +1s (${80 + upgrades.special * 40}💰)`;
    } else {
        specialUpgrade.style.display = 'none';
    }

    document.getElementById('towerUpgradePopup').classList.remove('hidden');
}

function closeTowerUpgrade() {
    document.getElementById('towerUpgradePopup').classList.add('hidden');
}

function toggleSellMode() {
    gameState.sellMode = !gameState.sellMode;
    const btn = document.getElementById('sellModeBtn');

    if (gameState.sellMode) {
        btn.classList.add('ring-2', 'ring-red-500');
        btn.textContent = '🗑️ ACTIVE';
        gameState.selectedTower = null;
        // Remove selected tower
        document.querySelectorAll('[id$="TowerBtn"]').forEach(btn => {
            btn.classList.remove('ring-2', 'ring-primary');
        });
    } else {
        btn.classList.remove('ring-2', 'ring-red-500');
        btn.textContent = '🗑️ Remove';
    }
}

function showTowerConfig(tower, towerIndex) {
    currentTowerBeingConfigured = towerIndex;
    document.getElementById('targetPriority').value = tower.targetPriority || 'closest';
    document.getElementById('towerConfigPopup').classList.remove('hidden');
}

function closeTowerConfig() {
    document.getElementById('towerConfigPopup').classList.add('hidden');
    currentTowerBeingConfigured = null;
}

function saveTowerConfig() {
    if (currentTowerBeingConfigured !== null) {
        const priority = document.getElementById('targetPriority').value;
        gameState.towers[currentTowerBeingConfigured].targetPriority = priority;
    }
    closeTowerConfig();
}

function togglePause() {
    isPaused = !isPaused;
    const btn = document.getElementById('pauseBtn');
    const speedControls = document.getElementById('speedControls');

    if (isPaused) {
        btn.innerHTML = '▶️ Continue';
        btn.classList.add('ring-2', 'ring-primary');
        speedControls.classList.remove('hidden');
    } else {
        btn.innerHTML = '⏸️ Pause';
        btn.classList.remove('ring-2', 'ring-primary');
        speedControls.classList.add('hidden');
    }
}

function changeGameSpeed(speed) {
    gameSpeed = speed;
    document.getElementById('slowBtn').classList.toggle('ring-2', speed === 0.5);
    document.getElementById('normalBtn').classList.toggle('ring-2', speed === 1);
    document.getElementById('fastBtn').classList.toggle('ring-2', speed === 2);
}

// Animate counter when the page loads
function animateCounters() {
    const counters = document.querySelectorAll('.animated-counter');

    counters.forEach(counter => {
        const target = parseInt(counter.getAttribute('data-target'));
        const increment = target / 100;
        let current = 0;

        const timer = setInterval(() => {
            current += increment;
            if (current >= target) {
                current = target;
                clearInterval(timer);
            }
            counter.textContent = Math.floor(current);
        }, 20);
    });
}

// Intersection observer to animate when the section appears on screen
const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            animateCounters();
            observer.unobserve(entry.target);
        }
    });
});
