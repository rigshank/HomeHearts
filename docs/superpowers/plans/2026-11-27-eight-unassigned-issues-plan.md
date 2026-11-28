# HomeHearts Eight Unassigned Issues Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Resolve and verify GitHub issues #7, #10, #14, #18, #9, #11, #12, and #15 without regressing the existing mobile-first UI.

**Architecture:** Add a small pure-domain validation layer first, then make cost, matching, and planning consume explicit contracts. Finish with route-level recovery and copy/UI changes that consume those domain results. Existing Expo Router screens and design-system components remain the integration boundary.

**Tech Stack:** Expo SDK 58, Expo Router, React Native, TypeScript, Zustand, Vitest, existing HomeHearts design tokens/components.

**Spec:** `docs/superpowers/specs/2026-11-27-eight-unassigned-issues-design.md`

## Global Constraints

- Read Expo SDK 58 documentation before changing Expo APIs.
- Use Expo Router for every screen transition; do not add native directories or native-only dependencies.
- Preserve existing uncommitted user work; only modify files required by this plan.
- Keep validation and calculation logic pure and unit tested.
- Run `npm run test:unit`, `npx expo lint`, and `npx tsc --noEmit` before claiming completion.

## Review Focus

- Pasted currency, malformed decimals, negatives, blank values, and zero costs must not silently become a different user input — Task 2.
- Border ZIPs and unresolved Dallas/county answers must not produce confident local matches — Task 3.
- Reloaded local document metadata must not count as a ready file — Task 4.
- Equal totals and break-even outside the selected horizon must use distinct, mathematically consistent copy — Task 5.
- Catalog/network failures and broken outbound links must show a recoverable next action — Task 6.

### Task 1: Establish shared validation and readiness contracts

**Files:**
- Create: `src/domain/validation.ts`
- Create: `src/domain/validation.test.ts`
- Modify: `src/domain/types.ts`
- Modify: `src/domain/planning.ts`
- Test: `src/domain/planning.test.ts`

**Interfaces:**
- Produce `parseMoneyInput(value: string): { cents: number | null; normalized: string; error?: string }`.
- Produce `validateZipInput(value: string): { normalized: string; valid: boolean; error?: string }`.
- Produce `isDocumentReady(record?: DocumentRecord, paperReady?: boolean): boolean`.
- Add explicit comparison verdict and paper-readiness data without changing existing persisted field names unnecessarily.

- [ ] Write failing tests for money, ZIP, document readiness, paper readiness, and non-submitted plan language.
- [ ] Run `npm run test:unit -- src/domain/validation.test.ts src/domain/planning.test.ts` and verify the new expectations fail.
- [ ] Implement the pure helpers and type additions.
- [ ] Run the focused tests and verify they pass.

### Task 2: Normalize calculator inputs and sample-data labeling (#10)

**Files:**
- Modify: `src/domain/cost.ts`
- Modify: `src/domain/cost.test.ts`
- Modify: `app/compare.tsx`
- Modify: `src/state/useHomeHeartsStore.ts`

**Interfaces:**
- Use Task 1’s money parser for draft fields.
- Keep `calculateComparison` free of UI parsing and return warnings only for semantic issues, not malformed text that was never committed.

- [ ] Add failing tests for whitespace, negative, malformed decimal, pasted currency, valid decimal, very large, blank, and zero moving cost.
- [ ] Add a visible “Example numbers” affordance/label and do not present defaults as user-entered data.
- [ ] Keep invalid drafts local, show field-level error, and commit only normalized valid values on blur/submit.
- [ ] Run focused calculator tests and a narrow-screen render check.

### Task 3: Tighten location and eligibility confidence (#14)

**Files:**
- Modify: `src/domain/serviceArea.ts`
- Modify: `src/domain/matching.ts`
- Modify: `src/domain/matching.test.ts`
- Modify: `app/intake.tsx`
- Modify: `app/(tabs)/matches.tsx`
- Modify: `app/matches/[programId].tsx`

**Interfaces:**
- Consume Task 1 ZIP validation.
- Return location confidence/confirmation requirements separately from service relevance.

- [ ] Add failing tests for letters/partial ZIP, Dallas partial ZIP, Garland/non-Dallas, unresolved county, disability unknown, and veteran/special eligibility unknown.
- [ ] Add explicit inline errors and confirmation prompts; prevent continuing when a required location answer is unresolved.
- [ ] Render “Why this is here,” “Confirm intake,” and “What to verify” as separate compact sections.
- [ ] Run matching and intake tests and inspect a 375-point results screen.

