import { describe, expect, it } from 'vitest';
import { STEAM_SITE } from '../../constants/supportedSites';
import { parseSteamAppUrl } from './steam';

describe('parseSteamAppUrl', () => {
	it('reads the app id and name from a store page url', () => {
		expect(
			parseSteamAppUrl('https://store.steampowered.com/app/1145360/Hades_II/?snr=1_7_15')
		).toEqual({ site: STEAM_SITE, appId: '1145360', appName: 'Hades II' });
	});

	it('reads the app id when the name segment is missing', () => {
		expect(parseSteamAppUrl('https://store.steampowered.com/app/1145360/')).toEqual({
			site: STEAM_SITE,
			appId: '1145360',
			appName: null,
		});
	});

	it.each([
		undefined,
		'',
		'not a url',
		'https://store.steampowered.com/',
		'https://store.steampowered.com/sub/12345/',
		'https://example.com/app/1145360/',
		'https://example.com/?next=store.steampowered.com/app/1145360/',
	])('returns null for %s', (url) => {
		expect(parseSteamAppUrl(url)).toBeNull();
	});
});
