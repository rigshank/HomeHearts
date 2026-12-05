import { Ionicons } from '@expo/vector-icons';
import { File } from 'expo-file-system';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Linking, Platform, StyleSheet, View } from 'react-native';
import { Button, Card, FloatingBack, HText, Reveal, Screen, SectionHeading } from '../src/components/ui';
import { colors, spacing } from '../src/design/tokens';
import { getDocumentLibraryRecords, getDocumentRetentionCopy } from '../src/domain/documentLibrary';
import { DOCUMENT_HINTS, DOCUMENT_LABELS, DocumentKind, DocumentRecord } from '../src/domain/types';
import { pickAndStageDocument, removeStagedDocument } from '../src/data/uploadRepository';
import { useHomeHeartsStore } from '../src/state/useHomeHeartsStore';

const DOCUMENT_KINDS = Object.keys(DOCUMENT_LABELS) as DocumentKind[];

export default function DocumentsScreen() {
  const router = useRouter();
  const documents = useHomeHeartsStore((state) => state.documents);
  const upsertDocument = useHomeHeartsStore((state) => state.upsertDocument);
  const removeDocument = useHomeHeartsStore((state) => state.removeDocument);
  const setDocumentPaperReady = useHomeHeartsStore((state) => state.setDocumentPaperReady);
  const [busyKind, setBusyKind] = useState<DocumentKind | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const addDocument = async (kind: DocumentKind) => {
    setBusyKind(kind); setFeedback(null);
    try {
      const record = await pickAndStageDocument(kind);
      if (!record) return;
      const previous = documents[kind];
      if (previous) await removeStagedDocument(previous);
      upsertDocument({ ...record, paperReady: previous?.paperReady });
      setFeedback(`${DOCUMENT_LABELS[kind]} is ready to reuse.`);
    } catch (error) {
      setFeedback(error instanceof Error ? error.message : 'The file could not be added.');
    } finally { setBusyKind(null); }
  };

  const removeDocumentRecord = async (kind: DocumentKind) => {
    const record = documents[kind];
    if (!record) return;
    setBusyKind(kind); setFeedback(null);
    try {
      await removeStagedDocument(record);
      if (record.paperReady) {
        upsertDocument({ kind, state: 'missing', paperReady: true, updatedAt: new Date().toISOString() });
      } else {
        removeDocument(kind);
      }
      setFeedback(`${DOCUMENT_LABELS[kind]} was removed from this device.`);
    } catch (error) {
      setFeedback(error instanceof Error ? error.message : 'The file could not be removed.');
    } finally { setBusyKind(null); }
  };

  const togglePaperReady = (kind: DocumentKind) => {
    const current = documents[kind];
    const ready = !current?.paperReady;
    setDocumentPaperReady(kind, ready);
    setFeedback(ready ? `${DOCUMENT_LABELS[kind]} marked paper ready.` : `${DOCUMENT_LABELS[kind]} paper status cleared.`);
  };

  const previewDocument = async (record: DocumentRecord) => {
    if (!record.localUri) return;
    try {
      if (Platform.OS !== 'web') {
        const file = new File(record.localUri);
        if (await file.canPreview(record.mimeType ? { mimeType: record.mimeType } : undefined)) {
          await file.preview(record.mimeType ? { mimeType: record.mimeType, title: record.name } : { title: record.name });
          return;
        }
      }
      if (await Linking.canOpenURL(record.localUri)) await Linking.openURL(record.localUri);
      else setFeedback('Preview is unavailable here. Use Replace or open the file from your Files app.');
    } catch { setFeedback('Preview is unavailable here. Use Replace or open the file from your Files app.'); }
  };

  const records = getDocumentLibraryRecords(documents);
  return <Screen>
    <FloatingBack />
    <Reveal>
      <HText variant="micro" color={colors.primary}>DOCUMENT LIBRARY</HText>
      <HText variant="title" style={styles.title}>Your documents</HText>
      <HText variant="body" color={colors.muted}>Reuse a prepared file for another program. Nothing is sent to a provider from this screen.</HText>
    </Reveal>
    <Card tone="success" style={styles.retentionCard}><Ionicons name="lock-closed-outline" size={18} color={colors.success} /><View style={styles.retentionCopy}><HText variant="bodyStrong">Private on this device</HText><HText variant="caption" color={colors.muted}>Files use the app cache by default. Clearing app data or cache removes them. There is no account or cross-device sync in this prototype.</HText></View></Card>
    {feedback && <View accessibilityLiveRegion="polite" style={styles.feedback}><HText variant="caption" color={colors.success}>{feedback}</HText></View>}
    <SectionHeading eyebrow={records.length ? `${records.length} SAVED` : 'START HERE'} title="Reuse or add a document" />
    {DOCUMENT_KINDS.map((kind, index) => <Reveal key={kind} index={index}><LibraryRow kind={kind} record={documents[kind]} busy={busyKind === kind} onAdd={() => void addDocument(kind)} onPreview={() => documents[kind] && void previewDocument(documents[kind]!)} onRemove={() => void removeDocumentRecord(kind)} onPaperReady={() => togglePaperReady(kind)} /></Reveal>)}
    <Button variant="secondary" icon="checkbox-outline" onPress={() => router.push('/plan')}>Back to my plan</Button>
  </Screen>;
}

