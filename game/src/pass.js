// pass.js — passing: pick the best teammate in the aimed direction,
// lead them with the ball, and draw the pass lane while it travels.
import { PHYSICS } from './config.js';
import { kickBall } from './ball.js';

export function findPassTarget(passer, teammates, aimX, aimY) {
  const ax = aimX - passer.x;
  const ay = aimY - passer.y;
  const aimLen = Math.hypot(ax, ay);
  if (aimLen < 1) return null;
  const nx = ax / aimLen;
  const ny = ay / aimLen;
  let best = null;
  let bestScore = 0.25; // must be roughly in the aimed direction
  for (const mate of teammates) {
    if (mate === passer) continue;
    const dx = mate.x - passer.x;
    const dy = mate.y - passer.y;
    const d = Math.hypot(dx, dy);
    if (d < 20 || d > 520) continue;
    const alignment = (dx * nx + dy * ny) / d; // 1 = straight at them
    const score = alignment - d / 1400; // prefer aligned, nearer mates
    if (score > bestScore) {
      bestScore = score;
      best = mate;
    }
  }
  return best;
}

export function passBall(ball, passer, target) {
  if (!target) return false;
  // Lead the receiver: aim where they will be when the ball arrives.
  const dx = target.x - passer.x;
  const dy = target.y - passer.y;
  const d = Math.hypot(dx, dy);
  const flight = d / PHYSICS.passSpeed;
  const tx = target.x + target.vx * flight * PHYSICS.passLeadTime - passer.x;
  const ty = target.y + target.vy * flight * PHYSICS.passLeadTime - passer.y;
  const td = Math.hypot(tx, ty) || 1;
  kickBall(ball, (tx / td) * PHYSICS.passSpeed, (ty / td) * PHYSICS.passSpeed);
  ball.lastTouch = passer;
  return true;
}

// While the ball is loose after a pass, teammates run to meet it.
export function passReceiver(ball, teammates) {
  if (ball.owner) return null;
  let best = null;
  let bestD = 1e9;
  for (const mate of teammates) {
    const d = Math.hypot(ball.x - mate.x, ball.y - mate.y);
    if (d < bestD) { bestD = d; best = mate; }
  }
  return bestD < 260 ? best : null;
}
