import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import { BackHandler, Platform, StyleSheet, useWindowDimensions, View } from 'react-native';
import { Button, Field, FloatingBack, HText, IssueTile, OptionButton, ProgressBar, Reveal, Screen } from '../src/components/ui';
import { colors, spacing } from '../src/design/tokens';
import { getLocationQuestions } from '../src/domain/matching';
import { COUNTY_LABELS } from '../src/domain/serviceArea';
import { getConcerns, toggleConcern, URGENCY_OPTIONS } from '../src/domain/intake';
import { IssueType } from '../src/domain/types';
import { parseMoneyInput, validateZipInput } from '../src/domain/validation';
import { useCatalogStore } from '../src/state/useCatalogStore';
import { useHomeHeartsStore } from '../src/state/useHomeHeartsStore';
import { getIssueTileColumns } from '../src/components/visualLayout';
import { getIntakeStep, getRequestedIntakeStep } from '../src/navigation/intake';
import { goBackSafely } from '../src/navigation/back';

const issues: { value: IssueType; title: string; description: string; icon: keyof typeof Ionicons.glyphMap }[] = [
  { value: 'rent_increase', title: 'Rent went up', description: 'I need help staying in my current home.', icon: 'trending-up-outline' },
  { value: 'eviction', title: 'Eviction notice', description: 'I need to understand my options quickly.', icon: 'alert-circle-outline' },
  { value: 'utilities', title: 'Utility bills', description: 'Rent, electricity, water, or other bills.', icon: 'flash-outline' },
  { value: 'homeless', title: 'No stable place', description: 'I’m outside, couch surfing, or about to lose housing.', icon: 'home-outline' },
  { value: 'shelter', title: 'Safe place tonight', description: 'I need immediate shelter or crisis routing.', icon: 'shield-checkmark-outline' },
  { value: 'moving', title: 'Moving help', description: 'Deposit, moving costs, or finding a new place.', icon: 'navigate-outline' },
  { value: 'legal', title: 'Housing legal help', description: 'A landlord, lease, or eviction question.', icon: 'document-text-outline' },
  { value: 'domestic_violence', title: 'Unsafe home', description: 'I need a safe, private housing path.', icon: 'shield-outline' },
  { value: 'disability', title: 'Accessible housing', description: 'I need accessible or disability-linked help.', icon: 'accessibility-outline' },
  { value: 'veteran', title: 'Veteran housing', description: 'I need veteran-specific housing resources.', icon: 'ribbon-outline' },
  { value: 'youth', title: 'Youth housing', description: 'I need youth-focused support or shelter.', icon: 'people-outline' },
];
const STEP_TITLES = ['What’s happening?', 'How urgent is it?', 'Where should we look?'];
const STEP_HINTS = ['Select all that apply, then choose which concern to prioritize.', 'We’ll prioritize the next step.', 'Enter the ZIP code where you need help.'];

