// config.js — every tunable number of the soccer game in one place.
// The pitch is 960 x 600 logical pixels; the canvas scales it to the window.
export const PITCH = {
  width: 960,
  height: 600,
  margin: 36, // grass border around the white lines
  goalWidth: 150, // mouth opening on the goal line
  goalDepth: 26,
  lineWidth: 3,
};

export const MATCH = {
  lengthSeconds: 120, // a full match lasts two minutes
  goalCelebrationSeconds: 2.2,
  kickoffCountdownSeconds: 1.0,
};

export const TEAMS = {
  home: { key: 'home', name: 'Azure FC', short: 'AZU', color: '#2f7de1', dark: '#1d4f96', number: '#ffffff' },
  away: { key: 'away', name: 'Crimson FC', short: 'CRI', color: '#e14b4b', dark: '#96281f', number: '#ffffff' },
};

export const PHYSICS = {
  playerRadius: 15,
  playerMaxSpeed: 235,
  playerAccel: 1500,
  playerFriction: 0.86,
  sprintMultiplier: 1.45,
  staminaMax: 100,
  staminaSprintDrain: 34, // per second while sprinting
  staminaRegen: 16, // per second while not sprinting
  ballRadius: 9,
  ballFriction: 0.985, // per frame at 60fps, scaled by dt
  ballMaxSpeed: 900,
  dribbleDistance: 24, // ball sits this far ahead of its carrier
  passSpeed: 520,
  passLeadTime: 0.25, // lead the receiver by this many seconds of travel
  shootSpeed: 780,
  shootSpread: 0.10, // radians of aim error
  tackleRadius: 26, // steal the ball when this close to the carrier
  tackleCooldown: 0.8,
};

export const AI = {
  pressRadius: 320, // opponents inside this chase the ball
  supportSpread: 130, // teammates keep this far apart
  goalkeeperLine: 26, // how far off the goal line the keeper stands
  goalkeeperTrack: 0.55, // fraction of the ball's y the keeper mirrors
  reactionSeconds: 0.25, // AI re-picks its target this often
};

export const SOUND = {
  enabled: true,
  masterVolume: 0.5,
};
