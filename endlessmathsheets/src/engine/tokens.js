// Small building blocks for problems written in a row.
// n: number, o: operator, x: word, p: power, s: superscript after a bracket,
// f: fraction (n and d can be numbers or blanks), b: answer blank,
// u: number with one underlined digit (i is its index in v),
// v: variable in italics, with an optional coefficient c written before it (4x),
// k: comma between list items, g: wide space between two parts of a problem.

export const N = (v) => ({ t: 'n', v: String(v) });
export const O = (v) => ({ t: 'o', v });
export const X = (v) => ({ t: 'x', v });
export const P = (b, e) => ({ t: 'p', b: String(b), e: String(e) });
export const S = (v) => ({ t: 's', v: String(v) });
export const F = (n, d, w) => (w ? { t: 'f', n, d, w: String(w) } : { t: 'f', n, d });
export const B = (a, s) => (s ? { t: 'b', a: [].concat(a), s } : { t: 'b', a: [].concat(a) });
export const U = (v, i) => ({ t: 'u', v: String(v), i });
export const V = (v, c) => (c ? { t: 'v', v, c: String(c) } : { t: 'v', v });
export const K = () => ({ t: 'k' });
export const G = () => ({ t: 'g' });
