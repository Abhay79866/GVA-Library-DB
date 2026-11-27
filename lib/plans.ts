import { getDefaultExpiryDate } from '@/lib/formatters';

export type MembershipPlanId = 'quarterly' | 'half_yearly' | 'yearly';

export interface MembershipPlan {
  id: MembershipPlanId;
  name: string;
  shortName: string;
  months: number;
  amount: number;
}

export const MEMBERSHIP_PLANS: readonly MembershipPlan[] = [
  {
    id: 'quarterly',
    name: 'Quarterly (3 Months)',
    shortName: 'Quarterly',
    months: 3,
    amount: 900,
  },
  {
    id: 'half_yearly',
    name: 'Half-Yearly (6 Months)',
    shortName: 'Half-Yearly',
    months: 6,
    amount: 1800,
  },
  {
    id: 'yearly',
    name: 'Yearly (12 Months)',
    shortName: 'Yearly',
    months: 12,
    amount: 3600,
  },
] as const;

export function addMonthsToDate(yyyyMmDd: string, months: number): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(yyyyMmDd.trim());
  if (!match) return getDefaultExpiryDate(months * 30);

  const year = Number(match[1]);
  const monthIndex = Number(match[2]) - 1;
  const day = Number(match[3]);

  const targetMonthStart = new Date(Date.UTC(year, monthIndex + months, 1));
  const lastDayOfTargetMonth = new Date(
    Date.UTC(
      targetMonthStart.getUTCFullYear(),
      targetMonthStart.getUTCMonth() + 1,
      0
    )
  ).getUTCDate();
  const clampedDay = Math.min(day, lastDayOfTargetMonth);

  const result = new Date(
    Date.UTC(
      targetMonthStart.getUTCFullYear(),
      targetMonthStart.getUTCMonth(),
      clampedDay
    )
  );
  const y = result.getUTCFullYear();
  const m = String(result.getUTCMonth() + 1).padStart(2, '0');
  const d = String(result.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function findMembershipPlan(planLabel?: string | null): MembershipPlan | null {
  if (!planLabel) return null;
  const normalized = planLabel.trim().toLowerCase();
  if (!normalized) return null;

  if (
    normalized.includes('half-yearly') ||
    normalized.includes('half yearly') ||
    normalized.includes('6 month') ||
    normalized === 'half_yearly'
  ) {
    return MEMBERSHIP_PLANS[1];
  }
  if (
    normalized.includes('yearly') ||
    normalized.includes('annual') ||
    normalized.includes('12 month') ||
    normalized === 'yearly'
  ) {
    return MEMBERSHIP_PLANS[2];
  }
  if (
    normalized.includes('quarterly') ||
    normalized.includes('3 month') ||
    normalized === 'quarterly'
  ) {
    return MEMBERSHIP_PLANS[0];
  }
  return null;
}
