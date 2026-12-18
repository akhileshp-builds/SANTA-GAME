/**
 * Shared festive button factory for crisp high-DPI text, smooth bevel styling,
 * hover/press animations, and click sound polish.
 */
export function createFestiveButton(scene, {
  x,
  y,
  width = 250,
  height = 58,
  label,
  fillColor = 0xd90429,
  hoverColor = 0xef233c,
  borderColor = 0xffd166,
  textColor = '#ffffff',
  fontSize = '22px',
  glowAlpha = 0,
  onClick
}) {
  const container = scene.add.container(Math.round(x), Math.round(y));
  const radius = height / 2;

  const outerGlow = scene.add.graphics();
  const drawGlow = (alpha) => {
    outerGlow.clear();
    if (alpha > 0) {
      outerGlow.fillStyle(borderColor, alpha);
      outerGlow.fillRoundedRect(-width / 2 - 5, -height / 2 - 5, width + 10, height + 10, radius + 5);
    }
  };
  drawGlow(glowAlpha);

  const shadow = scene.add.graphics();
  shadow.fillStyle(0x020617, 0.5);
  shadow.fillRoundedRect(-width / 2, -height / 2 + 5, width, height, radius);

  const bg = scene.add.graphics();
  const drawBg = (color) => {
    bg.clear();
    // Base pill fill
    bg.fillStyle(color, 1);
    bg.fillRoundedRect(-width / 2, -height / 2, width, height, radius);

    // Subtle bottom depth shade
    bg.fillStyle(0x000000, 0.14);
    bg.fillRoundedRect(-width / 2 + 2, 0, width - 4, height / 2 - 2, {
      tl: 0,
      tr: 0,
      bl: radius - 2,
      br: radius - 2
    });

    // Clean inner top rim highlight (no harsh cut line across text)
    bg.lineStyle(2, 0xffffff, 0.24);
    bg.strokeRoundedRect(-width / 2 + 3, -height / 2 + 3, width - 6, height - 6, radius - 3);

    // Crisp outer festive border
    bg.lineStyle(2.5, borderColor, 0.96);
    bg.strokeRoundedRect(-width / 2, -height / 2, width, height, radius);
  };
  drawBg(fillColor);

  const text = scene.add.text(0, -1, label, {
    fontFamily: 'Fredoka, Nunito, Segoe UI, sans-serif',
    fontSize,
    fontStyle: 'bold',
    color: textColor,
    resolution: 2,
    shadow: { offsetX: 0, offsetY: 2, color: 'rgba(2,6,23,0.55)', blur: 3, fill: true }
  }).setOrigin(0.5);

  const hitZone = scene.add.zone(0, 0, width, height).setInteractive({ useHandCursor: true });

  hitZone.on('pointerover', () => {
    drawBg(hoverColor);
    drawGlow(Math.max(0.2, glowAlpha + 0.12));
    scene.tweens.killTweensOf(container);
    scene.tweens.add({ targets: container, scale: 1.04, duration: 110, ease: 'Quad.easeOut' });
  });

  hitZone.on('pointerout', () => {
    drawBg(fillColor);
    drawGlow(glowAlpha);
    scene.tweens.killTweensOf(container);
    scene.tweens.add({ targets: container, scale: 1.0, duration: 110, ease: 'Quad.easeOut' });
  });

  hitZone.on('pointerdown', (pointer, lx, ly, event) => {
    event?.stopPropagation();
    scene.tweens.killTweensOf(container);
    scene.tweens.add({ targets: container, scale: 0.95, duration: 70, yoyo: true });
    scene.registry.get('audioManager')?.playSfx(scene, 'sfx-click', { volume: 0.5 });
    onClick?.();
  });

  container.add([outerGlow, shadow, bg, text, hitZone]);
  container.setLabel = (newLabel) => text.setText(newLabel);
  container.setColors = (nextFill, nextHover) => {
    fillColor = nextFill;
    hoverColor = nextHover;
    drawBg(fillColor);
  };

  return container;
}

/**
 * Creates a rounded festive panel card with subtle outer glow and gold border.
 */
export function createFestiveCard(scene, {
  x,
  y,
  width,
  height,
  radius = 24,
  fillColor = 0x071429,
  fillAlpha = 0.95,
  borderColor = 0xffd166,
  borderWidth = 3,
  glowAlpha = 0.08
}) {
  const g = scene.add.graphics();
  const left = x - width / 2;
  const top = y - height / 2;

  if (glowAlpha > 0) {
    g.fillStyle(borderColor, glowAlpha);
    g.fillRoundedRect(left - 6, top - 6, width + 12, height + 12, radius + 6);
  }
  g.fillStyle(fillColor, fillAlpha);
  g.fillRoundedRect(left, top, width, height, radius);
  g.lineStyle(borderWidth, borderColor, 0.92);
  g.strokeRoundedRect(left, top, width, height, radius);
  return g;
}

/**
 * Fades camera cleanly and transitions to target scene.
 */
export function transitionToScene(scene, targetScene, data) {
  scene.cameras.main.fadeOut(220, 7, 19, 36);
  scene.cameras.main.once('camerafadeoutcomplete', () => {
    scene.scene.start(targetScene, data);
  });
}
