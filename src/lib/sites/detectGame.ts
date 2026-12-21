import type { Tabs } from 'webextension-polyfill';
import { detectSteamGame, STEAM_STORE_HOST } from './supportedSites/steam';
import { detectFanaticalGame, FANATICAL_HOST } from './supportedSites/fanatical';
import { ActiveGame } from './types';

type GameDetector = (tab: Tabs.Tab) => ActiveGame | null | Promise<ActiveGame | null>;

const DETECTORS_BY_HOST = new Map<string, GameDetector>([
	[STEAM_STORE_HOST, detectSteamGame],
	[FANATICAL_HOST, detectFanaticalGame],
]);

export async function detectGame(tab: Tabs.Tab): Promise<ActiveGame | null> {
	if (!tab.url || !URL.canParse(tab.url)) return null;

	const detect = DETECTORS_BY_HOST.get(new URL(tab.url).hostname);
	return detect ? detect(tab) : null;
}
