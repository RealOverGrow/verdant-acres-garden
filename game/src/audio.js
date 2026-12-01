// Original WebAudio synth sounds for Verdant Acres: no audio files, every
// effect is a short oscillator envelope built at run time. All sound goes
// through one muted-by-default-friendly helper so a headless browser or a
// missing AudioContext never breaks the game.

let ctx = null;
let muted = false;

function audio() {
  if (ctx) return ctx;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  } catch {
    return null;
  }
  return ctx;
}

// Unlock audio on the first user gesture; browsers block it before then.
export function unlockAudio() {
  const ac = audio();
  if (ac && ac.state === 'suspended') ac.resume().catch(() => {});
}

export function setMuted(value) {
  muted = Boolean(value);
}
export function toggleMuted() {
  muted = !muted;
  return muted;
}
export function isMuted() {
  return muted;
}

// One blip: a sine/triangle tone sliding from `from` to `to` Hz over
// `seconds`, at `gain` volume, starting `delay` seconds from now.
function blip({ type = 'sine', from = 440, to = null, seconds = 0.12, gain = 0.08, delay = 0 }) {
  if (muted) return;
  const ac = audio();
  if (!ac) return;
  try {
    const t0 = ac.currentTime + delay;
    const osc = ac.createOscillator();
    const amp = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(from, t0);
    if (to !== null) osc.frequency.exponentialRampToValueAtTime(Math.max(1, to), t0 + seconds);
    amp.gain.setValueAtTime(0.0001, t0);
    amp.gain.exponentialRampToValueAtTime(gain, t0 + 0.012);
    amp.gain.exponentialRampToValueAtTime(0.0001, t0 + seconds);
    osc.connect(amp);
    amp.connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + seconds + 0.05);
  } catch {
    // Sound is garnish: a failure here must never stop the game.
  }
}

// A soft filtered-noise splash for watering, built from a short noise buffer.
function splash() {
  if (muted) return;
  const ac = audio();
  if (!ac) return;
  try {
    const dur = 0.28;
    const buffer = ac.createBuffer(1, Math.floor(ac.sampleRate * dur), ac.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i += 1) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
    }
    const src = ac.createBufferSource();
    src.buffer = buffer;
    const filter = ac.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 1400;
    const amp = ac.createGain();
    amp.gain.setValueAtTime(0.12, ac.currentTime);
    amp.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + dur);
    src.connect(filter);
    filter.connect(amp);
    amp.connect(ac.destination);
    src.start();
  } catch {
    // See blip: sound never breaks play.
  }
}

export const sfx = {
  plant() { blip({ type: 'triangle', from: 320, to: 180, seconds: 0.1, gain: 0.07 }); },
  water() { splash(); blip({ type: 'sine', from: 620, to: 420, seconds: 0.18, gain: 0.04 }); },
  harvest() {
    blip({ type: 'sine', from: 523, seconds: 0.09, gain: 0.08 });
    blip({ type: 'sine', from: 659, seconds: 0.09, gain: 0.08, delay: 0.07 });
    blip({ type: 'sine', from: 784, seconds: 0.14, gain: 0.09, delay: 0.14 });
  },
  coin() { blip({ type: 'square', from: 988, to: 1319, seconds: 0.08, gain: 0.035 }); },
  buy() { blip({ type: 'triangle', from: 440, to: 660, seconds: 0.1, gain: 0.06 }); },
  deny() { blip({ type: 'sawtooth', from: 160, to: 110, seconds: 0.14, gain: 0.05 }); },
  day() { blip({ type: 'sine', from: 392, to: 523, seconds: 0.16, gain: 0.06 }); },
  season() {
    blip({ type: 'sine', from: 523, seconds: 0.12, gain: 0.07 });
    blip({ type: 'sine', from: 659, seconds: 0.12, gain: 0.07, delay: 0.1 });
    blip({ type: 'sine', from: 784, seconds: 0.12, gain: 0.07, delay: 0.2 });
    blip({ type: 'sine', from: 1047, seconds: 0.22, gain: 0.08, delay: 0.3 });
  },
  click() { blip({ type: 'triangle', from: 700, seconds: 0.05, gain: 0.04 }); },
};
