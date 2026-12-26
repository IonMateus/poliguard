// Initialize Game
function startGame() {
    canvas = document.getElementById('gameCanvas');
    ctx = canvas.getContext('2d');

    setupEventListeners();
    resetGame();
    gameRunning = true;
    gameLoop();
}

function resetGame() {
    gameState = {
        money: 100,
        lives: 10,
        score: 0,
        wave: 1,
        selectedTower: null,
        sellMode: false,
        towers: [],
        enemies: [],
        projectiles: [],
        effects: [],
        enemySpawnTimer: 0,
        waveTimer: 60,
        countdownTimer: 5,
        showCountdown: false,
        enemiesInWave: 5,
        enemiesSpawned: 0,
        mouseX: 0,
        mouseY: 0
    };
    updateUI();
}

function restartGame() {
    document.getElementById('gameOverScreen').classList.add('hidden');
    resetGame();
    gameRunning = true;
    gameLoop();
}

function gameOver() {
    gameRunning = false;
    document.getElementById('finalScore').textContent = gameState.score;
    document.getElementById('gameOverScreen').classList.remove('hidden');
}

function gameLoop() {
    if (!gameRunning) return;

    if (!isPaused) {
        updateEnemies();
        updateTowers();
        updateProjectiles();
        updateEffects();
        updateWaveSystem();
    }

    draw();
    requestAnimationFrame(gameLoop);
}

function goHome() {
    window.location.href = '../../index.html';
}

// Initialize UI
updateUI();

document.addEventListener('DOMContentLoaded', startGame);
