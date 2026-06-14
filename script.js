const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('score');
const progressElement = document.getElementById('progress-bar');

// Responsive dimension for a nice web layout
canvas.width = 900;
canvas.height = 350;

// Game Config
let score = 0;
let distance = 0;
const goalDistance = 3000; // Total run distance to complete the level
let isGameOver = false;

// The Character
const boy = {
    x: 100,
    y: 240,
    width: 35,
    height: 55,
    color: '#3498db', // Blue box placeholder for the boy
    dy: 0,
    jumpForce: 14,
    gravity: 0.7,
    grounded: false
};

const coins = [];

// Combined Control: Keyboard Spacebar
window.addEventListener('keydown', (e) => {
    if (e.code === 'Space') {
        triggerJump();
    }
});

// Combined Control: Mouse clicks or Screen Taps on the Canvas
canvas.addEventListener('mousedown', () => {
    triggerJump();
});

function triggerJump() {
    if (boy.grounded && !isGameOver) {
        boy.dy = -boy.jumpForce;
        boy.grounded = false;
    }
}

function spawnCoins() {
    // Spawns coins at random rhythmic intervals
    if (Math.random() < 0.025) {
        coins.push({
            x: canvas.width,
            y: 160 + Math.random() * 60, // Floating heights
            radius: 9,
            pulse: 0
        });
    }
}

function update() {
    if (isGameOver) return;

    // Apply Physics to the Boy
    boy.dy += boy.gravity;
    boy.y += boy.dy;

    // Floor tracking (Ground limit)
    const groundY = 280;
    if (boy.y + boy.height > groundY) {
        boy.y = groundY - boy.height;
        boy.dy = 0;
        boy.grounded = true;
    }

    // Progress the running simulation forward
    distance += 3;
    let progressPercentage = (distance / goalDistance) * 100;
    progressElement.style.width = Math.min(progressPercentage, 100) + "%";

    // Manage Moving Coins
    for (let i = coins.length - 1; i >= 0; i--) {
        let coin = coins[i];
        coin.x -= 6; // Speed of map scrolling left
        coin.pulse += 0.1; // Simple calculation for a spinning effect

        // Collision Check (Distance formula between centers)
        let boyCenterX = boy.x + boy.width / 2;
        let boyCenterY = boy.y + boy.height / 2;
        
        let distX = boyCenterX - coin.x;
        let distY = boyCenterY - coin.y;
        let distanceSpace = Math.sqrt(distX * distX + distY * distY);

        // If boy hits the coin bounding radius
        if (distanceSpace < 32) {
            score += 1;
            scoreElement.innerText = score;
            coins.splice(i, 1); // Delete collected coin
            continue;
        }

        // Clean up out-of-bounds left screen coins
        if (coin.x < -20) {
            coins.splice(i, 1);
        }
    }

    // Win Check
    if (distance >= goalDistance) {
        isGameOver = true;
        setTimeout(() => {
            alert(`🎉 Level Complete!\nYou safely guided the runner and collected ${score} coins.`);
            // Reset the game state
            score = 0;
            distance = 0;
            coins.length = 0;
            isGameOver = false;
            scoreElement.innerText = score;
            update();
        }, 300);
        return;
    }

    spawnCoins();
    draw();
    requestAnimationFrame(update);
}

function draw() {
    // Clear background
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw Pathway / Ground floor
    ctx.fillStyle = "#795548";
    ctx.fillRect(0, 280, canvas.width, 70);
    
    // Draw Pathway trim line
    ctx.fillStyle = "#5d4037";
    ctx.fillRect(0, 280, canvas.width, 6);

    // Draw Player (The Boy Placeholder)
    ctx.fillStyle = boy.color;
    ctx.fillRect(boy.x, boy.y, boy.width, boy.height);
    
    // Simple visual: give him an eye/visor so you see which way he faces
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(boy.x + 20, boy.y + 10, 12, 8);

    // Draw Coins
    coins.forEach(coin => {
        ctx.save();
        ctx.beginPath();
        // Give a slight oval squeeze based on pulse to look like spinning 3D coin
        let xCrunch = Math.abs(Math.sin(coin.pulse));
        ctx.scale(xCrunch, 1); 
        ctx.arc(coin.x / xCrunch, coin.y, coin.radius, 0, Math.PI * 2);
        ctx.fillStyle = "#f1c40f";
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = "#f39c12";
        ctx.stroke();
        ctx.closePath();
        ctx.restore();
    });

    // Draw the actual visible Finish Line flag when nearing the target goal
    let remainingDistance = goalDistance - distance;
    if (remainingDistance < 600) {
        let finishLineX = canvas.width - (600 - remainingDistance);
        
        // Flagpole
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(finishLineX, 120, 6, 160);
        
        // Checkered Flag
        ctx.fillStyle = "#e74c3c";
        ctx.beginPath();
        ctx.moveTo(finishLineX + 6, 120);
        ctx.lineTo(finishLineX + 60, 140);
        ctx.lineTo(finishLineX + 6, 160);
        ctx.fill();
        ctx.closePath();
    }
}

// Fire up the loop
update();