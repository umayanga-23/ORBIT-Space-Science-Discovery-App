# ORBIT — Space & Science Discovery Mobile Application

| Field | Details |
|---|---|
| **Student Index** | `234212N` |
| **Module** | `IN3210 — Mobile Applications Development` |
| **University** | `University of Moratuwa` |
| **Repository** | https://github.com/umayanga-23/ORBIT-Space-Science-Discovery-App |

---

## Project Description

**ORBIT** is a cross-platform **Android and iOS** space and science discovery mobile application built with **Expo, React Native, and TypeScript**. It enables users to authenticate securely, browse real-time spaceflight and astronomy news from the **Spaceflight News API v4**, read full story summaries and publisher metadata, search discoveries with debounced server-side queries and topic categories, save favourite stories persistently across restarts, and switch seamlessly between Figma-aligned **Dark Mode** and **Light Mode** nebula themes.

---

## Problem Statement

Space exploration and scientific journalism are fragmented across dozens of agencies and independent news outlets (such as NASA, ESA, SpaceNews, Spaceflight Now, and Ars Technica). Mobile readers often face cluttered web pages, inconsistent reading experiences, slow search, and no unified way to bookmark discoveries across sources.

ORBIT addresses this by providing a focused, mobile-first discovery experience that:
- Aggregates live space and science news into a clean, responsive feed with infinite scrolling.
- Lets users search across tens of thousands of articles quickly without firing excessive network requests.
- Synchronizes bookmarked discoveries reliably across screens and application restarts.
- Protects user session credentials using platform-encrypted native storage rather than plain local storage.

---

## Main Features

- **Authentication (`DummyJSON` + `Expo SecureStore`)**: Login and simulated Registration screens with inline validation, user-friendly error handling, encrypted token storage in Expo SecureStore, automatic startup session restoration with silent token refresh, and complete cache/token cleanup on logout.
- **Home & Discovery (`Spaceflight News API v4`)**: Featured Story hero card, Latest Discoveries paginated feed, pull-to-refresh, infinite scrolling with ID deduplication, loading/error/retry/empty states, and graceful fallback artwork when external publisher images fail to load.
- **Story Details (ID-Only Navigation)**: Receives strictly `{ articleId: number }` via navigation parameters, independently fetches `GET /v4/articles/{id}/`, displays full available metadata and summary, provides synchronized favourite toggling, opens verified `https://` publisher articles externally, and handles 404/network errors cleanly.
- **Smart Search (Personal Assignment Twist)**: 400ms debounced server-side keyword search (`?search=`), stale-result prevention via RTK Query `currentData`, dynamic results count (`Showing X of Y stories`), 6 space & science categories (`All Stories`, `Launches`, `Mars & Planets`, `Deep Space`, `ISS & Astronauts`, `Space Technology`) using whole-word/phrase regex matching, clear search button, and empty-state recovery.
- **Favourites & Synchronization**: Add/remove favourites from Home, Story Details, Smart Search, or the Favourites tab with a race-condition-safe serialized `AsyncStorage` write queue and instant synchronization across screens.
- **Dark & Light Nebula Themes**: Preserves the approved Figma Dark Nebula identity alongside a purpose-built Light Nebula theme with WCAG AA contrast refinements and persisted theme preference.
- **Polish & Accessibility**: React Native Reanimated v4 micro-interactions (respecting OS Reduced Motion), `48dp` minimum touch targets, responsive tablet/phone layouts, and cross-platform VoiceOver/TalkBack accessibility announcements.

---

## Technology Stack & Verified Versions

All versions below are verified directly against [`package.json`](package.json) and [`tsconfig.json`](tsconfig.json):

| Area | Technology | Verified Version |
|---|---|---|
| Framework | Expo + React Native + React | `expo ~58.1.3`, `react-native 0.88.2`, `react 19.3.0` |
| Language | TypeScript (`"strict": true`) | `typescript ~6.0.3` |
| Navigation | React Navigation (Native Stack + Bottom Tabs) | `@react-navigation/native ^7.5.3`, `@react-navigation/native-stack ^7.21.2`, `@react-navigation/bottom-tabs ^7.22.1` |
| State & API Cache | Redux Toolkit + RTK Query | `@reduxjs/toolkit ^2.16.0`, `react-redux ^9.3.1` |
| Authentication API | DummyJSON Auth API | `https://dummyjson.com/` |
| Discovery API | Spaceflight News API v4 | `https://api.spaceflightnewsapi.net/v4/` |
| Secure Token Storage | Expo SecureStore | `expo-secure-store ~58.0.4` |
| Local Persistence | AsyncStorage | `@react-native-async-storage/async-storage 2.2.0` |
| Icons, Images & Gradients | Feather Icons (`@expo/vector-icons`), `expo-image`, `expo-linear-gradient` | `@expo/vector-icons ^15.0.2`, `expo-image ~58.0.19`, `expo-linear-gradient ~58.0.4` |
| Animations | React Native Reanimated + Worklets | `react-native-reanimated 4.7.1`, `react-native-worklets` |
| Testing & Linting | Jest, `jest-expo`, React Native Testing Library, ESLint | `jest ~30.5.2`, `jest-expo ~58.0.16`, `@testing-library/react-native ^13.3.3`, `eslint ^9.39.5` |

