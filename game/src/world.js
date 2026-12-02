// The sky itself: the lantern, the embers it chases, the clouds it fears,
// the wind that shoves it, and the altitude that never stops climbing.
//
// The lantern rises only while it burns fuel. Embers are the fuel, so the
// player must keep moving to keep flying — and the richest embers drift
// close to the clouds, where one touch costs a life.

import {
  ALTITUDE_RATE,
  BURN_ACCEL,
  BURN_DRAIN,
  CLOUD_SPAWN_SECONDS,
  EMBER_FUEL,
  EMBER_SCORE,
  EMBER_SPAWN_SECONDS,
  FUEL_MAX,
  GOLD_FUEL,
  GOLD_SCORE,
  GUST_SPAWN_SECONDS,
  HEIGHT,
  LANTERN_RADIUS,
  LIVES,
  RISE_MAX_SPEED,
  RISK_DISTANCE,
  RISK_SCORE,
  SINK_ACCEL,
  SINK_MAX_SPEED,
  STEER_ACCEL,
  STEER_MAX_SPEED,
  WAVE_METERS,
  WIDTH,
} from './config.js';

export const EVENT_COLLECT = 'collect';
export const EVENT_HIT = 'hit';
export const EVENT_OVER = 'over';
export const EVENT_WAVE = 'wave';

function makeLantern() {
  return {
    x: WIDTH / 2,
    y: HEIGHT * 0.62,
    vx: 0,
    vy: 0,
    tilt: 0,
    invuln: 0,
    burning: false,
  };
}

function makeEmber(random, wave) {
  const roll = random.next();
  const kind = roll < 0.12 ? 'gold' : roll < 0.3 ? 'risk' : 'ember';
  return {
    x: random.range(40, WIDTH - 40),
    y: -14,
    vy: random.range(38, 62) + wave * 5,
    drift: random.range(0, Math.PI * 2),
    kind,
    r: kind === 'gold' ? 13 : 10,
  };
}

function makeCloud(random, wave) {
  const w = random.range(96, 160);
  return {
    x: random.range(w / 2, WIDTH - w / 2),
    y: -50,
    vx: random.range(-14, 14),
    vy: random.range(26, 40) + wave * 5,
    w,
    h: random.range(34, 48),
    seed: random.range(0, Math.PI * 2),
  };
}

function makeGust(random) {
  const dir = random.next() < 0.5 ? -1 : 1;
  return {
    x: 0,
    y: random.range(90, HEIGHT - 160),
    w: WIDTH,
    h: random.range(56, 84),
    dir,
    strength: random.range(120, 190),
    life: random.range(2.2, 3.2),
  };
}

