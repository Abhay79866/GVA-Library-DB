import type { Category, Seat } from '@/lib/types';

export const SPECIAL_CATEGORY_ID = 'cat_special';

export function isSpecialSeat(
  seat: Pick<Seat, 'categoryId' | 'seatCode'>,
  categoryMap?: Map<string, Category>
): boolean {
  if (seat.categoryId === SPECIAL_CATEGORY_ID) return true;
  if (seat.categoryId && categoryMap) {
    const cat = categoryMap.get(seat.categoryId);
    if (cat && /special|cabin|priority|vip/i.test(cat.name)) {
      return true;
    }
  }
  return false;
}

export function compareSeatCodes(a: string, b: string): number {
  return a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' });
}

export function nextStandardSeatCode(
  currentItems: Array<{ seatCode: string }>
): string {
  const used = new Set(currentItems.map((i) => i.seatCode.trim().toUpperCase()));
  let num = 1;
  while (used.has(String(num))) {
    num += 1;
  }
  return String(num);
}

export function nextSpecialSeatCode(
  currentItems: Array<{ seatCode: string }>
): string {
  const used = new Set(currentItems.map((i) => i.seatCode.trim().toUpperCase()));
  let num = 1;
  while (used.has(`S-${num}`)) {
    num += 1;
  }
  return `S-${num}`;
}
