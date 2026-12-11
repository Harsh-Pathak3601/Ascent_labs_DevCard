/** Build a compact page list with ellipses, e.g. [1, 'ellipsis', 4, 5, 6, 'ellipsis', 12]. */
export type PageToken = number | 'ellipsis';

export function getPageRange(current: number, total: number, siblings = 1): PageToken[] {
  if (total <= 0) return [];
  const totalSlots = siblings * 2 + 5;
  if (total <= totalSlots) {
    return Array.from({ length: total }, (_, index) => index + 1);
  }

  const left = Math.max(current - siblings, 1);
  const right = Math.min(current + siblings, total);
  const showLeftDots = left > 2;
  const showRightDots = right < total - 1;

  if (!showLeftDots) {
    const count = siblings * 2 + 3;
    return [...Array.from({ length: count }, (_, index) => index + 1), 'ellipsis', total];
  }
  if (!showRightDots) {
    const count = siblings * 2 + 3;
    return [1, 'ellipsis', ...Array.from({ length: count }, (_, index) => total - count + index + 1)];
  }
  const middle = Array.from({ length: right - left + 1 }, (_, index) => left + index);
  return [1, 'ellipsis', ...middle, 'ellipsis', total];
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}
