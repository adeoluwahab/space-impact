// Main Game Class
class SpaceImpactGame {
  constructor() {
    this.canvas = document.getElementById("gameCanvas");
    this.ctx = this.canvas.getContext("2d");
    this.width = 800;
    this.height = 400;

    // Game state
    this.state = "menu"; // menu, playing, paused, levelComplete, gameOver
    this.score = 0;
    this.level = 1;
    this.lives = 3;
    this.bestLevel = 1;

    // Game objects
    this.player = null;
    this.enemies = [];
    this.bullets = [];
    this.powerups = [];
    this.particles = [];
    this.boss = null;

    // Timers
    this.enemySpawnTimer = 0;
    this.powerupSpawnTimer = 0;
    this.levelProgress = 0;
    this.bossSpawned = false;

    // Constants
    this.LEVEL_DURATION = 3000;
    this.ENEMY_SPAWN_BASE = 60;
    this.POWERUP_SPAWN_RATE = 300;

    this.init();
  }

  async init() {
    // Initialize managers
    AudioManager.init();
    ControlsManager.init(this.canvas);

    // Load saved progress
    await this.loadProgress();

    // Setup UI
    this.setupUI();

    // Start game loop
    this.lastTime = Date.now();
    this.gameLoop();
  }

  async loadProgress() {
    const progress = await StorageManager.loadProgress();
    if (progress) {
      this.bestLevel = progress.bestLevel || 1;
      document.getElementById("bestLevel").textContent = this.bestLevel;
      document.getElementById("continueBtn").style.display = "block";
    }

    const scores = await StorageManager.getHighScores();
    this.displayHighScores(scores);
  }

  async saveProgress() {
    await StorageManager.saveProgress({
      bestLevel: Math.max(this.bestLevel, this.level),
      lastPlayed: new Date().toISOString(),
    });
  }

  displayHighScores(scores) {
    const container = document.getElementById("highscoresList");
    if (!container) return;

    if (scores.length === 0) {
      container.innerHTML =
        '<div style="color:#666;">No high scores yet!</div>';
      return;
    }

    container.innerHTML = scores
      .slice(0, 5)
      .map((s, i) => `<div>${i + 1}. ${s.score} pts (Level ${s.level})</div>`)
      .join("");
  }

