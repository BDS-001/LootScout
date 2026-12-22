# Permission Justifications

Why LootScout needs each permission in [src/manifest.json](src/manifest.json). The **Justification** lines are written to paste into the Chrome Web Store and Firefox Add-ons review forms.

## Permissions

### `storage`

- **Reason:** Saves the user's settings (region, optional GG.deals API key, rarity modifiers, and whether the deal panel shows on store pages). Caches game price and review data for 30 minutes so repeat visits don't refetch, and caches the Steam app ID matched to a game title for a day. Also stores the storage schema version used by [src/lib/migrations/](src/lib/migrations/).
- **Used in:** [src/lib/services/StorageService.ts](src/lib/services/StorageService.ts), [src/lib/services/SettingsService.ts](src/lib/services/SettingsService.ts), [src/lib/services/CacheService.ts](src/lib/services/CacheService.ts), [src/lib/sites/matchSteamApp.ts](src/lib/sites/matchSteamApp.ts)
- **Justification:** Stores the user's LootScout settings and a short-lived cache of game price, review and Steam app ID data locally in the browser. Nothing is synced or sent elsewhere.

### `cookies`

- **Reason:** Reads Steam's `steamCountry` cookie to detect the user's Steam store region, so prices are fetched in the right currency. Falls back to the browser language if the cookie is missing. Only read, never written.
- **Used in:** [src/lib/services/SettingsService.ts](src/lib/services/SettingsService.ts) (`detectRegion`)
- **Justification:** Reads only the `steamCountry` cookie on store.steampowered.com to detect the user's Steam store region, so prices and deals are shown in the correct currency. No cookies are written, modified, or sent anywhere.

### `alarms`

- **Reason:** Schedules a cleanup every 2 hours that removes expired cache entries from storage, so the cache doesn't grow without limit.
- **Used in:** [src/background/AlarmHandler.ts](src/background/AlarmHandler.ts)
- **Justification:** Runs a periodic background task that deletes expired cached price data from local storage.

### `activeTab`

- **Reason:** When the user opens the popup, grants temporary access to the current tab only, so the popup can read its address and, on a supported store (Fanatical, Green Man Gaming, Humble Bundle, GamersGate), read the product shown. Access ends when the tab navigates or closes. This replaces permanent access to those stores' sites.
- **Used in:** [src/popup/hooks/useActiveGame.ts](src/popup/hooks/useActiveGame.ts), [src/lib/sites/detectGame.ts](src/lib/sites/detectGame.ts), [src/lib/sites/supportedSites/](src/lib/sites/supportedSites/)
- **Justification:** Only when the user clicks the LootScout toolbar button, reads the current store page's address and product details so LootScout can show deals for the game being viewed. No access to other tabs or sites.

### `scripting`

- **Reason:** Runs a small function in the tab granted by `activeTab` to read the product shown on a supported store, and returns it to the popup:
  - **Fanatical:** requests the product's details from Fanatical's own site (the same request the page makes) for the Steam app ID and prices.
  - **Green Man Gaming:** reads the game data already on the page for the Steam app ID and prices.
  - **Humble Bundle:** requests the current page again from Humble Bundle's own site and reads the product's title, platform and prices.
  - **GamersGate:** reads the product's title, price and activation type from the page.
- **Used in:** [src/lib/sites/supportedSites/fanatical.ts](src/lib/sites/supportedSites/fanatical.ts), [greenManGaming.ts](src/lib/sites/supportedSites/greenManGaming.ts), [humbleBundle.ts](src/lib/sites/supportedSites/humbleBundle.ts), [gamersGate.ts](src/lib/sites/supportedSites/gamersGate.ts)
- **Justification:** After the user opens the LootScout popup on a supported store page, reads that page's product details to find the matching Steam game and its price, so LootScout can compare it with other deals. Nothing is changed on the page.

## Host permissions

The two Steam origins are also listed in [src/lib/constants/steamOrigins.ts](src/lib/constants/steamOrigins.ts). Browsers that let users withhold host access (Firefox, and Chrome's site access settings) show a badge on the toolbar icon, and the popup asks for access with `permissions.request()`.

### `https://store.steampowered.com/*`

- **Reason:**
  - Runs the content script that adds the LootScout panel to Steam game pages (`/app/*` only), unless the user turns it off in settings.
  - Calls the Steam store `appdetails` API for the game's price and release date in the user's region.
  - On Humble Bundle and GamersGate, which don't show the Steam app ID, calls the Steam store search API with the game's title to find it.
  - Lets the extension read the `steamCountry` cookie for this site.
- **Used in:** the manifest `content_scripts` entry, [src/lib/api/SteamStoreApi.ts](src/lib/api/SteamStoreApi.ts), [src/lib/api/SteamSearchApi.ts](src/lib/api/SteamSearchApi.ts)
- **Justification:** Shows deal and rarity information on Steam game pages, fetches the game's current Steam price from Steam's store API, and looks up a game's Steam app ID by its title when a store page doesn't include it.

### `https://api.steampowered.com/*`

- **Reason:** Calls Steam's public `GetAppReviews` API for the game's review score and the average playtime of reviewers, which feed into the rarity rating.
- **Used in:** [src/lib/api/SteamReviewsApi.ts](src/lib/api/SteamReviewsApi.ts)
- **Justification:** Fetches the game's public review summary and reviewers' playtime from Steam's Web API to calculate the deal rating shown to the user.

### `https://api.gg.deals/*`

- **Reason:** Fetches current and historical-low prices from other stores through the GG.deals API when the user has entered their own API key. Without a key, requests go through the LootScout proxy (`VITE_PROXY_URL`), which needs no host permission.
- **Used in:** [src/lib/api/GgDealsApi.ts](src/lib/api/GgDealsApi.ts)
- **Justification:** Fetches price comparisons from GG.deals using the user's own API key, so the extension can show whether a better deal exists outside Steam.

## Data collection (Firefox)

Declared in `browser_specific_settings.gecko.data_collection_permissions` in [src/manifest.json](src/manifest.json). All three types are `required`, because LootScout can't look up prices without them. Firefox shows them in the install dialog. Nothing is collected for analytics, and no personal information is sent.

### `browsingActivity`

- **What's sent:** the Steam app ID of the game page the user is viewing, on Steam or a supported store.
- **Sent to:** the Steam store and Web APIs, and GG.deals (directly with the user's own API key, otherwise through the LootScout proxy).
- **Why:** to fetch the game's Steam price, reviews, and current and historical-low deals.

### `websiteContent`

- **What's sent:** the game's title, read from the product page on Humble Bundle and GamersGate.
- **Sent to:** the Steam store search API.
- **Why:** these stores don't show the Steam app ID, so LootScout finds it by matching the title. Only sent when the user opens the popup on those stores.

### `locationInfo`

- **What's sent:** the user's store region as a country code (for example, `ca`), from Steam's `steamCountry` cookie, the user's chosen country, or the browser language.
- **Sent to:** the Steam store APIs and GG.deals (directly or through the LootScout proxy).
- **Why:** so prices and deals are shown in the user's currency.

## Not requested

- **`tabs`:** not needed. The popup reads the current tab's address through `activeTab`, and opening the extension's own pages with `tabs.create` needs no permission.
- **Host access to Fanatical, Green Man Gaming, Humble Bundle and GamersGate:** not needed. These stores are only read when the user opens the popup on them, through `activeTab` and `scripting`.
