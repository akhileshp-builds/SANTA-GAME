import Phaser from 'phaser';
import { GAMEPLAY, POWERUP_CONFIG } from '../config/gameConfig.js';

/**
 * Player-controlled Santa character with smooth run/jump/slide states,
 * double jump, invulnerability flashing, and active power-up visual auras.
 */
export default class Santa extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y) {
    super(scene, x, y, 'santa-run-1');

    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.setOrigin(0.5, 1);
    this.setDepth(20);
    this.setCollideWorldBounds(false);

    this.body.setAllowGravity(true);
    this.setStandHitbox();

    this.jumpsRemaining = 2;
    this.maxJumps = 2;
    this.isSliding = false;
    this.isHurt = false;
    this.invulnerableUntil = 0;
    this.wasOnFloor = true;

    // Power-up expiration timestamps (ms)
    this.powerUps = {
      magnet: 0,
      shield: 0,
      speed: 0,
      multiplier: 0
    };

    // Visual aura ring drawn behind Santa for active power-ups
    this.auraGraphics = scene.add.graphics().setDepth(19);
    this._hadAura = false;
    this._activePowerUpsScratch = [];
    this._powerUpPoolEntries = Object.entries(POWERUP_CONFIG).map(([type, cfg]) => ({
      type,
      label: cfg.label,
      color: cfg.color,
      hex: cfg.hex,
      duration: cfg.duration,
      remainingMs: 0,
      ratio: 0
    }));

