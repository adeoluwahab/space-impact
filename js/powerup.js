// Powerup class
class Powerup {
  constructor(x, y, type) {
    this.x = x;
    this.y = y;
    this.width = 20;
    this.height = 20;
    this.type = type; // spread, rapid, shield, health, mega
    this.speed = 1.5;
    this.rotation = 0;
  }

  update() {
    this.x -= this.speed;
    this.rotation += 0.05;
  }

  draw(ctx) {
    const colors = {
      spread: "#ff00ff",
      rapid: "#00ffff",
      shield: "#0000ff",
      health: "#00ff00",
      mega: "#ffff00",
    };

    ctx.save();
    ctx.translate(this.x + this.width / 2, this.y + this.height / 2);
    ctx.rotate(this.rotation);

    ctx.fillStyle = colors[this.type] || "#ffffff";
    ctx.fillRect(-this.width / 2, -this.height / 2, this.width, this.height);
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2;
    ctx.strokeRect(-this.width / 2, -this.height / 2, this.width, this.height);

    ctx.restore();
  }

  isOffScreen() {
    return this.x < -this.width;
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
