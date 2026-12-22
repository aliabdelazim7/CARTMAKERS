// The street's sound, made in the browser: rain, shutters and neon. Quiet and dull, as if from far down the street:
// it should be felt more than noticed.
const RATE = 22050; // enough for a sound this dull, and half the work inside the visitor's tap
const noise = (audio, seconds, shape) => {
  const buffer = audio.createBuffer(1, Math.round(RATE * seconds), RATE), data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = shape(Math.random() * 2 - 1, i / RATE);
  return buffer;
};

// Steady rain with single drops in it. The end is faded into the start, so the loop has no seam.
function rainBuffer(audio) {
  const length = 7, seam = 1, raw = noise(audio, length + seam, (() => { let low = 0; return (n) => { low = low * 0.86 + n * 0.14; return low * 1.7 + n * 0.1; }; })());
  const rate = RATE, from = raw.getChannelData(0), out = audio.createBuffer(1, length * rate, rate), to = out.getChannelData(0);
  for (let i = 0; i < 150; i++) {
    const at = Math.floor(Math.random() * (length + seam - 0.05) * rate), pitch = 1800 + Math.random() * 3200, level = 0.05 + Math.random() * 0.2;
    for (let k = 0; k < rate * 0.03; k++) from[at + k] += Math.sin((k / rate) * pitch * 6.283) * Math.exp(-k / rate / 0.005) * level;
  }
  for (let i = 0; i < to.length; i++) { const k = Math.min(1, i / (seam * rate)); to[i] = from[i] * Math.sqrt(k) + (k < 1 ? from[i + to.length] * Math.sqrt(1 - k) : 0); }
  return out;
}

const LEVEL = 0.24;

export function createSound(audio = new AudioContext()) {
  // On iPhones, play along with the visitor's own music instead of stopping it.
  if (navigator.audioSession) navigator.audioSession.type = 'ambient';
  const master = audio.createGain(), far = audio.createBiquadFilter(), street = audio.createBiquadFilter(), rain = audio.createBufferSource(), rainLevel = audio.createGain();
  master.gain.value = 0; far.type = 'lowpass'; far.frequency.value = 1800; master.connect(far).connect(audio.destination);
  street.type = 'lowpass'; street.frequency.value = 9000; street.connect(master);
  rain.buffer = rainBuffer(audio); rain.loop = true; rainLevel.gain.value = 0.2;
  rain.connect(rainLevel).connect(street); rain.start();
  const rattle = noise(audio, 1, (n, s) => n * Math.exp(-((s * 17) % 1) * 9));
  const smooth = (param, value, time = 0.25) => param.setTargetAtTime(value, audio.currentTime, time);
  let on = false, going = true;
  const apply = () => { if (on && going) { audio.resume(); smooth(master.gain, LEVEL, 1.2); } else { smooth(master.gain, 0, 0.08); setTimeout(() => { if (!(on && going) && audio.state === 'running') audio.suspend(); }, 500); } };

  // Metal slats rolling up for `time` seconds, and a thud when they stop.
  function shutter(start, time, level, weight) {
    const slats = audio.createBufferSource(), band = audio.createBiquadFilter(), gain = audio.createGain(), at = audio.currentTime + start;
    slats.buffer = rattle; slats.loop = true; band.type = 'bandpass'; band.frequency.value = 900; band.Q.value = 0.6;
    gain.gain.setValueAtTime(0, at); gain.gain.linearRampToValueAtTime(level, at + 0.08); gain.gain.setValueAtTime(level, at + time - 0.1); gain.gain.linearRampToValueAtTime(0, at + time);
    slats.connect(band).connect(gain).connect(master); slats.start(at); slats.stop(at + time);
    const thud = audio.createOscillator(), body = audio.createGain();
    thud.frequency.setValueAtTime(120, at + time - 0.05); thud.frequency.exponentialRampToValueAtTime(45, at + time + 0.15);
    body.gain.setValueAtTime(weight, at + time - 0.05); body.gain.exponentialRampToValueAtTime(0.001, at + time + 0.25);
    thud.connect(body).connect(master); thud.start(at + time - 0.05); thud.stop(at + time + 0.3);
  }
  // The tube catching: a click and a short buzz each time, then a hum that fades away.
  function neon(level, speed) {
    const buzz = audio.createOscillator(), soft = audio.createBiquadFilter(), gain = audio.createGain(), now = audio.currentTime;
    buzz.type = 'sawtooth'; buzz.frequency.value = 100; soft.type = 'lowpass'; soft.frequency.value = 2400; gain.gain.value = 0;
    [[0.1, 0.19], [0.35, 0.44], [0.5, 0.59]].forEach(([a, b]) => { gain.gain.setValueAtTime(level, now + a / speed); gain.gain.setValueAtTime(0, now + b / speed); });
    gain.gain.setValueAtTime(level, now + 0.8 / speed); gain.gain.exponentialRampToValueAtTime(level * 0.25, now + 1.1); gain.gain.linearRampToValueAtTime(0, now + 3.5);
    buzz.connect(soft).connect(gain).connect(master); buzz.start(now); buzz.stop(now + 3.6);
  }
  return {
    ready: () => audio.resume().then(apply), // settles once the browser lets the sound play
    turn(value) { on = value; apply(); },
    run(value) { going = value; apply(); }, // off while the street is out of sight
    // The times match the street's own: neon first, then the shutter.
    shop(mine) {
      // Nothing may queue up while the browser still blocks sound, or it would all play at once later.
      if (!on || !going || (audio.state !== 'running' && !navigator.userActivation?.isActive)) return;
      if (mine) { neon(0.06, 1); shutter(1.3, 1.9, 1, 0.22); } else { neon(0.025, 1.4); shutter(0.45, 1.15, 0.5, 0.08); } },
    indoors(value) { smooth(street.frequency, value ? 700 : 9000, 0.6); smooth(rainLevel.gain, value ? 0.12 : 0.2, 0.6); },
    close() { audio.close().catch(() => {}); },
  };
}
