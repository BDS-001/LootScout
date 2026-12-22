import type { Tabs } from 'webextension-polyfill';
import { STEAM_SITE } from '../../constants/supportedSites';
import { ActiveGame } from '../types';

export const STEAM_STORE_HOST = new URL(STEAM_SITE.url).hostname;
const APP_PATH_PATTERN = /^\/app\/(?<appId>\d+)(?:\/(?<appName>[\w-]+))?/;

function formatAppName(appName: string): string {
	return appName.trim().replaceAll('_', ' ');
}

export function parseSteamAppUrl(url: string | undefined): ActiveGame | null {
	if (!url || !URL.canParse(url)) return null;

	const { hostname, pathname } = new URL(url);
	if (hostname !== STEAM_STORE_HOST) return null;

	const groups = APP_PATH_PATTERN.exec(pathname)?.groups;
	if (!groups?.appId) return null;

	return {
		site: STEAM_SITE,
		appId: groups.appId,
		appName: groups.appName ? formatAppName(groups.appName) : null,
	};
}

export function detectSteamGame(tab: Tabs.Tab): ActiveGame | null {
	return parseSteamAppUrl(tab.url);
}
