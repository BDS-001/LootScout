import { describe, expect, it, vi } from 'vitest';
import { ProcessedGameData } from '../shared/types';
import { DEFAULT_SETTINGS } from '../constants/defaultSettings';

vi.mock('../services/SettingsService', () => ({
	getSettings: vi.fn(() => Promise.resolve(DEFAULT_SETTINGS)),
}));

import { resolveStore, summarizeDeals } from './DealSummary';

const steamPrice = { currency: 'CAD', initial: 7799, final: 7799, discount_percent: 0 };

const deal = {
	currentBest: 4500,
	historicalBest: 4000,
	currency: 'CAD',
	url: 'https://gg.deals/game/x/',
};

const game: ProcessedGameData = {
	success: true,
	title: 'Test Game',
	appId: '123',
	deal,
	steam: steamPrice,
	lootScout: { steam: { status: { text: '', className: '' } } },
};

const fanatical = {
	name: 'Fanatical',
	listPrices: { CAD: 7799, USD: 5999 },
	salePrices: { CAD: 4913, USD: 3779 },
};

describe('resolveStore', () => {
	it('uses the listing price in the deal currency', () => {
		expect(resolveStore(game, fanatical)).toEqual({
			name: 'Fanatical',
			price: { currency: 'CAD', initial: 7799, final: 4913, discount_percent: 37 },
		});
	});

	it('falls back to Steam when the listing has no price in the deal currency', () => {
		expect(resolveStore({ ...game, deal: { ...deal, currency: 'SEK' } }, fanatical)).toEqual({
			name: 'Steam',
			price: steamPrice,
		});
	});

	it('falls back to Steam without a listing', () => {
		expect(resolveStore(game, undefined)).toEqual({ name: 'Steam', price: steamPrice });
	});
});

describe('summarizeDeals', () => {
	it('compares deals against the store price', async () => {
		const summary = await summarizeDeals(game, resolveStore(game, fanatical));

		expect(summary?.currentBest).toEqual({ rawDiscount: 42, discount: 8, savings: 413 });
		expect(summary?.historicalBest).toEqual({ rawDiscount: 49, discount: 19, savings: 913 });
		expect(summary?.store.status.text).toBe('Better deal available');
	});

	it('reports when the store has the historical low', async () => {
		const store = { name: 'Fanatical', price: { ...steamPrice, final: 3900 } };
		const summary = await summarizeDeals(game, store);

		expect(summary?.store.status.text).toBe('Fanatical is offering the historical low');
	});

	it('returns null without deal data', async () => {
		expect(
			await summarizeDeals({ ...game, deal: undefined }, resolveStore(game, undefined))
		).toBeNull();
	});
});
