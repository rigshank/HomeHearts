import { ComparisonInput, ComparisonResult } from './types';

export function getRentIncreaseCents(currentCents: number | null, afterIncreaseCents: number | null): number | undefined {
  if (currentCents == null || afterIncreaseCents == null || afterIncreaseCents <= currentCents) return undefined;
  return afterIncreaseCents - currentCents;
}

export function getBreakEvenLabel(month: number | null): string {
  return month == null ? 'Not in range' : `By month ${month}`;
}

export function formatCurrency(cents: number): string {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(cents / 100);
}

export function calculateComparison(input: ComparisonInput): ComparisonResult {
  const monthlyStay = input.monthlyStayAfterIncreaseCents ?? input.monthlyStayCents ?? 0;
  const movingUpfront = input.movingUpfrontCents ?? 0;
  const movingMonthly = input.movingMonthlyCents ?? 0;
  const points = Array.from({ length: input.horizonMonths }, (_, index) => {
    const month = index + 1;
    return { month, stayCents: monthlyStay * month, moveCents: movingUpfront + movingMonthly * month };
  });
  const warnings: string[] = [];
  if (input.monthlyStayCents == null) warnings.push('Add your current rent.');
  if (input.monthlyStayAfterIncreaseCents == null) warnings.push('Add your new rent after the increase.');
  if (input.movingUpfrontCents == null) warnings.push('Add your moving upfront cost for a more useful comparison.');
  if (input.movingMonthlyCents == null) warnings.push('Add your expected monthly cost after moving.');
  if (input.monthlyStayAfterIncreaseCents != null && input.monthlyStayCents != null && input.monthlyStayAfterIncreaseCents < input.monthlyStayCents) warnings.push('The after-increase rent is below the current rent; check your inputs.');
  const stayTotalCents = monthlyStay * input.horizonMonths;
  const moveTotalCents = movingUpfront + movingMonthly * input.horizonMonths;
  const isReady = warnings.length === 0;
  const breakEven = isReady ? points.find((point) => point.moveCents <= point.stayCents)?.month ?? null : null;
  const verdict = !isReady ? 'not_in_range' : stayTotalCents < moveTotalCents ? 'stay_lower' : moveTotalCents < stayTotalCents ? 'move_lower' : 'equal';
  return { horizonMonths: input.horizonMonths, stayTotalCents, moveTotalCents, breakEvenMonth: breakEven, verdict, isReady, timingAssumption: 'Assumes the new rent starts immediately.', points, warnings };
}

