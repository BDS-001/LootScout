import { DealAnalysis, ProcessedGameData, StorePrice } from '../shared/types';
import { StoreListing } from '../sites/types';
import { STEAM_SITE } from '../constants/supportedSites';
import { getRarityAnalysis, RarityAnalysis } from '../utils/getRarity';
import { isRecentlyReleased } from '../utils/gameAge';
import { calculateDiscount } from '../utils/PriceUtils';
import { analyzeDeal, getStoreDealStatus, StoreDealStatus } from './PriceCalculator';

export interface Store {
	name: string;
	price: StorePrice;
}

export interface GameDealsData {
	store: Store & { status: StoreDealStatus };
	deal: NonNullable<ProcessedGameData['deal']>;
	currentBest: DealAnalysis;
	historicalBest: DealAnalysis;
	rarities: {
		store: RarityAnalysis;
		currentBest: RarityAnalysis;
		historicalBest: RarityAnalysis;
	};
}

export function resolveStore(game: ProcessedGameData, listing: StoreListing | undefined): Store {
	const currency = game.deal?.currency;
	const initial = currency ? listing?.listPrices[currency] : undefined;
	const final = currency ? listing?.salePrices[currency] : undefined;

	if (listing && currency && initial !== undefined && final !== undefined) {
		return {
			name: listing.name,
			price: { currency, initial, final, discount_percent: calculateDiscount(initial, final) },
		};
	}

	return { name: STEAM_SITE.name, price: game.steam };
}

export async function summarizeDeals(
	game: ProcessedGameData,
	store: Store
): Promise<GameDealsData | null> {
	const { deal } = game;
	if (!deal) return null;

	const currentBest = analyzeDeal(store.price, deal.currentBest);
	const historicalBest = analyzeDeal(store.price, deal.historicalBest);
	const status = getStoreDealStatus(
		store.name,
		store.price.final <= deal.currentBest,
		store.price.final <= deal.historicalBest
	);

	const isRecent = isRecentlyReleased(game.releaseDate);
	const analyze = (discount: number) =>
		getRarityAnalysis(discount, game.steam.reviewScore, game.steam.averagePlaytime, isRecent);

	const [storeRarity, currentRarity, historicalRarity] = await Promise.all([
		analyze(store.price.discount_percent),
		analyze(currentBest.rawDiscount),
		analyze(historicalBest.rawDiscount),
	]);

	return {
		store: { ...store, status },
		deal,
		currentBest,
		historicalBest,
		rarities: { store: storeRarity, currentBest: currentRarity, historicalBest: historicalRarity },
	};
}
