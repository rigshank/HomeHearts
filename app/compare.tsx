import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { Card, Field, FloatingBack, HText, OptionButton, Pill, Reveal, Screen, SectionHeading } from '../src/components/ui';
import { colors, spacing } from '../src/design/tokens';
import { calculateComparison, formatCurrency, getBreakEvenLabel, getRentIncreaseCents } from '../src/domain/cost';
import { parseMoneyInput } from '../src/domain/validation';
import { useHomeHeartsStore } from '../src/state/useHomeHeartsStore';
import { MetricTile, VisualMark } from '../src/components/visuals';
import { RentBenchmarkCard } from '../src/components/rentBenchmark';

export default function CompareScreen() {
  const router = useRouter();
  const { width, fontScale } = useWindowDimensions();
  const stacked = width < 600 || fontScale > 1.2;
  const comparison = useHomeHeartsStore((state) => state.comparison);
  const comparisonIsExample = useHomeHeartsStore((state) => state.comparisonIsExample);
  const setComparison = useHomeHeartsStore((state) => state.setComparison);
  const intakeZip = useHomeHeartsStore((state) => state.intake.zipCode);
  const [drafts, setDrafts] = useState({ stay: formatDraft(comparison.monthlyStayCents), afterIncrease: formatDraft(comparison.monthlyStayAfterIncreaseCents), upfront: formatDraft(comparison.movingUpfrontCents), movingMonthly: formatDraft(comparison.movingMonthlyCents) });
  const [errors, setErrors] = useState<Partial<Record<keyof typeof drafts, string>>>({});
  const updateDraft = (key: keyof typeof drafts, value: string) => { setDrafts((current) => ({ ...current, [key]: value })); setErrors((current) => ({ ...current, [key]: undefined })); };
  const commit = (key: keyof typeof drafts) => {
    const parsed = parseMoneyInput(drafts[key]);
    if (parsed.cents == null) { setErrors((current) => ({ ...current, [key]: parsed.error })); return; }
    const centsKey = { stay: 'monthlyStayCents', afterIncrease: 'monthlyStayAfterIncreaseCents', upfront: 'movingUpfrontCents', movingMonthly: 'movingMonthlyCents' }[key] as keyof typeof comparison;
    setDrafts((current) => ({ ...current, [key]: parsed.normalized }));
    setErrors((current) => ({ ...current, [key]: undefined }));
    setComparison({ [centsKey]: parsed.cents });
  };
  const applyBenchmark = (cents: number) => { updateDraft('movingMonthly', String(cents / 100)); setComparison({ movingMonthlyCents: cents }); };
  const result = calculateComparison(comparison);
  return <Screen>
    <View style={styles.nav}><FloatingBack /></View>
    <Reveal>
      <View style={styles.titleRow}>
        <VisualMark icon="bar-chart-outline" size="small" label="Cost comparison" />
        <View style={styles.titleCopy}>
          <HText variant="micro" color={colors.primary}>TRUE COST</HText>
          <HText variant="title" style={styles.title}>Stay or move?</HText>
        </View>
      </View>
      <HText variant="body" color={colors.muted}>Compare your numbers. You decide.</HText>
    </Reveal>
    <Reveal index={1}>
      <View style={styles.horizonSection}>
        <View style={styles.horizonHeading}>
          <HText variant="micro" color={colors.primary}>COMPARE HORIZON</HText>
          <HText variant="caption" color={colors.muted}>Choose a time range.</HText>
        </View>
        <View style={styles.horizonRow}>
          <OptionButton style={styles.horizonOption} title="3 months" description="Near-term" accessibilityLabel="Compare costs over 3 months" selected={comparison.horizonMonths === 3} onPress={() => setComparison({ horizonMonths: 3 })} />
          <OptionButton style={styles.horizonOption} title="12 months" description="Full-year" accessibilityLabel="Compare costs over 12 months" selected={comparison.horizonMonths === 12} onPress={() => setComparison({ horizonMonths: 12 })} />
        </View>
      </View>
    </Reveal>
    <Reveal index={2}>
        <Card style={styles.inputCard}>
        <SectionHeading eyebrow="YOUR NUMBERS" title="What should we compare?" />
        <HText variant="caption" color={colors.muted}>Totals update after each valid field.</HText>
        {comparisonIsExample && <View style={styles.exampleHint}><Ionicons name="sparkles-outline" size={16} color={colors.primary} /><HText variant="caption" color={colors.primaryDark}>Example numbers — replace these with yours.</HText></View>}
        <Field label="Rent now · USD / month" keyboardType="decimal-pad" value={drafts.stay} error={errors.stay} onChangeText={(value) => updateDraft('stay', value)} onBlur={() => commit('stay')} />
        <Field label="Rent after increase · USD / month" helper="Use the new rent from your notice." error={errors.afterIncrease} keyboardType="decimal-pad" value={drafts.afterIncrease} onChangeText={(value) => updateDraft('afterIncrease', value)} onBlur={() => commit('afterIncrease')} />
        <Field label="Upfront moving cost · USD" helper="Deposit, movers, and fees. $0 is okay." error={errors.upfront} keyboardType="decimal-pad" value={drafts.upfront} onChangeText={(value) => updateDraft('upfront', value)} onBlur={() => commit('upfront')} />
        <Field label="Monthly cost after move · USD / month" helper="Not sure? Look up a typical rent below." error={errors.movingMonthly} keyboardType="decimal-pad" value={drafts.movingMonthly} onChangeText={(value) => updateDraft('movingMonthly', value)} onBlur={() => commit('movingMonthly')} />
      </Card>
    </Reveal>
    <Reveal index={3}>
      <RentBenchmarkCard initialZip={intakeZip} onUse={applyBenchmark} />
    </Reveal>
    <Reveal index={4}>
      <Card style={styles.resultCard}>
        <View style={[styles.resultTop, stacked && styles.stacked]}>
          <View style={styles.resultCopy}>
            <HText variant="caption" color={colors.muted}>AFTER {comparison.horizonMonths} MONTHS</HText>
            <HText variant="bodyStrong">{result.isReady ? verdictCopy(result) : 'Finish your inputs'}</HText>
            {result.isReady && <HText variant="caption" color={colors.muted}>Stay {formatCurrency(result.stayTotalCents)} · move {formatCurrency(result.moveTotalCents)}</HText>}
          </View>
          <Pill tone={result.isReady ? result.verdict === 'equal' ? 'neutral' : 'success' : 'warning'}>{result.isReady ? result.verdict === 'equal' ? 'Same cost' : result.verdict === 'move_lower' ? 'Move is lower' : 'Stay is lower' : 'Check inputs'}</Pill>
        </View>
        {result.isReady && <><HText variant="caption" color={colors.muted}>{result.timingAssumption}</HText><MiniChart result={result} /><View style={styles.metrics}>
          <MetricTile icon="home-outline" label="Stay total" value={formatCurrency(result.stayTotalCents)} />
          <MetricTile icon="navigate-outline" label="Move total" value={formatCurrency(result.moveTotalCents)} tone="coral" />
          <MetricTile icon="time-outline" label="Break-even" value={getBreakEvenLabel(result.breakEvenMonth)} tone="neutral" />
        </View></>}
        {result.warnings.map((warning) => <View style={styles.warning} key={warning}><Ionicons name="information-circle-outline" size={16} color={colors.warning} /><HText variant="caption" color={colors.warning}>{warning}</HText></View>)}
      </Card>
    </Reveal>
    <SectionHeading eyebrow="NEXT STEP" title="Get support" />
    <Reveal index={4}>
      <View style={[styles.nextGrid, stacked && styles.stacked]}>
        <Card tone="purple" style={styles.nextCard} pressableStyle={styles.nextCardPressable} onPress={() => { const increase = getRentIncreaseCents(comparison.monthlyStayCents, comparison.monthlyStayAfterIncreaseCents); useHomeHeartsStore.getState().setIntake({ issue: 'rent_increase', rentIncreaseCents: increase }); router.push('/intake'); }}>
          <Ionicons accessible={false} aria-hidden name="home-outline" size={22} color={colors.primary} />
          <HText variant="bodyStrong">Help to stay</HText>
          <HText variant="caption" color={colors.muted}>Rent, utility, or legal help.</HText>
        </Card>
        <Card tone="coral" style={styles.nextCard} pressableStyle={styles.nextCardPressable} onPress={() => { useHomeHeartsStore.getState().setIntake({ issue: 'moving' }); router.push('/intake'); }}>
          <Ionicons accessible={false} aria-hidden name="navigate-outline" size={22} color={colors.coral} />
          <HText variant="bodyStrong">Help to move</HText>
          <HText variant="caption" color={colors.muted}>Deposits and housing leads.</HText>
        </Card>
      </View>
    </Reveal>
  </Screen>;
}

