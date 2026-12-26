function fireProjectile(tower, target) {
    const dx = target.x - tower.x;
    const dy = target.y - tower.y;
    const distance = Math.sqrt(dx * dx + dy * dy);

    const upgrades = TOWER_UPGRADES[tower.type];
    const modifiedDamage = tower.damage + upgrades.damage * (tower.type === 'strong' ? 10 : tower.type === 'sniper' ? 15 : 5);

    gameState.projectiles.push({
        x: tower.x,
        y: tower.y,
        targetX: target.x,
        targetY: target.y,
        vx: (dx / distance) * 15,
        vy: (dy / distance) * 15,
        damage: modifiedDamage,
        color: tower.color,
        trail: [],
        maxTrailLength: 15,
        type: tower.type,
        splashRadius: tower.type === 'splash' ? 50 + (upgrades.special * 15) : 0,
        slowFactor: tower.type === 'slow' ? 0.5 - (upgrades.special * 0.1) : 0,
        slowDuration: tower.type === 'slow' ? 3000 : 0,
        poisonDamage: tower.type === 'poison' ? 3 + upgrades.special : 0,
        poisonDuration: tower.type === 'poison' ? 4000 + (upgrades.special * 1000) : 0
    });
}

function updateProjectiles() {
    gameState.projectiles.forEach((projectile, pIndex) => {
        // Add trail
        projectile.trail.push({x: projectile.x, y: projectile.y});
        if (projectile.trail.length > projectile.maxTrailLength) {
            projectile.trail.shift();
        }

        projectile.x += projectile.vx;
        projectile.y += projectile.vy;

        // Check collision with enemies
        gameState.enemies.forEach((enemy, eIndex) => {
            const dx = projectile.x - enemy.x;
            const dy = projectile.y - enemy.y;
            const distance = Math.sqrt(dx * dx + dy * dy);

            if (distance < enemy.radius + 8) {
                createHitEffect(enemy.x, enemy.y, projectile.damage);

                // Area damage for explosive tower
                if (projectile.type === 'splash') {
                    gameState.enemies.forEach((nearbyEnemy, nearbyIndex) => {
                        const nearbyDistance = Math.sqrt(
                            Math.pow(nearbyEnemy.x - enemy.x, 2) +
                            Math.pow(nearbyEnemy.y - enemy.y, 2)
                        );
                        if (nearbyDistance <= projectile.splashRadius) {
                            const splashDamage = Math.max(projectile.damage * (1 - nearbyDistance / projectile.splashRadius), projectile.damage * 0.3);
                            nearbyEnemy.health -= splashDamage;
                            if (nearbyEnemy !== enemy) {
                                createHitEffect(nearbyEnemy.x, nearbyEnemy.y, splashDamage);
                            }
                        }
                    });

                    // Visual effect of explosion
                    for (let i = 0; i < 20; i++) {
                        gameState.effects.push({
                            type: 'explosion',
                            x: enemy.x + (Math.random() - 0.5) * (projectile.splashRadius * 2),
                            y: enemy.y + (Math.random() - 0.5) * (projectile.splashRadius * 2),
                            vx: (Math.random() - 0.5) * 12,
                            vy: (Math.random() - 0.5) * 12,
                            color: '#f59e0b',
                            life: 30,
                            maxLife: 30,
                            size: Math.random() * 10 + 5
                        });
                    }
                }
                // Ice Effect
                else if (projectile.type === 'slow') {
                    enemy.health -= projectile.damage;
                    enemy.slowedUntil = Date.now() + projectile.slowDuration;
                    enemy.slowFactor = projectile.slowFactor;

                    // Visual Effect of ice
                    for (let i = 0; i < 10; i++) {
                        gameState.effects.push({
                            type: 'ice',
                            x: enemy.x + (Math.random() - 0.5) * 40,
                            y: enemy.y + (Math.random() - 0.5) * 40,
                            vx: (Math.random() - 0.5) * 4,
                            vy: (Math.random() - 0.5) * 4,
                            color: '#06b6d4',
                            life: 60,
                            maxLife: 60,
                            size: Math.random() * 6 + 3
                        });
                    }
                }
                // Poison Effect
                else if (projectile.type === 'poison') {
                    enemy.health -= projectile.damage;
                    enemy.poisonedUntil = Date.now() + projectile.poisonDuration;
                    enemy.poisonDamage = projectile.poisonDamage;
                    enemy.lastPoisonDamage = Date.now();

                    // Visual effect for poison
                    for (let i = 0; i < 15; i++) {
                        gameState.effects.push({
                            type: 'poison',
                            x: enemy.x + (Math.random() - 0.5) * 40,
                            y: enemy.y + (Math.random() - 0.5) * 40,
                            vx: (Math.random() - 0.5) * 3,
                            vy: (Math.random() - 0.5) * 3 - 2,
                            color: '#22c55e',
                            life: 80,
                            maxLife: 80,
                            size: Math.random() * 8 + 4
                        });
                    }
                } else {
                    enemy.health -= projectile.damage;
                }

                gameState.projectiles.splice(pIndex, 1);

                // Verify dead enemies after damage (including area damage)
                gameState.enemies.forEach((checkEnemy, checkIndex) => {
                    if (checkEnemy.health <= 0) {
                        const money = 10 + gameState.wave * 2;
                        gameState.money += money;
                        gameState.score += 50 + gameState.wave * 10;
                        createKillEffect(checkEnemy.x, checkEnemy.y, money);
                        gameState.enemies.splice(checkIndex, 1);
                    }
                });

                updateUI();
            }
        });

        // Remove projectiles that are off-screen
        if (projectile.x < -50 || projectile.x > canvas.width + 50 ||
            projectile.y < -50 || projectile.y > canvas.height + 50) {
            gameState.projectiles.splice(pIndex, 1);
        }
    });
}
