import Phaser from 'phaser';
import { POWERUP_CONFIG } from '../config/gameConfig.js';

/**
 * Pooled collectible power-up ornament (Magnet, Shield, Speed Boost, 2x Multiplier).
 */
export default class PowerUp extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y, texture = 'powerup-magnet') {
    super(scene, x, y, texture);
    this.powerUpType = 'magnet';
    this.baseY = y;
    this.phase = 0;
  }

  spawn(x, y, type) {
    const cfg = POWERUP_CONFIG[type] || POWERUP_CONFIG.magnet;
    this.powerUpType = type;
    this.baseY = y;
    this.phase = Phaser.Math.FloatBetween(0, Math.PI * 2);

    this.setTexture(cfg.key);
    this.setPosition(x, y);
    this.setActive(true);
    this.setVisible(true);
    this.setScale(1);
    this.setDepth(18);

    this.body.enable = true;
    this.body.setAllowGravity(false);
    this.body.setCircle(22, 10, 14);
  }

  deactivate() {
    this.setActive(false);
    this.setVisible(false);
    if (this.body) {
      this.body.enable = false;
      this.body.setVelocity(0, 0);
    }
  }

  updateMovement(scrollSpeed, deltaSeconds, timeMs) {
    if (!this.active) return;
    this.x -= scrollSpeed * deltaSeconds;
    this.y = this.baseY + Math.sin(timeMs * 0.0055 + this.phase) * 9;
    this.setScale(1 + Math.sin(timeMs * 0.008 + this.phase) * 0.07);

    if (this.x < -80) {
      this.deactivate();
    }
  }
}
