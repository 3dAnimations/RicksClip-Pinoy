// UL-001. Each appearance uses the same rig. t is local to the reveal, in seconds.
import { drawBaleteLady } from '../../../assets/monsters/balete_lady.js';

const reflection = { view: 'front', pose: 'idle', headTilt: 0, shadow: false, flip: -1 };
const shots = {
  3: reflection, 26: reflection,
  6: { view: 'back', pose: 'idle' },
  13: { view: 'side', pose: 'idle', headTilt: 10, eyeOpen: .18 },
  15: { view: 'back', pose: 'idle', shadow: false },
  18: { view: 'side', pose: 'idle', shadow: false, flip: -1 },
  19: { view: 'front', pose: 'loom', headTilt: -4 },
  20: reflection,
  22: { view: 'back', pose: 'stalk' },
};

export function drawLadyShot(g, shot, opts = {}) {
  if (!Object.hasOwn(shots, shot)) throw new RangeError('No White Lady in shot ' + shot);
  const { t = 0 } = opts;
  // The eyes open in three frames. A cool glint settles back to the pale stare.
  const open = Math.min(1, Math.max(0, (t - .16) / .10));
  const reveal = shot === 20
    ? { eyeOpen: open, eyeFlare: open * Math.exp(-3 * Math.max(0, t - .26)) }
    : {};
  drawBaleteLady(g, { rimGlow: .38, ...shots[shot], ...reveal, ...opts });
}
