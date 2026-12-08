// pitch.js — draws the soccer pitch: grass stripes, boundary lines,
// centre circle, penalty boxes and the two goals with nets.
import { PITCH } from './config.js';

const STRIPE_COUNT = 10;

export function pitchBounds() {
  const m = PITCH.margin;
  return { x: m, y: m, w: PITCH.width - m * 2, h: PITCH.height - m * 2 };
}

export function goalMouth(teamKey) {
  const b = pitchBounds();
  const top = b.y + (b.h - PITCH.goalWidth) / 2;
  const bottom = top + PITCH.goalWidth;
  const x = teamKey === 'home' ? b.x : b.x + b.w;
  return { x, top, bottom, centerY: (top + bottom) / 2 };
}

export function drawPitch(ctx) {
  const b = pitchBounds();
  // Grass: alternating mowing stripes.
  const stripeW = b.w / STRIPE_COUNT;
  for (let i = 0; i < STRIPE_COUNT; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#3f9e4d' : '#379144';
    ctx.fillRect(b.x + i * stripeW, b.y, stripeW + 1, b.h);
  }
  // Outer grass border.
  ctx.fillStyle = '#2f7d3a';
  ctx.fillRect(0, 0, PITCH.width, PITCH.margin);
  ctx.fillRect(0, PITCH.height - PITCH.margin, PITCH.width, PITCH.margin);
  ctx.fillRect(0, 0, PITCH.margin, PITCH.height);
  ctx.fillRect(PITCH.width - PITCH.margin, 0, PITCH.margin, PITCH.height);

  ctx.strokeStyle = 'rgba(255,255,255,0.92)';
  ctx.lineWidth = PITCH.lineWidth;
  ctx.fillStyle = 'rgba(255,255,255,0.92)';

  // Boundary.
  ctx.strokeRect(b.x, b.y, b.w, b.h);
  // Halfway line and centre circle.
  ctx.beginPath();
  ctx.moveTo(b.x + b.w / 2, b.y);
  ctx.lineTo(b.x + b.w / 2, b.y + b.h);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(b.x + b.w / 2, b.y + b.h / 2, 70, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(b.x + b.w / 2, b.y + b.h / 2, 4, 0, Math.PI * 2);
  ctx.fill();
  // Penalty boxes and six-yard boxes, both ends.
  for (const side of [0, 1]) {
    const x0 = side === 0 ? b.x : b.x + b.w;
    const dir = side === 0 ? 1 : -1;
    ctx.strokeRect(Math.min(x0, x0 + dir * 130), b.y + 95, 130, b.h - 190);
    ctx.strokeRect(Math.min(x0, x0 + dir * 55), b.y + 165, 55, b.h - 330);
    // Penalty spot.
    ctx.beginPath();
    ctx.arc(x0 + dir * 95, b.y + b.h / 2, 4, 0, Math.PI * 2);
    ctx.fill();
    // Corner arcs.
    for (const cy of [b.y, b.y + b.h]) {
      ctx.beginPath();
      ctx.arc(x0, cy, 14, side === 0 ? (cy === b.y ? 0 : -Math.PI / 2) : (cy === b.y ? Math.PI / 2 : Math.PI), side === 0 ? (cy === b.y ? Math.PI / 2 : 0) : (cy === b.y ? Math.PI : Math.PI * 1.5));
      ctx.stroke();
    }
  }
}

export function drawGoals(ctx) {
  const b = pitchBounds();
  for (const teamKey of ['home', 'away']) {
    const mouth = goalMouth(teamKey);
    const dir = teamKey === 'home' ? -1 : 1;
    const gx = mouth.x + dir * 0;
    // Net: translucent white box behind the line.
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    ctx.fillRect(Math.min(gx, gx + dir * PITCH.goalDepth), mouth.top, PITCH.goalDepth, PITCH.goalWidth);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 4;
    ctx.strokeRect(Math.min(gx, gx + dir * PITCH.goalDepth), mouth.top, PITCH.goalDepth, PITCH.goalWidth);
    // Net mesh.
    ctx.strokeStyle = 'rgba(255,255,255,0.45)';
    ctx.lineWidth = 1;
    for (let i = 1; i < 5; i++) {
      const y = mouth.top + (PITCH.goalWidth / 5) * i;
      ctx.beginPath();
      ctx.moveTo(gx, y);
      ctx.lineTo(gx + dir * PITCH.goalDepth, y);
      ctx.stroke();
    }
    for (let i = 1; i < 3; i++) {
      const x = gx + dir * (PITCH.goalDepth / 3) * i;
      ctx.beginPath();
      ctx.moveTo(x, mouth.top);
      ctx.lineTo(x, mouth.bottom);
      ctx.stroke();
    }
    // Posts.
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(mouth.x, mouth.top, 5, 0, Math.PI * 2);
    ctx.arc(mouth.x, mouth.bottom, 5, 0, Math.PI * 2);
    ctx.fill();
    void b;
  }
}