  setupUI() {
    // Start button
    document.getElementById("startBtn").addEventListener("click", () => {
      this.startNewGame();
    });

    // Continue button
    document.getElementById("continueBtn").addEventListener("click", () => {
      this.continueGame();
    });

    // Resume button
    document.getElementById("resumeBtn").addEventListener("click", () => {
      this.resumeGame();
    });

    // Main menu buttons
    document.getElementById("mainMenuBtn").addEventListener("click", () => {
      this.showMenu();
    });
    document.getElementById("menuBtn").addEventListener("click", () => {
      this.showMenu();
    });

    // Play again button
    document.getElementById("playAgainBtn").addEventListener("click", () => {
      this.startNewGame();
    });

    // Next level button
    document.getElementById("nextLevelBtn").addEventListener("click", () => {
      this.nextLevel();
    });

    // Sound toggle
    document.getElementById("soundToggle").addEventListener("click", () => {
      const enabled = AudioManager.toggle();
      document.getElementById("soundIcon").textContent = enabled ? "🔊" : "🔇";
      document.getElementById("soundStatus").textContent = enabled
        ? "ON"
        : "OFF";
    });

    // Control mode buttons
    document.querySelectorAll(".btn-control").forEach((btn) => {
      btn.addEventListener("click", () => {
        document
          .querySelectorAll(".btn-control")
          .forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        const mode = btn.dataset.mode;
        ControlsManager.setMode(mode);
      });
    });

    // ESC key for pause
    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && this.state === "playing") {
        this.pauseGame();
      }
    });
  }

  startNewGame() {
    this.score = 0;
    this.level = 1;
    this.lives = 3;
    this.startLevel();
  }

  continueGame() {
    this.score = 0;
    this.level = this.bestLevel;
    this.lives = 3;
    this.startLevel();
  }

  startLevel() {
    // Reset level
    this.player = new Player(50, this.height / 2 - 10);
    this.enemies = [];
    this.bullets = [];
    this.powerups = [];
    this.particles = [];
    this.boss = null;
    this.enemySpawnTimer = 0;
    this.powerupSpawnTimer = 0;
    this.levelProgress = 0;
    this.bossSpawned = false;

    // Check for mega weapon unlock (every 10 levels)
    if (this.level % 10 === 0 && this.level > 0) {
      this.player.unlockMegaWeapon();
      document.getElementById("rewardText").innerHTML =
        "🔥 MEGA WEAPON UNLOCKED! 🔥";
      document.getElementById("rewardText").style.display = "block";
    }

    this.hideAllOverlays();
    this.state = "playing";
    this.updateUI();
  }

  pauseGame() {
    this.state = "paused";
    document.getElementById("pauseOverlay").style.display = "flex";
  }

  resumeGame() {
    this.state = "playing";
    document.getElementById("pauseOverlay").style.display = "none";
  }

  showMenu() {
    this.state = "menu";
    this.hideAllOverlays();
    document.getElementById("menuOverlay").style.display = "flex";
  }

  async nextLevel() {
    this.level++;
    this.bestLevel = Math.max(this.bestLevel, this.level);
    await this.saveProgress();
    document.getElementById("bestLevel").textContent = this.bestLevel;
    this.startLevel();
  }

  async gameOver() {
    this.state = "gameOver";
    document.getElementById("finalScore").textContent = this.score;
    document.getElementById("finalLevel").textContent = this.level;
    document.getElementById("gameOverOverlay").style.display = "flex";

    // Save high score
    const scores = await StorageManager.saveHighScore(this.score, this.level);
    this.displayHighScores(scores);
    await this.saveProgress();
  }

  levelComplete() {
    this.state = "levelComplete";
    document.getElementById("completedLevel").textContent = this.level;
    document.getElementById("levelScore").textContent = this.score;
    document.getElementById("levelCompleteOverlay").style.display = "flex";
  }

  hideAllOverlays() {
    document.getElementById("menuOverlay").style.display = "none";
    document.getElementById("pauseOverlay").style.display = "none";
    document.getElementById("levelCompleteOverlay").style.display = "none";
    document.getElementById("gameOverOverlay").style.display = "none";
    document.getElementById("rewardText").style.display = "none";
  }

  updateUI() {
    document.getElementById("score").textContent = this.score;
    document.getElementById("level").textContent = this.level;
    document.getElementById("lives").textContent = "❤️".repeat(
      Math.max(0, this.lives)
    );

    // Health bar
    const healthPercent = (this.player.health / this.player.maxHealth) * 100;
    document.getElementById("healthBar").style.width = healthPercent + "%";

    // Shield bar
    if (this.player.shield > 0) {
      document.getElementById("shieldLabel").style.display = "inline";
      document.getElementById("shieldBarContainer").style.display = "block";
      const shieldPercent = (this.player.shield / this.player.maxShield) * 100;
      document.getElementById("shieldBar").style.width = shieldPercent + "%";
    } else {
      document.getElementById("shieldLabel").style.display = "none";
      document.getElementById("shieldBarContainer").style.display = "none";
    }

    // Weapon indicator
    if (this.player.weaponType !== "normal") {
      document.getElementById("weaponIndicator").style.display = "flex";
      document.getElementById("weaponName").textContent =
        this.player.weaponType.toUpperCase();
      document.getElementById("weaponTimer").textContent =
        "(" + Math.ceil(this.player.weaponTimer / 60) + "s)";
    } else {
      document.getElementById("weaponIndicator").style.display = "none";
    }
  }

  getLevelConfig() {
    const baseSpeed = 2 + this.level * 0.1;
    const baseHealth = 20 + this.level * 3;
    const spawnRate = Math.max(30, this.ENEMY_SPAWN_BASE - this.level * 2);

    return {
      enemySpeed: Math.min(baseSpeed, 8),
      enemyHealth: baseHealth,
      enemySpawnRate: spawnRate,
      color: this.getLevelColor(),
    };
  }

  getLevelColor() {
    const colors = ["#00ff00", "#00ffff", "#ffff00", "#ff00ff", "#ff6600"];
    return colors[(this.level - 1) % colors.length];
  }

  spawnEnemy() {
    const levelConfig = this.getLevelConfig();
    let type = "normal";
    const rand = Math.random();

    if (rand > 0.85) type = "heavy";
    else if (rand > 0.65) type = "fast";

    this.enemies.push(
      new Enemy(
        this.width,
        Math.random() * (this.height - 60) + 30,
        type,
        levelConfig
      )
    );
  }

  spawnPowerup() {
    const types = ["spread", "rapid", "shield", "health"];
    const type = types[Math.floor(Math.random() * types.length)];

    this.powerups.push(
      new Powerup(this.width, Math.random() * (this.height - 40) + 20, type)
    );
  }

  update() {
    if (this.state !== "playing") return;

    const levelConfig = this.getLevelConfig();

    // Update gamepad
    ControlsManager.updateGamepad();

    // Update player
    if (
      ControlsManager.mode === "keyboard" ||
      ControlsManager.mode === "gamepad"
    ) {
      this.player.update(ControlsManager.keys, this.width, this.height);
    } else if (ControlsManager.mode === "mouse") {
      this.player.y += (ControlsManager.mouseY - this.player.y) * 0.15;
      this.player.y = Math.max(
        0,
        Math.min(this.height - this.player.height, this.player.y)
      );
    } else if (
      ControlsManager.mode === "touch" &&
      ControlsManager.touch.active
    ) {
      const speed = 6;
      this.player.x += (ControlsManager.touch.x / 35) * speed;
      this.player.y += (ControlsManager.touch.y / 35) * speed;
      this.player.x = Math.max(0, Math.min(200, this.player.x));
      this.player.y = Math.max(
        0,
        Math.min(this.height - this.player.height, this.player.y)
      );
    }

    // Shooting
    const shouldShoot =
      ControlsManager.keys[" "] ||
      (ControlsManager.mode === "mouse" && ControlsManager.shooting) ||
      (ControlsManager.mode === "touch" && ControlsManager.shooting);

    if (shouldShoot) {
      const newBullets = this.player.shoot();
      if (newBullets) {
        this.bullets.push(...newBullets);
      }
    }

    // Level progress
    if (!this.bossSpawned) {
      this.levelProgress++;

      // Spawn enemies
      this.enemySpawnTimer++;
      if (this.enemySpawnTimer > levelConfig.enemySpawnRate) {
        this.spawnEnemy();
        this.enemySpawnTimer = 0;
      }

      // Spawn powerups
      this.powerupSpawnTimer++;
      if (this.powerupSpawnTimer > this.POWERUP_SPAWN_RATE) {
        this.spawnPowerup();
        this.powerupSpawnTimer = 0;
      }

      // Spawn boss
      if (this.levelProgress > this.LEVEL_DURATION) {
        this.boss = new Boss(this.level, this.width, this.height);
        this.bossSpawned = true;
        this.enemies = [];
      }
    }

    // Update bullets
    this.bullets = this.bullets.filter((bullet) => {
      bullet.update();
      return !bullet.isOffScreen(this.width, this.height);
    });

    // Update enemies
    this.enemies = this.enemies.filter((enemy) => {
      enemy.update();

      // Enemy shooting
      const bullet = enemy.shoot(this.player.y);
      if (bullet) this.bullets.push(bullet);

      return !enemy.isOffScreen();
    });

    // Update boss
    if (this.boss) {
      this.boss.update();
      const bossBullets = this.boss.shoot(this.player.x, this.player.y);
      this.bullets.push(...bossBullets);
    }

    // Update powerups
    this.powerups = this.powerups.filter((powerup) => {
      powerup.update();
      return !powerup.isOffScreen();
    });

    // Update particles
    this.particles = this.particles.filter((p) => {
      p.update();
      return !p.isDead();
    });

    // Collision detection
    this.checkCollisions(levelConfig);

    // Check player health
    if (this.player.health <= 0) {
      this.lives--;
      if (this.lives <= 0) {
        this.gameOver();
      } else {
        this.player.health = this.player.maxHealth;
        this.player.shield = 0;
        this.player.x = 50;
        this.player.y = this.height / 2;
      }
    }

    this.updateUI();
  }

  checkCollisions(levelConfig) {
    // Player bullets vs enemies
    for (let i = this.bullets.length - 1; i >= 0; i--) {
      const bullet = this.bullets[i];
      if (bullet.isEnemy) continue;

      for (let j = this.enemies.length - 1; j >= 0; j--) {
        const enemy = this.enemies[j];
        if (bullet.collidesWith(enemy)) {
          if (enemy.takeDamage(bullet.damage)) {
            this.score += enemy.getScore();
            this.particles.push(
              ...createParticles(enemy.x, enemy.y, levelConfig.color, 15)
            );
            this.enemies.splice(j, 1);
            AudioManager.play("explosion");
          }
          this.bullets.splice(i, 1);
          break;
        }
      }
    }

    // Player bullets vs boss
    if (this.boss) {
      for (let i = this.bullets.length - 1; i >= 0; i--) {
        const bullet = this.bullets[i];
        if (bullet.isEnemy) continue;

        if (bullet.collidesWith(this.boss)) {
          if (this.boss.takeDamage(bullet.damage)) {
            this.score += this.boss.getScore();
            this.particles.push(
              ...createParticles(
                this.boss.x + this.boss.width / 2,
                this.boss.y + this.boss.height / 2,
                "#ff0000",
                30
              )
            );
            this.boss = null;
            AudioManager.play("explosion");
            this.levelComplete();
          } else {
            this.particles.push(
              ...createParticles(bullet.x, bullet.y, "#ff0000", 3)
            );
          }
          this.bullets.splice(i, 1);
        }
      }
    }

    // Enemy bullets vs player
    for (let i = this.bullets.length - 1; i >= 0; i--) {
      const bullet = this.bullets[i];
      if (!bullet.isEnemy) continue;

      if (bullet.collidesWith(this.player)) {
        this.player.takeDamage(bullet.damage);
        this.bullets.splice(i, 1);
        this.particles.push(
          ...createParticles(bullet.x, bullet.y, "#ff0000", 5)
        );
      }
    }

    // Player vs enemies
    this.enemies.forEach((enemy) => {
      if (this.collidesWith(this.player, enemy)) {
        this.player.takeDamage(20);
        this.particles.push(
          ...createParticles(this.player.x, this.player.y, "#ff0000", 10)
        );
      }
    });

    // Player vs powerups
    for (let i = this.powerups.length - 1; i >= 0; i--) {
      const powerup = this.powerups[i];
      if (powerup.collidesWith(this.player)) {
        this.applyPowerup(powerup.type);
        this.powerups.splice(i, 1);
        this.particles.push(
          ...createParticles(powerup.x, powerup.y, "#00ff00", 10)
        );
        this.score += 50;
      }
    }
  }

  collidesWith(obj1, obj2) {
    return (
      obj1.x < obj2.x + obj2.width &&
      obj1.x + obj1.width > obj2.x &&
      obj1.y < obj2.y + obj2.height &&
      obj1.y + obj1.height > obj2.y
    );
  }

  applyPowerup(type) {
    switch (type) {
      case "spread":
        this.player.setWeapon("spread", 600);
        break;
      case "rapid":
        this.player.setWeapon("rapid", 600);
        break;
      case "shield":
        this.player.addShield(100);
        break;
      case "health":
        this.player.heal(50);
        break;
    }
  }

  draw() {
    // Clear canvas
    this.ctx.fillStyle = "#000";
    this.ctx.fillRect(0, 0, this.width, this.height);

    // Draw starfield
    for (let i = 0; i < 50; i++) {
      const x = (i * 37 + Date.now() * 0.05) % this.width;
      const y = (i * 73) % this.height;
      this.ctx.fillStyle = "#ffffff";
      this.ctx.fillRect(x, y, 1, 1);
    }

    if (this.state !== "playing") return;

    const levelConfig = this.getLevelConfig();

    // Draw game objects
    this.player.draw(this.ctx, levelConfig.color);
    this.bullets.forEach((b) => b.draw(this.ctx));
    this.enemies.forEach((e) => e.draw(this.ctx));
    if (this.boss) this.boss.draw(this.ctx, this.width);
    this.powerups.forEach((p) => p.draw(this.ctx));
    this.particles.forEach((p) => p.draw(this.ctx));
  }

  gameLoop() {
    const now = Date.now();
    const deltaTime = now - this.lastTime;
    this.lastTime = now;

    this.update();
    this.draw();

    requestAnimationFrame(() => this.gameLoop());
  }
}

// Start the game when page loads
window.addEventListener("load", () => {
  new SpaceImpactGame();
});
