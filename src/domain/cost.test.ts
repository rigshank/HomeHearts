import { describe, expect, it } from 'vitest';
import { calculateComparison, getBreakEvenLabel, getRentIncreaseCents } from './cost';

describe('calculateComparison', () => {
  it('uses one model for a 12-month staying-versus-moving comparison', () => {
    const result = calculateComparison({ monthlyStayCents: 145000, monthlyStayAfterIncreaseCents: 160000, movingUpfrontCents: 320000, movingMonthlyCents: 135000, horizonMonths: 12 });
    expect(result.stayTotalCents).toBe(1920000);
    expect(result.moveTotalCents).toBe(1940000);
    expect(result.points).toHaveLength(12);
    expect(result.breakEvenMonth).toBeNull();
    expect(result.verdict).toBe('stay_lower');
    expect(result.timingAssumption).toBe('Assumes the new rent starts immediately.');
  });

  it('warns when the moving inputs are incomplete', () => {
    const result = calculateComparison({ monthlyStayCents: 120000, monthlyStayAfterIncreaseCents: 120000, movingUpfrontCents: null, movingMonthlyCents: null, horizonMonths: 3 });
    expect(result.warnings).toEqual(expect.arrayContaining(['Add your moving upfront cost for a more useful comparison.', 'Add your expected monthly cost after moving.']));
    expect(result.isReady).toBe(false);
    expect(result.verdict).toBe('not_in_range');
  });

  it('accepts a zero one-time moving cost without calling it missing', () => {
    const result = calculateComparison({ monthlyStayCents: 120000, monthlyStayAfterIncreaseCents: 120000, movingUpfrontCents: 0, movingMonthlyCents: 120000, horizonMonths: 3 });
    expect(result.warnings).not.toContain('Add your moving upfront cost for a more useful comparison.');
    expect(result.isReady).toBe(true);
  });

  it('pauses a confident verdict when the new rent is below current rent', () => {
    const result = calculateComparison({ monthlyStayCents: 145000, monthlyStayAfterIncreaseCents: 16000, movingUpfrontCents: 320000, movingMonthlyCents: 135000, horizonMonths: 12 });
    expect(result.warnings).toContain('The after-increase rent is below the current rent; check your inputs.');
    expect(result.verdict).toBe('not_in_range');
  });

  it('uses the increased rent for every month in the selected period', () => {
    const result = calculateComparison({ monthlyStayCents: 145000, monthlyStayAfterIncreaseCents: 200000, movingUpfrontCents: 320000, movingMonthlyCents: 135000, horizonMonths: 12 });
    expect(result.stayTotalCents).toBe(2400000);
  });

  it('shows equality when monthly costs match and moving cost is zero', () => {
    const result = calculateComparison({ monthlyStayCents: 135000, monthlyStayAfterIncreaseCents: 135000, movingUpfrontCents: 0, movingMonthlyCents: 135000, horizonMonths: 12 });
    expect(result.stayTotalCents).toBe(1620000);
    expect(result.moveTotalCents).toBe(1620000);
    expect(result.verdict).toBe('equal');
  });

  it('shares a positive rent increase without overwriting later edits', () => {
    expect(getRentIncreaseCents(145000, 160000)).toBe(15000);
    expect(getRentIncreaseCents(145000, 145000)).toBeUndefined();
    expect(getRentIncreaseCents(145000, 140000)).toBeUndefined();
    expect(getRentIncreaseCents(null, 160000)).toBeUndefined();
  });

  it('keeps the selected horizon and break-even wording aligned', () => {
    const short = calculateComparison({ monthlyStayCents: 160000, monthlyStayAfterIncreaseCents: 160000, movingUpfrontCents: 320000, movingMonthlyCents: 135000, horizonMonths: 3 });
    expect(short.horizonMonths).toBe(3);
    expect(short.points).toHaveLength(3);
    expect(short.stayTotalCents).toBe(480000);
    expect(getBreakEvenLabel(short.breakEvenMonth)).toBe('Not in range');

    const withinRange = calculateComparison({ monthlyStayCents: 200000, monthlyStayAfterIncreaseCents: 200000, movingUpfrontCents: 0, movingMonthlyCents: 150000, horizonMonths: 12 });
    expect(getBreakEvenLabel(withinRange.breakEvenMonth)).toBe('By month 1');
  });
});

