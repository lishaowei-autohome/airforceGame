// 游戏变量
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('score');
const healthElement = document.getElementById('health');
const gameOverElement = document.getElementById('gameOver');
const finalScoreElement = document.getElementById('finalScore');
const restartBtn = document.getElementById('restartBtn');
const startScreen = document.getElementById('startScreen');
const startBtn = document.getElementById('startBtn');

// 游戏状态
let gameRunning = false;
let score = 0;
let playerHealth = 3;

// 道具系统
let powerups = [];
const powerupSpawnRate = 500; // 每500帧生成一个道具
let powerupSpawnCounter = 0;

// 散弹枪状态
let isShotgunActive = false;
let shotgunTimer = 0;
const shotgunDuration = 600; // 600帧 ≈ 10秒

// 保护罩状态
let isShieldActive = false;
let shieldTimer = 0;
const shieldDuration = 600; // 600帧 ≈ 10秒

// 背景星星
const stars = [];
for (let i = 0; i < 100; i++) {
    stars.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        size: Math.random() * 2,
        speed: Math.random() * 0.5 + 0.1
    });
}

// 玩家飞机
const player = {
    x: canvas.width / 2 - 25,
    y: canvas.height - 60,
    width: 50,
    height: 50,
    speed: 5
};

// 子弹数组
const bullets = [];
const bulletSpeed = 7;

// 敌机数组
const enemies = [];
const enemySpawnRate = 60; // 每60帧生成一个敌机
let enemySpawnCounter = 0;
const enemySpeed = 2;

// 爆炸效果数组
const explosions = [];

// 键盘控制
const keys = {};

// 初始化游戏
function initGame() {
    gameRunning = true;
    score = 0;
    playerHealth = 3;
    isShotgunActive = false;
    isShieldActive = false;
    shotgunTimer = 0;
    shieldTimer = 0;
    bullets.length = 0;
    enemies.length = 0;
    explosions.length = 0;
    powerups.length = 0;
    updateUI();
    
    // 隐藏开始屏幕和结束屏幕
    startScreen.classList.add('hidden');
    gameOverElement.classList.add('hidden');
    
    // 开始游戏循环
    gameLoop();
}

// 更新UI
function updateUI() {
    scoreElement.textContent = `得分: ${score}`;
    healthElement.textContent = `生命值: ${playerHealth}`;
    
    // 显示道具状态
    if (isShotgunActive) {
        scoreElement.textContent += " 🔫";
    }
    if (isShieldActive) {
        healthElement.textContent += " 🛡️";
    }
}

// 绘制背景星星
function drawStars() {
    ctx.fillStyle = '#FFFFFF';
    stars.forEach(star => {
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
        ctx.fill();
        
        // 移动星星
        star.y += star.speed;
        if (star.y > canvas.height) {
            star.y = 0;
            star.x = Math.random() * canvas.width;
        }
    });
}

// 绘制玩家飞机
function drawPlayer() {
    ctx.font = '45px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    
    // 如果保护罩激活，绘制保护罩
    if (isShieldActive) {
        ctx.fillStyle = 'rgba(0, 255, 255, 0.3)';
        ctx.beginPath();
        ctx.arc(player.x + player.width/2, player.y + player.height/2, 40, 0, Math.PI * 2);
        ctx.fill();
    }
    
    ctx.fillText('✈️', player.x + player.width/2, player.y + player.height/2);
}

// 绘制子弹
function drawBullets() {
    ctx.fillStyle = '#FFFF00';
    ctx.shadowColor = '#FFFF00';
    ctx.shadowBlur = 15;
    
    bullets.forEach(bullet => {
        ctx.beginPath();
        ctx.arc(bullet.x + bullet.width/2, bullet.y + bullet.height/2, bullet.width, 0, Math.PI * 2);
        ctx.fill();
    });
    
    ctx.shadowBlur = 0;
}

// 绘制敌机
function drawEnemies() {
    ctx.font = '35px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    
    enemies.forEach(enemy => {
        ctx.fillText('🛸', enemy.x + enemy.width/2, enemy.y + enemy.height/2);
    });
}

// 绘制道具
function drawPowerups() {
    ctx.font = '30px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    
    powerups.forEach(powerup => {
        ctx.fillText(powerup.type, powerup.x + powerup.width/2, powerup.y + powerup.height/2);
    });
}

