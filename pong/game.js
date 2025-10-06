const canvas = document.getElementById('pongCanvas');
const ctx = canvas.getContext('2d');

// Game settings
const paddleWidth = 15;
const paddleHeight = 100;
const ballSize = 15;
const playerX = 30;
const aiX = canvas.width - playerX - paddleWidth;
let playerY = canvas.height / 2 - paddleHeight / 2;
let aiY = canvas.height / 2 - paddleHeight / 2;
let ballX = canvas.width / 2 - ballSize / 2;
let ballY = canvas.height / 2 - ballSize / 2;
let ballSpeedX = 6 * (Math.random() > 0.5 ? 1 : -1);
let ballSpeedY = 4 * (Math.random() > 0.5 ? 1 : -1);

// Mouse control for player paddle
canvas.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    const mouseY = e.clientY - rect.top;
    playerY = mouseY - paddleHeight / 2;
    // Clamp within canvas
    if (playerY < 0) playerY = 0;
    if (playerY + paddleHeight > canvas.height) playerY = canvas.height - paddleHeight;
});

function drawRect(x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
}

function drawBall(x, y, size, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x + size / 2, y + size / 2, size / 2, 0, Math.PI * 2);
    ctx.fill();
}

// Basic AI to follow the ball
function updateAI() {
    const aiCenter = aiY + paddleHeight / 2;
    if (aiCenter < ballY + ballSize / 2) {
        aiY += 4;
    } else if (aiCenter > ballY + ballSize / 2) {
        aiY -= 4;
    }
    // Clamp AI paddle
    if (aiY < 0) aiY = 0;
    if (aiY + paddleHeight > canvas.height) aiY = canvas.height - paddleHeight;
}

function resetBall() {
    ballX = canvas.width / 2 - ballSize / 2;
    ballY = canvas.height / 2 - ballSize / 2;
    ballSpeedX = 6 * (Math.random() > 0.5 ? 1 : -1);
    ballSpeedY = 4 * (Math.random() > 0.5 ? 1 : -1);
}

function updateBall() {
    ballX += ballSpeedX;
    ballY += ballSpeedY;

    // Top and bottom collision
    if (ballY <= 0 || ballY + ballSize >= canvas.height) {
        ballSpeedY *= -1;
    }

    // Left paddle collision
    if (
        ballX <= playerX + paddleWidth &&
        ballY + ballSize > playerY &&
        ballY < playerY + paddleHeight &&
        ballX >= playerX
    ) {
        ballSpeedX *= -1;
        // Add some "spin"
        ballSpeedY += (ballY + ballSize / 2 - (playerY + paddleHeight / 2)) * 0.2;
        ballX = playerX + paddleWidth; // Prevent sticking
    }

    // Right paddle collision (AI)
    if (
        ballX + ballSize >= aiX &&
        ballY + ballSize > aiY &&
        ballY < aiY + paddleHeight &&
        ballX + ballSize <= aiX + paddleWidth + ballSize
    ) {
        ballSpeedX *= -1;
        ballSpeedY += (ballY + ballSize / 2 - (aiY + paddleHeight / 2)) * 0.2;
        ballX = aiX - ballSize; // Prevent sticking
    }

    // Score: ball out of bounds
    if (ballX < 0 || ballX + ballSize > canvas.width) {
        resetBall();
    }
}

function draw() {
    // Clear
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Center line
    ctx.setLineDash([10, 10]);
    ctx.beginPath();
    ctx.moveTo(canvas.width / 2, 0);
    ctx.lineTo(canvas.width / 2, canvas.height);
    ctx.strokeStyle = "#fff";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.setLineDash([]);

    // Draw paddles
    drawRect(playerX, playerY, paddleWidth, paddleHeight, "#fff");
    drawRect(aiX, aiY, paddleWidth, paddleHeight, "#fff");

    // Draw ball
    drawBall(ballX, ballY, ballSize, "#fff");
}

function gameLoop() {
    updateAI();
    updateBall();
    draw();
    requestAnimationFrame(gameLoop);
}

gameLoop();