---

## Screenshots

Real application screenshots captured directly on **Android Expo Go** (covering both Dark Nebula and Light Nebula themes):

### Core Screens (Dark Mode)

| Login | Home & Discovery | Story Details |
| :---: | :---: | :---: |
| ![Login Screen](docs/screenshots/01-login.jpg) | ![Home & Discovery Screen](docs/screenshots/02-home-discovery.jpg) | ![Story Details Screen](docs/screenshots/03-story-details.jpg) |

| Favourites | Smart Search | Registration |
| :---: | :---: | :---: |
| ![Favourites Screen](docs/screenshots/04-favourites.jpg) | ![Smart Search Screen](docs/screenshots/05-smart-search.jpg) | ![Registration Screen](docs/screenshots/06-register.jpg) |

### Light Nebula Theme

| Home & Discovery (Light) | Smart Search (Light) | Favourites (Light) |
| :---: | :---: | :---: |
| ![Home Light Mode](docs/screenshots/07-home-light-mode.jpg) | ![Smart Search Light Mode](docs/screenshots/08-smart-search-light-mode.jpg) | ![Favourites Light Mode](docs/screenshots/09-favourites-light-mode.jpg) |

---

## Application Architecture & Folder Structure

ORBIT follows a scalable, feature-based architecture while preserving the standard Expo entry point (`index.ts` → `App.tsx` → `src/app/RootApp.tsx`):

```text
ORBIT/
├── App.tsx                          # Root entry delegating to src/app/RootApp.tsx
├── index.ts                         # Expo registerRootComponent entry
├── app.json                         # Expo config (automatic UI style, config plugins)
├── assets/
│   ├── backgrounds/                 # Local Dark Nebula & Light Nebula artwork
│   ├── orbit-logo.jpg               # Custom ORBIT header brand logo
│   └── login-planet.jpg             # Login screen floating Saturn showcase artwork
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

### Navigation Architecture (`src/navigation/`)
Managed exclusively with **React Navigation** (no Expo Router):
- **`RootNavigator`**: Displays a themed Nebula bootstrap gate while `isRestoringSession` is active, then declaratively switches between `AuthNavigator` and `MainTabNavigator`.
- **`AuthNavigator`** (Native Stack): `Login` ↔ `Register`.
- **`MainTabNavigator`** (Bottom Tabs with custom `OrbitTabBar`):
  - `HomeTab` → `HomeFeed` → `StoryDetails({ articleId })`
  - `FavouritesTab` → `FavouritesList` → `StoryDetails({ articleId })`
  - `SearchTab` → `SmartSearch` → `StoryDetails({ articleId })`

---

## State Management — Redux Toolkit & RTK Query

ORBIT separates authentication, favourites, theme preferences, and remote API caches in [`src/store/store.ts`](src/store/store.ts):

| Slice / API | File | Responsibility & Persistence |
|---|---|---|
| `auth` | [`src/features/auth/authSlice.ts`](src/features/auth/authSlice.ts) | Holds sanitized user profile (`AuthUser`), `isAuthenticated`, and `isRestoringSession`. Never stores raw tokens in Redux or AsyncStorage. `logoutUser` clears SecureStore and resets `authApi` + `spaceNewsApi` caches. |
| `favourites` | [`src/features/favourites/favouritesSlice.ts`](src/features/favourites/favouritesSlice.ts) | Single source of truth for bookmarked `ArticleSummary` items across Home, Details, Search, and Favourites. Persisted via [`src/services/storage/favouritesStorage.ts`](src/services/storage/favouritesStorage.ts) using a serialized promise write queue to prevent race conditions during rapid toggles. |
| `theme` | [`src/theme/themeSlice.ts`](src/theme/themeSlice.ts) | Manages `dark` / `light` mode and persists changes to `AsyncStorage` (`@orbit/theme_mode_v1`) via [`src/services/storage/themeStorage.ts`](src/services/storage/themeStorage.ts). |
| `authApi` | [`src/services/api/authApi.ts`](src/services/api/authApi.ts) | RTK Query mutations/queries for DummyJSON login, simulated registration, `/auth/me`, and `/auth/refresh`. |
| `spaceNewsApi` | [`src/services/api/spaceNewsApi.ts`](src/services/api/spaceNewsApi.ts) | RTK Query endpoints for paginated Home feed (`getArticles`), isolated Smart Search (`searchArticles`), and independent Story Details (`getArticleById`). |

---

## API Integration

All base URLs are centralized in [`src/services/api/baseConfig.ts`](src/services/api/baseConfig.ts). No API keys or `.env` files are required.

### 1. DummyJSON Authentication (`https://dummyjson.com/`)
- `POST /auth/login` — authenticates credentials and returns user profile + `accessToken` & `refreshToken`.
- `GET /auth/me` — validates the stored Bearer token during app startup (`restoreAuthSession`).
- `POST /auth/refresh` — silently refreshes expired access tokens before falling back to logout.
- `POST /users/add` — simulates user registration. Because DummyJSON is a public mock API, `/users/add` echoes a generated ID (`209`) **without persisting the new account on the server**. ORBIT discloses this transparently on the Registration screen and redirects to Login with a confirmation notice and a one-tap **"Use DummyJSON demo account"** helper (`emilys` / `emilyspass`).

