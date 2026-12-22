import browser, { type Tabs } from 'webextension-polyfill';
import { FANATICAL_SITE } from '../../constants/supportedSites';
import { GameDetectionError } from '../GameDetectionError';
import { isObject } from '../../utils/typeGuards';
import { ActiveGame } from '../types';

export const FANATICAL_HOST = new URL(FANATICAL_SITE.url).hostname;
const GAME_PATH_PATTERN = /^\/[a-z-]+\/game\/(?<slug>[\w-]+)/;

interface FanaticalProduct {
	name: string;
	drm_string: string;
	steam: { type: string; id: number };
	price: Record<string, number>;
	currentPrice: Record<string, number>;
}

function isPriceMap(value: unknown): value is Record<string, number> {
	return isObject(value) && Object.values(value).every((price) => typeof price === 'number');
}

function isFanaticalProduct(value: unknown): value is FanaticalProduct {
	return (
		isObject(value) &&
		typeof value.name === 'string' &&
		typeof value.drm_string === 'string' &&
		isObject(value.steam) &&
		typeof value.steam.type === 'string' &&
		typeof value.steam.id === 'number' &&
		isPriceMap(value.price) &&
		isPriceMap(value.currentPrice)
	);
}

export function parseFanaticalSlug(url: string | undefined): string | null {
	if (!url || !URL.canParse(url)) return null;

	const { hostname, pathname } = new URL(url);
	if (hostname !== FANATICAL_HOST) return null;

	return GAME_PATH_PATTERN.exec(pathname)?.groups?.slug ?? null;
}

async function requestProductInPage(productSlug: string): Promise<unknown> {
	const response = await fetch(
		`${location.origin}/api/products-group/${encodeURIComponent(productSlug)}/en`
	);
	return response.ok ? response.json() : null;
}

async function fetchProduct(tabId: number, slug: string): Promise<unknown> {
	const [mainFrame] = await browser.scripting.executeScript({
		target: { tabId },
		func: requestProductInPage,
		args: [slug],
	});

	return mainFrame?.result;
}

export async function detectFanaticalGame(tab: Tabs.Tab): Promise<ActiveGame | null> {
	const slug = parseFanaticalSlug(tab.url);
	if (!slug || tab.id === undefined) return null;

	const product = await fetchProduct(tab.id, slug);
	if (!isFanaticalProduct(product)) throw GameDetectionError.unreadable(FANATICAL_SITE.name);
	if (product.drm_string !== 'steam') throw GameDetectionError.notOnSteam();
	if (product.steam.type !== 'app') throw GameDetectionError.unsupportedSteamType();

	return {
		site: FANATICAL_SITE,
		appId: String(product.steam.id),
		appName: product.name,
		store: {
			name: FANATICAL_SITE.name,
			listPrices: product.price,
			salePrices: product.currentPrice,
		},
	};
}
