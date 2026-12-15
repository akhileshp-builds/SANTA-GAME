import { STORAGE_KEYS, ZONES } from '../config/gameConfig.js';

/**
 * Manages score, gift counters, multiplier state, difficulty zone progression,
 * and persistent high-score storage via localStorage.
 */
export default class ScoreManager {
  constructor() {
    this.reset();
    this.highScore = this.loadNumber(STORAGE_KEYS.HIGH_SCORE, 0);
    this.bestGifts = this.loadNumber(STORAGE_KEYS.BEST_GIFTS, 0);
  }

  reset() {
    this.score = 0;
    this.giftsCollected = 0;
    this.coinsCollected = 0;
    this.multiplier = 1;
    this.distanceMeters = 0;
    this.currentZoneIndex = 0;
    this.isNewHighScore = false;
  }

  loadNumber(key, fallback) {
    try {
      const raw = window.localStorage.getItem(key);
      const parsed = Number.parseInt(raw ?? '', 10);
      return Number.isFinite(parsed) && parsed >= 0 ? parsed : fallback;
    } catch {
      return fallback;
    }
  }

  saveNumber(key, value) {
    try {
      window.localStorage.setItem(key, String(Math.max(0, Math.floor(value))));
    } catch {
      // Ignore storage quota or private browsing errors cleanly
    }
  }

  setMultiplier(value) {
    this.multiplier = Math.max(1, value);
  }

  addPoints(basePoints, applyMultiplier = true) {
    const earned = applyMultiplier ? basePoints * this.multiplier : basePoints;
    this.score += earned;
    if (this.score > this.highScore) {
      this.highScore = this.score;
      this.isNewHighScore = true;
      this.saveNumber(STORAGE_KEYS.HIGH_SCORE, this.highScore);
    }
    return earned;
  }

  addGift(basePoints) {
    this.giftsCollected += 1;
    if (this.giftsCollected > this.bestGifts) {
      this.bestGifts = this.giftsCollected;
      this.saveNumber(STORAGE_KEYS.BEST_GIFTS, this.bestGifts);
    }
    return this.addPoints(basePoints, true);
  }

  addCoin(basePoints = 5) {
    this.coinsCollected += 1;
    return this.addPoints(basePoints, true);
  }

  addDistance(deltaMeters) {
    this.distanceMeters += deltaMeters;
  }

  /**
   * Checks if score has crossed into a higher difficulty zone.
   * Returns the new zone object if changed, otherwise null.
   */
  updateZone() {
    let nextIndex = 0;
    for (let i = ZONES.length - 1; i >= 0; i--) {
      if (this.score >= ZONES[i].minScore) {
        nextIndex = i;
        break;
      }
    }
    if (nextIndex !== this.currentZoneIndex) {
      this.currentZoneIndex = nextIndex;
      return ZONES[this.currentZoneIndex];
    }
    return null;
  }

  getCurrentZone() {
    return ZONES[this.currentZoneIndex];
  }

  finalizeRun() {
    if (this.score >= this.highScore) {
      this.highScore = this.score;
      this.saveNumber(STORAGE_KEYS.HIGH_SCORE, this.highScore);
    }
    if (this.giftsCollected >= this.bestGifts) {
      this.bestGifts = this.giftsCollected;
      this.saveNumber(STORAGE_KEYS.BEST_GIFTS, this.bestGifts);
    }
  }
}
