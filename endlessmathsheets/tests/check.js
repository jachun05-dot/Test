// Independent answer checks shared by the engine and pack tests: exact fractions, no generator code.
import assert from 'node:assert/strict';
import { MINUS, TIMES, DIVIDE } from '../src/engine/numbers.js';

// ---- exact rational arithmetic for checking answers ----
export const g = (a, b) => (b ? g(b, a % b) : Math.abs(a));
export const R = (n, d = 1) => {
  if (d < 0) [n, d] = [-n, -d];
  const k = g(n, d) || 1;
  return { n: n / k, d: d / k };
};
export const add = (a, b) => R(a.n * b.d + b.n * a.d, a.d * b.d);
export const sub = (a, b) => R(a.n * b.d - b.n * a.d, a.d * b.d);
export const mul = (a, b) => R(a.n * b.n, a.d * b.d);
export const div = (a, b) => R(a.n * b.d, a.d * b.n);
export const eq = (a, b) => a.n === b.n && a.d === b.d;

export function parseNum(s) {
  s = s.replace(/[(),]/g, '').replace(MINUS, '-');
  const neg = s.startsWith('-');
  if (neg) s = s.slice(1);
  const [i, f = ''] = s.split('.');
  const v = R(Number(i + f), 10 ** f.length);
  return neg ? R(-v.n, v.d) : v;
}

export const fracVal = (t) => add(R(Number(t.w || 0)), R(Number(t.n), Number(t.d)));

// Evaluate tokens (no blanks) with normal order of operations.
export function evaluate(tokens) {
  const out = [];
  const ops = [];
  const prec = { '+': 1, [MINUS]: 1, [TIMES]: 2, [DIVIDE]: 2 };
  const apply = () => {
    const op = ops.pop();
    const b = out.pop();
    const a = out.pop();
    out.push(op === '+' ? add(a, b) : op === MINUS ? sub(a, b) : op === TIMES ? mul(a, b) : div(a, b));
  };
  for (const t of tokens) {
    if (t.t === 'n') out.push(parseNum(t.v));
    else if (t.t === 'f') out.push(fracVal(t));
    else if (t.t === 'p') out.push(R(Number(t.b) ** Number(t.e)));
    else if (t.t === 's') {
      const v = out.pop();
      out.push(R(v.n ** Number(t.v), v.d ** Number(t.v)));
    } else if (t.v === '(') ops.push('(');
    else if (t.v === ')') {
      while (ops[ops.length - 1] !== '(') apply();
      ops.pop();
    } else {
      while (ops.length && ops[ops.length - 1] !== '(' && prec[ops[ops.length - 1]] >= prec[t.v]) apply();
      ops.push(t.v);
    }
  }
  while (ops.length) apply();
  assert.equal(out.length, 1);
  return out[0];
}

// Fill each blank with its answer and check the sentence is true.
export function checkLine(parts) {
  const fill = (t) => {
    if (t.t === 'b') return t.a;
    if (t.t === 'f' && (typeof t.n === 'object' || typeof t.d === 'object')) {
      const n = typeof t.n === 'object' ? t.n.a[0].v : t.n;
      const d = typeof t.d === 'object' ? t.d.a[0].v : t.d;
      return [{ ...t, n, d }];
    }
    return [t];
  };
  const circle = parts.find((t) => t.t === 'b' && t.s === 'circle');
  if (circle) {
    const i = parts.indexOf(circle);
    const a = evaluate(parts.slice(0, i));
    const b = evaluate(parts.slice(i + 1));
    const diff = sub(a, b).n;
    const sym = circle.a[0].v;
    assert.equal(sym, diff > 0 ? '>' : diff < 0 ? '<' : '=');
    return;
  }
  const under = parts.find((t) => t.t === 'u');
  if (under) {
    const point = under.v.indexOf('.');
    const digit = Number(under.v[under.i]);
    const exp = under.i < point ? point - under.i - 1 : point - under.i;
    const ans = parts[parts.length - 1].a[0].v;
    assert.ok(eq(parseNum(ans), exp >= 0 ? R(digit * 10 ** exp) : R(digit, 10 ** -exp)), `value of digit ${under.i} in ${under.v} is ${ans}`);
    return;
  }
  const arrow = parts.findIndex((t) => t.v === '→');
  if (arrow >= 0) {
    const n = parseNum(parts[0].v);
    const ans = parseNum(parts[arrow + 1].a[0].v);
    const label = parts.find((t) => t.t === 'x')?.v || '';
    const place = /hundred thousand/.test(label) ? R(100000) : /ten thousand/.test(label) ? R(10000) : /thousand/.test(label) ? R(1000) : /hundredth/.test(label) ? R(1, 100) : /hundred/.test(label) ? R(100)
      : /tenth/.test(label) ? R(1, 10) : /whole/.test(label) ? R(1) : /ten/.test(label) ? R(10) : null;
    if (place) {
      const half = div(place, R(2));
      const d = sub(n, ans); // half-up rounding: -half <= d < half
      assert.ok(sub(d, half).n < 0 && add(d, half).n >= 0, `round ${parts[0].v} -> ${parts[arrow + 1].a[0].v}`);
      assert.equal(div(ans, place).d, 1, 'answer sits on the rounding place');
    }
    return;
  }
  const flat = parts.flatMap(fill);
  const segments = [[]];
  for (const t of flat) {
    if (t.t === 'o' && t.v === '=') segments.push([]);
    else segments[segments.length - 1].push(t);
  }
  const vals = segments.map(evaluate);
  for (const v of vals) assert.ok(eq(v, vals[0]), `not equal: ${JSON.stringify(parts)}`);
}

export function checkProblem(p) {
  if (p.type === 'arith') {
    const nums = p.nums.map(parseNum);
    let v = nums[0];
    for (const x of nums.slice(1)) v = p.op === '+' ? add(v, x) : p.op === MINUS ? sub(v, x) : mul(v, x);
    assert.ok(eq(v, parseNum(p.ans)), `${p.nums.join(p.op)} = ${p.ans}`);
    assert.ok(parseNum(p.ans).n >= 0);
  } else if (p.type === 'div') {
    const back = add(mul(parseNum(p.q), parseNum(p.divisor)), parseNum(p.r));
    assert.ok(eq(back, parseNum(p.dividend)), `${p.dividend} / ${p.divisor}`);
    assert.ok(Number(p.r) < Number(p.divisor));
  } else if (p.type === 'line') checkLine(p.parts);
  else if (p.type === 'clock') {
    assert.ok(p.h >= 1 && p.h <= 12 && p.m >= 0 && p.m < 60);
  }
}

