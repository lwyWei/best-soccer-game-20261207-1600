// teams.js — the two soccer teams: rosters, formations, kits and the
// starting positions for kickoff. Home (Azure FC) attacks right; the
// player controls Azure FC, the AI controls Crimson FC.
import { PITCH, TEAMS } from './config.js';
import { pitchBounds } from './pitch.js';

const FORMATION = [
  // role, x fraction of the pitch (0 = own goal), y fraction
  { role: 'GK', x: 0.06, y: 0.50 },
  { role: 'DF', x: 0.26, y: 0.22 },
  { role: 'DF', x: 0.26, y: 0.78 },
  { role: 'MF', x: 0.48, y: 0.38 },
  { role: 'FW', x: 0.66, y: 0.62 },
];

export function createTeams() {
  const teams = {};
  for (const key of ['home', 'away']) {
    const info = TEAMS[key];
    const players = FORMATION.map((slot, i) => ({
      id: `${key}-${i}`,
      team: key,
      role: slot.role,
      number: key === 'home' ? [1, 4, 5, 8, 10][i] : [1, 2, 3, 7, 9][i],
      homeX: slot.x,
      homeY: slot.y,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      facing: key === 'home' ? 0 : Math.PI,
      stamina: 100,
      tackleAt: 0,
      controlled: false,
    }));
    teams[key] = { ...info, players };
  }
  return teams;
}

// Place every player at its formation spot. `attackRight` flips the away
// team so each side defends its own goal; `kickoffTeam` puts one forward
// on the centre spot with the ball.
export function placeForKickoff(teams, kickoffTeam) {
  const b = pitchBounds();
  for (const key of ['home', 'away']) {
    const flip = key === 'away';
    for (const p of teams[key].players) {
      const fx = flip ? 1 - p.homeX : p.homeX;
      p.x = b.x + fx * b.w;
      p.y = b.y + p.homeY * b.h;
      p.vx = 0;
      p.vy = 0;
      p.facing = key === 'home' ? 0 : Math.PI;
      p.controlled = false;
    }
  }
  // The kickoff forward stands on the centre spot.
  const forward = teams[kickoffTeam].players.find((p) => p.role === 'FW');
  forward.x = PITCH.width / 2 + (kickoffTeam === 'home' ? -28 : 28);
  forward.y = PITCH.height / 2;
  forward.facing = kickoffTeam === 'home' ? 0 : Math.PI;
  return forward;
}

export function allPlayers(teams) {
  return [...teams.home.players, ...teams.away.players];
}

export function teamOf(player) {
  return player.team;
}

export function drawPlayer(ctx, player, team, isControlled) {
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.beginPath();
  ctx.ellipse(player.x, player.y + 12, 14, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  // Kit circle.
  ctx.fillStyle = team.color;
  ctx.strokeStyle = team.dark;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(player.x, player.y, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Facing tick: shows which way the player runs.
  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(player.x, player.y);
  ctx.lineTo(player.x + Math.cos(player.facing) * 15, player.y + Math.sin(player.facing) * 15);
  ctx.stroke();
  // Shirt number.
  ctx.fillStyle = team.number;
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(player.number), player.x, player.y + 0.5);
  // Controlled-player ring so the player always knows who they are.
  if (isControlled) {
    ctx.strokeStyle = '#ffe14d';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(player.x, player.y, 20, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#ffe14d';
    ctx.beginPath();
    ctx.moveTo(player.x, player.y - 30);
    ctx.lineTo(player.x - 6, player.y - 40);
    ctx.lineTo(player.x + 6, player.y - 40);
    ctx.closePath();
    ctx.fill();
  }
  // Tired players show a stamina ring when low.
  if (player.stamina < 30) {
    ctx.strokeStyle = 'rgba(255,80,80,0.9)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(player.x, player.y, 18, -Math.PI / 2, -Math.PI / 2 + (Math.PI * 2 * player.stamina) / 100);
    ctx.stroke();
  }
}