    this.play('santa-run');
  }

  setStandHitbox() {
    this.body.setSize(48, 88);
    this.body.setOffset(40, 38);
  }

  setSlideHitbox() {
    this.body.setSize(68, 44);
    this.body.setOffset(30, 82);
  }

  isOnGround() {
    return this.body.blocked.down || this.body.touching.down;
  }

  hasPowerUp(type, now = this.scene.time.now) {
    return (this.powerUps[type] || 0) > now;
  }

  activatePowerUp(type, now = this.scene.time.now) {
    const cfg = POWERUP_CONFIG[type];
    if (!cfg) return;
    this.powerUps[type] = now + cfg.duration;
  }

  consumeShield() {
    this.powerUps.shield = 0;
    this.grantInvulnerability(1100);
  }

  grantInvulnerability(durationMs = GAMEPLAY.INVULNERABLE_DURATION_MS) {
    this.invulnerableUntil = Math.max(this.invulnerableUntil, this.scene.time.now + durationMs);
  }

  isInvulnerable(now = this.scene.time.now) {
    return now < this.invulnerableUntil || this.hasPowerUp('speed', now);
  }

  getActivePowerUps(now = this.scene.time.now) {
    const active = this._activePowerUpsScratch;
    active.length = 0;
    for (let i = 0; i < this._powerUpPoolEntries.length; i++) {
      const entry = this._powerUpPoolEntries[i];
      const expiresAt = this.powerUps[entry.type] || 0;
      if (expiresAt > now) {
        const remainingMs = expiresAt - now;
        entry.remainingMs = remainingMs;
        entry.ratio = Phaser.Math.Clamp(remainingMs / entry.duration, 0, 1);
        active.push(entry);
      }
    }
    return active;
  }

  tryJump() {
    if (this.isHurt) return false;
    const onGround = this.isOnGround();
    if (onGround) {
      this.jumpsRemaining = this.maxJumps;
    }
    if (this.jumpsRemaining <= 0) return false;

    const isDoubleJump = !onGround;
    const velocity = isDoubleJump
      ? GAMEPLAY.SANTA_DOUBLE_JUMP_VELOCITY
      : GAMEPLAY.SANTA_JUMP_VELOCITY;

    this.isSliding = false;
    this.setStandHitbox();
    this.setVelocityY(velocity);
    this.jumpsRemaining -= 1;
    this.play('santa-jump', true);

    // Expressive jump stretch
    this.scene.tweens.killTweensOf(this);
    this.setScale(0.9, 1.12);
    this.scene.tweens.add({
      targets: this,
      scaleX: 1,
      scaleY: 1,
      duration: 180,
      ease: 'Back.easeOut'
    });

    return { jumped: true, isDoubleJump };
  }

  updateControls(moveX, wantsSlide, deltaSeconds, now, moveSpeedMultiplier = 1) {
    // Horizontal positioning within responsive playfield
    if (!this.isHurt) {
      const baseSpeed = this.hasPowerUp('speed', now)
        ? GAMEPLAY.SANTA_MOVE_SPEED * 1.18
        : GAMEPLAY.SANTA_MOVE_SPEED;
      const speed = baseSpeed * moveSpeedMultiplier;
      const maxX = Math.max(280, this.scene.scale.width * 0.74);
      this.x = Phaser.Math.Clamp(
        this.x + moveX * speed * deltaSeconds,
        GAMEPLAY.SANTA_MIN_X,
        maxX
      );
    }

    const onGround = this.isOnGround();

    // Reset jump count upon landing
    let justLanded = false;
    if (onGround && !this.wasOnFloor) {
      this.jumpsRemaining = this.maxJumps;
      justLanded = true;
      // Expressive landing squash
      this.scene.tweens.killTweensOf(this);
      this.setScale(1.12, 0.88);
      this.scene.tweens.add({
        targets: this,
        scaleX: 1,
        scaleY: 1,
        duration: 160,
        ease: 'Quad.easeOut'
      });
    }
    this.wasOnFloor = onGround;

    // Fast fall if pressing down in mid-air
    if (!onGround && wantsSlide && this.body.velocity.y < GAMEPLAY.SANTA_FAST_FALL_VELOCITY) {
      this.setVelocityY(Math.max(this.body.velocity.y + 75, GAMEPLAY.SANTA_FAST_FALL_VELOCITY * 0.72));
    }

    // Slide on ground
    if (onGround && wantsSlide && !this.isHurt) {
      if (!this.isSliding) {
        this.isSliding = true;
        this.setSlideHitbox();
      }
      this.setTexture('santa-slide');
    } else {
      if (this.isSliding) {
        this.isSliding = false;
        this.setStandHitbox();
      }
      if (!this.isHurt) {
        if (!onGround) {
          if (this.texture.key !== 'santa-jump') {
            this.setTexture('santa-jump');
          }
        } else {
          if (!this.anims.isPlaying || this.anims.currentAnim?.key !== 'santa-run') {
            this.play('santa-run', true);
          }
          this.anims.timeScale = this.hasPowerUp('speed', now) ? 1.45 : 1.0;
        }
      }
    }

    // Invulnerability blink feedback (when hurt, not during speed dash)
    if (now < this.invulnerableUntil && !this.hasPowerUp('speed', now)) {
      this.setAlpha(Math.floor(now / 70) % 2 === 0 ? 0.42 : 1);
    } else {
      this.setAlpha(1);
    }

    this.drawPowerUpAuras(now);
    return { justLanded };
  }

  triggerHurt() {
    this.isHurt = true;
    this.isSliding = false;
    this.setStandHitbox();
    this.setTexture('santa-hurt');
    this.setVelocityY(-340);
    this.grantInvulnerability(GAMEPLAY.INVULNERABLE_DURATION_MS);

    this.scene.time.delayedCall(260, () => {
      if (this.scene && this.active) {
        this.isHurt = false;
      }
    });
  }

  drawPowerUpAuras(now) {
    const hasMagnet = this.hasPowerUp('magnet', now);
    const hasMult = this.hasPowerUp('multiplier', now);
    const hasSpeed = this.hasPowerUp('speed', now);
    const hasShield = this.hasPowerUp('shield', now);

    if (!this.active || (!hasMagnet && !hasMult && !hasSpeed && !hasShield)) {
      if (this._hadAura) {
        this.auraGraphics.clear();
        this._hadAura = false;
      }
      return;
    }

    this.auraGraphics.clear();
    this._hadAura = true;

    const cx = this.x;
    const cy = this.y - (this.isSliding ? 36 : 62);

    if (hasMagnet) {
      const pulse = 54 + Math.sin(now * 0.01) * 7;
      this.auraGraphics.lineStyle(2.5, POWERUP_CONFIG.magnet.color, 0.55);
      this.auraGraphics.strokeCircle(cx, cy, pulse);
      this.auraGraphics.lineStyle(1.5, 0xfda4af, 0.35);
      this.auraGraphics.strokeCircle(cx, cy, pulse + 14);
    }

    if (hasMult) {
      const r = 46 + Math.cos(now * 0.012) * 4;
      this.auraGraphics.lineStyle(2.5, POWERUP_CONFIG.multiplier.color, 0.65);
      this.auraGraphics.strokeCircle(cx, cy, r);
    }

    if (hasSpeed) {
      this.auraGraphics.fillStyle(POWERUP_CONFIG.speed.color, 0.16);
      this.auraGraphics.fillCircle(cx, cy, 48);
      this.auraGraphics.lineStyle(3, 0xfef08a, 0.8);
      this.auraGraphics.strokeCircle(cx, cy, 48);
    }

    if (hasShield) {
      const shieldRadius = 56 + Math.sin(now * 0.008) * 3;
      this.auraGraphics.fillStyle(POWERUP_CONFIG.shield.color, 0.15);
      this.auraGraphics.fillCircle(cx, cy, shieldRadius);
      this.auraGraphics.lineStyle(3, 0xbae6fd, 0.9);
      this.auraGraphics.strokeCircle(cx, cy, shieldRadius);
    }
  }

  destroy(fromScene) {
    if (this.auraGraphics) {
      this.auraGraphics.destroy();
    }
    super.destroy(fromScene);
  }
}
