import { GAMEPLAY, POWERUP_CONFIG } from '../config/gameConfig.js';

/**
 * Responsive Christmas gaming HUD supporting both Portrait mobile (`w < 820`)
 * and Landscape/Desktop (`w >= 820`) without arrow touch pads.
 */
export default class HUD {
  constructor(scene, callbacks) {
    this.scene = scene;
    this.callbacks = callbacks;
    this.container = scene.add.container(0, 0).setDepth(100);
    this.powerUpRows = new Map();
    this.lastScore = -1;
    this.lastHighScore = -1;
    this.lastGifts = -1;
    this.lastLives = GAMEPLAY.MAX_LIVES;
    this.lastTimeInt = -1;
    this.lastZoneName = '';
    this.lastMultiplier = 1;
    this.lastTimerBucket = '';
    this.lowTimeAlertActive = false;

    this.buildTopBar();
    this.buildPowerUpPanel();
    this.buildZoneBanner();
  }

  buildTopBar() {
    const s = this.scene;
    const w = s.scale.width;
    const isPortrait = w < 820;

    if (isPortrait) {
      // Portrait 2-row header (fits 640px width cleanly with zero overlap)
      const scoreBg = s.add.graphics();
      scoreBg.fillStyle(0x071429, 0.84);
      scoreBg.fillRoundedRect(14, 14, 206, 64, 15);
      scoreBg.lineStyle(2, 0xffd166, 0.6);
      scoreBg.strokeRoundedRect(14, 14, 206, 64, 15);

      const scoreLabel = s.add.text(26, 21, 'SCORE', {
        fontFamily: 'Nunito, sans-serif',
        fontSize: '10px',
        fontStyle: 'bold',
        color: '#bae6fd',
        resolution: 2
      });

      this.bestScoreText = s.add.text(208, 21, 'BEST 0', {
        fontFamily: 'Nunito, sans-serif',
        fontSize: '10px',
        fontStyle: 'bold',
        color: '#fef08a',
        resolution: 2
      }).setOrigin(1, 0);

      this.scoreText = s.add.text(26, 37, '0', {
        fontFamily: 'Fredoka, sans-serif',
        fontSize: '25px',
        fontStyle: 'bold',
        color: '#ffd166',
        resolution: 2
      });

      this.multiplierBadge = s.add.text(208, 41, '2X', {
        fontFamily: 'Fredoka, sans-serif',
        fontSize: '14px',
        fontStyle: 'bold',
        color: '#ffffff',
        backgroundColor: '#10b981',
        padding: { x: 7, y: 2 },
        resolution: 2
      }).setOrigin(1, 0).setVisible(false);

      // Center Timer & Zone
      const timerW = 168;
      const timerX = w / 2 - timerW / 2;
      this.timerBg = s.add.graphics();
      this.timerFrameGeom = { x: timerX, y: 14, w: timerW, h: 64 };
      this.drawTimerFrame(timerX, 14, timerW, 64, 0xf8fafc, 0.35);

      this.timerText = s.add.text(w / 2, 35, '01:00', {
        fontFamily: 'Fredoka, sans-serif',
        fontSize: '26px',
        fontStyle: 'bold',
        color: '#ffffff',
        resolution: 2
      }).setOrigin(0.5);

      this.zoneText = s.add.text(w / 2, 62, 'North Pole', {
        fontFamily: 'Nunito, sans-serif',
        fontSize: '11px',
        fontStyle: 'bold',
        color: '#93c5fd',
        resolution: 2
      }).setOrigin(0.5);

      // Top-Right Sound & Pause Buttons
      this.soundBtn = this.createIconButton(w - 94, 46, 23, this.getSoundIcon(), () => this.callbacks.onToggleSound());
      this.pauseBtn = this.createIconButton(w - 38, 46, 23, '⏸', () => this.callbacks.onTogglePause());

      // Row 2: Gifts (left) & Lives (right)
      const giftBg = s.add.graphics();
      giftBg.fillStyle(0x071429, 0.82);
      giftBg.fillRoundedRect(14, 86, 152, 48, 13);
      giftBg.lineStyle(1.8, 0x2ec4b6, 0.58);
      giftBg.strokeRoundedRect(14, 86, 152, 48, 13);

      const giftIcon = s.add.image(38, 110, 'gift-red').setScale(0.46);
      const giftLabel = s.add.text(60, 92, 'GIFTS', {
        fontFamily: 'Nunito, sans-serif',
        fontSize: '10px',
        fontStyle: 'bold',
        color: '#a7f3d0'
      });
      this.giftsText = s.add.text(60, 106, '0', {
        fontFamily: 'Fredoka, sans-serif',
        fontSize: '20px',
        fontStyle: 'bold',
        color: '#ffffff'
      });

      const heartStep = 34;
      const livesW = Math.max(152, GAMEPLAY.MAX_LIVES * heartStep + 24);
      const livesX = w - 14 - livesW;
      const livesBg = s.add.graphics();
      livesBg.fillStyle(0x071429, 0.82);
      livesBg.fillRoundedRect(livesX, 86, livesW, 48, 13);
      livesBg.lineStyle(1.8, 0xef233c, 0.58);
      livesBg.strokeRoundedRect(livesX, 86, livesW, 48, 13);

      this.hearts = [];
      const firstHeartX = livesX + livesW / 2 - ((GAMEPLAY.MAX_LIVES - 1) * heartStep) / 2;
      for (let i = 0; i < GAMEPLAY.MAX_LIVES; i++) {
        const h = s.add.image(firstHeartX + i * heartStep, 110, 'ui-heart').setScale(0.78);
        h._baseScale = 0.78;
        this.hearts.push(h);
      }

      this.container.add([
        scoreBg, scoreLabel, this.bestScoreText, this.scoreText, this.multiplierBadge,
        this.timerBg, this.timerText, this.zoneText,
        this.soundBtn.bg, this.soundBtn.label,
        this.pauseBtn.bg, this.pauseBtn.label,
        giftBg, giftIcon, giftLabel, this.giftsText,
        livesBg, ...this.hearts
      ]);
      this.topExclusionY = 142;
      this.powerUpStartY = 146;
      return;
    }

    // Wide / Landscape single-row header
    const compact = w < 960;
    const topY = 14;
    const barH = compact ? 64 : 70;
    this.topExclusionY = topY + barH + 8;

    const scoreW = compact ? 196 : 244;
    const scoreX = 16;
    const scoreBg = s.add.graphics();
    scoreBg.fillStyle(0x071429, 0.84);
    scoreBg.fillRoundedRect(scoreX, topY, scoreW, barH, 16);
    scoreBg.lineStyle(2, 0xffd166, 0.6);
    scoreBg.strokeRoundedRect(scoreX, topY, scoreW, barH, 16);

    const scoreLabel = s.add.text(scoreX + 16, topY + 8, 'SCORE', {
      fontFamily: 'Nunito, sans-serif',
      fontSize: '11px',
      fontStyle: 'bold',
      color: '#bae6fd',
      letterSpacing: 1,
      resolution: 2
    });

    this.bestScoreText = s.add.text(scoreX + scoreW - 14, topY + 8, 'BEST 0', {
      fontFamily: 'Nunito, sans-serif',
      fontSize: '11px',
      fontStyle: 'bold',
      color: '#fef08a',
      resolution: 2
    }).setOrigin(1, 0);

    this.scoreText = s.add.text(scoreX + 16, topY + (compact ? 25 : 27), '0', {
      fontFamily: 'Fredoka, sans-serif',
      fontSize: compact ? '25px' : '29px',
      fontStyle: 'bold',
      color: '#ffd166',
      resolution: 2
    });

    this.multiplierBadge = s.add.text(scoreX + scoreW - 14, topY + (compact ? 30 : 32), '2X', {
      fontFamily: 'Fredoka, sans-serif',
      fontSize: '15px',
      fontStyle: 'bold',
      color: '#ffffff',
      backgroundColor: '#10b981',
      padding: { x: 8, y: 2 }
    }).setOrigin(1, 0).setVisible(false);

    const giftX = scoreX + scoreW + 12;
    const giftW = compact ? 116 : 142;
    const giftBg = s.add.graphics();
    giftBg.fillStyle(0x071429, 0.84);
    giftBg.fillRoundedRect(giftX, topY, giftW, barH, 16);
    giftBg.lineStyle(2, 0x2ec4b6, 0.58);
    giftBg.strokeRoundedRect(giftX, topY, giftW, barH, 16);

    const giftIcon = s.add.image(giftX + 26, topY + barH / 2, 'gift-red').setScale(compact ? 0.48 : 0.54);
    const giftLabel = s.add.text(giftX + 48, topY + 8, 'GIFTS', {
      fontFamily: 'Nunito, sans-serif',
      fontSize: '11px',
      fontStyle: 'bold',
      color: '#a7f3d0',
      letterSpacing: 1
    });
    this.giftsText = s.add.text(giftX + 48, topY + (compact ? 25 : 27), '0', {
      fontFamily: 'Fredoka, sans-serif',
      fontSize: compact ? '24px' : '27px',
      fontStyle: 'bold',
      color: '#ffffff'
    });

    const timerW = compact ? 190 : 254;
    const timerX = w / 2 - timerW / 2;
    this.timerBg = s.add.graphics();
    this.timerFrameGeom = { x: timerX, y: topY, w: timerW, h: barH };
    this.drawTimerFrame(timerX, topY, timerW, barH, 0xf8fafc, 0.35);

    this.timerText = s.add.text(w / 2, topY + (compact ? 24 : 26), '01:00', {
      fontFamily: 'Fredoka, sans-serif',
      fontSize: compact ? '26px' : '30px',
      fontStyle: 'bold',
      color: '#ffffff',
      resolution: 2
    }).setOrigin(0.5);

    this.zoneText = s.add.text(w / 2, topY + barH - 14, 'North Pole Outskirts', {
      fontFamily: 'Nunito, sans-serif',
      fontSize: compact ? '11px' : '12px',
      fontStyle: 'bold',
      color: '#93c5fd',
      resolution: 2
    }).setOrigin(0.5);

    const btnRadius = 25;
    const pauseX = w - 42;
    const soundX = w - 102;
    const heartStep = compact ? 28 : 35;
    const livesW = Math.max(152, GAMEPLAY.MAX_LIVES * heartStep + 26);
    const livesX = soundX - 38 - livesW;

    const livesBg = s.add.graphics();
    livesBg.fillStyle(0x071429, 0.84);
    livesBg.fillRoundedRect(livesX, topY, livesW, barH, 16);
    livesBg.lineStyle(2, 0xef233c, 0.58);
    livesBg.strokeRoundedRect(livesX, topY, livesW, barH, 16);

    const livesLabel = s.add.text(livesX + livesW / 2, topY + 8, 'LIVES', {
      fontFamily: 'Nunito, sans-serif',
      fontSize: '11px',
      fontStyle: 'bold',
      color: '#fecdd3',
      letterSpacing: 1,
      resolution: 2
    }).setOrigin(0.5, 0);

    this.hearts = [];
    const heartScale = compact ? 0.72 : 0.84;
    const firstHeartX = livesX + livesW / 2 - ((GAMEPLAY.MAX_LIVES - 1) * heartStep) / 2;
    for (let i = 0; i < GAMEPLAY.MAX_LIVES; i++) {
      const h = s.add.image(firstHeartX + i * heartStep, topY + barH - 21, 'ui-heart')
        .setScale(heartScale);
      h._baseScale = heartScale;
      this.hearts.push(h);
    }

    this.soundBtn = this.createIconButton(soundX, topY + barH / 2, btnRadius, this.getSoundIcon(), () => this.callbacks.onToggleSound());
    this.pauseBtn = this.createIconButton(pauseX, topY + barH / 2, btnRadius, '⏸', () => this.callbacks.onTogglePause());

    this.container.add([
      scoreBg, scoreLabel, this.bestScoreText, this.scoreText, this.multiplierBadge,
      giftBg, giftIcon, giftLabel, this.giftsText,
      this.timerBg, this.timerText, this.zoneText,
      livesBg, livesLabel, ...this.hearts,
      this.soundBtn.bg, this.soundBtn.label,
      this.pauseBtn.bg, this.pauseBtn.label
    ]);
    this.powerUpStartY = topY + barH + 14;
  }

