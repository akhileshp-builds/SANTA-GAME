import test from 'node:test';
import assert from 'node:assert/strict';
import { computeResponsiveSize, getGroundY, ZONES } from '../src/config/gameConfig.js';
import ScoreManager from '../src/systems/ScoreManager.js';

test('Responsive sizing handles mobile phones, tablets, and desktop viewports cleanly', () => {
  const androidLandscape = computeResponsiveSize(915, 412);
  assert.equal(androidLandscape.isPortrait, false);
  assert.equal(androidLandscape.height, 720);
  assert.ok(androidLandscape.width >= 1200);

  const iphoneLandscape = computeResponsiveSize(844, 390);
  assert.equal(iphoneLandscape.isPortrait, false);
  assert.equal(getGroundY(iphoneLandscape.height), 612);

  const ipadLandscape = computeResponsiveSize(1024, 768);
  assert.equal(ipadLandscape.isPortrait, false);
  assert.equal(ipadLandscape.height, 720);
  assert.equal(ipadLandscape.width, 960);

  const desktop = computeResponsiveSize(1920, 1080);
  assert.equal(desktop.isPortrait, false);
  assert.equal(desktop.width, 1280);
  assert.equal(desktop.height, 720);
});

test('ScoreManager: handles gifts, 2x multiplier, coins, and zone progression', () => {
  const sm = new ScoreManager();
  assert.equal(sm.score, 0);
  assert.equal(sm.getCurrentZone().name, ZONES[0].name);

  assert.equal(sm.addGift(50), 50);
  assert.equal(sm.giftsCollected, 1);

  sm.setMultiplier(2);
  assert.equal(sm.addGift(50), 100);
  assert.equal(sm.addCoin(5), 10);
  assert.equal(sm.score, 160);

  sm.addPoints(200, false);
  const nextZone = sm.updateZone();
  assert.equal(nextZone?.name, ZONES[1].name);
});
