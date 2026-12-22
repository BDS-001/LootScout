export interface SupportedSite {
	name: string;
	url: string;
	color: string;
}

export const STEAM_SITE: SupportedSite = {
	name: 'Steam',
	url: 'https://store.steampowered.com/',
	color: '#66c0f4',
};

export const FANATICAL_SITE: SupportedSite = {
	name: 'Fanatical',
	url: 'https://www.fanatical.com/',
	color: '#ff9800',
};

export const GREEN_MAN_GAMING_SITE: SupportedSite = {
	name: 'Green Man Gaming',
	url: 'https://www.greenmangaming.com/',
	color: '#4cc35a',
};

export const HUMBLE_BUNDLE_SITE: SupportedSite = {
	name: 'Humble Bundle',
	url: 'https://www.humblebundle.com/',
	color: '#ff6b5b',
};

export const SUPPORTED_SITES: readonly SupportedSite[] = [
	STEAM_SITE,
	FANATICAL_SITE,
	GREEN_MAN_GAMING_SITE,
	HUMBLE_BUNDLE_SITE,
];
