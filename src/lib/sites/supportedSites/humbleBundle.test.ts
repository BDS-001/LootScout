import { describe, expect, it, vi } from 'vitest';

vi.mock('webextension-polyfill', () => ({ default: {} }));

import { GameDetectionError } from '../GameDetectionError';
import { isHumbleStorePage, parseHumblePage } from './humbleBundle';

const STEAM_DISTRIBUTION = {
	id: 'hollowknight_silksong_storefront_steam',
	isDefault: true,
	platforms: ['steam'],
	via: 'steam',
};

const DISPLAY_PRICE = {
	sku: 'hollowknight_silksong_storefront_steam',
	currentPrice: { type: 'centPrecision', currencyCode: 'CAD', centAmount: 1949, fractionDigits: 2 },
	basePrice: { type: 'centPrecision', currencyCode: 'CAD', centAmount: 2599, fractionDigits: 2 },
	isSale: true,
};

function storePageData(overrides: Record<string, unknown> = {}): Record<string, unknown> {
	return {
		storePage: {
			key: 'hollow-knight-silksong',
			title: 'Hollow Knight: Silksong',
			description: 'Ascend to the peak {of} a "haunted" kingdom',
			distributions: [STEAM_DISTRIBUTION],
		},
		displayPrice: DISPLAY_PRICE,
		...overrides,
	};
}

function pageHtml(data: Record<string, unknown> | null): string {
	const row = data ? `a:[false,["$","$L72",null,{"data":${JSON.stringify(data)}}]]\n` : '';
	const flight = `72:I[1,["app/layout.js"],"default"]\n2a:T10,<strong>{</strong>${row}`;
	const half = Math.floor(flight.length / 2);
	return [flight.slice(0, half), flight.slice(half)]
		.map((chunk) => `<script>self.__next_f.push([1,${JSON.stringify(chunk)}])</script>`)
		.join('');
}

describe('isHumbleStorePage', () => {
	it.each([
		'https://www.humblebundle.com/store/hollow-knight-silksong',
		'https://www.humblebundle.com/store/hollow-knight-silksong/?hmb_source=search',
	])('accepts %s', (url) => {
		expect(isHumbleStorePage(url)).toBe(true);
	});

	it.each([
		undefined,
		'not a url',
		'https://www.humblebundle.com/',
		'https://www.humblebundle.com/store',
		'https://www.humblebundle.com/store/c/all',
		'https://www.humblebundle.com/games/some-bundle',
		'https://example.com/store/hollow-knight-silksong',
	])('rejects %s', (url) => {
		expect(isHumbleStorePage(url)).toBe(false);
	});
});

describe('parseHumblePage', () => {
	it('reads the title and prices of the store page', () => {
		expect(parseHumblePage(pageHtml(storePageData()))).toEqual({
			title: 'Hollow Knight: Silksong',
			store: {
				name: 'Humble Bundle',
				listPrices: { CAD: 2599 },
				salePrices: { CAD: 1949 },
			},
		});
	});

	it('leaves out the store listing when there is no price', () => {
		expect(parseHumblePage(pageHtml(storePageData({ displayPrice: null })))).toEqual({
			title: 'Hollow Knight: Silksong',
			store: undefined,
		});
	});

	it('returns null when the page has no store product', () => {
		expect(parseHumblePage(pageHtml(null))).toBeNull();
		expect(parseHumblePage('<html></html>')).toBeNull();
	});

	it('throws an unreadable error when the store page is missing fields', () => {
		expect(() => parseHumblePage(pageHtml({ storePage: { key: 'x' } }))).toThrow(
			GameDetectionError.unreadable('Humble Bundle')
		);
	});

	it('throws an unreadable error when there is no distribution', () => {
		const data = storePageData();
		const html = pageHtml({ ...data, storePage: { title: 'Game', distributions: [] } });

		expect(() => parseHumblePage(html)).toThrow(GameDetectionError.unreadable('Humble Bundle'));
	});

	it('throws a not on Steam error for other platforms', () => {
		const html = pageHtml({
			storePage: {
				title: 'Hollow Knight: Silksong',
				distributions: [{ ...STEAM_DISTRIBUTION, platforms: ['download'] }],
			},
		});

		expect(() => parseHumblePage(html)).toThrow(GameDetectionError.notOnSteam());
	});
});
