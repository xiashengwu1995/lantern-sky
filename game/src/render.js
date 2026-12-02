// Everything the eye sees: a night sky, a paper lantern, and the things
// that want it down. The HUD is painted on the canvas, so a screenshot
// always shows the score, the lives and the wave at a glance.

import { HEIGHT, LANTERN_RADIUS, WIDTH } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawSky(ctx, state, time) {
  const sky = ctx.createLinearGradient(0, 0, 0, HEIGHT);
  sky.addColorStop(0, '#0b1030');
  sky.addColorStop(0.55, '#1b2350');
  sky.addColorStop(1, '#3a2b63');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  for (const star of state.stars) {
    const alpha = 0.35 + 0.65 * Math.abs(Math.sin(time * 1.4 + star.tw));
    ctx.globalAlpha = alpha;
    ctx.fillStyle = '#dfe6ff';
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // The moon, high and calm, clear of the wave readout.
  ctx.fillStyle = '#f4ead0';
  ctx.beginPath();
  ctx.arc(WIDTH - 210, 76, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e2d3a8';
  ctx.beginPath();
  ctx.arc(WIDTH - 222, 66, 7, 0, Math.PI * 2);
  ctx.arc(WIDTH - 196, 88, 5, 0, Math.PI * 2);
  ctx.fill();

  // Rooftops far below, where the lanterns are launched from.
  ctx.fillStyle = '#141a38';
  ctx.beginPath();
  ctx.moveTo(0, HEIGHT);
  ctx.lineTo(0, HEIGHT - 74);
  ctx.lineTo(90, HEIGHT - 108);
  ctx.lineTo(180, HEIGHT - 66);
  ctx.lineTo(300, HEIGHT - 96);
  ctx.lineTo(430, HEIGHT - 60);
  ctx.lineTo(560, HEIGHT - 104);
  ctx.lineTo(700, HEIGHT - 70);
  ctx.lineTo(820, HEIGHT - 98);
  ctx.lineTo(960, HEIGHT - 64);
  ctx.lineTo(960, HEIGHT);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffd76a';
  for (let i = 0; i < 14; i += 1) {
    const wx = ((i * 137) % 920) + 20;
    const wy = HEIGHT - 46 - ((i * 53) % 40);
    if (Math.sin(time * 0.8 + i) > -0.2) ctx.fillRect(wx, wy, 5, 6);
  }
}

function drawGusts(ctx, state) {
  for (const gust of state.gusts) {
    const alpha = Math.min(0.5, gust.life * 0.3);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = '#5ee6d8';
    ctx.fillRect(0, gust.y, WIDTH, gust.h);
    ctx.fillStyle = '#0b1030';
    ctx.font = 'bold 26px sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    const arrow = gust.dir > 0 ? '>>> WIND >>>' : '<<< WIND <<<';
    ctx.fillText(arrow, gust.dir > 0 ? 24 : WIDTH - 250, gust.y + gust.h / 2);
    ctx.restore();
  }
}

function drawEmbers(ctx, state, time) {
  for (const ember of state.embers) {
    const pulse = 0.75 + 0.25 * Math.sin(time * 5 + ember.drift);
    const glow = ctx.createRadialGradient(ember.x, ember.y, 0, ember.x, ember.y, ember.r * 3);
    const color = ember.kind === 'gold' ? '255, 215, 106' : '255, 179, 71';
    glow.addColorStop(0, `rgba(${color}, ${0.85 * pulse})`);
    glow.addColorStop(1, `rgba(${color}, 0)`);
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(ember.x, ember.y, ember.r * 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = ember.kind === 'gold' ? '#ffe9a8' : '#ffc46b';
    ctx.beginPath();
    ctx.arc(ember.x, ember.y, ember.r * 0.62, 0, Math.PI * 2);
    ctx.fill();
    if (ember.kind === 'risk') {
      ctx.strokeStyle = '#ff5d5d';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(ember.x, ember.y, ember.r + 5, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
}

function drawClouds(ctx, state) {
  for (const cloud of state.clouds) {
    // A puffy storm cloud: three overlapping lobes, dark belly, lit rim.
    const lobes = [
      { dx: -cloud.w / 4, dy: 4, r: cloud.h * 0.42 },
      { dx: 0, dy: -cloud.h * 0.16, r: cloud.h * 0.52 },
      { dx: cloud.w / 4, dy: 4, r: cloud.h * 0.42 },
      { dx: -cloud.w / 8, dy: cloud.h * 0.22, r: cloud.h * 0.4 },
      { dx: cloud.w / 8, dy: cloud.h * 0.22, r: cloud.h * 0.4 },
    ];
    ctx.fillStyle = 'rgba(20, 20, 52, 0.95)';
    for (const lobe of lobes) {
      ctx.beginPath();
      ctx.arc(cloud.x + lobe.dx, cloud.y + lobe.dy, lobe.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = 'rgba(150, 160, 230, 0.55)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cloud.x, cloud.y - cloud.h * 0.16, cloud.h * 0.52, Math.PI * 1.05, Math.PI * 1.95);
    ctx.stroke();
    // Rain falling from the cloud's belly.
    ctx.strokeStyle = 'rgba(140, 170, 255, 0.45)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 4; i += 1) {
      const rx = cloud.x - cloud.w / 3 + i * (cloud.w / 5);
      ctx.beginPath();
      ctx.moveTo(rx, cloud.y + cloud.h / 2 - 4);
      ctx.lineTo(rx - 3, cloud.y + cloud.h / 2 + 26);
      ctx.stroke();
    }
  }
}

function drawLantern(ctx, lantern, time) {
  const { x, y } = lantern;
  const flicker = lantern.burning ? 1 + 0.12 * Math.sin(time * 22) : 1;
  const glow = ctx.createRadialGradient(x, y, 6, x, y, 74 * flicker);
  glow.addColorStop(0, 'rgba(255, 190, 90, 0.55)');
  glow.addColorStop(1, 'rgba(255, 190, 90, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(x, y, 74 * flicker, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(lantern.tilt);
  if (lantern.invuln > 0 && Math.floor(time * 10) % 2 === 0) ctx.globalAlpha = 0.45;
  // The paper body.
  const body = ctx.createLinearGradient(0, -26, 0, 26);
  body.addColorStop(0, '#ffdf8e');
  body.addColorStop(0.5, '#ff9a3c');
  body.addColorStop(1, '#e85d3d');
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.ellipse(0, 0, LANTERN_RADIUS, 27, 0, 0, Math.PI * 2);
  ctx.fill();
  // Ribs.
  ctx.strokeStyle = 'rgba(120, 40, 20, 0.55)';
  ctx.lineWidth = 1.5;
  for (const off of [-13, 0, 13]) {
    ctx.beginPath();
    ctx.ellipse(off, 0, 7, 26, 0, -Math.PI / 2, Math.PI / 2);
    ctx.stroke();
  }
  // Caps and the flame underneath.
  ctx.fillStyle = '#7a2d12';
  ctx.fillRect(-9, -32, 18, 7);
  ctx.fillRect(-7, 26, 14, 6);
  if (lantern.burning) {
    ctx.fillStyle = '#ffd76a';
    ctx.beginPath();
    ctx.moveTo(0, 34);
    ctx.quadraticCurveTo(9, 44, 0, 54);
    ctx.quadraticCurveTo(-9, 44, 0, 34);
    ctx.fill();
  }
  ctx.restore();
}

function drawParticles(ctx, state) {
  for (const particle of state.particles) {
    ctx.globalAlpha = Math.max(0, particle.life / particle.max);
    ctx.fillStyle = particle.color;
    ctx.beginPath();
    ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawHud(ctx, state) {
  ctx.textBaseline = 'alphabetic';
  // Lives, top left, as little lanterns.
  for (let i = 0; i < 3; i += 1) {
    const lx = 34 + i * 34;
    ctx.fillStyle = i < state.lives ? '#ff9a3c' : 'rgba(255, 255, 255, 0.18)';
    ctx.beginPath();
    ctx.ellipse(lx, 30, 9, 12, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('LIVES', 34, 62);

  // Score, top centre.
  ctx.textAlign = 'center';
  ctx.font = 'bold 30px sans-serif';
  ctx.fillText(String(state.score).padStart(5, '0'), WIDTH / 2, 42);
  ctx.font = 'bold 13px sans-serif';
  ctx.fillStyle = '#b9c2ff';
  ctx.fillText('SCORE', WIDTH / 2, 62);

  // Wave and altitude, top right.
  ctx.textAlign = 'right';
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText(`WAVE ${state.wave}`, WIDTH - 30, 38);
  ctx.font = 'bold 13px sans-serif';
  ctx.fillStyle = '#b9c2ff';
  ctx.fillText(`ALT ${Math.floor(state.altitude)} m`, WIDTH - 30, 60);

  // Fuel, bottom centre.
  const barW = 260;
  const barX = WIDTH / 2 - barW / 2;
  const barY = HEIGHT - 30;
  ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
  roundRect(ctx, barX - 6, barY - 6, barW + 12, 20, 10);
  ctx.fill();
  ctx.fillStyle = state.fuel < 25 ? '#ff5d5d' : '#ffb347';
  roundRect(ctx, barX, barY, barW * (state.fuel / 100), 8, 4);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 12px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('FUEL — CATCH EMBERS TO REFILL', WIDTH / 2, barY + 30);

  if (state.bannerTime > 0 && state.screen === 'play') {
    ctx.globalAlpha = Math.min(1, state.bannerTime);
    ctx.fillStyle = '#ffe9a8';
    ctx.font = 'bold 26px sans-serif';
    ctx.fillText(state.banner, WIDTH / 2, 110);
    ctx.globalAlpha = 1;
  }
}

function drawTitle(ctx, state, best) {
  ctx.fillStyle = 'rgba(8, 10, 32, 0.45)';
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 64px sans-serif';
  ctx.fillText('LANTERN SKY', WIDTH / 2, 190);
  ctx.fillStyle = '#ffffff';
  ctx.font = '22px sans-serif';
  ctx.fillText('Keep one small lantern flying through the night.', WIDTH / 2, 232);
  ctx.fillStyle = '#b9c2ff';
  ctx.font = '17px sans-serif';
  ctx.fillText('HOLD  ↑ / SPACE  to burn and rise  •  RELEASE to sink', WIDTH / 2, 300);
  ctx.fillText('←  →  or MOUSE to steer  •  Catch embers for fuel and points', WIDTH / 2, 328);
  ctx.fillText('Embers near storm clouds pay double  •  Gold embers pay five times', WIDTH / 2, 356);
  ctx.fillText('Rain clouds cost a life — you carry three.  P pauses.', WIDTH / 2, 384);
  ctx.fillStyle = '#ffd76a';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText(best > 0 ? `BEST  ${best}` : 'PRESS ENTER OR CLICK TO BEGIN', WIDTH / 2, 448);
  if (best > 0) {
    ctx.fillStyle = '#ffffff';
    ctx.font = '20px sans-serif';
    ctx.fillText('PRESS ENTER OR CLICK TO BEGIN', WIDTH / 2, 482);
  }
}

function drawPaused(ctx) {
  ctx.fillStyle = 'rgba(8, 10, 32, 0.6)';
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 44px sans-serif';
  ctx.fillText('PAUSED', WIDTH / 2, HEIGHT / 2 - 10);
  ctx.font = '18px sans-serif';
  ctx.fillStyle = '#b9c2ff';
  ctx.fillText('Press P to keep flying', WIDTH / 2, HEIGHT / 2 + 30);
}

function drawOver(ctx, state, best) {
  ctx.fillStyle = 'rgba(8, 10, 32, 0.62)';
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ff9a7a';
  ctx.font = 'bold 52px sans-serif';
  ctx.fillText('THE LANTERN FADES', WIDTH / 2, 220);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 30px sans-serif';
  ctx.fillText(`FINAL SCORE  ${state.score}`, WIDTH / 2, 292);
  ctx.fillStyle = '#ffd76a';
  ctx.font = '20px sans-serif';
  ctx.fillText(`BEST  ${best}      •      WAVE ${state.wave}      •      ALT ${Math.floor(state.altitude)} m`, WIDTH / 2, 336);
  ctx.fillStyle = '#ffffff';
  ctx.font = '20px sans-serif';
  ctx.fillText('Press R to fly again', WIDTH / 2, 400);
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');

  function draw(state, screen, best) {
    const time = state.time;
    drawSky(ctx, state, time);
    if (screen === SCREEN_TITLE) {
      drawEmbers(ctx, state, time);
      drawLantern(ctx, { ...state.lantern, x: WIDTH / 2, y: HEIGHT * 0.6 + Math.sin(time * 1.2) * 10, burning: true, invuln: 0, tilt: 0 }, time);
      drawTitle(ctx, state, best);
      return;
    }
    drawGusts(ctx, state);
    drawEmbers(ctx, state, time);
    drawClouds(ctx, state);
    drawParticles(ctx, state);
    drawLantern(ctx, state.lantern, time);
    drawHud(ctx, state);
    if (state.flash > 0) {
      ctx.fillStyle = `rgba(255, 60, 60, ${state.flash * 0.7})`;
      ctx.fillRect(0, 0, WIDTH, HEIGHT);
    }
    if (screen === SCREEN_PAUSED) drawPaused(ctx);
    if (screen === SCREEN_OVER) drawOver(ctx, state, best);
  }

  return { draw };
}
