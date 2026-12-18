import Phaser from 'phaser';
import {
  getGroundY,
  GAMEPLAY,
  POWERUP_CONFIG
} from '../config/gameConfig.js';
import WinterBackdrop from '../ui/WinterBackdrop.js';
import Santa from '../entities/Santa.js';
import Wormhole from '../entities/Wormhole.js';
import SpawnManager from '../systems/SpawnManager.js';
import GestureController from '../systems/GestureController.js';
import HUD from '../ui/HUD.js';
import { createFestiveButton } from '../ui/FestiveUI.js';

/**
 * Core gameplay scene: handles Santa controls, scrolling parallax world,
 * obstacle & collectible collisions, power-ups, survival countdown,
 * particle effects, difficulty scaling, and pause overlay.
 */
export default class GameScene extends Phaser.Scene {
  constructor() {
    super('GameScene');
  }

  create() {
    this.audioManager = this.registry.get('audioManager');
    this.scoreManager = this.registry.get('scoreManager');
    this.scoreManager.reset();

    this.audioManager.bindUnlock(this);
    this.audioManager.startMusic(this, 0.34);

    this.lives = GAMEPLAY.INITIAL_LIVES;
    this.timeRemaining = GAMEPLAY.INITIAL_TIME_SECONDS;
    this.isPaused = false;
    this.isGameOver = false;
    this.giftStreakCounter = 0;
    this.currentRealm = 'winter';
    this.nextWormholeDistance = 120;
    this.wormholeSpawnCount = 0;

    const w = this.scale.width;
    const h = this.scale.height;
    this.groundY = getGroundY(h);

    // 1. Backdrop (Snowy North Pole + Earth's Core) & Physics Ground
    this.backdrop = new WinterBackdrop(this, {
      showLights: false,
      snowCount: 70,
      enableCore: true,
      initialRealm: this.currentRealm
    });

    this.groundBody = this.add.rectangle(w / 2, this.groundY + 120, w * 3, 240, 0x000000, 0);
    this.physics.add.existing(this.groundBody, true);

    // 2. Santa & Wormhole Entities
    const santaStartX = Math.min(GAMEPLAY.SANTA_START_X, w * 0.25);
    this.santa = new Santa(this, santaStartX, this.groundY);
    this.physics.add.collider(this.santa, this.groundBody);
    this.wormhole = new Wormhole(this);

    // 3. Spawner & Object Pools
    this.spawnManager = new SpawnManager(this);

    // 4. Particles (reusable emitters for bursts and trails)
    this.burstEmitter = this.add.particles(0, 0, 'particle-star', {
      speed: { min: 70, max: 230 },
      scale: { start: 0.9, end: 0 },
      alpha: { start: 1, end: 0 },
      lifespan: 480,
      gravityY: 260,
      emitting: false
    }).setDepth(35);

    this.snowPuffEmitter = this.add.particles(0, 0, 'particle-star', {
      speed: { min: 30, max: 110 },
      angle: { min: 195, max: 345 },
      scale: { start: 0.65, end: 0 },
      alpha: { start: 0.85, end: 0 },
      lifespan: 340,
      emitting: false
    }).setDepth(21);

    this.speedTrailEmitter = this.add.particles(0, 0, 'particle-spark', {
      speedX: { min: -280, max: -140 },
      speedY: { min: -35, max: 35 },
      scale: { start: 0.75, end: 0 },
      tint: [0xfbbf24, 0xfef08a, 0xef233c],
      lifespan: 260,
      emitting: false
    }).setDepth(18);

    // 5. Overlaps
    this.physics.add.overlap(
      this.santa,
      this.spawnManager.giftsGroup,
      this.handleCollectGift,
      null,
      this
    );

    this.physics.add.overlap(
      this.santa,
      this.spawnManager.powerUpsGroup,
      this.handleCollectPowerUp,
      null,
      this
    );

    this.physics.add.overlap(
      this.santa,
      this.spawnManager.obstaclesGroup,
      this.handleObstacleHit,
      null,
      this
    );

    this.physics.add.overlap(
      this.santa,
      this.wormhole,
      this.handleEnterWormhole,
      null,
      this
    );

    // 6. HUD & Pause Modal
    this.hud = new HUD(this, {
      onTogglePause: () => this.togglePause(),
      onToggleSound: () => {
        this.audioManager.toggleMute(this);
        this.hud.refreshSoundIcon();
        this.refreshPauseSoundButton();
      }
    });

    this.buildPauseOverlay();
    this.setupInputs();

    // Show starting zone banner
    this.hud.showZoneBanner(this.scoreManager.getCurrentZone().name);
    this.cameras.main.fadeIn(240, 7, 19, 36);

    this.onResize = (gameSize) => {
      if (!this.scene.isActive('GameScene')) return;
      const nw = gameSize.width;
      const nh = gameSize.height;
      this.groundY = getGroundY(nh);
      this.groundBody.setPosition(nw / 2, this.groundY + 120);
      this.groundBody.setSize(nw * 3, 240);
      this.groundBody.body.updateFromGameObject();
      this.santa.y = Math.min(this.santa.y, this.groundY);
      this.santa.x = Phaser.Math.Clamp(
        this.santa.x,
        GAMEPLAY.SANTA_MIN_X,
        Math.max(280, nw * 0.74)
      );

      this.backdrop?.destroy();
      this.backdrop = new WinterBackdrop(this, {
        showLights: false,
        snowCount: 70,
        enableCore: true,
        initialRealm: this.currentRealm
      });
      if (this.wormhole?.active) {
        this.wormhole.baseY = this.groundY - (this.wormhole.isGround ? 68 : 210);
      }

      this.hud?.destroy();
      this.hud = new HUD(this, {
        onTogglePause: () => this.togglePause(),
        onToggleSound: () => {
          this.audioManager.toggleMute(this);
          this.hud.refreshSoundIcon();
          this.refreshPauseSoundButton();
        }
      });
      this.syncHudSnapshot();

      this.pauseOverlay?.destroy();
      this.buildPauseOverlay();
      this.pauseOverlay.setVisible(this.isPaused);
    };
    this.scale.on('resize', this.onResize);

    this.events.once('shutdown', this.cleanup, this);
    this.events.once('destroy', this.cleanup, this);
  }

