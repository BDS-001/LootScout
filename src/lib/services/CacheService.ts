import { getStorageItem, setStorageItem, isRecord, TypeGuard } from './StorageService';
import { debug } from '../utils/debug';
import browser from 'webextension-polyfill';

const DEFAULT_CACHE_DURATION = 30 * 60 * 1000; // 30 minutes

interface CacheTiming {
	timestamp: number;
	maxAge?: number;
}

interface CacheEntry<T> extends CacheTiming {
	data: T;
}

const isCacheTiming = (value: unknown): value is CacheTiming =>
	isRecord(value) &&
	typeof value.timestamp === 'number' &&
	(value.maxAge === undefined || typeof value.maxAge === 'number');

const cacheEntryGuard =
	<T>(dataGuard: TypeGuard<T>): TypeGuard<CacheEntry<T>> =>
	(value: unknown): value is CacheEntry<T> =>
		isCacheTiming(value) && isRecord(value) && dataGuard(value.data);

const isExpired = ({ timestamp, maxAge = DEFAULT_CACHE_DURATION }: CacheTiming): boolean =>
	Date.now() - timestamp >= maxAge;

export const getCacheItem = async <T>(key: string, guard: TypeGuard<T>): Promise<T | null> => {
	const cached = await getStorageItem(key, cacheEntryGuard(guard));
	return cached?.data || null;
};

export const getCacheItemWithExpiry = async <T>(
	key: string,
	guard: TypeGuard<T>
): Promise<T | null> => {
	const cached = await getStorageItem(key, cacheEntryGuard(guard));

	if (!cached?.timestamp || !cached.data) {
		return null;
	}

	if (isExpired(cached)) {
		await clearCacheItem(key);
		return null;
	}

	return cached.data;
};

export const setCacheItem = async <T>(
	key: string,
	data: T,
	maxAge: number = DEFAULT_CACHE_DURATION
): Promise<void> => {
	const entry: CacheEntry<T> = { timestamp: Date.now(), maxAge, data };
	await setStorageItem(key, entry);
};

export const clearCacheItem = async (key: string): Promise<void> => {
	await setStorageItem(key, null);
};

export const cleanupExpiredCache = async (): Promise<number> => {
	try {
		const storage = await browser.storage.local.get();
		let count = 0;
		const keysToRemove: string[] = [];

		for (const [key, value] of Object.entries(storage)) {
			if (isCacheTiming(value) && isExpired(value)) {
				keysToRemove.push(key);
				count++;
			}
		}

		if (keysToRemove.length > 0) {
			await browser.storage.local.remove(keysToRemove);
		}

		return count;
	} catch (error) {
		debug.error('Cache cleanup failed:', error);
		return 0;
	}
};
