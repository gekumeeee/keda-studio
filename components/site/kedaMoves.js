// More moves for the KEDA puppet (public/keda-character.js), which stays as
// delivered. A move says where the hands, elbows, body and feet are at a
// moment in time; perform() eases the puppet toward it and lets the puppet's
// own frame(0) do the drawing, so eyes, colours and gloves keep working.
//
// l / r: hand x, y, elbow x, y, hand turn. f: each foot's x, y, turn.
// by: body up/down. rot: body lean. lg / rg: glove (open, thumb, point, fist).

const { sin, abs, max, PI } = Math;
const L = [95, 470, 86, 372, 0];
const R = [552, 470, 562, 372, 0];
const F = [281, 610, 0, 370, 610, 0];
const ARMS_UP = { l: [58, 238, 58, 372, 178], r: [588, 238, 590, 372, 178] };
const step = (t, speed, lift) => [281, 610 - max(0, sin(t * speed)) * lift, 0, 370, 610 - max(0, -sin(t * speed)) * lift, 0];

// up in the air and back, with a squash before and after
const hop = (t, every, high) => {
  const p = (t % every) / every;
  const air = p > 0.2 && p < 0.8 ? sin(((p - 0.2) / 0.6) * PI) : 0;
  const squash = p < 0.2 ? sin((p / 0.2) * PI) : p > 0.8 ? sin(((p - 0.8) / 0.2) * PI) : 0;
  return { up: air * high, squash: squash * 16, air };
};

export const MOVES = {
  idle: (t) => {
    const b = sin(t * 2.1);
    return { l: [95, 470 + b * 5, 86, 372, 0], r: [552, 470 + b * 5, 562, 372, 0], by: b * 4, rot: sin(t * 1.1) };
  },
  wave: (t) => ({ r: [606 + 26 * sin(t * 9), 262, 604, 384, 176 + 20 * sin(t * 9)], rot: -4 + 2 * sin(t * 4.5), by: 5 * sin(t * 4.5) }),
  dance: (t) => {
    const s = sin(t * 7);
    return { l: [64, 340 - 95 * s, 56, 392, 90 + 80 * s], r: [586, 340 + 95 * s, 594, 392, 90 - 80 * s], by: -abs(s) * 16, rot: 8 * s, f: step(t, 7, 34) };
  },
  jump: (t) => {
    const { up, squash, air } = hop(t, 0.85, 105);
    return { l: [70 - 12 * air, 440 - 200 * air, 62, 380, 178 * air], r: [580 + 12 * air, 440 - 200 * air, 588, 380, 178 * air], by: squash - up, f: [281 - 26 * air, 610 - up * 0.9, 16 * air, 370 + 26 * air, 610 - up * 0.9, -16 * air] };
  },
  clap: (t) => {
    const d = 34 + 66 * abs(sin(t * 8));
    return { l: [318 - d, 498, 96, 474, -78], r: [326 + d, 498, 552, 474, -78], by: -8 * abs(sin(t * 8)), rot: 3 * sin(t * 4) };
  },
  stretch: (t) => ({ l: [96, 196, 40, 330, 178], r: [540, 196, 606, 330, 178], by: -12, rot: 9 * sin(t * 2.6) }),
  shrug: (t) => {
    const up = max(0, sin(t * 3.2));
    return { l: [22, 420 - 40 * up, 74, 452, 95], r: [622, 420 - 40 * up, 570, 452, 95], by: -10 * up, rot: 6 * sin(t * 1.6) };
  },
  // branding: drawing in the air
  draw: (t) => ({ rg: 'point', r: [634 + 40 * Math.cos(t * 5), 318 + 40 * sin(t * 5), 596, 420, -24], rot: 4 + 2 * sin(t * 5), by: 4 * sin(t * 2.5) }),
  // the strict one: arms folded, foot tapping, a slow no
  strict: (t) => ({ l: [222, 482, 88, 466, -82], r: [420, 482, 560, 466, -82], rot: 3.5 * sin(t * 3.2), f: [281, 610, 0, 372, 610, -17 * max(0, sin(t * 9))] }),
  // social: two thumbs, pumping
  likes: (t) => {
    const s = sin(t * 8);
    return { lg: 'thumb', rg: 'thumb', l: [58, 372 - 26 * s, 90, 420, 0], r: [588, 372 + 26 * s, 556, 420, 0], by: -9 * abs(s), rot: 5 * s, f: step(t, 8, 16) };
  },
  // video: hands up as a frame, panning
  frame: (t) => ({ l: [92, 268, 30, 400, 150], r: [540, 268, 610, 400, 150], rot: 8 * sin(t * 1.9), by: 4 * sin(t * 3.8) }),
  // campaigns: marching with a fist up
  march: (t) => {
    const s = sin(t * 8);
    return { rg: 'fist', lg: 'fist', r: [598, 262 - 46 * s, 606, 388, 0], l: [70, 430 + 24 * s, 56, 380, 0], by: -12 * abs(s), rot: 4 * s, f: step(t, 8, 58) };
  },
  // websites: typing
  type: (t) => ({ l: [226, 506 - 24 * max(0, sin(t * 17)), 86, 474, -64], r: [416, 506 - 24 * max(0, -sin(t * 17)), 562, 474, -64], by: 3 * sin(t * 8), rot: 1.5 * sin(t * 4) }),
  push: (t) => {
    const a = t * 7;
    return { l: [604, 446, 420, 500, -92], r: [622, 336, 560, 420, -92], rot: 13, by: 6 * sin(a * 2), f: [262 + 66 * Math.cos(a), 610 - max(0, sin(a)) * 46, 20 * max(0, sin(a)), 340 - 66 * Math.cos(a), 610 - max(0, -sin(a)) * 46, 20 * max(0, -sin(a))] };
  },
  // backing off, arms flying
  whoa: (t) => ({ l: [30, 268 + 34 * sin(t * 15), 60, 390, 150], r: [616, 268 - 34 * sin(t * 15), 590, 390, 150], rot: -13, by: -8, f: step(t, 16, 44) }),
  // keeping balance on a narrow spot
  balance: (t) => {
    const s = sin(t * 2.7);
    return { l: [10, 356 + 44 * s, 70, 372, 92], r: [636, 356 - 44 * s, 580, 372, 92], rot: 9 * s, by: 3 * sin(t * 5.4), f: [296, 610, 0, 356, 610 - 34 * max(0, sin(t * 1.35)), 0] };
  },
  // poses held for the photo
  cheese: () => ({ ...ARMS_UP, by: -6, rot: 0 }),
  thumb: (t) => ({ lg: 'thumb', l: [62, 388 - 10 * max(0, sin(t * 4)), 92, 420, 0], rot: -3 }),
  still: () => ({}),
};

