import { Stack, type ErrorBoundaryProps } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useCatalogStore } from '../src/state/useCatalogStore';
import { RecoveryState } from '../src/components/recoveryState';

export function ErrorBoundary({ error, retry }: ErrorBoundaryProps) {
  return <RecoveryState title="That screen needs a refresh" detail={error.message || 'HomeHearts could not open this screen.'} actionLabel="Try again" onRetry={() => void retry()} />;
}

export default function RootLayout() {
  // Download the latest program catalog in the background. The app renders the
  // bundled copy immediately and swaps in the newer one when it arrives.
  useEffect(() => { void useCatalogStore.getState().refresh(); }, []);
  return <SafeAreaProvider><StatusBar style="dark" /><Stack screenOptions={{ headerShown: false, animation: 'slide_from_right' }} /></SafeAreaProvider>;
}
