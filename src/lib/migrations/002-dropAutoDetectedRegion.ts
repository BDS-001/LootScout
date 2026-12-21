import { STORAGE_KEYS } from '../constants/storageKeys';
import {
	getStorageItem,
	setStorageItem,
	removeStorageItem,
	isBoolean,
	isRecord,
} from '../services/StorageService';

export const dropAutoDetectedRegion = async (): Promise<void> => {
	const wasChosenByUser = await getStorageItem('region_manually_set', isBoolean);
	const settings = await getStorageItem(STORAGE_KEYS.settings, isRecord);
	if (!wasChosenByUser && settings) {
		delete settings.region;
		await setStorageItem(STORAGE_KEYS.settings, settings);
	}
	await removeStorageItem('region_manually_set');
};
