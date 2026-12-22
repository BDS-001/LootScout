import { cleanupExpiredCache } from '../lib/services/CacheService';
import { debug } from '../lib/utils/debug';
import browser from 'webextension-polyfill';

const CACHE_CLEANUP_ALARM = 'cache-cleanup';
const CACHE_CLEANUP_INTERVAL_MINUTES = 120;

export class AlarmManager {
	async performCacheCleanup() {
		try {
			const cleanedCount = await cleanupExpiredCache();
			if (cleanedCount > 0) {
				debug.log(`Cache cleanup: removed ${cleanedCount} expired items`);
			}
		} catch (error) {
			debug.error('Cache cleanup failed:', error);
		}
	}

	async initialize(): Promise<void> {
		// Listeners must be registered synchronously, before the first await, or the
		// events that wake a restarted worker are missed.
		this.setupEventListeners();

		// alarms.create() with an existing name replaces that alarm and restarts its timer.
		// The worker restarts often, so only create the alarm when it is missing (first run,
		// or browsers that clear alarms on restart).
		try {
			const existing = await browser.alarms.get(CACHE_CLEANUP_ALARM);
			if (!existing) {
				browser.alarms.create(CACHE_CLEANUP_ALARM, {
					delayInMinutes: CACHE_CLEANUP_INTERVAL_MINUTES,
					periodInMinutes: CACHE_CLEANUP_INTERVAL_MINUTES,
				});
			}
		} catch (error) {
			debug.error('Failed to schedule cache cleanup alarm:', error);
		}
	}

	setupEventListeners() {
		browser.runtime.onStartup.addListener(() => {
			void this.performCacheCleanup();
		});

		browser.alarms.onAlarm.addListener((alarm) => {
			if (alarm.name === CACHE_CLEANUP_ALARM) {
				void this.performCacheCleanup();
			}
		});
	}
}
