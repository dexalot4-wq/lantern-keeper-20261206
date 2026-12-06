// The Lantern Keeper — sound: tiny synthesized blips from the Web Audio API,
// no audio files and no network. Created lazily on the first user gesture, so
// the game stays silent until the player interacts.

let context = null;
let muted = false;

/** True when the player has muted the game (M). */
export function isMuted() {
  return muted;
}

/** Flip the mute state and report it. */
export function toggleMute() {
  muted = !muted;
  return muted;
}

function audioContext() {
  if (context) return context;
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return null;
  context = new AudioContextClass();
  return context;
}

/** Play one short note: frequency in Hz, length in seconds, 'sine' or 'triangle'. */
function note(frequency, seconds, type = 'sine', when = 0, gain = 0.12) {
  const ctx = audioContext();
  if (!ctx || muted) return;
  if (ctx.state === 'suspended') void ctx.resume();
  const oscillator = ctx.createOscillator();
  const envelope = ctx.createGain();
  oscillator.type = type;
  oscillator.frequency.value = frequency;
  const start = ctx.currentTime + when;
  envelope.gain.setValueAtTime(0, start);
  envelope.gain.linearRampToValueAtTime(gain, start + 0.01);
  envelope.gain.exponentialRampToValueAtTime(0.001, start + seconds);
  oscillator.connect(envelope).connect(ctx.destination);
  oscillator.start(start);
  oscillator.stop(start + seconds + 0.05);
}

/** The named game sound: a click, a pickup, an unlock, a pour, a lighting, a win. */
export function playSound(name) {
  if (muted) return;
  switch (name) {
    case 'click':
      note(660, 0.06, 'sine');
      break;
    case 'pickup':
      note(523, 0.09, 'sine');
      note(784, 0.12, 'sine', 0.08);
      break;
    case 'unlock':
      note(392, 0.08, 'triangle');
      note(587, 0.12, 'triangle', 0.09);
      break;
    case 'pour':
      note(220, 0.25, 'sine', 0, 0.08);
      note(180, 0.3, 'sine', 0.12, 0.06);
      break;
    case 'light':
      note(880, 0.1, 'sine');
      note(1174, 0.16, 'sine', 0.09);
      note(1568, 0.24, 'sine', 0.18);
      break;
    case 'win':
      [523, 659, 784, 1046].forEach((frequency, index) => note(frequency, 0.22, 'sine', index * 0.11));
      break;
    case 'error':
      note(160, 0.16, 'triangle', 0, 0.08);
      break;
    default:
      break;
  }
}