export function createWorld(random) {
  const state = {
    screen: 'title',
    score: 0,
    best: 0,
    lives: LIVES,
    wave: 1,
    altitude: 0,
    fuel: FUEL_MAX,
    time: 0,
    flash: 0,
    banner: '',
    bannerTime: 0,
    lantern: makeLantern(),
    embers: [],
    clouds: [],
    gusts: [],
    particles: [],
    events: [],
    stars: [],
  };
  for (let i = 0; i < 90; i += 1) {
    state.stars.push({
      x: random.range(0, WIDTH),
      y: random.range(0, HEIGHT),
      r: random.range(0.6, 2.1),
      tw: random.range(0, Math.PI * 2),
    });
  }

  let emberTimer = 0.4;
  let cloudTimer = 2.2;
  let gustTimer = 5;

  function burst(x, y, color, count, speed) {
    for (let i = 0; i < count; i += 1) {
      const angle = random.range(0, Math.PI * 2);
      const v = random.range(speed * 0.3, speed);
      state.particles.push({
        x,
        y,
        vx: Math.cos(angle) * v,
        vy: Math.sin(angle) * v,
        life: random.range(0.35, 0.8),
        max: 0.8,
        color,
        size: random.range(2, 4.5),
      });
    }
  }

  function collectEmber(ember) {
    const nearCloud = state.clouds.some((cloud) => {
      const dx = ember.x - cloud.x;
      const dy = ember.y - cloud.y;
      return Math.hypot(dx, dy) < RISK_DISTANCE;
    });
    let points = EMBER_SCORE;
    let fuel = EMBER_FUEL;
    if (ember.kind === 'gold') {
      points = GOLD_SCORE;
      fuel = GOLD_FUEL;
    } else if (ember.kind === 'risk' || nearCloud) {
      points = RISK_SCORE;
    }
    state.score += points;
    state.fuel = Math.min(FUEL_MAX, state.fuel + fuel);
    burst(ember.x, ember.y, ember.kind === 'gold' ? '#ffd76a' : '#ffb347', ember.kind === 'gold' ? 16 : 9, 120);
    state.events.push({ type: EVENT_COLLECT, golden: ember.kind === 'gold' });
  }

  function hitCloud(cloud) {
    const lantern = state.lantern;
    if (lantern.invuln > 0) return;
    state.lives -= 1;
    lantern.invuln = 2;
    state.flash = 0.35;
    lantern.vy = 140;
    lantern.vx = (lantern.x < cloud.x ? -1 : 1) * 160;
    burst(lantern.x, lantern.y, '#ff5d5d', 18, 170);
    if (state.lives <= 0) {
      state.screen = 'over';
      state.events.push({ type: EVENT_OVER });
    } else {
      state.events.push({ type: EVENT_HIT });
    }
  }

  function step(dt, input) {
    if (state.screen !== 'play') return;
    state.time += dt;
    const lantern = state.lantern;
    lantern.invuln = Math.max(0, lantern.invuln - dt);
    state.flash = Math.max(0, state.flash - dt);
    state.bannerTime = Math.max(0, state.bannerTime - dt);

    // Altitude climbs as long as the lantern survives; each wave makes the sky busier.
    state.altitude += ALTITUDE_RATE * dt * (1 + state.wave * 0.12);
    const wave = 1 + Math.floor(state.altitude / WAVE_METERS);
    if (wave !== state.wave) {
      state.wave = wave;
      state.banner = `WAVE ${wave} — THE WIND QUICKENS`;
      state.bannerTime = 2;
      state.events.push({ type: EVENT_WAVE });
    }

    // Steering: arrow keys, or the mouse pulling the lantern sideways.
    const steer = input.steer;
    if (steer !== 0) {
      lantern.vx += steer * STEER_ACCEL * dt;
    } else if (input.mouseX !== null) {
      const dx = input.mouseX - lantern.x;
      lantern.vx += Math.max(-1, Math.min(1, dx / 90)) * STEER_ACCEL * 0.7 * dt;
    }
    lantern.vx *= Math.pow(0.12, dt);
    lantern.vx = Math.max(-STEER_MAX_SPEED, Math.min(STEER_MAX_SPEED, lantern.vx));
    lantern.x += lantern.vx * dt;
    lantern.x = Math.max(30, Math.min(WIDTH - 30, lantern.x));
    lantern.tilt += (Math.max(-0.28, Math.min(0.28, lantern.vx / 900)) - lantern.tilt) * Math.min(1, dt * 8);

    // Burning lifts the lantern and drinks fuel; letting go, it sinks.
    lantern.burning = input.burning && state.fuel > 0;
    if (lantern.burning) {
      lantern.vy -= BURN_ACCEL * dt;
      state.fuel = Math.max(0, state.fuel - BURN_DRAIN * dt);
      if (Math.random() < 0.6) {
        state.particles.push({
          x: lantern.x + (Math.random() - 0.5) * 12,
          y: lantern.y + 26,
          vx: (Math.random() - 0.5) * 30,
          vy: 70 + Math.random() * 50,
          life: 0.4,
          max: 0.4,
          color: '#ff9a3c',
          size: 3,
        });
      }
    } else {
      lantern.vy += SINK_ACCEL * dt;
    }
    lantern.vy = Math.max(-RISE_MAX_SPEED, Math.min(SINK_MAX_SPEED, lantern.vy));
    lantern.y += lantern.vy * dt;
    lantern.y = Math.max(64, Math.min(HEIGHT - 56, lantern.y));

    // Wind gusts shove anything inside their band sideways.
    for (const gust of state.gusts) {
      if (lantern.y > gust.y && lantern.y < gust.y + gust.h) {
        lantern.x += gust.dir * gust.strength * dt * 0.4;
        lantern.x = Math.max(30, Math.min(WIDTH - 30, lantern.x));
      }
    }

    // Spawning, paced by the wave.
    emberTimer -= dt;
    if (emberTimer <= 0) {
      emberTimer = Math.max(0.3, EMBER_SPAWN_SECONDS - state.wave * 0.03);
      state.embers.push(makeEmber(random, state.wave));
    }
    cloudTimer -= dt;
    if (cloudTimer <= 0) {
      cloudTimer = Math.max(0.65, CLOUD_SPAWN_SECONDS - state.wave * 0.09);
      state.clouds.push(makeCloud(random, state.wave));
    }
    gustTimer -= dt;
    if (gustTimer <= 0) {
      gustTimer = GUST_SPAWN_SECONDS;
      state.gusts.push(makeGust(random));
    }

    for (const ember of state.embers) {
      ember.y += ember.vy * dt;
      ember.drift += dt * 2;
      ember.x += Math.sin(ember.drift) * 18 * dt;
    }
    state.embers = state.embers.filter((ember) => ember.y < HEIGHT + 20);

    for (const cloud of state.clouds) {
      cloud.y += cloud.vy * dt;
      cloud.x += cloud.vx * dt + Math.sin(state.time + cloud.seed) * 8 * dt;
      if (cloud.x < cloud.w / 2) cloud.vx = Math.abs(cloud.vx);
      if (cloud.x > WIDTH - cloud.w / 2) cloud.vx = -Math.abs(cloud.vx);
    }
    state.clouds = state.clouds.filter((cloud) => cloud.y < HEIGHT + 70);

    for (const gust of state.gusts) gust.life -= dt;
    state.gusts = state.gusts.filter((gust) => gust.life > 0);

    for (const particle of state.particles) {
      particle.x += particle.vx * dt;
      particle.y += particle.vy * dt;
      particle.vy -= 20 * dt;
      particle.life -= dt;
    }
    state.particles = state.particles.filter((particle) => particle.life > 0);

    // Picking up embers.
    for (const ember of [...state.embers]) {
      const dx = ember.x - lantern.x;
      const dy = ember.y - lantern.y;
      if (Math.hypot(dx, dy) < LANTERN_RADIUS + ember.r + 4) {
        state.embers = state.embers.filter((other) => other !== ember);
        collectEmber(ember);
      }
    }

    // Brushing a cloud costs a life.
    for (const cloud of state.clouds) {
      const dx = (lantern.x - cloud.x) / (cloud.w / 2);
      const dy = (lantern.y - cloud.y) / (cloud.h / 2 + 10);
      if (dx * dx + dy * dy < 1) {
        hitCloud(cloud);
        if (state.screen !== 'play') break;
      }
    }
  }

  function start() {
    state.screen = 'play';
    state.score = 0;
    state.lives = LIVES;
    state.wave = 1;
    state.altitude = 0;
    state.fuel = FUEL_MAX;
    state.time = 0;
    state.flash = 0;
    state.banner = 'RISE — CATCH THE EMBERS';
    state.bannerTime = 2;
    state.lantern = makeLantern();
    state.embers = [];
    state.clouds = [];
    state.gusts = [];
    state.particles = [];
    state.events = [];
    emberTimer = 0.4;
    cloudTimer = 2.2;
    gustTimer = 5;
  }

  function takeEvents() {
    return state.events.splice(0, state.events.length);
  }

  return { state, step, start, takeEvents };
}
