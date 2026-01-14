// Bullet class
class Bullet {
  constructor(x, y, speed, damage, isEnemy = false, angle = 0) {
    this.x = x;
    this.y = y;
    this.width = isEnemy ? 6 : 10;
    this.height = isEnemy ? 3 : 4;
    this.speed = speed;
    this.damage = damage;
    this.isEnemy = isEnemy;
    this.angle = angle;
    this.vx = speed * Math.cos(angle);
    this.vy = speed * Math.sin(angle);
  }

  update() {
    this.x += this.vx;
    this.y += this.vy;
  }

  draw(ctx) {
    ctx.fillStyle = this.isEnemy ? "#ff0000" : "#ffff00";
    ctx.fillRect(this.x, this.y, this.width, this.height);
  }

  isOffScreen(width, height) {
    return (
      this.x < -this.width ||
      this.x > width ||
      this.y < -this.height ||
      this.y > height
    );
  }

  collidesWith(obj) {
    return (
      this.x < obj.x + obj.width &&
      this.x + this.width > obj.x &&
      this.y < obj.y + obj.height &&
      this.y + this.height > obj.y
    );
  }
}
