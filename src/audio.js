let audioContext;
let audioUnlocked = false;
let chipPlaying = false;
let chipLoopTimer;
let chipMaster;
let fanfareTimers = [];

const CHIP_BEAT = 60 / 150;
const MELODY = [
  [330, 0.13], [392, 0.13], [440, 0.13], [523, 0.26], [0, 0.08],
  [494, 0.13], [440, 0.13], [392, 0.26], [0, 0.08],
  [330, 0.13], [392, 0.13], [440, 0.13], [523, 0.13], [659, 0.26], [0, 0.13],
  [523, 0.4], [0, 0.18],
  [523, 0.13], [0, 0.04], [523, 0.13], [0, 0.04], [523, 0.13], [0, 0.08],
  [523, 0.13], [440, 0.13], [494, 0.26], [0, 0.13],
  [523, 0.13], [587, 0.13], [659, 0.13], [784, 0.26], [0, 0.08],
  [698, 0.13], [659, 0.13], [587, 0.13], [523, 0.4], [0, 0.18],
  [659, 0.13], [0, 0.04], [659, 0.13], [0, 0.04], [659, 0.13], [0, 0.08],
  [659, 0.13], [523, 0.13], [659, 0.26], [0, 0.08],
  [784, 0.26], [0, 0.08],
  [659, 0.13], [523, 0.13], [440, 0.13], [392, 0.26], [0, 0.13],
  [330, 0.4], [0, 0.22],
  [392, 0.13], [440, 0.13], [523, 0.13], [659, 0.13], [784, 0.26], [0, 0.08],
  [698, 0.13], [659, 0.13], [587, 0.13], [523, 0.13], [494, 0.26], [0, 0.08],
  [523, 0.5], [0, 0.3],
];
const BASS = [
  [131, 0.18], [0, 0.18], [131, 0.18], [0, 0.18], [165, 0.18], [0, 0.18], [165, 0.18], [0, 0.18],
  [196, 0.18], [0, 0.18], [196, 0.18], [0, 0.18], [175, 0.18], [0, 0.18], [175, 0.18], [0, 0.18],
  [131, 0.18], [0, 0.18], [131, 0.18], [0, 0.18], [165, 0.18], [0, 0.18], [165, 0.18], [0, 0.18],
  [220, 0.18], [0, 0.18], [196, 0.18], [0, 0.18], [175, 0.18], [0, 0.18], [131, 0.36], [0, 0.36],
];
const getAudioContext = () => {
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) throw new Error('Web Audio is not supported by this browser.');
  if (!audioContext) audioContext = new AudioContextClass();
  return audioContext;
};

export function unlockAudio() {
  try {
    const ctx = getAudioContext();
    audioUnlocked = true;
    if (ctx.state === 'suspended') {
      ctx.resume().catch((error) => console.warn('Could not unlock Web Audio:', error));
    }
  } catch (error) {
    console.warn('Web Audio unavailable:', error);
  }
}

export function playKeySound() {
  if (!audioUnlocked) return;
  try {
    const ctx = getAudioContext();
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();
    oscillator.connect(gain);
    gain.connect(ctx.destination);
    oscillator.type = 'square';
    oscillator.frequency.setValueAtTime(800 + Math.random() * 400, ctx.currentTime);
    gain.gain.setValueAtTime(0.04, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.04);
    oscillator.start();
    oscillator.stop(ctx.currentTime + 0.04);
  } catch (error) {
    console.warn('Key sound unavailable:', error);
  }
}

export function playSound(type) {
  if (!audioUnlocked) return;
  try {
    const ctx = getAudioContext();
    const gain = ctx.createGain();
    const oscillator = ctx.createOscillator();
    oscillator.connect(gain);
    gain.connect(ctx.destination);
    if (type === 'click') {
      oscillator.type = 'square';
      oscillator.frequency.setValueAtTime(400, ctx.currentTime);
      gain.gain.setValueAtTime(0.05, ctx.currentTime);
      oscillator.start();
      oscillator.stop(ctx.currentTime + 0.05);
    } else if (type === 'correct') {
      oscillator.type = 'square';
      oscillator.frequency.setValueAtTime(400, ctx.currentTime);
      oscillator.frequency.setValueAtTime(600, ctx.currentTime + 0.1);
      gain.gain.setValueAtTime(0.05, ctx.currentTime);
      oscillator.start();
      oscillator.stop(ctx.currentTime + 0.3);
    } else if (type === 'wrong') {
      oscillator.type = 'sawtooth';
      oscillator.frequency.setValueAtTime(150, ctx.currentTime);
      gain.gain.setValueAtTime(0.05, ctx.currentTime);
      oscillator.start();
      oscillator.stop(ctx.currentTime + 0.3);
    }
  } catch (error) {
    console.warn('Sound effect unavailable:', error);
  }
}

