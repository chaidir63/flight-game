/* Synthesized engine, wind, stall and touchdown cues;
 audio begins on the pilot's gesture. */
(function (root) {
  'use strict';
  const app = root.BingoDawn;
  let context = null, engineOsc = null, engineGain = null, windGain = null, windFilter = null, hornOsc = null, hornGain = null;
  function start() {
    const Audio = root.AudioContext || root.webkitAudioContext; if (!Audio) return;
    if (!context) {
      context = new Audio(); engineOsc = context.createOscillator(); engineGain = context.createGain();
      engineOsc.type = 'sawtooth'; engineGain.gain.value = 0;
      const engineFilter = context.createBiquadFilter(); engineFilter.type = 'lowpass'; engineFilter.frequency.value = 420;
      engineOsc.connect(engineFilter); engineFilter.connect(engineGain); engineGain.connect(context.destination); engineOsc.start();
      const noise = context.createBufferSource(), buffer = context.createBuffer(1, context.sampleRate * 2, context.sampleRate), data = buffer.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      noise.buffer = buffer; noise.loop = true; windFilter = context.createBiquadFilter(); windFilter.type = 'lowpass'; windFilter.frequency.value = 700;
      windGain = context.createGain(); windGain.gain.value = .002; noise.connect(windFilter); windFilter.connect(windGain); windGain.connect(context.destination); noise.start();
      hornOsc = context.createOscillator(); hornOsc.type = 'square'; hornOsc.frequency.value = 420; hornGain = context.createGain(); hornGain.gain.value = 0; hornOsc.connect(hornGain); hornGain.connect(context.destination); hornOsc.start();
    }
    if (context.state === 'suspended') context.resume();
  }
  function setMuted(muted) { app.state.muted = muted; if (muted && engineGain) engineGain.gain.setTargetAtTime(0, context.currentTime, .06); }
  function update() {
    if (!context || app.state.muted) return;
    const f = app.state.flight, now = context.currentTime;
    engineOsc.frequency.setTargetAtTime(62 + f.throttle * 115, now, .08);
    engineGain.gain.setTargetAtTime(.018 + f.throttle * .037, now, .12);
    windGain.gain.setTargetAtTime(.002 + f.speed / 18000, now, .2);
    windFilter.frequency.setTargetAtTime(360 + f.speed * 7, now, .2);
    hornGain.gain.setTargetAtTime(f.stall ? .026 : 0, now, .04);
    hornOsc.frequency.setTargetAtTime(f.stall ? 390 + Math.sin(f.time * 8) * 35 : 420, now, .04);
  }
  function tone(frequency, duration, type, volume) {
    if (!context || app.state.muted) return;
    const osc = context.createOscillator(), gain = context.createGain(); osc.type = type || 'sine'; osc.frequency.value = frequency;
    gain.gain.setValueAtTime(volume || .12, context.currentTime); gain.gain.exponentialRampToValueAtTime(.001, context.currentTime + duration);
    osc.connect(gain); gain.connect(context.destination); osc.start(); osc.stop(context.currentTime + duration);
  }
  function playImpact() { tone(72, .38, 'sine', .26); tone(43, .24, 'triangle', .18); }
  function playChime() { tone(523, .16, 'sine', .13); setTimeout(() => tone(784, .24, 'sine', .12), 130); }
  function playDecision() { tone(294, .11, 'triangle', .11); setTimeout(() => tone(440, .15, 'triangle', .1), 100); }
  app.sound = { start, update, setMuted, playImpact, playChime, playDecision };
})(window);
