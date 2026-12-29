import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const worldSource = fs.readFileSync(new URL('../public/assets/landing/world.js', import.meta.url), 'utf8');
const cjsModule = { exports: {} };
vm.runInNewContext(worldSource, {
  module: cjsModule,
  exports: cjsModule.exports,
  Math
});

const {
  WORLD_WIDTH,
  SECTION_TARGETS,
  EDITION_PRESETS,
  getEditionConfig,
  computeWorldScale,
  computeCameraX,
  interpolateAshTarget
} = cjsModule.exports;

test('SECTION_TARGETS match required section -> Ash X mapping', () => {
  assert.deepEqual(JSON.parse(JSON.stringify(SECTION_TARGETS)), [
    { id: 'heroSection', ashX: 100 },
    { id: 'the-level', ashX: 300 },
    { id: 'enemies', ashX: 550 },
    { id: 'armoury', ashX: 700 },
    { id: 'editions', ashX: 950 },
    { id: 'how-to-play', ashX: 1150 },
    { id: 'team', ashX: 1420 }
  ]);
});

test('EDITION_PRESETS and getEditionConfig match SE default and Standard switch stats', () => {
  const seDefault = getEditionConfig();
  assert.equal(seDefault.id, 'se');
  assert.equal(seDefault.hp, 1000);
  assert.equal(seDefault.hpText, '1,000 HP');
  assert.equal(seDefault.coins, 9999);
  assert.equal(seDefault.coinsText, '9,999');
  assert.equal(seDefault.swordKey, 'diamond');
  assert.equal(seDefault.swordFullName, 'Diamond Sword');
  assert.equal(seDefault.diamondArmor, true);
  assert.equal(seDefault.chestsOpened, true);

  const std = getEditionConfig('standard');
  assert.equal(std.id, 'standard');
  assert.equal(std.hp, 100);
  assert.equal(std.hpText, '100 HP');
  assert.equal(std.coins, 0);
  assert.equal(std.coinsText, '0');
  assert.equal(std.swordKey, 'wooden');
  assert.equal(std.swordFullName, 'Wooden Sword');
  assert.equal(std.diamondArmor, false);
  assert.equal(std.chestsOpened, false);

  assert.equal(getEditionConfig('unknown'), EDITION_PRESETS.se);
});

test('computeWorldScale computes max(0.6, min(h/720, w/520))', () => {
  assert.equal(computeWorldScale(1440, 900), 1.25);
  assert.equal(computeWorldScale(390, 844), 0.75);
  assert.ok(Math.abs(computeWorldScale(360, 800) - 360 / 520) < 1e-9);
  assert.equal(computeWorldScale(280, 400), 0.6);
});

test('computeCameraX keeps Ash around 28% from left and frames Ash + Kong at #team including 360px', () => {
  const midCam = computeCameraX(700, 1.25, 1440, false);
  const ashPctMid = ((720 - midCam) / (1440 / 1.25));
  assert.ok(Math.abs(ashPctMid - 0.28) < 0.01);

  for (const [w, h] of [[360, 640], [360, 800], [390, 844], [768, 1024], [1440, 900], [1920, 1080]]) {
    const scale = computeWorldScale(w, h);
    const viewWorldW = w / scale;
    const camX = computeCameraX(1420, scale, w, true);
    assert.ok(camX >= 0 && camX <= Math.max(0, WORLD_WIDTH - viewWorldW), `camX out of bounds at ${w}x${h}`);
    assert.ok(1420 >= camX, `Ash left edge clipped at ${w}x${h}`);
    assert.ok(1620 <= camX + viewWorldW, `Kong right arm clipped at ${w}x${h}`);
  }
});

test('interpolateAshTarget returns exact waypoints and interpolates smoothly', () => {
  const anchors = SECTION_TARGETS.map((s, idx) => ({ ...s, scrollY: idx * 500 }));
  assert.equal(interpolateAshTarget(0, anchors, 3000), 100);
  assert.equal(interpolateAshTarget(500, anchors, 3000), 300);
  assert.equal(interpolateAshTarget(750, anchors, 3000), 425);
  assert.equal(interpolateAshTarget(1500, anchors, 3000), 700);
  assert.equal(interpolateAshTarget(2995, anchors, 3000), 1420);
});
