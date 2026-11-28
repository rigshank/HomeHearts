import { Redirect } from 'expo-router';
import React, { useEffect, useState } from 'react';
import LandingExperience from '../src/components/landingExperience';
import { RecoveryState } from '../src/components/recoveryState';
import { hasCompletedLanding } from '../src/state/landingSession';
import { useHomeHeartsStore } from '../src/state/useHomeHeartsStore';

export default function Index() {
  const [hydrated, setHydrated] = useState(useHomeHeartsStore.persist.hasHydrated());
  const [hydrationError, setHydrationError] = useState<string | null>(null);
  const hasJourney = useHomeHeartsStore((state) => Boolean(state.intake.issue || state.savedPlanProgramId || state.planTasks.length));

  useEffect(() => {
    const unsubscribe = useHomeHeartsStore.persist.onFinishHydration(() => setHydrated(true));
    return unsubscribe;
  }, []);

  const retryHydration = () => {
    setHydrated(false);
    setHydrationError(null);
    void Promise.resolve(useHomeHeartsStore.persist.rehydrate()).catch(() => setHydrationError('Your saved progress could not be loaded.'));
  };

  if (!hydrated) return <RecoveryState title="Opening HomeHearts" detail={hydrationError ?? 'Loading your saved progress…'} actionLabel="Try again" onRetry={hydrationError ? retryHydration : undefined} />;
  if (hasCompletedLanding() || hasJourney) return <Redirect href="/(tabs)" />;
  return <LandingExperience />;
}