function scheduleNotes(ctx, destination, notes, oscillatorType, volume, startTime) {
  let time = startTime;
  notes.forEach(([frequency, duration]) => {
    if (frequency > 0 && chipPlaying) {
      const oscillator = ctx.createOscillator();
      const envelope = ctx.createGain();
      oscillator.connect(envelope);
      envelope.connect(destination);
      oscillator.type = oscillatorType;
      oscillator.frequency.setValueAtTime(frequency, time);
      envelope.gain.setValueAtTime(0, time);
      envelope.gain.linearRampToValueAtTime(volume, time + 0.015);
      envelope.gain.setValueAtTime(volume, time + duration * 0.75);
      envelope.gain.linearRampToValueAtTime(0, time + duration * 0.92);
      oscillator.start(time);
      oscillator.stop(time + duration + 0.02);
    }
    time += duration;
  });
}

export function playChiptune() {
  if (!audioUnlocked) return;
  if (chipPlaying) return;
  chipPlaying = true;
  try {
    const ctx = getAudioContext();
    chipMaster = ctx.createGain();
    chipMaster.gain.setValueAtTime(0, ctx.currentTime);
    chipMaster.gain.linearRampToValueAtTime(0.2, ctx.currentTime + 0.4);
    chipMaster.connect(ctx.destination);
    const melodyDuration = MELODY.reduce((sum, note) => sum + note[1], 0);
    let nextLoopStart = ctx.currentTime + 0.05;
    const scheduleLoop = () => {
      if (!chipPlaying || !chipMaster) return;
      scheduleNotes(ctx, chipMaster, MELODY, 'square', 0.55, nextLoopStart);
      scheduleNotes(ctx, chipMaster, BASS, 'triangle', 0.3, nextLoopStart);
      chipLoopTimer = window.setTimeout(() => {
        nextLoopStart += melodyDuration;
        scheduleLoop();
      }, melodyDuration * 1000 - 300);
    };
    scheduleLoop();
  } catch (error) {
    chipPlaying = false;
    console.warn('Chiptune unavailable:', error);
  }
}

export function stopChiptune() {
  chipPlaying = false;
  window.clearTimeout(chipLoopTimer);
  chipLoopTimer = undefined;
  if (chipMaster && audioContext) {
    const now = audioContext.currentTime;
    chipMaster.gain.cancelScheduledValues(now);
    chipMaster.gain.setValueAtTime(chipMaster.gain.value, now);
    chipMaster.gain.linearRampToValueAtTime(0, now + 0.6);
  }
  chipMaster = undefined;
}

export function playVictoryFanfare(repeats = 3) {
  if (!audioUnlocked) return;
  try {
    const ctx = getAudioContext();
    const master = ctx.createGain();
    master.gain.setValueAtTime(0.22, ctx.currentTime);
    master.connect(ctx.destination);
    const notes = [
      [523, 0.1], [659, 0.1], [784, 0.1], [1047, 0.2], [0, 0.05], [784, 0.1], [1047, 0.4],
      [0, 0.15], [523, 0.12], [659, 0.12], [784, 0.12], [1047, 0.12], [1319, 0.12], [0, 0.1],
      [523, 0.08], [659, 0.08], [784, 0.08], [523, 0.6], [659, 0.6], [784, 0.6], [1047, 0.6],
    ];
    let time = ctx.currentTime + 0.1;
    notes.forEach(([frequency, duration]) => {
      const durationSeconds = duration * CHIP_BEAT * 0.6;
      if (frequency > 0) {
        const oscillator = ctx.createOscillator();
        const gain = ctx.createGain();
        oscillator.connect(gain);
        gain.connect(master);
        oscillator.type = 'square';
        oscillator.frequency.setValueAtTime(frequency, time);
        gain.gain.setValueAtTime(0, time);
        gain.gain.linearRampToValueAtTime(0.6, time + 0.01);
        gain.gain.setValueAtTime(0.6, time + durationSeconds * 0.7);
        gain.gain.linearRampToValueAtTime(0, time + durationSeconds);
        oscillator.start(time);
        oscillator.stop(time + durationSeconds + 0.05);
      }
      time += durationSeconds;
    });
    [0, 0.3, 0.6, 0.9].forEach((delay) => {
      const buffer = ctx.createBuffer(1, ctx.sampleRate * 0.12, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let index = 0; index < data.length; index += 1) {
        data[index] = (Math.random() * 2 - 1) * Math.pow(1 - index / data.length, 2);
      }
      const source = ctx.createBufferSource();
      const gain = ctx.createGain();
      source.buffer = buffer;
      source.connect(gain);
      gain.connect(master);
      gain.gain.setValueAtTime(0.4, ctx.currentTime + 0.1 + delay);
      source.start(ctx.currentTime + 0.1 + delay);
    });
    if (repeats > 1) {
      fanfareTimers.push(window.setTimeout(() => playVictoryFanfare(repeats - 1), 2200));
    }
  } catch (error) {
    console.warn('Victory fanfare unavailable:', error);
  }
}

export function cleanupAudio() {
  stopChiptune();
  fanfareTimers.forEach(window.clearTimeout);
  fanfareTimers = [];
  if (audioContext && audioContext.state !== 'closed') {
    audioContext.close();
    audioContext = undefined;
  }
  audioUnlocked = false;
}
