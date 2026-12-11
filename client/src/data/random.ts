/** Deterministic PRNG (mulberry32) so demo data is stable between reloads. */
export function createRandom(seed: number) {
  let state = seed >>> 0;
  const next = () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return {
    next,
    int: (min: number, max: number) => Math.floor(next() * (max - min + 1)) + min,
    pick: <T>(items: readonly T[]): T => {
      const item = items[Math.floor(next() * items.length)];
      if (item === undefined) throw new Error('pick() called with an empty array');
      return item;
    },
    chance: (probability: number) => next() < probability,
  };
}

/** Reference "now" for all demo data. */
export const MOCK_NOW = new Date();

export function hoursAgo(hours: number): string {
  return new Date(MOCK_NOW.getTime() - hours * 60 * 60 * 1000).toISOString();
}
