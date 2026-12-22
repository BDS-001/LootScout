import { findSteamAppId } from '../api/SteamSearchApi';
import { getRegion } from '../services/SettingsService';
import { GameDetectionError } from './GameDetectionError';
import { ActiveGame, SiteProduct } from './types';

export async function matchSteamApp({ title, store }: SiteProduct): Promise<ActiveGame> {
	const appId = await findSteamAppId(title, await getRegion());
	if (!appId) throw GameDetectionError.steamAppNotFound();

	return { appId, appName: title, store };
}