  setupInputs() {
    this.cursors = this.input.keyboard.createCursorKeys();
    this.keys = this.input.keyboard.addKeys({
      W: Phaser.Input.Keyboard.KeyCodes.W,
      A: Phaser.Input.Keyboard.KeyCodes.A,
      S: Phaser.Input.Keyboard.KeyCodes.S,
      D: Phaser.Input.Keyboard.KeyCodes.D,
      SPACE: Phaser.Input.Keyboard.KeyCodes.SPACE,
      ESC: Phaser.Input.Keyboard.KeyCodes.ESC,
      P: Phaser.Input.Keyboard.KeyCodes.P
    });

    this.onJumpKey = () => {
      if (!this.isPaused && !this.isGameOver) {
        this.triggerJump();
      }
    };

    this.onPauseKey = () => {
      if (!this.isGameOver) {
        this.togglePause();
      }
    };

    this.input.keyboard.on('keydown-SPACE', this.onJumpKey);
    this.input.keyboard.on('keydown-UP', this.onJumpKey);
    this.input.keyboard.on('keydown-W', this.onJumpKey);
    this.input.keyboard.on('keydown-ESC', this.onPauseKey);
    this.input.keyboard.on('keydown-P', this.onPauseKey);

    this.gestureController = new GestureController(this, {
      canProcess: () => !this.isPaused && !this.isGameOver,
      getTopExclusionY: () => this.hud?.getTopExclusionY() ?? 88,
      onJump: () => this.triggerJump(),
      onSlide: () => this.triggerGestureSlide(),
      onHorizontalMove: (dir) => this.triggerHorizontalFeedback(dir)
    });
  }

