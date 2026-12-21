import { afterEach, describe, expect, it, vi } from 'vitest';
import { getBrowserLanguageRegion, parseSteamCountryCode } from './LanguageParser';

describe('parseSteamCountryCode', () => {
	it('reads the country from the steamCountry cookie value', () => {
		expect(parseSteamCountryCode('CA%7Cabc123')).toBe('ca');
		expect(parseSteamCountryCode('US%7Cabc123')).toBe('us');
	});

	it('returns null when the cookie is missing or unsupported', () => {
		expect(parseSteamCountryCode(undefined)).toBeNull();
		expect(parseSteamCountryCode('')).toBeNull();
		expect(parseSteamCountryCode('ZZ%7Cabc123')).toBeNull();
	});
});

describe('getBrowserLanguageRegion', () => {
	afterEach(() => vi.unstubAllGlobals());

	it.each([
		['en-CA', 'ca'],
		['en-GB', 'gb'],
		['en', 'us'],
		['xx', 'us'],
	])('maps %s to %s', (language, region) => {
		vi.stubGlobal('navigator', { language });
		expect(getBrowserLanguageRegion()).toBe(region);
	});
});