  drawTimerFrame(x, y, w, h, strokeColor, alpha) {
    this.timerBg.clear();
    this.timerBg.fillStyle(0x071429, 0.86);
    this.timerBg.fillRoundedRect(x, y, w, h, 16);
    this.timerBg.lineStyle(2, strokeColor, alpha);
    this.timerBg.strokeRoundedRect(x, y, w, h, 16);
  }

  getTopExclusionY() {
    return this.topExclusionY || 92;
  }

  getSoundIcon() {
    return this.scene.registry.get('audioManager')?.isMuted() ? '🔇' : '🔊';
  }

  refreshSoundIcon() {
    this.soundBtn.label.setText(this.getSoundIcon());
  }

  createIconButton(x, y, radius, text, onClick) {
    const s = this.scene;
    const bg = s.add.circle(x, y, radius, 0x071429, 0.88)
      .setStrokeStyle(2, 0xffd166, 0.72)
      .setInteractive({ useHandCursor: true });

    const label = s.add.text(x, y, text, {
      fontFamily: 'Segoe UI Emoji, Apple Color Emoji, sans-serif',
      fontSize: '20px',
      color: '#ffffff'
    }).setOrigin(0.5);

    bg.on('pointerover', () => {
      bg.setFillStyle(0x1d3557, 0.96);
      s.tweens.killTweensOf([bg, label]);
      s.tweens.add({ targets: [bg, label], scale: 1.08, duration: 90 });
    });
    bg.on('pointerout', () => {
      bg.setFillStyle(0x071429, 0.88);
      s.tweens.killTweensOf([bg, label]);
      s.tweens.add({ targets: [bg, label], scale: 1, duration: 90 });
    });
    bg.on('pointerdown', (pointer, lx, ly, event) => {
      event?.stopPropagation();
      s.tweens.killTweensOf([bg, label]);
      s.tweens.add({ targets: [bg, label], scale: 0.92, duration: 65, yoyo: true });
      onClick();
    });

    return { bg, label };
  }

