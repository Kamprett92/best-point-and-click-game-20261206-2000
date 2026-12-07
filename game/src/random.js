// random.js — a tiny seeded generator, so a screenshot seed replays the same sky.
// One job: deterministic randomness for the painting (clouds, waves, fireflies).

/** A mulberry32 generator: same seed, same stream, every run. */
export function makeRng(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A value in [min, max) from a generator. */
export function range(rng, min, max) {
  return min + rng() * (max - min);
}

/** Pick one entry from a list with a generator. */
export function pick(rng, list) {
  return list[Math.floor(rng() * list.length)];
}
