const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

// ----- VARIÁVEIS -----
let gameStarted = false;
let gameOver = false;

let score = 0;
let lastScore = 0;

const player = {
    x: canvas.width / 2,
    y: canvas.height - 150,
    size: 50,
    lane: 1, // 0 esquerda, 1 centro, 2 direita
    vy: 0,
    jumping: false
};

const lanes = [
    canvas.width / 2 - 150,
    canvas.width / 2,
    canvas.width / 2 + 150
];

let obstacles = [];
let obstacleSpeed = 8;

// ----- FUNÇÃO PARA CRIAR OBSTÁCULOS -----
function spawnObstacle() {
    obstacles.push({
        lane: Math.floor(Math.random() * 3),
        y: -50,
        size: 50
    });
}

setInterval(() => {
    if (gameStarted && !gameOver) spawnObstacle();
}, 1200);

// ----- INPUT DO JOGADOR -----
document.addEventListener("keydown", e => {
    if (e.code === "ArrowLeft" && player.lane > 0) {
        player.lane--;
    }
    if (e.code === "ArrowRight" && player.lane < 2) {
        player.lane++;
    }
    if (e.code === "Space") {
        if (!gameStarted || gameOver) restartGame();
        else if (!player.jumping) jump();
    }
});

function jump() {
    player.jumping = true;
    player.vy = -20;
}

// ----- REINICIAR JOGO -----
function restartGame() {
    gameStarted = true;
    gameOver = false;
    score = 0;
    obstacles = [];
    player.lane = 1;
    player.jumping = false;
    player.vy = 0;
}

// ----- LOOP DO JOGO -----
function update() {
    if (gameStarted && !gameOver) {
        
        // Aumentar pontuação
        score++;
        document.getElementById("score").textContent = score;

        // Pular
        if (player.jumping) {
            player.y += player.vy;
            player.vy += 1;

            if (player.y >= canvas.height - 150) {
                player.y = canvas.height - 150;
                player.jumping = false;
            }
        }

        // Mover obstáculos
        obstacles.forEach(o => {
            o.y += obstacleSpeed;

            // colisão
            if (
                o.lane === player.lane &&
                o.y + o.size > player.y &&
                o.y < player.y + player.size
            ) {
                gameOver = true;
                lastScore = score;
                document.getElementById("lastScore").textContent = lastScore;
            }
        });

        // Remover obstáculos que passaram
        obstacles = obstacles.filter(o => o.y < canvas.height + 50);
    }

    draw();
    requestAnimationFrame(update);
}

// ----- DESENHAR -----
function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // jogador
    ctx.fillStyle = "cyan";
    ctx.fillRect(
        lanes[player.lane] - player.size / 2,
        player.y,
        player.size,
        player.size
    );

    // obstáculos
    ctx.fillStyle = "red";
    obstacles.forEach(o => {
        ctx.fillRect(
            lanes[o.lane] - o.size / 2,
            o.y,
            o.size,
            o.size
        );
    });

    if (!gameStarted) {
        ctx.fillStyle = "white";
        ctx.font = "30px Arial";
        ctx.fillText("📌 Pressione ESPAÇO para começar!", canvas.width / 2 - 220, canvas.height / 2);
    }

    if (gameOver) {
        ctx.fillStyle = "white";
        ctx.font = "40px Arial";
        ctx.fillText("💀 GAME OVER 💀", canvas.width / 2 - 140, canvas.height / 2 - 30);
        ctx.font = "25px Arial";
        ctx.fillText("Pressione ESPAÇO para reiniciar", canvas.width / 2 - 170, canvas.height / 2 + 20);
    }
}

update();
