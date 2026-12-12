// rng.js — seeded randomness so ?seed= runs are deterministic.
window.TL = window.TL || {};
TL.makeRng = function (seed) {
  let a = (seed >>> 0) || 123456789;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};
TL.shuffle = function (rng, arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
TL.pick = function (rng, arr) { return arr[Math.floor(rng() * arr.length)]; };
TL.seedFromUrl = function () {
  const p = new URLSearchParams(location.search);
  const s = p.get('seed');
  if (s !== null && s !== '') {
    let h = 2166136261;
    for (const ch of s) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  return (Math.random() * 4294967296) >>> 0;
};
