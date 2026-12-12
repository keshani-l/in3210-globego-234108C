# GlobeGo Phase 7 testing report

## Current branch verification - 12 December 2026

- TypeScript and ESLint passed. Jest passed all 58 tests across 10 suites.
- Chrome with controlled API responses verified authentication, search and filtering, Details and neighbour navigation, favourites, visited countries, travel notes, and appearance. Layout checks covered 360, 390, 412 and 1024 px widths.
- With simulated connectivity changes, the app displayed the offline banner, retried a failed country-cache write without fetching, and sent a new country list request automatically after reconnection. The offline banner cleared on reconnection.
- The refreshed README screenshots use the current browser UI and fixture data. The earlier results below are historical.

### Student phone smoke test

The student reported that all three checks passed on their phone. The device model and OS version were not recorded.

| Check | Reported result |
| --- | --- |
| Close and reopen the app | The session and saved favourite were restored. |
| Disable Wi-Fi and mobile data | The Offline banner appeared. Home and Favourites remained browsable. |
| Reconnect | The banner cleared and the last-saved timestamp updated automatically. |

**Date** 1 December 2026

**Project** GlobeGo, IN3210 Mobile Applications Development, 234108C

## Phase 8 documentation verification

| ID | Feature and scenario | Expected result | Actual result and environment | Status |
| --- | --- | --- | --- | --- |
| DOC-01 | Rerun TypeScript, ESLint and Jest after documentation changes | All three checks pass | Windows PowerShell. TypeScript and ESLint exited 0 and 44 Jest tests passed across seven suites | Pass |
| DOC-02 | Screenshots from the running app | PNGs show the documented UI at a consistent mobile viewport | Headless Chrome captured 11 images at 390 × 844 using the live demo services. The offline banner was captured using browser network emulation | Pass |
| DOC-03 | Local documentation links and Mermaid diagrams | Linked files, fragment and screenshot paths resolve, and all diagrams render | Verified 43 relative references across the documentation and rendered all six Mermaid diagrams in Chrome | Pass |

The detailed results below are from Phase 7. Bundle exports, Expo compatibility, the npm audits and native runtime status were carried forward during documentation work.

## Testing environment

- Windows PowerShell, Node.js 26.13.1, Expo 58.0.26 and React Native 0.88.1.
- Headless Chrome against local Expo Metro. One walkthrough used live DummyJSON and Countrydrop. Another used controlled responses and Chrome network emulation to exercise failures and recovery. Browser actions were scripted.
- Jest in Node.js. Native SecureStore and AsyncStorage behaviour covered by mocks is identified separately from device testing.
- Windows had no discoverable Android SDK, `adb`, emulator or iOS simulator. Android and iOS runtime checks remain pending.

## Authentication and navigation

| ID | Feature and scenario | Expected result | Actual result and environment | Status |
| --- | --- | --- | --- | --- |
| AUTH-01 | Empty, invalid and valid sign-in | Empty fields show errors, invalid credentials are rejected, valid credentials open protected tabs | Chrome with live DummyJSON showed both empty-field errors, the invalid credentials message and successful sign-in | Pass |
| AUTH-02 | Password visibility | Show and Hide change masking | Chrome input changed between text and password | Pass |
| AUTH-03 | Demo registration | Required fields, email and confirmation are validated, then a successful request returns to Login | Chrome showed field errors and returned to Login with the demo confirmation after the live request | Pass |
| AUTH-04 | Sign-out and protected tabs | Profile sign-out returns to Login and removes the protected tabs | Chrome verified both. Jest verified native storage deletion and auth cache reset with mocked SecureStore | Pass |
| AUTH-05 | Session restoration and invalid or expired token | Valid native data restores without a request, and an expired session returns to Login | Jest verified mocked SecureStore restoration and rejection of invalid or expired data. Controlled Chrome verified automatic sign-out and removal of the protected tabs after token expiry | Pass |
| AUTH-06 | Credential storage and application logs | Passwords and tokens stay out of AsyncStorage and browser storage. Application code does not log them | Chrome storage inspection found no password or token. Source review traced session data to native SecureStore and web memory and found no credential logging calls in the application | Pass |
| AUTH-07 | Restart a signed-in app on a native device without internet | SecureStore restores the session and the cache is available | No native device or emulator was available | Not Tested |
| NAV-01 | Welcome, Login and Registration navigation | Back controls return to Login | Chrome exercised both return paths | Pass |
| NAV-02 | Home, Favourites, Profile and Details | Tabs open, Details opens from Home or Favourites, and Back returns to Home | Chrome exercised both Details paths, Back to Home and Explore Countries | Pass |
| NAV-03 | Details route argument | Route carries only a country ID | TypeScript passed. Source review confirmed both callers pass `{ countryId }` and Details requests the code separately | Pass |

