// Small procedural sounds: the cast's whistle, the float landing, a
// reel clicking under load, and the splash of a fish in the net.
// Nothing is loaded; the browser's own oscillator does it all.

let ctx = null;

function audio() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; }
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, end, seconds, type = 'sine', gain = 0.12) {
  const a = audio();
  if (!a) return;
  const osc = a.createOscillator();
  const amp = a.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, a.currentTime);
  osc.frequency.exponentialRampToValueAtTime(Math.max(30, end), a.currentTime + seconds);
  amp.gain.setValueAtTime(gain, a.currentTime);
  amp.gain.exponentialRampToValueAtTime(0.001, a.currentTime + seconds);
  osc.connect(amp).connect(a.destination);
  osc.start();
  osc.stop(a.currentTime + seconds + 0.02);
}

function noise(seconds, gain = 0.14, low = 500) {
  const a = audio();
  if (!a) return;
  const buffer = a.createBuffer(1, a.sampleRate * seconds, a.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const source = a.createBufferSource();
  source.buffer = buffer;
  const filter = a.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = low;
  const amp = a.createGain();
  amp.gain.value = gain;
  source.connect(filter).connect(amp).connect(a.destination);
  source.start();
}

export function playSound(game, name) {
  if (game.muted) return;
  if (name === 'cast') tone(1400, 500, 0.35, 'sine', 0.05);
  else if (name === 'plip') { tone(620, 240, 0.16, 'sine', 0.1); noise(0.12, 0.05, 900); }
  else if (name === 'strike') { noise(0.2, 0.16, 1400); tone(220, 90, 0.2, 'triangle', 0.12); }
  else if (name === 'reel') { for (let i = 0; i < 4; i++) setTimeout(() => tone(1800, 1500, 0.03, 'square', 0.03), i * 55); }
  else if (name === 'splash') noise(0.5, 0.2, 700);
  else if (name === 'snap') { tone(2400, 300, 0.12, 'square', 0.08); noise(0.25, 0.1, 2000); }
  else if (name === 'coin') { tone(1180, 1180, 0.1, 'triangle', 0.1); setTimeout(() => tone(1560, 1560, 0.16, 'triangle', 0.1), 80); }
}
