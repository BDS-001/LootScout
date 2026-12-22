import { describe, expect, it, vi } from 'vitest';

vi.mock('webextension-polyfill', () => ({ default: {} }));

import { GREEN_MAN_GAMING_SITE } from '../../constants/supportedSites';
import { GameDetectionError } from '../GameDetectionError';
import { isGmgGamePage, parseGmgPageScript } from './greenManGaming';

const SPECIAL_EDITION = {
	Id: 'The-Elder-Scrolls-V-Skyrim-Special-Edition_1',
	GameName: 'The Elder Scrolls V: Skyrim Special Edition',
	SteamAppId: '489830',
	Price: 8.77,
	OldPrice: 53.49,
	Drm: ['steam'],
};

const OTHER_EDITION = {
	...SPECIAL_EDITION,
	Id: 'The-Elder-Scrolls-V-Skyrim-Anniversary-Edition_1',
	GameName: 'The Elder Scrolls V: Skyrim Anniversary Edition',
	SteamAppId: '1746860',
};

function pageScript(
	editions: Record<string, unknown>[],
	visibleEditionId = SPECIAL_EDITION.Id
): string {
	const games = {
		Currency: 'CAD',
		AssociatedProductsInitialLoadNumber: 3,
		platforms: [
			{
				Drms: [{ Id: '87', Name: 'Steam', Editions: editions }],
				Editions: editions.map((edition) => ({
					...edition,
					MainCommunityProductDetails: { steam_app_id: '72850' },
				})),
				Id: '73',
				Name: 'PC',
			},
		],
		relatedArticles: null,
	};
	return [
		`var games = ${JSON.stringify(games)};`,
		`var visibleDrmId = '87'`,
		`var visibleEditionId = '${visibleEditionId}';`,
	].join('\n');
}

describe('isGmgGamePage', () => {
	it.each([
		'https://www.greenmangaming.com/games/the-elder-scrolls-v-skyrim-special-edition/',
		'https://www.greenmangaming.com/de/games/the-elder-scrolls-v-skyrim-special-edition/',
	])('accepts %s', (url) => {
		expect(isGmgGamePage(url)).toBe(true);
	});

	it.each([
		undefined,
		'not a url',
		'https://www.greenmangaming.com/',
		'https://www.greenmangaming.com/hot-deals/',
		'https://example.com/games/the-elder-scrolls-v-skyrim-special-edition/',
	])('rejects %s', (url) => {
		expect(isGmgGamePage(url)).toBe(false);
	});
});

describe('parseGmgPageScript', () => {
	it('reads the visible edition with prices in cents', () => {
		expect(parseGmgPageScript(pageScript([OTHER_EDITION, SPECIAL_EDITION]))).toEqual({
			site: GREEN_MAN_GAMING_SITE,
			appId: '489830',
			appName: 'The Elder Scrolls V: Skyrim Special Edition',
			store: {
				name: 'Green Man Gaming',
				listPrices: { CAD: 5349 },
				salePrices: { CAD: 877 },
			},
		});
	});

	it('uses the sale price as the list price when the old price is lower', () => {
		const fullPrice = { ...SPECIAL_EDITION, Price: 53.49, OldPrice: 0 };
		expect(parseGmgPageScript(pageScript([fullPrice])).store?.listPrices).toEqual({ CAD: 5349 });
	});

	it.each([
		['non-steam editions', pageScript([{ ...SPECIAL_EDITION, Drm: ['epicgames'] }])],
		['editions without a steam app id', pageScript([{ ...SPECIAL_EDITION, SteamAppId: '' }])],
	])('throws a not on steam error for %s', (_, script) => {
		expect(() => parseGmgPageScript(script)).toThrow(GameDetectionError.notOnSteam());
	});

	it.each([
		['a missing visible edition', pageScript([OTHER_EDITION])],
		['malformed editions', pageScript([{ ...SPECIAL_EDITION, Price: '8.77' }])],
		['broken json', "var games = {broken};\nvar visibleEditionId = 'x';"],
		['scripts without games data', 'var somethingElse = 1;'],
	])('throws an unreadable error for %s', (_, script) => {
		expect(() => parseGmgPageScript(script)).toThrow(
			GameDetectionError.unreadable('Green Man Gaming')
		);
	});
});
