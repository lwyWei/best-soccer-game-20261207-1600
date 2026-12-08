// render.js — draws one frame: the pitch, the goals, the two teams,
// the ball, the scoreboard and the screen overlays (title, goal, full time).
import { PITCH, TEAMS } from './config.js';
import { drawPitch, drawGoals } from './pitch.js';
import { drawBall } from './ball.js';
import { drawPlayer, allPlayers } from './teams.js';
import { drawScoreboard, drawStamina, drawControlsHelp } from './scoreboard.js';
import { clockText } from './match.js';

function overlayPanel(ctx, lines) {
  const w = 560;
  const h = 92 + lines.length * 34;
  const x = (PITCH.width - w) / 2;
  const y = (PITCH.height - h) / 2;
  ctx.fillStyle = 'rgba(8,18,12,0.82)';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 14);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.4)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  lines.forEach((line, i) => {
    ctx.fillStyle = line.color || '#ffffff';
    ctx.font = line.font || '20px system-ui, sans-serif';
    ctx.fillText(line.text, PITCH.width / 2, y + 52 + i * 34);
  });
}

export function renderTitle(ctx, match) {
  drawPitch(ctx);
  drawGoals(ctx);
  ctx.fillStyle = 'rgba(8,18,12,0.45)';
  ctx.fillRect(0, 0, PITCH.width, PITCH.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe14d';
  ctx.font = 'bold 64px system-ui, sans-serif';
  ctx.fillText('POCKET CUP', PITCH.width / 2, 118);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 30px system-ui, sans-serif';
  ctx.fillText('Azure FC  vs  Crimson FC', PITCH.width / 2, 166);
  ctx.font = '18px system-ui, sans-serif';
  ctx.fillStyle = '#d7ffd7';
  ctx.fillText('Five-a-side soccer · two minutes · most goals wins', PITCH.width / 2, 196);
  overlayPanel(ctx, [
    { text: 'WASD / Arrows — move     SPACE — shoot     X or Click — pass', font: '17px system-ui, sans-serif' },
    { text: 'Hold SHIFT to sprint (uses stamina) · M to mute', font: '17px system-ui, sans-serif' },
    { text: 'Press ENTER or click to kick off', color: '#ffe14d', font: 'bold 22px system-ui, sans-serif' },
  ]);
}

export function renderGoal(ctx, match) {
  drawPitch(ctx);
  drawGoals(ctx);
  for (const p of allPlayers(match.teams)) drawPlayer(ctx, p, TEAMS[p.team], false);
  drawBall(ctx, match.ball);
  drawScoreboard(ctx, match);
  // Big flashing GOAL banner.
  const pulse = 0.75 + 0.25 * Math.sin(match.now * 10);
  ctx.save();
  ctx.globalAlpha = pulse;
  ctx.fillStyle = '#ffe14d';
  ctx.font = 'bold 84px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = 'rgba(0,0,0,0.6)';
  ctx.shadowBlur = 18;
  ctx.fillText('GOAL!', PITCH.width / 2, PITCH.height / 2 - 40);
  ctx.restore();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.fillText(match.goalMessage, PITCH.width / 2, PITCH.height / 2 + 30);
  ctx.font = '20px system-ui, sans-serif';
  ctx.fillText(`${TEAMS.home.short} ${match.score.home}  -  ${match.score.away} ${TEAMS.away.short}`, PITCH.width / 2, PITCH.height / 2 + 66);
}

export function renderFullTime(ctx, match) {
  drawPitch(ctx);
  drawGoals(ctx);
  ctx.fillStyle = 'rgba(8,18,12,0.55)';
  ctx.fillRect(0, 0, PITCH.width, PITCH.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe14d';
  ctx.font = 'bold 58px system-ui, sans-serif';
  ctx.fillText('FULL TIME', PITCH.width / 2, 150);
  const winnerLine =
    match.winner === 'draw'
      ? 'It ends all square — a draw!'
      : match.winner === 'home'
        ? 'Azure FC win the Pocket Cup!'
        : 'Crimson FC win the Pocket Cup!';
  overlayPanel(ctx, [
    { text: `${TEAMS.home.name}  ${match.score.home}  -  ${match.score.away}  ${TEAMS.away.name}`, font: 'bold 30px system-ui, sans-serif' },
    { text: winnerLine, color: '#ffe14d', font: 'bold 22px system-ui, sans-serif' },
    { text: 'Press R to play again', font: '18px system-ui, sans-serif' },
  ]);
}

export function renderPlay(ctx, match) {
  drawPitch(ctx);
  drawGoals(ctx);
  for (const p of allPlayers(match.teams)) {
    drawPlayer(ctx, p, TEAMS[p.team], p.controlled && match.phase === 'play');
  }
  drawBall(ctx, match.ball);
  drawScoreboard(ctx, match);
  drawStamina(ctx, match);
  drawControlsHelp(ctx);
  if (match.phase === 'kickoff') {
    ctx.fillStyle = 'rgba(8,18,12,0.45)';
    ctx.fillRect(0, 0, PITCH.width, PITCH.height);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 44px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(match.kickoffTeam === 'home' ? 'Azure FC kick off' : 'Crimson FC kick off', PITCH.width / 2, PITCH.height / 2);
    ctx.font = '18px system-ui, sans-serif';
    ctx.fillText(`Match clock ${clockText(match)}`, PITCH.width / 2, PITCH.height / 2 + 44);
  }
}
