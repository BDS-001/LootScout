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

export const SUPPORTED_SITES: readonly SupportedSite[] = [STEAM_SITE, FANATICAL_SITE];