export default function IntakeScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const intake = useHomeHeartsStore((state) => state.intake);
  const concerns = getConcerns(intake);
  const setIntake = useHomeHeartsStore((state) => state.setIntake);
  const params = useLocalSearchParams<{ step?: string; location?: string; urgent?: string; from?: string }>();
  const { step: requestedStep, location: requestedLocation, urgent, from } = params;
  const step = getIntakeStep({ step: requestedStep, location: requestedLocation }, intake);
  const [rentError, setRentError] = useState<string | undefined>();
  useEffect(() => {
    if (urgent === '1' && !getConcerns(useHomeHeartsStore.getState().intake).includes('shelter')) {
      setIntake({ issue: 'shelter', urgency: 'today' });
      router.setParams({ step: '2', urgent: undefined });
    }
    // Wait for saved answers before normalizing a direct link. Pin an
    // incomplete link to the first missing question so choosing an answer
    // cannot unexpectedly advance the user without pressing Continue.
    const normalizeStep = () => {
      const safeStep = getIntakeStep({ step: requestedStep, location: requestedLocation }, useHomeHeartsStore.getState().intake);
      if (safeStep !== getRequestedIntakeStep({ step: requestedStep, location: requestedLocation })) {
        router.setParams({ step: String(safeStep), location: undefined });
      }
    };
    const unsubscribe = useHomeHeartsStore.persist.onFinishHydration(normalizeStep);
    if (useHomeHeartsStore.persist.hasHydrated()) normalizeStep();
    return unsubscribe;
  }, [router, requestedStep, requestedLocation, urgent, setIntake]);
  const programs = useCatalogStore((state) => state.programs);
  const questions = getLocationQuestions(programs, intake);
  const needsCounty = questions.counties.length > 0;
  const zipValidation = validateZipInput(intake.zipCode);
  const zipError = intake.zipCode.length > 0 && !zipValidation.valid ? zipValidation.error : undefined;
  const canContinue = [
    concerns.length > 0 && Boolean(intake.issue),
    Boolean(intake.urgency),
    zipValidation.valid && (!needsCounty || (Boolean(intake.county) && intake.county !== 'unsure')) &&
      (!questions.askDallasCity || intake.insideDallas === true || intake.insideDallas === false),
  ][step];
  const issueColumns = getIssueTileColumns(width);

  const previousQuestion = useCallback(() => {
    if (step > 0) router.setParams({ step: String(step - 1), location: undefined });
    else if (from === 'matches') router.dismissTo('/matches');
    else goBackSafely(router);
  }, [router, step, from]);

  useFocusEffect(useCallback(() => {
    if (Platform.OS !== 'android') return;
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      if (step > 0 || from === 'matches' || !router.canGoBack()) {
        previousQuestion();
        return true;
      }
      return false;
    });
    return () => subscription.remove();
  }, [router, step, from, previousQuestion]));

  function continueFlow() {
    if (!canContinue) return;
    if (step < 2) router.setParams({ step: String(step + 1), location: undefined });
    else router.dismissTo('/matches');
  }

  return (
    <Screen key={step} bottomAction={
      <Button disabled={!canContinue} onPress={continueFlow} icon={step === 2 ? 'sparkles-outline' : 'arrow-forward'}>
        {step === 2 ? 'Show my matches' : 'Continue'}
      </Button>
    }>
      <View style={styles.nav}><FloatingBack onPress={previousQuestion} label={step > 0 ? 'Previous question' : params.from === 'matches' ? 'Back to matches' : 'Go back'} /></View>
      <Reveal>
        <HText variant="micro" color={colors.primary}>STEP {step + 1} OF 3</HText>
        <HText variant="title" style={styles.title}>{STEP_TITLES[step]}</HText>
        <HText variant="body" color={colors.muted}>{STEP_HINTS[step]}</HText>
        <ProgressBar value={(step + 1) / 3} />
      </Reveal>
      {step === 0 && (
        <View>
          <View style={[styles.issueGrid, issueColumns === 1 && styles.issueGridSingle]}>
            {issues.map((issue, index) => (
              <View key={issue.value} style={[styles.issueTileWrap, issueColumns === 1 && styles.issueTileWrapSingle]}>
                <Reveal index={index}>
                  <IssueTile icon={issue.icon} title={issue.title} accessibilityLabel={`${issue.title}. ${issue.description}`}
                    selected={concerns.includes(issue.value)} onPress={() => setIntake(toggleConcern(intake, issue.value))} />
                </Reveal>
              </View>
            ))}
          </View>
          {concerns.length > 0 && <View style={styles.options} accessibilityRole="radiogroup" accessibilityLabel="Primary housing concern">
            <HText variant="bodyStrong">Which concern should we prioritize?</HText>
            <HText variant="caption" color={colors.muted}>We’ll look for help with every selected concern. Your primary concern sorts first.</HText>
            {issues.filter((issue) => concerns.includes(issue.value)).map((issue) => <OptionButton key={issue.value} title={issue.title}
              accessibilityLabel={`Prioritize ${issue.title}`} selected={intake.issue === issue.value} onPress={() => setIntake({ issue: issue.value })} />)}
          </View>}
        </View>
      )}
      {step === 1 && (
        <View style={styles.options}>
          {URGENCY_OPTIONS.map((urgency, index) => (
            <Reveal key={urgency.value} index={index}>
              <OptionButton title={urgency.title} description={urgency.description}
                selected={intake.urgency === urgency.value} onPress={() => setIntake({ urgency: urgency.value })} />
            </Reveal>
          ))}
        </View>
      )}
      {step === 2 && (
        <View style={styles.locationForm}>
          <Field label="ZIP code" keyboardType="number-pad" maxLength={5} placeholder="75201" value={intake.zipCode}
            error={zipError}
            helper={!zipError ? 'Use the ZIP where you need help.' : undefined}
            onChangeText={(text) => { const next = validateZipInput(text); setIntake({ zipCode: next.normalized, county: undefined, insideDallas: undefined }); }} />
          {needsCounty && (
            <View style={styles.followUp}>
              <HText variant="bodyStrong">Which county are you in?</HText>
              <HText variant="caption" color={colors.muted}>This ZIP crosses county lines.</HText>
              {questions.counties.map((county) => (
                <OptionButton key={county} title={COUNTY_LABELS[county]} selected={intake.county === county}
                  onPress={() => setIntake({ county })} />
              ))}
              <OptionButton title="I’m not sure" selected={intake.county === 'unsure'} onPress={() => setIntake({ county: 'unsure' })} />
            </View>
          )}
          {questions.askDallasCity && (
            <View style={styles.followUp}>
              <HText variant="bodyStrong">Do you live inside Dallas city limits?</HText>
              <HText variant="caption" color={colors.muted}>This ZIP includes addresses outside the city.</HText>
              <OptionButton title="Yes" selected={intake.insideDallas === true} onPress={() => setIntake({ insideDallas: true })} />
              <OptionButton title="No" selected={intake.insideDallas === false} onPress={() => setIntake({ insideDallas: false })} />
              <OptionButton title="I’m not sure" selected={intake.insideDallas === 'unsure'} onPress={() => setIntake({ insideDallas: 'unsure' })} />
            </View>
          )}
          {concerns.includes('rent_increase') && (
            <Field label="Rent increase amount (optional)" keyboardType="decimal-pad" placeholder="$150"
              value={intake.rentIncreaseCents == null ? '' : String(intake.rentIncreaseCents / 100)} error={rentError}
              onChangeText={(value) => { const parsed = parseMoneyInput(value); setRentError(value.trim() ? parsed.error : undefined); setIntake({ rentIncreaseCents: parsed.cents ?? undefined }); }} />
          )}
          {needsCounty && intake.county === 'unsure' && <HText variant="caption" color={colors.warning}>Choose a county to see county-specific programs.</HText>}
          {questions.askDallasCity && intake.insideDallas === 'unsure' && <HText variant="caption" color={colors.warning}>Choose yes or no to check Dallas city programs.</HText>}
          <View style={styles.privacy}>
            <Ionicons name="lock-closed-outline" size={16} color={colors.success} />
            <HText variant="caption" color={colors.muted}>Private on this device in the demo.</HText>
          </View>
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({ nav: { marginBottom: spacing.lg }, title: { marginTop: spacing.xs, marginBottom: spacing.sm }, options: { marginTop: spacing.xl }, issueGrid: { marginTop: spacing.xl, flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }, issueGridSingle: { flexDirection: 'column' }, issueTileWrap: { width: '48%' }, issueTileWrapSingle: { width: '100%' }, locationForm: { marginTop: spacing.xl }, followUp: { gap: spacing.xs, marginBottom: spacing.md }, privacy: { flexDirection: 'row', gap: spacing.sm, alignItems: 'flex-start', padding: spacing.md, borderRadius: 14, backgroundColor: colors.successSoft, marginTop: spacing.sm },
});

