// Player class
class Player {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.width = 40;
    this.height = 20;
    this.speed = 5;
    this.health = 100;
    this.maxHealth = 100;
    this.shield = 0;
    this.maxShield = 100;
    this.weaponType = "normal"; // normal, spread, rapid, mega
    this.weaponTimer = 0;
    this.bulletCooldown = 0;
    this.megaWeapon = false;
  }

  update(keys, canvasWidth, canvasHeight) {
    // Movement
    if (keys["ArrowUp"] && this.y > 0) this.y -= this.speed;
    if (keys["ArrowDown"] && this.y < canvasHeight - this.height)
      this.y += this.speed;
    if (keys["ArrowLeft"] && this.x > 0) this.x -= this.speed;
    if (keys["ArrowRight"] && this.x < 200) this.x += this.speed;

    // Cooldowns
    if (this.bulletCooldown > 0) this.bulletCooldown--;
    if (this.weaponTimer > 0) {
      this.weaponTimer--;
      if (this.weaponTimer === 0 && this.weaponType !== "mega") {
        this.weaponType = "normal";
      }
    }
  }

  draw(ctx, levelColor) {
    // Draw player ship
    ctx.fillStyle = levelColor;
    ctx.fillRect(this.x, this.y, this.width, this.height);
    ctx.fillRect(this.x + this.width, this.y + this.height / 2 - 3, 8, 6);

    // Draw shield
    if (this.shield > 0) {
      ctx.strokeStyle = "#00ffff";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(
        this.x + this.width / 2,
        this.y + this.height / 2,
        25,
        0,
        Math.PI * 2
      );
      ctx.stroke();
    }

    // Draw mega weapon indicator
    if (this.weaponType === "mega") {
      ctx.strokeStyle = "#ffff00";
      ctx.lineWidth = 3;
      ctx.shadowColor = "#ffff00";
      ctx.shadowBlur = 10;
      ctx.strokeRect(this.x - 5, this.y - 5, this.width + 10, this.height + 10);
      ctx.shadowBlur = 0;
    }
  }

  shoot() {
    if (this.bulletCooldown > 0) return null;

    const bullets = [];
    const centerY = this.y + this.height / 2;

    if (this.weaponType === "mega") {
      // Mega weapon - massive spread
      for (let i = -3; i <= 3; i++) {
        bullets.push(
          new Bullet(this.x + this.width, centerY, 10, 40, false, i * 0.2)
        );
      }
      this.bulletCooldown = 8;
    } else if (this.weaponType === "spread") {
      for (let i = -1; i <= 1; i++) {
        bullets.push(
          new Bullet(this.x + this.width, centerY, 8, 15, false, i * 0.3)
        );
      }
      this.bulletCooldown = 15;
    } else if (this.weaponType === "rapid") {
      bullets.push(new Bullet(this.x + this.width, centerY, 10, 10, false, 0));
      this.bulletCooldown = 5;
    } else {
      bullets.push(new Bullet(this.x + this.width, centerY, 7, 20, false, 0));
      this.bulletCooldown = 12;
    }

    AudioManager.play("shoot");
    return bullets;
  }

  takeDamage(damage) {
    if (this.shield > 0) {
      this.shield -= damage;
      if (this.shield < 0) {
        this.health += this.shield;
        this.shield = 0;
      }
    } else {
      this.health -= damage;
    }
    AudioManager.play("hit");
  }

  heal(amount) {
    this.health = Math.min(this.maxHealth, this.health + amount);
    AudioManager.play("powerup");
  }

  addShield(amount) {
    this.shield = Math.min(this.maxShield, this.shield + amount);
    AudioManager.play("powerup");
  }

  setWeapon(type, duration) {
    this.weaponType = type;
    this.weaponTimer = duration;
    AudioManager.play("powerup");
  }

  unlockMegaWeapon() {
    this.megaWeapon = true;
    this.weaponType = "mega";
    this.weaponTimer = 1800; // 30 seconds
    AudioManager.play("mega");
  }
}
