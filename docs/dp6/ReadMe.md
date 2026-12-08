# HomeHearts DP6 — ReadMe

## What this is

HomeHearts is a Dallas-first mobile prototype for people dealing with a housing problem. It gives someone three useful starting points: compare the cost of staying and moving, find local assistance leads, and keep the documents and next steps needed to contact a provider.

The default build is local-first. It does not require a HomeHearts account, does not submit an application, and does not send a document to a provider.

## Final access links

- Hosted web preview: [homehearts.vercel.app](https://homehearts.vercel.app)
- Current source branch: [github.com/rigshank/HomeHearts/tree/codex/homehearts-dp6-completion](https://github.com/rigshank/HomeHearts/tree/codex/homehearts-dp6-completion)
- Downloadable source ZIP: [HomeHearts DP6 source ZIP](https://github.com/rigshank/HomeHearts/archive/refs/heads/codex/homehearts-dp6-completion.zip)

The hosted preview is the easiest way to demonstrate the core flows. Phone dialing and native file preview are best shown on a compatible phone.

## Requirements

- macOS, Windows, or Linux computer
- Node.js 22.13 or newer and npm
- Optional: a phone with an Expo Go client that supports SDK 58
- Optional: Git

No `.env` file, provider login, Supabase credentials, or HomeHearts account is needed for the default demo.

## Install

Clone the current implementation or download the source ZIP, then run:

```sh
git clone --branch codex/homehearts-dp6-completion https://github.com/rigshank/HomeHearts.git
cd HomeHearts
npm ci
```

## Run in a browser

```sh
npm run web
```

Open the HTTP address printed in the terminal. Keep the terminal open while using the app. Press `Ctrl+C` to stop the server.

## Run on a phone with Expo Go

This project targets Expo SDK 58. The phone must use an Expo Go client compatible with SDK 58.

```sh
npx expo start --go --lan
```

Scan the QR code in Expo Go while the computer and phone are on the same Wi-Fi network. If the network blocks device-to-device traffic, stop the server and try:

```sh
npx expo start --go --tunnel
```

If a compatible SDK 58 client is not available on the phone, use the hosted web preview or the browser command above. The web preview is also the reliable fallback for a classroom demo.

## Three final-prototype tasks

### 1. Compare staying and moving

1. Open **Compare costs** from Home.
2. Enter current rent, rent after the increase, upfront moving cost, and monthly cost after moving.
3. Toggle **3 months** and **12 months**.
4. Point out the Stay total, Move total, chart legend, timing assumption, and break-even result.

The calculator validates money fields and treats upfront moving expenses separately from monthly rent. It is a decision aid, not a recommendation.

### 2. Find a local assistance lead

1. Open **Find help now**.
2. Choose a situation such as **Rent went up**.
3. Choose an urgency, then enter ZIP `75201`.
4. Select **Show my matches**.
5. Review the provider status, service area, checked date, referral path, source link, and any location guidance.

The match cards are leads to verify. They do not mean that a person has been approved or that a program is currently accepting an application.

### 3. Prepare documents and keep a next step

1. Open a Dallas result and choose **Get ready for intake**.
2. Add a sample PDF or image using the real file picker, or mark a paper copy ready.
3. Use **Preview**, **Replace**, or **Remove** when a file is present.
4. Open the **Call script**, copy the script, and save a provider note.
5. Open **My plan** to mark a task ready, reschedule it, skip it, restore it, or undo the last change.

Use a non-sensitive sample file for the demo. The app stores the picked file in the device cache and does not submit it to the provider.

## How the app behaves

- Home is the starting point for the three task paths.
- Find help uses three questions: situation, urgency, and location.
- Matches show the provider source, checked date, service area, status, and a call-to-verify path where available.
- Cost comparison uses the entered numbers and optional HUD rent benchmarks.
- The document flow accepts PDF, JPG, PNG, or WebP files under 10 MB.
- The plan is a local checklist. It supports completion, rescheduling, skip/restore, and undo.
- Call scripts include provider contact information when published, copy support, a source link, and editable call notes.
- Bottom actions float into view after scrolling so a user does not have to return to the end of a long screen.
- The recovery screen gives the user a refresh action if the hosted app or browser runtime fails.

## Data and known limits

- Program information is a curated catalog of provider leads with official source URLs and checked dates. Availability and eligibility still require a human call or source check.
- HUD FY2027 Small Area Fair Market Rents are reference benchmarks, not live listings or guaranteed rents.
- ZIP and Dallas/county service areas are approximations. The app asks for confirmation when a boundary is uncertain.
- Plan progress, call notes, paper-ready flags, and document metadata are stored locally on the device.
- There is no default account, cross-device sync, reminder system, map, or application submission flow.
- Optional Supabase code is a private staging hook only; it is not enabled in the default demo and is not presented as a finished account feature.
- Phone calls, external provider pages, directions, and file previews depend on the device and the provider’s current website.

## Reset and troubleshooting

- To restart a stale local server, press `Ctrl+C`, then run `npx expo start --go --lan --clear` or `npm run web -- --clear`.
- If the phone cannot connect, check local-network permission, firewall access for Node.js, and whether the Wi-Fi blocks peer devices. Use the tunnel command if needed.
- If Expo Go reports an SDK mismatch, use an SDK 58-compatible client or use the hosted web preview.
- To clear demo data, use the reset action in Settings or clear the browser/app storage. Pick sample files again after clearing the cache.
- Stop before calling a real provider or entering sensitive documents.

## Verification commands

Run these from the project root after `npm ci`:

```sh
npm run test:unit
npx expo lint
npx tsc --noEmit
npx expo-doctor
npx expo export --platform web
```
