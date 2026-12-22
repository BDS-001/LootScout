import browser, { type Tabs } from 'webextension-polyfill';
import { GAMERSGATE_SITE } from '../../constants/supportedSites';
import { GameDetectionError } from '../GameDetectionError';
import { matchSteamApp } from '../matchSteamApp';
import { isObject } from '../../utils/typeGuards';
import { toCents } from '../../utils/PriceUtils';
import { ActiveGame, SiteProduct } from '../types';

export const GAMERSGATE_HOST = new URL(GAMERSGATE_SITE.url).hostname;
const PRODUCT_PATH_PATTERN = /^\/(?:[a-z]{2}\/)?product\/[\w-]+\/?$/;

interface GamersGatePageData {
	name: string;
	price: string;
	currency: string;
	fullPrice: string | null;
	isSteam: boolean;
}

function isPageData(value: unknown): value is GamersGatePageData {
	return (
		isObject(value) &&
		typeof value.name === 'string' &&
		typeof value.price === 'string' &&
		typeof value.currency === 'string' &&
		(value.fullPrice === null || typeof value.fullPrice === 'string') &&
		typeof value.isSteam === 'boolean'
	);
}

function parseFullPriceCents(fullPrice: string | null): number | null {
	const digits = fullPrice?.replaceAll(/\D/g, '');
	return digits ? Number(digits) : null;
}

export function isGamersGateProductPage(url: string | undefined): boolean {
	if (!url || !URL.canParse(url)) return false;

	const { hostname, pathname } = new URL(url);
	return hostname === GAMERSGATE_HOST && PRODUCT_PATH_PATTERN.test(pathname);
}

export function parseGamersGateProduct(data: unknown): SiteProduct {
	if (!isPageData(data) || !data.name || !data.currency || !data.price) {
		throw GameDetectionError.unreadable(GAMERSGATE_SITE.name);
	}

	const price = Number(data.price);
	if (!Number.isFinite(price)) throw GameDetectionError.unreadable(GAMERSGATE_SITE.name);
	if (!data.isSteam) throw GameDetectionError.notOnSteam();

	const salePrice = toCents(price);
	const listPrice = Math.max(parseFullPriceCents(data.fullPrice) ?? salePrice, salePrice);

	return {
		title: data.name,
		store: {
			name: GAMERSGATE_SITE.name,
			listPrices: { [data.currency]: listPrice },
			salePrices: { [data.currency]: salePrice },
		},
	};
}

function readProductInPage(): GamersGatePageData | null {
	const product = document.querySelector<HTMLElement>('section.product');
	if (!product) return null;

	return {
		name: product.dataset.name ?? '',
		price: product.dataset.price ?? '',
		currency: product.dataset.currency ?? '',
		fullPrice: product.querySelector('.catalog-item--full-price')?.textContent ?? null,
		isSteam:
			product.querySelector('.product-activation-info a[href*="/activations/steam/"]') !== null,
	};
}

export async function detectGamersGateGame(tab: Tabs.Tab): Promise<ActiveGame | null> {
	if (!isGamersGateProductPage(tab.url) || tab.id === undefined) return null;

	const [mainFrame] = await browser.scripting.executeScript({
		target: { tabId: tab.id },
		func: readProductInPage,
	});

	return matchSteamApp(GAMERSGATE_SITE, parseGamersGateProduct(mainFrame?.result));
}