## Countries and favourites

| ID | Feature and scenario | Expected result | Actual result and environment | Status |
| --- | --- | --- | --- | --- |
| API-01 | Live country list and Sri Lanka Details | Home loads, then a separate code request supplies details | Chrome loaded the live list and showed Sri Lanka detail-only information | Pass |
| API-02 | Search, region filter and empty results | Country and capital searches work, region narrows the results, and clearing restores the list | Chrome found Sri Lanka by name and capital, combined search with a conflicting region, and cleared the empty result. Jest covered normalization and combined filtering | Pass |
| API-03 | Slow response, failed refresh and retry | A loading state appears and failures preserve saved information | Controlled Chrome showed loading with a delayed response, kept the list after malformed data, and recovered from a Details HTTP 503 using Retry. Jest verified failed or invalid list and detail requests preserve valid cache entries | Pass |
| API-04 | Missing data and broken flag | Missing details show Unavailable and a broken flag uses a fallback | Controlled Chrome and parser tests verified both behaviours | Pass |
| API-05 | Refresh gesture | Pulling the native list down triggers a refresh | Chrome exercised the Refresh button. No device was available for the gesture | Not Tested |
| FAV-01 | Add or remove on Home and Details | The same country is reflected on both screens and in the saved count | Chrome verified Home addition, Details removal and re-addition, offline Home removal and re-addition, and counts of one and two saved countries. Jest verified duplicate prevention | Pass |
| FAV-02 | Restart, logout and switch accounts | The first account retains its list and the other account starts with its own list | Chrome reloaded and signed back into the first account, then signed into a second live DummyJSON account. Two saved countries were restored for the first account and the second showed the empty state | Pass |
| FAV-03 | Storage failure and corrupted data | Storage errors can be retried and valid records are preserved | Jest verified read and write failure, retry, corruption recovery, and overlapping account reads and writes | Pass |
| FAV-04 | Native app restart | Favourites restore after force-closing and reopening on a device | Jest tested restoration into a fresh store with mocked storage. Device check pending | Not Tested |

## Offline-first

| ID | Feature and scenario | Expected result | Actual result and environment | Status |
| --- | --- | --- | --- | --- |
| OFF-01 | Online setup | Sign in, load the country list, open Sri Lanka Details and save Sri Lanka and Japan | Chrome performed setup against the live services and with controlled data | Pass |
| OFF-02 | Disconnect with saved data | Banner appears and cached list, search, region filters, Sri Lanka Details and favourites still work | Chrome network emulation verified the banner, search by capital with region filtering, cached Details and both saved countries | Pass |
| OFF-03 | Offline edits and unvisited Details | Favourites are editable offline and an unvisited country shows its summary | Chrome removed and re-added Japan and saw France's summary and missing-detail notice | Pass |
| OFF-04 | Reconnect and repeat | Banner clears, Home and visible Details refresh, and favourites remain saved | Controlled Chrome recorded new list and detail requests after reconnect, repeated disconnect and reconnect, and checked saved favourites | Pass |
| OFF-05 | First use without cached data | Offline Home explains that countries must be downloaded and recovers on reconnect | Chrome started with cleared storage, simulated offline status with fixture sign-in, showed the empty state, and downloaded countries after reconnect | Pass |
| OFF-06 | API failure while connected and corrupt cache | Valid cached data survives request failures and invalid records are ignored | Controlled Chrome exercised malformed list and HTTP 503 detail responses while online. Jest verified corrupted, unsupported and mismatched cache records | Pass |
| OFF-07 | Cache after reload | Previously downloaded countries remain available when fresh country requests fail | Chrome reloaded, signed in again, and showed the restored cache while the controlled country API returned HTTP 503 | Pass |
| OFF-08 | Native disconnect, restart and reconnect | SecureStore and AsyncStorage restore locally and data refreshes when internet returns | No native device or emulator was available | Not Tested |

