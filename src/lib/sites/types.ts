import type { SupportedSite } from '../constants/supportedSites';

export interface StoreListing {
	name: string;
	listPrices: Record<string, number>;
	salePrices: Record<string, number>;
}

export interface SiteProduct {
	title: string;
	store?: StoreListing;
}

export interface ActiveGame {
	site: SupportedSite;
	appId: string;
	appName: string | null;
	store?: StoreListing;
}
