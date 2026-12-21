import { beforeEach, describe, expect, it, vi } from 'vitest';

const { storage } = vi.hoisted(() => ({
	storage: { local: { get: vi.fn(), set: vi.fn(), remove: vi.fn() } },
}));

vi.mock('webextension-polyfill', () => ({ default: { storage } }));

import { runMigrations } from './StorageMigrations';

let store: Record<string, unknown>;

describe('runMigrations', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		store = {};
		storage.local.get.mockImplementation(async (key: string) =>
			key in store ? { [key]: store[key] } : {}
		);
		storage.local.set.mockImplementation(async (items: Record<string, unknown>) => {
			Object.assign(store, items);
		});
		storage.local.remove.mockImplementation(async (key: string) => {
			delete store[key];
		});
	});

	it('only records the version on an empty store', async () => {
		await runMigrations();
		expect(store).toEqual({ schema_version: 2 });
	});

	it('moves the legacy API key into settings and removes the old keys', async () => {
		store.apiKey = 'legacy';
		store.legacy_migration_done = true;
		store.lootscout_settings = { region: 'ca' };
		store.region_manually_set = true;

		await runMigrations();

		expect(store).toEqual({
			lootscout_settings: { region: 'ca', apiKey: 'legacy' },
			schema_version: 2,
		});
	});

	it('keeps an API key that is already in settings', async () => {
		store.apiKey = 'legacy';
		store.lootscout_settings = { apiKey: 'current' };

		await runMigrations();

		expect(store.lootscout_settings).toEqual({ apiKey: 'current' });
		expect(store).not.toHaveProperty('apiKey');
	});

	it('drops an auto-detected region but keeps one the user chose', async () => {
		store.lootscout_settings = { region: 'gb', apiKey: 'key' };
		await runMigrations();
		expect(store.lootscout_settings).toEqual({ apiKey: 'key' });

		store = { lootscout_settings: { region: 'de' }, region_manually_set: true };
		await runMigrations();
		expect(store.lootscout_settings).toEqual({ region: 'de' });
		expect(store).not.toHaveProperty('region_manually_set');
	});

	it('runs only the migrations that have not been applied', async () => {
		store.schema_version = 1;
		store.lootscout_settings = { region: 'gb' };
		store.apiKey = 'legacy';

		await runMigrations();

		expect(store.lootscout_settings).toEqual({});
		expect(store.apiKey).toBe('legacy');
		expect(store.schema_version).toBe(2);
	});

	it('does not run again once up to date', async () => {
		await runMigrations();
		store.lootscout_settings = { region: 'de' };

		await runMigrations();

		expect(store.lootscout_settings).toEqual({ region: 'de' });
	});
});
