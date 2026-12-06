import { Redirect } from 'expo-router';
import React, { useEffect, useState } from 'react';
import LandingExperience from '../src/components/landingExperience';
import { RecoveryState } from '../src/components/recoveryState';
import { hydratePersistedStore } from '../src/state/hydratePersistedStore';
import { hasCompletedLanding } from '../src/state/landingSession';
import { useHomeHeartsStore } from '../src/state/useHomeHeartsStore';

export default function Index() {
  const [hydrated, setHydrated] = useState(useHomeHeartsStore.persist.hasHydrated());
  const hasJourney = useHomeHeartsStore((state) => Boolean(state.intake.issue || state.savedPlanProgramId || state.planTasks.length));

  useEffect(() => {
    let active = true;
    void hydratePersistedStore(useHomeHeartsStore.persist).then(({ error }) => {
      if (!active) return;
      if (error) console.warn('[HomeHearts] Continuing without saved progress:', error.message);
      setHydrated(true);
    });
    return () => { active = false; };
  }, []);

  if (!hydrated) return <RecoveryState title="Opening HomeHearts" detail="Loading your saved progress…" />;
  if (hasCompletedLanding() || hasJourney) return <Redirect href="/(tabs)" />;
  return <LandingExperience />;
}
