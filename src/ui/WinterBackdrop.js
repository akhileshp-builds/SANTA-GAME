import Phaser from 'phaser';
import { getGroundY } from '../config/gameConfig.js';

/**
 * Shared festive environment supporting the snowy North Pole ('winter')
 * and subterranean Earth's Core ('core') when traversing a Wormhole.
 */
export default class WinterBackdrop {
  constructor(scene, options = {}) {
    this.scene = scene;
    this.showLights = options.showLights ?? false;
    this.enableCore = options.enableCore ?? false;
    this.realm = options.initialRealm === 'core' ? 'core' : 'winter';
    this.width = scene.scale.width;
    this.height = scene.scale.height;
    this.groundY = getGroundY(this.height);

    // Winter collections
    this.stars = [];
    this.snowflakes = [];
    this.lightBulbs = [];
    this.auroraBands = [];
    this.winterObjects = [];

    // Earth's Core collections
    this.coreHeatBands = [];
    this.coreCrystals = [];
    this.embers = [];
    this.coreObjects = [];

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

    if (this.enableCore) {
      this.createEarthsCoreRealm(options.snowCount ?? 75);
      this.setRealm(this.realm);
    }
  }

  // -------------------------------------------------------------------------
  // Winter North Pole Realm
  // -------------------------------------------------------------------------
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
    this.winterObjects.push(sky, horizon);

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
      this.winterObjects.push(band);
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
      this.winterObjects.push(star);
    }
  }

  createMoon() {
    const s = this.scene;
    const moonX = Math.max(this.width * 0.78, this.width - 150);
    const moonY = Math.max(96, this.height * 0.15);
    this.winterObjects.push(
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
    this.winterObjects.push(sleigh);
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
    this.winterObjects.push(this.mountains, this.forest);
  }

  createSnowGround() {
    const s = this.scene;
    const gy = this.groundY;
    const ground = s.add.graphics().setDepth(10);
    ground.fillGradientStyle(0xf1f5f9, 0xf1f5f9, 0x93c5fd, 0x64748b, 1);
    ground.fillRect(0, gy, this.width, this.height - gy);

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
    this.winterObjects.push(ground, this.snowTrack);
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
      this.winterObjects.push(flake);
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
        this.winterObjects.push(glow, bulb);
      }
    }
    wire.strokePath();
    this.winterObjects.push(wire);
  }

  // -------------------------------------------------------------------------
  // Earth's Core Realm (Molten Cavern, Inner Core & Volcanic Embers)
  // -------------------------------------------------------------------------
  createEarthsCoreRealm(emberCount) {
    const s = this.scene;
    const w = this.width;
    const h = this.height;
    const gy = this.groundY;

    // 1. Deep subterranean cavern sky + geothermal magma horizon
    const coreSky = s.add.graphics().setDepth(0);
    coreSky.fillGradientStyle(0x110308, 0x110308, 0x450a0a, 0x7c1d10, 1);
    coreSky.fillRect(0, 0, w, h);

    const heatHorizon = s.add.graphics().setDepth(1);
    heatHorizon.fillGradientStyle(0x7c1d10, 0x7c1d10, 0xea580c, 0xfbbf24, 0.34);
    heatHorizon.fillRect(0, Math.max(0, gy - 260), w, 260);
    this.coreObjects.push(coreSky, heatHorizon);

    // Pulsing magma heat bands
    const heatBands = [
      { x: w * 0.3, y: gy - 165, w: w * 0.6, h: 120, color: 0xf97316, alpha: 0.16, phase: 0 },
      { x: w * 0.72, y: gy - 140, w: w * 0.56, h: 110, color: 0xfbbf24, alpha: 0.13, phase: 1.5 },
      { x: w * 0.5, y: gy - 220, w: w * 0.68, h: 95, color: 0xe11d48, alpha: 0.11, phase: 2.9 }
    ];
    for (const b of heatBands) {
      const band = s.add.ellipse(b.x, b.y, b.w, b.h, b.color, b.alpha).setDepth(1);
      band._baseY = b.y;
      band._baseAlpha = b.alpha;
      band._phase = b.phase;
      this.coreHeatBands.push(band);
      this.coreObjects.push(band);
    }

    // 2. Radiant Inner Earth Core sphere glowing in the cavern distance
    const coreX = Math.max(w * 0.74, w - 190);
    const coreY = Math.max(125, gy - 280);
    this.coreObjects.push(
      s.add.circle(coreX, coreY, 130, 0xdc2626, 0.12).setDepth(2),
      s.add.circle(coreX, coreY, 88, 0xf97316, 0.24).setDepth(2),
      s.add.circle(coreX, coreY, 56, 0xfbbf24, 0.92).setDepth(3),
      s.add.circle(coreX, coreY, 34, 0xfef9c3, 0.98).setDepth(3)
    );

    // 3. Distant glowing geothermal crystal shards embedded in the upper cavern
    for (let i = 0; i < 18; i++) {
      const cx = Phaser.Math.Between(30, w - 30);
      const cy = Phaser.Math.Between(24, Math.max(110, gy - 240));
      const color = i % 3 === 0 ? 0x38bdf8 : i % 2 === 0 ? 0xfbbf24 : 0xf43f5e;
      const crystal = s.add.polygon(cx, cy, [0, -10, 6, 0, 0, 10, -6, 0], color, 0.68).setDepth(2);
      crystal._phase = Phaser.Math.FloatBetween(0, Math.PI * 2);
      crystal._speed = Phaser.Math.FloatBetween(0.003, 0.007);
      this.coreCrystals.push(crystal);
      this.coreObjects.push(crystal);
    }

    // 4. Parallax volcanic strata & obsidian pillar textures
    const farTex = 'core-strata-far-v1';
    if (!s.textures.exists(farTex)) {
      const g = s.add.graphics();
      g.fillStyle(0x2a080d, 1);
      g.beginPath();
      g.moveTo(0, 260);
      g.lineTo(0, 130);
      g.lineTo(80, 68);
      g.lineTo(175, 135);
      g.lineTo(270, 52);
      g.lineTo(375, 128);
      g.lineTo(480, 74);
      g.lineTo(565, 140);
      g.lineTo(640, 95);
      g.lineTo(640, 260);
      g.closePath();
      g.fillPath();

      // Lava waterfalls & glowing magma veins
      g.fillStyle(0xf97316, 0.78);
      g.fillRect(266, 86, 9, 174);
      g.fillRect(476, 104, 7, 156);
      g.fillStyle(0xfef08a, 0.82);
      g.fillRect(269, 88, 3, 172);
      g.fillRect(478, 106, 2.5, 154);

      g.generateTexture(farTex, 640, 260);
      g.destroy();
    }

    const nearTex = 'core-pillars-near-v1';
    if (!s.textures.exists(nearTex)) {
      const g = s.add.graphics();
      // Jagged basalt spires along bottom & crystal formations
      g.fillStyle(0x17060a, 0.96);
      for (let x = 0; x < 640; x += 80) {
        const peak = 45 + ((x * 37) % 75);
        g.fillTriangle(x, 190, x + 40, peak, x + 80, 190);
      }
      // Glowing magma fissures + cyan/amber earth crystals
      g.lineStyle(2.5, 0xf97316, 0.8);
      g.lineBetween(118, 95, 124, 188);
      g.lineBetween(358, 72, 366, 188);
      g.lineBetween(518, 88, 524, 188);

      g.fillStyle(0x38bdf8, 0.85);
      g.fillTriangle(196, 172, 206, 128, 216, 172);
      g.fillStyle(0xfbbf24, 0.85);
      g.fillTriangle(436, 176, 444, 136, 452, 176);

      g.generateTexture(nearTex, 640, 190);
      g.destroy();
    }

    // Cavern ceiling stalactites silhouette
    const ceiling = s.add.graphics().setDepth(5);
    ceiling.fillStyle(0x140408, 0.95);
    ceiling.beginPath();
    ceiling.moveTo(0, 0);
    for (let x = 0; x <= w + 64; x += 64) {
      const drop = 26 + ((x * 23) % 34);
      ceiling.lineTo(x + 32, drop);
      ceiling.lineTo(x + 64, 8);
    }
    ceiling.lineTo(w, 0);
    ceiling.closePath();
    ceiling.fillPath();

    this.coreFar = s.add.tileSprite(0, gy - 250, w, 260, farTex)
      .setOrigin(0, 0)
      .setDepth(4);
    this.coreNear = s.add.tileSprite(0, gy - 182, w, 190, nearTex)
      .setOrigin(0, 0)
      .setDepth(6);
    this.coreObjects.push(ceiling, this.coreFar, this.coreNear);

    // 5. Molten Basalt Crust Ground + Glowing Magma Cracks
    const coreGround = s.add.graphics().setDepth(10);
    coreGround.fillGradientStyle(0x292524, 0x292524, 0x7c2d12, 0x450a0a, 1);
    coreGround.fillRect(0, gy, w, h - gy);
    coreGround.fillStyle(0xf97316, 0.95);
    coreGround.fillRect(0, gy, w, 8);
    coreGround.fillStyle(0xfef08a, 0.9);
    coreGround.fillRect(0, gy + 2, w, 3);
    coreGround.fillStyle(0x1c1917, 0.95);
    coreGround.fillRect(0, gy + 8, w, 10);

    const coreTrackTex = 'core-track-tile-v1';
    if (!s.textures.exists(coreTrackTex)) {
      const rt = s.add.graphics();
      rt.lineStyle(3, 0xf97316, 0.85);
      rt.lineBetween(24, 18, 95, 36);
      rt.lineBetween(95, 36, 148, 22);
      rt.lineBetween(240, 44, 330, 26);
      rt.lineBetween(330, 26, 390, 48);
      rt.lineStyle(1.5, 0xfef08a, 0.9);
      rt.lineBetween(28, 18, 95, 36);
      rt.lineBetween(244, 44, 330, 26);
      rt.fillStyle(0x44403c, 0.8);
      rt.fillEllipse(190, 42, 42, 12);
      rt.fillEllipse(435, 32, 48, 14);
      rt.generateTexture(coreTrackTex, 480, 74);
      rt.destroy();
    }

    this.coreTrack = s.add.tileSprite(0, gy + 14, w, 74, coreTrackTex)
      .setOrigin(0, 0)
      .setDepth(11);
    this.coreObjects.push(coreGround, this.coreTrack);

    // 6. Rising Volcanic Embers
    const emberPalette = [0xfef08a, 0xfb923c, 0xef4444];
    for (let i = 0; i < emberCount; i++) {
      const ember = s.add.circle(
        Phaser.Math.Between(0, w),
        Phaser.Math.Between(0, h),
        Phaser.Math.FloatBetween(1.6, 3.8),
        emberPalette[i % emberPalette.length],
        Phaser.Math.FloatBetween(0.45, 0.95)
      ).setDepth(i % 3 === 0 ? 90 : 8);

      ember._vy = Phaser.Math.FloatBetween(-95, -40);
      ember._vx = Phaser.Math.FloatBetween(-24, -6);
      ember._sway = Phaser.Math.FloatBetween(0, Math.PI * 2);
      this.embers.push(ember);
      this.coreObjects.push(ember);
    }
  }

  setRealm(realm) {
    this.realm = realm === 'core' ? 'core' : 'winter';
    const isCore = this.realm === 'core';
    for (const obj of this.winterObjects) obj?.setVisible(!isCore);
    for (const obj of this.coreObjects) obj?.setVisible(isCore);
  }

  update(deltaMs, timeMs, scrollSpeed = 120) {
    const dt = deltaMs / 1000;

    if (this.realm === 'core' && this.enableCore) {
      this.coreFar.tilePositionX += scrollSpeed * 0.14 * dt;
      this.coreNear.tilePositionX += scrollSpeed * 0.36 * dt;
      this.coreTrack.tilePositionX += scrollSpeed * dt;

      for (const band of this.coreHeatBands) {
        band.y = band._baseY + Math.sin(timeMs * 0.0012 + band._phase) * 10;
        band.alpha = band._baseAlpha + Math.sin(timeMs * 0.0018 + band._phase) * 0.05;
      }

      for (const cr of this.coreCrystals) {
        cr.alpha = 0.45 + Math.sin(timeMs * cr._speed + cr._phase) * 0.45;
      }

      for (const em of this.embers) {
        em.y += em._vy * dt;
        em.x += (em._vx - scrollSpeed * 0.16 + Math.sin(timeMs * 0.003 + em._sway) * 22) * dt;
        if (em.y < -8) {
          em.y = this.height + 8;
          em.x = Phaser.Math.Between(0, this.width + 120);
        }
        if (em.x < -12) {
          em.x = this.width + 10;
        }
      }
      return;
    }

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
    for (const obj of this.winterObjects) obj?.destroy();
    for (const obj of this.coreObjects) obj?.destroy();
    this.winterObjects = [];
    this.coreObjects = [];
    this.auroraBands = [];
    this.stars = [];
    this.snowflakes = [];
    this.lightBulbs = [];
    this.coreHeatBands = [];
    this.coreCrystals = [];
    this.embers = [];
  }
}