  triggerJump() {
    const res = this.santa.tryJump();
    if (res && res.jumped) {
      this.audioManager.playSfx(this, 'sfx-jump', { volume: 0.48 });
      if (res.isDoubleJump) {
        this.snowPuffEmitter.setParticleTint(0xffd166);
        this.snowPuffEmitter.explode(14, this.santa.x, this.santa.y - 10);
        const ring = this.add.circle(this.santa.x, this.santa.y - 26, 16, 0xffd166, 0)
          .setStrokeStyle(3, 0xffd166, 0.9)
          .setDepth(22);
        this.tweens.add({
          targets: ring,
          scale: 2.3,
          alpha: 0,
          duration: 280,
          ease: 'Quad.easeOut',
          onComplete: () => ring.destroy()
        });
      } else {
        this.snowPuffEmitter.setParticleTint(0xffffff);
        this.snowPuffEmitter.explode(9, this.santa.x, this.santa.y - 6);
      }
    }
  }

  triggerGestureSlide() {
    this.snowPuffEmitter.setParticleTint(this.santa.isOnGround() ? 0xffffff : 0xbae6fd);
    this.snowPuffEmitter.explode(10, this.santa.x - 14, this.santa.y - 10);
  }

  triggerHorizontalFeedback(dir) {
    if (dir > 0) {
      this.speedTrailEmitter.emitParticleAt(this.santa.x - 24, this.santa.y - 44, 6);
    } else {
      this.snowPuffEmitter.setParticleTint(0x93c5fd);
      this.snowPuffEmitter.explode(6, this.santa.x + 18, this.santa.y - 44);
    }
  }

  syncHudSnapshot() {
    const now = this.time?.now ?? 0;
    this.hud?.update({
      score: this.scoreManager.score,
      highScore: this.scoreManager.highScore,
      gifts: this.scoreManager.giftsCollected,
      lives: this.lives,
      timeSeconds: this.timeRemaining,
      zoneName: this.scoreManager.getCurrentZone().name,
      multiplier: this.scoreManager.multiplier,
      activePowerUps: this.santa.getActivePowerUps(now)
    });
  }

  buildPauseOverlay() {
    const w = this.scale.width;
    const h = this.scale.height;
    const cx = w / 2;
    const cy = h / 2;
    const cardW = Math.min(430, w - 48);
    const cardH = 440;

    this.pauseOverlay = this.add.container(0, 0).setDepth(300).setVisible(false);

    const dimmer = this.add.rectangle(cx, cy, w, h, 0x040b18, 0.76)
      .setInteractive();

    this.pauseCardGroup = this.add.container(cx, cy);

    const cardGlow = this.add.graphics();
    cardGlow.fillStyle(0xffd166, 0.08);
    cardGlow.fillRoundedRect(-cardW / 2 - 6, -cardH / 2 - 6, cardW + 12, cardH + 12, 30);

    const card = this.add.graphics();
    card.fillStyle(0x071429, 0.96);
    card.fillRoundedRect(-cardW / 2, -cardH / 2, cardW, cardH, 24);
    card.lineStyle(3, 0xffd166, 0.92);
    card.strokeRoundedRect(-cardW / 2, -cardH / 2, cardW, cardH, 24);

    const title = this.add.text(0, -165, 'Game Paused', {
      fontFamily: 'Mountains of Christmas, Fredoka, serif',
      fontSize: '42px',
      fontStyle: 'bold',
      color: '#ffd166'
    }).setOrigin(0.5);

    const resumeBtn = createFestiveButton(this, {
      x: 0,
      y: -90,
      width: 248,
      height: 50,
      label: '▶  RESUME',
      fillColor: 0x136f63,
      hoverColor: 0x2ec4b6,
      fontSize: '20px',
      glowAlpha: 0.14,
      onClick: () => this.togglePause()
    });

    const restartBtn = createFestiveButton(this, {
      x: 0,
      y: -26,
      width: 248,
      height: 48,
      label: '↻  RESTART',
      fillColor: 0xd90429,
      hoverColor: 0xef233c,
      fontSize: '19px',
      onClick: () => {
        this.physics.resume();
        this.anims.resumeAll();
        this.audioManager.setMusicDuck(false);
        this.scene.restart();
      }
    });

    this.pauseSoundBtn = createFestiveButton(this, {
      x: 0,
      y: 36,
      width: 248,
      height: 48,
      label: this.getPauseSoundText(),
      fillColor: 0x1d3557,
      hoverColor: 0x2a4a78,
      borderColor: 0x93c5fd,
      fontSize: '18px',
      onClick: () => {
        this.audioManager.toggleMute(this);
        this.hud.refreshSoundIcon();
        this.refreshPauseSoundButton();
      }
    });

    const menuBtn = createFestiveButton(this, {
      x: 0,
      y: 98,
      width: 248,
      height: 48,
      label: '🏠  MAIN MENU',
      fillColor: 0x334155,
      hoverColor: 0x475569,
      borderColor: 0xcbd5e1,
      fontSize: '18px',
      onClick: () => {
        this.physics.resume();
        this.anims.resumeAll();
        this.audioManager.setMusicDuck(false);
        this.scene.start('MainMenuScene');
      }
    });

    const exitBtn = createFestiveButton(this, {
      x: 0,
      y: 160,
      width: 248,
      height: 48,
      label: '🚪  EXIT GAME',
      fillColor: 0x7f1d1d,
      hoverColor: 0x991b1b,
      borderColor: 0xfca5a5,
      fontSize: '18px',
      onClick: () => {
        this.physics.resume();
        this.anims.resumeAll();
        this.audioManager.setMusicDuck(false);
        this.game.events.emit('exit-to-hub');
      }
    });

    this.pauseCardGroup.add([cardGlow, card, title, resumeBtn, restartBtn, this.pauseSoundBtn, menuBtn, exitBtn]);
    this.pauseOverlay.add([dimmer, this.pauseCardGroup]);
  }

