// Boss class
class Boss {
  constructor(level, canvasWidth, canvasHeight) {
    this.level = level;
    this.phase = Math.floor((level - 1) / 10); // Boss transforms every 10 levels
    this.x = canvasWidth - 100;
    this.y = canvasHeight / 2 - 50;
    this.width = 80 + this.phase * 20;
    this.height = 100 + this.phase * 20;

    // Health scales with level
    this.maxHealth = 500 + level * 100 + this.phase * 1000;
    this.health = this.maxHealth;

    this.speed = 2 + this.phase * 0.5;
    this.direction = 1;
    this.shootTimer = 0;
    this.pattern = 0;
    this.patternTimer = 0;
    this.canvasHeight = canvasHeight;

    AudioManager.play("boss");
  }

  update() {
    // Movement
    this.y += this.speed * this.direction;
    if (this.y <= 0 || this.y >= this.canvasHeight - this.height) {
      this.direction *= -1;
    }

    this.shootTimer++;
    this.patternTimer++;

    // Change pattern every 5 seconds
    if (this.patternTimer > 300) {
      this.pattern = (this.pattern + 1) % (3 + this.phase);
      this.patternTimer = 0;
    }
  }

  draw(ctx, canvasWidth) {
    // Draw boss body
    ctx.fillStyle = this.getColor();
    ctx.fillRect(this.x, this.y, this.width, this.height);
    ctx.fillRect(this.x - 10, this.y + this.height / 2 - 5, 10, 10);

    // Draw boss details based on phase
    for (let i = 0; i < this.phase + 1; i++) {
      ctx.strokeStyle = "#ffff00";
      ctx.lineWidth = 2;
      ctx.strokeRect(this.x + 5 + i * 15, this.y + 5, 10, this.height - 10);
    }

    // Draw health bar
    const barWidth = canvasWidth - 100;
    const barX = 50;
    const barY = 20;
    const barHeight = 20;

    ctx.fillStyle = "#333";
    ctx.fillRect(barX, barY, barWidth, barHeight);
    ctx.fillStyle = this.health / this.maxHealth > 0.3 ? "#ff0000" : "#ff00ff";
    ctx.fillRect(
      barX,
      barY,
      barWidth * (this.health / this.maxHealth),
      barHeight
    );
    ctx.strokeStyle = "#ffff00";
    ctx.lineWidth = 2;
    ctx.strokeRect(barX, barY, barWidth, barHeight);

    // Boss label
    ctx.fillStyle = "#ffffff";
    ctx.font = "14px monospace";
    ctx.fillText(`BOSS LV${this.level} ${this.getPhaseName()}`, 10, 35);
  }

  getColor() {
    const colors = ["#ff0000", "#ff00ff", "#ff6600", "#ffff00", "#00ffff"];
    return colors[this.phase % colors.length];
  }

  getPhaseName() {
    const names = ["ALPHA", "BETA", "GAMMA", "DELTA", "OMEGA"];
    return names[this.phase] || "ULTRA";
  }

  shoot(playerX, playerY) {
    if (this.shootTimer < 40) return [];

    this.shootTimer = 0;
    const bullets = [];
    const centerX = this.x;
    const centerY = this.y + this.height / 2;

    // Every 10 levels, bosses get split fire ability
    const splitFire = Math.floor((this.level - 1) / 10) + 1;

    switch (this.pattern) {
      case 0: // Spray pattern
        for (let i = -2; i <= 2; i++) {
          for (let j = 0; j < splitFire; j++) {
            bullets.push(
              new Bullet(
                centerX,
                centerY + j * 10,
                5,
                15,
                true,
                Math.PI + i * 0.3
              )
            );
          }
        }
        break;

      case 1: // Aimed shot
        const angle = Math.atan2(playerY - centerY, playerX - centerX);
        for (let i = 0; i < splitFire; i++) {
          bullets.push(
            new Bullet(
              centerX,
              centerY + i * 15 - (splitFire - 1) * 7.5,
              6,
              20,
              true,
              angle
            )
          );
        }
        break;

      case 2: // Wave pattern
        for (let i = 0; i < 3 * splitFire; i++) {
          const waveAngle = Math.sin(Date.now() / 100 + i) * 0.5;
          bullets.push(
            new Bullet(centerX, centerY, 4, 12, true, Math.PI + waveAngle)
          );
        }
        break;

      case 3: // Spiral (Phase 2+)
        if (this.phase >= 1) {
          const spiralCount = 8 * splitFire;
          for (let i = 0; i < spiralCount; i++) {
            const spiralAngle =
              (Math.PI * 2 * i) / spiralCount + Date.now() / 500;
            bullets.push(
              new Bullet(centerX, centerY, 5, 15, true, spiralAngle)
            );
          }
        }
        break;

      case 4: // Burst (Phase 3+)
        if (this.phase >= 2) {
          for (let ring = 0; ring < splitFire; ring++) {
            for (let i = 0; i < 12; i++) {
              const burstAngle = (Math.PI * 2 * i) / 12;
              bullets.push(
                new Bullet(centerX, centerY, 4 + ring, 10, true, burstAngle)
              );
            }
          }
        }
        break;
    }

    return bullets;
  }

  takeDamage(damage) {
    this.health -= damage;
    return this.health <= 0;
  }

  getScore() {
    return 1000 + this.level * 100 + this.phase * 500;
  }
}
