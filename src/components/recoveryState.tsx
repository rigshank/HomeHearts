import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { colors, spacing } from '../design/tokens';
import { AmbientBackground, Button, Card, HText } from './ui';

export function RecoveryState({ title, detail, actionLabel = 'Try again', onRetry }: { title: string; detail: string; actionLabel?: string; onRetry?: () => void }) {
  return <View style={styles.root}><AmbientBackground variant="subtle" /><View style={styles.content}><View style={styles.icon}><Ionicons name="refresh-outline" size={24} color={colors.primary} /></View><HText variant="title" style={styles.title}>{title}</HText><Card style={styles.card}><HText variant="body" color={colors.muted}>{detail}</HText>{onRetry && <Button icon="refresh-outline" onPress={onRetry}>{actionLabel}</Button>}</Card></View></View>;
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.canvas },
  content: { flex: 1, justifyContent: 'center', padding: spacing.xl, gap: spacing.md },
  icon: { width: 56, height: 56, borderRadius: 18, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' },
  title: { maxWidth: 320 },
  card: { gap: spacing.md },
});
