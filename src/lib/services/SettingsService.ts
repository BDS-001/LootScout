import browser from 'webextension-polyfill';
import { getStorageItem, setStorageItem, isRecord, TypeGuard } from './StorageService';
import { ensureStorageMigrated } from '../migrations/StorageMigrations';
import { STORAGE_KEYS } from '../constants/storageKeys';
import { RegionCode, AppSettings, ModifierSettings } from '../shared/types';
import regionMap from '../constants/regionMap';
import { DEFAULT_SETTINGS } from '../constants/defaultSettings';
import {
	parseSteamCountryCode,
	getBrowserLanguageRegion,
	isValidRegion,
} from '../parsers/LanguageParser';
import { debug } from '../utils/debug';

const isStoredSettings: TypeGuard<Partial<AppSettings>> = (
	value: unknown
): value is Partial<AppSettings> => isRecord(value);

const mergeModifierConfig = (
	def: ModifierSettings['playtime'],
	stored?: Partial<ModifierSettings['playtime']>
): ModifierSettings['playtime'] => ({
	...def,
	...stored,
	criticalBonus: { ...def.criticalBonus, ...stored?.criticalBonus },
	bonus: { ...def.bonus, ...stored?.bonus },
	penalty: { ...def.penalty, ...stored?.penalty },
	criticalPenalty: { ...def.criticalPenalty, ...stored?.criticalPenalty },
});

const mergeModifiers = (stored?: ModifierSettings): ModifierSettings => ({
	playtime: mergeModifierConfig(DEFAULT_SETTINGS.modifiers.playtime, stored?.playtime),
	review: mergeModifierConfig(DEFAULT_SETTINGS.modifiers.review, stored?.review),
});

export const getSettings = async (): Promise<AppSettings> => {
	await ensureStorageMigrated();
	const settings = await getStorageItem(STORAGE_KEYS.settings, isStoredSettings);
	return {
		...DEFAULT_SETTINGS,
		...settings,
		modifiers: mergeModifiers(settings?.modifiers),
		showDealsOnPage: { ...DEFAULT_SETTINGS.showDealsOnPage, ...settings?.showDealsOnPage },
	};
};

export const updateSettings = async (newSettings: Partial<AppSettings>): Promise<void> => {
	const currentSettings = await getSettings();
	const updatedSettings = { ...currentSettings, ...newSettings };
	await setStorageItem(STORAGE_KEYS.settings, updatedSettings);
};

export const getApiKey = async (): Promise<string> => {
	const settings = await getSettings();
	return settings.apiKey;
};

export const updateApiKey = async (apiKey: string): Promise<void> => {
	await updateSettings({ apiKey });
};

export const getRegion = async (): Promise<RegionCode> => {
	const { region } = await getSettings();
	return region ?? (await detectRegion());
};

export const updateRegion = async (region: string): Promise<void> => {
	if (!isValidRegion(region)) {
		throw new Error(`Invalid region code: ${region}`);
	}

	await updateSettings({ region });
};

const detectRegion = async (): Promise<RegionCode> => {
	try {
		const cookie = await browser.cookies.get({
			url: 'https://store.steampowered.com',
			name: 'steamCountry',
		});
		const steamRegion = parseSteamCountryCode(cookie?.value);
		if (steamRegion) return steamRegion;
	} catch (error) {
		debug.warn('Steam region detection failed:', error);
	}

	return getBrowserLanguageRegion();
};

export const getRegionInfo = (regionCode: RegionCode) => {
	return regionMap[regionCode];
};
