# Hyperframes Composition Brief: HomeHearts

## Objective
Create a short launch-style brag video for HomeHearts, a Dallas-first housing assistance mobile prototype.

## Output
- Composition directory: `brag-output-2026-12-04-222906/composition/`
- Rendered video: `brag-output-2026-12-04-222906/brag.mp4`
- Format: vertical — 1080x1920
- Duration: 20 seconds

## Source Material
- Project root: `/Users/abhijithutla/UTD_Fall2026/HCI/HomeHearts_DP4`
- Primary files read: `README.md`, `package.json`, `src/design/tokens.ts`, `app/(tabs)/index.tsx`, `app/compare.tsx`, `app/intake.tsx`, `app/(tabs)/matches.tsx`, `app/(tabs)/plan.tsx`
- Product name: HomeHearts
- Tagline / strongest claim: “A calmer way forward”
- Key UI or visual moment to recreate: the real “Stay or move?” compare screen with 3/12-month horizon and rent inputs.
- Copy that must appear verbatim:
  - “A calmer way forward”
  - “How can we help?”
  - “Find help now”
  - “3 quick questions”
  - “Stay or move?”
  - “Continue your plan”

## Creative Direction
- Tone preset: polished
- Creative direction: quiet premium product film for a calm housing-help app
- Interpretation: restrained motion, readable cards, soft lavender depth, and motion that makes the working UI feel reassuring rather than flashy.
- Angle: HomeHearts turns a stressful housing moment into a clear sequence: compare the trade-off, answer three focused questions, and keep the next step close.
- Hook: the HomeHearts mark and exact tagline settle into “How can we help?” within the first 3.5 seconds.
- Outro / punchline: “One step at a time.”
- Avoid:
  - Generic SaaS language
  - Abstract filler visuals
  - Invented provider guarantees, approval claims, or numerical outcomes
  - Personal data, secrets, or real user files

## Visual Identity
- Background: `#F8F7FB`
- Text: `#211F2B`
- Accent: `#6C4EE3`, with `#1685E5` for the brand mark
- Display font: system sans-serif / Inter-like fallback
- Body font: system sans-serif / Inter-like fallback
- Visual references from the project: `.codex-deck-assets/home.png`, `.codex-deck-assets/screen1.png`, lavender ambient waves and rounded cards from the mobile UI.

## Storyboard
Use `brag-plan.md` as the creative contract.

1. A calmer way forward — 3.5s — brand mark, exact tagline, and “How can we help?”
2. Find help now — 4.0s — home card with exact CTA and quick tools
3. Stay or move? — 5.0s — actual compare-screen image with restrained horizon interaction
4. A next step, kept close — 4.0s — plan card with progress line and local-device cue
5. HomeHearts — 3.5s — mark and “One step at a time.”

## Audio
- Audio role: warm bed with sparse professional accents
- Audio arc: gentle entry → clear UI reveal → small confirmation → quiet branded close
- Music: `assets/music/happy-beats-business-moves-vol-1-by-ende-dot-app.mp3`
- Music treatment: low under readable copy, fade down into the final lockup
- Music cue guidance: bundled cue preset at `skills/brag/assets/music/cues/happy-beats-business-moves-vol-1-by-ende-dot-app.music-cues.md`; major cues around 3.52s, 8.52s, and 17.52s are timing hints, not hard constraints.
- Audio-reactive treatment: subtle; let a violet halo and card presence breathe with music RMS; no waveform/equalizer graphics.
- Audio-coupled moments:
  - Scene 2 hero card reveal — soft drop
  - Scene 3 horizon toggle — quiet click
  - Scene 5 final brand lockup — restrained bell
- SFX selection guidance: choose the low-risk polished interface/drop, interface/click, and impact bell assets already copied into `composition/assets/`.
- Exact SFX choice: Hyperframes may choose final timing and volume based on the implemented animation.
- Audio files: local copies under `composition/assets/music/` and `composition/assets/sfx/`.

## Hyperframes Instructions
- Use a single seek-safe root GSAP timeline registered as `window.__timelines.main`.
- Every timed visual has `data-start`, `data-duration`, and `class="clip"`.
- Keep the actual compare-screen asset visible long enough to read.
- Run `npx hyperframes check` in the composition directory and fix every error before rendering.
