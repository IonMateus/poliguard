// Function for drawing the shape of the towers
function drawTowerShape(x, y, size, shape, color) {
    ctx.save();
    ctx.translate(x, y);

    // Shadow
    ctx.shadowColor = color;
    ctx.shadowBlur = 15;
    ctx.shadowOffsetX = 3;
    ctx.shadowOffsetY = 3;

    ctx.fillStyle = color;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;

    ctx.beginPath();

    switch(shape) {
        case 'star':
            const spikes = 5;
            const outerRadius = size;
            const innerRadius = size * 0.5;
            for (let i = 0; i < spikes * 2; i++) {
                const radius = i % 2 === 0 ? outerRadius : innerRadius;
                const angle = (i / (spikes * 2)) * Math.PI * 2;
                const px = Math.cos(angle) * radius;
                const py = Math.sin(angle) * radius;
                if (i === 0) ctx.moveTo(px, py);
                else ctx.lineTo(px, py);
            }
            ctx.closePath();
            break;

        case 'square':
            ctx.rect(-size, -size, size * 2, size * 2);
            break;

        case 'pentagon':
            const sides = 5;
            for (let i = 0; i < sides; i++) {
                const angle = (i / sides) * Math.PI * 2 - Math.PI / 2;
                const px = Math.cos(angle) * size;
                const py = Math.sin(angle) * size;
                if (i === 0) ctx.moveTo(px, py);
                else ctx.lineTo(px, py);
            }
            ctx.closePath();
            break;

        case 'diamond':
            ctx.moveTo(0, -size);
            ctx.lineTo(size * 0.7, 0);
            ctx.lineTo(0, size);
            ctx.lineTo(-size * 0.7, 0);
            ctx.closePath();
            break;

        case 'hexagon':
            const hexSides = 6;
            for (let i = 0; i < hexSides; i++) {
                const angle = (i / hexSides) * Math.PI * 2;
                const px = Math.cos(angle) * size;
                const py = Math.sin(angle) * size;
                if (i === 0) ctx.moveTo(px, py);
                else ctx.lineTo(px, py);
            }
            ctx.closePath();
            break;

        case 'circle':
            ctx.arc(0, 0, size, 0, Math.PI * 2);
            break;
    }

    ctx.fill();
    ctx.stroke();
    ctx.restore();
}

