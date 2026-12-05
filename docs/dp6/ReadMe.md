# HomeHearts DP6 — Reproducible ReadMe

## Hosted preview

Previously shared Expo preview: [c-abhijithutla-etw61n-mwdub3rokzszk5sn.on.expo.app](https://c-abhijithutla-etw61n-mwdub3rokzszk5sn.on.expo.app). This URL currently returns HTTP 502 when checked on 2026-12-04, so it is not treated as a reliable standalone deployment. Use the local web command or a fresh Expo server for a live demo.

Repository: [github.com/rigshank/HomeHearts](https://github.com/rigshank/HomeHearts)

## Requirements and setup

- Windows, macOS, or Linux computer.
- Node.js 22.13 or newer and npm.
- Optional: compatible Expo Go client, physical phone, and same Wi-Fi network.

```sh
git clone https://github.com/rigshank/HomeHearts.git
cd HomeHearts
npm ci
```

No `.env` file, account, Supabase credentials, or provider login is required for the default demo.

## Run locally

Browser preview:

```sh
npm run web
```

The terminal prints the local HTTP URL. Keep the terminal running while the app is open.

Expo Go:

```sh
npx expo start --go --lan
```

Scan the QR code from Expo Go on a compatible SDK 58 client. If the phone cannot reach the computer on campus or guest Wi-Fi, try `npx expo start --go --tunnel`; the terminal and compatible Expo account may require sign-in. For iOS, the App Store Expo Go client may not match SDK 58; use a compatible SDK 58 build or the browser preview.

## Three demo tasks

1. **Compare costs:** Home → Compare costs. Enter current rent, increased rent, moving costs, and post-move rent. Switch between 3 and 12 months. Optionally use Planning a move to fill a HUD benchmark.
2. **Find assistance:** Home → Find help now. Choose rent increase, this week, and ZIP `75201`. Review verified source dates, match reasons, service area, referral path, location guidance, and official links.
3. **Prepare and follow up:** Open Dallas County Welfare Assistance → Prepare documents. Pick a sample PDF/image, view the plan, open the call script, save a provider note, and revisit My plan → Documents to reuse the prepared file.

## Data and interaction limits

- Catalog entries are leads based on provider sources; the app does not pre-approve users, submit applications, or guarantee availability.
- Rent benchmarks are HUD reference values, not live listing prices.
- ZIP boundaries are approximations; partial Dallas/county boundaries ask for confirmation.
- Plan progress, call notes, paper-ready flags, and document metadata are stored locally on the device.
- Picked files are staged in the app cache until the OS or app data/cache is cleared. Removing a file removes its metadata and checklist readiness unless paper copy is explicitly kept.
- There is no HomeHearts account or default cross-device sync. Optional Supabase code is private staging only and is not a completed account feature.
- Phone calls, directions, official provider pages, and file previews depend on device capabilities and external availability.

## Recovery and demo reset

- If the app is stale or blank, stop Metro with Ctrl+C and restart with `npx expo start --go --lan --clear`; for web use `npm run web -- --clear`.
- If Expo Go reports an SDK mismatch, install a compatible SDK 58 client or use the browser preview.
- If device-to-computer connection fails, check Wi-Fi/local-network permission and firewall rules, then use the tunnel command.
- To clear demo data, use the app reset action in settings or clear app/browser storage. Re-pick sample files after clearing cache.
- Always stop before sending a real application or sharing sensitive documents.

## Verification commands

```sh
npm run test:unit
npx expo lint
npx tsc --noEmit
npx expo-doctor
npx expo export --platform web
```

The final repository was checked at commit `c80e3e2`. A physical target-device run and a live 8-minute rehearsal still require the team’s phone/classroom environment.
