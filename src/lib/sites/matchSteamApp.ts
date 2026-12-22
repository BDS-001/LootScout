import { findSteamAppId } from '../api/SteamSearchApi';
import type { SupportedSite } from '../constants/supportedSites';
import { getRegion } from '../services/SettingsService';
import { GameDetectionError } from './GameDetectionError';
import { ActiveGame, SiteProduct } from './types';

export async function matchSteamApp(
	site: SupportedSite,
	{ title, store }: SiteProduct
): Promise<ActiveGame> {
	const appId = await findSteamAppId(title, await getRegion());
	if (!appId) throw GameDetectionError.steamAppNotFound();

	return { site, appId, appName: title, store };
}
