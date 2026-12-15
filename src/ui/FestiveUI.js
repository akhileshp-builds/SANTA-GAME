/**
 * Shared festive button factory for consistent hover, press, and sound polish.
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
  onClick
}) {
  const container = scene.add.container(x, y);

  const shadow = scene.add.graphics();
  shadow.fillStyle(0x000000, 0.35);
  shadow.fillRoundedRect(-width / 2, -height / 2 + 5, width, height, height / 2);

  const bg = scene.add.graphics();
  const drawBg = (color) => {
    bg.clear();
    bg.fillStyle(color, 1);
    bg.fillRoundedRect(-width / 2, -height / 2, width, height, height / 2);
    bg.lineStyle(2.5, borderColor, 0.95);
    bg.strokeRoundedRect(-width / 2, -height / 2, width, height, height / 2);
  };
  drawBg(fillColor);

  const text = scene.add.text(0, 0, label, {
    fontFamily: 'Fredoka, Nunito, Segoe UI, sans-serif',
    fontSize,
    fontStyle: 'bold',
    color: textColor
  }).setOrigin(0.5);

  const hitZone = scene.add.zone(0, 0, width, height).setInteractive({ useHandCursor: true });

  hitZone.on('pointerover', () => {
    drawBg(hoverColor);
    scene.tweens.add({ targets: container, scale: 1.04, duration: 110, ease: 'Quad.easeOut' });
  });

  hitZone.on('pointerout', () => {
    drawBg(fillColor);
    scene.tweens.add({ targets: container, scale: 1.0, duration: 110, ease: 'Quad.easeOut' });
  });

  hitZone.on('pointerdown', (pointer, lx, ly, event) => {
    event?.stopPropagation();
    scene.tweens.add({ targets: container, scale: 0.96, duration: 70, yoyo: true });
    scene.registry.get('audioManager')?.playSfx(scene, 'sfx-click', { volume: 0.5 });
    onClick?.();
  });

  container.add([shadow, bg, text, hitZone]);
  container.setLabel = (newLabel) => text.setText(newLabel);
  container.setColors = (nextFill, nextHover) => {
    fillColor = nextFill;
    hoverColor = nextHover;
    drawBg(fillColor);
  };

  return container;
}