function draw() {
    // Clear canvas with gradient
    const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    gradient.addColorStop(0, '#0a0a0a');
    gradient.addColorStop(0.5, '#1a1a1a');
    gradient.addColorStop(1, '#0a0a0a');
    ctx.fillStyle = gradient;
    ctx.save();
    ctx.setTransform(zoom, 0, 0, zoom, -camera.x * zoom, -camera.y * zoom);
    ctx.fillRect(0, 0, MAP_WIDTH, MAP_HEIGHT);

    // Draw grid simples (optimized)
    ctx.strokeStyle = 'rgba(255, 107, 53, 0.15)';
    ctx.lineWidth = 0.5;

    for (let x = 0; x <= MAP_WIDTH; x += GRID_SIZE) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, MAP_HEIGHT);
        ctx.stroke();
    }
    for (let y = 0; y <= MAP_HEIGHT; y += GRID_SIZE) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(MAP_WIDTH, y);
        ctx.stroke();
    }

    // Draw path with least saturated color
    ctx.strokeStyle = '#8B5A2B';
    ctx.lineWidth = 40;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.shadowColor = '#8B5A2B';
    ctx.shadowBlur = 10;

    ctx.beginPath();
    ctx.moveTo(PATH[0].x, PATH[0].y);
    for (let i = 1; i < PATH.length; i++) {
        ctx.lineTo(PATH[i].x, PATH[i].y);
    }
    ctx.stroke();

    // Internal line of the path
    ctx.strokeStyle = '#A0522D';
    ctx.lineWidth = 30;
    ctx.shadowBlur = 0;
    ctx.stroke();

    ctx.shadowBlur = 0;

    // Draw projectiles with better trails
    gameState.projectiles.forEach(projectile => {
        // Draw continuous trail
        if (projectile.trail && projectile.trail.length > 1) {
            ctx.strokeStyle = projectile.color;
            ctx.shadowColor = projectile.color;
            ctx.shadowBlur = 8;

            for (let i = 0; i < projectile.trail.length - 1; i++) {
                const alpha = (i / projectile.trail.length) * 0.9;
                const width = (i / projectile.trail.length) * 8 + 2;

                ctx.lineWidth = width;
                ctx.globalAlpha = alpha;

                ctx.beginPath();
                ctx.moveTo(projectile.trail[i].x, projectile.trail[i].y);
                ctx.lineTo(projectile.trail[i + 1].x, projectile.trail[i + 1].y);
                ctx.stroke();
            }
            ctx.globalAlpha = 1;
        }

     // First projectile with intense sparkles
        ctx.fillStyle = projectile.color;
        ctx.shadowColor = projectile.color;
        ctx.shadowBlur = 20;
        ctx.beginPath();
        ctx.arc(projectile.x, projectile.y, 6, 0, Math.PI * 2);
        ctx.fill();

        // Bright center
        ctx.shadowBlur = 0;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(projectile.x, projectile.y, 2, 0, Math.PI * 2);
        ctx.fill();
    });

    ctx.shadowBlur = 0;

    // Draw towers with shapes and brightness
    gameState.towers.forEach(tower => {
        // Tower range (when hovering)
        if (gameState.selectedTower) {
            ctx.fillStyle = `${tower.color}20`;
            ctx.beginPath();
            ctx.arc(tower.x, tower.y, tower.range, 0, Math.PI * 2);
            ctx.fill();
        }

        drawTowerShape(tower.x, tower.y, 18, tower.shape, tower.color);
    });

    // Draw enemies with brightness and shadows
    gameState.enemies.forEach(enemy => {
        // Verify effects
        const isSlowed = enemy.slowedUntil && Date.now() < enemy.slowedUntil;
        const isPoisoned = enemy.poisonedUntil && Date.now() < enemy.poisonedUntil;

        // Determinar color based on the effect
        let color = '#ef4444';
        let innerColor = '#ff6666';
        if (isPoisoned) {
            color = '#22c55e';
            innerColor = '#4ade80';
        } else if (isSlowed) {
            color = '#06b6d4';
            innerColor = '#67e8f9';
        }

        // Shadow of the enemy
        ctx.fillStyle = color;
        ctx.shadowColor = color;
        ctx.shadowBlur = 15;
        ctx.beginPath();
        ctx.arc(enemy.x, enemy.y, enemy.radius, 0, Math.PI * 2);
        ctx.fill();

        // Inner circle
        ctx.shadowBlur = 0;
        ctx.fillStyle = innerColor;
        ctx.beginPath();
        ctx.arc(enemy.x, enemy.y, enemy.radius * 0.7, 0, Math.PI * 2);
        ctx.fill();

        // Extra effects
        if (isSlowed) {
            ctx.fillStyle = 'rgba(6, 182, 212, 0.3)';
            ctx.beginPath();
            ctx.arc(enemy.x, enemy.y, enemy.radius * 1.2, 0, Math.PI * 2);
            ctx.fill();
        }

        if (isPoisoned) {
            ctx.fillStyle = 'rgba(34, 197, 94, 0.4)';
            ctx.beginPath();
            ctx.arc(enemy.x, enemy.y, enemy.radius * 1.3, 0, Math.PI * 2);
            ctx.fill();
        }

        // Health bar with brightness
        const barWidth = enemy.radius * 2.5;
        const barHeight = 6;
        const healthPercent = enemy.health / enemy.maxHealth;

        // Bar Background
        ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
        ctx.fillRect(enemy.x - barWidth/2, enemy.y - enemy.radius - 15, barWidth, barHeight);

        // Health Bar
        const healthColor = healthPercent > 0.5 ? '#10b981' : healthPercent > 0.25 ? '#f59e0b' : '#ef4444';
        ctx.fillStyle = healthColor;
        ctx.shadowColor = healthColor;
        ctx.shadowBlur = 10;
        ctx.fillRect(enemy.x - barWidth/2, enemy.y - enemy.radius - 15, barWidth * healthPercent, barHeight);
    });

    ctx.shadowBlur = 0;

    // Draw effects
    gameState.effects.forEach(effect => {
        const alpha = effect.life / effect.maxLife;

        if (effect.type === 'explosion' || effect.type === 'damage') {
            ctx.fillStyle = effect.color + Math.floor(alpha * 255).toString(16).padStart(2, '0');
            ctx.shadowColor = effect.color;
            ctx.shadowBlur = effect.size;

            ctx.beginPath();
            ctx.arc(effect.x, effect.y, effect.size * alpha, 0, Math.PI * 2);
            ctx.fill();
        } else if (effect.type === 'text') {
            ctx.fillStyle = effect.color;
            ctx.font = 'bold 16px Inter';
            ctx.shadowColor = effect.color;
            ctx.shadowBlur = 10;
            ctx.textAlign = 'center';
            ctx.globalAlpha = alpha;
            ctx.fillText(effect.text, effect.x, effect.y);
            ctx.globalAlpha = 1;
        }
    });

    ctx.shadowBlur = 0;

    // Draw tower preview
    if (gameState.selectedTower) {
        const gridX = Math.floor(gameState.mouseX / GRID_SIZE) * GRID_SIZE;
        const gridY = Math.floor(gameState.mouseY / GRID_SIZE) * GRID_SIZE;
        const centerX = gridX + GRID_SIZE / 2;
        const centerY = gridY + GRID_SIZE / 2;
        const towerType = TOWER_TYPES[gameState.selectedTower];
        const isValid = isValidTowerPosition(gridX, gridY);
    ctx.restore();

        // Range preview
        ctx.fillStyle = isValid ? `${towerType.color}30` : '#ef444430';
        ctx.beginPath();
        ctx.arc(centerX, centerY, towerType.range, 0, Math.PI * 2);
        ctx.fill();

        // Tower preview
        ctx.globalAlpha = 0.8;
        drawTowerShape(centerX, centerY, 18, towerType.shape, isValid ? towerType.color : '#ef4444');
        ctx.globalAlpha = 1;

        // Pulsating grid highlight
        ctx.strokeStyle = isValid ? '#10b981' : '#ef4444';
        ctx.lineWidth = 4;
        ctx.shadowColor = isValid ? '#10b981' : '#ef4444';
        ctx.shadowBlur = 15;
        ctx.strokeRect(gridX, gridY, GRID_SIZE, GRID_SIZE);
        ctx.shadowBlur = 0;
    }
}
