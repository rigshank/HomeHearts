import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Linking, Platform, StyleSheet, View } from 'react-native';
import { File } from 'expo-file-system';
import { Button, Card, FloatingBack, HText, Pill, Reveal, Screen, SectionHeading } from '../../../src/components/ui';
import { colors, spacing } from '../../../src/design/tokens';
import { useCatalogStore } from '../../../src/state/useCatalogStore';
import { DOCUMENT_HINTS, DOCUMENT_LABELS, DocumentKind, DocumentRecord } from '../../../src/domain/types';
import { pickAndStageDocument, removeStagedDocument } from '../../../src/data/uploadRepository';
import { reconcileDocumentTasks } from '../../../src/domain/planning';
import { isDocumentReady } from '../../../src/domain/validation';
import { useHomeHeartsStore } from '../../../src/state/useHomeHeartsStore';
import { ProgramRecovery } from '../../../src/components/programRecovery';
import { VisualMark } from '../../../src/components/visuals';

export default function ApplicationPrepScreen() {
  const { programId } = useLocalSearchParams<{ programId: string }>();
  const router = useRouter();
  const allPrograms = useCatalogStore((state) => state.allPrograms);
  const program = allPrograms.find((item) => item.id === programId);
  const documents = useHomeHeartsStore((state) => state.documents);
  const upsertDocument = useHomeHeartsStore((state) => state.upsertDocument);
  const setPlanTasks = useHomeHeartsStore((state) => state.setPlanTasks);
  const startPlan = useHomeHeartsStore((state) => state.startPlan);
  const savedPlanProgramId = useHomeHeartsStore((state) => state.savedPlanProgramId);
  const removeDocument = useHomeHeartsStore((state) => state.removeDocument);
  const setDocumentPaperReady = useHomeHeartsStore((state) => state.setDocumentPaperReady);
  const [busyKind, setBusyKind] = useState<DocumentKind | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [planError, setPlanError] = useState<string | null>(null);
  const currentProgram = allPrograms.find((item) => item.id === savedPlanProgramId);
  if (!program) return <ProgramRecovery />;
  if (savedPlanProgramId !== program.id) return <Screen contentStyle={{ gap: spacing.md }}>
    <FloatingBack fallback="/matches" />
    <HText variant="title">{savedPlanProgramId ? 'Replace your saved plan?' : 'Start your plan'}</HText>
    <HText variant="bodyStrong">{program.name}</HText>
    <HText color={colors.muted}>{savedPlanProgramId
      ? `Your current checklist is for ${currentProgram?.name ?? 'an unavailable provider'}. HomeHearts saves one plan at a time. Replacing it resets completed/skipped steps, task dates and calendar export history. Your documents stay on this device. Events already imported into your calendar must be edited or removed there.`
      : 'Create a checklist for this provider. Your documents will stay on this device; nothing is submitted.'}</HText>
    {planError && <HText accessibilityLiveRegion="polite" aria-live="polite" color={colors.danger}>{planError}</HText>}
    <Button onPress={() => {
      const latest = useCatalogStore.getState().allPrograms.find((item) => item.id === program.id);
      if (!latest) { setPlanError('This provider is no longer available. Return to matches or retry after refreshing the provider list.'); return; }
      const result = startPlan(latest, savedPlanProgramId);
      setPlanError(result.ok ? null : result.error);
    }}>{planError ? 'Retry starting plan' : savedPlanProgramId ? 'Replace plan and continue' : 'Start plan'}</Button>
    {savedPlanProgramId && <Button variant="secondary" onPress={() => router.replace('/plan')}>Keep current plan</Button>}
    <Button variant="ghost" onPress={() => router.replace('/matches')}>Return to matches</Button>
  </Screen>;
  const syncPlan = (nextDocuments: Partial<Record<DocumentKind, DocumentRecord>>) => {
    const currentTasks = useHomeHeartsStore.getState().planTasks;
    setPlanTasks(program.id, reconcileDocumentTasks(program, currentTasks, nextDocuments));
  };
  const addDocument = async (kind: DocumentKind) => { setBusyKind(kind); setUploadError(null); try { const record = await pickAndStageDocument(kind); if (record) { const previous = documents[kind]; if (previous) { try { await removeStagedDocument(previous); } catch (error) { setUploadError(error instanceof Error ? error.message : 'The previous file could not be removed.'); } } const nextRecord = { ...record, paperReady: previous?.paperReady }; const nextDocuments = { ...documents, [kind]: nextRecord }; upsertDocument(nextRecord); syncPlan(nextDocuments); } } catch (error) { setUploadError(error instanceof Error ? error.message : 'The file could not be added. Please try again.'); } finally { setBusyKind(null); } };
  const removeDocumentFile = async (kind: DocumentKind) => { const record = documents[kind]; if (!record) return; setBusyKind(kind); setUploadError(null); try { await removeStagedDocument(record); if (record.paperReady) { const nextRecord: DocumentRecord = { kind, state: 'missing', paperReady: true, updatedAt: new Date().toISOString() }; const nextDocuments = { ...documents, [kind]: nextRecord }; upsertDocument(nextRecord); syncPlan(nextDocuments); } else { const nextDocuments = { ...documents }; delete nextDocuments[kind]; removeDocument(kind); syncPlan(nextDocuments); } } catch (error) { setUploadError(error instanceof Error ? error.message : 'The file could not be removed.'); } finally { setBusyKind(null); } };
  const togglePaperReady = (kind: DocumentKind) => { const current = documents[kind]; const ready = !current?.paperReady; setDocumentPaperReady(kind, ready); const nextDocuments = { ...documents, [kind]: { ...current, kind, state: current?.state === 'uploaded' ? 'uploaded' : 'missing', paperReady: ready, updatedAt: new Date().toISOString() } as DocumentRecord }; syncPlan(nextDocuments); };
  const previewDocument = async (kind: DocumentKind) => {
    const record = documents[kind];
    if (!record?.localUri) return;
    setUploadError(null);
    try {
      if (Platform.OS !== 'web') {
        const file = new File(record.localUri);
        if (await file.canPreview(record.mimeType ? { mimeType: record.mimeType } : undefined)) {
          await file.preview(record.mimeType ? { mimeType: record.mimeType, title: record.name } : { title: record.name });
          return;
        }
        const shareableUri = file.contentUri || file.uri;
        if (await Linking.canOpenURL(shareableUri)) {
          await Linking.openURL(shareableUri);
          return;
        }
      } else if (await Linking.canOpenURL(record.localUri)) {
        await Linking.openURL(record.localUri);
        return;
      }
      throw new Error('Preview is unavailable on this device. Use Replace or open the file from your Files app.');
    } catch (error) {
      setUploadError(error instanceof Error ? error.message : 'Preview is unavailable on this device. Use Replace or open the file from your Files app.');
    }
  };
  const readyCount = program.requiredDocuments.filter((kind) => isDocumentReady(documents[kind])).length;
  const hasPrivateCloudDocument = Object.values(documents).some((record) => record?.storageMode === 'supabase_private');
  return <Screen bottomAction={<View style={styles.bottomActions}>{program.phone ? <Button icon="call-outline" onPress={() => router.push({ pathname: '/matches/[programId]/call-script', params: { programId: program.id } })}>Open call script</Button> : <Button icon="arrow-forward" onPress={() => router.push({ pathname: '/matches/[programId]', params: { programId: program.id } })}>View intake details</Button>}<Button variant="ghost" onPress={() => router.push('/plan')}>View plan</Button></View>}><View style={styles.nav}><FloatingBack /></View><Reveal><View style={styles.titleRow}><VisualMark icon="document-text-outline" size="small" label="Document checklist" /><View style={styles.titleCopy}><HText variant="micro" color={colors.primary}>APPLY EASY</HText><HText variant="title" style={styles.title}>Get ready for intake</HText></View></View><HText variant="body" color={colors.muted}>{program.requiredDocuments.length ? 'Add a file or mark a paper copy ready.' : 'Check with the provider about what to bring.'}</HText><Card tone="success" style={styles.safety}><Ionicons name="lock-closed-outline" size={19} color={colors.success} /><View style={styles.safetyCopy}><HText variant="bodyStrong">{hasPrivateCloudDocument ? 'Private cloud staging' : 'Private on this device'}</HText><HText variant="caption" color={colors.muted}>{hasPrivateCloudDocument ? 'Uploaded to private storage for this session. Nothing is submitted to the provider.' : 'Files stay in the app cache. Nothing is submitted to the provider.'}</HText></View></Card></Reveal>{uploadError && <Card tone="coral" style={styles.errorCard}><Ionicons name="warning-outline" size={18} color={colors.danger} /><HText variant="caption" color={colors.danger}>{uploadError}</HText></Card>}{program.requiredDocuments.length > 0 && <SectionHeading eyebrow={`${readyCount}/${program.requiredDocuments.length} READY`} title="Documents" action={<Pill tone={readyCount === program.requiredDocuments.length ? 'success' : 'neutral'}>{readyCount === program.requiredDocuments.length ? 'Ready' : 'In progress'}</Pill>} />}{program.documentNote && <HText variant="caption" color={colors.muted}>{program.documentNote}</HText>}{program.requiredDocuments.map((kind, index) => <Reveal key={kind} index={index}><DocumentRow kind={kind} record={documents[kind]} busy={busyKind === kind} onAdd={() => addDocument(kind)} onPreview={() => previewDocument(kind)} onRemove={() => removeDocumentFile(kind)} onPaperReady={() => togglePaperReady(kind)} /></Reveal>)}</Screen>;
}

