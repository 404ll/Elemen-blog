const BEAT = 60 / 108;
const LETTERS = ['R', 'U', 'N'];

function pulse(time, duration, attack, release) {
  if (time < 0 || time >= duration) return 0;
  return Math.min(1, time / attack, (duration - time) / release);
}

export function getRuneLevel(letter, time, still) {
  const index = LETTERS.indexOf(letter);
  if (index < 0) return 0;
  if (still) return 1;
  const beat = (time / BEAT) % 10;
  // Three deliberate beats spell R → U → N, followed by one silent beat.
  if (beat < 3) return pulse((beat - index) * BEAT, BEAT * 0.74, 0.035, 0.085);
  // Six short whole-word calls: RUN! RUN! … with a distinct dark gap each time.
  if (beat >= 4 && beat < 8) return pulse(((beat - 4) % (2 / 3)) * BEAT, 0.17, 0.025, 0.035);
  return 0;
}

export function getAmbientLevel(index, time, still) {
  if (still) return 0.3;
  const beat = (time / BEAT) % 10;
  if (beat >= 4 && beat < 8) return 0.025;
  if (beat < 8) return 0.09 + (Math.sin(time * 0.9 + index * 1.7) + 1) * 0.025;
  const wave = (Math.sin(time * 1.05 + index * 0.79) + 1) / 2;
  const accent = Math.max(0, 1 - ((time / BEAT) % 1) * 4);
  return 0.2 + wave * 0.35 + accent * 0.08;
}
