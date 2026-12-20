// The probability side of the project: the hat, the model and the scores.
// Every party here is SIMULATED with a seeded random generator, so the same
// seed always gives the same parties.

/** A random number generator in [0, 1) that always gives the same numbers for the same seed. */
export function seededRandom(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A fair random generator for real draws, using the browser's crypto when it has it. */
export function fairRandom(): () => number {
  const c = typeof crypto !== 'undefined' ? crypto : undefined;
  if (c && typeof c.getRandomValues === 'function') {
    const box = new Uint32Array(1);
    return () => {
      c.getRandomValues(box);
      return box[0] / 4294967296;
    };
  }
  return Math.random;
}

/**
 * A group of n people. partner[i] is the index of person i's partner, or -1.
 * The first 2 * couples people are paired up (0 with 1, 2 with 3, ...).
 */
export interface Group {
  n: number;
  partner: number[];
}

export function makeGroup(n: number, couples: number): Group {
  const partner = Array.from({length: n}, () => -1);
  for (let c = 0; c < couples; c++) {
    partner[2 * c] = 2 * c + 1;
    partner[2 * c + 1] = 2 * c;
  }
  return {n, partner};
}

/** One draw from the hat: hat[i] is the person that person i buys a gift for. */
export function drawHat(n: number, rand: () => number): number[] {
  const hat = Array.from({length: n}, (_, i) => i);
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    const t = hat[i];
    hat[i] = hat[j];
    hat[j] = t;
  }
  return hat;
}

/** Whether person i drew a bad paper: their own name, or their partner's name. */
export function isBad(group: Group, hat: number[], i: number): boolean {
  return hat[i] === i || hat[i] === group.partner[i];
}

/** X, the number of people who drew a bad paper. */
export function countBad(group: Group, hat: number[]): number {
  let x = 0;
  for (let i = 0; i < group.n; i++) if (isBad(group, hat, i)) x++;
  return x;
}

/** The number of couples in a group. */
export function couplesIn(group: Group): number {
  return group.partner.filter(p => p >= 0).length / 2;
}

/** The parameter λ we reason out: the average number of bad papers drawn per party. */
export function reasonedLambda(n: number, couples: number): number {
  // Each person in a couple has 2 bad papers out of n, everyone else has 1.
  return (2 * (2 * couples) + (n - 2 * couples)) / n;
}

function multiply(a: number[], b: number[]): number[] {
  const out = Array.from({length: a.length + b.length - 1}, () => 0);
  a.forEach((x, i) => b.forEach((y, j) => (out[i + j] += x * y)));
  return out;
}

/**
 * The exact chance that one draw works (nobody draws a bad paper), found by
 * counting arrangements with inclusion and exclusion over the bad papers.
 */
export function exactWorks(n: number, couples: number): number {
  // r[k] = the number of ways to pick k bad (person, paper) pairs that don't clash.
  let r = [1];
  for (let c = 0; c < couples; c++) r = multiply(r, [1, 4, 2]);
  for (let s = 0; s < n - 2 * couples; s++) r = multiply(r, [1, 1]);
  let total = 0;
  for (let k = 0; k < r.length && k <= n; k++) {
    let ratio = 1; // (n - k)! / n!
    for (let j = n - k + 1; j <= n; j++) ratio /= j;
    total += (k % 2 === 0 ? 1 : -1) * r[k] * ratio;
  }
  return Math.max(0, total);
}

/** Poisson(λ) chance of exactly k events. */
export function poissonChance(k: number, lambda: number): number {
  let p = Math.exp(-lambda);
  for (let j = 1; j <= k; j++) p *= lambda / j;
  return p;
}

/** Score: log10 likelihood of a histogram of X under Poisson(λ). Higher is better. */
export function poissonScore(histogram: number[], lambda: number): number {
  let s = 0;
  histogram.forEach((count, k) => {
    if (count > 0) s += count * Math.log10(poissonChance(k, lambda));
  });
  return s;
}

