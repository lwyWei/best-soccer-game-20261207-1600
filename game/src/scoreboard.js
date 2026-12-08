// scoreboard.js — the HUD: scoreboard with both teams and the clock,
// the stamina bar of the controlled player, and the controls help line.
import { PITCH, TEAMS } from './config.js';
import { clockText } from './match.js';

export function drawScoreboard(ctx, match) {
  const cx = PITCH.width / 2;
  const w = 340;
  const h = 52;
  const x = cx - w / 2;
  const y = 10;
  ctx.fillStyle = 'rgba(10,20,14,0.78)';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 10);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.textBaseline = 'middle';
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.fillStyle = TEAMS.home.color;
  ctx.textAlign = 'right';
  ctx.fillText('AZU', x + 78, y + h / 2);
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.fillText(`${match.score.home}  -  ${match.score.away}`, cx, y + h / 2 - 1);
  ctx.fillStyle = TEAMS.away.color;
  ctx.textAlign = 'left';
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.fillText('CRI', x + w - 78, y + h / 2);

  // The clock sits in its own chip under the score.
  const cw = 84;
  ctx.fillStyle = match.clock <= 15 && match.phase === 'play' ? '#c0392b' : 'rgba(10,20,14,0.78)';
  ctx.beginPath();
  ctx.roundRect(cx - cw / 2, y + h + 6, cw, 30, 8);
  ctx.fill();
  ctx.fillStyle = '#ffe14d';
  ctx.font = 'bold 19px system-ui, monospace';
  ctx.textAlign = 'center';
  ctx.fillText(clockText(match), cx, y + h + 22);
}

export function drawStamina(ctx, match) {
  const p = match.controlled;
  if (!p || match.phase !== 'play') return;
  const w = 150;
  const h = 10;
  const x = 16;
  const y = PITCH.height - 26;
  ctx.fillStyle = 'rgba(10,20,14,0.7)';
  ctx.beginPath();
  ctx.roundRect(x - 6, y - 18, w + 12, h + 24, 8);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 11px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('STAMINA  (hold SHIFT to sprint)', x, y - 8);
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 5);
  ctx.fill();
  ctx.fillStyle = p.stamina > 30 ? '#7be382' : '#ff6b5e';
  ctx.beginPath();
  ctx.roundRect(x, y, Math.max(4, (w * p.stamina) / 100), h, 5);
  ctx.fill();
}

export function drawControlsHelp(ctx) {
  ctx.fillStyle = 'rgba(10,20,14,0.7)';
  ctx.beginPath();
  ctx.roundRect(PITCH.width - 356, PITCH.height - 34, 340, 22, 8);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = '12px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('WASD / Arrows move · SPACE shoot · X or Click pass · M mute', PITCH.width - 186, PITCH.height - 22);
}
