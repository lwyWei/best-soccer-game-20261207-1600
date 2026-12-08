// ai.js — the brains of the non-controlled players: pressing opponents,
// supporting teammates, goalkeepers tracking the ball, and AI shooting
// and passing when the moment is right.
import { AI, PHYSICS } from './config.js';
import { pitchBounds, goalMouth } from './pitch.js';
import { steerToward } from './players.js';
import { passBall, findPassTarget, passReceiver } from './pass.js';
import { shootBall, shootChance } from './shoot.js';

function attackDirection(teamKey) {
  return teamKey === 'home' ? 1 : -1; // home attacks right, away attacks left
}

function formationSpot(player, ball, teamKey) {
  const b = pitchBounds();
  const dir = attackDirection(teamKey);
  // Formation spots shift toward the ball: the team presses up as one.
  const shiftX = (ball.x - (b.x + b.w / 2)) * 0.28 * dir;
  const shiftY = (ball.y - (b.y + b.h / 2)) * 0.22;
  const fx = player.role === 'GK' ? player.homeX : player.homeX;
  const baseX = teamKey === 'home' ? b.x + fx * b.w : b.x + (1 - fx) * b.w;
  const baseY = b.y + player.homeY * b.h;
  return { x: baseX + shiftX * (player.role === 'GK' ? 0.15 : 1), y: baseY + shiftY };
}

function goalkeeperSpot(player, ball, teamKey) {
  const mouth = goalMouth(teamKey);
  const b = pitchBounds();
  const lineX = teamKey === 'home' ? b.x + AI.goalkeeperLine : b.x + b.w - AI.goalkeeperLine;
  const y = mouth.centerY + (ball.y - mouth.centerY) * AI.goalkeeperTrack;
  return { x: lineX, y: Math.max(mouth.top + 10, Math.min(mouth.bottom - 10, y)) };
}

export function updateAIPlayer(player, teams, ball, dt, now, onEvent) {
  const team = teams[player.team];
  const opponents = teams[player.team === 'home' ? 'away' : 'home'].players;
  const mates = team.players;
  const ballOwnedByUs = ball.owner && ball.owner.team === player.team;
  const ballOwnedByThem = ball.owner && ball.owner.team !== player.team;

  if (player.role === 'GK') {
    const spot = goalkeeperSpot(player, ball, player.team);
    const sprint = Math.hypot(ball.x - player.x, ball.y - player.y) < 90;
    steerToward(player, spot.x, spot.y, dt, sprint);
    return;
  }

  // With the ball: the AI dribbles upfield, shoots when the chance is good,
  // or passes to a mate in space.
  if (ball.owner === player) {
    const dir = attackDirection(player.team);
    const oppGoal = player.team === 'home' ? 'away' : 'home';
    const chance = shootChance(player, oppGoal);
    if (chance > 0.32 && Math.random() < dt * 2.2) {
      shootBall(ball, player, oppGoal);
      onEvent('shoot', player);
      return;
    }
    // Pass if a defender is breathing down our neck.
    let nearestFoe = 1e9;
    for (const foe of opponents) nearestFoe = Math.min(nearestFoe, Math.hypot(foe.x - player.x, foe.y - player.y));
    if (nearestFoe < 70 && Math.random() < dt * 1.6) {
      const target = findPassTarget(player, mates, player.x + dir * 300, player.y + (Math.random() * 240 - 120));
      if (target && passBall(ball, player, target)) {
        onEvent('pass', player);
        return;
      }
    }
    // Dribble toward the opponent's goal, steering around the nearest foe.
    const mouth = goalMouth(oppGoal);
    let tx = mouth.x - dir * 60;
    let ty = mouth.centerY + (player.y < mouth.centerY ? 40 : -40);
    for (const foe of opponents) {
      const d = Math.hypot(foe.x - player.x, foe.y - player.y);
      if (d < 60) { tx += (player.x - foe.x) * 0.8; ty += (player.y - foe.y) * 0.8; }
    }
    steerToward(player, tx, ty, dt, true);
    return;
  }

  // Our team has the ball: support the carrier.
  if (ballOwnedByUs) {
    const receiver = passReceiver(ball, mates);
    if (receiver === player) {
      steerToward(player, ball.x, ball.y, dt, true);
      return;
    }
    const spot = formationSpot(player, ball, player.team);
    // Spread out: keep a little distance from the nearest mate.
    let sx = spot.x;
    let sy = spot.y;
    for (const mate of mates) {
      if (mate === player) continue;
      const d = Math.hypot(mate.x - sx, mate.y - sy);
      if (d < AI.supportSpread * 0.6) {
        sx += (sx - mate.x) * 0.4;
        sy += (sy - mate.y) * 0.4;
      }
    }
    steerToward(player, sx, sy, dt, false);
    return;
  }

  // Their ball or a loose ball: the nearest two press, the rest hold shape.
  const dBall = Math.hypot(ball.x - player.x, ball.y - player.y);
  const matesSorted = [...mates].filter((p) => p.role !== 'GK')
    .sort((a, b) => Math.hypot(ball.x - a.x, ball.y - a.y) - Math.hypot(ball.x - b.x, ball.y - b.y));
  const pressRank = matesSorted.indexOf(player);
  if ((pressRank === 0 || (pressRank === 1 && dBall < AI.pressRadius)) && ballOwnedByThem) {
    steerToward(player, ball.x, ball.y, dt, true);
  } else if (!ball.owner && pressRank === 0) {
    steerToward(player, ball.x, ball.y, dt, true);
  } else {
    const spot = formationSpot(player, ball, player.team);
    steerToward(player, spot.x, spot.y, dt, false);
  }
}
