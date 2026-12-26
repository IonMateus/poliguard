function spawnEnemy() {
    if (gameState.enemiesSpawned < gameState.enemiesInWave) {
        gameState.enemies.push({
            x: PATH[0].x,
            y: PATH[0].y,
            health: 30 + gameState.wave * 10,
            maxHealth: 30 + gameState.wave * 10,
            speed: 1.5 + gameState.wave * 0.15,
            pathIndex: 0,
            progress: 0,
            radius: 12 + gameState.wave * 0.5
        });
        gameState.enemiesSpawned++;
    }
}

function updateEnemies() {
    gameState.enemies.forEach((enemy, index) => {
        if (enemy.pathIndex < PATH.length - 1) {
            const current = PATH[enemy.pathIndex];
            const next = PATH[enemy.pathIndex + 1];

            const dx = next.x - current.x;
            const dy = next.y - current.y;
            const distance = Math.sqrt(dx * dx + dy * dy);

            const effectiveSpeed = enemy.slowedUntil && Date.now() < enemy.slowedUntil ?
                enemy.speed * (enemy.slowFactor || 1) : enemy.speed;

            // Process poison damage
            if (enemy.poisonedUntil && Date.now() < enemy.poisonedUntil) {
                if (Date.now() - enemy.lastPoisonDamage >= 1000) { // Damage per second
                    enemy.health -= enemy.poisonDamage;
                    enemy.lastPoisonDamage = Date.now();

                    // Visual effect for poison damage
                    for (let i = 0; i < 5; i++) {
                        gameState.effects.push({
                            type: 'poison',
                            x: enemy.x + (Math.random() - 0.5) * 20,
                            y: enemy.y + (Math.random() - 0.5) * 20,
                            vx: (Math.random() - 0.5) * 2,
                            vy: (Math.random() - 0.5) * 2 - 1,
                            color: '#22c55e',
                            life: 30,
                            maxLife: 30,
                            size: Math.random() * 4 + 2
                        });
                    }
                }
            }

            enemy.progress += (effectiveSpeed * gameSpeed) / distance;

            if (enemy.progress >= 1) {
                enemy.progress = 0;
                enemy.pathIndex++;
            }

            if (enemy.pathIndex < PATH.length - 1) {
                const currentPos = PATH[enemy.pathIndex];
                const nextPos = PATH[enemy.pathIndex + 1];
                enemy.x = currentPos.x + (nextPos.x - currentPos.x) * enemy.progress;
                enemy.y = currentPos.y + (nextPos.y - currentPos.y) * enemy.progress;
            }
        } else {
            // Enemy reached the end
            gameState.lives--;
            createLifeLossEffect();
            gameState.enemies.splice(index, 1);
            updateUI();

            if (gameState.lives <= 0) {
                gameOver();
            }
        }
    });
}

function updateWaveSystem() {
    if (!gameState.showCountdown) {
        if (gameState.enemySpawnTimer <= 0 && gameState.enemiesSpawned < gameState.enemiesInWave) {
            spawnEnemy();
            gameState.enemySpawnTimer = 45; // Spawn every 0.75 seconds at 60fps
        } else {
            gameState.enemySpawnTimer -= gameSpeed;
        }

        // Check if wave is complete
        if (gameState.enemiesSpawned >= gameState.enemiesInWave && gameState.enemies.length === 0) {
            gameState.showCountdown = true;
            gameState.countdownTimer = 5;
            document.getElementById('countdownContainer').classList.remove('hidden');
            // Initialize progress bar to full
            document.getElementById('progressBar').style.width = '100%';
        }
    } else {
        // Countdown between waves
        gameState.waveTimer -= gameSpeed;

        // Update progress bar smoothly based on total remaining time
        const totalTimeLeft = Math.max(0, gameState.countdownTimer * 60 + gameState.waveTimer);
        const totalTime = 5 * 60; // 5 seconds * 60 frames
        const progress = Math.max(0, (totalTimeLeft / totalTime) * 100);
        document.getElementById('progressBar').style.width = progress + '%';

        if (gameState.waveTimer <= 0 && gameState.countdownTimer > 0) {
            gameState.countdownTimer--;
            document.getElementById('countdown').textContent = Math.max(0, gameState.countdownTimer);
            gameState.waveTimer = 60; // Reset timer for next second
        }

        // Only hide when progress bar actually reaches 0%
        if (totalTimeLeft <= 0) {
            // Start next wave
            gameState.wave++;
            gameState.enemiesInWave = Math.floor(5 + gameState.wave * 1.5);
            gameState.enemiesSpawned = 0;
            gameState.showCountdown = false;
            document.getElementById('countdownContainer').classList.add('hidden');
            updateUI();
        }
    }
}
