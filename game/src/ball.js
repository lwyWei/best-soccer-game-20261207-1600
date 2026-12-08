// ball.js — the soccer ball: position, velocity, friction, bouncing off the
// pitch walls and the goal posts, and goal detection at both ends.
import { PITCH, PHYSICS } from './config.js';
import { pitchBounds, goalMouth } from './pitch.js';

export function createBall() {
  return {
    x: PITCH.width / 2,
    y: PITCH.height / 2,
    vx: 0,
    vy: 0,
    z: 0, // visual height when the ball rises on a shot
    vz: 0,
    spin: 0,
    owner: null, // the player currently dribbling it, or null when loose
    lastTouch: null,
  };
}

export function resetBall(ball, x, y) {
  ball.x = x;
  ball.y = y;
  ball.vx = 0;
  ball.vy = 0;
  ball.z = 0;
  ball.vz = 0;
  ball.owner = null;
}

export function kickBall(ball, vx, vy, vz = 0) {
  ball.owner = null;
  ball.vx = vx;
  ball.vy = vy;
  ball.vz = vz;
  const speed = Math.hypot(vx, vy);
  if (speed > PHYSICS.ballMaxSpeed) {
    const k = PHYSICS.ballMaxSpeed / speed;
    ball.vx *= k;
    ball.vy *= k;
  }
}

// Step the ball one frame. Returns 'home' or 'away' when a goal is scored,
// i.e. the team that just scored, or null.
export function updateBall(ball, dt) {
  if (ball.owner) {
    // Dribbling: the ball rides just ahead of its carrier.
    const o = ball.owner;
    const dx = Math.cos(o.facing) * PHYSICS.dribbleDistance;
    const dy = Math.sin(o.facing) * PHYSICS.dribbleDistance;
    ball.x = o.x + dx;
    ball.y = o.y + dy;
    ball.vx = o.vx;
    ball.vy = o.vy;
    ball.z = 0;
    return null;
  }
  const friction = Math.pow(PHYSICS.ballFriction, dt * 60);
  ball.vx *= friction;
  ball.vy *= friction;
  ball.x += ball.vx * dt;
  ball.y += ball.vy * dt;
  ball.spin += Math.hypot(ball.vx, ball.vy) * dt * 0.02;
  if (ball.z > 0 || ball.vz !== 0) {
    ball.vz -= 900 * dt; // gravity pulls a rising shot back down
    ball.z += ball.vz * dt;
    if (ball.z <= 0) { ball.z = 0; ball.vz = 0; }
  }
  if (Math.hypot(ball.vx, ball.vy) < 4) { ball.vx = 0; ball.vy = 0; }

  const b = pitchBounds();
  const homeMouth = goalMouth('home');
  const awayMouth = goalMouth('away');
  const r = PHYSICS.ballRadius;

  // Goal detection: the ball crossed the line inside the mouth.
  if (ball.x - r <= b.x && ball.y > homeMouth.top && ball.y < homeMouth.bottom) return 'away';
  if (ball.x + r >= b.x + b.w && ball.y > awayMouth.top && ball.y < awayMouth.bottom) return 'home';

  // Walls: bounce everywhere except the goal mouths.
  if (ball.x - r < b.x) {
    if (ball.y <= homeMouth.top || ball.y >= homeMouth.bottom) {
      ball.x = b.x + r;
      ball.vx = Math.abs(ball.vx) * 0.55;
    }
  }
  if (ball.x + r > b.x + b.w) {
    if (ball.y <= awayMouth.top || ball.y >= awayMouth.bottom) {
      ball.x = b.x + b.w - r;
      ball.vx = -Math.abs(ball.vx) * 0.55;
    }
  }
  if (ball.y - r < b.y) { ball.y = b.y + r; ball.vy = Math.abs(ball.vy) * 0.55; }
  if (ball.y + r > b.y + b.h) { ball.y = b.y + b.h - r; ball.vy = -Math.abs(ball.vy) * 0.55; }

  // Goal posts: a small bounce so shots can rattle the woodwork.
  for (const mouth of [homeMouth, awayMouth]) {
    for (const py of [mouth.top, mouth.bottom]) {
      const dx = ball.x - mouth.x;
      const dy = ball.y - py;
      const d = Math.hypot(dx, dy);
      if (d > 0 && d < r + 5) {
        const nx = dx / d;
        const ny = dy / d;
        const dot = ball.vx * nx + ball.vy * ny;
        if (dot < 0) {
          ball.vx -= 2 * dot * nx;
          ball.vy -= 2 * dot * ny;
          ball.vx *= 0.7;
          ball.vy *= 0.7;
        }
      }
    }
  }
  return null;
}

export function drawBall(ctx, ball) {
  const shadowScale = 1 - Math.min(ball.z / 120, 0.5);
  ctx.fillStyle = 'rgba(0,0,0,0.30)';
  ctx.beginPath();
  ctx.ellipse(ball.x, ball.y + 4, PHYSICS.ballRadius * shadowScale, PHYSICS.ballRadius * 0.55 * shadowScale, 0, 0, Math.PI * 2);
  ctx.fill();
  const by = ball.y - ball.z;
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#222222';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(ball.x, by, PHYSICS.ballRadius, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Classic pentagon patches, rotated by the ball's spin.
  ctx.fillStyle = '#222222';
  ctx.beginPath();
  ctx.arc(ball.x + Math.cos(ball.spin) * 4, by + Math.sin(ball.spin) * 4, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(ball.x - Math.cos(ball.spin + 1.2) * 5, by - Math.sin(ball.spin + 1.2) * 5, 2.2, 0, Math.PI * 2);
  ctx.fill();
}
