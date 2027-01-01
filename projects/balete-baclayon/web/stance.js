// Adult rick.js rig units. The origin is the ground between the shoes.
import { clamp, lerp, solveIK2 } from '../../../assets/monsters/rig_kit.js';

export const STRIDE = { walk: 220, run: 460 };
const HIP_Y = -265, BONE = 128, ANKLE_Y = -12;

// A linear stance phase cancels ground travel. The swing returns to the
// next heel strike with the same velocity, including at the cycle boundary.
function step(phase, stride, contact, height) {
  const swing = clamp((phase - contact) / (1 - contact));
  const lift = Math.sin(Math.PI * swing) ** 2;
  const kick = Math.sin(2 * Math.PI * swing) * lift;
  return {
    x: stride * (contact / 2 - phase + swing * swing * (3 - 2 * swing)) - height * 0.65 * kick,
    up: height * (lift + 0.35 * kick),
    tilt: height * (0.006 * kick + 0.003 * lift),
  };
}

// phase 0 = right strike, 0.5 = left. All pose weights range from 0 to 1.
// Lean (radians), horizontal shift and breathing bob are relative to the hips.
export function makeStance({
  phase = 0, walk = 0, run = 0, crouch = 0, brace = 0, stumble = 0,
  lean = 0, shift = 0, bob = 0, kick = 0, sit = 0,
} = {}) {
  const moving = Math.max(walk, run) * (1 - stumble);
  const stride = lerp(STRIDE.walk, STRIDE.run, run);
  const contact = lerp(0.60, 0.36, run);
  const wave = 4 * Math.PI * phase;
  lean += moving * lerp(0.04, 0.20, run) + 0.20 * crouch - 0.15 * brace + 0.55 * stumble;
  const cos = Math.cos(lean), sin = Math.sin(lean);
  const x = shift - 40 * crouch - 22 * brace + 36 * stumble;
  const drop = lerp(8 + 7 * Math.cos(wave - 0.63), 23 + 19 * Math.cos(wave - 2.26), run);
  let y = HIP_Y + bob + moving * drop + 115 * crouch + 34 * brace + 77 * stumble + 247 * sit;

  const legs = [-1, 1].map(side => {
    const p = phase + (side < 0 ? 0.5 : 0);
    const foot = step(p - Math.floor(p), stride, contact, lerp(38, 104, run));
    const back = side < 0 ? stumble : 0;
    const tilt = moving * foot.tilt + back * 0.64;
    // Keep the feet locked throughout a duck or recoil. A stumble breaks
    // contact on the trailing side only, leaving the leading shoe caught.
    const ankle = [
      lerp(49 * side, 12 * side + foot.x, moving) - 74 * back,
      ANKLE_Y - moving * foot.up - back * 85,
    ];
    ankle[0] = lerp(ankle[0], 192 + 35*side, sit);
    if (side > 0 && kick) {
      ankle[0] += kick * 134;
      ankle[1] -= kick * 193;
    }
    const hipX = side * lerp(22, 14, moving);
    // Let the hips yield to the planted foot before an IK chain can overextend.
    const dx = ankle[0] - (x + cos * hipX);
    const reach = Math.sqrt(Math.max(0, (2 * BONE - 1) ** 2 - dx * dx));
    y = Math.max(y, ankle[1] - sin * hipX - reach);
    return { hipX, ankle, tilt, near: side > 0 };
  });

  function localToGround(px, py) {
    return { x: x + cos * px - sin * (py - HIP_Y), y: y + sin * px + cos * (py - HIP_Y) };
  }
  for (const leg of legs) {
    const hip = localToGround(leg.hipX, HIP_Y);
    leg.points = solveIK2([hip.x, hip.y], leg.ankle, BONE, BONE, -1);
  }
  return {
    lean, localToGround, legs,
    apply(g) {
      g.translate(x, y);
      g.rotate(lean);
      g.translate(0, -HIP_Y);
    },
    drawLegs(g, outfit) {
      g.save();
      g.lineCap = g.lineJoin = 'round';
      for (const leg of legs) drawLeg(g, leg, outfit);
      g.restore();
    },
  };
}

// Preserve the narrow inked silhouette, with a cool rim on dark ground.
function drawLeg(g, { points, ankle, tilt, near }, outfit) {
  g.beginPath();
  g.moveTo(...points[0]);
  g.lineTo(...points[1]);
  g.lineTo(...points[2]);
  g.strokeStyle = '#110f15';
  g.lineWidth = 18;
  g.stroke();
  g.strokeStyle = near ? outfit.pants : '#1d202b';
  g.lineWidth = 11;
  g.stroke();
  g.beginPath();
  for (const [x, y] of points) g.lineTo(x + 5, y - 2);
  g.strokeStyle = near ? 'rgba(190,210,238,0.65)' : 'rgba(151,169,201,0.44)';
  g.lineWidth = 3;
  g.stroke();

  g.save();
  g.translate(...ankle);
  g.rotate(tilt);
  g.beginPath();
  g.moveTo(-13, 10);
  g.quadraticCurveTo(-17, 2, -12, -9);
  g.lineTo(5, -9);
  g.bezierCurveTo(11, -1, 26, -6, 28, 7);
  g.quadraticCurveTo(25, 10, 21, 10);
  g.closePath();
  g.fillStyle = outfit.shoes;
  g.fill();
  g.strokeStyle = '#100f15';
  g.lineWidth = 4;
  g.stroke();
  g.beginPath();
  g.moveTo(-11, 6);
  g.lineTo(24, 6);
  g.lineWidth = 3;
  g.strokeStyle = near ? '#9b8873' : '#706459';
  g.stroke();
  g.restore();
}
