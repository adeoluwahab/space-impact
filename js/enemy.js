// Enemy class
class Enemy {
  constructor(x, y, type, levelConfig) {
    this.x = x;
    this.y = y;
    this.type = type; // normal, fast, heavy

    switch (type) {
      case "fast":
        this.width = 25;
        this.height = 15;
        this.speed = levelConfig.enemySpeed * 1.5;
        this.health = levelConfig.enemyHealth * 0.7;
        break;
      case "heavy":
        this.width = 45;
        this.height = 35;
        this.speed = levelConfig.enemySpeed * 0.6;
        this.health = levelConfig.enemyHealth * 2;
        break;
      default:
        this.width = 35;
        this.height = 25;
        this.speed = levelConfig.enemySpeed;
        this.health = levelConfig.enemyHealth;
    }

    this.maxHealth = this.health;
    this.shootTimer = Math.random() * 60;
  }

  update() {
    this.x -= this.speed;
    this.shootTimer++;
  }

  draw(ctx) {
    ctx.fillStyle = this.type === "heavy" ? "#ff0000" : "#ff6600";
    ctx.fillRect(this.x, this.y, this.width, this.height);
    ctx.fillRect(this.x - 6, this.y + this.height / 2 - 3, 6, 6);

    // Health bar
    const barWidth = this.width;
    const barHeight = 4;
    ctx.fillStyle = "#ff0000";
    ctx.fillRect(this.x, this.y - 8, barWidth, barHeight);
    ctx.fillStyle = "#00ff00";
    ctx.fillRect(
      this.x,
      this.y - 8,
      barWidth * (this.health / this.maxHealth),
      barHeight
    );
  }

  shoot(playerY) {
    if (this.shootTimer > 80 && Math.random() > 0.98) {
      this.shootTimer = 0;
      // Aim at player
      const angle = Math.atan2(playerY - this.y, -100);
      return new Bullet(this.x, this.y + this.height / 2, 4, 10, true, angle);
    }
    return null;
  }

  isOffScreen() {
    return this.x < -this.width;
  }

  takeDamage(damage) {
    this.health -= damage;
    return this.health <= 0;
  }

  getScore() {
    switch (this.type) {
      case "fast":
        return 150;
      case "heavy":
        return 250;
      default:
        return 100;
    }
  }
}
