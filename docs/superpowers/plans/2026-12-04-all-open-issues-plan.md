# HomeHearts Open-Issue Completion Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Finish every repo-actionable open HomeHearts issue, produce the DP6 deliverables and submission package, and leave explicit evidence for human-only actions.

**Architecture:** Extend the existing domain/store contracts first, then connect plan, document, call-script, matching, and detail screens. Deliverables are generated from verified repository state and supplied presentation material, with a final route matrix and explicit limitations.

**Tech Stack:** Expo SDK 58, React Native, Expo Router, TypeScript, Zustand persistence, Vitest, local PPTX/PDF tooling.

**Spec:** `docs/superpowers/specs/2026-12-04-all-open-issues-design.md`

## Global Constraints

- Keep mobile-first Expo/React Native behavior and Expo Router routes.
- Preserve local-only defaults and explain cache lifetime, deletion, and unsupported cross-device sync.
- Do not invent provider facts or human/team completion evidence.
- Use TDD for product behavior and run `npm run test:unit`, `npx expo lint`, and `npx tsc --noEmit` before completion.
- Do not push or mutate GitHub issue state until implementation evidence exists.

## Review Focus

- Old persisted plan tasks with only `dueLabel` must migrate without disappearing — planning migration test.
- A skipped or completed task must not mutate its due date — plan action tests.
- Notes for one provider must not appear for another provider after reload — store/domain tests.
- Referral copy must distinguish outbound navigation from inbound prerequisites — catalog/call-script tests.
- A regional or phone-only provider must not receive a fabricated address or precise map pin — location model tests and catalog audit.

### Task 1: Plan dates and reversible checklist actions

**Issues:** #21, #22

**Files:** `src/domain/types.ts`, `src/domain/planning.ts`, `src/domain/planning.test.ts`, `src/state/useHomeHeartsStore.ts`, `app/(tabs)/plan.tsx`, `src/components/ui.tsx` only if a shared feedback primitive is needed.

- [ ] Add failing tests for legacy due-label migration, explicit date selection, chronological sort, skip/restore, completion undo, and unchanged dates.
- [ ] Implement `dueAt` migration, date labels, sorted incomplete tasks, and task undo state in the domain/store.
- [ ] Replace cycling “Move” with explicit date choices, confirmation, Restore for skipped tasks, and accessible feedback.
- [ ] Run focused tests, then the complete unit suite and commit.

### Task 2: Document library, reuse, and retention clarity

**Issue:** #19

**Files:** `src/domain/types.ts`, `src/state/useHomeHeartsStore.ts`, new `app/documents.tsx`, `app/(tabs)/plan.tsx`, `app/matches/[programId]/application.tsx`, `src/domain/planning.test.ts`, `README.md`.

- [ ] Add failing tests for global document reuse, deletion metadata cleanup, paper-ready retention, and local-cache wording.
- [ ] Add a Documents route reachable from My plan. Show existing records, preview/replace/remove actions, and navigate back to the selected program without duplicate uploads.
- [ ] Keep deletion best-effort for files but deterministic for metadata/readiness; document local cache, reload, clearing, and no cross-device sync.
- [ ] Run focused tests and commit.

### Task 3: Provider notes and contact behavior

**Issue:** #23

**Files:** `src/domain/types.ts`, `src/state/useHomeHeartsStore.ts`, `app/matches/[programId]/call-script.tsx`, `app/(tabs)/plan.tsx`, new or extended `src/domain/callNotes.test.ts`.

- [ ] Add failing tests for provider-scoped notes, explicit save/edit/reload, and no cross-provider leakage.
- [ ] Add optional contact person, call date, outcome, and next-step fields with an explicit Save note action and visible saved feedback.
- [ ] Show phone copy/dial fallback and “hours not published” when catalog data lacks hours; rename navigation-only actions accurately.
- [ ] Run focused tests and commit.

### Task 4: Referral prerequisites and provider location

**Issues:** #24, #26

**Files:** `src/domain/types.ts`, `src/data/catalog.json`, `src/data/catalogParser.ts`, `src/domain/callScript.ts`, `src/domain/callScript.test.ts`, `src/domain/matching.ts`, `app/(tabs)/matches.tsx`, `app/matches/[programId].tsx`.

- [ ] Add failing tests for outbound referral language, inbound prerequisite language, unknown referral verification, verified directions links, regional coverage, and unpublished location.
- [ ] Add typed referral flow/location fields, validate them, and annotate the catalog only with verified facts from official provider pages.
- [ ] Keep provider list accessible; add “Open directions” only for a verified address and otherwise show accurate coverage/contact guidance.
- [ ] Run focused tests and commit.

### Task 5: Final source/readme/team PDFs

**Issues:** #27, #28, #29

**Files:** `final-deliverables/Source.pdf`, `final-deliverables/ReadMe.pdf`, `final-deliverables/Team.pdf`, source markdown under `docs/dp6/`.

- [ ] Build source inventory from final `package.json`/lockfile, official URLs, repository, data/assets and optional services.
- [ ] Build reproducible ReadMe with hosted link, setup, three final tasks, device/browser evidence, local document limits, recovery steps and no-login behavior.
- [ ] Build Team PDF from supplied team names and verifiable Git history; clearly label any contribution confirmation still requiring teammate review.
- [ ] Render and inspect every PDF page and verify links/readability.

### Task 6: Final editable DP6 presentation and package

**Issues:** #30, #32 (repo/package portion)

**Files:** `final-deliverables/HomeHearts_DP6_Final.pptx`, `final-deliverables/HomeHearts_DP6_Submission.zip`, source deck builder under `.codex-deck-build/` or `scripts/`.

- [ ] Build an editable deck with title/POV, target users, exactly three tasks, implementation/platform, hardcoded data, complete feedback disposition, quality argument under 500 words, final device/access, screenshots, and evolution from prior phases.
- [ ] Render/inspect every slide, validate the PPTX, and verify all required links and screenshots.
- [ ] Package exactly the required PDFs and PPTX; extract the ZIP and check contents.

### Task 7: Final runtime QA and issue evidence

**Issues:** #7, #9, #10, #11, #12, #14, #15, #18, #31, #33

- [ ] Run unit tests, lint, typecheck, Expo Doctor and web export.
- [ ] Smoke test all three flows, invalid route, urgent entry, reload/local persistence, and narrow phone layout.
- [ ] Record the tested commit/platform and limitations; do not claim physical-device rehearsal without a device.
- [ ] Add evidence comments and close only issues whose acceptance lists are fully demonstrated. Leave #29/#31/#32 open if team/device/human confirmation remains required; comment with exact blockers. Leave #33 open until its dependencies are actually complete.