### Task 4: Synchronize document readiness and plan tasks (#18)

**Files:**
- Modify: `src/domain/planning.ts`
- Modify: `src/domain/planning.test.ts`
- Modify: `src/state/useHomeHeartsStore.ts`
- Modify: `app/matches/[programId]/application.tsx`
- Modify: `app/(tabs)/plan.tsx`

**Interfaces:**
- Add explicit document-task reconciliation from current records and paper-ready state.
- Preserve persisted tasks only when their prerequisite is still satisfied.

- [ ] Add failing tests for add/remove/reload, paper-ready toggle, and “6/6” never meaning submitted.
- [ ] Reconcile document task state immediately after add/remove and on plan render.
- [ ] Add a reversible paper-ready control for required documents without implying upload or submission.
- [ ] Run focused planning tests and exercise add/remove/reload behavior on device/web.

### Task 5: Make cost timing, verdict, and break-even coherent (#11, #12)

**Files:**
- Modify: `src/domain/cost.ts`
- Modify: `src/domain/cost.test.ts`
- Modify: `app/compare.tsx`
- Modify: `app/intake.tsx`

**Interfaces:**
- `calculateComparison` returns a typed verdict and timing assumption.
- Intake rent-increase value and compare rent-after-increase value use one persisted source of truth.

- [ ] Add failing tests for 12-month 1600 rent, 2000 rent, equal 1350/0, 3-month horizon, and break-even outside range.
- [ ] Implement the timing model and use the increased rent for every selected month unless an explicit effective-month field exists.
- [ ] Replace binary result copy with “Staying costs $X less,” “Moving costs $X less,” or “Both options cost the same”; label “Not in range” plainly.
- [ ] Make graph, totals, verdict, and break-even use the same result object and remove misleading static axis copy.
- [ ] Run focused tests and inspect 3- and 12-month layouts at phone width.

### Task 6: Remove swipe gating and add recovery/urgent entry (#7, #9)

**Files:**
- Create: `src/components/recoveryState.tsx`
- Modify: `src/components/landingExperience.tsx`
- Modify: `app/index.tsx`
- Modify: `app/_layout.tsx`
- Modify: `src/components/catalogStatus.tsx`
- Modify: `app/(tabs)/index.tsx`
- Modify: `app/(tabs)/matches.tsx`
- Add/update: relevant component tests

**Interfaces:**
- Recovery UI accepts `title`, `detail`, `actionLabel`, and `onRetry`.
- Landing gesture remains an enhancement; a visible button and urgent-help entry work without gestures.

- [ ] Add failing tests for tap entry, return/keyboard/small screen, catalog retry, and route failure fallback.
- [ ] Implement explicit tappable entry and direct urgent-help navigation while keeping the existing subtle navigation bar.
- [ ] Wrap hydration/catalog-dependent surfaces with retryable recovery states and make outbound failures actionable.
- [ ] Run all tests and smoke test initial, return, and deep-link routes.

### Task 7: Standardize match/status language (#15)

**Files:**
- Modify: `src/domain/matching.ts`
- Modify: `src/components/catalogStatus.tsx`
- Modify: `app/(tabs)/matches.tsx`
- Modify: `app/matches/[programId].tsx`
- Modify: related tests

**Interfaces:**
- Match cards use `matchedReasons`, `unknownReasons`, and availability labels; no percentage field is introduced.
- Catalog status copy describes source freshness in user language without “GitHub” as the primary explanation.

- [ ] Add failing copy tests for relevance, eligibility, current intake, remote failure, cache, and bundled fallback.
- [ ] Implement compact, plain-language status hierarchy and source details behind disclosure.
- [ ] Verify no unexplained percentage, prequalification, or approval language remains in user-facing match routes.

### Task 8: Full verification and issue evidence

**Files:**
- Modify only if verification exposes a real defect.
- Create: `docs/superpowers/verification/2026-11-27-eight-issues-verification.md`

- [ ] Run `npm run test:unit` and record the complete result.
- [ ] Run `npx expo lint` and record the complete result.
- [ ] Run `npx tsc --noEmit` and record the complete result.
- [ ] Run `npx expo-doctor` and record actionable results.
- [ ] Run a narrow phone route/action smoke pass and record the route matrix.
- [ ] Re-check each of the eight GitHub issue acceptance lists against code, tests, and runtime evidence.
