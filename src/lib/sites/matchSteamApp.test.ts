import { beforeEach, describe, expect, it, vi } from 'vitest';

const { findSteamAppId } = vi.hoisted(() => ({ findSteamAppId: vi.fn() }));

vi.mock('../api/SteamSearchApi', () => ({ findSteamAppId }));
vi.mock('../services/SettingsService', () => ({ getRegion: () => Promise.resolve('ca') }));

import { GAMERSGATE_SITE } from '../constants/supportedSites';
import { GameDetectionError } from './GameDetectionError';
import { matchSteamApp } from './matchSteamApp';

const PRODUCT = {
	title: 'Stronghold: Definitive Edition',
	store: { name: 'GamersGate', listPrices: { CAD: 1949 }, salePrices: { CAD: 565 } },
};

beforeEach(() => {
	findSteamAppId.mockReset();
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

	it('throws when no Steam app matches', async () => {
		findSteamAppId.mockResolvedValue(null);

		await expect(matchSteamApp(GAMERSGATE_SITE, PRODUCT)).rejects.toThrow(
			GameDetectionError.steamAppNotFound()
		);
	});
});
