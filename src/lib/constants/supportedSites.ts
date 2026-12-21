export interface SupportedSite {
	name: string;
	url: string;
}

export const STEAM_SITE: SupportedSite = { name: 'Steam', url: 'https://store.steampowered.com/' };

export const FANATICAL_SITE: SupportedSite = {
	name: 'Fanatical',
	url: 'https://www.fanatical.com/',
};

export const SUPPORTED_SITES: readonly SupportedSite[] = [STEAM_SITE, FANATICAL_SITE];
