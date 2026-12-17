import Phaser from 'phaser';
import { getGroundY } from '../config/gameConfig.js';

/**
 * Shared festive winter environment that dynamically adapts to any
 * screen width/height (portrait phone, landscape phone, tablet, or desktop).
 */
export default class WinterBackdrop {
  constructor(scene, options = {}) {
    this.scene = scene;
    this.showLights = options.showLights ?? false;
    this.width = scene.scale.width;
    this.height = scene.scale.height;
    this.groundY = getGroundY(this.height);

    this.stars = [];
    this.snowflakes = [];
    this.lightBulbs = [];
    this.auroraBands = [];
    this.objects = [];

    this.createSkyAndAurora();
    this.createStars();
    this.createMoon();
    this.createDistantSleigh();
    this.createParallaxLayers();
    this.createSnowGround();
    this.createSnowfall(options.snowCount ?? 75);

    if (this.showLights) {
      this.createStringLights();
    }
  }

  createSkyAndAurora() {
    const s = this.scene;
    const w = this.width;
    const h = this.height;
    const gy = this.groundY;

    const sky = s.add.graphics().setDepth(0);
    sky.fillGradientStyle(0x060d20, 0x060d20, 0x1a3b68, 0x245085, 1);
    sky.fillRect(0, 0, w, h);

    const horizon = s.add.graphics().setDepth(1);
    horizon.fillGradientStyle(0x1a3b68, 0x1a3b68, 0x3b82f6, 0x2dd4bf, 0.16);
    horizon.fillRect(0, Math.max(0, gy - 320), w, 320);
    this.objects.push(sky, horizon);

    const bands = [
      { x: w * 0.28, y: h * 0.18, w: w * 0.56, h: 130, color: 0x34d399, alpha: 0.14, phase: 0 },
      { x: w * 0.68, y: h * 0.15, w: w * 0.58, h: 120, color: 0x38bdf8, alpha: 0.12, phase: 1.4 },
      { x: w * 0.48, y: h * 0.23, w: w * 0.48, h: 95, color: 0xc084fc, alpha: 0.09, phase: 2.8 }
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
    const maxStarY = Math.max(120, this.groundY - 210);
    for (let i = 0; i < 65; i++) {
      const star = s.add.circle(
        Phaser.Math.Between(12, this.width - 12),
        Phaser.Math.Between(12, maxStarY),
        i % 7 === 0 ? Phaser.Math.FloatBetween(2.0, 3.0) : Phaser.Math.FloatBetween(1.0, 2.2),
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
    const moonX = Math.max(this.width * 0.78, this.width - 150);
    const moonY = Math.max(96, this.height * 0.15);
    this.objects.push(
      s.add.circle(moonX, moonY, 88, 0xfef3c7, 0.07).setDepth(2),
      s.add.circle(moonX, moonY, 60, 0xfef08a, 0.14).setDepth(2),
      s.add.circle(moonX, moonY, 40, 0xfef9c3, 0.96).setDepth(3),
      s.add.circle(moonX - 11, moonY - 8, 7, 0xfde047, 0.4).setDepth(3),
      s.add.circle(moonX + 12, moonY + 10, 4.5, 0xfde047, 0.35).setDepth(3)
    );
  }

  createDistantSleigh() {
    const s = this.scene;
    const sleigh = s.add.graphics().setDepth(3);
    sleigh.fillStyle(0x0b192e, 0.55);
    sleigh.fillRoundedRect(0, 12, 26, 10, 4);
    sleigh.fillRect(4, 22, 18, 2);
    sleigh.fillCircle(40, 14, 4);
    sleigh.fillCircle(45, 9, 2.5);
    sleigh.fillCircle(58, 12, 4);
    sleigh.fillCircle(63, 7, 2.5);
    sleigh.lineStyle(1, 0xfef08a, 0.35);
    sleigh.lineBetween(24, 15, 58, 12);

    this.distantSleigh = sleigh;
    this.distantSleigh.setPosition(-120, Math.max(76, this.height * 0.12));
  }

  createParallaxLayers() {
    const s = this.scene;
    this.mountains = s.add.tileSprite(0, this.groundY - 248, this.width, 260, 'bg-mountains')
      .setOrigin(0, 0)
      .setDepth(4)
      .setAlpha(0.92);

    this.forest = s.add.tileSprite(0, this.groundY - 182, this.width, 190, 'bg-forest')
      .setOrigin(0, 0)
      .setDepth(6);
  }

  createSnowGround() {
    const s = this.scene;
    const gy = this.groundY;
    const ground = s.add.graphics().setDepth(10);
    ground.fillGradientStyle(0xf1f5f9, 0xf1f5f9, 0x93c5fd, 0x64748b, 1);
    ground.fillRect(0, gy, this.width, this.height - gy);
    this.objects.push(ground);

    ground.fillStyle(0xffffff, 1);
    ground.fillRect(0, gy, this.width, 13);
    ground.fillStyle(0xbae6fd, 0.78);
    ground.fillRect(0, gy + 13, this.width, 7);

    const texKey = 'snow-track-tile-v2';
    if (!s.textures.exists(texKey)) {
      const rt = s.add.graphics();
      rt.fillStyle(0xffffff, 0.65);
      rt.fillEllipse(55, 28, 66, 12);
      rt.fillEllipse(215, 48, 78, 13);
      rt.fillStyle(0xbae6fd, 0.55);
      rt.fillEllipse(135, 36, 48, 9);
      rt.fillEllipse(345, 30, 58, 10);
      rt.fillStyle(0xef233c, 0.85);
      rt.fillRoundedRect(410, 4, 7, 26, 3);
      rt.fillStyle(0xffffff, 0.9);
      rt.fillRect(410, 9, 7, 4);
      rt.fillRect(410, 18, 7, 4);
      rt.generateTexture(texKey, 480, 74);
      rt.destroy();
    }

    this.snowTrack = s.add.tileSprite(0, gy + 14, this.width, 74, texKey)
      .setOrigin(0, 0)
      .setDepth(11);
  }

  createSnowfall(count) {
    const s = this.scene;
    for (let i = 0; i < count; i++) {
      const flake = s.add.circle(
        Phaser.Math.Between(0, this.width),
        Phaser.Math.Between(0, this.height),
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
    for (let x = 0; x <= this.width + spacing; x += spacing) {
      const sag = Math.sin((x / this.width) * Math.PI * 6) * 10 + 18;
      wire.lineTo(x, sag);

      if (x > 0 && x < this.width) {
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
      this.distantSleigh.y = Math.max(72, this.height * 0.12) + Math.sin(timeMs * 0.0018) * 10;
      if (this.distantSleigh.x > this.width + 100) {
        this.distantSleigh.x = -140;
      }
    }

    for (const star of this.stars) {
      star.alpha = 0.45 + Math.sin(timeMs * star._speed + star._phase) * 0.45;
    }

    for (const flake of this.snowflakes) {
      flake.y += flake._vy * dt;
      flake.x += (flake._vx - scrollSpeed * 0.14 + Math.sin(timeMs * 0.002 + flake._sway) * 18) * dt;

      if (flake.y > this.height + 8) {
        flake.y = -8;
        flake.x = Phaser.Math.Between(0, this.width + 120);
      }
      if (flake.x < -12) {
        flake.x = this.width + 10;
      }
    }

    for (const b of this.lightBulbs) {
      const pulse = 0.55 + Math.sin(timeMs * 0.005 + b.index * 0.9) * 0.45;
      b.glow.setAlpha(0.16 + pulse * 0.25);
      b.bulb.setAlpha(0.68 + pulse * 0.32);
    }
  }

  destroy() {
    for (const obj of this.objects) obj?.destroy();
    for (const b of this.auroraBands) b?.destroy();
    for (const st of this.stars) st?.destroy();
    for (const fl of this.snowflakes) fl?.destroy();
    for (const lb of this.lightBulbs) {
      lb.glow?.destroy();
      lb.bulb?.destroy();
    }
    this.distantSleigh?.destroy();
    this.mountains?.destroy();
    this.forest?.destroy();
    this.snowTrack?.destroy();
  }
}
