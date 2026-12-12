# ORBIT — 3-Minute Demo Video Script (≤ 180 Seconds)

**Target Duration:** 2 minutes 45 seconds (15-second safety buffer under the 3-minute limit).  
**Setup Before Recording:**
- Run `npx expo start` and open ORBIT in **Expo Go** on your device/emulator.
- Start logged out in **Dark Mode** so the demo shows the full user journey from Login to Logout.

---

## Timed Walkthrough

| Time | Duration | Section | On-Screen Action & Talking Points |
|---|---|---|---|
| **0:00 – 0:20** | 20s | **Intro & Login** | Show the **Login** screen (Dark Nebula background + animated orbital emblem). Briefly mention: *"ORBIT is a space & science discovery app built with Expo, React Native, TypeScript, Redux Toolkit, and RTK Query."* Tap **"Create account"** briefly to show registration validation & DummyJSON's simulated `/users/add` notice, return to Login, tap **"Use DummyJSON demo account"**, and tap **"Sign in"**. |
| **0:20 – 0:50** | 30s | **Home & Discovery** | Land on **Home & Discovery**. Highlight the **Featured Story** hero card and **Latest Discoveries** feed powered live by **Spaceflight News API v4**. Pull down to demonstrate **pull-to-refresh**, then scroll down to trigger **offset pagination**. Tap the heart icon on one card to show the Reanimated spring bounce. |
| **0:50 – 1:15** | 25s | **Story Details** | Tap a discovery card to open **Story Details**. Mention: *"Navigation passes only the `articleId`, and Story Details independently fetches `/v4/articles/{id}/` via RTK Query."* Show the hero image, metadata, summary, toggle **Save to favourites**, and point out the **Read full article** external publisher link. |
| **1:15 – 1:35** | 20s | **Favourites & Sync** | Switch to the **Saved** tab. Confirm the articles saved from Home and Details appear immediately and stay synchronized. Explain: *"Favourites persist across app restarts in AsyncStorage using a serialized write queue."* Tap a heart to unsave one item cleanly. |
| **1:35 – 2:05** | 30s | **Smart Search Twist** | Switch to the **Search** tab. Type `Mars` (point out the **400ms debounced** server-side query and stale-result protection). Tap category chips (**Mars & Planets**, then **Launches**) to show transparent client-side category filtering and live results count. Tap **×** to clear search cleanly. |
| **2:05 – 2:25** | 20s | **Dark & Light Themes** | Tap the sun/moon **Theme Toggle** button in the header to switch from **Dark Nebula** to the intentionally designed **Light Nebula** theme. Navigate briefly between tabs to show consistent theming and mention that theme choice persists in AsyncStorage. |
| **2:25 – 2:45** | 20s | **Technical Wrap-Up & Logout** | Return to Home and tap **Sign out**. Briefly summarize architecture: *"Auth tokens are stored exclusively in Expo SecureStore—never AsyncStorage—restored automatically on launch, and cleared along with RTK Query caches on logout. All 26 Jest & React Native Testing Library tests, TypeScript, ESLint, and Expo Doctor checks pass."* |

---

## Recording Tips
- Keep screen recording at portrait mobile resolution (1080×1920 or similar) with clean narration.
- Avoid pausing on empty transitions—pre-check your internet connection so DummyJSON and Spaceflight News API v4 respond smoothly.
