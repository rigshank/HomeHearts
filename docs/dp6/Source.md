# HomeHearts DP6 — Source Inventory

Prepared from the implementation branch `codex/homehearts-dp6-completion` at commit `31d451c`.

## Repository and live preview

- Repository: [github.com/rigshank/HomeHearts](https://github.com/rigshank/HomeHearts)
- Current implementation branch: [codex/homehearts-dp6-completion](https://github.com/rigshank/HomeHearts/tree/codex/homehearts-dp6-completion)
- Source ZIP: [download the current branch](https://github.com/rigshank/HomeHearts/archive/refs/heads/codex/homehearts-dp6-completion.zip)
- Hosted preview: [homehearts.vercel.app](https://homehearts.vercel.app)

## Architecture

HomeHearts is an Expo SDK 58 / React Native 0.88 application written in TypeScript. Expo Router provides file-based navigation. Routes live in `app/`; reusable UI is in `src/components/`; pure cost, matching, planning, validation, catalog, and call-script logic is in `src/domain/`; local state is in `src/state/`; bundled catalog and reference data are in `src/data/`.

The same codebase runs in Expo Go on a compatible phone and exports to a browser through React Native Web. Zustand and AsyncStorage keep the default demo local-first. The optional Supabase module is a private staging hook and is not required for the app to run.

## Direct runtime dependencies

Each package below is declared in `package.json`. The link is the official project or documentation URL, followed by the role it plays in HomeHearts.

| Package | Declared version | Official URL | Use in HomeHearts |
| --- | --- | --- | --- |
| `expo` | `~58.1.1` | [Expo](https://docs.expo.dev/versions/v58.0.0/) | App runtime, commands, and platform export |
| `expo-router` | `~58.0.34` | [Expo Router](https://docs.expo.dev/router/introduction/) | File-based navigation and routes |
| `react` | `19.3.0` | [React](https://react.dev/) | Component runtime |
| `react-native` | `0.88.1` | [React Native](https://reactnative.dev/) | Native UI primitives |
| `react-dom` | `^19.3.0` | [React DOM](https://react.dev/reference/react-dom) | Browser renderer |
| `react-native-web` | `^0.21.4` | [React Native Web](https://necolas.github.io/react-native-web/) | Browser implementation of React Native components |
| `@expo/metro-runtime` | `~58.0.17` | [Metro runtime](https://docs.expo.dev/versions/v58.0.0/) | Expo bundler runtime integration |
| `@expo/vector-icons` | `^15.1.1` | [Expo icons](https://docs.expo.dev/guides/icons/) | Accessible system iconography |
| `@react-native-async-storage/async-storage` | `2.2.0` | [AsyncStorage](https://react-native-async-storage.github.io/async-storage/) | Local persistence for plan, notes, and document metadata |
| `@supabase/supabase-js` | `^2.118.0` | [Supabase JavaScript](https://supabase.com/docs/reference/javascript/introduction) | Optional private staging hook; not required by default |
| `expo-clipboard` | `~58.0.4` | [Clipboard](https://docs.expo.dev/versions/v58.0.0/sdk/clipboard/) | Copy a call script |
| `expo-constants` | `~58.0.16` | [Constants](https://docs.expo.dev/versions/v58.0.0/sdk/constants/) | Runtime configuration access |
| `expo-document-picker` | `~58.0.5` | [Document Picker](https://docs.expo.dev/versions/v58.0.0/sdk/document-picker/) | Pick real PDFs and images |
| `expo-file-system` | `~58.0.13` | [File System](https://docs.expo.dev/versions/v58.0.0/sdk/filesystem/) | Copy, preview, and remove staged local files |
| `expo-font` | `~58.0.12` | [Font](https://docs.expo.dev/versions/v58.0.0/sdk/font/) | Font-loading support |
| `expo-haptics` | `~58.0.8` | [Haptics](https://docs.expo.dev/versions/v58.0.0/sdk/haptics/) | Native interaction feedback |
| `expo-image` | `~58.0.19` | [Image](https://docs.expo.dev/versions/v58.0.0/sdk/image/) | Image rendering |
| `expo-linear-gradient` | `~58.0.4` | [Linear Gradient](https://docs.expo.dev/versions/v58.0.0/sdk/linear-gradient/) | Brand gradients and card art |
| `expo-linking` | `~58.0.17` | [Linking](https://docs.expo.dev/versions/v58.0.0/sdk/linking/) | Open provider sources and phone links |
| `expo-secure-store` | `~58.0.3` | [Secure Store](https://docs.expo.dev/versions/v58.0.0/sdk/securestore/) | Available for optional private configuration |
| `expo-status-bar` | `~58.0.5` | [Status Bar](https://docs.expo.dev/versions/v58.0.0/sdk/status-bar/) | Status bar appearance |
| `react-native-reanimated` | `4.7.1` | [Reanimated](https://docs.swmansion.com/react-native-reanimated/) | Reveal and transition motion |
| `react-native-safe-area-context` | `~5.11.1` | [Safe Area Context](https://appandflow.github.io/react-native-safe-area-context/) | Notch and home-indicator insets |
| `react-native-screens` | `~4.30.0` | [React Native Screens](https://github.com/software-mansion/react-native-screens) | Native screen primitives |
| `react-native-url-polyfill` | `^4.0.0` | [URL polyfill](https://github.com/charpeni/react-native-url-polyfill) | URL compatibility across native and web |
| `react-native-worklets` | `^0.13.0` | [Worklets](https://docs.swmansion.com/react-native-worklets/) | Reanimated worklet support |
| `zustand` | `^5.0.16` | [Zustand](https://zustand.docs.pmnd.rs/) | Lightweight local application state |

## Development dependencies

| Package | Declared version | Official URL | Use |
| --- | --- | --- | --- |
| `@types/react` | `~19.3.0` | [DefinitelyTyped](https://github.com/DefinitelyTyped/DefinitelyTyped) | TypeScript types for React |
| `typescript` | `~6.0.3` | [TypeScript](https://www.typescriptlang.org/) | Static type checking |
| `vitest` | `^5.0.5` | [Vitest](https://vitest.dev/) | Unit tests |
| `eslint` | `^9.0.0` | [ESLint](https://eslint.org/) | Linting |
| `eslint-config-expo` | `~58.0.4` | [Expo ESLint config](https://docs.expo.dev/guides/using-eslint/) | Expo-compatible lint rules |
| `vite` | `^8.3.5` | [Vite](https://vite.dev/) | Web tooling used by the Expo toolchain |

## Data and hardcoded material

- `src/data/catalog.json` is the bundled catalog of program leads. It contains provider names, official source URLs, checked dates, service areas, document hints, referral paths, and contact information when published. The app can refresh a hosted catalog and falls back to the bundled copy when offline.
- `src/data/hudRents.json` contains HUD FY2027 Small Area Fair Market Rent benchmarks for Texas ZIP codes. These values are reference benchmarks, not live listing prices.
- `src/data/texasZipAreas.json` contains ZIP, county, and Dallas-city boundary approximations derived from [2020 Census relationship files](https://www.census.gov/geographies/reference-files/2020/geo/relationship-files.html).
- `src/logo.png` and `src/homescreenicon.png` are repository-provided brand assets.
- The calculator can start with example values so a reviewer can see a result immediately. The UI labels these as examples and lets the user replace them.
- Plan data, call notes, paper-ready flags, and document metadata are stored locally. Picked files are copied to the app cache. No default flow submits an application or sends a file to a provider.
- `.env.example` and `src/lib/supabase.ts` describe optional private Supabase staging. This is not a completed account or cross-device sync feature in the default build.

## Source links used by the prototype

- [HUD Fair Market Rents](https://www.huduser.gov/portal/datasets/fmr.html) — rent benchmark reference.
- [U.S. Census relationship files](https://www.census.gov/geographies/reference-files/2020/geo/relationship-files.html) — ZIP and geographic relationship reference.
- Individual program cards link to their provider’s official source page. Because provider availability changes, each card uses a checked date and asks the user to verify before relying on the lead.

## Reproducing the quality checks

```sh
npm ci
npm run test:unit
npx expo lint
npx tsc --noEmit
npx expo-doctor
npx expo export --platform web
```

The final implementation check passed: 82 unit tests, lint, TypeScript, Expo Doctor 20/20 checks, and web export at commit `31d451c`.