  getPauseSoundText() {
    return this.audioManager.isMuted() ? '🔇  SOUND: OFF' : '🔊  SOUND: ON';
  }

  refreshPauseSoundButton() {
    this.pauseSoundBtn?.setLabel(this.getPauseSoundText());
  }

  togglePause() {
    if (this.isGameOver) return;
    this.isPaused = !this.isPaused;
    this.pauseOverlay.setVisible(this.isPaused);
    this.audioManager.setMusicDuck(this.isPaused);

    if (this.isPaused) {
      this.gestureController?.reset();
      this.physics.pause();
      this.anims.pauseAll();
      if (this.pauseCardGroup) {
        this.tweens.killTweensOf(this.pauseCardGroup);
        this.pauseCardGroup.setScale(0.9).setAlpha(0);
        this.tweens.add({
          targets: this.pauseCardGroup,
          scale: 1,
          alpha: 1,
          duration: 210,
          ease: 'Back.easeOut'
        });
      }
    } else {
      this.physics.resume();
      this.anims.resumeAll();
    }
  }

  handleCollectGift(santa, gift) {
    if (!gift.active || this.isGameOver) return;

    const x = gift.x;
    const y = gift.y;
    const kind = gift.collectibleKind;
    const pts = gift.points;
    const timeBonus = gift.timeBonus;
    const color = gift.effectColor;

    gift.deactivate();

    this.burstEmitter.setParticleTint(kind === 'gift' ? [color, 0xfde047, 0xffffff] : color);
    this.burstEmitter.explode(kind === 'coin' ? 9 : 16, x, y);

    if (kind === 'time') {
      const earned = this.scoreManager.addPoints(pts, true);
      this.timeRemaining = Math.min(GAMEPLAY.MAX_TIME_SECONDS, this.timeRemaining + timeBonus);
      this.audioManager.playSfx(this, 'sfx-time', { volume: 0.62 });
      this.spawnFloatingText(x, y - 14, `+${timeBonus}s  +${earned}!`, '#ffd166');
    } else if (kind === 'coin') {
      const earned = this.scoreManager.addCoin(pts);
      this.audioManager.playSfx(this, 'sfx-coin', { volume: 0.45 });
      this.spawnFloatingText(x, y - 12, `+${earned}`, '#fef08a');
    } else {
      const earned = this.scoreManager.addGift(pts);
      this.giftStreakCounter += 1;
      this.audioManager.playSfx(this, 'sfx-gift', { volume: 0.55 });

      const multTag = this.scoreManager.multiplier > 1 ? ' (2x!)' : '';
      this.spawnFloatingText(x, y - 16, `+${earned}${multTag}`, '#4ade80');

      if (this.giftStreakCounter >= GAMEPLAY.GIFT_STREAK_BONUS_INTERVAL) {
        this.giftStreakCounter = 0;
        this.timeRemaining = Math.min(
          GAMEPLAY.MAX_TIME_SECONDS,
          this.timeRemaining + GAMEPLAY.GIFT_STREAK_TIME_BONUS
        );
        this.audioManager.playSfx(this, 'sfx-time', { volume: 0.52 });
        this.spawnFloatingText(
          santa.x,
          santa.y - 115,
          `🎁 STREAK +${GAMEPLAY.GIFT_STREAK_TIME_BONUS}s!`,
          '#ffd166'
        );
      }
    }

    const newZone = this.scoreManager.updateZone();
    if (newZone) {
      this.hud.showZoneBanner(newZone.name);
    }
  }

