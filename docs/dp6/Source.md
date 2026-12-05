# HomeHearts DP6 — Source Inventory

Prepared 2026-12-04 from the final repository at commit `c80e3e2`.

## Repository and runtime

- Repository: [github.com/rigshank/HomeHearts](https://github.com/rigshank/HomeHearts)
- App type: Expo SDK 58 / React Native 0.88 / Expo Router mobile app with a web preview.
- Lockfile: `package-lock.json` (lockfile version 3). Install with `npm ci`.
- Primary application code: `app/` routes, `src/components/` UI, `src/domain/` logic, `src/state/` local state, `src/data/` catalog and reference data.

## Direct dependencies

Every runtime dependency declared in `package.json` is listed below with its declared version, official project URL, and use in HomeHearts.

| Package | Declared version | Official URL | HomeHearts use |
| --- | --- | --- | --- |
| `expo` | `~58.1.0` | [docs.expo.dev](https://docs.expo.dev/) | App runtime, commands, web export |
| `expo-router` | `~58.0.33` | [docs.expo.dev/router](https://docs.expo.dev/router/introduction/) | File-based navigation |
| `react` | `19.3.0` | [react.dev](https://react.dev/) | Component runtime |
| `react-native` | `0.88.1` | [reactnative.dev](https://reactnative.dev/) | Native UI primitives |
| `react-dom` | `^19.3.0` | [react.dev](https://react.dev/) | Web renderer |
| `react-native-web` | `^0.21.4` | [necolas.github.io/react-native-web](https://necolas.github.io/react-native-web/) | React Native components on web |
| `@expo/metro-runtime` | `~58.0.17` | [docs.expo.dev](https://docs.expo.dev/) | Metro runtime integration |
| `@expo/vector-icons` | `^15.1.1` | [docs.expo.dev/guides/icons](https://docs.expo.dev/guides/icons/) | Accessible iconography |
| `@react-native-async-storage/async-storage` | `2.2.0` | [github.com/react-native-async-storage](https://github.com/react-native-async-storage/async-storage) | Local plan, notes, and document metadata |
| `expo-clipboard` | `~58.0.4` | [docs.expo.dev/versions/latest/sdk/clipboard](https://docs.expo.dev/versions/latest/sdk/clipboard/) | Copy call scripts |
| `expo-constants` | `~58.0.16` | [docs.expo.dev/versions/latest/sdk/constants](https://docs.expo.dev/versions/latest/sdk/constants/) | Runtime configuration |
| `expo-document-picker` | `~58.0.5` | [docs.expo.dev/versions/latest/sdk/document-picker](https://docs.expo.dev/versions/latest/sdk/document-picker/) | Pick real PDFs/images |
| `expo-file-system` | `~58.0.13` | [docs.expo.dev/versions/latest/sdk/filesystem](https://docs.expo.dev/versions/latest/sdk/filesystem/) | Stage and remove local files |
| `expo-font` | `~58.0.12` | [docs.expo.dev/versions/latest/sdk/font](https://docs.expo.dev/versions/latest/sdk/font/) | Font loading support |
| `expo-haptics` | `~58.0.8` | [docs.expo.dev/versions/latest/sdk/haptics](https://docs.expo.dev/versions/latest/sdk/haptics/) | Native interaction feedback |
| `expo-image` | `~58.0.19` | [docs.expo.dev/versions/latest/sdk/image](https://docs.expo.dev/versions/latest/sdk/image/) | Image rendering |
| `expo-linear-gradient` | `~58.0.4` | [docs.expo.dev/versions/latest/sdk/linear-gradient](https://docs.expo.dev/versions/latest/sdk/linear-gradient/) | Brand gradients and card art |
| `expo-linking` | `~58.0.17` | [docs.expo.dev/versions/latest/sdk/linking](https://docs.expo.dev/versions/latest/sdk/linking/) | External URLs and deep links |
| `expo-secure-store` | `~58.0.3` | [docs.expo.dev/versions/latest/sdk/securestore](https://docs.expo.dev/versions/latest/sdk/securestore/) | Available for optional private config; not required by default |
| `expo-status-bar` | `~58.0.5` | [docs.expo.dev/versions/latest/sdk/status-bar](https://docs.expo.dev/versions/latest/sdk/status-bar/) | Status bar styling |
| `react-native-reanimated` | `4.7.1` | [docs.swmansion.com/react-native-reanimated](https://docs.swmansion.com/react-native-reanimated/) | Motion and reveal transitions |
| `react-native-safe-area-context` | `~5.11.1` | [appandflow.github.io/react-native-safe-area-context](https://appandflow.github.io/react-native-safe-area-context/) | Notch and home-indicator insets |
| `react-native-screens` | `~4.30.0` | [github.com/software-mansion/react-native-screens](https://github.com/software-mansion/react-native-screens) | Native screen primitives |
| `react-native-url-polyfill` | `^4.0.0` | [github.com/charpeni/react-native-url-polyfill](https://github.com/charpeni/react-native-url-polyfill) | URL compatibility |
| `zustand` | `^5.0.16` | [zustand.docs.pmnd.rs](https://zustand.docs.pmnd.rs/) | Small local state stores |
| `@supabase/supabase-js` | `^2.118.0` | [supabase.com/docs/reference/javascript](https://supabase.com/docs/reference/javascript/introduction) | Optional private staging scaffold; no account or sync is enabled by default |

## Development dependencies

- `typescript ~6.0.3` — static type checking.
- `vitest ^5.0.5` — unit tests for cost, matching, planning, catalog validation, uploads, and call notes.
- `eslint ^9.0.0` with `eslint-config-expo ~58.0.4` — Expo linting.
- `vite ^8.3.5` — web tooling used by the Expo toolchain.

## Data, assets, and provenance

- `src/data/catalog.json` — curated program leads, checked dates, official source URLs, service areas, referral paths, and verified locations. Provider facts are a lead directory, not approvals; the UI asks users to verify current intake.
- `src/data/hudRents.json` — HUD FY2027 Small Area Fair Market Rent benchmark values for Texas ZIP codes; used as a reference, not as live listing data.
- `src/data/texasZipAreas.json` — ZIP/county and Dallas-city boundary approximations based on [2020 Census relationship files](https://www.census.gov/geographies/reference-files/2020/geo/relationship-files.html).
- `src/logo.png` and `src/homescreenicon.png` — repository-provided brand assets used by the app.
- `.env.example` and `src/lib/supabase.ts` — optional private Supabase staging hooks. Default demo behavior is local-only and does not upload to a provider or require login.

## Version and verification note

This inventory describes the committed implementation at `c80e3e2`. Run `npm ci`, `npm run test:unit`, `npx expo lint`, `npx tsc --noEmit`, and `npx expo export --platform web` from the repository root to reproduce the checks.
