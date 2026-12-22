import type { Tabs } from 'webextension-polyfill';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const { executeScript } = vi.hoisted(() => ({ executeScript: vi.fn() }));
vi.mock('webextension-polyfill', () => ({ default: { scripting: { executeScript } } }));

import { FANATICAL_SITE } from '../../constants/supportedSites';
import { GameDetectionError } from '../GameDetectionError';
import { detectFanaticalGame, parseFanaticalSlug } from './fanatical';

const GAME_URL = 'https://www.fanatical.com/en/game/star-wars-galactic-racer';

function tabAt(url: string): Tabs.Tab {
	return { id: 1, url, index: 0, highlighted: true, active: true, pinned: false, incognito: false };
}

const PRODUCT = {
	name: 'Star Wars Galactic Racer',
	drm_string: 'steam',
	steam: { type: 'app', id: 4078430 },
	price: { USD: 5999, CAD: 7799 },
	currentPrice: { USD: 3779, CAD: 4913 },
};

describe('parseFanaticalSlug', () => {
	it('reads the slug from a game page url', () => {
		expect(parseFanaticalSlug(`${GAME_URL}?ref=home`)).toBe('star-wars-galactic-racer');
	});

	it.each([
		undefined,
		'not a url',
		'https://www.fanatical.com/en/',
		'https://www.fanatical.com/en/bundle/some-bundle',
		'https://example.com/en/game/star-wars-galactic-racer',
	])('returns null for %s', (url) => {
		expect(parseFanaticalSlug(url)).toBeNull();
	});
});

describe('detectFanaticalGame', () => {
	const detect = () => detectFanaticalGame(tabAt(GAME_URL));
	const respondWith = (result: unknown) =>
		executeScript.mockResolvedValue([{ frameId: 0, result }]);

	beforeEach(() => executeScript.mockReset());

	it('returns the steam game with its prices', async () => {
		respondWith(PRODUCT);
		await expect(detect()).resolves.toEqual({
			site: FANATICAL_SITE,
			appId: '4078430',
			appName: 'Star Wars Galactic Racer',
			store: { name: 'Fanatical', listPrices: PRODUCT.price, salePrices: PRODUCT.currentPrice },
		});
	});

	it('returns null without running a script on non-game pages', async () => {
		await expect(detectFanaticalGame(tabAt('https://www.fanatical.com/en/'))).resolves.toBeNull();
		expect(executeScript).not.toHaveBeenCalled();
	});

	it.each([
		['an unreadable product', null, GameDetectionError.unreadable('Fanatical')],
		['a non-steam product', { ...PRODUCT, drm_string: 'epic' }, GameDetectionError.notOnSteam()],
		[
			'a steam package',
			{ ...PRODUCT, steam: { type: 'sub', id: 1 } },
			GameDetectionError.unsupportedSteamType(),
		],
	])('throws for %s', async (_, product, error) => {
		respondWith(product);
		await expect(detect()).rejects.toThrow(error);
	});
});
