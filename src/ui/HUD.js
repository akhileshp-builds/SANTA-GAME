import { GAMEPLAY, POWERUP_CONFIG } from '../config/gameConfig.js';

/**
 * Responsive HUD supporting both narrow portrait phones (2-row header)
 * and widescreen landscape/desktop (single-row header), plus multi-touch pads.
 */
export default class HUD {
  constructor(scene, callbacks) {
    this.scene = scene;
    this.callbacks = callbacks;
    this.container = scene.add.container(0, 0).setDepth(100);
    this.powerUpRows = new Map();
    this.touchState = { left: false, right: false, slide: false };

    this.buildTopBar();
    this.buildPowerUpPanel();
    this.buildTouchControls();
    this.buildZoneBanner();
  }

  buildTopBar() {
    const s = this.scene;
    const w = s.scale.width;
    const isNarrow = w < 960;

    if (isNarrow) {
      // Portrait / Narrow 2-row layout (fits 640px width cleanly with zero overlap)
      const scoreBg = s.add.graphics();
      scoreBg.fillStyle(0x0b192e, 0.8);
      scoreBg.fillRoundedRect(14, 14, 210, 62, 14);
      scoreBg.lineStyle(2, 0xffd166, 0.55);
      scoreBg.strokeRoundedRect(14, 14, 210, 62, 14);

      const scoreLabel = s.add.text(28, 20, 'SCORE', {
        fontFamily: 'Nunito, sans-serif',
        fontSize: '11px',
        fontStyle: 'bold',
        color: '#bae6fd'
      });
      this.scoreText = s.add.text(28, 35, '0', {
        fontFamily: 'Fredoka, sans-serif',
        fontSize: '26px',
        fontStyle: 'bold',
        color: '#ffd166'
      });
      this.multiplierBadge = s.add.text(170, 38, '2X', {
        fontFamily: 'Fredoka, sans-serif',
        fontSize: '16px',
        fontStyle: 'bold',
        color: '#ffffff',
        backgroundColor: '#10b981',
        padding: { x: 7, y: 2 }
      }).setVisible(false);

      // Center Timer
      const timerBg = s.add.graphics();
      timerBg.fillStyle(0x0b192e, 0.84);
      timerBg.fillRoundedRect(w / 2 - 84, 14, 168, 62, 14);
      timerBg.lineStyle(2, 0xf8fafc, 0.35);
      timerBg.strokeRoundedRect(w / 2 - 84, 14, 168, 62, 14);

      this.timerText = s.add.text(w / 2, 34, '01:00', {
        fontFamily: 'Fredoka, sans-serif',
        fontSize: '27px',
        fontStyle: 'bold',
        color: '#ffffff'
      }).setOrigin(0.5);
      this.zoneText = s.add.text(w / 2, 59, 'North Pole', {
        fontFamily: 'Nunito, sans-serif',
        fontSize: '11px',
        fontStyle: 'bold',
        color: '#93c5fd'
      }).setOrigin(0.5);

      // Top-Right Action Buttons
      this.touchToggleBtn = this.createIconButton(w - 154, 45, '🎮', () => this.toggleTouchControls());
      this.soundBtn = this.createIconButton(w - 96, 45, this.getSoundIcon(), () => this.callbacks.onToggleSound());
      this.pauseBtn = this.createIconButton(w - 38, 45, '⏸', () => this.callbacks.onTogglePause());

      // Row 2: Gifts (left) & Lives (right)
      const giftBg = s.add.graphics();
      giftBg.fillStyle(0x0b192e, 0.78);
      giftBg.fillRoundedRect(14, 84, 148, 46, 12);
      giftBg.lineStyle(1.5, 0x2ec4b6, 0.55);
      giftBg.strokeRoundedRect(14, 84, 148, 46, 12);
      const giftIcon = s.add.image(38, 107, 'gift-red').setScale(0.45);
      const giftLabel = s.add.text(60, 90, 'GIFTS', {
        fontFamily: 'Nunito, sans-serif',
        fontSize: '10px',
        fontStyle: 'bold',
        color: '#bae6fd'
      });
      this.giftsText = s.add.text(60, 103, '0', {
        fontFamily: 'Fredoka, sans-serif',
        fontSize: '20px',
        fontStyle: 'bold',
        color: '#ffffff'
      });

      const livesBg = s.add.graphics();
      livesBg.fillStyle(0x0b192e, 0.78);
      livesBg.fillRoundedRect(w - 166, 84, 152, 46, 12);
      livesBg.lineStyle(1.5, 0xef233c, 0.55);
      livesBg.strokeRoundedRect(w - 166, 84, 152, 46, 12);

      this.hearts = [];
      for (let i = 0; i < GAMEPLAY.MAX_LIVES; i++) {
        const h = s.add.image(w - 134 + i * 44, 107, 'ui-heart').setScale(0.88);
        this.hearts.push(h);
      }

      this.container.add([
        scoreBg, scoreLabel, this.scoreText, this.multiplierBadge,
        timerBg, this.timerText, this.zoneText,
        this.touchToggleBtn.bg, this.touchToggleBtn.label,
        this.soundBtn.bg, this.soundBtn.label,
        this.pauseBtn.bg, this.pauseBtn.label,
        giftBg, giftIcon, giftLabel, this.giftsText,
        livesBg, ...this.hearts
      ]);
      this.powerUpStartY = 142;
      return;
    }

    // Wide / Landscape single-row layout
    const scoreBg = s.add.graphics();
    scoreBg.fillStyle(0x0b192e, 0.78);
    scoreBg.fillRoundedRect(20, 16, 238, 68, 16);
    scoreBg.lineStyle(2, 0xffd166, 0.55);
    scoreBg.strokeRoundedRect(20, 16, 238, 68, 16);

    const scoreLabel = s.add.text(36, 24, 'SCORE', {
      fontFamily: 'Nunito, sans-serif',
      fontSize: '13px',
      fontStyle: 'bold',
      color: '#bae6fd'
    });
    this.scoreText = s.add.text(36, 42, '0', {
      fontFamily: 'Fredoka, sans-serif',
      fontSize: '28px',
      fontStyle: 'bold',
      color: '#ffd166'
    });
    this.multiplierBadge = s.add.text(196, 44, '2X', {
      fontFamily: 'Fredoka, sans-serif',
      fontSize: '18px',
      fontStyle: 'bold',
      color: '#ffffff',
      backgroundColor: '#10b981',
      padding: { x: 8, y: 3 }
    }).setVisible(false);

    const giftBg = s.add.graphics();
    giftBg.fillStyle(0x0b192e, 0.78);
    giftBg.fillRoundedRect(272, 16, 152, 68, 16);
    giftBg.lineStyle(2, 0x2ec4b6, 0.55);
    giftBg.strokeRoundedRect(272, 16, 152, 68, 16);

    const giftIcon = s.add.image(300, 50, 'gift-red').setScale(0.56);
    const giftLabel = s.add.text(326, 24, 'GIFTS', {
      fontFamily: 'Nunito, sans-serif',
      fontSize: '13px',
      fontStyle: 'bold',
      color: '#bae6fd'
    });
    this.giftsText = s.add.text(326, 42, '0', {
      fontFamily: 'Fredoka, sans-serif',
      fontSize: '26px',
      fontStyle: 'bold',
      color: '#ffffff'
    });

    const timerBg = s.add.graphics();
    timerBg.fillStyle(0x0b192e, 0.82);
    timerBg.fillRoundedRect(w / 2 - 125, 16, 250, 68, 16);
    timerBg.lineStyle(2, 0xf8fafc, 0.35);
    timerBg.strokeRoundedRect(w / 2 - 125, 16, 250, 68, 16);

    this.timerText = s.add.text(w / 2, 39, '01:00', {
      fontFamily: 'Fredoka, sans-serif',
      fontSize: '30px',
      fontStyle: 'bold',
      color: '#ffffff'
    }).setOrigin(0.5);

    this.zoneText = s.add.text(w / 2, 68, 'North Pole Outskirts', {
      fontFamily: 'Nunito, sans-serif',
      fontSize: '13px',
      fontStyle: 'bold',
      color: '#93c5fd'
    }).setOrigin(0.5);

    const livesBg = s.add.graphics();
    livesBg.fillStyle(0x0b192e, 0.78);
    livesBg.fillRoundedRect(w - 382, 16, 166, 68, 16);
    livesBg.lineStyle(2, 0xef233c, 0.55);
    livesBg.strokeRoundedRect(w - 382, 16, 166, 68, 16);

    const livesLabel = s.add.text(w - 299, 24, 'LIVES', {
      fontFamily: 'Nunito, sans-serif',
      fontSize: '12px',
      fontStyle: 'bold',
      color: '#fecdd3'
    }).setOrigin(0.5, 0);

    this.hearts = [];
    for (let i = 0; i < GAMEPLAY.MAX_LIVES; i++) {
      const h = s.add.image(w - 343 + i * 44, 58, 'ui-heart').setScale(0.95);
      this.hearts.push(h);
    }

    this.touchToggleBtn = this.createIconButton(w - 176, 50, '🎮', () => this.toggleTouchControls());
    this.soundBtn = this.createIconButton(w - 114, 50, this.getSoundIcon(), () => this.callbacks.onToggleSound());
    this.pauseBtn = this.createIconButton(w - 52, 50, '⏸', () => this.callbacks.onTogglePause());

    this.container.add([
      scoreBg, scoreLabel, this.scoreText, this.multiplierBadge,
      giftBg, giftIcon, giftLabel, this.giftsText,
      timerBg, this.timerText, this.zoneText,
      livesBg, livesLabel, ...this.hearts,
      this.touchToggleBtn.bg, this.touchToggleBtn.label,
      this.soundBtn.bg, this.soundBtn.label,
      this.pauseBtn.bg, this.pauseBtn.label
    ]);
    this.powerUpStartY = 96;
  }

