import { beforeEach, describe, expect, it, vi } from 'vitest';

const { storage, cookies } = vi.hoisted(() => ({
	storage: { local: { get: vi.fn(), set: vi.fn(), remove: vi.fn() } },
	cookies: { get: vi.fn() },
}));

vi.mock('webextension-polyfill', () => ({ default: { storage, cookies } }));

import { STORAGE_KEYS } from '../constants/storageKeys';
import { getRegion, getSettings, updateRegion, updateSettings } from './SettingsService';

let store: Record<string, unknown>;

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
	vi.stubGlobal('navigator', { language: 'en-US' });
});

describe('getRegion', () => {
	it('uses the Steam cookie, including when it says US', async () => {
		vi.stubGlobal('navigator', { language: 'en-GB' });
		cookies.get.mockResolvedValue({ value: 'US%7Chash' });
		expect(await getRegion()).toBe('us');
	});

	it('does not save a browser-language guess, so the cookie wins once it exists', async () => {
		vi.stubGlobal('navigator', { language: 'en-GB' });
		cookies.get.mockResolvedValue(undefined);
		expect(await getRegion()).toBe('gb');

		cookies.get.mockResolvedValue({ value: 'CA%7Chash' });
		expect(await getRegion()).toBe('ca');
	});

	it('falls back to the browser language when reading cookies fails', async () => {
		vi.stubGlobal('navigator', { language: 'en-CA' });
		cookies.get.mockRejectedValue(new Error('no access'));
		expect(await getRegion()).toBe('ca');
	});

	it('keeps a manually chosen country regardless of the cookie', async () => {
		cookies.get.mockResolvedValue({ value: 'CA%7Chash' });
		await updateRegion('de');
		expect(await getRegion()).toBe('de');
	});
});

describe('getSettings', () => {
	it('shows deals on Steam pages by default', async () => {
		expect((await getSettings()).showDealsOnPage).toEqual({ steam: true });
	});

	it('keeps a site that was turned off', async () => {
		await updateSettings({ showDealsOnPage: { steam: false } });
		expect((await getSettings()).showDealsOnPage).toEqual({ steam: false });
	});

	it('fills in sites missing from settings saved before the option existed', async () => {
		store[STORAGE_KEYS.settings] = { apiKey: 'saved-key' };
		const settings = await getSettings();
		expect(settings.apiKey).toBe('saved-key');
		expect(settings.showDealsOnPage).toEqual({ steam: true });
	});
});
