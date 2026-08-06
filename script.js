const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
ctx.imageSmoothingEnabled = false;

// UI Elements
const welcomeModal = document.getElementById('welcome-modal');
const hudLevel = document.getElementById('hud-level');
const hudCoins = document.getElementById('hud-coins');
const hudDistance = document.getElementById('hud-distance');
const progressBar = document.getElementById('progress-bar');

// Game Parameters
let isGameRunning = false;
let level = 1;
let coins = 0;
let distanceMeters = 0;
let selectedAvatar = 'steve';
let runFrame = 0;
let worldOffset = 0;

// Level timing (1 minute = 60 seconds per level flag)
const LEVEL_DURATION = 60; // seconds
let levelTimer = 0;
let gameSpeed = 5;

// Player
const player = {
    x: 180,
    y: 202,
    width: 64,
    height: 80,
    vy: 0,
    isJumping: false
};

// Dynamic entities
const obstacles = [];
const coinList = [];
const flags = [];

function selectAvatar(avatar, el) {
    selectedAvatar = avatar;
    document.querySelectorAll('.avatar-box').forEach(b => b.classList.remove('selected'));
    el.classList.add('selected');
}

function startGame() {
    welcomeModal.classList.add('hidden');
    isGameRunning = true;
    resetGameData();
}

function restartGame() {
    welcomeModal.classList.remove('hidden');
    isGameRunning = false;
}

function resetGameData() {
    level = 1;
    coins = 0;
    distanceMeters = 0;
    levelTimer = 0;
    gameSpeed = 5;
    obstacles.length = 0;
    coinList.length = 0;
    flags.length = 0;
    player.y = 202;
    player.vy = 0;
    player.isJumping = false;
    updateHUD();
}

function jump() {
    if (!player.isJumping && isGameRunning) {
        player.vy = -12;
        player.isJumping = true;
    }
}

// Controls
window.addEventListener('keydown', (e) => {
    if (e.code === 'Space' || e.code === 'ArrowUp') jump();
});
canvas.addEventListener('mousedown', jump);

function updateHUD() {
    hudLevel.innerText = level;
    hudCoins.innerText = coins;
    hudDistance.innerText = Math.floor(distanceMeters) + 'm';
    
    let progressPercent = (levelTimer / (LEVEL_DURATION * 60)) * 100;
    progressBar.style.width = Math.min(progressPercent, 100) + '%';
}

function spawnEntities() {
    // Spawn Coins
    if (Math.random() < 0.03) {
        coinList.push({ x: canvas.width + 30, y: 220 + Math.random() * -40 });
    }
    // Spawn Stone Obstacles
    if (Math.random() < 0.008 + (level * 0.001)) {
        obstacles.push({ x: canvas.width + 30, y: 250, w: 40, h: 36 });
    }
}

function update() {
    if (!isGameRunning) return;

    // Movement speeds up per level
    gameSpeed = 5 + (level - 1) * 0.8;
    worldOffset += gameSpeed;
    distanceMeters += gameSpeed * 0.05;
    runFrame += 0.2;

    // Level progression timer (60FPS based)
    levelTimer++;
    if (levelTimer >= LEVEL_DURATION * 60) {
        levelTimer = 0;
        // Spawn Level Flag that scrolls past seamlessly
        flags.push({ x: canvas.width + 50 });
        level++;
    }

    // Player Physics
    if (player.isJumping) {
        player.y += player.vy;
        player.vy += 0.75;
        if (player.y >= 202) {
            player.y = 202;
            player.isJumping = false;
        }
    }

    // Update Coins
    for (let i = coinList.length - 1; i >= 0; i--) {
        let c = coinList[i];
        c.x -= gameSpeed;

        // Collision with player
        if (Math.abs(c.x - (player.x + 20)) < 24 && Math.abs(c.y - (player.y + 30)) < 30) {
            coins += 10;
            coinList.splice(i, 1);
            continue;
        }
        if (c.x < -30) coinList.splice(i, 1);
    }

    // Update Obstacles
    for (let i = obstacles.length - 1; i >= 0; i--) {
        let obs = obstacles[i];
        obs.x -= gameSpeed;

        // Hit box check
        if (
            player.x + 10 < obs.x + obs.w &&
            player.x + player.width - 10 > obs.x &&
            player.y + 10 < obs.y + obs.h &&
            player.y + player.height > obs.y
        ) {
            alert(`💥 Game Over! You reached Level ${level} with ${Math.floor(distanceMeters)}m!`);
            restartGame();
            return;
        }
        if (obs.x < -50) obstacles.splice(i, 1);
    }

    // Update Flags
    for (let i = flags.length - 1; i >= 0; i--) {
        flags[i].x -= gameSpeed;
        if (flags[i].x < -60) flags.splice(i, 1);
    }

    spawnEntities();
    updateHUD();
}

