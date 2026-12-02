// Staged scenes for screenshots: ?shot=start|play|end with &seed=N.
// Each scene is built from the real world and painted by the real renderer,
// so a screenshot is a render of the game's own code, not a mock-up.
// The seed jitters the play scene, so different seeds stage different skies.

import { HEIGHT, WIDTH } from './config.js';
import { createRandom } from './random.js';

export function stageShot(name, world, seed = 1) {
  const state = world.state;
  const jitter = createRandom(seed);
  if (name === 'start') {
    state.screen = 'title';
    state.best = 320;
    state.score = 0;
    state.lives = 3;
    state.wave = 1;
    state.embers = [
      { x: 200, y: 300, vy: 40, drift: 0.5, kind: 'ember', r: 10 },
      { x: 700, y: 260, vy: 40, drift: 1.2, kind: 'gold', r: 13 },
      { x: 780, y: 420, vy: 40, drift: 2.1, kind: 'ember', r: 10 },
    ];
    state.clouds = [{ x: 760, y: 130, vx: 8, vy: 30, w: 130, h: 42, seed: 0.7 }];
    state.gusts = [];
    return { screen: 'title', best: 320 };
  }
  if (name === 'play') {
    world.start();
    state.screen = 'play';
    state.score = 240;
    state.wave = 2;
    state.altitude = 410;
    state.fuel = 62;
    state.lives = 3;
    state.lantern.x = WIDTH / 2 - 40 + jitter.range(-90, 90);
    state.lantern.y = HEIGHT * 0.55;
    state.lantern.burning = true;
    const emberXs = [300, 480, 620, 700, 180].map((x) => x + jitter.range(-70, 70));
    state.embers = [
      { x: emberXs[0], y: 200, vy: 45, drift: 0.4, kind: 'ember', r: 10 },
      { x: emberXs[1], y: 150, vy: 45, drift: 1.0, kind: 'gold', r: 13 },
      { x: emberXs[2], y: 330, vy: 45, drift: 2.0, kind: 'risk', r: 10 },
      { x: emberXs[3], y: 240, vy: 45, drift: 0.2, kind: 'ember', r: 10 },
      { x: emberXs[4], y: 420, vy: 45, drift: 1.7, kind: 'ember', r: 10 },
    ];
    state.clouds = [
      { x: 660 + jitter.range(-80, 80), y: 300, vx: -10, vy: 34, w: 140, h: 44, seed: 0.3 },
      { x: 220 + jitter.range(-60, 60), y: 130, vx: 10, vy: 30, w: 110, h: 38, seed: 1.9 },
    ];
    state.gusts = [{ x: 0, y: 460, w: WIDTH, h: 70, dir: jitter.next() < 0.5 ? -1 : 1, strength: 150, life: 2.8 }];
    state.banner = 'WAVE 2 — THE WIND QUICKENS';
    state.bannerTime = 2;
    return { screen: 'play', best: 320 };
  }
  // end
  world.start();
  state.screen = 'over';
  state.score = 480;
  state.best = 480;
  state.wave = 3;
  state.altitude = 812;
  state.lives = 0;
  state.fuel = 12;
  state.bannerTime = 0;
  state.lantern.y = HEIGHT - 90;
  state.lantern.burning = false;
  state.embers = [{ x: 300, y: 200, vy: 45, drift: 0.4, kind: 'ember', r: 10 }];
  state.clouds = [{ x: 620, y: 240, vx: 8, vy: 34, w: 140, h: 44, seed: 0.3 }];
  state.gusts = [];
  return { screen: 'over', best: 480 };
}
