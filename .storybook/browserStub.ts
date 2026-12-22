import { version } from '../package.json';

const storage = new Map<string, unknown>();

function pick(keys?: string | string[] | null): Record<string, unknown> {
	if (keys === undefined || keys === null) return Object.fromEntries(storage);

	const wanted = Array.isArray(keys) ? keys : [keys];
	return Object.fromEntries(
		wanted.filter((key) => storage.has(key)).map((key) => [key, storage.get(key)])
	);
}

function setItems(items: Record<string, unknown>): Promise<void> {
	Object.entries(items).forEach(([key, value]) => storage.set(key, value));
	return Promise.resolve();
}

function removeItems(keys: string | string[]): Promise<void> {
	(Array.isArray(keys) ? keys : [keys]).forEach((key) => storage.delete(key));
	return Promise.resolve();
}

function clearItems(): Promise<void> {
	storage.clear();
	return Promise.resolve();
}

const browserStub = {
	runtime: {
		getManifest: () => ({ version }),
		getURL: (path: string) => path,
		sendMessage: () => Promise.resolve(undefined),
	},
	tabs: {
		create: () => Promise.resolve(undefined),
	},
	cookies: {
		get: () => Promise.resolve(null),
	},
	storage: {
		local: {
			get: (keys?: string | string[] | null) => Promise.resolve(pick(keys)),
			set: setItems,
			remove: removeItems,
			clear: clearItems,
		},
	},
};

export default browserStub;
