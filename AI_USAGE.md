# AI usage

This record describes OpenAI Codex assistance for the IN3210 GlobeGo project. It records work performed with AI and the evidence used to check it. Automated and browser results are identified separately from native device testing.

## Phase 1 — 24 November 2026

For the IN3210 GlobeGo assignment (234108C), I asked OpenAI Codex to initialize the project using Expo's blank TypeScript template, preserve the existing repository and README, and keep the work to Phase 1.

Codex inspected the repository and checked Node.js, npm, and Git. It sourced the official Expo template, set up the project metadata and lint configuration, and wrote the welcome screen and shared theme tokens.

Codex ran TypeScript and ESLint, started Metro, verified the welcome screen in Chrome, and exported bundles for web, Android, and iOS. The code and configuration are ready for student review.

## Phase 2 — 24 November 2026

Codex implemented the Login and Registration screens, Zod validation, DummyJSON requests through RTK Query, and Redux session state. It added SecureStore persistence on native platforms, in-memory web sessions, typed React Navigation flows, and the Profile sign-out action. Codex also updated the README with setup instructions, public demo credentials, and the registration and session limitations.

Codex checked valid and invalid sign-in and simulated registration against the live DummyJSON API. It ran the browser walkthrough in Chrome, TypeScript, ESLint, Expo's package compatibility check, and 14 Jest tests, and exported bundles for web, Android, and iOS. The session tests used mocked native storage. SecureStore behaviour on a physical device or emulator remains unverified.

## Phase 3 — 24 November 2026

Codex checked the official REST Countries service and verified Countrydrop's public v3.1 mirror. It added the country API slice, response validation, Home search and region filters, reusable country components, and the Details screen. It also documented the mirror's snapshot and the app's React Navigation entry point.

Codex ran TypeScript, ESLint, Expo's dependency compatibility check, and 21 Jest tests. It verified the live list and Sri Lanka detail in Chrome, plus search, navigation, login, logout, refresh, and controlled loading, retry, missing-data, empty, and image-failure cases. Expo exported bundles for web, Android, and iOS. Native runtime behaviour and the native pull-to-refresh gesture remain unverified.

## Phase 4 — 26 November 2026

Codex implemented and reviewed the Redux favourites slice, user-specific AsyncStorage persistence, the Home and Details controls, and the wishlist screen. It added 10 tests covering favourites, storage recovery, account isolation, and overlapping reads and writes.

Codex ran TypeScript, ESLint, Expo's compatibility check, and all 31 Jest tests. It exported web, Android, and iOS bundles. A Chrome walkthrough used two live DummyJSON demo accounts to verify wishlist isolation, screen synchronization, the empty state, browser refresh and re-login, and saved cards with Countrydrop requests blocked. Native runtime persistence remains unverified.

## Phase 5 — 26 November 2026

Codex implemented and tested the versioned AsyncStorage country cache, connectivity detection, reconnect refresh, offline banner, and Home and Details fallbacks. It added six Jest tests and updated the README with the cache design and offline demo.

Codex ran TypeScript, ESLint, Expo's dependency compatibility check, and all 37 Jest tests. Expo exported web, Android, and iOS bundles. Chrome network emulation verified offline browsing and wishlist changes, a single refresh each for Home and visible Details on reconnect, and first-use recovery. A separate Chrome reload and re-login with Countrydrop blocked verified cache persistence. Native runtime behaviour and offline SecureStore restoration were not tested on a device or emulator.

## Phase 6 — persistent appearance and TypeScript correction

The repository records the Light, Dark and System implementation, UI and accessibility changes, and appearance regression tests. During review, the student ran the TypeScript check, identified `TS2322` in `AppearanceSettings.tsx`, and asked Codex to correct it.

The selector used React's DOM `KeyboardEvent<HTMLElement>`, while React Native's `Pressable` expected a native synthetic key event. Codex inspected the installed React Native declarations and React Native Web implementation, derived the callback type from `PressableProps`, read the key from `nativeEvent`, and guarded DOM focus operations with web and element checks. Codex also corrected the web radio checked state and preserved the existing ThemeProvider change that avoids an unnecessary save when the active preference is selected again.

TypeScript, ESLint and all 43 Jest tests passed after the correction. A scripted headless Chrome check with mocked sign-in exercised arrow navigation and wraparound, Enter and Space, focus behaviour, System colour scheme and Dark preference restoration. Android and iOS runtime behaviour was outside that check.

This was an AI-assisted correction. If the assignment requires a personally performed correction or an account of the student's own contribution, that requirement remains for the student to complete and document from their own work.

## Phase 7 — 1 December 2026

Codex reviewed the existing app and tests and ran scripted Chrome walkthroughs using live demo services and controlled network responses. It checked sign-in, demo registration, navigation, country requests, favourites, offline browsing and reconnection, and theme selection and restoration. It fixed the web region filter's missing pressed state and added a Jest regression test.

Codex ran TypeScript, ESLint, 44 Jest tests, Expo's compatibility check and bundle export, and npm's full and production dependency audits. It updated the existing transitive `cross-spawn` dependency within its declared range to clear the critical audit finding and reviewed the remaining moderate findings and Expo recommendation. It prepared `TESTING.md` with actual results, limitations and native testing steps. The web, Android and iOS bundles exported successfully. Native runtime checks remain pending because no device or emulator was available.

## Phase 8 — 1 December 2026

Codex reviewed the source and existing documentation, drafted the final README and six Mermaid architecture diagrams, and updated the testing and AI assistance records. The README's Key Decisions table is AI-assisted source-based material for the student to review and rewrite.

Codex used PowerShell, Git, npm, Metro and Chrome DevTools Protocol. It captured the running Expo web app at a 390 × 844 mobile viewport with live public demo services. The offline screenshot used Chrome network emulation. It checked relative links and screenshots, rendered the Mermaid diagrams in Chrome and reran TypeScript, ESLint and all 44 Jest tests. Native runtime, bundle export and dependency-audit results in the testing report are carried forward from Phase 7. No application code or dependencies changed in Phase 8.
