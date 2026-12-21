import { STORAGE_KEYS } from '../constants/storageKeys';
import { getStorageItem, setStorageItem, isNumber } from '../services/StorageService';
import { moveLegacyApiKey } from './001-moveLegacyApiKey';
import { dropAutoDetectedRegion } from './002-dropAutoDetectedRegion';

type Migration = () => Promise<void>;

const migrations: Migration[] = [moveLegacyApiKey, dropAutoDetectedRegion];

const runMigrationsFrom = async (version: number): Promise<void> => {
	const migration = migrations[version];
	if (!migration) return;

	await migration();
	await setStorageItem(STORAGE_KEYS.schemaVersion, version + 1);
	await runMigrationsFrom(version + 1);
};

export const runMigrations = async (): Promise<void> => {
	const applied = (await getStorageItem(STORAGE_KEYS.schemaVersion, isNumber)) ?? 0;
	await runMigrationsFrom(applied);
};

let migrated: Promise<void> | null = null;

export const ensureStorageMigrated = (): Promise<void> => {
	migrated ??= runMigrations().catch((error: unknown) => {
		migrated = null;
		throw error;
	});
	return migrated;
};