  buildPowerUpPanel() {
    const s = this.scene;
    this.powerUpContainer = s.add.container(14, this.powerUpStartY).setDepth(100);

    Object.entries(POWERUP_CONFIG).forEach(([type, cfg]) => {
      const row = s.add.container(0, 0).setVisible(false);
      const bg = s.add.graphics();
      bg.fillStyle(0x071429, 0.82);
      bg.fillRoundedRect(0, 0, 206, 36, 10);
      bg.lineStyle(1.5, cfg.color, 0.8);
      bg.strokeRoundedRect(0, 0, 206, 36, 10);

      const icon = s.add.image(18, 18, cfg.key).setScale(0.42);
      const label = s.add.text(38, 5, cfg.label, {
        fontFamily: 'Nunito, sans-serif',
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#ffffff'
      });

      const barBg = s.add.rectangle(38, 25, 150, 6, 0x1e293b).setOrigin(0, 0.5);
      const barFill = s.add.rectangle(38, 25, 150, 6, cfg.color).setOrigin(0, 0.5);
      const secText = s.add.text(194, 5, '0s', {
        fontFamily: 'Nunito, sans-serif',
        fontSize: '12px',
        fontStyle: 'bold',
        color: cfg.hex
      }).setOrigin(1, 0);

      row.add([bg, icon, label, barBg, barFill, secText]);
      this.powerUpContainer.add(row);
      this.powerUpRows.set(type, { row, barFill, secText, lastSec: -1 });
    });
  }

