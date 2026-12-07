// audio.js — small original sounds, made with the Web Audio oscillator, no files.
// One job: a click, a chime and a swell, all mutable, all started by a gesture.

let ctx = null;
let muted = false;

/** Build the audio context on the first gesture that asks for sound. */
function ensureCtx() {
  if (!ctx) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      ctx = new AC();
    } catch {
      ctx = null;
    }
  }
  if (ctx && ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

/** One soft note: a sine that fades before it can annoy. */
function note(freq, at, dur, vol) {
  const ac = ensureCtx();
  if (!ac || muted) return;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = 'sine';
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0, ac.currentTime + at);
  gain.gain.linearRampToValueAtTime(vol, ac.currentTime + at + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + at + dur);
  osc.connect(gain);
  gain.connect(ac.destination);
  osc.start(ac.currentTime + at);
  osc.stop(ac.currentTime + at + dur + 0.05);
}

/** A short wooden click for walking and picking things up. */
export function playClick() {
  note(520, 0, 0.09, 0.08);
}

/** The chest's two-note unlock. */
export function playUnlock() {
  note(392, 0, 0.16, 0.1);
  note(587, 0.1, 0.22, 0.1);
}

/** The lantern's rising swell, three notes climbing into the light. */
export function playLight() {
  note(523, 0, 0.3, 0.1);
  note(659, 0.14, 0.3, 0.1);
  note(784, 0.28, 0.5, 0.12);
}

/** The gull's quick two-note chirp when it has something to say. */
export function playChirp() {
  note(880, 0, 0.07, 0.06);
  note(1174, 0.08, 0.09, 0.06);
}

/** A soft pickup blip when an object joins Mara's pockets. */
export function playPickup() {
  note(660, 0, 0.1, 0.08);
  note(990, 0.07, 0.14, 0.08);
}

/** Flip the mute; returns the new muted state. */
export function toggleMute() {
  muted = !muted;
  return muted;
}

/** Is the game muted right now? */
export function isMuted() {
  return muted;
}