  handleCollectPowerUp(santa, powerUp) {
    if (!powerUp.active || this.isGameOver) return;

    const type = powerUp.powerUpType;
    const cfg = POWERUP_CONFIG[type];
    const x = powerUp.x;
    const y = powerUp.y;

    powerUp.deactivate();
    santa.activatePowerUp(type, this.time.now);

    this.audioManager.playSfx(this, 'sfx-powerup', { volume: 0.62 });
    this.burstEmitter.setParticleTint(cfg.color);
    this.burstEmitter.explode(18, x, y);
    this.spawnFloatingText(x, y - 18, `${cfg.label.toUpperCase()}!`, cfg.hex);
  }

  handleEnterWormhole(santa, wormhole) {
    if (!wormhole.active || wormhole.consumed || this.isGameOver) return;
    const wx = wormhole.x;
    const wy = wormhole.y;
    wormhole.deactivate();

    this.currentRealm = this.currentRealm === 'winter' ? 'core' : 'winter';
    this.backdrop.setRealm(this.currentRealm);

    const enteringCore = this.currentRealm === 'core';
    const bonus = this.scoreManager.addPoints(50, true);

    this.audioManager.playSfx(this, 'sfx-powerup', { volume: 0.7, rate: enteringCore ? 0.92 : 1.18 });
    this.cameras.main.flash(320, enteringCore ? 249 : 56, enteringCore ? 115 : 189, enteringCore ? 22 : 248);
    this.cameras.main.shake(170, 0.006);

    this.burstEmitter.setParticleTint(enteringCore ? [0xf97316, 0xfef08a, 0xef4444] : [0x38bdf8, 0xe879f9, 0xffffff]);
    this.burstEmitter.explode(24, wx, wy);

    this.spawnFloatingText(santa.x, santa.y - 108, `WARP +${bonus}!`, enteringCore ? '#fb923c' : '#38bdf8');
    this.hud.showZoneBanner(enteringCore ? "🌋 EARTH'S CORE! 🌋" : '❄️ NORTH POLE! ❄️');
  }

