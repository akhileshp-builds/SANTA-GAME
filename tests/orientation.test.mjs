import test from 'node:test';
import assert from 'node:assert/strict';
import OrientationManager from '../src/systems/OrientationManager.js';

function createMockEnv({
  width = 390,
  height = 844,
  userAgent = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)',
  maxTouchPoints = 5,
  coarse = true,
  lockImpl = null,
  fullscreenImpl = null
} = {}) {
  const winListeners = new Map();
  const docListeners = new Map();
  const orientationListeners = new Map();

  const overlayClasses = new Set(['rotate-overlay', 'hidden']);
  const overlayEl = {
    classList: {
      add: (...cls) => cls.forEach((c) => overlayClasses.add(c)),
      remove: (...cls) => cls.forEach((c) => overlayClasses.delete(c)),
      contains: (c) => overlayClasses.has(c)
    },
    setAttribute: () => {}
  };

  const doc = {
    fullscreenElement: null,
    documentElement: {
      requestFullscreen: fullscreenImpl || (async () => {
        doc.fullscreenElement = doc.documentElement;
      })
    },
    exitFullscreen: async () => {
      doc.fullscreenElement = null;
    },
    getElementById: (id) => (id === 'rotate-overlay' ? overlayEl : null),
    addEventListener: (ev, fn) => {
      if (!docListeners.has(ev)) docListeners.set(ev, new Set());
      docListeners.get(ev).add(fn);
    },
    removeEventListener: (ev, fn) => {
      docListeners.get(ev)?.delete(fn);
    }
  };

  const win = {
    innerWidth: width,
    innerHeight: height,
    ontouchstart: maxTouchPoints > 0 ? null : undefined,
    navigator: { userAgent, maxTouchPoints },
    matchMedia: (q) => ({ matches: q.includes('coarse') ? coarse : false }),
    screen: {
      orientation: {
        type: width >= height ? 'landscape-primary' : 'portrait-primary',
        lock: lockImpl || (async () => {
          const prevW = win.innerWidth;
          const prevH = win.innerHeight;
          if (prevW < prevH) {
            win.innerWidth = prevH;
            win.innerHeight = prevW;
            win.screen.orientation.type = 'landscape-primary';
            win.emit('resize');
          }
        }),
        unlock: () => {},
        addEventListener: (ev, fn) => {
          if (!orientationListeners.has(ev)) orientationListeners.set(ev, new Set());
          orientationListeners.get(ev).add(fn);
        },
        removeEventListener: (ev, fn) => {
          orientationListeners.get(ev)?.delete(fn);
        }
      }
    },
    setTimeout,
    clearTimeout,
    addEventListener: (ev, fn) => {
      if (!winListeners.has(ev)) winListeners.set(ev, new Set());
      winListeners.get(ev).add(fn);
    },
    removeEventListener: (ev, fn) => {
      winListeners.get(ev)?.delete(fn);
    },
    emit: (ev) => {
      for (const fn of winListeners.get(ev) || []) fn();
    }
  };

  if (maxTouchPoints === 0) {
    delete win.ontouchstart;
  }

  return { win, doc, overlayEl };
}

test('OrientationManager: detects mobile/tablet vs desktop correctly', () => {
  const androidPhone = createMockEnv({
    width: 390,
    height: 844,
    userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 8)'
  });
  const desktop = createMockEnv({
    width: 1440,
    height: 900,
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
    maxTouchPoints: 0,
    coarse: false
  });
  const ipad = createMockEnv({
    width: 768,
    height: 1024,
    userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',
    maxTouchPoints: 5,
    coarse: true
  });

  const omAndroid = new OrientationManager({ win: androidPhone.win, doc: androidPhone.doc });
  const omDesktop = new OrientationManager({ win: desktop.win, doc: desktop.doc });
  const omIpad = new OrientationManager({ win: ipad.win, doc: ipad.doc });

  assert.equal(omAndroid.isMobileOrTablet(), true);
  assert.equal(omDesktop.isMobileOrTablet(), false);
  assert.equal(omIpad.isMobileOrTablet(), true);

  omAndroid.destroy();
  omDesktop.destroy();
  omIpad.destroy();
});

test('OrientationManager: locks landscape on PLAY GAME when supported and starts when ready', async () => {
  const env = createMockEnv({ width: 390, height: 844 });
  let started = false;
  let resized = 0;

  const om = new OrientationManager({
    win: env.win,
    doc: env.doc,
    onResize: () => { resized += 1; }
  });

  const res = await om.ensureLandscapeAndStart(() => { started = true; });
  assert.equal(res.isLandscape, true);
  assert.equal(res.locked, true);
  assert.equal(started, true);
  assert.ok(resized >= 1);
  assert.equal(env.overlayEl.classList.contains('visible'), false);

  om.destroy();
});

test('OrientationManager: shows Rotate Your Device overlay if lock fails, then starts on rotation', async () => {
  const env = createMockEnv({
    width: 390,
    height: 844,
    lockImpl: async () => { throw new Error('NotSupportedError'); },
    fullscreenImpl: async () => { throw new Error('Rejected'); }
  });
  let started = false;

  const om = new OrientationManager({
    win: env.win,
    doc: env.doc
  });

  const res = await om.ensureLandscapeAndStart(() => { started = true; });
  assert.equal(res.isLandscape, false);
  assert.equal(res.locked, false);
  assert.equal(started, false);
  assert.equal(env.overlayEl.classList.contains('visible'), true);

  // User rotates phone to landscape
  env.win.innerWidth = 844;
  env.win.innerHeight = 390;
  env.win.emit('resize');

  assert.equal(started, true);
  assert.equal(env.overlayEl.classList.contains('visible'), false);
  om.destroy();
});

test('OrientationManager: pauses gameplay when rotated to portrait and resumes on landscape', () => {
  const env = createMockEnv({ width: 844, height: 390 });
  const pauseEvents = [];

  const om = new OrientationManager({
    win: env.win,
    doc: env.doc,
    onPauseChange: (p) => pauseEvents.push(p)
  });

  om.setSessionActive(true);
  om.setGameplayActive(true);
  assert.equal(env.overlayEl.classList.contains('visible'), false);

  // Rotate to portrait during gameplay
  env.win.innerWidth = 390;
  env.win.innerHeight = 844;
  env.win.emit('resize');

  assert.deepEqual(pauseEvents, [true]);
  assert.equal(env.overlayEl.classList.contains('visible'), true);

  // Rotate back to landscape
  env.win.innerWidth = 844;
  env.win.innerHeight = 390;
  env.win.emit('resize');

  assert.deepEqual(pauseEvents, [true, false]);
  assert.equal(env.overlayEl.classList.contains('visible'), false);
  om.destroy();
});
