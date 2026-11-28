# HomeHearts — Eight-Issue Verification

Date: 2026-11-28  
Scope: eight open, unassigned GitHub issues selected from `rigshank/HomeHearts`

## Issue acceptance review

| Issue | Acceptance coverage | Evidence |
|---|---|---|
| #7 — failure recovery and broken actions | Hydration no longer renders a blank screen; the root and route error boundaries provide retry actions; missing providers show a recoverable state; urgent help has a visible tap entry in addition to the gesture. | `src/components/recoveryState.tsx`, `app/index.tsx`, `app/_layout.tsx`, `app/matches/[programId].tsx`, `src/components/landingExperience.tsx`, `src/components/homeLanding.tsx`; phone smoke confirmed invalid-provider recovery and urgent entry. |
| #10 — calculator input validation | Blank, whitespace, negative, malformed, oversized, pasted currency, and zero-dollar values are handled explicitly. Invalid drafts stay local and do not overwrite valid persisted values. | `src/domain/validation.ts`, `src/domain/validation.test.ts`, `src/domain/cost.ts`, `src/domain/cost.test.ts`, `app/compare.tsx`. |
| #14 — location and eligibility verification | ZIP input is constrained to five digits; uncertain county/city answers block matching until confirmed; matches and detail screens distinguish “why this is here” from requirements the provider must confirm. | `src/domain/matching.ts`, `src/domain/matching.test.ts`, `app/intake.tsx`, `app/(tabs)/matches.tsx`, `app/matches/[programId].tsx`, `src/data/catalog.json`. |
| #18 — document readiness and checklist sync | A document can be satisfied by an uploaded file or an explicit paper-ready action. Removing a file restores the task unless paper readiness remains; checklist progress is local and never presented as provider submission. | `src/domain/planning.ts`, `src/domain/planning.test.ts`, `src/domain/validation.ts`, `app/matches/[programId]/application.tsx`, `app/(tabs)/plan.tsx`, `src/state/useHomeHeartsStore.ts`. |
| #9 — swipe gate and urgent help | The landing experience keeps the swipe enhancement but exposes a visible “Open Home” action. The home screen exposes a direct urgent-help path that preselects shelter and today. | `src/components/landingExperience.tsx`, `src/components/homeLandingModel.ts`, `src/components/homeLanding.tsx`, `app/intake.tsx`, `src/components/homeLandingModel.test.ts`. |
| #11 — rent timing and cross-screen sync | The comparison communicates the immediate-start assumption; intake rent increase and comparison “rent after increase” stay synchronized; results use the selected horizon. | `src/domain/cost.ts`, `src/domain/cost.test.ts`, `src/state/useHomeHeartsStore.ts`, `app/compare.tsx`. |
| #12 — savings, equality, and break-even wording | Stay-lower, move-lower, equal, and not-in-range states are distinct; the break-even label is plain language; chart labels use a time period instead of an unexplained horizon label. | `src/domain/cost.ts`, `src/domain/cost.test.ts`, `app/compare.tsx`. |
| #15 — match reasons and status language | Provider status is renter-facing and neutral: direct help, helps find other services, waitlist/lottery, call to check if open, or availability not confirmed. Match reasons and requirements are separated. | `src/domain/catalogCopy.ts`, `src/domain/catalogCopy.test.ts`, `src/domain/matching.ts`, `src/domain/matching.test.ts`, `src/components/catalogStatus.tsx`, `app/(tabs)/matches.tsx`, `app/matches/[programId].tsx`. |

## Automated checks

- `npm run test:unit` — **10 test files passed; 66 tests passed.**
- `npx expo lint` — **passed with no findings.**
- `npx tsc --noEmit` — **passed with no findings.**
- `npx expo-doctor` — **20/20 checks passed; no issues detected.**

Expo SDK 58 dependencies were normalized with the Expo-compatible versions, and the required `expo-font`/`expo-status-bar` configuration plugins are present in `app.json`.

## Phone-oriented route smoke

The local Expo web runtime was checked at a phone-width viewport after the automated checks:

| Route/action | Observed result |
|---|---|
| `/` | Home dashboard rendered with the HomeHearts header, primary help card, urgent-help entry, quick tools, plan card, and bottom navigation. |
| `/intake?urgent=1` | Opened directly at the final location step with ZIP input and “Show my matches”; the urgent path did not depend on a swipe. |
| `/matches` | Rendered Dallas resources, provider cards, status language, source/checked information, and bottom navigation. |
| `/compare` | Rendered the calculator controls and a calculated stay/move result with the timing assumption, totals, chart, and break-even label. |
| `/matches/not-a-real-program` | Rendered “This program is unavailable” with “Back to matches” instead of a blank or crashed screen. |

This smoke pass is a browser phone-viewport check. A physical Expo Go iOS/Android run was not available in this verification pass, so native-device rendering remains a follow-up check before a live presentation.

## Verification conclusion

All eight selected issue acceptance lists are covered by implementation changes, unit tests, and the route smoke evidence above. No GitHub issue state was changed by this work; the repository remains local until a separate push/issue-management request is made.
