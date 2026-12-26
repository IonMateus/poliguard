// Game Variables
let canvas, ctx;
let camera = { x: 0, y: 0 };
let isDragging = false;
let dragStart = { x: 0, y: 0 };
let cameraStart = { x: 0, y: 0 };
let zoom = 0.5;
const MIN_ZOOM = 0.5;
const MAX_ZOOM = 1.5;
const MAP_WIDTH = 2000;
const MAP_HEIGHT = 1200;
let gameRunning = false;
let gameState = {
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
    waveTimer: 0,
    countdownTimer: 5,
    showCountdown: false,
    enemiesInWave: 5,
    enemiesSpawned: 0,
    mouseX: 0,
    mouseY: 0
};

let currentTowerBeingConfigured = null;
let isPaused = false;
let gameSpeed = 1;
let currentUpgradeTowerType = null;

// Game Constants
const GRID_SIZE = 40;
const TOWER_TYPES = {
    basic: {
        cost: 50, damage: 20, range: 80, fireRate: 60, color: '#ff6b35', shape: 'star',
        name: 'Basic Tower', description: 'Balanced tower for beginners. Good cost-benefit ratio.'
    },
    fast: {
        cost: 75, damage: 15, range: 70, fireRate: 30, color: '#10b981', shape: 'square',
        name: 'Fast Tower', description: 'Shoot rapidly, ideal for enemies in groups.'
    },
    strong: {
        cost: 100, damage: 40, range: 90, fireRate: 90, color: '#ef4444', shape: 'pentagon',
        name: 'Strong Tower', description: 'High Damage, ideal for resistive enemies.'
    },
    sniper: {
        cost: 150, damage: 60, range: 150, fireRate: 120, color: '#8b5cf6', shape: 'diamond',
        name: 'Sniper Tower', description: 'Long range and high damage, but shoots slower.'
    },
    splash: {
        cost: 120, damage: 25, range: 75, fireRate: 75, color: '#f59e0b', shape: 'hexagon',
        name: 'Explosive Tower', description: 'Causes damage in an area, attacks multiple enemies.'
    },
    slow: {
        cost: 90, damage: 8, range: 85, fireRate: 50, color: '#06b6d4', shape: 'square',
        name: 'Ice Tower', description: 'Slows down enemies, allowing strategic control.',
        slowFactor: 0.5, slowDuration: 3000
    },
    poison: {
        cost: 110, damage: 5, range: 80, fireRate: 70, color: '#22c55e', shape: 'circle',
        name: 'Poison Tower', description: 'Poison enemies causing continuous damage.',
        poisonDamage: 3, poisonDuration: 4000
    }
};

// Global Upgrades
const TOWER_UPGRADES = {
    basic: { damage: 0, range: 0, fireRate: 0, special: 0 },
    fast: { damage: 0, range: 0, fireRate: 0, special: 0 },
    strong: { damage: 0, range: 0, fireRate: 0, special: 0 },
    sniper: { damage: 0, range: 0, fireRate: 0, special: 0 },
    splash: { damage: 0, range: 0, fireRate: 0, special: 0 },
    slow: { damage: 0, range: 0, fireRate: 0, special: 0 },
    poison: { damage: 0, range: 0, fireRate: 0, special: 0 }
};

// Game Path
const PATH = [
    {x: 0, y: 300}, {x: 220, y: 300}, {x: 220, y: 100}, {x: 420, y: 100},
    {x: 420, y: 380}, {x: 620, y: 380}, {x: 620, y: 220}, {x: 820, y: 220},
    {x: 820, y: 420}, {x: 1000, y: 420}
];