function LibraryRow({ kind, record, busy, onAdd, onPreview, onRemove, onPaperReady }: { kind: DocumentKind; record?: DocumentRecord; busy: boolean; onAdd: () => void; onPreview: () => void; onRemove: () => void; onPaperReady: () => void }) {
  const uploaded = record?.state === 'uploaded';
  const paperReady = record?.paperReady === true;
  return <Card style={styles.row}><View style={[styles.icon, (uploaded || paperReady) && styles.iconReady]}><Ionicons name={uploaded || paperReady ? 'checkmark' : 'document-text-outline'} size={20} color={uploaded || paperReady ? colors.success : colors.primary} /></View><View style={styles.copy}><HText variant="bodyStrong">{DOCUMENT_LABELS[kind]}</HText><HText variant="caption" color={colors.muted}>{uploaded ? `${record?.name ?? 'File ready'} · ${record?.storageMode === 'supabase_private' ? 'private staging' : 'on device'}` : paperReady ? 'Paper copy ready' : DOCUMENT_HINTS[kind].split('.')[0]}</HText>{record && <HText variant="micro" color={colors.muted}>{getDocumentRetentionCopy(record)}</HText>}</View><View style={styles.actions}>{uploaded ? <><Button variant="ghost" onPress={onPreview} disabled={busy} style={styles.smallButton}>Preview</Button><Button variant="ghost" onPress={onAdd} disabled={busy} style={styles.smallButton}>Replace</Button><Button variant="ghost" icon="trash-outline" accessibilityLabel={`Remove ${DOCUMENT_LABELS[kind]}`} onPress={onRemove} disabled={busy} style={styles.smallButton} /></> : <Button variant="secondary" onPress={onAdd} disabled={busy} style={styles.smallButton}>{busy ? 'Adding…' : 'Add file'}</Button>}<Button variant={paperReady ? 'secondary' : 'ghost'} onPress={onPaperReady} disabled={busy} style={styles.smallButton}>{paperReady ? 'Paper ready' : 'Mark paper ready'}</Button></View></Card>;
}

const styles = StyleSheet.create({ title: { marginTop: spacing.xs, marginBottom: spacing.sm }, retentionCard: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm, marginTop: spacing.xl, marginBottom: spacing.xl }, retentionCopy: { flex: 1, gap: 3 }, feedback: { backgroundColor: colors.successSoft, borderRadius: 12, padding: spacing.sm, marginBottom: spacing.md }, row: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm, marginBottom: spacing.sm, padding: spacing.md }, icon: { width: 42, height: 42, borderRadius: 14, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' }, iconReady: { backgroundColor: colors.successSoft }, copy: { flex: 1, minWidth: 0, gap: 3 }, actions: { alignItems: 'flex-end', gap: 2, maxWidth: 108 }, smallButton: { minHeight: 44, paddingHorizontal: spacing.xs },
});
