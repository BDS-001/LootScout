import { beforeEach, describe, expect, it, vi } from 'vitest';

const { findSteamAppId, getCacheItemWithExpiry, setCacheItem } = vi.hoisted(() => ({
	findSteamAppId: vi.fn(),
	getCacheItemWithExpiry: vi.fn(),
	setCacheItem: vi.fn(),
}));

vi.mock('webextension-polyfill', () => ({ default: {} }));
vi.mock('../api/SteamSearchApi', async (importOriginal) => ({
	...(await importOriginal<typeof import('../api/SteamSearchApi')>()),
	findSteamAppId,
}));
vi.mock('../services/CacheService', () => ({ getCacheItemWithExpiry, setCacheItem }));
vi.mock('../services/SettingsService', () => ({ getRegion: () => Promise.resolve('ca') }));

import { GAMERSGATE_SITE } from '../constants/supportedSites';
import { GameDetectionError } from './GameDetectionError';
import { matchSteamApp } from './matchSteamApp';

const PRODUCT = {
	title: 'Stronghold: Definitive Edition',
	store: { name: 'GamersGate', listPrices: { CAD: 1949 }, salePrices: { CAD: 565 } },
};

const CACHE_KEY = 'steam_app_id_stronghold definitive edition';
const ONE_DAY = 24 * 60 * 60 * 1000;

beforeEach(() => {
	vi.clearAllMocks();
	getCacheItemWithExpiry.mockResolvedValue(null);
});

describe('matchSteamApp', () => {
	it('returns the active game for the matching Steam app', async () => {
		findSteamAppId.mockResolvedValue('2140020');

		await expect(matchSteamApp(GAMERSGATE_SITE, PRODUCT)).resolves.toEqual({
			site: GAMERSGATE_SITE,
			appId: '2140020',
			appName: PRODUCT.title,
			store: PRODUCT.store,
		});
		expect(findSteamAppId).toHaveBeenCalledWith(PRODUCT.title, 'ca');
	});

	it('caches a matched app id for a day', async () => {
		findSteamAppId.mockResolvedValue('2140020');

		await matchSteamApp(GAMERSGATE_SITE, PRODUCT);

		expect(setCacheItem).toHaveBeenCalledWith(CACHE_KEY, '2140020', ONE_DAY);
	});

	it('uses a cached app id without searching Steam', async () => {
		getCacheItemWithExpiry.mockResolvedValue('2140020');

		await expect(matchSteamApp(GAMERSGATE_SITE, PRODUCT)).resolves.toMatchObject({
			appId: '2140020',
		});
		expect(getCacheItemWithExpiry).toHaveBeenCalledWith(CACHE_KEY, expect.any(Function));
		expect(findSteamAppId).not.toHaveBeenCalled();
	});

	it('throws without caching when no Steam app matches', async () => {
		findSteamAppId.mockResolvedValue(null);

		await expect(matchSteamApp(GAMERSGATE_SITE, PRODUCT)).rejects.toThrow(
			GameDetectionError.steamAppNotFound()
		);
		expect(setCacheItem).not.toHaveBeenCalled();
	});
});
