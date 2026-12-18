import Phaser from 'phaser';
import Gift, { COLLECTIBLE_TYPES } from '../entities/Gift.js';
import Obstacle from '../entities/Obstacle.js';
import PowerUp from '../entities/PowerUp.js';
import { getGroundY, POWERUP_CONFIG } from '../config/gameConfig.js';

const POWERUP_TYPES = Object.keys(POWERUP_CONFIG);

/**
 * Manages object-pooled spawning of obstacles, gift arcs, coin trails,
 * bonus time bells, and power-up orbs with fair spacing that scales by zone.
 */
export default class SpawnManager {
  constructor(scene) {
    this.scene = scene;

    this.giftsGroup = scene.physics.add.group({
      classType: Gift,
      maxSize: 45,
      runChildUpdate: false
    });

    this.obstaclesGroup = scene.physics.add.group({
      classType: Obstacle,
      maxSize: 20,
      runChildUpdate: false
    });

    this.powerUpsGroup = scene.physics.add.group({
      classType: PowerUp,
      maxSize: 8,
      runChildUpdate: false
    });

    // Pre-warm pools to avoid runtime allocation spikes
    this.prewarmPool(this.giftsGroup, Gift, 30, 'gift-red');
    this.prewarmPool(this.obstaclesGroup, Obstacle, 12, 'obs-snowman');
    this.prewarmPool(this.powerUpsGroup, PowerUp, 5, 'powerup-magnet');

    this.nextPatternTimerMs = 900;
    this.powerUpCooldownMs = 6500;
    this.timeBellCooldownMs = 11000;
  }

  prewarmPool(group, EntityClass, count, defaultTexture) {
    for (let i = 0; i < count; i++) {
      const item = new EntityClass(this.scene, -200, -200, defaultTexture);
      group.add(item, true);
      item.deactivate();
    }
  }

  reset() {
    for (const group of [this.giftsGroup, this.obstaclesGroup, this.powerUpsGroup]) {
      group.getChildren().forEach((child) => child.deactivate());
    }
    this.nextPatternTimerMs = 800;
    this.powerUpCooldownMs = 6000;
    this.timeBellCooldownMs = 10000;
  }

  spawnGiftOrCoin(x, y, typeConfig) {
    const gift = this.giftsGroup.get(x, y, typeConfig.texture);
    if (!gift) return null;
    gift.spawn(x, y, typeConfig);
    return gift;
  }

  spawnObstacle(x, typeKey) {
    const groundY = getGroundY(this.scene.scale.height);
    const obs = this.obstaclesGroup.get(x, groundY, 'obs-snowman');
    if (!obs) return null;
    obs.spawn(x, typeKey, groundY);
    return obs;
  }

  spawnPowerUp(x, y, type) {
    const item = this.powerUpsGroup.get(x, y, POWERUP_CONFIG[type].key);
    if (!item) return null;
    item.spawn(x, y, type);
    return item;
  }

  randomGiftType() {
    const r = Math.random();
    if (r < 0.14) return COLLECTIBLE_TYPES.GIFT_GOLD;
    if (r < 0.48) return COLLECTIBLE_TYPES.GIFT_GREEN;
    return COLLECTIBLE_TYPES.GIFT_RED;
  }

  update(deltaMs, scrollSpeed, zone, zoneIndex, timeRemainingSec, santa, now, magnetRadius, magnetPullSpeed) {
    const deltaSeconds = deltaMs / 1000;
    const magnetActive = santa.hasPowerUp('magnet', now);

    // Update all active pooled objects without per-frame callback closures
    const gifts = this.giftsGroup.getChildren();
    for (let i = 0, len = gifts.length; i < len; i++) {
      const gift = gifts[i];
      if (gift.active) {
        gift.updateMovement(scrollSpeed, deltaSeconds, now, santa, magnetActive, magnetRadius, magnetPullSpeed);
      }
    }

    const obstacles = this.obstaclesGroup.getChildren();
    for (let i = 0, len = obstacles.length; i < len; i++) {
      const obs = obstacles[i];
      if (obs.active) {
        obs.updateMovement(scrollSpeed, deltaSeconds);
      }
    }

    const powerUps = this.powerUpsGroup.getChildren();
    for (let i = 0, len = powerUps.length; i < len; i++) {
      const pu = powerUps[i];
      if (pu.active) {
        pu.updateMovement(scrollSpeed, deltaSeconds, now);
      }
    }

    // Countdown pattern timer
    this.nextPatternTimerMs -= deltaMs;
    this.powerUpCooldownMs -= deltaMs;
    this.timeBellCooldownMs -= deltaMs;

    const w = this.scene.scale.width;
    const groundY = getGroundY(this.scene.scale.height);

    if (this.nextPatternTimerMs <= 0) {
      this.spawnPattern(zoneIndex, w, groundY);
      this.nextPatternTimerMs = Phaser.Math.Between(zone.spawnMinMs, zone.spawnMaxMs);
    }

    if (this.powerUpCooldownMs <= 0) {
      const chosen = Phaser.Utils.Array.GetRandom(POWERUP_TYPES);
      const y = Phaser.Math.Between(groundY - 220, groundY - 125);
      this.spawnPowerUp(w + 110, y, chosen);
      this.powerUpCooldownMs = Phaser.Math.Between(9500, 14500);
    }

    if (this.timeBellCooldownMs <= 0) {
      const bellY = Phaser.Math.Between(groundY - 210, groundY - 115);
      this.spawnGiftOrCoin(w + 150, bellY, COLLECTIBLE_TYPES.TIME_BELL);
      // Spawn slightly more often when the countdown clock is low
      this.timeBellCooldownMs = timeRemainingSec <= 22
        ? Phaser.Math.Between(7500, 10500)
        : Phaser.Math.Between(12500, 17500);
    }
  }

