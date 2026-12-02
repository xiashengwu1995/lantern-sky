// Lantern Sky — tuning numbers in one place, so the feel can be retuned
// without touching the world or the renderer.

export const WIDTH = 960;
export const HEIGHT = 640;
export const STEP = 1 / 60;
export const LIVES = 3;

export const BEST_KEY = 'lantern-sky-best';

// The lantern's flight.
export const LANTERN_RADIUS = 22;
export const STEER_ACCEL = 900;
export const STEER_MAX_SPEED = 330;
export const BURN_ACCEL = 300;
export const SINK_ACCEL = 70;
export const RISE_MAX_SPEED = 175;
export const SINK_MAX_SPEED = 150;

// Fuel: burning drains it, embers refill it.
export const FUEL_MAX = 100;
export const BURN_DRAIN = 24;
export const EMBER_FUEL = 16;
export const GOLD_FUEL = 30;

// Scoring: embers pay for risk — the closer to a cloud, the more a spark is worth.
export const EMBER_SCORE = 10;
export const GOLD_SCORE = 50;
export const RISK_SCORE = 25;
export const RISK_DISTANCE = 130;

// One wave every WAVE_METERS of altitude; each wave makes the sky busier.
export const WAVE_METERS = 300;
export const ALTITUDE_RATE = 9;

export const EMBER_SPAWN_SECONDS = 0.55;
export const CLOUD_SPAWN_SECONDS = 1.5;
export const GUST_SPAWN_SECONDS = 4.5;