/** The λ with the highest score is the average of X. */
export function bestLambda(histogram: number[]): number {
  let parties = 0;
  let sum = 0;
  histogram.forEach((count, k) => {
    parties += count;
    sum += k * count;
  });
  return parties === 0 ? 0 : sum / parties;
}

export interface SimResult {
  parties: number;
  /** histogram[k] = number of parties whose first draw had k bad papers. */
  histogram: number[];
  /** Fraction of first draws where nobody had a bad paper. */
  works: number;
  /** Average number of draws until a draw works (only when a draw can work). */
  averageDraws: number;
  /** drawsHistogram[d] = number of parties that needed d draws (d >= 1). */
  drawsHistogram: number[];
  possible: boolean;
}

/**
 * SIMULATED parties. Each party draws from the hat, counts the bad papers,
 * then keeps redrawing until a draw works, like a real group would.
 */
export function simulateParties(n: number, couples: number, parties: number, seed: number): SimResult {
  const group = makeGroup(n, couples);
  const rand = seededRandom(seed);
  const histogram = Array.from({length: n + 1}, () => 0);
  const drawsHistogram: number[] = [0];
  const possible = exactWorks(n, couples) > 1e-12;
  let worksCount = 0;
  let drawSum = 0;
  for (let p = 0; p < parties; p++) {
    const first = countBad(group, drawHat(n, rand));
    histogram[first]++;
    if (first === 0) worksCount++;
    if (!possible) continue;
    let draws = 1;
    let bad = first;
    while (bad > 0) {
      bad = countBad(group, drawHat(n, rand));
      draws++;
    }
    drawSum += draws;
    while (drawsHistogram.length <= draws) drawsHistogram.push(0);
    drawsHistogram[draws]++;
  }
  // Trim empty tail of the histogram so charts stay tidy.
  let last = histogram.length - 1;
  while (last > 0 && histogram[last] === 0) last--;
  return {
    parties,
    histogram: histogram.slice(0, last + 1),
    works: worksCount / parties,
    averageDraws: possible ? drawSum / parties : Infinity,
    drawsHistogram,
    possible,
  };
}

/** Average gap between predicted chances and observed fractions, over k = 0..maxK. */
export function averageGap(histogram: number[], lambda: number, maxK: number): number {
  const parties = histogram.reduce((a, b) => a + b, 0);
  let gap = 0;
  for (let k = 0; k <= maxK; k++) {
    const observed = (histogram[k] ?? 0) / parties;
    gap += Math.abs(poissonChance(k, lambda) - observed);
  }
  return gap / (maxK + 1);
}

/** Margin of error (2 standard errors) for a fraction p seen in n trials. */
export function marginOfError(p: number, n: number): number {
  return 2 * Math.sqrt((p * (1 - p)) / n);
}

// ---------- Shortcuts that real groups use (no couples) ----------

export type Method = 'fair' | 'putBack' | 'swap';

function noSelfDraws(hat: number[]): boolean {
  return hat.every((to, from) => to !== from);
}

/** The fair way: shuffle the whole hat until nobody has their own name. */
export function drawFair(n: number, rand: () => number): number[] {
  for (;;) {
    const hat = drawHat(n, rand);
    if (noSelfDraws(hat)) return hat;
  }
}

/**
 * Draw one at a time. If you pull your own name, put it back and draw again.
 * If the last person is left with only their own name, everyone starts over.
 */
export function drawPutBack(n: number, rand: () => number): number[] {
  for (;;) {
    const left = Array.from({length: n}, (_, i) => i);
    const hat: number[] = [];
    let stuck = false;
    for (let i = 0; i < n; i++) {
      const allowed = left.filter(x => x !== i);
      if (allowed.length === 0) {
        stuck = true;
        break;
      }
      const pick = allowed[Math.floor(rand() * allowed.length)];
      hat.push(pick);
      left.splice(left.indexOf(pick), 1);
    }
    if (!stuck) return hat;
  }
}

/** Everyone draws at once. Anyone holding their own name swaps with a random other person, until nobody does. */
export function drawSwap(n: number, rand: () => number): number[] {
  const hat = drawHat(n, rand);
  for (;;) {
    const i = hat.findIndex((to, from) => to === from);
    if (i < 0) return hat;
    let j = i;
    while (j === i) j = Math.floor(rand() * n);
    const t = hat[i];
    hat[i] = hat[j];
    hat[j] = t;
  }
}

