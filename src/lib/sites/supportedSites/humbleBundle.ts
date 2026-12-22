import browser, { type Tabs } from 'webextension-polyfill';
import { HUMBLE_BUNDLE_SITE } from '../../constants/supportedSites';
import { findSteamAppId } from '../../api/SteamSearchApi';
import { getRegion } from '../../services/SettingsService';
import { GameDetectionError } from '../GameDetectionError';
import { isObject } from '../../utils/typeGuards';
import { ActiveGame, StoreListing } from '../types';

export const HUMBLE_BUNDLE_HOST = new URL(HUMBLE_BUNDLE_SITE.url).hostname;
const STORE_PAGE_PATH_PATTERN = /^\/store\/[\w-]+\/?$/;
const FLIGHT_CHUNK_PATTERN = /self\.__next_f\.push\(\[1,("(?:[^"\\]|\\.)*")\]\)/g;
const STORE_PAGE_MARKER = '{"storePage":';

interface HumbleStorePage {
	title: string;
	distributions: unknown[];
}

interface HumbleDistribution {
	isDefault: boolean;
	platforms: string[];
}

interface HumblePrice {
	currencyCode: string;
	centAmount: number;
}

interface HumbleDisplayPrice {
	currentPrice: HumblePrice;
	basePrice: HumblePrice;
}

export interface HumbleProduct {
	title: string;
	store?: StoreListing;
}

function isStorePage(value: unknown): value is HumbleStorePage {
	return isObject(value) && typeof value.title === 'string' && Array.isArray(value.distributions);
}

function isDistribution(value: unknown): value is HumbleDistribution {
	return (
		isObject(value) &&
		typeof value.isDefault === 'boolean' &&
		Array.isArray(value.platforms) &&
		value.platforms.every((platform) => typeof platform === 'string')
	);
}

function isPrice(value: unknown): value is HumblePrice {
	return (
		isObject(value) &&
		typeof value.currencyCode === 'string' &&
		typeof value.centAmount === 'number'
	);
}

function isDisplayPrice(value: unknown): value is HumbleDisplayPrice {
	return isObject(value) && isPrice(value.currentPrice) && isPrice(value.basePrice);
}

function parseJson(text: string): unknown {
	try {
		return JSON.parse(text);
	} catch {
		return null;
	}
}

function readFlightData(html: string): string {
	return [...html.matchAll(FLIGHT_CHUNK_PATTERN)]
		.map(([, chunk]) => parseJson(chunk))
		.filter((chunk) => typeof chunk === 'string')
		.join('');
}

function readObjectText(text: string, start: number): string {
	let depth = 0;
	let inString = false;
	let escaped = false;

	for (let index = start; index < text.length; index++) {
		const char = text[index];
		if (escaped) {
			escaped = false;
		} else if (inString) {
			escaped = char === '\\';
			inString = char !== '"';
		} else if (char === '"') {
			inString = true;
		} else if (char === '{') {
			depth++;
		} else if (char === '}') {
			depth--;
			if (depth === 0) return text.slice(start, index + 1);
		}
	}

	return '';
}

function toStoreListing(displayPrice: unknown): StoreListing | undefined {
	if (!isDisplayPrice(displayPrice)) return undefined;

	const { currentPrice, basePrice } = displayPrice;
	return {
		name: HUMBLE_BUNDLE_SITE.name,
		listPrices: {
			[basePrice.currencyCode]: Math.max(basePrice.centAmount, currentPrice.centAmount),
		},
		salePrices: { [currentPrice.currencyCode]: currentPrice.centAmount },
	};
}

export function isHumbleStorePage(url: string | undefined): boolean {
	if (!url || !URL.canParse(url)) return false;

	const { hostname, pathname } = new URL(url);
	return hostname === HUMBLE_BUNDLE_HOST && STORE_PAGE_PATH_PATTERN.test(pathname);
}

export function parseHumblePage(html: string): HumbleProduct | null {
	const flight = readFlightData(html);
	const start = flight.indexOf(STORE_PAGE_MARKER);
	if (start === -1) return null;

	const data = parseJson(readObjectText(flight, start));
	if (!isObject(data) || !isStorePage(data.storePage)) {
		throw GameDetectionError.unreadable(HUMBLE_BUNDLE_SITE.name);
	}

	const distributions = data.storePage.distributions.filter(isDistribution);
	const distribution = distributions.find(({ isDefault }) => isDefault) ?? distributions[0];
	if (!distribution) throw GameDetectionError.unreadable(HUMBLE_BUNDLE_SITE.name);
	if (!distribution.platforms.includes('steam')) throw GameDetectionError.notOnSteam();

	return { title: data.storePage.title, store: toStoreListing(data.displayPrice) };
}

async function fetchPageHtmlInPage(): Promise<string | null> {
	const response = await fetch(location.href);
	return response.ok ? response.text() : null;
}

export async function detectHumbleBundleGame(tab: Tabs.Tab): Promise<ActiveGame | null> {
	if (!isHumbleStorePage(tab.url) || tab.id === undefined) return null;

	const [mainFrame] = await browser.scripting.executeScript({
		target: { tabId: tab.id },
		func: fetchPageHtmlInPage,
	});

	if (typeof mainFrame?.result !== 'string') {
		throw GameDetectionError.unreadable(HUMBLE_BUNDLE_SITE.name);
	}

	const product = parseHumblePage(mainFrame.result);
	if (!product) return null;

	const appId = await findSteamAppId(product.title, await getRegion());
	if (!appId) throw GameDetectionError.steamAppNotFound();

	return { appId, appName: product.title, store: product.store };
}