// 添加爆炸效果
function addExplosion(x, y) {
    explosions.push({
        x: x,
        y: y,
        radius: 5,
        maxRadius: 30,
        speed: 2,
        alpha: 1
    });
}

// 绘制爆炸效果
function drawExplosions() {
    for (let i = explosions.length - 1; i >= 0; i--) {
        const explosion = explosions[i];
        
        ctx.beginPath();
        ctx.arc(explosion.x, explosion.y, explosion.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, ${255 - explosion.radius * 5}, 0, ${explosion.alpha})`;
        ctx.fill();
        
        // 更新爆炸效果
        explosion.radius += explosion.speed;
        explosion.alpha -= 0.02;
        
        // 移除已完成的爆炸效果
        if (explosion.alpha <= 0 || explosion.radius > explosion.maxRadius) {
            explosions.splice(i, 1);
        }
    }
}

// 更新玩家位置
function updatePlayer() {
    if (keys['ArrowLeft'] && player.x > 0) {
        player.x -= player.speed;
    }
    if (keys['ArrowRight'] && player.x < canvas.width - player.width) {
        player.x += player.speed;
    }
    if (keys['ArrowUp'] && player.y > 0) {
        player.y -= player.speed;
    }
    if (keys['ArrowDown'] && player.y < canvas.height - player.height) {
        player.y += player.speed;
    }
}

// 发射子弹
function shoot() {
    if (isShotgunActive) {
        // 散弹枪模式：发射3发子弹
        bullets.push({
            x: player.x + player.width / 2 - 2.5,
            y: player.y,
            width: 5,
            height: 15,
            speed: bulletSpeed
        });
        
        bullets.push({
            x: player.x + player.width / 2 - 15,
            y: player.y + 10,
            width: 5,
            height: 15,
            speed: bulletSpeed
        });
        
        bullets.push({
            x: player.x + player.width / 2 + 10,
            y: player.y + 10,
            width: 5,
            height: 15,
            speed: bulletSpeed
        });
    } else {
        // 普通模式：发射1发子弹
        bullets.push({
            x: player.x + player.width / 2 - 2.5,
            y: player.y,
            width: 5,
            height: 15,
            speed: bulletSpeed
        });
    }
}

// 更新子弹位置
function updateBullets() {
    for (let i = bullets.length - 1; i >= 0; i--) {
        bullets[i].y -= bullets[i].speed;
        
        // 移除超出画布的子弹
        if (bullets[i].y + bullets[i].height < 0) {
            bullets.splice(i, 1);
        }
    }
}

// 生成敌机
function spawnEnemy() {
    enemySpawnCounter++;
    if (enemySpawnCounter >= enemySpawnRate) {
        enemies.push({
            x: Math.random() * (canvas.width - 40),
            y: -40,
            width: 40,
            height: 40,
            speed: enemySpeed
        });
        enemySpawnCounter = 0;
    }
}

// 生成道具
function spawnPowerup() {
    powerupSpawnCounter++;
    if (powerupSpawnCounter >= powerupSpawnRate) {
        // 随机选择道具类型
        const powerupTypes = ['❤️', '🔫', '🛡️'];
        const randomType = powerupTypes[Math.floor(Math.random() * powerupTypes.length)];
        
        powerups.push({
            x: Math.random() * (canvas.width - 30),
            y: -30,
            width: 30,
            height: 30,
            speed: 2,
            type: randomType
        });
        powerupSpawnCounter = 0;
    }
}

// 更新敌机位置
function updateEnemies() {
    for (let i = enemies.length - 1; i >= 0; i--) {
        enemies[i].y += enemies[i].speed;
        
        // 移除超出画布的敌机
        if (enemies[i].y > canvas.height) {
            enemies.splice(i, 1);
            // 如果敌机通过了玩家而未被击落，减少生命值
            playerHealth--;
            updateUI();
            
            if (playerHealth <= 0) {
                gameOver();
            }
        }
    }
}

// 更新道具位置
function updatePowerups() {
    for (let i = powerups.length - 1; i >= 0; i--) {
        powerups[i].y += powerups[i].speed;
        
        // 移除超出画布的道具
        if (powerups[i].y > canvas.height) {
            powerups.splice(i, 1);
        }
    }
}

// 更新道具状态
function updatePowerupStatus() {
    // 更新散弹枪状态
    if (isShotgunActive) {
        shotgunTimer++;
        if (shotgunTimer >= shotgunDuration) {
            isShotgunActive = false;
            shotgunTimer = 0;
        }
    }
    
    // 更新保护罩状态
    if (isShieldActive) {
        shieldTimer++;
        if (shieldTimer >= shieldDuration) {
            isShieldActive = false;
            shieldTimer = 0;
        }
    }
}

// 检查道具拾取
function checkPowerupPickups() {
    for (let i = powerups.length - 1; i >= 0; i--) {
        if (
            player.x < powerups[i].x + powerups[i].width &&
            player.x + player.width > powerups[i].x &&
            player.y < powerups[i].y + powerups[i].height &&
            player.y + player.height > powerups[i].y
        ) {
            // 拾取道具
            switch (powerups[i].type) {
                case '❤️':
                    playerHealth++;
                    break;
                case '🔫':
                    isShotgunActive = true;
                    shotgunTimer = 0;
                    break;
                case '🛡️':
                    isShieldActive = true;
                    shieldTimer = 0;
                    break;
            }
            
            powerups.splice(i, 1);
            updateUI();
        }
    }
}

// 碰撞检测
function checkCollisions() {
    // 子弹与敌机碰撞检测
    for (let i = bullets.length - 1; i >= 0; i--) {
        for (let j = enemies.length - 1; j >= 0; j--) {
            if (
                bullets[i].x < enemies[j].x + enemies[j].width &&
                bullets[i].x + bullets[i].width > enemies[j].x &&
                bullets[i].y < enemies[j].y + enemies[j].height &&
                bullets[i].y + bullets[i].height > enemies[j].y
            ) {
                // 击中敌机
                addExplosion(enemies[j].x + enemies[j].width/2, enemies[j].y + enemies[j].height/2);
                bullets.splice(i, 1);
                enemies.splice(j, 1);
                score += 10;
                updateUI();
                break;
            }
        }
    }
    
    // 玩家与敌机碰撞检测（仅在没有保护罩时）
    if (!isShieldActive) {
        for (let i = enemies.length - 1; i >= 0; i--) {
            if (
                player.x < enemies[i].x + enemies[i].width &&
                player.x + player.width > enemies[i].x &&
                player.y < enemies[i].y + enemies[i].height &&
                player.y + player.height > enemies[i].y
            ) {
                // 玩家撞击敌机
                addExplosion(enemies[i].x + enemies[i].width/2, enemies[i].y + enemies[i].height/2);
                addExplosion(player.x + player.width/2, player.y + player.height/2);
                enemies.splice(i, 1);
                playerHealth--;
                updateUI();
                
                if (playerHealth <= 0) {
                    gameOver();
                }
                break;
            }
        }
    }
}

// 游戏结束
function gameOver() {
    gameRunning = false;
    finalScoreElement.textContent = score;
    gameOverElement.classList.remove('hidden');
}

// 游戏主循环
function gameLoop() {
    if (!gameRunning) return;
    
    // 清空画布
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // 绘制背景
    drawStars();
    
    // 更新游戏对象
    updatePlayer();
    updateBullets();
    spawnEnemy();
    spawnPowerup();
    updateEnemies();
    updatePowerups();
    updatePowerupStatus();
    checkPowerupPickups();
    checkCollisions();
    
    // 绘制游戏对象
    drawPlayer();
    drawBullets();
    drawEnemies();
    drawPowerups();
    drawExplosions();
    
    // 继续游戏循环
    requestAnimationFrame(gameLoop);
}

// 事件监听器
document.addEventListener('keydown', (e) => {
    keys[e.key] = true;
    
    // 空格键射击
    if (e.key === ' ' && gameRunning) {
        shoot();
        e.preventDefault(); // 防止页面滚动
    }
});

document.addEventListener('keyup', (e) => {
    keys[e.key] = false;
});

// 开始按钮点击事件
startBtn.addEventListener('click', () => {
    initGame();
});

// 重启按钮点击事件
restartBtn.addEventListener('click', () => {
    initGame();
});

// 自动射击功能（按住空格键时）
let shootingInterval;
document.addEventListener('keydown', (e) => {
    if (e.key === ' ' && gameRunning && !shootingInterval) {
        shoot();
        shootingInterval = setInterval(() => {
            if (keys[' '] && gameRunning) {
                shoot();
            }
        }, 150); // 每150毫秒发射一次
        e.preventDefault();
    }
});

document.addEventListener('keyup', (e) => {
    if (e.key === ' ') {
        clearInterval(shootingInterval);
        shootingInterval = null;
    }
});