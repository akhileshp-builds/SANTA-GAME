import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT, GROUND_Y } from '../config/gameConfig.js';

/**
 * Shared festive winter environment: rich twilight-sapphire night sky,
 * animated swaying aurora borealis ribbons, twinkling stars, glowing moon,
 * distant flying sleigh silhouette, parallax mountains & cozy village forest,
 * sculpted snowy ground with candy-cane markers, string lights, and snowfall.
 */
export default class WinterBackdrop {
  constructor(scene, options = {}) {
    this.scene = scene;
    this.showLights = options.showLights ?? false;
    this.stars = [];
    this.snowflakes = [];
    this.lightBulbs = [];
    this.auroraBands = [];

    this.createSkyAndAurora();
    this.createStars();
    this.createMoon();
    this.createDistantSleigh();
    this.createParallaxLayers();
    this.createSnowGround();
    this.createSnowfall(options.snowCount ?? 70);

    if (this.showLights) {
      this.createStringLights();
    }
  }

  createSkyAndAurora() {
    const s = this.scene;
    const sky = s.add.graphics().setDepth(0);
    sky.fillGradientStyle(0x060d20, 0x060d20, 0x1a3b68, 0x245085, 1);
    sky.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    // Subtle warm horizon glow above the mountains
    const horizon = s.add.graphics().setDepth(1);
    horizon.fillGradientStyle(0x1a3b68, 0x1a3b68, 0x3b82f6, 0x2dd4bf, 0.16);
    horizon.fillRect(0, GROUND_Y - 290, GAME_WIDTH, 290);

    // Animated multi-tone Aurora Borealis ribbons
    const bands = [
      { x: 310, y: 135, w: 660, h: 130, color: 0x34d399, alpha: 0.14, phase: 0 },
      { x: 790, y: 115, w: 700, h: 120, color: 0x38bdf8, alpha: 0.12, phase: 1.4 },
      { x: 560, y: 165, w: 580, h: 95, color: 0xc084fc, alpha: 0.09, phase: 2.8 }
    ];

    for (const b of bands) {
      const band = s.add.ellipse(b.x, b.y, b.w, b.h, b.color, b.alpha).setDepth(1);
      band._baseY = b.y;
      band._baseAlpha = b.alpha;
      band._phase = b.phase;
      this.auroraBands.push(band);
    }
  }

  createStars() {
    const s = this.scene;
    for (let i = 0; i < 65; i++) {
      const x = Phaser.Math.Between(16, GAME_WIDTH - 16);
      const y = Phaser.Math.Between(16, GROUND_Y - 210);
      const isSparkle = i % 7 === 0;
      const star = s.add.circle(
        x,
        y,
        isSparkle ? Phaser.Math.FloatBetween(2.0, 3.0) : Phaser.Math.FloatBetween(1.0, 2.2),
        i % 5 === 0 ? 0xfef08a : 0xf8fafc,
        Phaser.Math.FloatBetween(0.4, 0.98)
      ).setDepth(2);
      star._phase = Phaser.Math.FloatBetween(0, Math.PI * 2);
      star._speed = Phaser.Math.FloatBetween(0.0025, 0.006);
      this.stars.push(star);
    }
  }

  createMoon() {
    const s = this.scene;
    const moonX = GAME_WIDTH - 180;
    const moonY = 124;
    s.add.circle(moonX, moonY, 96, 0xfef3c7, 0.07).setDepth(2);
    s.add.circle(moonX, moonY, 66, 0xfef08a, 0.14).setDepth(2);
    s.add.circle(moonX, moonY, 44, 0xfef9c3, 0.96).setDepth(3);
    s.add.circle(moonX - 13, moonY - 9, 8, 0xfde047, 0.4).setDepth(3);
    s.add.circle(moonX + 14, moonY + 11, 5, 0xfde047, 0.35).setDepth(3);
  }

  createDistantSleigh() {
    const s = this.scene;
    const sleigh = s.add.graphics().setDepth(3);
    sleigh.fillStyle(0x0b192e, 0.55);
    // Tiny silhouette of sleigh + 2 reindeer gliding across high sky
    sleigh.fillRoundedRect(0, 12, 26, 10, 4);
    sleigh.fillRect(4, 22, 18, 2);
    sleigh.fillCircle(40, 14, 4);
    sleigh.fillCircle(45, 9, 2.5);
    sleigh.fillCircle(58, 12, 4);
    sleigh.fillCircle(63, 7, 2.5);
    sleigh.lineStyle(1, 0xfef08a, 0.35);
    sleigh.lineBetween(24, 15, 58, 12);

    this.distantSleigh = sleigh;
    this.distantSleigh.setPosition(-120, 96);
  }

  createParallaxLayers() {
    const s = this.scene;
    this.mountains = s.add.tileSprite(0, GROUND_Y - 248, GAME_WIDTH, 260, 'bg-mountains')
      .setOrigin(0, 0)
      .setDepth(4)
      .setAlpha(0.92);

    this.forest = s.add.tileSprite(0, GROUND_Y - 182, GAME_WIDTH, 190, 'bg-forest')
      .setOrigin(0, 0)
      .setDepth(6);
  }

