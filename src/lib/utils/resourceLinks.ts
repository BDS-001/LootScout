import { STEAM_SITE } from '../constants/supportedSites';

export function getSteamAppUrl(appId: string): string {
	return new URL(`app/${appId}/`, STEAM_SITE.url).toString();
}

export interface ResourceLink {
	url: string;
	text: string;
}

function slugify(title: string, separator: string): string {
	return title
		.replace(/[^\p{L}\p{N}]+/gu, ' ')
		.trim()
		.replace(/\s+/g, separator);
}

function searchUrl(base: string, queryParam: string, title: string, separator: string): string {
	return `${base}?${queryParam}=${slugify(title, separator)}`;
}

export function getResourceLinks(title: string, appId: string): ResourceLink[] {
	return [
		{
			url: searchUrl('https://howlongtobeat.com/', 'q', title, '%2520'),
			text: 'How Long to Beat',
		},
		{
			url: searchUrl('https://www.youtube.com/results', 'search_query', title, '+'),
			text: 'YouTube',
		},
		{ url: `https://steamdb.info/app/${appId}/charts/`, text: 'SteamDB' },
	];
}