### 2. Spaceflight News API v4 (`https://api.spaceflightnewsapi.net/v4/`)
- `GET /articles/?limit=15&offset=<n>&ordering=-published_at` — Home Discovery feed with offset pagination.
- `GET /articles/?search=<query>&limit=30&ordering=-published_at` — Server-side full-text search for Smart Search, stored in an isolated RTK Query cache entry.
- `GET /articles/{id}/` — Independent Story Details lookup triggered strictly by `{ articleId: number }`, with dedicated 404 (`No Article matches the given query.`) and network error handling.

---

## Infinite Scroll Implementation

Infinite scrolling on the Home Discovery feed is implemented across [`src/services/api/spaceNewsApi.ts`](src/services/api/spaceNewsApi.ts) and [`src/features/home/HomeScreen.tsx`](src/features/home/HomeScreen.tsx):

1. **Offset Pagination:** `HomeScreen` tracks `offset` (starting at `0`) and requests `API_CONFIG.DEFAULT_PAGE_SIZE` (`15`) articles ordered by `-published_at`.
2. **Cache Key & Safe Merging:** `getArticles` sets `serializeQueryArgs: ({ endpointName }) => endpointName` so paginated pages accumulate into a single Home feed cache entry:
   - When `offset === 0` (initial load or pull-to-refresh), `merge` **replaces** `currentCache.results` completely with fresh articles.
   - When `offset > 0` (scroll pagination), `merge` **deduplicates** incoming articles by `id` (`Set`) before appending, preventing duplicate `FlatList` keys if new articles are published mid-scroll.
3. **Scroll Trigger & Guardrails:** `FlatList` uses `onEndReached={handleLoadMore}` and `onEndReachedThreshold={0.4}`. `handleLoadMore` increments `offset` by `15` only when `Boolean(data?.next)` is true and neither `isFetching` nor `isLoading` is active.
4. **Pull-to-Refresh & Footer Feedback:** `RefreshControl` resets `offset` to `0` (or calls `refetch()`), while `ListFooterComponent` renders an activity indicator while subsequent pages load.

---

## Key Technical Decisions

1. **React Navigation instead of Expo Router:**  
   Chosen to match the project specification and provide explicit, strictly typed navigator contracts (`AuthStackParamList`, `MainTabParamList`, `HomeStackParamList`, `SearchStackParamList`, `FavouritesStackParamList`) alongside a clean declarative authentication gate in `RootNavigator` without mixing routing paradigms.
2. **Expo SecureStore Exclusively for Auth Tokens (vs. AsyncStorage):**  
   `accessToken` and `refreshToken` are persisted solely in `expo-secure-store` (backed by iOS Keychain and Android Keystore) via [`src/services/storage/secureTokenStorage.ts`](src/services/storage/secureTokenStorage.ts). Non-sensitive data (favourites and theme mode) uses `AsyncStorage`, and `logoutUser` deletes tokens from SecureStore while clearing RTK Query caches.
