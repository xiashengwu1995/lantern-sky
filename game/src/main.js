// Boot and the one loop: input is read every frame, the world advances in
// fixed 1/60 s steps (several in a slow frame, none in a fast one), and the
// renderer paints what is there. The game moves between four screens:
// title, play, paused and game over.
//
// ?seed=N fixes the sky. ?shot=start|play|end (with &seed=N) stages that
// scene instead of running the loop, paints it twice and sets
// window.__shotReady for a screenshot.

import { BEST_KEY, HEIGHT, STEP, WIDTH } from './config.js';
import { createRandom } from './random.js';
import { createWorld, EVENT_COLLECT, EVENT_HIT, EVENT_OVER, EVENT_WAVE } from './world.js';
import { ACTION_CONFIRM, ACTION_PAUSE, ACTION_RESTART, createInput } from './input.js';
import { createAudio } from './audio.js';
import { createRenderer, SCREEN_OVER, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { stageShot } from './shots.js';

/** The longest frame the loop catches up on; a longer stall (a hidden tab) is dropped, not replayed. */
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);
const input = createInput(canvas);
const audio = createAudio();
world.state.best = readBest();

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best score then lasts this visit only.
  }
}

function runShot(name) {
  const scene = stageShot(name, world, seed);
  let painted = 0;
  function paint() {
    renderer.draw(world.state, scene.screen, scene.best);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function handleEvents() {
  for (const event of world.takeEvents()) {
    if (event.type === EVENT_COLLECT) audio.collect(event.golden);
    if (event.type === EVENT_HIT) audio.hit();
    if (event.type === EVENT_WAVE) audio.wave();
    if (event.type === EVENT_OVER) {
      audio.over();
      if (world.state.score > world.state.best) {
        world.state.best = world.state.score;
        saveBest(world.state.best);
      }
    }
  }
}

if (shot) {
  runShot(shot);
} else {
  let last = performance.now();
  let lag = 0;
  function frame(now) {
    const elapsed = Math.min(MAX_FRAME, (now - last) / 1000);
    last = now;
    lag += elapsed;
    let action = input.takeAction();
    while (action) {
      if (action === ACTION_CONFIRM) {
        audio.unlock();
        if (world.state.screen === SCREEN_TITLE) world.start();
        else if (world.state.screen === SCREEN_OVER) world.start();
      } else if (action === ACTION_PAUSE) {
        if (world.state.screen === SCREEN_PLAY) world.state.screen = SCREEN_PAUSED;
        else if (world.state.screen === SCREEN_PAUSED) world.state.screen = SCREEN_PLAY;
      } else if (action === ACTION_RESTART) {
        if (world.state.screen === SCREEN_OVER || world.state.screen === SCREEN_PAUSED) world.start();
      }
      action = input.takeAction();
    }
    while (lag >= STEP) {
      world.step(STEP, input);
      lag -= STEP;
    }
    handleEvents();
    renderer.draw(world.state, world.state.screen, world.state.best);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

// A handle for automated play-testing: the page's state, read-only from outside.
window.__game = {
  get screen() {
    return world.state.screen;
  },
  get score() {
    return world.state.score;
  },
  get lives() {
    return world.state.lives;
  },
  get wave() {
    return world.state.wave;
  },
  get fuel() {
    return Math.round(world.state.fuel);
  },
  state: world.state,
};
