// sound.js — synthesized soccer sounds with the Web Audio API.
// No audio files: every sound is built from oscillators and noise.
let audioCtx = null;
let muted = false;
let masterGain = null;

export function ensureAudio() {
  if (!audioCtx) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      audioCtx = new AC();
      masterGain = audioCtx.createGain();
      masterGain.gain.value = 0.5;
      masterGain.connect(audioCtx.destination);
    } catch {
      audioCtx = null;
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') void audioCtx.resume();
  return audioCtx;
}

export function toggleMute() {
  muted = !muted;
  if (masterGain) masterGain.gain.value = muted ? 0 : 0.5;
  return muted;
}

export function isMuted() {
  return muted;
}

function tone(freq, dur, type, vol, when = 0, slideTo = null) {
  if (!audioCtx || muted) return;
  const t0 = audioCtx.currentTime + when;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo !== null) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  gain.gain.setValueAtTime(vol, t0);
  gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  osc.connect(gain);
  gain.connect(masterGain);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

function noiseBurst(dur, vol, lowpass = 1200, when = 0) {
  if (!audioCtx || muted) return;
  const t0 = audioCtx.currentTime + when;
  const len = Math.max(1, Math.floor(audioCtx.sampleRate * dur));
  const buffer = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = audioCtx.createBufferSource();
  src.buffer = buffer;
  const filter = audioCtx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = lowpass;
  const gain = audioCtx.createGain();
  gain.gain.setValueAtTime(vol, t0);
  gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  src.connect(filter);
  filter.connect(gain);
  gain.connect(masterGain);
  src.start(t0);
}

// The thump of a boot striking the ball.
export function kickSound(power = 1) {
  tone(140, 0.09, 'sine', 0.5 * power, 0, 60);
  noiseBurst(0.06, 0.25 * power, 900);
}

// The referee's whistle: one blast for kickoff, three for full time.
export function whistleSound(blasts = 1) {
  for (let i = 0; i < blasts; i++) {
    const when = i * 0.32;
    tone(2350, 0.22, 'square', 0.12, when);
    tone(2480, 0.22, 'square', 0.08, when);
  }
}

// The crowd roars when the ball crosses the line.
export function cheerSound() {
  noiseBurst(1.6, 0.5, 2400);
  tone(523, 0.5, 'triangle', 0.12, 0.05, 784);
  tone(659, 0.5, 'triangle', 0.10, 0.12, 880);
  tone(784, 0.7, 'triangle', 0.10, 0.2, 1046);
}

// A disappointed groan when the other side scores.
export function groanSound() {
  noiseBurst(0.9, 0.25, 700);
  tone(220, 0.6, 'sawtooth', 0.06, 0, 160);
}
