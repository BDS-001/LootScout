import { findSteamAppId, normalizeGameTitle } from '../api/SteamSearchApi';
import type { SupportedSite } from '../constants/supportedSites';
import { getCacheItemWithExpiry, setCacheItem } from '../services/CacheService';
import { getRegion } from '../services/SettingsService';
import { isString } from '../services/StorageService';
import { GameDetectionError } from './GameDetectionError';
import { ActiveGame, SiteProduct } from './types';

const STEAM_APP_ID_CACHE_DURATION = 24 * 60 * 60 * 1000;

async function findCachedSteamAppId(title: string): Promise<string | null> {
	const cacheKey = `steam_app_id_${normalizeGameTitle(title)}`;
	const cachedAppId = await getCacheItemWithExpiry(cacheKey, isString);
	if (cachedAppId) return cachedAppId;

	const appId = await findSteamAppId(title, await getRegion());
	if (appId) await setCacheItem(cacheKey, appId, STEAM_APP_ID_CACHE_DURATION);
	return appId;
}

export async function matchSteamApp(
	site: SupportedSite,
	{ title, store }: SiteProduct
): Promise<ActiveGame> {
	const appId = await findCachedSteamAppId(title);
	if (!appId) throw GameDetectionError.steamAppNotFound();

	return { site, appId, appName: title, store };
}