  handleObstacleHit(santa, obstacle) {
    if (!obstacle.active || obstacle.smashed || this.isGameOver) return;
    const now = this.time.now;

    // Speed Boost ("Sleigh Dash") smashes obstacles for bonus points!
    if (santa.hasPowerUp('speed', now)) {
      obstacle.smashed = true;
      const ox = obstacle.x;
      const oy = obstacle.y - 36;
      obstacle.deactivate();
      const bonus = this.scoreManager.addPoints(25, true);
      this.audioManager.playSfx(this, 'sfx-shield-break', { volume: 0.5 });
      this.burstEmitter.setParticleTint(0xfbbf24);
      this.burstEmitter.explode(16, ox, oy);
      this.spawnFloatingText(ox, oy - 16, `DASH +${bonus}!`, '#fbbf24');
      return;
    }

    if (now < santa.invulnerableUntil) return;

    // Shield absorbs 1 collision cleanly
    if (santa.hasPowerUp('shield', now)) {
      santa.consumeShield();
      obstacle.smashed = true;
      const ox = obstacle.x;
      const oy = obstacle.y - 36;
      obstacle.deactivate();

      this.audioManager.playSfx(this, 'sfx-shield-break', { volume: 0.65 });
      this.burstEmitter.setParticleTint(0x38bdf8);
      this.burstEmitter.explode(22, santa.x, santa.y - 50);
      this.cameras.main.shake(140, 0.005);
      this.spawnFloatingText(ox, oy - 24, 'SHIELD SAVED!', '#38bdf8');
      return;
    }

    // Standard collision damage
    this.lives = Math.max(0, this.lives - 1);
    santa.triggerHurt();
    this.audioManager.playSfx(this, 'sfx-hit', { volume: 0.7 });
    this.cameras.main.shake(220, 0.01);
    this.burstEmitter.setParticleTint(0xef233c);
    this.burstEmitter.explode(16, santa.x, santa.y - 40);
    this.spawnFloatingText(santa.x, santa.y - 95, 'OUCH!', '#ff4d6d');

    if (this.lives <= 0) {
      this.endGame('Out of Lives!');
    }
  }

  spawnFloatingText(x, y, message, color = '#ffffff') {
    const txt = this.add.text(x, y, message, {
      fontFamily: 'Fredoka, Nunito, sans-serif',
      fontSize: '21px',
      fontStyle: 'bold',
      color,
      stroke: '#071324',
      strokeThickness: 5
    }).setOrigin(0.5).setDepth(120);

    this.tweens.add({
      targets: txt,
      y: y - 48,
      alpha: 0,
      scale: 1.15,
      duration: 720,
      ease: 'Cubic.easeOut',
      onComplete: () => txt.destroy()
    });
  }

  endGame(reason) {
    if (this.isGameOver) return;
    this.isGameOver = true;

    this.scoreManager.finalizeRun();
    this.audioManager.setMusicDuck(false);
    this.audioManager.playSfx(this, 'sfx-gameover', { volume: 0.65 });

    this.physics.pause();
    this.time.delayedCall(550, () => {
      this.cameras.main.fadeOut(280, 7, 19, 36);
      this.cameras.main.once('camerafadeoutcomplete', () => {
        this.scene.start('GameOverScene', {
          reason,
          score: this.scoreManager.score,
          highScore: this.scoreManager.highScore,
          gifts: this.scoreManager.giftsCollected,
          coins: this.scoreManager.coinsCollected,
          distance: Math.floor(this.scoreManager.distanceMeters),
          zoneName: this.scoreManager.getCurrentZone().name,
          isNewHighScore: this.scoreManager.isNewHighScore
        });
      });
    });
  }