const vector = (m) => [...(m.l || L), ...(m.r || R), m.by || 0, m.rot || 0, ...(m.f || F)];

export function perform(puppet, calm = false) {
  const draw = Object.getPrototypeOf(puppet).frame;
  const me = { move: 'idle', rest: 'idle', since: 0, until: 0 };
  let gloves = 'open open';

  const pose = (m) => {
    const next = `${m.lg || 'open'} ${m.rg || 'open'}`;
    if (next === gloves) return;
    gloves = next;
    puppet.glove('la', m.lg || 'open', 0);
    puppet.glove('ra', m.rg || 'open', 1);
  };
  // a move that ends goes back to what the character was resting in
  me.play = (move, ms = 0) => {
    if (me.move === move && !ms && !me.until) return;
    me.move = move;
    me.since = puppet.t;
    me.until = ms ? puppet.t + ms / 1000 : 0;
    if (calm) {
      const m = MOVES[move](0.4);
      pose(m);
      puppet.v = vector(m);
      draw.call(puppet, 0);
    }
  };
  me.settle = (move) => {
    me.rest = move;
    me.play(move);
  };
  puppet.frame = (dt) => {
    puppet.t += dt;
    if (me.until && puppet.t > me.until) me.play(me.rest);
    const m = MOVES[me.move](puppet.t - me.since);
    pose(m);
    const goal = vector(m);
    const k = Math.min(1, dt * 15);
    puppet.v = puppet.v.map((a, i) => a + (goal[i] - a) * k);
    puppet.look = puppet.look.map((a, i) => a + (puppet.want[i] - a) * Math.min(1, dt * 10));
    puppet.nextBlink -= dt;
    puppet.blink += ((puppet.shut ? 0 : 1) - puppet.blink) * Math.min(1, dt * 26);
    draw.call(puppet, 0);
  };
  if (calm) puppet.paused = true;
  return me;
}
