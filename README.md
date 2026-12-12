# GlobeGo

**Explore the World, Anywhere**

GlobeGo is a travel and country discovery app for the **IN3210 Mobile Applications Development** assignment at the **University of Moratuwa, Faculty of Information Technology**. Index number **234108C**.

The app helps users explore countries by name, capital or region, learn more about a destination, and build a personal travel wishlist. For index **234108C**, the last numeric digit (**8**) assigns **Travel & Countries** and the second-last (**0**) assigns the **Offline-first** twist. Previously downloaded countries and saved favourites remain usable without internet, the app shows an offline banner, and country data refreshes on reconnection. **Persistent dark mode** is the selected bonus.

## Main features

- Sign in with a DummyJSON demo account or try simulated registration.
- Browse country cards, search by country or capital, and combine search with a region filter.
- Open a country for geography, demographics, languages, currencies and time zones when available.
- Add or remove favourites from Home and Country Details. Each account has its own saved list.
- Browse cached data and edit favourites offline. Home and visible Details refresh on reconnect.
- Choose Light, Dark or System in Profile. The app remembers the preference across launches.

## Run locally

Install Node.js 22.13+ or 24.3+ and npm. The recorded verification used Node.js 26.13.1. Run the commands from the project folder. [Expo SDK 58 reference](https://docs.expo.dev/versions/v58.0.0/)

```sh
git clone https://github.com/keshani-l/in3210-globego-234108C.git
cd in3210-globego-234108C
npm ci
npm run web
```

| Command | Use |
| --- | --- |
| `npm run web` | Open the app in a browser |
| `npm start` | Start Metro and scan the QR code with an SDK 58-compatible Expo Go build |
| `npm run android` | Open on a configured Android emulator or connected Android device |
| `npm run ios` | Open in the iOS Simulator on macOS |

On Windows PowerShell, use `npm.cmd` if the execution policy blocks `npm.ps1`. [Expo Go version compatibility](https://docs.expo.dev/troubleshooting/expo-go-version-mismatch/)

### Demo sign-in

| Field | Public DummyJSON demo value |
| --- | --- |
| Username | `emilys` |
| Password | `emilyspass` |

DummyJSON simulates registration and returns a successful response without creating a usable account. Enter only sample information in the registration form and use an existing demo account to sign in afterward. [DummyJSON authentication](https://dummyjson.com/docs/auth) · [DummyJSON registration](https://dummyjson.com/docs/users#users-add)

## Screenshots

Captured from the current Expo web app at **390 × 844** in Chrome. The screenshots use controlled sign-in and country data. The offline screenshot shows the app after a simulated disconnect.

### Sign-in and discovery

<p>
  <img src="docs/screenshots/login.png" alt="Login with empty username and password fields" width="245">
  <img src="docs/screenshots/home.png" alt="Home country cards with search and region controls" width="245">
  <img src="docs/screenshots/country-details.png" alt="France country details" width="245">
</p>

<p>
  <img src="docs/screenshots/favourites.png" alt="Favourites with France saved and the wishlist statistics" width="245">
  <img src="docs/screenshots/offline-mode.png" alt="Offline banner above cached country information" width="245">
</p>

### Account, filters and appearance

<p>
  <img src="docs/screenshots/registration.png" alt="Demo registration form" width="245">
  <img src="docs/screenshots/profile.png" alt="Profile screen for the browser test account" width="245">
  <img src="docs/screenshots/search-and-filter.png" alt="Combined name search and region filter showing an empty result" width="245">
</p>

<p>
  <img src="docs/screenshots/appearance-settings.png" alt="Appearance settings showing Light, Dark and System options" width="245">
  <img src="docs/screenshots/dark-mode-home.png" alt="Home country cards in dark mode" width="245">
  <img src="docs/screenshots/dark-mode-details.png" alt="France country details in dark mode" width="245">
</p>

## Architecture

`index.ts` registers `App.tsx`. The app sets up safe areas, the Redux store, connectivity monitoring and the theme. React Navigation shows the signed-out stack with Login, Welcome and Registration, or the signed-in tabs with Home, Favourites and Profile. Both Home and Favourites open Country Details in the Home stack using a country ID. [Architecture and six flow diagrams](docs/ARCHITECTURE.md)

| Technology | Role |
| --- | --- |
| Expo SDK 58, React Native and React Native Web | Shared app and UI for Android, iOS and web |
| TypeScript and Zod | Type checks, form validation and API response validation |
| React Navigation | Typed stacks and bottom tabs |
| Redux Toolkit and RTK Query | Shared app state, API requests and request caching |
| AsyncStorage and Expo SecureStore | Local country, favourites and appearance data, plus secure native session storage |
| NetInfo and browser connectivity events | Disconnect and reconnect detection |
| ThemeProvider and Feather icons | Shared Light and Dark palettes, theme tokens and iconography |
| Jest | Automated tests for app logic, storage and web accessibility |

```text
index.ts                     Expo entry point
App.tsx                      App providers and service setup
src/
  app/                       Redux store, connectivity and navigation
  features/
    auth/                    Login, registration and session storage
    countries/               Discovery, details, API and offline cache
    favourites/              Wishlist, Redux state and persistence
    profile/                 Account, sign-out and appearance controls
    welcome/                 Welcome screen
  shared/
    theme/                   Theme provider, tokens and storage
    ui/                      Shared controls and layouts
docs/                        Architecture and browser screenshots
```

### API integration and state management

| Service | Requests and role |
| --- | --- |
| DummyJSON | `POST /auth/login` for demo sign-in and `POST /users/add` for simulated registration |
| Countrydrop | `GET /v3.1/all` for summaries and `GET /v3.1/alpha/{cca3}` for details. Both request only the fields used by the app |

The Redux store combines authentication, connectivity, country cache, favourites and two RTK Query API slices. Home filters its existing data locally. Validated responses update the country cache, and the screens handle loading, missing fields, errors and retry. [Countrydrop API reference](https://plainworkdigital.com/d20261017a29/api-reference)

### Authentication and favourites

Passwords stay in the form and request code. On Android and iOS, SecureStore saves the token and profile. At startup the app restores a valid, unexpired saved session. Web sessions live in memory. Logout clears the session and the in-memory wishlist without deleting the account's saved favourites.

Favourites use the three-letter country code to prevent duplicates. A Redux listener restores favourites by user ID and saves changes to a versioned AsyncStorage key. Updates appear immediately, and writes run in order for each account. Storage failures can be retried.

### Offline-first browsing

Home restores the last valid list from AsyncStorage. Details restores a record for its country code and can fall back to a saved favourite or a list summary. A confirmed disconnect pauses country requests. Search, filters and favourites edits continue to use local data. On reconnect, Home and the visible Details screen request fresh data. Failed requests preserve the last good records. The status banner explains whether a detail view has saved details or only a summary. The timestamp represents the last successful local save. When a cache write fails, Retry saves the current data locally and can be used while offline.

To see this in Chrome, sign in online, let Home load, and open Sri Lanka Details once. With the tab open, set DevTools Network to **Offline**, then use **Asia** and search for **Kotte**. Open the saved details, edit favourites, and return to **Online** to see the banner clear and the data refresh.

### Persistent dark mode

`ThemeProvider` restores the appearance preference from AsyncStorage before rendering the navigator. Light and Dark select a palette directly. System follows the device or browser colour scheme. The selection applies to screens and React Navigation. The appearance control supports web keyboard navigation and reports storage failures with a retry action.

## Key Decisions

1. **I use Redux Toolkit and RTK Query to manage API requests.** The app needs to show loading, success, and error states for both authentication and country requests. Putting request logic in API slices lets the screens focus on showing the result. [Redux store](src/app/store.ts)
2. **I save the last valid country data so GlobeGo works offline.** Home can show the saved list as soon as it is restored from AsyncStorage. If a refresh fails, the app keeps that copy. When the connection comes back, the list refreshes automatically. [Offline hooks](src/features/countries/useOfflineCountries.ts)
3. **I store the session and favourites separately.** SecureStore protects the native session, including the token. AsyncStorage holds the country cache and favourites, with favourites stored under the signed-in user's ID so each account has its own list. [Session storage](src/features/auth/sessionStorage.ts) · [Favourites storage](src/features/favourites/favouritesStorage.ts)
4. **I pass only the country code to Details.** Home and Favourites can open the same screen with the same typed parameter. Details uses the code to look for saved information and fetch the full record when connected. [Route types](src/app/navigation/routes.ts)
5. **I use the Countrydrop v3.1 mirror for country information.** Its list and country-code endpoints let the app request summary fields on Home and extra fields on Details. The trade-off is that the mirror serves a snapshot, so figures such as population may be older. [Country requests](src/features/countries/countriesApi.ts)

## Testing

```sh
npm run typecheck
npm run lint
npm test
```

On 12 December 2026, TypeScript, ESLint and **58 Jest tests across 10 suites** passed on the current branch. Chrome checks use controlled API responses and simulated connectivity. The student also reported passing the phone checks for session and favourite restoration, offline browsing, and automatic refresh after reconnecting. [Testing results and device instructions](TESTING.md) · [AI assistance record](AI_USAGE.md)

## Travel-planning enhancements (development branch)

The `feat/travel-planning` branch adds optional features beyond the IN3210 assignment's required offline-first discovery flow:

- **Visited countries:** mark and unmark a destination from Country Details, then open the **Visited countries** card in Favourites to browse your visits.
- **Personal travel notes:** add, edit or delete a 500-character note for each country.
- **Offline persistence:** visited country codes and notes are saved in a versioned AsyncStorage record scoped to the signed-in user's ID. These are not authentication credentials.
- **Wishlist statistics:** count saved countries, saved regions and visited countries.
- **Richer Country Details:** display calling codes and driving side when the API provides them; open neighbouring countries through typed country-code navigation.

### Native demo checklist

1. Open the current build on a device and sign in with a demo account. Confirm Home loads from the live API.
2. Open a country, add it to Favourites, restart the app and verify the saved session and favourite.
3. Disconnect the device, open Home and Favourites, and verify the offline banner and cached content. Reconnect and observe the automatic refresh.
4. If including the optional travel journal in the demo, sign in as a demo user, open Sri Lanka, mark it visited and save a note.
5. Reload and verify the note and visit return for the original account. Verify a second account cannot see them.

## Known limitations

- DummyJSON registration is simulated. Countrydrop serves a snapshot, so figures can differ from current estimates.
- The first country download requires internet. The cache stores flag URLs, so remote images may be unavailable offline and show a fallback.
- A browser refresh or close ends the web session. Android and iOS can restore only a valid, unexpired saved session.
- Native offline cold start and the pull-to-refresh gesture were outside the reported phone checks.
- Expo 58.0.26 is installed and the compatibility check recommends `~58.1.0`. The last full npm audit reported 20 moderate findings, including three in the production dependency tree, and zero high or critical findings. [Dependency results](TESTING.md#build-and-dependency-checks)
