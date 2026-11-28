# HomeHearts — Eight Unassigned Issue Resolution Design

## Goal

Resolve the eight highest-priority open, unassigned GitHub issues selected for this pass: #7, #10, #14, #18, #9, #11, #12, and #15. The result must preserve the existing mobile-first visual system while making the journey reliable, honest about uncertainty, and testable on narrow screens.

## Scope and issue map

| Issue | Product outcome | Primary proof |
| --- | --- | --- |
| #7 | Home actions, deep links, outbound actions, and load failures recover instead of silently failing or showing a blank screen. | Route/action smoke matrix plus recovery component tests. |
| #10 | Calculator inputs are normalized and validated without silently converting invalid values into believable numbers; sample values are clearly examples. | Domain tests for blank, whitespace, negative, malformed, pasted currency, decimal, very large, and zero values. |
| #14 | ZIP, county, Dallas-city, and special-eligibility uncertainty are visible and prevent overconfident recommendations. | Location/eligibility matching tests across supported, unsupported, border, and unresolved cases. |
| #18 | Document readiness, plan-task readiness, and local-file persistence are synchronized but never imply an application was submitted. | Document/plan state transition tests including add, remove, reload, paper-ready, and stale local files. |
| #9 | “Swipe up” is an optional gesture, not a gate; urgent help is reachable from the first actionable screen. | Entry tests for tap, desktop/keyboard, return visit, small viewport, and urgent path. |
| #11 | The calculator uses one rent-timing model and one source of truth for rent-increase inputs. | 12-month increased-rent math and intake/compare synchronization tests. |
| #12 | Results explain lower/equal/higher cost in plain language and keep totals, graph, horizon, and break-even wording aligned. | 3/12 month scenarios for lower, equal, higher, and out-of-range break-even. |
| #15 | Results explain relevance and unknown eligibility separately from current intake status; catalog fallback copy is understandable without implementation jargon. | Match result and catalog-status copy tests; no percentage or false prequalification language. |

## Shared contracts

1. `src/domain/validation.ts` owns pure normalization and validation for money, ZIP, required location confirmation, and special-eligibility uncertainty. Screens consume its structured results instead of reimplementing parsing.
2. `src/domain/cost.ts` remains the single source for comparison math. It receives already-normalized cents and returns an explicit verdict (`stay_lower`, `equal`, `move_lower`, or `not_in_range`) plus one timing assumption.
3. `src/domain/planning.ts` owns task identity and readiness transitions. A document task can become done from a verified digital file or an explicit paper-ready confirmation; neither state is called submitted.
4. `src/domain/matching.ts` returns matched reasons, unresolved eligibility, location confidence, and current availability separately. A program is never presented as prequalified solely because its service type matches.
5. `src/components/ui.tsx` and `src/components/recoveryState.tsx` provide the shared mobile error/recovery and floating-action patterns so route failures are visually consistent.

## UX rules

- Keep the existing lavender ambient background, typography, cards, and subtle bottom navigation. Do not replace the established phone-first visual language.
- Keep actionable copy short enough for a 375-point viewport; use field-level errors and progressive disclosure for detail.
- Keep a primary bottom action reachable after scroll without changing the existing embedded tab bar.
- Every uncertain match must say what is known, what must be confirmed, and what the user should do next.
- No UI may say “submitted,” “approved,” “prequalified,” or show an unexplained match percentage for a catalog lead.

## Failure handling

- Store hydration and catalog refresh failures render a retryable recovery state, not a blank surface.
- Link and phone actions catch `Linking` failures and offer the stored phone/source details as copyable fallback text.
- A removed local document is missing after reload even if its plan task was previously complete; a paper-ready task remains reversible.
- Invalid numeric values do not update the shared comparison model until valid; zero is valid where the field allows it.

## Verification requirements

- Run `npm run test:unit` after each domain slice and once at the end.
- Run `npx expo lint` and `npx tsc --noEmit` before completion.
- Run `npx expo-doctor` as a dependency/configuration check.
- Perform a route/action smoke pass in Expo web or Expo Go at a narrow phone viewport, recording any environment-only limitations separately from code failures.
