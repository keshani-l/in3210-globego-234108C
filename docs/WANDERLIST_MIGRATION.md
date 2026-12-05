# Wanderlist migration specification (IN3210 Assignment 2)

> Status: migration planning / native scaffold not generated. This branch is **not** a complete runnable React Native CLI app yet. The existing `main` branch retains the verified Expo GlobeGo implementation.

## Objective

Convert the existing GlobeGo repository into **Wanderlist** — "Your bucket list of places, even with no signal." Keep the repository history, tests, country-data logic and screenshot evidence where appropriate. The assignment supports React Native CLI or Expo; this migration deliberately targets **React Native CLI** per the new project specification.

## Source-of-truth findings

- Existing `main` project: Expo SDK 58, React Native 0.88.1, TypeScript, Redux Toolkit/RTK Query, React Navigation, AsyncStorage, SecureStore, NetInfo, Countrydrop.
- Verified earlier: 44 Jest tests and Android/iOS/web bundle exports; these **do not validate the migrated native app**.
- REST Countries `/v3.1` is deprecated and unavailable. Current v5 requires API keys and a changed response model. Preserve the existing Countrydrop adapter temporarily, with source acknowledgment and validation; changing the API requires a separate decision. **Do not ship the requested obsolete URLs.**
- The index number 234108C maps to Travel & Countries and Offline-first. Dark mode is eligible for bonus marks.
- For final deliverables: public GitHub, 3+ meaningful tests, README key decisions in student's own words, AI_USAGE documenting a real correction, 3-minute narrated video.

## Migration strategy

1. **Protect the verified version.** Work only on branch `feat/wanderlist-cli-migration`. Never force-push `main`. Keep the existing GlobeGo release until native Android is tested.
2. **Generate native scaffolding using the official Community CLI on the student's machine** (native project generation cannot be verified in this workspace):
   ```powershell
   cd C:\Users\USER
   npx.cmd @react-native-community/cli@latest init Wanderlist --version 0.88.1
   ```
   Verify exact CLI-template compatibility and toolchain prerequisites from the official environment guide before running. On Windows configure Node, a supported JDK, Android Studio/SDK and emulator; on macOS additionally Xcode and CocoaPods. Avoid hard-coding an unverified Android SDK level. Copy the generated `android/` and `ios/` plus appropriate native config into the migration worktree. Preserve the generated template's pinned React/React Native/CLI versions and Babel/Metro/Jest setup.
3. **Replace Expo-only dependencies**: Expo Router/Metro runtime, Expo SecureStore, Expo Fonts/System UI, Expo icons, React Native Web-specific workarounds. Remove web scripts only after the native app boots.
4. **Add the requested native dependencies** with installation versions checked against RN 0.88.1; run npm install on the student's machine, commit its generated lockfile:
   ```powershell
   npm.cmd install @react-navigation/native @react-navigation/native-stack @react-navigation/bottom-tabs react-native-screens react-native-safe-area-context
   npm.cmd install @reduxjs/toolkit react-redux redux-persist react-native-mmkv react-native-nitro-modules
   npm.cmd install react-hook-form @hookform/resolvers zod react-native-keychain @react-native-community/netinfo
   npm.cmd install @react-native-vector-icons/feather
   # Choose and install a verified RN 0.88-compatible disk-caching image library; do not assume react-native-fast-image works with the current architecture.
   npm.cmd install --save-dev @testing-library/react-native @types/react jest eslint prettier typescript
   ```
   The original `react-native-vector-icons` package now recommends the official per-icon family package `@react-native-vector-icons/feather`. Use the official Feather family as an equivalent only if allowed by the stated icon-library constraint; otherwise obtain approval. If the assignment insists on the old import, verify its compatibility first instead of mixing icon packages.
5. **Typed routes and auth**: AuthStack (Login/Register), MainTabs (Explore/Wishlist/Profile), two typed Detail stacks with `{code: string}`. Keep only {user,status} in auth slice; Keychain stores access token. Read token directly for authorized API calls; never persist token to Redux, MMKV or logs.
6. **Form validation**: react-hook-form + Zod. Registration is simulated via DummyJSON; an added user cannot automatically sign in. Display demo account.
7. **Data API**: adapt existing, validated Countrydrop country-list/details API to `Country` and `CountryDetails` models; cover fields missing from source as `Unavailable`. No fabricated country data. Search name/capital, region chips, retry, loading skeletons, empty states. Add border navigation only when border codes exist.
8. **Offline-first**: persist RTK Query list/detail cache via redux-persist backed by react-native-mmkv. Implement versioned persist migrations/validation, per-account wishlist codes, and an offline list fallback. Keychain remains outside persist. Avoid persisting auth mutations or secrets in the RTK Query cache. Retry upon actual NetInfo reconnect, preserve valid cached data after failure and timestamp only successful refreshes. Cache image files with a verified RN 0.88-compatible disk caching library and prefetch on favourite.
9. **UI/theme**: ocean teal + sand tokens, accessible 48dp controls, safe areas, light/dark persistent preference; reusable components only. Personal profile from DummyJSON session; logout clears Keychain and user-owned state safely.
10. **Tests and release**: validate against Android emulator/phone; macOS iOS when available. Typecheck, ESLint zero warnings, Jest unit + RNTL tests, offline cold-start and airplane-mode re-open, refresh on reconnect, secure token storage. Capture actual updated mobile screenshots, revise all documentation, complete narrated video before 13 December 2026 at 11:59 PM Sri Lanka time.

## Proposed state tree

```text
store
├─ auth: {user, status}              // not persisted with credentials
├─ favourites: {codes[]}             // MMKV, scoped to signed-in user
├─ syncMeta: {lastSyncedAt}
├─ theme: {mode: 'light'|'dark'|'system'}
└─ countriesApi: RTK Query queries   // MMKV persisted with schema validation
```

## Proposed source modules

```text
src/
  app/store.ts
  app/navigation/{RootNavigator,AuthStack,MainTabs,ExploreStack,WishlistStack,types}.tsx
  features/auth/{api,components,screens,authSlice,validation,tokenStorage}
  features/countries/{api,components,screens,utils}
  features/favourites/{favouritesSlice,selectors,screens}
  features/offline/{useNetworkStatus,OfflineBanner,syncMetaSlice}
  features/profile/{screens,themeSlice}
  shared/{components,theme,storage/mmkv,utils}
```

## Native checks before merging

- [ ] `android/` generated and builds with `npm run android`.
- [ ] `ios/` generated and builds on macOS (or clearly marked unverified).
- [ ] All Expo-only imports removed; app launches without Expo Go.
- [ ] Secure login, startup restoration, simulated registration and logout tested.
- [ ] Explore search, filtering and detail from both tabs tested.
- [ ] Wishlist code-only persistence and region grouping tested.
- [ ] Offline first run, warm cache, country detail fallback, favourite edits and reconnect tested.
- [ ] Cached flags actually visible offline, or limitation documented.
- [ ] Dark mode persistence, accessibility and 48dp targets verified.
- [ ] Typecheck, zero-error ESLint, Jest/RNTL and Android build passed.
- [ ] Screenshots/README/AI_USAGE updated, key decisions reviewed by student.

## Attribution and academic integrity

Preserve the existing `main` as a prior version. Log migration AI assistance and at least one **actual, personally verified** correction in AI_USAGE.md; do not fabricate student-authored decisions, test results, device results or commit chronology.