function formatDraft(value: number | null) { return value == null ? '' : String(value / 100); }

function verdictCopy(result: ReturnType<typeof calculateComparison>) {
  const difference = Math.abs(result.stayTotalCents - result.moveTotalCents);
  if (result.verdict === 'equal') return 'Both options cost the same';
  if (result.verdict === 'move_lower') return `Moving costs ${formatCurrency(difference)} less`;
  return `Staying costs ${formatCurrency(difference)} less`;
}

function MiniChart({ result }: { result: ReturnType<typeof calculateComparison> }) {
  const points = result.points.length > 3 ? [result.points[0], result.points[Math.floor(result.points.length / 2) - 1], result.points[result.points.length - 1]] : result.points;
  const max = Math.max(...points.flatMap((point) => [point.stayCents, point.moveCents]), 1);
  return <View style={styles.chart} accessibilityLabel="Cost comparison chart"><View style={styles.chartLegend}><View style={styles.legendItem}><View style={[styles.legendDot, { backgroundColor: colors.primary }]} /><HText variant="caption" color={colors.muted}>Stay</HText></View><View style={styles.legendItem}><View style={[styles.legendDot, { backgroundColor: colors.coral }]} /><HText variant="caption" color={colors.muted}>Move</HText></View></View><View style={styles.scale}><HText variant="micro" color={colors.muted}>$0</HText><HText variant="micro" color={colors.muted}>{formatCurrency(max)}</HText></View><View style={styles.bars}>{points.map((point) => <View style={styles.barGroup} key={point.month}><View style={styles.barPair}><View style={[styles.bar, { height: Math.max(8, (point.stayCents / max) * 122), backgroundColor: colors.primary }]} /><View style={[styles.bar, { height: Math.max(8, (point.moveCents / max) * 122), backgroundColor: colors.coral }]} /></View><HText variant="micro" color={colors.muted}>M{point.month}</HText></View>)}</View><View style={styles.axis}><HText variant="micro" color={colors.muted}>TOTAL COST</HText><HText variant="micro" color={colors.muted}>HORIZON →</HText></View><View style={styles.dataTable}>{points.map((point) => <View style={styles.dataRow} key={`row-${point.month}`}><HText variant="caption" color={colors.muted}>Month {point.month}</HText><HText variant="caption" color={colors.primary}>Stay: {formatCurrency(point.stayCents)}</HText><HText variant="caption" color={colors.coral}>Move: {formatCurrency(point.moveCents)}</HText></View>)}</View></View>;
}

