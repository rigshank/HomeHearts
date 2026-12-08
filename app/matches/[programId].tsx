import { ProgramRecovery } from '../../src/components/programRecovery';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Linking, StyleSheet, View } from 'react-native';
import { Button, Card, FloatingBack, HText, Pill, Reveal, Screen, SectionHeading, StatusBadge } from '../../src/components/ui';
import { formatCatalogDate } from '../../src/components/catalogStatus';
import { MetricTile, VisualMark } from '../../src/components/visuals';
import { colors, spacing } from '../../src/design/tokens';
import { canOpenProviderDirections, getMatchResults, getProgramAvailability, getProviderLocationGuidance, getReferralGuidance } from '../../src/domain/matching';
import { DOCUMENT_LABELS, Program } from '../../src/domain/types';
import { useCatalogStore } from '../../src/state/useCatalogStore';
import { useHomeHeartsStore } from '../../src/state/useHomeHeartsStore';

const SERVICE_LABELS: Record<Program['kind'], string> = {
  direct: 'Direct help',
  referral: 'Helps find other services',
  long_term: 'Longer-term option',
};

export default function ProgramDetailScreen() {
  const { programId } = useLocalSearchParams<{ programId: string }>();
  const router = useRouter();
  const intake = useHomeHeartsStore((state) => state.intake);
  const [linkFeedback, setLinkFeedback] = useState<string | null>(null);
  const allPrograms = useCatalogStore((state) => state.allPrograms);
  const national211 = useCatalogStore((state) => state.national211);
  const program = allPrograms.find((item) => item.id === programId);
  if (!program) return <ProgramRecovery />;
  const now = new Date();
  const availability = getProgramAvailability(program, now);
  const { actionable, later } = getMatchResults([program], intake, now, national211);
  const match = actionable[0] ?? later[0];
  const { phone, intakeUrl } = program;
  const directionsUrl = canOpenProviderDirections(program) ? program.location?.mapsUrl : undefined;
  const canPrepare = program.kind === 'direct' && availability.status !== 'closed';

  async function openLink(url: string, fallback: string) {
    setLinkFeedback(null);
    try {
      await Linking.openURL(url);
    } catch {
      setLinkFeedback(fallback);
    }
  }

  function callProvider(phone: string) {
    return openLink('tel:' + phone.replace(/[^0-9+]/g, ''), 'Calling is unavailable here. Use ' + phone + '.');
  }

  return (
    <Screen>
      <View style={styles.nav}><FloatingBack fallback="/matches" /></View>
      <Reveal>
        <View style={styles.badges}>
          <Pill tone="purple">{SERVICE_LABELS[program.kind]}</Pill>
        </View>
        <View style={styles.titleRow}>
          <VisualMark icon="home-outline" size="small" label="Housing resource" />
          <View style={styles.titleCopy}>
            <HText variant="title">{program.name}</HText>
            <HText variant="caption" color={colors.muted}>{program.provider}</HText>
          </View>
        </View>
        <HText variant="body" color={colors.muted} style={styles.description}>{program.description}</HText>
      </Reveal>

      <Card style={styles.sectionCard}>
        <HText variant="bodyStrong">Intake status</HText>
        <View style={styles.badges}>
          <StatusBadge status={availability.status} label={availability.label} />
        </View>
        <HText variant="bodyStrong">Application deadline</HText>
        <HText variant="body">{availability.deadline}</HText>
        {availability.reopening && <HText variant="caption">{availability.reopening}</HText>}
        <HText variant="caption" color={colors.muted}>
          {program.sourceLabel} · Source checked {formatCatalogDate(program.verifiedAt)}
        </HText>
      </Card>

      <SectionHeading title="Next step" />
      <Card tone="purple" style={styles.sectionCard}>
        <HText variant="body">{availability.status === 'call_to_verify' && program.status !== 'call_to_verify'
          ? 'Check current intake on the official page before preparing an application.'
          : program.nextStep}</HText>
        {phone && (
          <Button icon="call-outline" onPress={() => void callProvider(phone)}>Call {phone}</Button>
        )}
        {intakeUrl && availability.status !== 'closed' && (
          <Button variant="secondary" icon="open-outline"
            onPress={() => void openLink(intakeUrl, 'Couldn’t open intake. Try the official source below.')}>Open provider intake</Button>
        )}
        <Button variant="ghost" icon="open-outline"
          onPress={() => void openLink(program.sourceUrl, 'Couldn’t open the official source: ' + program.sourceUrl)}>Open official source</Button>
        {linkFeedback && <HText variant="caption" color={colors.danger}>{linkFeedback}</HText>}
      </Card>

      <Card style={styles.sectionCard}>
        <HText variant="bodyStrong">{match ? 'Why this is here' : 'Service area'}</HText>
        {match ? match.matchedReasons.map((reason) => <HText key={reason} variant="caption">{reason}</HText>)
          : <HText variant="caption">{program.coverage}</HText>}
      </Card>
      <Card style={styles.sectionCard}>
        <HText variant="bodyStrong">Where to start</HText>
        <HText variant="caption" color={colors.muted}>{getProviderLocationGuidance(program)}</HText>
        {directionsUrl && (
          <Button variant="secondary" icon="navigate-outline"
            onPress={() => void openLink(directionsUrl, 'Couldn’t open directions. Check the official source before visiting.')}>Open directions</Button>
        )}
      </Card>
      {(program.kind === 'referral' || availability.status === 'referral_required') && (
        <Card tone="purple" style={styles.sectionCard}>
          <HText variant="bodyStrong">Referral path</HText>
          <HText variant="caption" color={colors.muted}>{getReferralGuidance(program)}</HText>
        </Card>
      )}
      {match?.unknownReasons.length ? <Card tone="purple" style={styles.sectionCard}>
        <HText variant="bodyStrong">Confirm intake</HText>
        <HText variant="caption" color={colors.muted}>This lead is relevant, but the provider must confirm:</HText>
        {match.unknownReasons.map((reason) => <HText key={reason} variant="caption" color={colors.warning}>{reason}</HText>)}
      </Card> : null}
      <Card style={styles.sectionCard}>
        <HText variant="bodyStrong">Source and date checked</HText>
        <HText variant="caption" color={colors.muted}>{program.sourceLabel} · {program.verificationMethod === 'provider_website' ? 'Website reviewed' : 'Reviewed'} {formatCatalogDate(program.verifiedAt)}</HText>
        <HText variant="caption" color={colors.muted}>{program.verificationNote}</HText>
      </Card>

      <SectionHeading title="What this service offers" />
      <View style={styles.assistanceGrid}>
        <MetricTile icon="cash-outline" label="Help" value={program.assistance.amountLabel} />
        <MetricTile icon="time-outline" label="Timing" value={program.assistance.durationLabel} tone="neutral" />
        <MetricTile icon="arrow-forward-circle-outline" label="How" value={program.assistance.methodLabel} tone="coral" />
      </View>

      <SectionHeading title="Eligibility and documents" />
      <Card style={styles.sectionCard}>
        <HText variant="caption" color={colors.muted}>These are listed requirements. The provider confirms eligibility during intake.</HText>
        {program.eligibility.map((item) => (
          <View key={item} style={styles.bullet}>
            <Ionicons name="information-circle-outline" size={17} color={colors.mutedStrong} />
            <HText style={styles.bulletText} variant="caption">{item}</HText>
          </View>
        ))}
        {program.eligibilityToConfirm && <HText variant="caption" color={colors.warning}>Confirm with provider: {program.eligibilityToConfirm}.</HText>}
        {(program.requiredDocuments.length > 0 || program.documentNote) && <HText variant="bodyStrong">Documents</HText>}
        {program.requiredDocuments.map((kind) => <HText key={kind} variant="caption">{DOCUMENT_LABELS[kind]}</HText>)}
        {program.documentNote && <HText variant="caption" color={colors.muted}>{program.documentNote}</HText>}
        {canPrepare && (
          <Button icon="document-attach-outline"
            onPress={() => router.push({ pathname: '/matches/[programId]/application', params: { programId: program.id } })}>
            {program.requiredDocuments.length ? 'Prepare documents' : 'Plan my next step'}
          </Button>
        )}
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  nav: { marginBottom: spacing.lg },
  badges: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginTop: spacing.md },
  titleCopy: { flex: 1, minWidth: 0, gap: spacing.xs },
  description: { marginVertical: spacing.md },
  sectionCard: { gap: spacing.sm, marginBottom: spacing.lg },
  assistanceGrid: { flexDirection: 'column', gap: spacing.xs, marginBottom: spacing.lg },
  bullet: { flexDirection: 'row', gap: spacing.sm, alignItems: 'flex-start' },
  bulletText: { flex: 1 },
});
