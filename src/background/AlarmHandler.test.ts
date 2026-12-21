import { beforeEach, describe, expect, it, vi } from 'vitest';

const { alarms, onStartup, cleanupExpiredCache } = vi.hoisted(() => ({
	alarms: {
		get: vi.fn(),
		create: vi.fn(),
		onAlarm: { addListener: vi.fn() },
	},
	onStartup: { addListener: vi.fn() },
	cleanupExpiredCache: vi.fn(),
}));

vi.mock('webextension-polyfill', () => ({
	default: { alarms, runtime: { onStartup } },
}));
vi.mock('../lib/services/CacheService', () => ({ cleanupExpiredCache }));

import { AlarmManager } from './AlarmHandler';

describe('AlarmManager.initialize', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		cleanupExpiredCache.mockResolvedValue(0);
	});

	it('creates the cleanup alarm when none exists', async () => {
		alarms.get.mockResolvedValue(undefined);

		await new AlarmManager().initialize();

		expect(alarms.get).toHaveBeenCalledWith('cache-cleanup');
		expect(alarms.create).toHaveBeenCalledWith('cache-cleanup', {
			delayInMinutes: 120,
			periodInMinutes: 120,
		});
	});

	it('leaves an existing alarm alone so its timer is not restarted', async () => {
		alarms.get.mockResolvedValue({ name: 'cache-cleanup', scheduledTime: Date.now() + 1000 });

		await new AlarmManager().initialize();

		expect(alarms.create).not.toHaveBeenCalled();
	});

	it('does not run a cache cleanup just because the worker started', async () => {
		alarms.get.mockResolvedValue(undefined);

		await new AlarmManager().initialize();

		expect(cleanupExpiredCache).not.toHaveBeenCalled();
	});

	it('registers its listeners synchronously, before the first await', async () => {
		alarms.get.mockResolvedValue(undefined);

		const pending = new AlarmManager().initialize();

		expect(alarms.onAlarm.addListener).toHaveBeenCalledTimes(1);
		expect(onStartup.addListener).toHaveBeenCalledTimes(1);
		await pending;
	});

	it('still registers listeners if checking the alarm fails', async () => {
		alarms.get.mockRejectedValue(new Error('boom'));

		await expect(new AlarmManager().initialize()).resolves.toBeUndefined();

		expect(alarms.onAlarm.addListener).toHaveBeenCalledTimes(1);
		expect(alarms.create).not.toHaveBeenCalled();
	});
});

describe('AlarmManager listeners', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		cleanupExpiredCache.mockResolvedValue(0);
		alarms.get.mockResolvedValue({ name: 'cache-cleanup' });
	});

	it('cleans the cache when the cleanup alarm fires, and only for that alarm', async () => {
		await new AlarmManager().initialize();
		const onAlarm = alarms.onAlarm.addListener.mock.calls[0][0];

		await onAlarm({ name: 'something-else' });
		expect(cleanupExpiredCache).not.toHaveBeenCalled();

		await onAlarm({ name: 'cache-cleanup' });
		expect(cleanupExpiredCache).toHaveBeenCalledTimes(1);
	});

	it('cleans the cache on browser startup', async () => {
		await new AlarmManager().initialize();
		const onStartupHandler = onStartup.addListener.mock.calls[0][0];

		await onStartupHandler();

		expect(cleanupExpiredCache).toHaveBeenCalledTimes(1);
	});
});
