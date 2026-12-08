// match.js — the match state machine: title, kickoff, playing, goal
// celebration and full time, plus the score and the match clock.
import { MATCH } from './config.js';
import { createBall, resetBall } from './ball.js';
import { createTeams, placeForKickoff } from './teams.js';

export function createMatch() {
  const teams = createTeams();
  const ball = createBall();
  return {
    phase: 'title', // title | kickoff | play | goal | fulltime
    teams,
    ball,
    score: { home: 0, away: 0 },
    clock: MATCH.lengthSeconds,
    phaseTimer: 0,
    goalScorer: null,
    goalMessage: '',
    kickoffTeam: 'home',
    controlled: null, // the home player the user drives
    winner: null,
    now: 0,
  };
}

export function startMatch(match) {
  match.score = { home: 0, away: 0 };
  match.clock = MATCH.lengthSeconds;
  match.kickoffTeam = 'home';
  match.winner = null;
  match.goalScorer = null;
  beginKickoff(match, 'home');
}

export function beginKickoff(match, teamKey) {
  match.kickoffTeam = teamKey;
  const forward = placeForKickoff(match.teams, teamKey);
  resetBall(match.ball, forward.x + (teamKey === 'home' ? 22 : -22), forward.y);
  match.ball.owner = forward;
  match.phase = 'kickoff';
  match.phaseTimer = MATCH.kickoffCountdownSeconds;
  pickControlled(match);
}

export function pickControlled(match) {
  // Control the home outfielder nearest the ball (never the goalkeeper).
  const home = match.teams.home.players.filter((p) => p.role !== 'GK');
  let best = home[0];
  let bestD = 1e9;
  for (const p of home) {
    const d = Math.hypot(match.ball.x - p.x, match.ball.y - p.y);
    if (d < bestD) { bestD = d; best = p; }
  }
  for (const p of match.teams.home.players) p.controlled = false;
  best.controlled = true;
  match.controlled = best;
}

// Called when a goal is scored: freeze play for the celebration, then
// kick off again for the team that conceded.
export function onGoal(match, scoringTeam) {
  match.score[scoringTeam]++;
  match.goalScorer = scoringTeam;
  match.goalMessage = scoringTeam === 'home' ? 'Azure FC scores!' : 'Crimson FC scores!';
  match.phase = 'goal';
  match.phaseTimer = MATCH.goalCelebrationSeconds;
  match.ball.vx = 0;
  match.ball.vy = 0;
}

export function updateMatchClock(match, dt) {
  if (match.phase !== 'play') return;
  match.clock -= dt;
  if (match.clock <= 0) {
    match.clock = 0;
    match.phase = 'fulltime';
    match.phaseTimer = 0;
    const { home, away } = match.score;
    match.winner = home === away ? 'draw' : home > away ? 'home' : 'away';
  }
}

export function updateMatchPhase(match, dt, onWhistle) {
  match.now += dt;
  if (match.phase === 'kickoff') {
    match.phaseTimer -= dt;
    if (match.phaseTimer <= 0) {
      match.phase = 'play';
      onWhistle('kickoff');
    }
  } else if (match.phase === 'goal') {
    match.phaseTimer -= dt;
    if (match.phaseTimer <= 0) {
      beginKickoff(match, match.goalScorer === 'home' ? 'away' : 'home');
    }
  }
}

export function clockText(match) {
  const total = Math.max(0, Math.ceil(match.clock));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function scoreText(match) {
  return `${match.score.home} - ${match.score.away}`;
}
