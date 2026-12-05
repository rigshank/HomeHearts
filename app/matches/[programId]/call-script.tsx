import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Linking, StyleSheet, View } from 'react-native';
import { Button, Card, Field, FloatingBack, HText, Pill, Reveal, Screen, SectionHeading } from '../../../src/components/ui';
import { colors, spacing } from '../../../src/design/tokens';
import { useCatalogStore } from '../../../src/state/useCatalogStore';
import { buildCallScript } from '../../../src/domain/callScript';
import { useHomeHeartsStore } from '../../../src/state/useHomeHeartsStore';
import { VisualMark } from '../../../src/components/visuals';
import { CallNote } from '../../../src/domain/types';

export default function CallScriptScreen() {
  const { programId } = useLocalSearchParams<{ programId: string }>();
  const router = useRouter();
  const intake = useHomeHeartsStore((state) => state.intake);
  const allPrograms = useCatalogStore((state) => state.allPrograms);
  const program = allPrograms.find((item) => item.id === programId);
  const savedNote = useHomeHeartsStore((state) => programId ? state.callNotes[programId] : undefined);
  const saveCallNote = useHomeHeartsStore((state) => state.saveCallNote);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [contactPerson, setContactPerson] = useState(savedNote?.contactPerson ?? '');
  const [callDate, setCallDate] = useState(savedNote?.callDate ?? '');
  const [outcome, setOutcome] = useState(savedNote?.outcome ?? '');
  const [nextStep, setNextStep] = useState(savedNote?.nextStep ?? '');
  if (!program) return <Screen><FloatingBack /><HText variant="title">Program unavailable.</HText></Screen>;
  const { intro: spokenIntro, questions, fullText: script } = buildCallScript(program, intake);
  const copy = async () => { try { await Clipboard.setStringAsync(script); setFeedback('Copied. You can paste this into your notes.'); } catch { setFeedback('Copy was unavailable. You can press and hold the script to select it.'); } };
  const call = async () => { if (!program.phone) return; const url = `tel:${program.phone.replace(/[^0-9+]/g, '')}`; try { if (await Linking.canOpenURL(url)) await Linking.openURL(url); else setFeedback(`Calling is unavailable here. Use ${program.phone}.`); } catch { setFeedback(`Calling is unavailable here. Use ${program.phone}.`); } };
  const saveNote = () => { if (!programId) return; const note: CallNote = { programId, contactPerson: contactPerson.trim(), callDate: callDate.trim(), outcome: outcome.trim(), nextStep: nextStep.trim(), updatedAt: new Date().toISOString() }; saveCallNote(note); setFeedback('Saved for this provider. You can edit it anytime.'); };
  const openSource = async () => { try { if (await Linking.canOpenURL(program.sourceUrl)) await Linking.openURL(program.sourceUrl); else setFeedback(`Open the provider source: ${program.sourceUrl}`); } catch { setFeedback(`Open the provider source: ${program.sourceUrl}`); } };
  return <Screen bottomAction={<Button variant="secondary" icon="checkbox-outline" onPress={() => router.push('/plan')}>View my plan</Button>}><View style={styles.nav}><FloatingBack /></View><Reveal><View style={styles.titleRow}><VisualMark icon="chatbubble-ellipses-outline" size="small" label="Personalized call script" /><View style={styles.titleCopy}><HText variant="micro" color={colors.primary}>CALL SCRIPT</HText><HText variant="title" style={styles.title}>Know what to ask</HText></View></View><HText variant="body" color={colors.muted}>Written for {program.name}. Read this, then ask one question at a time.</HText></Reveal><Reveal index={1}><Card tone="purple" style={styles.scriptCard}><View style={styles.scriptTop}><Pill tone="purple">FOR YOUR CALL</Pill><Ionicons name="chatbubble-ellipses-outline" size={23} color={colors.primary} /></View><HText variant="headline" style={styles.quote}>{spokenIntro}</HText></Card></Reveal><Card style={styles.contactCard}><HText variant="bodyStrong">Provider contact</HText><HText variant="caption" color={colors.muted}>{program.phone ? `Phone: ${program.phone}` : 'Phone is not published in the catalog.'}</HText><HText variant="caption" color={colors.muted}>Office hours are not published here. Ask the provider when you call.</HText><Button variant="ghost" icon="open-outline" onPress={() => void openSource()}>Open provider source</Button></Card><Reveal index={2}><SectionHeading eyebrow="ASK THESE" title="Leave with clarity" /><Card style={styles.questions}>{questions.map((text, index) => <Question key={text} number={String(index + 1)} text={text} />)}</Card></Reveal><Button icon="copy-outline" variant="secondary" onPress={copy}>Copy full script</Button><Button icon="call-outline" onPress={call} disabled={!program.phone} style={styles.callButton}>Call {program.phone ?? 'provider'}</Button><SectionHeading eyebrow="OPTIONAL" title="Save your call notes" /><Card style={styles.notesCard}><Field label="Who did you speak with?" value={contactPerson} onChangeText={setContactPerson} placeholder="Name or department" /><Field label="Date" value={callDate} onChangeText={setCallDate} placeholder="YYYY-MM-DD" autoCapitalize="none" /><Field label="What happened?" value={outcome} onChangeText={setOutcome} placeholder="Availability, answers, or no answer" multiline numberOfLines={3} style={styles.multiline} /><Field label="Next step" value={nextStep} onChangeText={setNextStep} placeholder="Who, when, and what to do" multiline numberOfLines={3} style={styles.multiline} /><Button icon="save-outline" variant="secondary" onPress={saveNote}>Save note</Button></Card>{feedback && <HText variant="caption" color={colors.muted} style={styles.feedback}>{feedback}</HText>}</Screen>;
}
function Question({ number, text }: { number: string; text: string }) { return <View style={styles.question}><View style={styles.number}><HText variant="micro" color={colors.primary}>{number}</HText></View><HText variant="bodyStrong" style={styles.questionText}>{text}</HText></View>; }
const styles = StyleSheet.create({ nav: { marginBottom: spacing.lg }, titleRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm }, titleCopy: { flex: 1, gap: 2 }, title: { marginTop: spacing.xs, marginBottom: spacing.sm }, scriptCard: { marginTop: spacing.xl, marginBottom: spacing.xxl, gap: spacing.md }, scriptTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }, quote: { lineHeight: 28 }, contactCard: { gap: spacing.xs, marginBottom: spacing.xl }, questions: { gap: spacing.md, marginBottom: spacing.xl }, question: { flexDirection: 'row', gap: spacing.sm, alignItems: 'flex-start' }, number: { width: 28, height: 28, borderRadius: 14, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' }, questionText: { flex: 1 }, callButton: { marginTop: spacing.sm, marginBottom: spacing.xl }, notesCard: { gap: spacing.xs, marginBottom: spacing.md }, multiline: { minHeight: 88, textAlignVertical: 'top', paddingTop: spacing.sm }, feedback: { backgroundColor: colors.successSoft, color: colors.success, padding: spacing.sm, borderRadius: 10, marginBottom: spacing.sm },
});

