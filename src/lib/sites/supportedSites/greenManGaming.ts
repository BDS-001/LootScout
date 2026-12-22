import browser, { type Tabs } from 'webextension-polyfill';
import { GREEN_MAN_GAMING_SITE } from '../../constants/supportedSites';
import { GameDetectionError } from '../GameDetectionError';
import { isObject } from '../../utils/typeGuards';
import { toCents } from '../../utils/PriceUtils';
import { ActiveGame } from '../types';

export const GREEN_MAN_GAMING_HOST = new URL(GREEN_MAN_GAMING_SITE.url).hostname;
const GAME_PATH_PATTERN = /^\/(?:[a-z]{2}\/)?games\/[\w-]+/;
const GAMES_DATA_PATTERN = /var games = (\{.*\});/;
const VISIBLE_EDITION_PATTERN = /var visibleEditionId = '(?<id>[^']+)'/;

interface GmgEdition {
	Id: string;
	GameName: string;
	SteamAppId: string;
	Price: number;
	OldPrice: number;
	Drm: string[];
}

interface GmgPlatform {
	Editions: unknown[];
}

interface GmgGamesData {
	Currency: string;
	platforms: unknown[];
}

function isStringArray(value: unknown): value is string[] {
	return Array.isArray(value) && value.every((item) => typeof item === 'string');
}

function isGamesData(value: unknown): value is GmgGamesData {
	return isObject(value) && typeof value.Currency === 'string' && Array.isArray(value.platforms);
}

function isPlatform(value: unknown): value is GmgPlatform {
	return isObject(value) && Array.isArray(value.Editions);
}

function isEdition(value: unknown): value is GmgEdition {
	return (
		isObject(value) &&
		typeof value.Id === 'string' &&
		typeof value.GameName === 'string' &&
		typeof value.SteamAppId === 'string' &&
		typeof value.Price === 'number' &&
		typeof value.OldPrice === 'number' &&
		isStringArray(value.Drm)
	);
}

function parseJson(text: string): unknown {
	try {
		return JSON.parse(text);
	} catch {
		return null;
	}
}

export function isGmgGamePage(url: string | undefined): boolean {
	if (!url || !URL.canParse(url)) return false;

	const { hostname, pathname } = new URL(url);
	return hostname === GREEN_MAN_GAMING_HOST && GAME_PATH_PATTERN.test(pathname);
}

export function parseGmgPageScript(script: string): ActiveGame {
	const json = GAMES_DATA_PATTERN.exec(script)?.[1];
	const editionId = VISIBLE_EDITION_PATTERN.exec(script)?.groups?.id;
	const data = json ? parseJson(json) : null;
	if (!editionId || !isGamesData(data)) {
		throw GameDetectionError.unreadable(GREEN_MAN_GAMING_SITE.name);
	}

	const edition = data.platforms
		.filter(isPlatform)
		.flatMap((platform) => platform.Editions)
		.filter(isEdition)
		.find(({ Id }) => Id === editionId);
	if (!edition) throw GameDetectionError.unreadable(GREEN_MAN_GAMING_SITE.name);
	if (!edition.SteamAppId || !edition.Drm.includes('steam')) throw GameDetectionError.notOnSteam();

	return {
		site: GREEN_MAN_GAMING_SITE,
		appId: edition.SteamAppId,
		appName: edition.GameName,
		store: {
			name: GREEN_MAN_GAMING_SITE.name,
			listPrices: { [data.Currency]: toCents(Math.max(edition.OldPrice, edition.Price)) },
			salePrices: { [data.Currency]: toCents(edition.Price) },
		},
	};
}

function readGamesScriptInPage(): string | null {
	return [...document.scripts].find((script) => script.text.includes('var games ='))?.text ?? null;
}

export async function detectGreenManGamingGame(tab: Tabs.Tab): Promise<ActiveGame | null> {
	if (!isGmgGamePage(tab.url) || tab.id === undefined) return null;

	const [mainFrame] = await browser.scripting.executeScript({
		target: { tabId: tab.id },
		func: readGamesScriptInPage,
	});

	if (typeof mainFrame?.result !== 'string') {
		throw GameDetectionError.unreadable(GREEN_MAN_GAMING_SITE.name);
	}

	return parseGmgPageScript(mainFrame.result);
}
