// Controls Manager - Handles Keyboard, Mouse, Touch, and Gamepad
const ControlsManager = {
  mode: "keyboard", // keyboard, mouse, touch, gamepad
  keys: {},
  mouseY: 200,
  touch: { active: false, x: 0, y: 0 },
  gamepad: null,
  shooting: false,

  init(canvas) {
    this.canvas = canvas;
    this.setupKeyboard();
    this.setupMouse();
    this.setupTouch();
    this.setupGamepad();
  },

  setupKeyboard() {
    window.addEventListener("keydown", (e) => {
      if (
        [
          "ArrowUp",
          "ArrowDown",
          "ArrowLeft",
          "ArrowRight",
          " ",
          "Escape",
        ].includes(e.key)
      ) {
        e.preventDefault();
      }
      this.keys[e.key] = true;
    });

    window.addEventListener("keyup", (e) => {
      this.keys[e.key] = false;
    });
  },

  setupMouse() {
    this.canvas.addEventListener("mousemove", (e) => {
      if (this.mode === "mouse") {
        const rect = this.canvas.getBoundingClientRect();
        this.mouseY = e.clientY - rect.top;
      }
    });

    this.canvas.addEventListener("click", () => {
      if (this.mode === "mouse") {
        this.shooting = true;
      }
    });
  },

  setupTouch() {
    const joystick = document.getElementById("joystick");
    const joystickKnob = document.getElementById("joystickKnob");
    const shootBtn = document.getElementById("shootBtn");

    if (!joystick || !shootBtn) return;

    let joystickCenter = { x: 0, y: 0 };
    let touchId = null;

    joystick.addEventListener("touchstart", (e) => {
      e.preventDefault();
      const touch = e.touches[0];
      touchId = touch.identifier;
      const rect = joystick.getBoundingClientRect();
      joystickCenter = {
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2,
      };
      this.touch.active = true;
    });

    joystick.addEventListener("touchmove", (e) => {
      e.preventDefault();
      if (!this.touch.active) return;

      for (let touch of e.touches) {
        if (touch.identifier === touchId) {
          const deltaX = touch.clientX - joystickCenter.x;
          const deltaY = touch.clientY - joystickCenter.y;
          const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);
          const maxDistance = 35;

          if (distance > maxDistance) {
            const angle = Math.atan2(deltaY, deltaX);
            this.touch.x = Math.cos(angle) * maxDistance;
            this.touch.y = Math.sin(angle) * maxDistance;
          } else {
            this.touch.x = deltaX;
            this.touch.y = deltaY;
          }

          joystickKnob.style.transform = `translate(calc(-50% + ${this.touch.x}px), calc(-50% + ${this.touch.y}px))`;
          break;
        }
      }
    });

    joystick.addEventListener("touchend", (e) => {
      e.preventDefault();
      this.touch.active = false;
      this.touch.x = 0;
      this.touch.y = 0;
      joystickKnob.style.transform = "translate(-50%, -50%)";
    });

    shootBtn.addEventListener("touchstart", (e) => {
      e.preventDefault();
      this.shooting = true;
    });

    shootBtn.addEventListener("touchend", (e) => {
      e.preventDefault();
      this.shooting = false;
    });
  },

  setupGamepad() {
    window.addEventListener("gamepadconnected", (e) => {
      console.log("Gamepad connected:", e.gamepad);
      this.gamepad = e.gamepad;
      this.showNotification("🎮 Gamepad Connected!");
    });

    window.addEventListener("gamepaddisconnected", () => {
      this.gamepad = null;
      this.showNotification("Gamepad Disconnected");
    });
  },

  updateGamepad() {
    if (this.mode !== "gamepad" || !this.gamepad) return;

    const gamepads = navigator.getGamepads();
    this.gamepad = gamepads[this.gamepad.index];

    if (!this.gamepad) return;

    // Axes for movement (left stick)
    const deadzone = 0.2;
    const xAxis =
      Math.abs(this.gamepad.axes[0]) > deadzone ? this.gamepad.axes[0] : 0;
    const yAxis =
      Math.abs(this.gamepad.axes[1]) > deadzone ? this.gamepad.axes[1] : 0;

    // Convert to key inputs
    this.keys["ArrowLeft"] = xAxis < -deadzone;
    this.keys["ArrowRight"] = xAxis > deadzone;
    this.keys["ArrowUp"] = yAxis < -deadzone;
    this.keys["ArrowDown"] = yAxis > deadzone;

    // Buttons
    this.keys[" "] =
      this.gamepad.buttons[0]?.pressed || this.gamepad.buttons[1]?.pressed; // A or B
    this.keys["Escape"] = this.gamepad.buttons[9]?.pressed; // Start
  },

  setMode(mode) {
    this.mode = mode;
    this.updateControlDisplay();

    // Show/hide touch controls
    const touchControls = document.getElementById("touchControls");
    if (touchControls) {
      touchControls.style.display = mode === "touch" ? "block" : "none";
    }
  },

  updateControlDisplay() {
    const controlInfo = document.getElementById("controlInfo");
    const controlsText = document.getElementById("controlsText");

    const displays = {
      keyboard: "Arrow Keys: Move | Space: Shoot | ESC: Pause",
      mouse: "Mouse: Move | Click: Shoot | ESC: Pause",
      touch: "Joystick: Move | Fire Button: Shoot",
      gamepad: "Left Stick: Move | A/B: Shoot | Start: Pause",
    };

    if (controlInfo) controlInfo.innerHTML = `<p>${displays[this.mode]}</p>`;
    if (controlsText) controlsText.textContent = `🎮 ${displays[this.mode]}`;
  },

  showNotification(message) {
    // Simple notification system
    const notif = document.createElement("div");
    notif.textContent = message;
    notif.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: rgba(0, 255, 0, 0.9);
            color: #000;
            padding: 15px 25px;
            border-radius: 5px;
            font-family: monospace;
            font-weight: bold;
            z-index: 1000;
        `;
    document.body.appendChild(notif);
    setTimeout(() => notif.remove(), 3000);
  },
};
