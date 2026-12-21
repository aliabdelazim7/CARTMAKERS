// The shutter and the neon, made in the browser. Only ever called from the visitor's click.
export function openingSound() {
  try {
    const audio = new AudioContext(), start = audio.currentTime, buffer = audio.createBuffer(1, audio.sampleRate * 3, audio.sampleRate), data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      const s = i / audio.sampleRate;
      data[i] = (Math.random() * 2 - 1) * Math.exp(-((s * 17) % 1) * 9) * 0.5 * (s < 1.9 ? 1 : Math.max(0, 1 - (s - 1.9) * 6));
    }
    const rattle = audio.createBufferSource(), band = audio.createBiquadFilter(), level = audio.createGain();
    rattle.buffer = buffer; band.type = 'bandpass'; band.frequency.value = 900; band.Q.value = 0.6; level.gain.value = 0.35;
    rattle.connect(band).connect(level).connect(audio.destination); rattle.start(start + 1.3);
    const buzz = audio.createOscillator(), hum = audio.createGain();
    buzz.type = 'sawtooth'; buzz.frequency.value = 100; hum.gain.value = 0;
    [0.1, 0.35, 0.5, 0.8].forEach((s) => { hum.gain.setValueAtTime(0.035, start + s); hum.gain.setValueAtTime(0, start + s + 0.09); });
    buzz.connect(hum).connect(audio.destination); buzz.start(start); buzz.stop(start + 1);
    setTimeout(() => audio.close(), 5000);
  } catch { /* No audio on this device: the street works without it. */ }
}
