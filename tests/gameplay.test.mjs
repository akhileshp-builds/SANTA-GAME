import test from 'node:test';
import assert from 'node:assert/strict';
import { computeResponsiveSize, getGroundY, ZONES } from '../src/config/gameConfig.js';
import ScoreManager from '../src/systems/ScoreManager.js';

test('Responsive sizing handles mobile portrait, tablet, and desktop viewports cleanly', () => {
  const iphonePortrait = computeResponsiveSize(390, 844);
  assert.equal(iphonePortrait.isPortrait, true);
  assert.equal(iphonePortrait.width, 640);
  assert.ok(iphonePortrait.height >= 1300);
  assert.equal(getGroundY(iphonePortrait.height), iphonePortrait.height - 155);

  const androidPortrait = computeResponsiveSize(412, 915);
  assert.equal(androidPortrait.isPortrait, true);
  assert.equal(androidPortrait.width, 640);
  assert.equal(getGroundY(androidPortrait.height), androidPortrait.height - 155);

  const ipadPortrait = computeResponsiveSize(768, 1024);
  assert.equal(ipadPortrait.isPortrait, true);
  assert.equal(ipadPortrait.width, 640);

  const desktop = computeResponsiveSize(1920, 1080);
  assert.equal(desktop.isPortrait, false);
  assert.equal(desktop.width, 1280);
  assert.equal(desktop.height, 720);
  assert.equal(getGroundY(desktop.height), 612);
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
