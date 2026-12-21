import { calculateDiscount, calculateSavings } from '../utils/PriceUtils';
import { SteamPriceOverview } from '../api/SteamStoreApi';
import { GgDealsGameData } from '../api/GgDealsApi';
import { DealAnalysis, StorePrice } from '../shared/types';

export interface StoreDealStatus {
	text: string;
	className: string;
}

export function getStoreDealStatus(
	storeName: string,
	isBestCurrent: boolean,
	isBestHistorical: boolean
): StoreDealStatus {
	if (isBestHistorical) {
		return {
			text: `${storeName} is offering the historical low`,
			className: 'store_historical_low',
		};
	}

	if (isBestCurrent) {
		return {
			text: `${storeName} has the best current deal`,
			className: 'store_current_best',
		};
	}

	return {
		text: 'Better deal available',
		className: 'store_better_elsewhere',
	};
}

export function analyzeDeal(
	store: Pick<StorePrice, 'initial' | 'final'>,
	dealPrice: number
): DealAnalysis {
	return {
		rawDiscount: calculateDiscount(store.initial, dealPrice),
		discount: calculateDiscount(store.final, dealPrice),
		savings: calculateSavings(store.final, dealPrice),
	};
}

export function calculatePriceMetrics(
	steamPriceOverview: SteamPriceOverview,
	ggDealsData: GgDealsGameData
) {
	const steamPrice = steamPriceOverview.final || 0;
	const steamOriginalPrice = steamPriceOverview.initial || steamPriceOverview.final || 0;
	const currentRetail = ggDealsData.prices.currentRetail;
	const historicalRetail = ggDealsData.prices.historicalRetail;

	const store = { initial: steamOriginalPrice, final: steamPrice };
	const current = analyzeDeal(store, currentRetail);
	const historical = analyzeDeal(store, historicalRetail);

	return {
		steamPrice,
		steamOriginalPrice,
		currentRetail,
		historicalRetail,
		currentRawDiscount: current.rawDiscount,
		historicalRawDiscount: historical.rawDiscount,
		currentDiscount: current.discount,
		historicalDiscount: historical.discount,
		currentSavings: current.savings,
		historicalSavings: historical.savings,
		steamIsBestCurrent: steamPrice <= currentRetail,
		steamIsBestHistorical: steamPrice <= historicalRetail,
	};
}

export function calculateCostPerHour(price: number, averagePlaytime: number): number {
	if (!averagePlaytime || averagePlaytime <= 0) return 0;
	return price / averagePlaytime;
}
