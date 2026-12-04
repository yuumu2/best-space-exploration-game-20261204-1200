const cues = {
  scan: [690, 980, 0.18], work: [520, 850, 0.28], jump: [92, 47, 0.44],
  bank: [400, 800, 0.35],
};

export function makeAudio() {
  let audio;
  return action => {
    if (!cues[action] || !window.AudioContext) return;
    audio ??= new AudioContext();
    if (audio.state === 'suspended') void audio.resume().catch(() => {});
    const [start, end, duration] = cues[action];
    const now = audio.currentTime;
    const voice = audio.createOscillator();
    const level = audio.createGain();
    voice.type = action === 'jump' ? 'triangle' : 'sine';
    voice.frequency.setValueAtTime(start, now);
    voice.frequency.exponentialRampToValueAtTime(end, now+duration);
    level.gain.setValueAtTime(0.0001, now);
    level.gain.exponentialRampToValueAtTime(0.11, now+0.025);
    level.gain.exponentialRampToValueAtTime(0.0001, now+duration);
    voice.connect(level).connect(audio.destination);
    voice.start(now);
    voice.stop(now+duration);
  };
}
