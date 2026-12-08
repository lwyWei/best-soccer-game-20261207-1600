// shoot.js — shooting: aim at the far corner of the opponent's goal,
// add a little error, and give the shot lift so it rises over the keeper.
import { PHYSICS } from './config.js';
import { kickBall } from './ball.js';
import { goalMouth } from './pitch.js';

export function shootBall(ball, shooter, opponentGoalTeam) {
  const mouth = goalMouth(opponentGoalTeam);
  // Aim at the far corner from the shooter: the top corner when shooting
  // from below the centre, the bottom corner otherwise.
  const cornerY = shooter.y < mouth.centerY ? mouth.bottom - 12 : mouth.top + 12;
  const dx = mouth.x - shooter.x;
  const dy = cornerY - shooter.y;
  const aim = Math.atan2(dy, dx);
  const error = (Math.random() * 2 - 1) * PHYSICS.shootSpread;
  const angle = aim + error;
  const lift = 260 + Math.random() * 120; // the shot rises off the boot
  kickBall(ball, Math.cos(angle) * PHYSICS.shootSpeed, Math.sin(angle) * PHYSICS.shootSpeed, lift);
  ball.lastTouch = shooter;
}

// How open the goal looks from a spot: used by the AI to decide when to shoot.
export function shootChance(shooter, opponentGoalTeam) {
  const mouth = goalMouth(opponentGoalTeam);
  const dx = Math.abs(mouth.x - shooter.x);
  const dy = Math.abs(mouth.centerY - shooter.y);
  const dist = Math.hypot(dx, dy);
  if (dist > 420) return 0;
  const angle = Math.atan2(Math.abs(mouth.bottom - mouth.top), dist);
  return Math.max(0, (angle - 0.1) * (1 - dist / 520));
}