export function drawWith(method: Method, n: number, rand: () => number): number[] {
  if (method === 'putBack') return drawPutBack(n, rand);
  if (method === 'swap') return drawSwap(n, rand);
  return drawFair(n, rand);
}

/** Every valid draw for n people (nobody has their own name), in a fixed order. */
export function allValidDraws(n: number): number[][] {
  const out: number[][] = [];
  const hat: number[] = [];
  const used = Array.from({length: n}, () => false);
  const walk = (i: number) => {
    if (i === n) {
      out.push([...hat]);
      return;
    }
    for (let to = 0; to < n; to++) {
      if (to === i || used[to]) continue;
      used[to] = true;
      hat.push(to);
      walk(i + 1);
      hat.pop();
      used[to] = false;
    }
  };
  walk(0);
  return out;
}

/** SIMULATED: how often each valid draw comes out with a method. */
export function drawFrequencies(method: Method, n: number, runs: number, seed: number): number[] {
  const draws = allValidDraws(n);
  const index = new Map(draws.map((d, i) => [d.join(','), i]));
  const counts = draws.map(() => 0);
  const rand = seededRandom(seed);
  for (let r = 0; r < runs; r++) counts[index.get(drawWith(method, n, rand).join(',')) ?? 0]++;
  return counts.map(c => c / runs);
}

/** SIMULATED: who the last person to draw ends up buying for, as fractions over drawing order. */
export function lastDrawerGets(method: Method, n: number, runs: number, seed: number): number[] {
  const counts = Array.from({length: n}, () => 0);
  const rand = seededRandom(seed);
  for (let r = 0; r < runs; r++) counts[drawWith(method, n, rand)[n - 1]]++;
  return counts.map(c => c / runs);
}

// ---------- Real draws for the Play section ----------

export interface Person {
  name: string;
  partner: number;
}

export interface ParsedGroup {
  people: Person[];
  error: string | null;
}

/** Reads one person per line. A couple goes on one line as "Anna & Ben". */
export function parseNames(text: string): ParsedGroup {
  const people: Person[] = [];
  const seen = new Set<string>();
  const lines = text
    .split('\n')
    .map(l => l.trim())
    .filter(l => l.length > 0);
  for (const line of lines) {
    const parts = line
      .split('&')
      .map(p => p.trim())
      .filter(p => p.length > 0);
    if (parts.length > 2) return {people: [], error: `"${line}" has more than two names. Put one couple per line.`};
    for (const name of parts) {
      const key = name.toLowerCase();
      if (seen.has(key)) return {people: [], error: `${name} is in the list twice. Give everyone a different name.`};
      seen.add(key);
    }
    if (parts.length === 2) {
      const a = people.length;
      people.push({name: parts[0], partner: a + 1});
      people.push({name: parts[1], partner: a});
    } else {
      people.push({name: parts[0], partner: -1});
    }
  }
  if (people.length < 3) return {people, error: 'Add at least 3 people.'};
  if (people.length > 100) return {people: [], error: 'That is a big party. Keep it to 100 people or fewer.'};
  return {people, error: null};
}

export interface RealDraw {
  hat: number[] | null;
  /** Bad papers in each try, the last one is 0 when the draw worked. */
  tries: number[];
}

/** Draws until nobody has a bad paper. Every valid draw is equally likely. */
export function drawForReal(people: Person[], banCouples: boolean, rand: () => number): RealDraw {
  const n = people.length;
  const group: Group = {n, partner: people.map(p => (banCouples ? p.partner : -1))};
  const couples = couplesIn(group);
  if (exactWorks(n, couples) < 1e-12) return {hat: null, tries: []};
  const tries: number[] = [];
  for (let t = 0; t < 100000; t++) {
    const hat = drawHat(n, rand);
    const bad = countBad(group, hat);
    tries.push(bad);
    if (bad === 0) return {hat, tries};
  }
  return {hat: null, tries};
}
