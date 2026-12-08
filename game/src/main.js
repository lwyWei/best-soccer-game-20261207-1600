// main.js — the game loop and glue: input drives the controlled player,
// the AI drives everyone else, the ball decides goals, and the match
// state machine decides which screen is drawn. Query params stage a
// screenshot: ?demo=title|play|goal|end (defaults to the title screen).
import { PITCH } from './config.js';
import { createMatch, startMatch, onGoal, updateMatchClock, updateMatchPhase, pickControlled } from './match.js';
import { updateBall } from './ball.js';
import { movePlayer, tryTackle, tryPickup } from './players.js';
import { updateAIPlayer } from './ai.js';
import { passBall, findPassTarget } from './pass.js';
import { shootBall } from './shoot.js';
import { createInput, moveVector, consumePresses } from './input.js';
import { renderTitle, renderGoal, renderFullTime, renderPlay } from './render.js';
import { ensureAudio, kickSound, whistleSound, cheerSound, groanSound, toggleMute } from './sound.js';
import { allPlayers } from './teams.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const demo = params.get('demo');

const match = createMatch();
const input = createInput(canvas);
const statusEl = document.getElementById('status');
// Debug handle for automated play-testing (read-only state snapshot).
window.__pocketCup = match;

function fitCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = PITCH.width * dpr;
  canvas.height = PITCH.height * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
fitCanvas();
window.addEventListener('resize', fitCanvas);

function announce(text) {
  if (statusEl) statusEl.textContent = text;
}

function onAIEvent(kind, player) {
  if (kind === 'shoot' || kind === 'pass') kickSound(kind === 'shoot' ? 1 : 0.6);
}

// Stage a deterministic scene for screenshots.
function applyDemo() {
  if (demo === 'play') {
    startMatch(match);
    match.phase = 'play';
    match.score = { home: 1, away: 0 };
    match.clock = 72;
    match.ball.owner = null;
    match.ball.x = PITCH.width / 2 + 90;
    match.ball.y = PITCH.height / 2 - 60;
    match.ball.vx = 260;
    match.ball.vy = 120;
    pickControlled(match);
  } else if (demo === 'goal') {
    startMatch(match);
    match.phase = 'goal';
    match.score = { home: 2, away: 1 };
    match.clock = 34;
    match.goalScorer = 'home';
    match.goalMessage = 'Azure FC scores!';
    match.ball.x = PITCH.width - 60;
    match.ball.y = PITCH.height / 2;
    match.ball.owner = null;
    match.now = 0.4;
  } else if (demo === 'end') {
    startMatch(match);
    match.phase = 'fulltime';
    match.score = { home: 3, away: 2 };
    match.clock = 0;
    match.winner = 'home';
  }
}
applyDemo();

let lastTime = performance.now();

function frame(now) {
  const dt = Math.min((now - lastTime) / 1000, 0.05);
  lastTime = now;
  const presses = consumePresses(input);

  if (presses.mute) toggleMute();
  if (presses.start || presses.click) ensureAudio();

  if (match.phase === 'title') {
    if (presses.start || presses.click) {
      ensureAudio();
      startMatch(match);
      whistleSound(1);
      announce('Kick off! Azure FC versus Crimson FC.');
    }
  } else if (match.phase === 'fulltime') {
    if (presses.restart) {
      startMatch(match);
      whistleSound(1);
    }
  } else {
    updateMatchPhase(match, dt, (kind) => {
      if (kind === 'kickoff') whistleSound(1);
    });
    updateMatchClock(match, dt);

    if (match.phase === 'play') {
      // The user drives the controlled home player.
      const me = match.controlled;
      if (me) {
        const mv = moveVector(input);
        movePlayer(me, mv.dx, mv.dy, dt, mv.sprint);
        if (match.ball.owner === me) {
          if (presses.shoot) {
            shootBall(match.ball, me, 'away');
            kickSound(1);
          } else if (presses.pass) {
            const target = findPassTarget(me, match.teams.home.players, input.mouse.x, input.mouse.y);
            if (target && passBall(match.ball, me, target)) kickSound(0.6);
          } else if (presses.click) {
            const target = findPassTarget(me, match.teams.home.players, presses.clickX, presses.clickY);
            if (target && passBall(match.ball, me, target)) kickSound(0.6);
          }
        }
      }
      // Everyone else is AI.
      for (const p of allPlayers(match.teams)) {
        if (p === match.controlled) continue;
        updateAIPlayer(p, match.teams, match.ball, dt, match.now, onAIEvent);
      }
      // Tackles and pickups.
      for (const p of allPlayers(match.teams)) {
        if (tryTackle(p, match.ball, match.now)) kickSound(0.4);
        tryPickup(p, match.ball);
      }
      // If we lost the ball, control jumps to the nearest home outfielder.
      if (match.ball.owner && match.ball.owner.team === 'away') pickControlled(match);
      if (!match.ball.owner) pickControlled(match);
      // The ball moves; a goal ends the phase.
      const scorer = updateBall(match.ball, dt);
      if (scorer) {
        onGoal(match, scorer);
        if (scorer === 'home') { cheerSound(); announce('Goal! Azure FC scores!'); }
        else { groanSound(); announce('Goal! Crimson FC scores!'); }
      }
    } else if (match.phase === 'goal') {
      // The crowd keeps celebrating; players jog back to formation.
      for (const p of allPlayers(match.teams)) movePlayer(p, 0, 0, dt, false);
    }
  }

  if (match.phase === 'title') renderTitle(ctx, match);
  else if (match.phase === 'goal') renderGoal(ctx, match);
  else if (match.phase === 'fulltime') renderFullTime(ctx, match);
  else renderPlay(ctx, match);

  // Signal the screenshot helper that the first frame has rendered.
  window.__shotReady = true;

  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
