# HomeHearts — Open-Issue Completion Design

## Intent

Finish the currently open HomeHearts issue queue with evidence-backed changes. The app must remain a phone-first Expo/React Native prototype, honest about local data and provider verification, and usable for the three DP6 demo tasks.

## Scope

### App behavior

- Preserve the eight previously implemented fixes while adding document reuse, explicit plan dates, reversible checklist actions, saved provider notes, referral-path clarity, and verified provider-location actions.
- Keep persisted state backward compatible with the existing `homehearts-progress-v1` shape. Old relative due labels migrate to concrete dates without losing task status.
- Keep documents local by default. Existing optional private Supabase staging remains optional and is not presented as account sync.
- Prefer accessible provider lists and directions links over an embedded map when verified coordinates are not available.

### Deliverables

- Produce readable `Source.pdf`, `ReadMe.pdf`, `Team.pdf`, a final editable DP6 PPTX, and a verified submission ZIP under `final-deliverables/`.
- Use the team names already present in the supplied DP3/demo material. Attribute completed work only where repository history or supplied project material provides evidence; mark team confirmation as pending where required.
- Record a final verification matrix and platform limitations.

### Non-goals and blockers

- Do not book a demo slot, submit coursework, complete confidential peer evaluations, or claim a team member confirmed a contribution without that confirmation.
- Do not add authentication or cross-device cloud sync in this pass; document the local-only decision and deletion behavior.
- Do not invent provider addresses, office hours, map coordinates, deadlines, or assistance amounts. Unverified facts must be labeled for provider confirmation.

## Approaches considered

1. **Patch each screen independently.** Fastest locally, but it would duplicate state rules and leave plan/document/call-script inconsistencies. Rejected.
2. **Add a broad new backend/account layer.** Would address cross-device recovery but expands scope, requires credentials and privacy decisions, and is not needed for the DP6 prototype. Rejected.
3. **Shared contracts with narrow end-to-end slices.** Add concrete plan-date, note, referral, and location fields to the domain/store, then connect each screen and test the behavior. This preserves local behavior, makes the three tasks coherent, and keeps unsupported provider facts explicit. **Selected.**

## Design decisions

- `PlanTask` stores `dueAt?: string` as an ISO date and keeps `dueLabel` as a display fallback for old persisted records. Incomplete tasks sort by date, with undated tasks last.
- Rescheduling offers explicit dates in a small accessible chooser. A selection is committed only after the user chooses it; a confirmation message offers undo.
- Skipped tasks remain in the checklist with a visible Restore action. Completion and skip use a shared reversible-feedback pattern and never change the due date.
- Provider notes are keyed by `programId` and saved explicitly. The call screen always shows the provider phone or a readable fallback, and says when office hours are not published.
- Referral programs declare whether they are outbound navigation, inbound prerequisite, or unconfirmed. The same wording appears in matches, details, plan tasks, and call script.
- Provider location uses a typed location record with verified address/directions, regional coverage, phone-only, or unpublished states. The UI never derives a precise pin from the renter ZIP.

## Evidence standard

Each issue is closed only after its acceptance list is matched to code, unit tests, exported artifacts, or route/device evidence. External actions that require the team or an evaluator remain open with a concise blocker comment.
