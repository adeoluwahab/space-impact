// Audio Manager
const AudioManager = {
  sounds: {},
  music: {},
  enabled: true,
  musicVolume: 0.3,
  sfxVolume: 0.5,

  init() {
    // Create audio context for sound effects
    this.sounds = {
      shoot: this.createBeep(400, 0.1),
      explosion: this.createExplosion(),
      powerup: this.createPowerup(),
      hit: this.createHit(),
      boss: this.createBoss(),
      mega: this.createMega(),
    };

    // Background music (simple procedural)
    this.music.game = this.createGameMusic();
    this.music.boss = this.createBossMusic();
  },

  createBeep(frequency, duration) {
    return () => {
      if (!this.enabled) return;
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const oscillator = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(audioCtx.destination);

      oscillator.frequency.value = frequency;
      oscillator.type = "square";
      gainNode.gain.value = this.sfxVolume;

      oscillator.start();
      gainNode.gain.exponentialRampToValueAtTime(
        0.01,
        audioCtx.currentTime + duration
      );
      oscillator.stop(audioCtx.currentTime + duration);
    };
  },

  createExplosion() {
    return () => {
      if (!this.enabled) return;
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const oscillator = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(audioCtx.destination);

      oscillator.frequency.value = 100;
      oscillator.type = "sawtooth";
      gainNode.gain.value = this.sfxVolume;

      oscillator.start();
      oscillator.frequency.exponentialRampToValueAtTime(
        20,
        audioCtx.currentTime + 0.5
      );
      gainNode.gain.exponentialRampToValueAtTime(
        0.01,
        audioCtx.currentTime + 0.5
      );
      oscillator.stop(audioCtx.currentTime + 0.5);
    };
  },

  createPowerup() {
    return () => {
      if (!this.enabled) return;
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const oscillator = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(audioCtx.destination);

      oscillator.frequency.value = 500;
      oscillator.type = "sine";
      gainNode.gain.value = this.sfxVolume * 0.5;

      oscillator.start();
      oscillator.frequency.exponentialRampToValueAtTime(
        1000,
        audioCtx.currentTime + 0.2
      );
      gainNode.gain.exponentialRampToValueAtTime(
        0.01,
        audioCtx.currentTime + 0.2
      );
      oscillator.stop(audioCtx.currentTime + 0.2);
    };
  },

  createHit() {
    return () => {
      if (!this.enabled) return;
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const oscillator = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(audioCtx.destination);

      oscillator.frequency.value = 200;
      oscillator.type = "square";
      gainNode.gain.value = this.sfxVolume * 0.3;

      oscillator.start();
      gainNode.gain.exponentialRampToValueAtTime(
        0.01,
        audioCtx.currentTime + 0.1
      );
      oscillator.stop(audioCtx.currentTime + 0.1);
    };
  },

  createBoss() {
    return () => {
      if (!this.enabled) return;
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const oscillator = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(audioCtx.destination);

      oscillator.frequency.value = 50;
      oscillator.type = "sawtooth";
      gainNode.gain.value = this.sfxVolume * 0.6;

      oscillator.start();
      oscillator.frequency.exponentialRampToValueAtTime(
        150,
        audioCtx.currentTime + 0.3
      );
      gainNode.gain.exponentialRampToValueAtTime(
        0.01,
        audioCtx.currentTime + 0.3
      );
      oscillator.stop(audioCtx.currentTime + 0.3);
    };
  },

  createMega() {
    return () => {
      if (!this.enabled) return;
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

      // Play multiple tones for epic sound
      for (let i = 0; i < 3; i++) {
        setTimeout(() => {
          const oscillator = audioCtx.createOscillator();
          const gainNode = audioCtx.createGain();

          oscillator.connect(gainNode);
          gainNode.connect(audioCtx.destination);

          oscillator.frequency.value = 300 + i * 200;
          oscillator.type = "sine";
          gainNode.gain.value = this.sfxVolume * 0.4;

          oscillator.start();
          oscillator.frequency.exponentialRampToValueAtTime(
            600 + i * 200,
            audioCtx.currentTime + 0.3
          );
          gainNode.gain.exponentialRampToValueAtTime(
            0.01,
            audioCtx.currentTime + 0.3
          );
          oscillator.stop(audioCtx.currentTime + 0.3);
        }, i * 100);
      }
    };
  },

  createGameMusic() {
    // Simple looping background music
    return null; // Placeholder for actual music implementation
  },

  createBossMusic() {
    // Intense boss battle music
    return null; // Placeholder for actual music implementation
  },

  play(soundName) {
    if (this.sounds[soundName]) {
      this.sounds[soundName]();
    }
  },

  toggle() {
    this.enabled = !this.enabled;
    return this.enabled;
  },
};

// Initialize on load
if (typeof window !== "undefined") {
  AudioManager.init();
}