  createSnowGround() {
    const s = this.scene;
    const ground = s.add.graphics().setDepth(10);
    // Crisp cool-blue to frosty-slate snow depth
    ground.fillGradientStyle(0xf1f5f9, 0xf1f5f9, 0x93c5fd, 0x64748b, 1);
    ground.fillRect(0, GROUND_Y, GAME_WIDTH, GAME_HEIGHT - GROUND_Y);

    // Bright moonlit snow crest
    ground.fillStyle(0xffffff, 1);
    ground.fillRect(0, GROUND_Y, GAME_WIDTH, 13);
    ground.fillStyle(0xbae6fd, 0.78);
    ground.fillRect(0, GROUND_Y + 13, GAME_WIDTH, 7);

    // Scrolling snowdrifts & festive candy-cane markers
    const texKey = 'snow-track-tile-v2';
    if (!s.textures.exists(texKey)) {
      const rt = s.add.graphics();
      rt.fillStyle(0xffffff, 0.65);
      rt.fillEllipse(55, 28, 66, 12);
      rt.fillEllipse(215, 48, 78, 13);
      rt.fillStyle(0xbae6fd, 0.55);
      rt.fillEllipse(135, 36, 48, 9);
      rt.fillEllipse(345, 30, 58, 10);
      // Small candy-cane post accent
      rt.fillStyle(0xef233c, 0.85);
      rt.fillRoundedRect(410, 4, 7, 26, 3);
      rt.fillStyle(0xffffff, 0.9);
      rt.fillRect(410, 9, 7, 4);
      rt.fillRect(410, 18, 7, 4);
      rt.generateTexture(texKey, 480, 74);
      rt.destroy();
    }

    this.snowTrack = s.add.tileSprite(0, GROUND_Y + 14, GAME_WIDTH, 74, texKey)
      .setOrigin(0, 0)
      .setDepth(11);
  }

  createSnowfall(count) {
    const s = this.scene;
    for (let i = 0; i < count; i++) {
      const flake = s.add.circle(
        Phaser.Math.Between(0, GAME_WIDTH),
        Phaser.Math.Between(0, GAME_HEIGHT),
        Phaser.Math.FloatBetween(1.6, 4.2),
        0xffffff,
        Phaser.Math.FloatBetween(0.38, 0.9)
      ).setDepth(i % 3 === 0 ? 90 : 8);

      flake._vy = Phaser.Math.FloatBetween(38, 105);
      flake._vx = Phaser.Math.FloatBetween(-28, -8);
      flake._sway = Phaser.Math.FloatBetween(0, Math.PI * 2);
      this.snowflakes.push(flake);
    }
  }

  createStringLights() {
    const s = this.scene;
    const wire = s.add.graphics().setDepth(95);
    wire.lineStyle(2.5, 0x0f172a, 0.9);

    const palette = [0xff4757, 0xfde047, 0x34d399, 0x38bdf8];
    const spacing = 58;
    wire.beginPath();
    wire.moveTo(0, 10);
    for (let x = 0; x <= GAME_WIDTH + spacing; x += spacing) {
      const sag = Math.sin((x / GAME_WIDTH) * Math.PI * 6) * 10 + 18;
      wire.lineTo(x, sag);

      if (x > 0 && x < GAME_WIDTH) {
        const color = palette[(x / spacing) % palette.length];
        const glow = s.add.circle(x, sag + 8, 15, color, 0.28).setDepth(95);
        const bulb = s.add.circle(x, sag + 8, 5.5, color, 0.98).setDepth(96);
        this.lightBulbs.push({ glow, bulb, index: x / spacing });
      }
    }
    wire.strokePath();
  }

  update(deltaMs, timeMs, scrollSpeed = 120) {
    const dt = deltaMs / 1000;

    this.mountains.tilePositionX += scrollSpeed * 0.12 * dt;
    this.forest.tilePositionX += scrollSpeed * 0.34 * dt;
    this.snowTrack.tilePositionX += scrollSpeed * dt;

    for (const band of this.auroraBands) {
      band.y = band._baseY + Math.sin(timeMs * 0.0008 + band._phase) * 12;
      band.alpha = band._baseAlpha + Math.sin(timeMs * 0.0013 + band._phase) * 0.04;
    }

    if (this.distantSleigh) {
      this.distantSleigh.x += 26 * dt;
      this.distantSleigh.y = 92 + Math.sin(timeMs * 0.0018) * 10;
      if (this.distantSleigh.x > GAME_WIDTH + 100) {
        this.distantSleigh.x = -140;
      }
    }

    for (const star of this.stars) {
      star.alpha = 0.45 + Math.sin(timeMs * star._speed + star._phase) * 0.45;
    }

    for (const flake of this.snowflakes) {
      flake.y += flake._vy * dt;
      flake.x += (flake._vx - scrollSpeed * 0.14 + Math.sin(timeMs * 0.002 + flake._sway) * 18) * dt;

      if (flake.y > GAME_HEIGHT + 8) {
        flake.y = -8;
        flake.x = Phaser.Math.Between(0, GAME_WIDTH + 120);
      }
      if (flake.x < -12) {
        flake.x = GAME_WIDTH + 10;
      }
    }

    for (const b of this.lightBulbs) {
      const pulse = 0.55 + Math.sin(timeMs * 0.005 + b.index * 0.9) * 0.45;
      b.glow.setAlpha(0.16 + pulse * 0.25);
      b.bulb.setAlpha(0.68 + pulse * 0.32);
    }
  }
}