Remote flags are stored as URLs. Chrome or a device may already have an image cached, but an unfilled image cache can show the flag fallback offline. Browser sessions end on reload. A brand-new user needs an online sign-in. DummyJSON registration simulates success and requires an existing demo account for sign-in afterward.

## Themes, accessibility and code review

| ID | Feature and scenario | Expected result | Actual result and environment | Status |
| --- | --- | --- | --- | --- |
| UI-01 | Light, Dark, System and persistence | Explicit themes override System, System follows the browser, and selection survives reload | Chrome verified System with a dark browser preference, keyboard selection of Light and Dark, and restored Dark after reload. Jest round-tripped all three preferences | Pass |
| UI-02 | Appearance keyboard controls | Arrow keys move selection and focus, and Space selects a focused option | Chrome exercised Arrow Right and Space. The browser reported the checked option and applied the selected scheme | Pass |
| UI-03 | Region filter accessibility | The active web filter exposes pressed state and inactive filters expose false | Chrome initially found no `aria-pressed`. Fixed and reran Chrome plus a Jest test that renders the actual React Native Web markup | Pass |
| UI-04 | Colours, typography, input and status states | Screens use theme tokens and core foreground pairs are readable | Source review covered styles, the shared button and input controls, safe area wrappers, theme-derived navigation colours, and loading, error and offline presentation. Jest checked core colour pairs at 4.5:1 | Pass |
| UI-05 | Touch targets and layout review | Main actions use the shared 48-unit target and flexible layouts accommodate narrow screens | Source review checked common buttons, search, appearance, country cards, hearts and tabs. Native hit areas, long-text visual clipping and screen-reader output need device review | Pass |
| UI-06 | Native theme restart and visual review | Device restores theme and navigation bars, inputs, banners and text remain readable | No native device or emulator was available | Not Tested |
| UI-07 | Responsive browser widths | Pages fit narrow, wide-mobile and desktop viewports | Chrome found no page-level horizontal overflow in Welcome, Login, Registration, Home, Details, Favourites and Profile at 320, 430 and 1024 CSS pixels | Pass |
| UI-08 | Native touch targets, long text and assistive technology | Controls are easy to reach, text wraps and screen readers announce state | No device was available to measure hit areas, inspect clipping with large type or listen to TalkBack and VoiceOver | Not Tested |
| CODE-01 | Type safety, organization, app logging, failure paths and races | Type and lint checks pass, state and storage use feature modules, and requests have cleanup and failure handling | Reviewed feature modules, subscriptions and cleanup, persistence ordering, response validation and navigation types. Jest exercised concurrent writes and error recovery. TypeScript and lint passed | Pass |

## Build and dependency checks

