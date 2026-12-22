import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const { storage } = vi.hoisted(() => ({
	storage: { local: { get: vi.fn(), set: vi.fn(), remove: vi.fn() } },
}));

vi.mock('webextension-polyfill', () => ({ default: { storage } }));

import { cleanupExpiredCache, getCacheItemWithExpiry, setCacheItem } from './CacheService';
import { isString } from './StorageService';

const MINUTE = 60 * 1000;
const NOW = 1_800_000_000_000;

let store: Record<string, unknown>;

beforeEach(() => {
	vi.useFakeTimers();
	vi.setSystemTime(NOW);
	store = {};
	storage.local.get.mockImplementation(async (key?: string) => {
		if (key === undefined) return { ...store };
		return key in store ? { [key]: store[key] } : {};
	});
	storage.local.set.mockImplementation(async (items: Record<string, unknown>) => {
		Object.assign(store, items);
	});
	storage.local.remove.mockImplementation(async (keys: string[]) => {
		for (const key of keys) delete store[key];
	});
});

afterEach(() => {
	vi.useRealTimers();
});

describe('setCacheItem', () => {
	it('stores the entry with its max age', async () => {
		await setCacheItem('key', 'value', 60 * MINUTE);

		expect(store.key).toEqual({ timestamp: NOW, maxAge: 60 * MINUTE, data: 'value' });
	});

	it('defaults to a 30 minute max age', async () => {
		await setCacheItem('key', 'value');

		expect(store.key).toMatchObject({ maxAge: 30 * MINUTE });
	});
});

describe('getCacheItemWithExpiry', () => {
	it('returns the entry until its own max age passes', async () => {
		await setCacheItem('key', 'value', 60 * MINUTE);

		vi.setSystemTime(NOW + 59 * MINUTE);
		expect(await getCacheItemWithExpiry('key', isString)).toBe('value');

		vi.setSystemTime(NOW + 60 * MINUTE);
		expect(await getCacheItemWithExpiry('key', isString)).toBeNull();
	});

	it('uses 30 minutes for entries saved without a max age', async () => {
		store.key = { timestamp: NOW, data: 'value' };

		vi.setSystemTime(NOW + 29 * MINUTE);
		expect(await getCacheItemWithExpiry('key', isString)).toBe('value');

		vi.setSystemTime(NOW + 30 * MINUTE);
		expect(await getCacheItemWithExpiry('key', isString)).toBeNull();
	});
});

describe('cleanupExpiredCache', () => {
	it('removes only entries past their own max age', async () => {
		store = {
			lootscout_settings: { apiKey: '' },
			short: { timestamp: NOW - 31 * MINUTE, maxAge: 30 * MINUTE, data: 'a' },
			legacy: { timestamp: NOW - 31 * MINUTE, data: 'b' },
			long: { timestamp: NOW - 31 * MINUTE, maxAge: 24 * 60 * MINUTE, data: 'c' },
		};

		expect(await cleanupExpiredCache()).toBe(2);
		expect(Object.keys(store)).toEqual(['lootscout_settings', 'long']);
	});
});
