/**
 * Shared festive button factory for consistent hover, press, glossy highlight, and sound polish.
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
  fontSize = '23px',
  glowAlpha = 0,
  onClick
}) {
  const container = scene.add.container(x, y);
  const radius = height / 2;

  const outerGlow = scene.add.graphics();
  const drawGlow = (alpha) => {
    outerGlow.clear();
    if (alpha > 0) {
      outerGlow.fillStyle(borderColor, alpha);
      outerGlow.fillRoundedRect(-width / 2 - 6, -height / 2 - 6, width + 12, height + 12, radius + 6);
    }
  };
  drawGlow(glowAlpha);

  const shadow = scene.add.graphics();
  shadow.fillStyle(0x020617, 0.45);
  shadow.fillRoundedRect(-width / 2, -height / 2 + 6, width, height, radius);

  const bg = scene.add.graphics();
  const drawBg = (color) => {
    bg.clear();
    bg.fillStyle(color, 1);
    bg.fillRoundedRect(-width / 2, -height / 2, width, height, radius);

    // Subtle top glossy highlight for depth
    bg.fillStyle(0xffffff, 0.16);
    bg.fillRoundedRect(-width / 2 + 6, -height / 2 + 4, width - 12, Math.max(10, height * 0.42), radius * 0.7);

    bg.lineStyle(2.5, borderColor, 0.96);
    bg.strokeRoundedRect(-width / 2, -height / 2, width, height, radius);
  };
  drawBg(fillColor);

  const text = scene.add.text(0, -1, label, {
    fontFamily: 'Fredoka, Nunito, Segoe UI, sans-serif',
    fontSize,
    fontStyle: 'bold',
    color: textColor,
    shadow: { offsetX: 0, offsetY: 2, color: 'rgba(0,0,0,0.45)', blur: 4, fill: true }
  }).setOrigin(0.5);

  const hitZone = scene.add.zone(0, 0, width, height).setInteractive({ useHandCursor: true });

  hitZone.on('pointerover', () => {
    drawBg(hoverColor);
    drawGlow(Math.max(0.22, glowAlpha + 0.14));
    scene.tweens.killTweensOf(container);
    scene.tweens.add({ targets: container, scale: 1.045, duration: 110, ease: 'Quad.easeOut' });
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