  buildZoneBanner() {
    const s = this.scene;
    const w = s.scale.width;
    this.bannerContainer = s.add.container(w / 2, this.powerUpStartY + 34).setDepth(110).setAlpha(0);

    const bw = Math.min(400, w - 40);
    const bg = s.add.graphics();
    bg.fillStyle(0x9b0d1e, 0.92);
    bg.fillRoundedRect(-bw / 2, -22, bw, 44, 22);
    bg.lineStyle(2, 0xffd166, 0.95);
    bg.strokeRoundedRect(-bw / 2, -22, bw, 44, 22);

    this.bannerText = s.add.text(0, 0, '', {
      fontFamily: 'Fredoka, sans-serif',
      fontSize: '20px',
      fontStyle: 'bold',
      color: '#ffd166'
    }).setOrigin(0.5);

    this.bannerContainer.add([bg, this.bannerText]);
  }

  showZoneBanner(zoneName) {
    this.bannerText.setText(`✨ ${zoneName} ✨`);
    this.scene.tweens.killTweensOf(this.bannerContainer);
    this.bannerContainer.setAlpha(0).setScale(0.88);
    this.scene.tweens.add({
      targets: this.bannerContainer,
      alpha: 1,
      scale: 1,
      duration: 280,
      ease: 'Back.easeOut',
      hold: 1900,
      yoyo: true
    });
  }

  destroy() {
    const tweens = this.scene?.tweens;
    if (tweens) {
      tweens.killTweensOf(this.timerText);
      tweens.killTweensOf(this.scoreText);
      tweens.killTweensOf(this.giftsText);
      tweens.killTweensOf(this.bannerContainer);
      for (const h of this.hearts || []) tweens.killTweensOf(h);
    }
    this.container?.destroy();
    this.powerUpContainer?.destroy();
    this.bannerContainer?.destroy();
  }

