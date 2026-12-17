import test from 'node:test';
import assert from 'node:assert/strict';
import GestureController from '../src/systems/GestureController.js';

function createMockScene(width = 1280) {
  const listeners = new Map();
  return {
    scale: { width },
    input: {
      on(event, fn) {
        if (!listeners.has(event)) listeners.set(event, new Set());
        listeners.get(event).add(fn);
      },
      off(event, fn) {
        listeners.get(event)?.delete(fn);
      },
      emit(event, ...args) {
        for (const fn of listeners.get(event) || []) {
          fn(...args);
        }
      },
      listenerCount(event) {
        return listeners.get(event)?.size || 0;
      }
    }
  };
}

function makeTouchPointer(id, x, y) {
  return { id, x, y, wasTouch: true, event: { pointerType: 'touch' } };
}

test('GestureController: upward swipe triggers jump and second upward swipe triggers double jump', () => {
  const scene = createMockScene(1280);
  let now = 1000;
  let jumps = 0;
  const gc = new GestureController(scene, {
    canProcess: () => true,
    onJump: () => { jumps += 1; }
  }, { nowFn: () => now });

  // First upward swipe (dy = -70 >= 45)
  scene.input.emit('pointerdown', makeTouchPointer(1, 300, 400), []);
  scene.input.emit('pointermove', makeTouchPointer(1, 304, 330));
  scene.input.emit('pointerup', makeTouchPointer(1, 304, 320));
  assert.equal(jumps, 1);

  // Second upward swipe after cooldown triggers double jump
  now += 200;
  scene.input.emit('pointerdown', makeTouchPointer(2, 320, 410), []);
  scene.input.emit('pointermove', makeTouchPointer(2, 322, 340));
  scene.input.emit('pointerup', makeTouchPointer(2, 322, 340));
  assert.equal(jumps, 2);

  gc.destroy();
});

test('GestureController: downward swipe triggers slide / fast fall', () => {
  const scene = createMockScene(1280);
  let now = 1000;
  let slides = 0;
  const gc = new GestureController(scene, {
    canProcess: () => true,
    onSlide: () => { slides += 1; }
  }, { nowFn: () => now });

  scene.input.emit('pointerdown', makeTouchPointer(1, 400, 260), []);
  scene.input.emit('pointermove', makeTouchPointer(1, 405, 330));
  scene.input.emit('pointerup', makeTouchPointer(1, 405, 340));

  assert.equal(slides, 1);
  assert.equal(gc.getMovementInput(now + 100).wantsSlide, true);
  assert.equal(gc.getMovementInput(now + 700).wantsSlide, false);

  gc.destroy();
});

test('GestureController: horizontal swipes move Santa right (forward) and left (backward) smoothly', () => {
  const scene = createMockScene(1280);
  let now = 1000;
  const dirs = [];
  const gc = new GestureController(scene, {
    canProcess: () => true,
    onHorizontalMove: (d) => dirs.push(d)
  }, { nowFn: () => now });

  // Swipe left-to-right -> move forward (+1) with speed boost
  scene.input.emit('pointerdown', makeTouchPointer(1, 200, 350), []);
  scene.input.emit('pointermove', makeTouchPointer(1, 270, 355));
  scene.input.emit('pointerup', makeTouchPointer(1, 275, 355));

  const rightInput = gc.getMovementInput(now + 50);
  assert.equal(rightInput.moveX, 1);
  assert.ok(rightInput.speedMultiplier > 1);
  assert.deepEqual(dirs, [1]);

  // Swipe right-to-left -> move backward (-1)
  now += 400;
  scene.input.emit('pointerdown', makeTouchPointer(2, 400, 350), []);
  scene.input.emit('pointermove', makeTouchPointer(2, 320, 352));
  scene.input.emit('pointerup', makeTouchPointer(2, 315, 352));

  const leftInput = gc.getMovementInput(now + 50);
  assert.equal(leftInput.moveX, -1);
  assert.deepEqual(dirs, [1, -1]);

  gc.destroy();
});

test('GestureController: ignores short accidental movements (< 45px) and HUD touches', () => {
  const scene = createMockScene(1280);
  let actions = 0;
  const gc = new GestureController(scene, {
    canProcess: () => true,
    getTopExclusionY: () => 90,
    onJump: () => { actions += 1; },
    onSlide: () => { actions += 1; },
    onHorizontalMove: () => { actions += 1; }
  });

  // Short jitter (20px)
  scene.input.emit('pointerdown', makeTouchPointer(1, 300, 300), []);
  scene.input.emit('pointermove', makeTouchPointer(1, 315, 280));
  scene.input.emit('pointerup', makeTouchPointer(1, 315, 280));

  // Touch inside top HUD zone (y = 50 <= 90)
  scene.input.emit('pointerdown', makeTouchPointer(2, 300, 50), []);
  scene.input.emit('pointermove', makeTouchPointer(2, 300, 160));
  scene.input.emit('pointerup', makeTouchPointer(2, 300, 160));

  // Touch over an interactive Phaser button
  scene.input.emit('pointerdown', makeTouchPointer(3, 300, 200), [{}]);
  scene.input.emit('pointermove', makeTouchPointer(3, 300, 120));
  scene.input.emit('pointerup', makeTouchPointer(3, 300, 120));

  // Desktop non-touch mouse drag should not trigger touch gestures
  scene.input.emit('pointerdown', { id: 4, x: 300, y: 350, wasTouch: false, event: { pointerType: 'mouse' } }, []);
  scene.input.emit('pointermove', { id: 4, x: 300, y: 240, wasTouch: false, event: { pointerType: 'mouse' } });

  assert.equal(actions, 0);
  gc.destroy();
});

test('GestureController: prevents multiple actions from one swipe and cleans up listeners', () => {
  const scene = createMockScene(1280);
  let now = 1000;
  let jumps = 0;
  let slides = 0;
  let moves = 0;
  const gc = new GestureController(scene, {
    canProcess: () => true,
    onJump: () => { jumps += 1; },
    onSlide: () => { slides += 1; },
    onHorizontalMove: () => { moves += 1; }
  }, { nowFn: () => now });

  scene.input.emit('pointerdown', makeTouchPointer(1, 300, 400), []);
  scene.input.emit('pointermove', makeTouchPointer(1, 302, 330));
  now += 250;
  // Continuing the same finger down/sideways does NOT fire a second action
  scene.input.emit('pointermove', makeTouchPointer(1, 420, 470));
  scene.input.emit('pointerup', makeTouchPointer(1, 420, 470));

  assert.equal(jumps, 1);
  assert.equal(slides, 0);
  assert.equal(moves, 0);

  gc.destroy();
  assert.equal(scene.input.listenerCount('pointerdown'), 0);
  assert.equal(scene.input.listenerCount('pointermove'), 0);
  assert.equal(scene.input.listenerCount('pointerup'), 0);
});
