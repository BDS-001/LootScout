import { AppSettings } from '../shared/types';

export const DEFAULT_SETTINGS: AppSettings = {
	apiKey: '',
	modifiers: {
		playtime: {
			active: true,
			criticalBonus: { effect: 2, threshold: 60, active: true },
			bonus: { effect: 1, threshold: 30, active: true },
			penalty: { effect: -1, threshold: 5, active: true },
			criticalPenalty: { effect: -3, threshold: 1, active: false },
		},
		review: {
			active: true,
			criticalBonus: { effect: 2, threshold: 9, active: false },
			bonus: { effect: 1, threshold: 9, active: true },
			penalty: { effect: -1, threshold: 4, active: true },
			criticalPenalty: { effect: -2, threshold: 1, active: true },
		},
	},
	showDealsOnPage: {
		steam: true,
	},
};
