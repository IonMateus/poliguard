function setupEventListeners() {
    canvas.addEventListener('mousemove', (e) => {
        const rect = canvas.getBoundingClientRect();
        const mouseX = (e.clientX - rect.left) / zoom + camera.x;
        const mouseY = (e.clientY - rect.top) / zoom + camera.y;
        gameState.mouseX = mouseX;
        gameState.mouseY = mouseY;
        if (isDragging) {
            camera.x = cameraStart.x + (dragStart.x - e.clientX) / zoom;
            camera.y = cameraStart.y + (dragStart.y - e.clientY) / zoom;
            camera.x = Math.max(0, Math.min(camera.x, MAP_WIDTH - canvas.width / zoom));
            camera.y = Math.max(0, Math.min(camera.y, MAP_HEIGHT - canvas.height / zoom));
        }
    });
    canvas.addEventListener('mousedown', (e) => {
        if (e.button === 0) {
            isDragging = true;
            dragStart.x = e.clientX;
            dragStart.y = e.clientY;
            cameraStart.x = camera.x;
            cameraStart.y = camera.y;
        }
    });
    canvas.addEventListener('mouseup', (e) => {
        if (e.button === 0) {
            isDragging = false;
        }
    });
    canvas.addEventListener('mouseleave', () => {
        isDragging = false;
    });
    canvas.addEventListener('wheel', (e) => {
        const prevZoom = zoom;
        if (e.deltaY < 0) {
            zoom = Math.min(MAX_ZOOM, zoom + 0.1);
        } else {
            zoom = Math.max(MIN_ZOOM, zoom - 0.1);
        }
        const rect = canvas.getBoundingClientRect();
        const mouseX = (e.clientX - rect.left) / prevZoom + camera.x;
        const mouseY = (e.clientY - rect.top) / prevZoom + camera.y;
        camera.x = mouseX - (e.clientX - rect.left) / zoom;
        camera.y = mouseY - (e.clientY - rect.top) / zoom;
        camera.x = Math.max(0, Math.min(camera.x, MAP_WIDTH - canvas.width / zoom));
        camera.y = Math.max(0, Math.min(camera.y, MAP_HEIGHT - canvas.height / zoom));
        e.preventDefault();
    });

    canvas.addEventListener('click', (e) => {
        if (!gameRunning) return;
        const rect = canvas.getBoundingClientRect();
        const x = (e.clientX - rect.left) / zoom + camera.x;
        const y = (e.clientY - rect.top) / zoom + camera.y;
        if (gameState.sellMode) {
            // Sell Mode: find clicked tower
            let towerIndex = -1;
            gameState.towers.forEach((tower, index) => {
                const dx = x - tower.x;
                const dy = y - tower.y;
                const distance = Math.sqrt(dx * dx + dy * dy);
                if (distance <= 20) {
                    towerIndex = index;
                }
            });
            if (towerIndex >= 0) {
                sellTower(towerIndex);
            }
        } else if (gameState.selectedTower) {
            placeTower(x, y);
        }
    });

    canvas.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        if (!gameRunning) return;

        const rect = canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        // Find tower clicked with right button
        let towerIndex = -1;
        gameState.towers.forEach((tower, index) => {
            const dx = x - tower.x;
            const dy = y - tower.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            if (distance <= 20) {
                towerIndex = index;
            }
        });

        if (towerIndex >= 0) {
            showTowerConfig(gameState.towers[towerIndex], towerIndex);
        }
    });

    // Add keyboard events
    document.addEventListener('keydown', (e) => {
        if (!gameRunning) return;

        const key = e.key;

        // Keys for selecting towers (1-7)
        if (key >= '1' && key <= '7') {
            const towerTypes = ['basic', 'fast', 'strong', 'sniper', 'splash', 'slow', 'poison'];
            const towerType = towerTypes[parseInt(key) - 1];
            if (towerType) {
                selectTower(towerType);
            }
        }

        // Key DEL for activating/unactivating sell mode
        if (key === 'Delete' || key === 'Del') {
            toggleSellMode();
        }

        // ESC to cancel selection
        if (key === 'Escape') {
            gameState.selectedTower = null;
            gameState.sellMode = false;
            updateTowerButtons();
        }
    });
}
