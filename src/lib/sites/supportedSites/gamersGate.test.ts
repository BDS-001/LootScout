import { describe, expect, it, vi } from 'vitest';

vi.mock('webextension-polyfill', () => ({ default: {} }));

import { GameDetectionError } from '../GameDetectionError';
import { isGamersGateProductPage, parseGamersGateProduct } from './gamersGate';

const PAGE_DATA = {
	name: 'Stronghold: Definitive Edition',
	price: '5.65',
	currency: 'CAD',
	fullPrice: 'Can$19.49',
	isSteam: true,
};

describe('isGamersGateProductPage', () => {
	it.each([
		'https://www.gamersgate.com/product/stronghold-definitive-edition/',
		'https://www.gamersgate.com/sv/product/stronghold-definitive-edition/',
		'https://www.gamersgate.com/product/stronghold-definitive-edition',
	])('accepts %s', (url) => {
		expect(isGamersGateProductPage(url)).toBe(true);
	});

	it.each([
		undefined,
		'not a url',
		'https://www.gamersgate.com/',
		'https://www.gamersgate.com/games/simulators/',
		'https://www.gamersgate.com/product/stronghold-definitive-edition/reviews/',
		'https://example.com/product/stronghold-definitive-edition/',
	])('rejects %s', (url) => {
		expect(isGamersGateProductPage(url)).toBe(false);
	});
});

describe('parseGamersGateProduct', () => {
	it('reads the title and prices in cents', () => {
		expect(parseGamersGateProduct(PAGE_DATA)).toEqual({
			title: 'Stronghold: Definitive Edition',
			store: {
				name: 'GamersGate',
				listPrices: { CAD: 1949 },
				salePrices: { CAD: 565 },
			},
		});
	});

	it('reads a full price written with a decimal comma', () => {
		const product = parseGamersGateProduct({ ...PAGE_DATA, fullPrice: '19,49 €' });

		expect(product.store?.listPrices).toEqual({ CAD: 1949 });
	});

	it('uses the sale price as the list price when there is no full price', () => {
		const product = parseGamersGateProduct({ ...PAGE_DATA, fullPrice: null });

		expect(product.store?.listPrices).toEqual({ CAD: 565 });
	});

	it.each([
		null,
		{ ...PAGE_DATA, name: '' },
		{ ...PAGE_DATA, price: '' },
		{ ...PAGE_DATA, price: 'free' },
		{ ...PAGE_DATA, currency: '' },
		{ ...PAGE_DATA, isSteam: 'yes' },
	])('throws an unreadable error for %j', (data) => {
		expect(() => parseGamersGateProduct(data)).toThrow(GameDetectionError.unreadable('GamersGate'));
	});

	it('throws a not on Steam error for other activations', () => {
		expect(() => parseGamersGateProduct({ ...PAGE_DATA, isSteam: false })).toThrow(
			GameDetectionError.notOnSteam()
		);
	});
});