  update({ score, highScore = 0, gifts, lives, timeSeconds, zoneName, multiplier, activePowerUps }) {
    if (score !== this.lastScore) {
      this.scoreText.setText(score.toLocaleString());
      if (this.lastScore >= 0 && score > this.lastScore) {
        this.scene.tweens.killTweensOf(this.scoreText);
        this.scoreText.setScale(1.16);
        this.scene.tweens.add({ targets: this.scoreText, scale: 1, duration: 180, ease: 'Back.easeOut' });
      }
      this.lastScore = score;
    }

    if (highScore !== this.lastHighScore) {
      this.lastHighScore = highScore;
      this.bestScoreText.setText(`BEST ${highScore.toLocaleString()}`);
    }

    if (gifts !== this.lastGifts) {
      this.giftsText.setText(String(gifts));
      if (this.lastGifts >= 0 && gifts > this.lastGifts) {
        this.scene.tweens.killTweensOf(this.giftsText);
        this.giftsText.setScale(1.18);
        this.scene.tweens.add({ targets: this.giftsText, scale: 1, duration: 180, ease: 'Back.easeOut' });
      }
      this.lastGifts = gifts;
    }

    if (zoneName !== this.lastZoneName) {
      this.lastZoneName = zoneName;
      this.zoneText.setText(zoneName);
    }

    const multVisible = multiplier > 1;
    if (multVisible !== (this.lastMultiplier > 1)) {
      this.lastMultiplier = multiplier;
      this.multiplierBadge.setVisible(multVisible);
    }

    const clampedSec = Math.max(0, timeSeconds);
    const totalSecsInt = Math.floor(clampedSec);
    if (totalSecsInt !== this.lastTimeInt) {
      this.lastTimeInt = totalSecsInt;
      const mins = Math.floor(totalSecsInt / 60);
      const secs = totalSecsInt % 60;
      this.timerText.setText(`${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`);
    }

    const bucket = clampedSec <= 12 ? 'danger' : clampedSec <= 25 ? 'warn' : 'normal';
    if (bucket !== this.lastTimerBucket) {
      this.lastTimerBucket = bucket;
      const { x, y, w, h } = this.timerFrameGeom;
      if (bucket === 'danger') {
        this.timerText.setColor('#ff4d6d');
        this.drawTimerFrame(x, y, w, h, 0xff4d6d, 0.92);
        if (!this.lowTimeAlertActive) {
          this.lowTimeAlertActive = true;
          this.scene.tweens.add({
            targets: this.timerText,
            scale: 1.12,
            duration: 320,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
          });
        }
      } else if (bucket === 'warn') {
        this.timerText.setColor('#ffd166');
        this.drawTimerFrame(x, y, w, h, 0xffd166, 0.68);
        if (this.lowTimeAlertActive) {
          this.lowTimeAlertActive = false;
          this.scene.tweens.killTweensOf(this.timerText);
          this.timerText.setScale(1);
        }
      } else {
        this.timerText.setColor('#ffffff');
        this.drawTimerFrame(x, y, w, h, 0xf8fafc, 0.35);
        if (this.lowTimeAlertActive) {
          this.lowTimeAlertActive = false;
          this.scene.tweens.killTweensOf(this.timerText);
          this.timerText.setScale(1);
        }
      }
    }

    if (lives !== this.lastLives) {
      for (let i = 0; i < this.hearts.length; i++) {
        const heart = this.hearts[i];
        const filled = i < lives;
        heart.setTexture(filled ? 'ui-heart' : 'ui-heart-empty');
        if (lives < this.lastLives && i === lives) {
          const baseScale = heart._baseScale || 0.84;
          this.scene.tweens.killTweensOf(heart);
          heart.setScale(baseScale * 1.32);
          this.scene.tweens.add({ targets: heart, scale: baseScale, duration: 240, ease: 'Back.easeOut' });
        }
      }
      this.lastLives = lives;
    }

    let rowIdx = 0;
    for (const [type, ui] of this.powerUpRows.entries()) {
      let info = null;
      for (let i = 0; i < activePowerUps.length; i++) {
        if (activePowerUps[i].type === type) {
          info = activePowerUps[i];
          break;
        }
      }
      if (info) {
        if (!ui.row.visible) ui.row.setVisible(true);
        ui.row.y = rowIdx * 42;
        ui.barFill.width = Math.max(4, 150 * info.ratio);
        const secVal = Math.ceil(info.remainingMs / 1000);
        if (secVal !== ui.lastSec) {
          ui.lastSec = secVal;
          ui.secText.setText(`${secVal}s`);
        }
        rowIdx += 1;
      } else if (ui.row.visible) {
        ui.row.setVisible(false);
        ui.lastSec = -1;
      }
    }
  }
}