  getSoundIcon() {
    return this.scene.registry.get('audioManager')?.isMuted() ? '🔇' : '🔊';
  }

  refreshSoundIcon() {
    this.soundBtn.label.setText(this.getSoundIcon());
  }

  createIconButton(x, y, text, onClick) {
    const s = this.scene;
    const bg = s.add.circle(x, y, 24, 0x0b192e, 0.85)
      .setStrokeStyle(2, 0xffd166, 0.65)
      .setInteractive({ useHandCursor: true });

    const label = s.add.text(x, y, text, {
      fontFamily: 'Segoe UI Emoji, Apple Color Emoji, sans-serif',
      fontSize: '20px',
      color: '#ffffff'
    }).setOrigin(0.5);

    bg.on('pointerover', () => {
      bg.setFillStyle(0x1d3557, 0.95);
      s.tweens.add({ targets: [bg, label], scale: 1.08, duration: 90 });
    });
    bg.on('pointerout', () => {
      bg.setFillStyle(0x0b192e, 0.85);
      s.tweens.add({ targets: [bg, label], scale: 1, duration: 90 });
    });
    bg.on('pointerdown', (pointer, lx, ly, event) => {
      event?.stopPropagation();
      onClick();
    });

    return { bg, label };
  }

  buildPowerUpPanel() {
    const s = this.scene;
    this.powerUpContainer = s.add.container(16, this.powerUpStartY).setDepth(100);

    Object.entries(POWERUP_CONFIG).forEach(([type, cfg]) => {
      const row = s.add.container(0, 0).setVisible(false);
      const bg = s.add.graphics();
      bg.fillStyle(0x0b192e, 0.78);
      bg.fillRoundedRect(0, 0, 200, 36, 10);
      bg.lineStyle(1.5, cfg.color, 0.75);
      bg.strokeRoundedRect(0, 0, 200, 36, 10);

      const icon = s.add.image(18, 18, cfg.key).setScale(0.42);
      const label = s.add.text(38, 5, cfg.label, {
        fontFamily: 'Nunito, sans-serif',
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#ffffff'
      });

      const barBg = s.add.rectangle(38, 25, 146, 6, 0x1e293b).setOrigin(0, 0.5);
      const barFill = s.add.rectangle(38, 25, 146, 6, cfg.color).setOrigin(0, 0.5);
      const secText = s.add.text(188, 5, '0s', {
        fontFamily: 'Nunito, sans-serif',
        fontSize: '12px',
        fontStyle: 'bold',
        color: cfg.hex
      }).setOrigin(1, 0);

      row.add([bg, icon, label, barBg, barFill, secText]);
      this.powerUpContainer.add(row);
      this.powerUpRows.set(type, { row, barFill, secText });
    });
  }