function DocumentRow({ kind, record, busy, onAdd, onPreview, onRemove, onPaperReady }: { kind: DocumentKind; record?: DocumentRecord; busy: boolean; onAdd: () => void; onPreview: () => void; onRemove: () => void; onPaperReady: () => void }) {
  const uploaded = record?.state === 'uploaded';
  const paperReady = record?.paperReady === true;
  return <Card style={styles.documentCard}><View style={[styles.documentIcon, (uploaded || paperReady) && styles.documentIconDone]}><Ionicons name={uploaded || paperReady ? 'checkmark' : 'document-text-outline'} size={21} color={uploaded || paperReady ? colors.success : colors.primary} /></View><View style={styles.documentCopy}><HText variant="bodyStrong">{DOCUMENT_LABELS[kind]}</HText><HText variant="caption" color={colors.muted}>{uploaded ? `${record?.name} · ${formatBytes(record?.sizeBytes)}` : DOCUMENT_HINTS[kind].split('.')[0]}</HText><HText variant="micro" color={uploaded || paperReady ? colors.success : colors.muted}>{uploaded && paperReady ? 'FILE + PAPER READY' : uploaded ? 'FILE READY' : paperReady ? 'PAPER COPY READY' : 'ADD FILE OR PAPER COPY'}</HText></View><View style={styles.documentActions}>{uploaded && <><Button variant="ghost" onPress={onPreview} disabled={busy} style={styles.smallButton}>Preview</Button><Button variant="ghost" onPress={onAdd} disabled={busy} style={styles.smallButton}>Replace</Button><Button variant="ghost" icon="trash-outline" accessibilityLabel={`Remove ${DOCUMENT_LABELS[kind]}`} onPress={onRemove} disabled={busy} style={styles.trashButton} /></>}{!uploaded && <Button variant="secondary" onPress={onAdd} disabled={busy} style={styles.smallButton}>{busy ? 'Adding…' : 'Add file'}</Button>}<Button variant={paperReady ? 'secondary' : 'ghost'} onPress={onPaperReady} disabled={busy} style={styles.paperButton}>{paperReady ? 'Paper ready' : 'Mark paper ready'}</Button></View></Card>;
}
function formatBytes(value?: number) { if (!value) return 'Size unknown'; if (value < 1024 * 1024) return `${Math.max(1, Math.round(value / 1024))} KB`; return `${(value / 1024 / 1024).toFixed(1)} MB`; }
const styles = StyleSheet.create({ nav: { marginBottom: spacing.lg }, titleRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm }, titleCopy: { flex: 1, minWidth: 0, gap: 2 }, title: { marginTop: spacing.xs, marginBottom: spacing.sm }, safety: { marginTop: spacing.xl, flexDirection: 'row', gap: spacing.sm, alignItems: 'flex-start' }, safetyCopy: { flex: 1, minWidth: 0, gap: 3 }, errorCard: { marginTop: spacing.md, flexDirection: 'row', gap: spacing.sm, alignItems: 'flex-start' }, documentCard: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: spacing.sm, marginBottom: spacing.sm, padding: spacing.md }, documentIcon: { width: 42, height: 42, borderRadius: 14, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' }, documentIconDone: { backgroundColor: colors.successSoft }, documentCopy: { flex: 1, minWidth: 0, gap: 2 }, documentActions: { width: '100%', flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs }, addButton: { minHeight: 44, paddingHorizontal: spacing.sm }, smallButton: { minHeight: 44, paddingHorizontal: spacing.xs }, paperButton: { minHeight: 44, paddingHorizontal: spacing.xs }, trashButton: { minHeight: 44, paddingHorizontal: spacing.xs }, bottomActions: { gap: spacing.xs },
});

