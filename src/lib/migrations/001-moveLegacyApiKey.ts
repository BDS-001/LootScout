import { STORAGE_KEYS } from '../constants/storageKeys';
import {
	getStorageItem,
	setStorageItem,
	removeStorageItem,
	isRecord,
	isString,
} from '../services/StorageService';

export const moveLegacyApiKey = async (): Promise<void> => {
	const legacyKey = await getStorageItem('apiKey', isString);
	if (legacyKey) {
		const settings = (await getStorageItem(STORAGE_KEYS.settings, isRecord)) ?? {};
		if (!settings.apiKey) {
			await setStorageItem(STORAGE_KEYS.settings, { ...settings, apiKey: legacyKey });
		}
		await removeStorageItem('apiKey');
	}
	await removeStorageItem('legacy_migration_done');
};
