# Changelog

## 2.0.0

### Added

- Deals in the popup: open LootScout on a game page to see its Game Details, with Home, Game Details and Quick Settings tabs
- Support for Fanatical, Green Man Gaming, Humble Bundle and GamersGate: the popup compares the store's price with the current best deal and the historical low
- Steam store search to find the Steam game on Humble Bundle and GamersGate, which don't show it on the page
- Clear error messages when a game page can't be read, the game isn't sold as a Steam key, it can't be matched to a Steam game, or it's a Steam bundle or package
- View Steam Page button in the popup on stores other than Steam
- Supported store tiles on the popup's Home page, in each store's brand color
- Setting to turn off the deal panel on Steam pages
- Badge on the toolbar icon when LootScout is missing permission to access Steam
- Supported Stores section and a "Which stores does LootScout work on?" answer on the About page
- Custom title font for the LootScout name
- Keyboard focus outlines, larger click targets on small controls, text that scales with your browser's font size, screen reader labels and save announcements in settings, and accessible rarity tooltips on Steam pages
- Respects the reduced motion setting for glow, shimmer and loading animations

### Updated

- Redesigned popup: compact layout that fits without scrolling, new navigation and header, square cards and buttons, softer gold accents and a blue game title
- Redesigned About page and new theme colors across the extension
- Store region now comes from your Steam store region on every lookup unless you pick a country, and a US region is no longer replaced by your browser language
- "View Deals" is now "View All Deals" in the popup and the Steam panel
- Settings show modifier errors under the affected row, collapsed sections no longer block saving, and rows stack on narrow screens
- The Steam panel's missing permission message is reworded and better spaced, and its Try Again button is right-aligned
- Steam panel styles no longer affect the rest of the Steam page
- Steam permission request now covers both Steam's store and Steam's API
- Extension description, README and About page updated for multi-store support, including what data is sent when matching a game on Steam

### Fixed

- Duplicate View Deals button in the Steam panel
- GG.deals links only open when they point to gg.deals over https
- The cache cleanup timer no longer restarts every time the browser wakes the extension

### Removed

- Quick Steam store button in the popup, replaced by the supported store tiles

### Under the Hood

- Versioned storage migrations, tracked by a schema version
- Cache entries carry their own lifetime, and matched Steam game IDs are cached for a day
- Storybook stories for every popup screen and the Steam panel (`make storybook`)
- New tests for store detection, Steam search matching, settings and region detection, migrations, the cache and its cleanup alarm, deal summaries and GG.deals link checks
- Runtime type checks shared across API responses and site data, with type casts removed
- TypeScript 5.9
