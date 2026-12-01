# GlobeGo architecture

[Back to README](../README.md)

## Application architecture

`index.ts` registers the Expo app in `App.tsx`. A safe-area provider wraps the Redux provider. Inside Redux, `CountryServices` listens for connectivity changes and restores the country list. `ThemeProvider` loads the appearance preference and supplies palette tokens to the navigator and screens. Feather icons and shared UI controls use the same theme.

```mermaid
flowchart TD
    entry["Expo entry point"] --> app["React Native app with safe areas"]
    app --> store["Redux Toolkit store"]
    store --> services["CountryServices and connectivity state"]
    store --> theme["ThemeProvider and UI tokens"]
    theme --> screens["React Navigation and feature screens"]
    screens --> authApi["RTK Query authApi"]
    screens --> countriesApi["RTK Query countriesApi"]
    authApi --> dummy["DummyJSON"]
    authApi --> sessions["Session storage"]
    countriesApi --> countrydrop["Countrydrop v3.1"]
    countriesApi --> countryCache["Validated country cache"]
    store --> favourites["Favourites listener"]
    countryCache --> asyncStorage["AsyncStorage"]
    favourites --> asyncStorage
    theme --> asyncStorage
```

The Redux store contains auth, connectivity, countries, country cache and favourites state. RTK Query manages request lifecycles and in-memory query results. The country cache slice holds the last validated data used by screens, including records restored from disk. [App providers](../App.tsx) · [Redux store](../src/app/store.ts) · [Country services](../src/app/CountryServices.tsx)

## Authentication

Zod validates form input before the request. The login mutation receives an in-memory request ID so the password stays out of Redux action arguments. A validated DummyJSON response supplies the user profile and access token. On native platforms the app saves the session in Expo SecureStore. On web it holds the session in memory. The Redux auth slice holds the profile and expiry time.

```mermaid
flowchart TD
    startup["App startup"] --> restore["Restore session and validate expiry"]
    native["Native SecureStore"] --> restore
    memory["Web session in memory"] --> restore
    restore -->|"Valid session"| signedIn["Signed in"]
    restore -->|"Missing, invalid or expired"| login["Login"]
    login --> validation["Validate fields"]
    validation -->|"Valid fields"| request["POST auth/login via RTK Query"]
    validation -->|"Invalid fields"| login
    request -->|"Error"| login
    request -->|"Valid response and unexpired token"| save["Save session on this platform"]
    save -->|"Native"| native
    save -->|"Web"| memory
    save -->|"Saved successfully"| signedIn
    save -->|"Storage error"| login
    signedIn -->|"Logout or expiry"| clear["Clear session and auth API state"]
    clear --> login
```

Registration calls DummyJSON's simulated endpoint and returns to Login with a confirmation. A successful registration response creates no local session. Native startup can restore an unexpired saved session without a network request. [Auth requests](../src/features/auth/authApi.ts) · [Session storage](../src/features/auth/sessionStorage.ts) · [Session actions](../src/features/auth/sessionActions.ts)

## Navigation

The root navigator chooses either the signed-out stack or the signed-in tab navigator from Redux auth state. The tab labelled Home contains a stack with Home and Country Details. Favourites opens the same Details screen through the Home tab. Both pass only `{ countryId }`. [Root navigator](../src/app/navigation/RootNavigator.tsx) · [Route types](../src/app/navigation/routes.ts)

```mermaid
flowchart TD
    root["Root navigator"] -->|"Signed out"| login["Login"]
    login --> welcome["Welcome"]
    welcome --> login
    login --> register["Registration"]
    register --> login
    root -->|"Signed in"| tabs["Bottom tabs"]
    tabs --> home["Home"]
    tabs --> favourites["Favourites"]
    tabs --> profile["Profile"]
    home -->|"Country ID"| details["Country Details in Home stack"]
    favourites -->|"Country ID via Home tab"| details
    details -->|"Back"| home
    profile -->|"Sign out"| login
```

## Favourites persistence

A Redux listener restores the signed-in user's list from `globego.favourites.v1.<userId>`. Toggle actions from Home, Details or Favourites update the same slice immediately once storage is ready. The listener queues writes per account. Sign-out resets in-memory favourites, and the saved records remain available when the same user signs back in. The loader can recover valid entries from a partially corrupted record. [Favourites slice](../src/features/favourites/favouritesSlice.ts) · [Persistence listener](../src/features/favourites/favouritesPersistence.ts) · [Storage](../src/features/favourites/favouritesStorage.ts)

```mermaid
flowchart TD
    login["Signed-in account"] --> load["Read versioned record by user ID"]
    storage["AsyncStorage per-user record"] --> load
    load --> wishlist["Redux favourites"]
    controls["Home, Details and Favourites controls"] -->|"Toggle using country code"| wishlist
    wishlist -->|"Display current state"| controls
    wishlist -->|"Changes and write retries"| listener["Listener queues writes per user"]
    listener --> storage
    logout["Sign out"] -->|"Clear memory"| wishlist
```

## Offline cache and reconnection

AsyncStorage stores a versioned list at `globego.countries.v1.list` and details at `globego.countries.v1.details.<code>`. Restore validates both the envelope and the country data. A successful API response updates the Redux cache and writes the normalized result to disk. A failed or invalid response leaves the last valid result available.

NetInfo reports native connectivity. The web build listens for browser online and offline events. Confirmed disconnects abort running country queries and pause new ones. On reconnect, Home and visible Details resubscribe and RTK Query deduplicates identical requests. An unvisited country can show a summary from the list or a saved favourite. [Connectivity service](../src/app/CountryServices.tsx) · [Offline hooks](../src/features/countries/useOfflineCountries.ts) · [Country API](../src/features/countries/countriesApi.ts) · [Disk cache](../src/features/countries/countryCacheStorage.ts)

```mermaid
flowchart TD
    storage["AsyncStorage list and details"] -->|"Validated restore"| cache["Redux country cache"]
    cache --> screens["Home and Country Details"]
    saved["Saved favourite or list summary"] -->|"Fallback"| screens
    events["NetInfo or browser events"] --> connection["Connectivity state"]
    connection -->|"Offline"| pause["Abort running queries and pause requests"]
    pause -->|"Continue browsing"| screens
    connection -->|"Online or reconnected"| query["Home and visible Details subscribe"]
    query --> api["Countrydrop"]
    api -->|"Valid response"| cache
    api -->|"Valid response"| storage
    api -->|"Failed or invalid response"| retained["Keep the last saved data"]
    retained --> screens
```

## Theme persistence

On startup the appearance store restores Light, Dark or System from `globego.appearance.v1`. Missing or unreadable storage defaults to System. ThemeProvider resolves System using React Native's colour scheme, applies the selected palette to app components and navigation, and queues preference writes to AsyncStorage. Profile displays a retry action if saving fails. [Theme provider](../src/shared/theme/ThemeProvider.tsx) · [Appearance storage](../src/shared/theme/appearance.ts) · [Profile selector](../src/features/profile/AppearanceSettings.tsx)

```mermaid
flowchart TD
    storage["AsyncStorage appearance preference"] -->|"Restore on startup"| provider["ThemeProvider"]
    choice["Profile chooses Light, Dark or System"] --> provider
    system["Device or browser colour scheme"] -->|"Used for System"| provider
    provider -->|"Apply palette"| ui["Screens and React Navigation"]
    provider -->|"Queue preference writes"| storage
    provider -->|"Report save failure for retry"| choice
```