  buildZoneBanner() {
    const s = this.scene;
    const w = s.scale.width;
    this.bannerContainer = s.add.container(w / 2, this.powerUpStartY + 52).setDepth(110).setAlpha(0);

    const bw = Math.min(400, w - 40);
    const bg = s.add.graphics();
    bg.fillStyle(0x9b0d1e, 0.88);
    bg.fillRoundedRect(-bw / 2, -22, bw, 44, 22);
    bg.lineStyle(2, 0xffd166, 0.9);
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

  buildTouchControls() {
    const s = this.scene;
    const w = s.scale.width;
    const h = s.scale.height;

    const hasTouch =
      s.sys.game.device.input.touch ||
      'ontouchstart' in window ||
      (navigator.maxTouchPoints || 0) > 0 ||
      window.innerWidth <= 1024;

    this.touchControlsVisible = hasTouch;
    this.touchContainer = s.add.container(0, 0).setDepth(105).setVisible(this.touchControlsVisible);
    this.activePadPointers = new Map();

    const makePadBtn = (x, y, iconStr, subLabel, accentColor, onDown, onUp) => {
      const radius = 48;
      const circle = s.add.circle(x, y, radius, 0x0b192e, 0.72)
        .setStrokeStyle(3, accentColor, 0.88)
        .setInteractive();
      const txt = s.add.text(x, y - 6, iconStr, {
        fontFamily: 'Fredoka, sans-serif',
        fontSize: '26px',
        fontStyle: 'bold',
        color: '#ffffff'
      }).setOrigin(0.5);
      const sub = s.add.text(x, y + 20, subLabel, {
        fontFamily: 'Nunito, sans-serif',
        fontSize: '11px',
        fontStyle: 'bold',
        color: '#e2e8f0'
      }).setOrigin(0.5);

      const release = () => {
        circle.setFillStyle(0x0b192e, 0.72);
        circle.setScale(1);
        onUp?.();
      };

      circle.on('pointerdown', (pointer, lx, ly, event) => {
        event?.stopPropagation();
        this.activePadPointers.set(pointer.id, release);
        circle.setFillStyle(accentColor, 0.88);
        circle.setScale(0.94);
        onDown();
      });

      this.touchContainer.add([circle, txt, sub]);
    };

    const yPos = h - 76;
    makePadBtn(78, yPos, '◀', 'LEFT', 0x38bdf8, () => { this.touchState.left = true; }, () => { this.touchState.left = false; });
    makePadBtn(190, yPos, '▶', 'RIGHT', 0x38bdf8, () => { this.touchState.right = true; }, () => { this.touchState.right = false; });

    makePadBtn(w - 190, yPos, '▼', 'SLIDE', 0xffd166, () => { this.touchState.slide = true; }, () => { this.touchState.slide = false; });
    makePadBtn(w - 78, yPos, '▲', 'JUMP', 0xef233c, () => { this.callbacks.onTouchJump(); }, () => {});

    this.onGlobalPointerUp = (pointer) => {
      const releaseFn = this.activePadPointers.get(pointer.id);
      if (releaseFn) {
        releaseFn();
        this.activePadPointers.delete(pointer.id);
      }
    };
    s.input.on('pointerup', this.onGlobalPointerUp);
    s.input.on('pointercancel', this.onGlobalPointerUp);

    this.onTouchReveal = (pointer) => {
      if (!this.touchControlsVisible && pointer.wasTouch) {
        this.setTouchControlsVisible(true);
      }
    };
    s.input.on('pointerdown', this.onTouchReveal);
  }

  setTouchControlsVisible(visible) {
    this.touchControlsVisible = visible;
    this.touchContainer.setVisible(visible);
    if (!visible) {
      this.touchState.left = false;
      this.touchState.right = false;
      this.touchState.slide = false;
    }
  }

  toggleTouchControls() {
    this.setTouchControlsVisible(!this.touchControlsVisible);
  }

  destroy() {
    if (this.scene?.input) {
      this.scene.input.off('pointerup', this.onGlobalPointerUp);
      this.scene.input.off('pointercancel', this.onGlobalPointerUp);
      this.scene.input.off('pointerdown', this.onTouchReveal);
    }
    this.container?.destroy();
    this.powerUpContainer?.destroy();
    this.bannerContainer?.destroy();
    this.touchContainer?.destroy();
  }

  getTouchInput() {
    return this.touchState;
  }

  update({ score, gifts, lives, timeSeconds, zoneName, multiplier, activePowerUps }) {
    this.scoreText.setText(score.toLocaleString());
    this.giftsText.setText(String(gifts));
    this.zoneText.setText(zoneName);
    this.multiplierBadge.setVisible(multiplier > 1);

    const mins = Math.floor(Math.max(0, timeSeconds) / 60);
    const secs = Math.floor(Math.max(0, timeSeconds) % 60);
    this.timerText.setText(`${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`);

    if (timeSeconds <= 12) {
      this.timerText.setColor('#ff4d6d');
    } else if (timeSeconds <= 25) {
      this.timerText.setColor('#ffd166');
    } else {
      this.timerText.setColor('#ffffff');
    }

    for (let i = 0; i < this.hearts.length; i++) {
      this.hearts[i].setTexture(i < lives ? 'ui-heart' : 'ui-heart-empty');
    }

    const activeMap = new Map(activePowerUps.map((p) => [p.type, p]));
    let rowIdx = 0;
    for (const [type, ui] of this.powerUpRows.entries()) {
      const info = activeMap.get(type);
      if (info) {
        ui.row.setVisible(true);
        ui.row.y = rowIdx * 42;
        ui.barFill.width = Math.max(4, 146 * info.ratio);
        ui.secText.setText(`${Math.ceil(info.remainingMs / 1000)}s`);
        rowIdx += 1;
      } else {
        ui.row.setVisible(false);
      }
    }
  }
}
