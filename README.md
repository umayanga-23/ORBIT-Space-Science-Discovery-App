# ORBIT — Space & Science Discovery Mobile Application

ORBIT is a cross-platform **Android and iOS** mobile application built with **Expo, React Native, and TypeScript**. It enables users to authenticate securely, explore real-time space and science discoveries from the **Spaceflight News API v4**, read full story details, search with debounced queries and topic categories, save favourite discoveries persistently, and switch seamlessly between Figma-aligned **Dark Mode** and **Light Mode** nebula themes.

---

## Assignment Context & Objectives

Developed as a university mobile engineering assignment, ORBIT demonstrates:

- Feature-based TypeScript architecture using **Expo SDK 58** and **React Native 0.88**.
- Declarative authentication and authenticated tab/stack navigation with **React Navigation**.
- Centralized state and server-cache management via **Redux Toolkit** and **RTK Query**.
- Strict security separation: encrypted authentication tokens in **Expo SecureStore**, non-sensitive preferences and favourites in **AsyncStorage**.
- A custom **Smart Search** experience combining server-side full-text search with transparent client-side category filtering.
- Accessible, responsive UI polish with **React Native Reanimated v4** micro-interactions and automated **Jest + React Native Testing Library** coverage.

---

## Main Features

- **Authentication (`DummyJSON` + `Expo SecureStore`)**: Login, simulated Registration, inline form validation, user-friendly API error handling, automatic session restoration with silent token refresh on launch, and full logout cleanup.
- **Home & Discovery (`Spaceflight News API v4`)**: Featured Story hero card, Latest Discoveries paginated feed, pull-to-refresh, infinite scrolling with ID deduplication, loading/error/retry/empty states, and graceful orbital fallback artwork when publisher images are unavailable.
- **Story Details (ID-Only Navigation)**: Receives strictly `{ articleId: number }`, independently retrieves article metadata via `GET /v4/articles/{id}/`, supports favourite toggling, validates and opens original publisher URLs externally, and handles 404/network errors cleanly.
- **Smart Search (Personal Assignment Twist)**: 400ms debounced server-side keyword search, stale-result prevention via RTK Query `currentData`, 6 space & science categories (`All Stories`, `Launches`, `Mars & Planets`, `Deep Space`, `ISS & Astronauts`, `Space Technology`), clear search/filter reset, results counter, and meaningful empty states.
- **Favourites & Synchronization**: Save/remove articles from Home, Story Details, Smart Search, or Favourites with race-condition-safe serialized `AsyncStorage` persistence and instant cross-screen synchronization.
- **Dual Theme System (Dark Mode & Light Mode)**: Preserves the approved Dark Nebula visual identity alongside an intentionally designed Light Nebula theme with WCAG AA contrast and persisted theme selection.

---

## Technology Stack

| Area | Technology | Installed Version |
|---|---|---|
| Framework | Expo + React Native | `expo ~58.1.3`, `react-native 0.88.2`, `react 19.3.0` |
| Language | TypeScript (strict mode) | `typescript ~6.0.3` |
| Navigation | React Navigation (Native Stack + Bottom Tabs) | `@react-navigation/native ^7.5.3` |
| State & API Cache | Redux Toolkit + RTK Query | `@reduxjs/toolkit ^2.16.0`, `react-redux ^9.3.1` |
| Authentication API | DummyJSON Auth API | `https://dummyjson.com` |
| Discovery API | Spaceflight News API v4 | `https://api.spaceflightnewsapi.net/v4` |
| Secure Token Storage | Expo SecureStore | `expo-secure-store ~58.0.4` |
| Persistence (Favourites & Theme) | AsyncStorage | `@react-native-async-storage/async-storage 2.2.0` |
| Icons & Media | Feather Icons (`@expo/vector-icons`), `expo-image` | `@expo/vector-icons ^15.0.2`, `expo-image ~58.0.19` |
| Animations | React Native Reanimated + Worklets | `react-native-reanimated 4.7.1` |
| Testing & Linting | Jest, `jest-expo`, React Native Testing Library, ESLint | `jest ~30.5.2`, `@testing-library/react-native ^13.3.3` |

---

## Architecture & Folder Structure

ORBIT uses a scalable, feature-based architecture while preserving the standard Expo entry point (`index.ts` → `App.tsx` → `src/app/RootApp.tsx`):