  update(time, delta) {
    if (this.isPaused || this.isGameOver) return;

    // Cap delta to prevent large physics jumps when switching browser tabs
    const clampedDelta = Math.min(delta, 50);
    const dt = clampedDelta / 1000;

    // 1. Update Countdown Timer
    this.timeRemaining = Math.max(0, this.timeRemaining - dt);
    if (this.timeRemaining <= 0) {
      this.endGame('Midnight Reached!');
      return;
    }

    // 2. Sync multiplier with ScoreManager
    const multiplierActive = this.santa.hasPowerUp('multiplier', time);
    this.scoreManager.setMultiplier(multiplierActive ? 2 : 1);

    // 3. Calculate current scroll speed from difficulty zone + speed boost
    const zone = this.scoreManager.getCurrentZone();
    let scrollSpeed = Math.min(GAMEPLAY.MAX_SCROLL_SPEED, zone.speed + this.scoreManager.score * 0.04);
    if (this.santa.hasPowerUp('speed', time)) {
      scrollSpeed *= GAMEPLAY.SPEED_BOOST_MULTIPLIER;
      this.speedTrailEmitter.emitParticleAt(this.santa.x - 28, this.santa.y - 45, 2);
    }

    // 4. Read keyboard + mobile gesture controls cleanly without interference
    let keyMoveX = 0;
    if (this.cursors.left.isDown || this.keys.A.isDown) keyMoveX -= 1;
    if (this.cursors.right.isDown || this.keys.D.isDown) keyMoveX += 1;

    const gestureInput = this.gestureController
      ? this.gestureController.getMovementInput(time)
      : { moveX: 0, speedMultiplier: 1, wantsSlide: false };

    const moveX = keyMoveX !== 0 ? keyMoveX : gestureInput.moveX;
    const moveSpeedMultiplier = keyMoveX !== 0 ? 1 : gestureInput.speedMultiplier;

    if (keyMoveX === 0 && gestureInput.moveX > 0 && Math.random() < 0.35) {
      this.speedTrailEmitter.emitParticleAt(this.santa.x - 24, this.santa.y - 42, 1);
    }

    const wantsSlide =
      this.cursors.down.isDown ||
      this.keys.S.isDown ||
      gestureInput.wantsSlide;

    const { justLanded } = this.santa.updateControls(moveX, wantsSlide, dt, time, moveSpeedMultiplier);
    if (justLanded) {
      this.snowPuffEmitter.setParticleTint(this.currentRealm === 'core' ? 0xfb923c : 0xffffff);
      this.snowPuffEmitter.explode(9, this.santa.x, this.santa.y - 4);
    } else if (this.santa.isOnGround() && Math.random() < (this.santa.isSliding ? 0.55 : 0.22)) {
      this.snowPuffEmitter.setParticleTint(this.currentRealm === 'core' ? 0xf97316 : 0xe0f2fe);
      this.snowPuffEmitter.emitParticleAt(this.santa.x - 16, this.santa.y - 5, 1);
    }

    // 5. Update backdrop, wormhole portal, spawner, distance & HUD
    this.backdrop.update(clampedDelta, time, scrollSpeed);
    this.scoreManager.addDistance((scrollSpeed * dt) / 38);

    if (this.scoreManager.distanceMeters >= this.nextWormholeDistance && !this.wormhole.active) {
      const targetRealm = this.currentRealm === 'winter' ? 'core' : 'winter';
      const isGroundWormhole = this.wormholeSpawnCount === 0;
      const wormholeY = this.groundY - (isGroundWormhole ? 68 : 210);
      this.wormhole.isGround = isGroundWormhole;
      this.wormhole.spawn(this.scale.width + 110, wormholeY, targetRealm);
      this.wormholeSpawnCount += 1;
      this.nextWormholeDistance = this.scoreManager.distanceMeters + 160;
      this.spawnManager.nextPatternTimerMs = Math.max(this.spawnManager.nextPatternTimerMs, 1150);
    }
    this.wormhole.updateMovement(scrollSpeed, dt, time);

    this.spawnManager.update(
      clampedDelta,
      scrollSpeed,
      zone,
      this.scoreManager.currentZoneIndex,
      this.timeRemaining,
      this.santa,
      time,
      GAMEPLAY.MAGNET_RADIUS,
      GAMEPLAY.MAGNET_PULL_SPEED
    );

    this.hud.update({
      score: this.scoreManager.score,
      highScore: this.scoreManager.highScore,
      gifts: this.scoreManager.giftsCollected,
      lives: this.lives,
      timeSeconds: this.timeRemaining,
      zoneName: zone.name,
      multiplier: this.scoreManager.multiplier,
      activePowerUps: this.santa.getActivePowerUps(time)
    });
  }

  cleanup() {
    if (this._cleanedUp) return;
    this._cleanedUp = true;
    this.scale?.off('resize', this.onResize);
    this.gestureController?.destroy();
    this.wormhole?.destroy();
    this.hud?.destroy();
    this.input?.keyboard?.off('keydown-SPACE', this.onJumpKey);
    this.input?.keyboard?.off('keydown-UP', this.onJumpKey);
    this.input?.keyboard?.off('keydown-W', this.onJumpKey);
    this.input?.keyboard?.off('keydown-ESC', this.onPauseKey);
    this.input?.keyboard?.off('keydown-P', this.onPauseKey);
  }
}
