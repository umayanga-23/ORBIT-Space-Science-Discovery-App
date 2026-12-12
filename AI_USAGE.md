# AI Usage Disclosure — ORBIT Mobile Application

This document provides a transparent record of how AI tools were used during the engineering and development of the **ORBIT** mobile application, what decisions remained under human developer review, and how all outputs were verified.

---

## 1. AI Tools Used

- **Antigravity (AI Coding Assistant):** Used inside the local workspace (`e:\ORBIT`) across a structured, developer-gated phased workflow (Phases 0–8).
- **Figma MCP Integration:** Used read-only during Phases 2–4 to inspect the developer's existing ORBIT Figma design file (`1QciWxAwd83U6OaIgSc1cY`) and export the approved Dark Nebula and Light Nebula background assets locally.

---

## 2. Development Activities Involving AI Assistance

AI assistance was used under explicit phase-by-phase developer approval for:

1. **Phase 0 — Project Audit & Architecture:** Inspecting the initial Expo SDK 58 template, identifying the `AGENTS.md` Expo Router vs. React Navigation conflict, and drafting the phased architecture plan.
2. **Phase 1 — Foundation:** Scaffolding the feature-based `src/` structure, TypeScript models, Redux Toolkit store, React Navigation shells, `expo-secure-store` / `AsyncStorage` wrappers, ESLint, and Jest setup.
3. **Phase 2 — Design System:** Extracting exact Dark Mode and Light Mode tokens from the developer's Figma file, implementing `NebulaBackground`, `ScreenContainer`, `OrbitHeader`, reusable UI primitives, and persisted theme switching.
4. **Phase 3 — Authentication:** Verifying DummyJSON endpoints live, implementing `LoginScreen`, `RegisterScreen`, validation utilities, SecureStore token persistence, `restoreAuthSession` with refresh fallback, and `logoutUser` cache cleanup.
5. **Phase 4 (including Phases 5 & 6) — Discovery, Details, Smart Search & Favourites:** Verifying Spaceflight News API v4 live, implementing RTK Query pagination & isolated search caching, `HomeScreen`, `StoryDetailsScreen`, `SmartSearchScreen` (debounced search + transparent client-side categories), and race-condition-safe serialized `FavouritesScreen` persistence.
6. **Phase 7 — Polish & Testing:** Integrating React Native Reanimated v4 micro-interactions (respecting Reduced Motion), cross-platform accessibility announcements, responsive tablet/compact-phone sizing, targeted `React.memo` / `FlatList` optimizations, and expanding the Jest + RNTL test suite to 26 passing tests.
7. **Phase 8 — Final Delivery:** Drafting `README.md`, `AI_USAGE.md`, the screenshot capture checklist, the ≤3-minute demo script, and the assignment compliance audit.

---

## 3. Developer Review, Decisions & Corrections

The project owner retained final architectural and implementation authority at every phase gate, including:

- Resolving the navigation conflict in favor of **React Navigation** over Expo Router and requiring `AGENTS.md` to be updated accordingly.
- Enforcing transparent handling of DummyJSON's simulated `/users/add` registration limitation rather than pretending new accounts persist server-side.
- Requiring live verification of both DummyJSON and Spaceflight News API v4 responses before writing feature code.
- Requiring strict token isolation in **Expo SecureStore** (never in AsyncStorage or Redux persistence) and complete cache clearing on logout.
- Merging Smart Search and Favourites into the approved Phase 4 scope while adding explicit requirements for race-condition-safe `AsyncStorage` writes, stale-search prevention, and ORBIT image fallbacks.
- Requiring Reduced Motion support, iOS VoiceOver + Android TalkBack accessibility consideration, and dead-code verification before deleting unused files.

---

## 4. Inspection, Automated Testing & Manual Verification

### Automated Checks Executed
Every phase was gated by:
- `npx tsc --noEmit` (TypeScript strict typechecking — 0 errors)
- `npx expo lint` (ESLint — 0 errors, 0 warnings)
- `npm test` (Jest + React Native Testing Library — 6 suites, 26 passing tests)
- `npx expo-doctor` (Expo SDK 58 dependency and config validation — 18/18 checks passed)

### Manual Developer Verification
- **Expo Go Runtime Testing:** Executed manually by the developer on a physical/local device via `npx expo start` (AI had no attached iOS Simulator or Android Emulator in the Windows CLI environment).
- **Visual Review Against Figma:** Reviewed by the developer across Dark Mode and Light Mode on Expo Go.
- **Screenshots, Git Commits & Demo Recording:** Performed manually by the developer using real Expo Go output.

---

## 5. Known Limitations

- AI-generated tests run in Jest with mocked native modules (`expo-secure-store`, `@react-native-async-storage/async-storage`, `expo-image`, `react-native-reanimated`), which validate logic and component behavior but do not replace physical device testing on Expo Go.
- AI could not capture live Expo Go screenshots or record the final demonstration video; those deliverables are completed manually by the developer.
