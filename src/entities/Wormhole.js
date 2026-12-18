import Phaser from 'phaser';

/**
 * Swirling interdimensional Wormhole portal that warps Santa between
 * the snowy North Pole and Earth's Core.
 */
export default class Wormhole extends Phaser.GameObjects.Container {
  constructor(scene, x = -300, y = -300) {
    super(scene, x, y);
    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.body.setAllowGravity(false);
    this.body.setImmovable(true);
    this.body.setSize(68, 86);
    this.body.setOffset(-34, -43);

    this.setDepth(19);
    this.consumed = false;

    this.buildVisuals();
    this.deactivate();
  }

  buildVisuals() {
    const s = this.scene;

    this.outerGlow = s.add.ellipse(0, 0, 96, 134, 0xa855f7, 0.22);
    this.midGlow = s.add.ellipse(0, 0, 74, 108, 0x38bdf8, 0.28);
    this.coreDisc = s.add.ellipse(0, 0, 50, 78, 0x0f172a, 0.85)
      .setStrokeStyle(3, 0xfde047, 0.9);

    this.outerRing = s.add.graphics();
    this.outerRing.lineStyle(4, 0x38bdf8, 0.95);
    this.outerRing.strokeEllipse(0, 0, 82, 118);
    this.outerRing.lineStyle(3, 0xe879f9, 0.9);
    this.outerRing.beginPath();
    this.outerRing.arc(0, 0, 44, -0.4, Math.PI * 0.75);
    this.outerRing.strokePath();
    this.outerRing.beginPath();
    this.outerRing.arc(0, 0, 44, Math.PI - 0.4, Math.PI * 1.75);
    this.outerRing.strokePath();

    this.innerRing = s.add.graphics();
    this.innerRing.lineStyle(3, 0xfbbf24, 0.95);
    this.innerRing.beginPath();
    this.innerRing.arc(0, 0, 28, 0.2, Math.PI * 1.05);
    this.innerRing.strokePath();
    this.innerRing.beginPath();
    this.innerRing.arc(0, 0, 28, Math.PI + 0.2, Math.PI * 2.05);
    this.innerRing.strokePath();

    this.vortexCenter = s.add.circle(0, 0, 14, 0xf97316, 0.85);
    this.labelText = s.add.text(0, -76, 'WORMHOLE', {
      fontFamily: 'Fredoka, Nunito, sans-serif',
      fontSize: '13px',
      fontStyle: 'bold',
      color: '#fde047',
      stroke: '#071324',
      strokeThickness: 4,
      resolution: 2
    }).setOrigin(0.5);

    this.add([
      this.outerGlow,
      this.midGlow,
      this.coreDisc,
      this.outerRing,
      this.innerRing,
      this.vortexCenter,
      this.labelText
    ]);
  }

  spawn(x, y, targetRealm) {
    this.setPosition(x, y);
    this.baseY = y;
    this.consumed = false;
    this.setActive(true);
    this.setVisible(true);
    this.body.enable = true;

    const isToCore = targetRealm === 'core';
    this.vortexCenter.setFillStyle(isToCore ? 0xf97316 : 0x38bdf8, 0.9);
    this.outerGlow.setFillStyle(isToCore ? 0xf97316 : 0x38bdf8, 0.24);
    this.labelText.setText(isToCore ? 'TO EARTH CORE' : 'TO NORTH POLE');
  }

  deactivate() {
    this.setActive(false);
    this.setVisible(false);
    this.consumed = true;
    if (this.body) {
      this.body.enable = false;
      this.body.setVelocity(0, 0);
    }
  }

  updateMovement(scrollSpeed, deltaSeconds, timeMs) {
    if (!this.active) return;
    this.x -= scrollSpeed * deltaSeconds;
    this.y = this.baseY + Math.sin(timeMs * 0.005) * 7;

    this.outerRing.rotation += 2.6 * deltaSeconds;
    this.innerRing.rotation -= 3.8 * deltaSeconds;
    const pulse = 1 + Math.sin(timeMs * 0.009) * 0.1;
    this.outerGlow.setScale(pulse);
    this.vortexCenter.setScale(0.85 + Math.cos(timeMs * 0.011) * 0.22);

    if (this.x < -120) {
      this.deactivate();
    }
  }
}