| ID | Command | Expected result | Actual result | Status |
| --- | --- | --- | --- | --- |
| BUILD-01 | `npm.cmd run typecheck` | No TypeScript errors | Exit 0 | Pass |
| BUILD-02 | `npm.cmd run lint` | No ESLint errors or warnings | Exit 0 with `--max-warnings 0` | Pass |
| BUILD-03 | `npm.cmd test` | Existing tests and the new regression pass | 44 tests across 7 suites | Pass |
| BUILD-04 | `npx.cmd expo export --platform all` | Produce web, Android and iOS bundles | Export succeeded for all three using local dependencies with `EXPO_OFFLINE=1`. Android and iOS produced Hermes bundles | Pass |
| DEP-01 | `npx.cmd expo install --check` | Installed Expo packages match Expo recommendations | Exit 1. Installed Expo is 58.0.26 and Expo recommends `~58.1.0`. No other mismatch was printed | Fail |
| DEP-02 | `npm.cmd audit` | No known findings reported | Exit 1. Started with 21 findings including one critical. After the targeted update, 20 moderate findings remain and no high or critical findings were reported | Fail |
| DEP-03 | `npm.cmd audit --omit=dev` | No known findings in the production dependency tree | Exit 1. Started with four findings. After the update, three moderate entries remain in the `minimatch` → `@expo/fingerprint` → `expo` tooling chain | Fail |

### Bugs and dependency decisions

- React Native Web dropped the region selector's native `accessibilityState`. The web filter now passes `aria-pressed`; native retains its selected accessibility state. The regression test checks both the active and inactive HTML buttons.
- Updated only the resolved `cross-spawn` package from 7.0.6 to 7.1.2 within the ranges declared by its parents. The update removed the critical Windows tooling finding from both audits. [cross-spawn advisory](https://github.com/advisories/GHSA-ghv9-86vm-4v8m)
- The other 17 reported entries appear only when development dependencies are included. They mainly trace through Jest, `glob` and `minimatch`. The three production-tree entries trace to Expo tooling. The audit tree describes package installation, and these findings do not establish that the vulnerable tooling is reachable in the exported mobile app. [minimatch advisory](https://github.com/advisories/GHSA-g3hv-75wg-m249) · [glob advisories](https://github.com/advisories/GHSA-3g3m-2fjr-6pw4) · [glob ignore-pattern advisory](https://github.com/advisories/GHSA-qxr8-q827-836c)
- Expo 58.1.0 would align with Expo CLI's recommendation, but it also brings a newer Expo Modules Core and fingerprint dependency. The recommended fingerprint version still declares `minimatch` in its 10.x range. The current version bundles successfully and passed the Chrome walkthrough, so Phase 7 leaves Expo 58.0.26 installed. Confirm SDK 58 on the test device and retest native flows before treating an Expo package change as verified. The forced audit proposals would downgrade Expo or change the Jest toolchain. [Expo CLI compatibility checks](https://docs.expo.dev/more/expo-cli/) · [Expo upgrade guide](https://docs.expo.dev/workflow/upgrading-expo-sdk-walkthrough/)

## Native testing instructions

1. Use an SDK 58-compatible Expo Go build on an Android phone or emulator. On iOS, confirm that the available Expo Go build supports SDK 58. Run `npm.cmd ci` and `npx.cmd expo start`, then open the project from the QR code or press `a` for a running Android emulator. [Expo Go version compatibility](https://docs.expo.dev/troubleshooting/expo-go-version-mismatch/)
2. Sign in online with a documented demo account. Wait for Home to load, open Sri Lanka Details, save it and one other country, and set Dark in Profile. Force-close and reopen the project online. Check that the session, theme and favourites are restored.
3. With the bundle loaded, disconnect internet. Verify the banner, cached countries, offline name and capital search, region filters, Sri Lanka's full details and an unvisited country's summary. Add and remove a favourite while offline.
4. Reconnect while Sri Lanka Details is visible. Check that the banner clears, the update times in Details and Home advance, and favourites remain saved. Pull down on Home and check the refresh indicator and updated time. Repeat the disconnect and reconnect once.
5. If Expo Go needs Metro to reload the project, keep the LAN link to Metro and block WAN access to test API failure. The device can still report an active connection in that setup, so use a true disconnect to check the offline banner. For a cold start with no connection to Metro, use an installed build containing the JS bundle if Expo Go cannot reopen the project fully offline.
6. Check a small and a larger device for safe areas, scroll, long country names, keyboard overlap, light and dark colours, and TalkBack or VoiceOver announcements. Check both demo accounts and log out when finished. Record the device, OS, expected result and actual result for each check.
