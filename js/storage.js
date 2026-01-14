// Storage Manager for saving/loading game progress
const StorageManager = {
  async saveProgress(data) {
    try {
      await window.storage.set("space-impact-progress", JSON.stringify(data));
      return true;
    } catch (error) {
      console.error("Failed to save progress:", error);
      return false;
    }
  },

  async loadProgress() {
    try {
      const result = await window.storage.get("space-impact-progress");
      return result ? JSON.parse(result.value) : null;
    } catch (error) {
      console.error("Failed to load progress:", error);
      return null;
    }
  },

  async saveHighScore(score, level) {
    try {
      let scores = await this.getHighScores();
      scores.push({ score, level, date: new Date().toISOString() });
      scores.sort((a, b) => b.score - a.score);
      scores = scores.slice(0, 10);
      await window.storage.set("space-impact-scores", JSON.stringify(scores));
      return scores;
    } catch (error) {
      console.error("Failed to save high score:", error);
      return [];
    }
  },

  async getHighScores() {
    try {
      const result = await window.storage.get("space-impact-scores");
      return result ? JSON.parse(result.value) : [];
    } catch (error) {
      console.error("Failed to get high scores:", error);
      return [];
    }
  },

  async clearProgress() {
    try {
      await window.storage.delete("space-impact-progress");
      return true;
    } catch (error) {
      console.error("Failed to clear progress:", error);
      return false;
    }
  },
};
