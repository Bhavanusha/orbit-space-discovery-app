# Orbit

Orbit is a React Native discovery app for spaceflight news and astronomy pictures. It is built with Expo SDK 58, TypeScript, Expo Router, and Redux Toolkit. The selected assignment combination is **Space & Science** (index last digit 2 or 7) with the **Offline-first** twist (second-last digit 0 or 5).

## Run the app

```bash
npm install
npm start
```

Open the project with Expo Go on a device, or use `npm run android` / `npm run ios` where the required platform tooling is available. The app needs internet access for first-time sign-in and for its first content load.

For development checks:

```bash
npm run typecheck
npm run lint
npm run test
```

## Demo sign-in

The app uses DummyJSON authentication. A sample account for the login form is:

```text
Username: emilys
Password: emilyspass
```

Registration calls DummyJSON's simulated `POST /users/add` flow and returns to the login screen. DummyJSON does not create a durable account, so use a DummyJSON sample account for the demo login.

## Features

- Sign in and simulated registration with input validation.
- Secure session storage with Expo SecureStore (Keychain on iOS and Keystore-backed storage on Android).
- Home feed with spaceflight articles and NASA's Astronomy Picture of the Day.
- Details pages loaded from typed route IDs.
- Add and remove favourites from Home, Details, and the Favourites tab.
- Persisted favourites and a saved copy of the most recently loaded news/APOD content.
- NetInfo-powered offline banner. Cached content stays available offline, and active API tags are invalidated when connectivity returns.
- Loading, error/retry, empty, pull-to-refresh, and offline states.

## APIs

- [Spaceflight News API v4](https://api.spaceflightnewsapi.net/v4/docs/) for news lists and article details.
- [NASA APOD](https://api.nasa.gov/) for the daily astronomy picture and description. NASA migrated APOD away from the legacy `/planetary/apod` service in 2026; Orbit uses the current `science.nasa.gov/wp-json/wp/v2/apod-basic/` endpoint.
- [DummyJSON](https://dummyjson.com/docs/auth) for sign-in and simulated registration.

## Architecture

```text
src/
  app/                  Expo Router auth, tabs, and item routes
  components/           Shared cards, banners, empty/loading/error states
  features/
    auth/               DummyJSON API and session types
    discovery/          API endpoints, DTOs, app item mapping
    favourites/         (reserved for future favourite-specific UI)
  store/                Redux Toolkit slices, RTK Query, persistence hooks
  theme/                Shared colour, spacing, and radius tokens
__tests__/              Mapping and reducer tests
```

## Key decisions

1. **RTK Query for server data:** it gives Home and Details typed request states, reuses in-memory responses, and lets the app refetch active queries when connectivity comes back.
2. **Explicit snapshots for offline data:** the last successful news list, APOD, and favourites are written to AsyncStorage. The app restores these snapshots on launch, rather than treating an old RTK Query cache as the durable source of truth.
3. **Separate security and app storage:** the session (token and user) is stored in SecureStore. Favourites and content snapshots use AsyncStorage because they are local app data, not credentials.
4. **One discovery item shape:** news and APOD responses map to `DiscoveryItem`, while `kind` and `id` keep details routes and favourites unambiguous.

## Tests

`__tests__/discovery.test.ts` covers API mapping (news and APOD video handling) and favourite add/remove behavior. The assignment asks for at least three meaningful tests; these are three independent test cases.

## Screenshots to add for submission

Capture these screens from the running app and save them under `screenshots/` before publishing the assignment repository:

| File | Screen |
| --- | --- |
| `screenshots/login.png` | Login |
| `screenshots/home.png` | Home feed |
| `screenshots/details.png` | Discovery details |
| `screenshots/favourites.png` | Favourites |
| `screenshots/offline.png` | Offline banner and cached content |

## Assignment demo video

Record a narrated 3-minute demo: about 1 minute for login, Home, Details, favourite persistence, and offline/reconnect behavior; about 2 minutes for the route structure, RTK Query/store, API mapping, SecureStore/AsyncStorage, and tests. Explain the implementation in your own words.
