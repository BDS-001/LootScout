# Permission Justifications

Why LootScout needs each permission in [src/manifest.json](src/manifest.json). The **Justification** lines are written to paste into the Chrome Web Store and Firefox Add-ons review forms.

## Permissions

### `storage`

- **Reason:** Saves the user's settings (region, optional GG.deals API key, rarity modifiers) and caches API responses for 30 minutes so repeat visits to a game page don't refetch. Also stores the storage schema version used by [src/lib/migrations/](src/lib/migrations/).
- **Used in:** [src/lib/services/StorageService.ts](src/lib/services/StorageService.ts), [src/lib/services/SettingsService.ts](src/lib/services/SettingsService.ts), [src/lib/services/CacheService.ts](src/lib/services/CacheService.ts)
- **Justification:** Stores the user's LootScout settings and a short-lived cache of game price and review data locally in the browser. Nothing is synced or sent elsewhere.

### `cookies`

- **Reason:** Reads Steam's `steamCountry` cookie to detect the user's Steam store region, so prices are fetched in the right currency. Falls back to the browser language if the cookie is missing. Only read, never written.
- **Used in:** [src/lib/services/SettingsService.ts](src/lib/services/SettingsService.ts) (`detectRegion`)
- **Justification:** Reads only the `steamCountry` cookie on store.steampowered.com to detect the user's Steam store region, so prices and deals are shown in the correct currency. No cookies are written, modified, or sent anywhere.

### `alarms`

- **Reason:** Schedules a cleanup every 2 hours that removes expired cache entries from storage, so the cache doesn't grow without limit.
- **Used in:** [src/background/AlarmHandler.ts](src/background/AlarmHandler.ts)
- **Justification:** Runs a periodic background task that deletes expired cached price data from local storage.

### `activeTab`

- **Reason:** When the user opens the popup on a supported store other than Steam (currently Fanatical), grants temporary access to that one tab, so the popup can read its URL and look up the product. Access ends when the tab navigates or closes.
- **Used in:** [src/popup/hooks/useActiveGame.ts](src/popup/hooks/useActiveGame.ts), [src/popup/sites/fanatical.ts](src/popup/sites/fanatical.ts)
- **Justification:** Only when the user clicks the LootScout toolbar button, reads the current store page's address and product details so LootScout can show deals for the game being viewed. No access to other tabs or sites.

### `scripting`

- **Reason:** Runs a small function in the active Fanatical tab that requests the product's details from Fanatical's own site (the same request the page makes) and returns the Steam app ID and prices to the popup. Only runs on the tab granted by `activeTab`.
- **Used in:** [src/popup/sites/fanatical.ts](src/popup/sites/fanatical.ts)
- **Justification:** After the user opens the LootScout popup on a supported store page, reads that page's product details to find the matching Steam game and its price, so LootScout can compare it with other deals. Nothing is changed on the page.

## Host permissions

The two Steam origins are also listed in [src/lib/constants/steamOrigins.ts](src/lib/constants/steamOrigins.ts). Browsers that let users withhold host access (Firefox, and Chrome's site access settings) show a badge, and the popup asks for access with `permissions.request()`.

### `https://store.steampowered.com/*`

- **Reason:** Runs the content script that adds the LootScout panel to Steam game pages (`/app/*` only), and calls the Steam store `appdetails` API for the game's price and release date in the user's region. Also lets the extension read the `steamCountry` cookie for this site.
- **Used in:** the manifest `content_scripts` entry, [src/lib/api/SteamStoreApi.ts](src/lib/api/SteamStoreApi.ts)
- **Justification:** Shows deal and rarity information on Steam game pages, and fetches the game's current Steam price from Steam's store API to compare it against other stores.

### `https://api.steampowered.com/*`

- **Reason:** Calls Steam's public `GetAppReviews` API for the game's review score and the average playtime of reviewers, which feed into the rarity rating.
- **Used in:** [src/lib/api/SteamReviewsApi.ts](src/lib/api/SteamReviewsApi.ts)
- **Justification:** Fetches the game's public review summary and reviewers' playtime from Steam's Web API to calculate the deal rating shown to the user.

### `https://api.gg.deals/*`

- **Reason:** Fetches current and historical-low prices from other stores through the GG.deals API when the user has entered their own API key. Without a key, requests go through the LootScout proxy (`VITE_PROXY_URL`), which needs no host permission.
- **Used in:** [src/lib/api/GgDealsApi.ts](src/lib/api/GgDealsApi.ts)
- **Justification:** Fetches price comparisons from GG.deals using the user's own API key, so the extension can show whether a better deal exists outside Steam.

## Not requested

- **`activeTab` / `tabs`:** not needed. The extension never reads tab contents or URLs, and opening its own pages with `tabs.create` needs no permission.
- **`scripting`:** not needed. The content script is declared in the manifest.