```text
ORBIT/
├── App.tsx                          # Root entry delegating to src/app/RootApp.tsx
├── index.ts                         # Expo registerRootComponent entry
├── app.json                         # Expo config (automatic UI style, config plugins)
├── assets/
│   └── backgrounds/                 # Local Dark Nebula & Light Nebula artwork
├── docs/
│   ├── DEMO_SCRIPT.md               # Timed ≤3-minute demo script
│   └── screenshots/                 # Organized real app screenshots directory
├── src/
│   ├── app/RootApp.tsx              # Providers + theme, favourites, and auth bootstrap
│   ├── components/
│   │   ├── common/                  # AppText, Button, Card, TextInputField, FilterChip,
│   │   │                            # ArticleImage, ArticleCard, FeaturedArticleCard,
│   │   │                            # AnimatedFavoriteButton, ThemeToggleButton, StateViews
│   │   └── layout/                  # NebulaBackground, ScreenContainer, OrbitHeader
│   ├── features/
│   │   ├── auth/                    # LoginScreen, RegisterScreen, authSlice
│   │   ├── home/                    # HomeScreen (featured + paginated latest feed)
│   │   ├── details/                 # StoryDetailsScreen (ID-only independent fetch)
│   │   ├── favourites/              # FavouritesScreen, favouritesSlice
│   │   └── search/                  # SmartSearchScreen (debounced search + categories)
│   ├── hooks/                       # useDebounce, useResponsiveLayout
│   ├── navigation/                  # RootNavigator, AuthNavigator, MainTabNavigator, OrbitTabBar
│   ├── services/
│   │   ├── api/                     # baseConfig, authApi, spaceNewsApi
│   │   └── storage/                 # secureTokenStorage, favouritesStorage, themeStorage
│   ├── store/                       # Redux store + typed useAppDispatch / useAppSelector
│   ├── theme/                       # tokens, darkTheme, lightTheme, themeSlice, useTheme
│   ├── types/                       # article, auth, navigation TypeScript models
│   └── utils/                       # validation, formatters, categories
├── __tests__/                       # 6 Jest + RNTL test suites (26 passing tests)
├── AI_USAGE.md                      # Transparent AI usage disclosure
└── README.md
```

---

## Authentication & DummyJSON Limitations

- **Endpoints Integrated (`src/services/api/authApi.ts`):**
  - `POST /auth/login` — authenticates and returns user details + `accessToken` and `refreshToken`.
  - `GET /auth/me` — validates stored Bearer token during app startup session restoration.
  - `POST /auth/refresh` — silently refreshes expired access tokens before falling back to logout.
  - `POST /users/add` — handles simulated user registration.
- **DummyJSON Simulated Registration Disclosure:** DummyJSON is a public mock API whose `POST /users/add` endpoint echoes a newly generated user ID (`209`) **without persisting the account on the server**. Newly registered credentials therefore cannot authenticate via `/auth/login`. ORBIT handles this transparently by displaying a clear notice on the Registration screen and redirecting to Login with a confirmation banner and a one-tap **"Use DummyJSON demo account"** helper (`emilys` / `emilyspass`).

---

## Spaceflight News API v4 Integration

- **Base URL:** `https://api.spaceflightnewsapi.net/v4/` (public REST API; no API key required).
- **Endpoints (`src/services/api/spaceNewsApi.ts`):**
  - `getArticles` (`GET /articles/?limit=15&offset=<n>&ordering=-published_at`): Powers Home Discovery with offset pagination, cache replacement on refresh (`offset === 0`), and ID deduplication on subsequent page merges (`offset > 0`).
  - `searchArticles` (`GET /articles/?search=<query>&limit=30&ordering=-published_at`): Isolated cache entry dedicated to Smart Search so searching never mutates Home pagination state.
  - `getArticleById` (`GET /articles/{id}/`): Independent fetch for Story Details with explicit 404 (`No Article matches the given query.`) and network error handling.

---

## State Management & Persistence

| Responsibility | Implementation | Storage Mechanism |
|---|---|---|
| Auth Tokens (`accessToken`, `refreshToken`) | `secureTokenStorage.ts` | **Expo SecureStore** (iOS Keychain / Android Keystore) — **never** in Redux or AsyncStorage |
| Authenticated User Profile & Session Status | `authSlice.ts` (`restoreAuthSession`, `logoutUser`) | In-memory Redux state; logout clears SecureStore and resets `authApi` + `spaceNewsApi` caches |
| API Data & Caching | `spaceNewsApi.ts`, `authApi.ts` (RTK Query) | In-memory RTK Query cache |
| Favourites | `favouritesSlice.ts` + `favouritesStorage.ts` | **AsyncStorage** (`@orbit/favourites_v1`) with a serialized promise write queue to prevent race conditions during rapid toggles |
| Theme Preference (`dark` / `light`) | `themeSlice.ts` + `themeStorage.ts` | **AsyncStorage** (`@orbit/theme_mode_v1`) hydrated automatically on startup |

---

## Navigation Structure

Managed exclusively with **React Navigation** (`src/navigation/`):

- `RootNavigator`: Shows a themed Nebula bootstrap screen while `isRestoringSession` is active, then declaratively renders either `AuthNavigator` or `MainTabNavigator`.
- `AuthNavigator` (Native Stack): `Login` ↔ `Register`.
- `MainTabNavigator` (Bottom Tabs with custom `OrbitTabBar`):
  - `HomeTab` → `HomeFeed` → `StoryDetails({ articleId })`
  - `FavouritesTab` → `FavouritesList` → `StoryDetails({ articleId })`
  - `SearchTab` → `SmartSearch` → `StoryDetails({ articleId })`

