import { afterEach, describe, expect, it, vi } from 'vitest';
import { findSteamAppId, normalizeGameTitle } from './SteamSearchApi';

const SEARCH_RESULTS = {
	total: 3,
	items: [
		{ type: 'app', id: 3928720, name: 'Hollow Knight: Silksong - Official Soundtrack' },
		{ type: 'sub', id: 1, name: 'Hollow Knight: Silksong' },
		{ type: 'app', id: 1030300, name: 'Hollow Knight™: Silksong' },
	],
};

function mockFetch(body: unknown, status = 200) {
	const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify(body), { status }));
	vi.stubGlobal('fetch', fetchMock);
	return fetchMock;
}

afterEach(() => {
	vi.unstubAllGlobals();
});

describe('normalizeGameTitle', () => {
	it('ignores case, symbols and punctuation', () => {
		expect(normalizeGameTitle('  Assassin’s Creed® Mirage™ ')).toBe(
			normalizeGameTitle("assassin's creed mirage")
		);
	});
});

describe('findSteamAppId', () => {
	it('returns the app whose name matches the title', async () => {
		const fetchMock = mockFetch(SEARCH_RESULTS);

		await expect(findSteamAppId('Hollow Knight: Silksong', 'ca')).resolves.toBe('1030300');

		const url = new URL(String(fetchMock.mock.calls[0]?.[0]));
		expect(url.searchParams.get('term')).toBe('Hollow Knight: Silksong');
		expect(url.searchParams.get('cc')).toBe('ca');
	});

	it('returns null when no app matches the title', async () => {
		mockFetch(SEARCH_RESULTS);

		await expect(findSteamAppId('Hollow Knight', 'ca')).resolves.toBeNull();
	});

	it('returns null for an unexpected response', async () => {
		mockFetch({ items: 'none' });

		await expect(findSteamAppId('Hollow Knight: Silksong', 'ca')).resolves.toBeNull();
	});

	it('throws when the request fails', async () => {
		mockFetch({}, 500);

		await expect(findSteamAppId('Hollow Knight: Silksong', 'ca')).rejects.toThrow('HTTP 500');
	});
});