const styles = StyleSheet.create({
  nav: { marginBottom: spacing.lg },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  titleCopy: { flex: 1, gap: 2, minWidth: 0 },
  title: { marginTop: spacing.xs, marginBottom: spacing.sm },
  horizonSection: { marginTop: spacing.xl, marginBottom: spacing.lg },
  horizonHeading: { gap: 3, marginBottom: spacing.sm },
  horizonRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  horizonOption: { flexBasis: 140, minWidth: 0, flexGrow: 1, maxWidth: '100%', flexShrink: 1, marginBottom: 0, padding: spacing.sm },
  inputCard: { gap: spacing.xs, marginBottom: spacing.lg },
  resultCard: { marginBottom: spacing.xxl, gap: spacing.md },
  resultTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: spacing.sm },
  resultCopy: { flex: 1, minWidth: 0, gap: spacing.xs },
  exampleHint: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs, padding: spacing.sm, backgroundColor: colors.primarySoft, borderRadius: 12, marginBottom: spacing.sm },
  resultTotal: { flexShrink: 1, minWidth: 0, maxWidth: '100%' }, stacked: { flexDirection: 'column' },
  metrics: { flexDirection: 'row', gap: spacing.xs },
  chart: { borderTopWidth: 1, borderTopColor: colors.border, paddingTop: spacing.md },
  chartLegend: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md, marginBottom: spacing.sm },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  legendDot: { width: 8, height: 8, borderRadius: 4 },
  scale: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: spacing.xs },
  bars: { minHeight: 154, flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-around' },
  barGroup: { alignItems: 'center', gap: 7 },
  barPair: { height: 128, flexDirection: 'row', alignItems: 'flex-end', gap: 4 },
  bar: { width: 16, borderRadius: 6 },
  axis: { flexDirection: 'row', justifyContent: 'space-between', marginTop: spacing.xs },
  dataTable: { borderTopWidth: 1, borderTopColor: colors.border, marginTop: spacing.md, paddingTop: spacing.sm, gap: 6 },
  dataRow: { gap: spacing.xxs, borderBottomWidth: 1, borderBottomColor: colors.border, paddingBottom: spacing.xs },
  warning: { flexDirection: 'row', gap: 5, alignItems: 'flex-start' },
  nextGrid: { flexDirection: 'row', gap: spacing.sm },
  nextCardPressable: { flex: 1, minWidth: 0 },
  nextCard: { flex: 1, minWidth: 0, minHeight: 132, gap: spacing.sm },
});

