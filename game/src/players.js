// players.js — player movement: acceleration, sprinting with stamina,
// and keeping players inside the pitch.
import { PHYSICS } from './config.js';
import { pitchBounds } from './pitch.js';

export function movePlayer(player, dx, dy, dt, sprinting) {
  const len = Math.hypot(dx, dy);
  let speed = PHYSICS.playerMaxSpeed;
  if (sprinting && player.stamina > 1 && len > 0) {
    speed *= PHYSICS.sprintMultiplier;
    player.stamina = Math.max(0, player.stamina - PHYSICS.staminaSprintDrain * dt);
  } else {
    player.stamina = Math.min(PHYSICS.staminaMax, player.stamina + PHYSICS.staminaRegen * dt);
  }
  if (len > 0) {
    const nx = dx / len;
    const ny = dy / len;
    player.vx += nx * PHYSICS.playerAccel * dt;
    player.vy += ny * PHYSICS.playerAccel * dt;
    player.facing = Math.atan2(ny, nx);
  }
  // Friction + speed cap.
  const f = Math.pow(PHYSICS.playerFriction, dt * 60);
  player.vx *= f;
  player.vy *= f;
  const v = Math.hypot(player.vx, player.vy);
  if (v > speed) {
    player.vx = (player.vx / v) * speed;
    player.vy = (player.vy / v) * speed;
  }
  player.x += player.vx * dt;
  player.y += player.vy * dt;
  // Stay on the pitch (goalkeepers may step a little behind their line).
  const b = pitchBounds();
  const pad = PHYSICS.playerRadius;
  player.x = Math.max(b.x - 20 + pad, Math.min(b.x + b.w + 20 - pad, player.x));
  player.y = Math.max(b.y + pad, Math.min(b.y + b.h - pad, player.y));
}

export function steerToward(player, tx, ty, dt, sprinting) {
  const dx = tx - player.x;
  const dy = ty - player.y;
  const d = Math.hypot(dx, dy);
  if (d < 6) {
    movePlayer(player, 0, 0, dt, false);
    return;
  }
  movePlayer(player, dx / d, dy / d, dt, sprinting && d > 60);
}

// A defender close enough to the ball carrier steals it.
export function tryTackle(defender, ball, now) {
  if (ball.owner && ball.owner.team !== defender.team && now - defender.tackleAt > PHYSICS.tackleCooldown) {
    const d = Math.hypot(ball.x - defender.x, ball.y - defender.y);
    if (d < PHYSICS.tackleRadius) {
      defender.tackleAt = now;
      ball.owner = defender;
      ball.vx = 0;
      ball.vy = 0;
      return true;
    }
  }
  return false;
}

// The loose ball is picked up by the first player who reaches it.
export function tryPickup(player, ball) {
  if (ball.owner) return false;
  const d = Math.hypot(ball.x - player.x, ball.y - player.y);
  if (d < PHYSICS.playerRadius + PHYSICS.ballRadius + 2) {
    ball.owner = player;
    ball.vx = 0;
    ball.vy = 0;
    return true;
  }
  return false;
}
