import Phaser from 'phaser';

export const COLLECTIBLE_TYPES = {
  GIFT_RED: { texture: 'gift-red', kind: 'gift', points: 10, color: 0xef233c },
  GIFT_GREEN: { texture: 'gift-green', kind: 'gift', points: 20, color: 0x2ec4b6 },
  GIFT_GOLD: { texture: 'gift-gold', kind: 'gift', points: 50, color: 0xffd166 },
  COIN: { texture: 'coin-star', kind: 'coin', points: 5, color: 0xfbbf24 },
  TIME_BELL: { texture: 'time-bell', kind: 'time', points: 15, timeBonus: 5, color: 0xffd166 }
};

/**
 * Pooled collectible entity (gifts, coins, and bonus time bells).
 */
export default class Gift extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y, texture = 'gift-red') {
    super(scene, x, y, texture);
    this.collectibleKind = 'gift';
    this.points = 10;
    this.timeBonus = 0;
    this.effectColor = 0xffd166;
    this.baseY = y;
    this.bobPhase = 0;
    this.isMagnetized = false;
  }

  spawn(x, y, typeConfig) {
    this.setTexture(typeConfig.texture);
    this.setPosition(x, y);
    this.setActive(true);
    this.setVisible(true);
    this.setScale(1);
    this.setAlpha(1);
    this.setDepth(16);

    this.collectibleKind = typeConfig.kind;
    this.points = typeConfig.points;
    this.timeBonus = typeConfig.timeBonus || 0;
    this.effectColor = typeConfig.color;
    this.baseY = y;
    this.bobPhase = Phaser.Math.FloatBetween(0, Math.PI * 2);
    this.isMagnetized = false;

    this.body.enable = true;
    this.body.setAllowGravity(false);

    if (typeConfig.kind === 'coin') {
      this.body.setCircle(17, 7, 7);
    } else if (typeConfig.kind === 'time') {
      this.body.setCircle(21, 7, 7);
    } else {
      this.body.setSize(42, 42);
      this.body.setOffset(11, 14);
    }
  }

  deactivate() {
    this.setActive(false);
    this.setVisible(false);
    this.isMagnetized = false;
    if (this.body) {
      this.body.enable = false;
      this.body.setVelocity(0, 0);
    }
  }

  updateMovement(scrollSpeed, deltaSeconds, timeMs, santa, magnetActive, magnetRadius, magnetPullSpeed) {
    if (!this.active) return;

    if (magnetActive) {
      const targetY = santa.y - 48;
      const dist = Phaser.Math.Distance.Between(this.x, this.y, santa.x, targetY);
      if (dist <= magnetRadius || this.isMagnetized) {
        this.isMagnetized = true;
        const angle = Phaser.Math.Angle.Between(this.x, this.y, santa.x, targetY);
        this.x += Math.cos(angle) * magnetPullSpeed * deltaSeconds;
        this.y += Math.sin(angle) * magnetPullSpeed * deltaSeconds;
        return;
      }
    }

    this.x -= scrollSpeed * deltaSeconds;
    this.y = this.baseY + Math.sin(timeMs * 0.005 + this.bobPhase) * 6;

    if (this.x < -80) {
      this.deactivate();
    }
  }
}