3. **Redux Toolkit + RTK Query with Isolated Search & Paginated Feed Caches:**  
   Centralizing server state in RTK Query eliminates manual loading/error/cache boilerplate. Keeping `searchArticles` separate from `getArticles` prevents search queries from mutating Home pagination, and reading `currentData` in `SmartSearchScreen` guarantees stale results from an older query are never displayed under a newer search term.
4. **Transparent Client-Side Category Filtering with Whole-Word Regexes:**  
   Spaceflight News API v4 supports server-side `search` but does not expose native topic category IDs. Smart Search therefore combines real server-side full-text search with transparent client-side category filtering ([`src/utils/categories.ts`](src/utils/categories.ts)) using pre-compiled whole-word and multi-word regular expressions (preventing substring false positives such as `"mission"` matching `ISS`, `"said"` matching `AI`, or `"Starship"` matching `star`).
5. **Race-Condition-Safe Serialized Favourites Persistence:**  
   `togglePersistedFavourite` synchronously updates Redux first, reads the latest canonical `items` array, and chains `AsyncStorage.setItem` onto a sequential promise queue in [`src/services/storage/favouritesStorage.ts`](src/services/storage/favouritesStorage.ts), ensuring rapid heart taps never persist outdated snapshots.

---

## Installation & Setup Instructions

### Prerequisites
- **Node.js:** v20.18+ works (Node.js **22 LTS** recommended for Expo SDK 58).
- **npm:** Included with Node.js.
- **Expo Go:** Installed on an Android or iOS device (or a local emulator/simulator).

### Setup

```bash
# 1. Clone the repository
git clone https://github.com/umayanga-23/ORBIT-Space-Science-Discovery-App.git
cd ORBIT-Space-Science-Discovery-App

# 2. Install dependencies
npm install
```

No `.env` configuration or API keys are required.

---

## How to Run the Application

```bash
# Start the Expo development server (use -c to clear Metro cache if needed)
npx expo start

# Platform shortcuts (defined in package.json)
npm run android
npm run ios
npm run web
```

Scan the QR code with **Expo Go** (Android) or the Camera app (iOS). On the Login screen, tap **"Use DummyJSON demo account"** (`emilys` / `emilyspass`) and press **Sign in**.

---

## How to Run Automated Tests & Validation

All commands are defined in [`package.json`](package.json):

```bash
npm test            # Run Jest + React Native Testing Library suites
npm run typecheck   # TypeScript strict typecheck (tsc --noEmit)
npm run lint        # Expo ESLint validation (expo lint)
npx expo-doctor     # Expo SDK 58 dependency & configuration health check
```

### Latest Verified Automated Results
- **Jest (`npm test`):** **6 / 6 test suites passed, 26 / 26 tests passed** (0 console errors or `act` warnings)
  - [`__tests__/foundation.test.ts`](__tests__/foundation.test.ts) — 3 tests (theme toggle, favourite toggle, logout SecureStore cleanup)
  - [`__tests__/designSystem.test.tsx`](__tests__/designSystem.test.tsx) — 4 tests (theme persistence & restart hydration, Button, TextInputField, FilterChip)
  - [`__tests__/auth.test.tsx`](__tests__/auth.test.tsx) — 5 tests (login/register validation, LoginScreen interaction, SecureStore session restore & logout)
  - [`__tests__/discovery.test.tsx`](__tests__/discovery.test.tsx) — 7 tests (rapid favourite concurrency, image fallback, categories, Home load/nav/error-retry, StoryDetails 404 & full render)
  - [`__tests__/smartSearch.test.tsx`](__tests__/smartSearch.test.tsx) — 5 tests (false-positive regex regression, legitimate category matches, dynamic `Showing X of Y` count, stale-result hiding, zero-results state)
  - [`__tests__/favourites.test.tsx`](__tests__/favourites.test.tsx) — 2 tests (empty state navigation, saved list + unsave AsyncStorage sync)
- **TypeScript (`npx tsc --noEmit`):** 0 errors
- **ESLint (`npx expo lint`):** 0 errors, 0 warnings
- **Expo Doctor (`npx expo-doctor`):** 18 / 18 checks passed

---

## Demo Video

> **TODO — Demo Video Link Pending:**  
> Add the final ≤3-minute demonstration video link here once recorded (e.g., YouTube Unlisted / Google Drive link).  
> A complete 2m 45s timed walkthrough script is ready at [`docs/DEMO_SCRIPT.md`](docs/DEMO_SCRIPT.md).

---

## AI Usage Disclosure

See [`AI_USAGE.md`](AI_USAGE.md) for a complete, transparent record of how AI tools assisted during development, developer review decisions, and verification boundaries.