  spawnPattern(zoneIndex, screenW, groundY) {
    const startX = screenW + 90;
    const roll = Math.random();

    if (roll < 0.30) {
      // Pattern 1: Ground obstacle + guiding jump arc of coins/gift
      const choices = zoneIndex >= 1
        ? ['SNOWMAN', 'ROCK', 'TREE', 'ICE_BARRIER']
        : ['SNOWMAN', 'ROCK', 'TREE'];
      const obsKey = Phaser.Utils.Array.GetRandom(choices);
      this.spawnObstacle(startX, obsKey);

      const peakHeight = obsKey === 'TREE' ? 185 : 145;
      this.spawnGiftOrCoin(startX - 78, groundY - 82, COLLECTIBLE_TYPES.COIN);
      this.spawnGiftOrCoin(startX, groundY - peakHeight, this.randomGiftType());
      this.spawnGiftOrCoin(startX + 78, groundY - 82, COLLECTIBLE_TYPES.COIN);
    } else if (roll < 0.50) {
      // Pattern 2: High hanging icicles + low slide coin/gift line
      this.spawnObstacle(startX, 'ICICLE_HIGH');
      this.spawnGiftOrCoin(startX - 70, groundY - 30, COLLECTIBLE_TYPES.COIN);
      this.spawnGiftOrCoin(startX, groundY - 30, this.randomGiftType());
      this.spawnGiftOrCoin(startX + 70, groundY - 30, COLLECTIBLE_TYPES.COIN);
    } else if (roll < 0.74) {
      // Pattern 3: Festive gift wave (rewarding run-and-jump trail)
      const baseH = Phaser.Math.Between(groundY - 170, groundY - 85);
      for (let i = 0; i < 5; i++) {
        const yOffset = Math.sin(i * 0.9) * 45;
        const type = i === 2 || i === 4 ? this.randomGiftType() : COLLECTIBLE_TYPES.COIN;
        this.spawnGiftOrCoin(startX + i * 62, baseH + yOffset, type);
      }
    } else if (zoneIndex >= 1 && roll < 0.90) {
      // Pattern 4: Two spaced obstacles with a mid-gap gift
      const firstChoices = ['ROCK', 'SNOWMAN', 'ICE_BARRIER'];
      const secondChoices = ['SNOWMAN', 'ICICLE_HIGH', 'ROCK'];
      const gap = Math.max(330, 410 - zoneIndex * 18);

      this.spawnObstacle(startX, Phaser.Utils.Array.GetRandom(firstChoices));
      this.spawnGiftOrCoin(startX + gap * 0.5, groundY - 75, this.randomGiftType());
      this.spawnObstacle(startX + gap, Phaser.Utils.Array.GetRandom(secondChoices));
      this.nextPatternTimerMs += 380;
    } else {
      // Pattern 5: Double-jump high golden gift cluster over tall tree
      this.spawnObstacle(startX, 'TREE');
      this.spawnGiftOrCoin(startX - 45, groundY - 175, COLLECTIBLE_TYPES.COIN);
      this.spawnGiftOrCoin(startX, groundY - 225, COLLECTIBLE_TYPES.GIFT_GOLD);
      this.spawnGiftOrCoin(startX + 45, groundY - 175, COLLECTIBLE_TYPES.COIN);
    }
  }
}
