import Phaser from 'phaser';
import { GROUND_Y } from '../config/gameConfig.js';

export const OBSTACLE_TYPES = {
  SNOWMAN: {
    texture: 'obs-snowman',
    hitboxW: 44,
    hitboxH: 76,
    offsetX: 21,
    offsetY: 22,
    originY: 1,
    groundOffset: 0
  },
  ROCK: {
    texture: 'obs-rock',
    hitboxW: 58,
    hitboxH: 40,
    offsetX: 15,
    offsetY: 20,
    originY: 1,
    groundOffset: 0
  },
  TREE: {
    texture: 'obs-tree',
    hitboxW: 48,
    hitboxH: 92,
    offsetX: 22,
    offsetY: 24,
    originY: 1,
    groundOffset: 0
  },
  ICE_BARRIER: {
    texture: 'obs-ice-barrier',
    hitboxW: 40,
    hitboxH: 74,
    offsetX: 16,
    offsetY: 16,
    originY: 1,
    groundOffset: 0
  },
  ICICLE_HIGH: {
    texture: 'obs-icicle-high',
    hitboxW: 80,
    hitboxH: 64,
    offsetX: 9,
    offsetY: 8,
    originY: 1,
    // Leaves 60px clearance below for Santa's 44px slide hitbox!
    groundOffset: -60
  }
};

/**
 * Pooled obstacle entity (snowmen, frosted rocks, snowy pine trees,
 * crystalline ice barriers, and overhead hanging icicle beams).
 */
export default class Obstacle extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y, texture = 'obs-snowman') {
    super(scene, x, y, texture);
    this.obstacleKind = 'SNOWMAN';
    this.smashed = false;
  }

  spawn(x, typeKey, groundY = GROUND_Y) {
    const cfg = OBSTACLE_TYPES[typeKey] || OBSTACLE_TYPES.SNOWMAN;
    this.obstacleKind = typeKey;
    this.smashed = false;

    this.setTexture(cfg.texture);
    this.setOrigin(0.5, cfg.originY);
    this.setPosition(x, groundY + cfg.groundOffset);
    this.setActive(true);
    this.setVisible(true);
    this.setRotation(0);
    this.setAlpha(1);
    this.setScale(1);
    this.setDepth(17);

    this.body.enable = true;
    this.body.setAllowGravity(false);
    this.body.setImmovable(true);
    this.body.setSize(cfg.hitboxW, cfg.hitboxH);
    this.body.setOffset(cfg.offsetX, cfg.offsetY);
  }

  deactivate() {
    this.setActive(false);
    this.setVisible(false);
    if (this.body) {
      this.body.enable = false;
      this.body.setVelocity(0, 0);
    }
  }

  updateMovement(scrollSpeed, deltaSeconds) {
    if (!this.active) return;
    this.x -= scrollSpeed * deltaSeconds;
    if (this.x < -120) {
      this.deactivate();
    }
  }
}