/* --- DRAWING ROUTINES --- */

function drawPixelTree(x, y, isBirch = false) {
    ctx.fillStyle = isBirch ? '#dcdcdc' : '#5a3d28';
    ctx.fillRect(x + 16, y + 40, 16, 50);
    ctx.fillStyle = isBirch ? '#80b833' : '#3c8527';
    ctx.fillRect(x, y + 10, 48, 30);
    ctx.fillRect(x + 6, y, 36, 10);
}

function drawDirtGround() {
    const groundY = 286;
    ctx.fillStyle = '#5cba2c';
    ctx.fillRect(0, groundY, canvas.width, 16);

    ctx.fillStyle = '#865230';
    ctx.fillRect(0, groundY + 16, canvas.width, canvas.height - (groundY + 16));

    // Moving ground pattern
    ctx.fillStyle = '#6b3f23';
    for (let x = -(worldOffset % 16); x < canvas.width; x += 16) {
        ctx.fillRect(x, groundY + 24, 6, 6);
        ctx.fillRect(x + 8, groundY + 48, 6, 6);
    }
}

function drawRunner(x, y) {
    const swing = Math.sin(runFrame) * 12;
    ctx.save();
    ctx.translate(x, y);

    if (selectedAvatar === 'steve') {
        // Steve
        ctx.fillStyle = '#2b2b80';
        ctx.fillRect(16 - swing / 2, 50, 10, 30);
        ctx.fillRect(26 + swing / 2, 50, 10, 30);
        ctx.fillStyle = '#00a4a6';
        ctx.fillRect(16, 22, 20, 28);
        ctx.fillStyle = '#c78f67';
        ctx.fillRect(12, 0, 24, 22);
        ctx.fillStyle = '#4a2f13';
        ctx.fillRect(12, 0, 24, 6);
    } else {
        // Angela Kitten
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(24, 16, 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ff85a1';
        ctx.fillRect(12, 2, 8, 8);
        ctx.fillRect(28, 2, 8, 8);
        ctx.fillStyle = '#f72585';
        ctx.fillRect(14, 30, 20, 22);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(16 - swing / 2, 52, 6, 24);
        ctx.fillRect(26 + swing / 2, 52, 6, 24);
    }

    ctx.restore();
}

function drawCoin(x, y) {
    ctx.fillStyle = '#000';
    ctx.fillRect(x, y, 20, 24);
    ctx.fillStyle = '#ffcc00';
    ctx.fillRect(x + 2, y + 2, 16, 20);
}

function drawStoneBlock(x, y, w, h) {
    ctx.fillStyle = '#7a7a7a';
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = '#333';
    ctx.strokeRect(x, y, w, h);
}

function drawFlag(x, y) {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(x, y, 6, 90);
    ctx.fillStyle = '#d90429';
    ctx.fillRect(x + 6, y, 40, 28);
}

function render() {
    update();

    ctx.fillStyle = '#63c0f8';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Parallax Trees
    for (let i = -1; i < 6; i++) {
        let treeX = i * 220 - (worldOffset * 0.4 % 220);
        drawPixelTree(treeX, 200, i % 2 === 0);
    }

    drawDirtGround();

    // Render level flags
    flags.forEach(f => drawFlag(f.x, 196));

    // Render obstacles and coins
    obstacles.forEach(obs => drawStoneBlock(obs.x, obs.y, obs.w, obs.h));
    coinList.forEach(c => drawCoin(c.x, c.y));

    // Render active character
    drawRunner(player.x, player.y);

    requestAnimationFrame(render);
}

render();