---

## Smart Search & Favourites

- **Smart Search:** Uses `useDebounce(query, 400)` with RTK Query's `currentData` (preventing stale results from appearing under a newer query). Because Spaceflight News API v4 does not expose native topic category IDs, free-text search runs **server-side** (`?search=`) while the 6 category filters (`All Stories`, `Launches`, `Mars & Planets`, `Deep Space`, `ISS & Astronauts`, `Space Technology`) filter fetched results **transparently client-side** using launch metadata and keyword matching.
- **Favourites:** Any heart toggle on Home, Story Details, Smart Search, or Favourites updates the single Redux `favourites` slice and persists sequentially via `favouritesStorage.save()`.

---

## Dark & Light Themes

Centralized tokens live in `src/theme/` (`tokens.ts`, `darkTheme.ts`, `lightTheme.ts`):
- **Dark Mode:** Deep space canvas (`#070B1B`), Dark Nebula artwork, `#11182E` / `#17264F` surfaces, `#406EF2` primary blue, `#40D6F2` cyan accents.
- **Light Mode:** Pale cosmic canvas (`#F5F7FF`), separate Light Nebula artwork, crisp `#FFFFFF` cards (`#D1D9ED` borders), `#141F3B` charcoal ink, and WCAG AA contrast refinements (`#FFFFFF` on `#406EF2` buttons, `#0E7490` cyan text links).

---

## Installation & Running Instructions

### Prerequisites
- Node.js (v20.18+ works; **Node.js 22 LTS** recommended for Expo SDK 58).
- npm (included with Node.js).
- **Expo Go** installed on an Android or iOS device (or an emulator/simulator).

### Setup & Run

```bash
# 1. Clone the repository
git clone https://github.com/umayanga-23/ORBIT-Space-Science-Discovery-App.git
cd ORBIT-Space-Science-Discovery-App

# 2. Install dependencies
npm install

# 3. Start the Expo development server
npx expo start
```

Scan the QR code in Expo Go (Android) or the Camera app (iOS), or press `a` / `i` to launch an attached emulator/simulator.

### Environment Configuration
No `.env` file or API keys are required. Both DummyJSON and Spaceflight News API v4 are publicly accessible endpoints configured in [baseConfig.ts](file:///e:/ORBIT/src/services/api/baseConfig.ts).

---

## Testing & Validation

```bash
npm run typecheck   # TypeScript strict check (tsc --noEmit)
npm run lint        # Expo ESLint check (expo lint)
npm test            # Jest + React Native Testing Library
npx expo-doctor     # Expo SDK 58 compatibility & dependency health check
```

### Verified Automated Results
- **TypeScript (`npx tsc --noEmit`):** 0 errors
- **ESLint (`npx expo lint`):** 0 errors, 0 warnings
- **Jest (`npm test`):** 6 test suites passed, **26 / 26 tests passed**
  - `__tests__/foundation.test.ts` (3 tests)
  - `__tests__/designSystem.test.tsx` (4 tests)
  - `__tests__/auth.test.tsx` (5 tests)
  - `__tests__/discovery.test.tsx` (7 tests)
  - `__tests__/smartSearch.test.tsx` (5 tests)
  - `__tests__/favourites.test.tsx` (2 tests)
- **Expo Doctor (`npx expo-doctor`):** 18 / 18 checks passed

---

## Screenshots

Real device screenshots are organized in [`docs/screenshots/`](docs/screenshots/README.md). Capture and place the 5 required Expo Go screenshots following the checklist in [`docs/screenshots/README.md`](docs/screenshots/README.md):

1. `docs/screenshots/01-login.png` — Login Screen
2. `docs/screenshots/02-home-discovery.png` — Home / Discovery Screen
3. `docs/screenshots/03-story-details.png` — Story Details Screen
4. `docs/screenshots/04-favourites.png` — Favourites Screen
5. `docs/screenshots/05-smart-search.png` — Smart Search Screen

---

## Key Technical Decisions & Known Limitations

- **React Navigation over Expo Router:** Chosen per project requirements for explicit typed stack/tab navigators and clean declarative auth-gate switching.
- **DummyJSON Mock Backend:** Registration (`/users/add`) is simulated server-side; users are transparently guided to authenticate using valid DummyJSON credentials (`emilys` / `emilyspass`).
- **SNAPI v4 Summaries:** Spaceflight News API v4 provides structured summaries rather than full publisher HTML articles; Story Details displays all available metadata and provides a verified external link to the original publisher.
- **Client-Side Category Filtering:** SNAPI v4 does not provide fixed topic category IDs; Smart Search combines server-side `search` queries with transparent client-side category filtering.
