import { SteamAppDetails } from '../lib/api/SteamStoreApi';
import { FANATICAL_SITE, STEAM_SITE } from '../lib/constants/supportedSites';
import { STEAM_PERMISSION_INSTRUCTIONS } from '../lib/constants/messages';
import { getSettings, updateSettings } from '../lib/services/SettingsService';
import { ApiError, ProcessedGameData } from '../lib/shared/types';
import { ActiveGame } from '../lib/sites/types';
import { normalizeResponse } from '../lib/transformers/ResponseFormatter';
import { ProcessedSteamReviews } from '../lib/transformers/SteamReviewProcessor';
import { calculateDiscount } from '../lib/utils/PriceUtils';

const APP_ID = '489830';
const TITLE = 'The Elder Scrolls V: Skyrim Special Edition';
const CURRENCY = 'CAD';
const DEAL_URL = 'https://gg.deals/game/the-elder-scrolls-v-skyrim-special-edition/';

const REVIEWS: ProcessedSteamReviews = {
	totalReviews: 120000,
	positivePercentage: 94,
	reviewSummary: 'Overwhelmingly Positive',
	reviewScore: 9,
	averagePlaytime: 85,
};

interface GameOptions {
	steamDetails?: Partial<SteamAppDetails>;
	steamPrice?: { initial: number; final: number };
	reviews?: ProcessedSteamReviews;
}

function daysAgo(days: number): string {
	const date = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
	return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

function buildGame({
	steamDetails,
	steamPrice = { initial: 5349, final: 5349 },
	reviews = REVIEWS,
}: GameOptions = {}): ProcessedGameData {
	const priceOverview = {
		currency: CURRENCY,
		...steamPrice,
		discount_percent: calculateDiscount(steamPrice.initial, steamPrice.final),
	};

	const response = normalizeResponse(
		{
			success: true,
			data: {
				appId: APP_ID,
				steamStoreData: {
					success: true,
					data: {
						[APP_ID]: {
							success: true,
							data: {
								name: TITLE,
								steam_appid: Number(APP_ID),
								is_free: false,
								price_overview: priceOverview,
								release_date: { coming_soon: false, date: '28 Oct, 2016' },
								...steamDetails,
							},
						},
					},
				},
				dealData: {
					success: true,
					data: {
						[APP_ID]: {
							title: TITLE,
							url: DEAL_URL,
							prices: { currentRetail: 877, historicalRetail: 699, currency: CURRENCY },
						},
					},
				},
				steamReviewData: null,
			},
		},
		reviews
	);

	if (!response.success) throw new Error(response.data.message);
	return response.data;
}

export const GAMES = {
	betterDealElsewhere: buildGame(),
	steamHistoricalLow: buildGame({ steamPrice: { initial: 5349, final: 699 } }),
	steamBestCurrentDeal: buildGame({ steamPrice: { initial: 5349, final: 799 } }),
	recentlyReleased: buildGame({
		steamDetails: { release_date: { coming_soon: false, date: daysAgo(5) } },
	}),
	withoutPlaytime: buildGame({ reviews: { ...REVIEWS, averagePlaytime: 0 } }),
	freeToPlay: buildGame({ steamDetails: { is_free: true, price_overview: undefined } }),
	comingSoon: buildGame({
		steamDetails: { release_date: { coming_soon: true, date: 'Coming 2027' } },
	}),
} satisfies Record<string, ProcessedGameData>;

export const STEAM_GAME: ActiveGame = { site: STEAM_SITE, appId: APP_ID, appName: TITLE };

export const FANATICAL_GAME: ActiveGame = {
	...STEAM_GAME,
	site: FANATICAL_SITE,
	store: { name: FANATICAL_SITE.name, listPrices: { CAD: 5349 }, salePrices: { CAD: 749 } },
};

export const ERRORS = {
	missingData: {
		name: 'Data Error',
		message: 'Required data not found in API responses',
		code: 0,
		status: 0,
	},
	rateLimited: {
		name: 'GG.deals API Error',
		message: 'GG.deals: HTTP 429: Too Many Requests',
		code: 429,
		status: 429,
	},
	connectionFailed: {
		name: 'GG.deals API Error',
		message: 'GG.deals: Failed to fetch',
		code: 0,
		status: 0,
	},
	missingPermission: {
		name: 'MissingSteamPermission',
		message: STEAM_PERMISSION_INSTRUCTIONS,
		code: 0,
		status: 0,
	},
	communicationFailed: {
		name: 'CommunicationError',
		message: 'Failed to communicate with extension background',
		code: 0,
		status: 0,
	},
} satisfies Record<string, ApiError>;

export async function disablePlaytimeModifier(): Promise<void> {
	const { modifiers } = await getSettings();
	await updateSettings({
		modifiers: { ...modifiers, playtime: { ...modifiers.playtime, active: false } },
	});
}
