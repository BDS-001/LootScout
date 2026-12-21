import { describe, expect, it, vi } from 'vitest';

vi.mock('webextension-polyfill', () => ({ default: {} }));

import { parseFanaticalSlug } from './fanatical';

describe('parseFanaticalSlug', () => {
	it('reads the slug from a game page url', () => {
		expect(
			parseFanaticalSlug('https://www.fanatical.com/en/game/star-wars-galactic-racer?ref=home')
		).toBe('star-wars-galactic-racer');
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
