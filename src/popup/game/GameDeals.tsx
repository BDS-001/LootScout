import { DealAnalysis, ProcessedGameData } from '../../lib/shared/types';
import { formatPrice } from '../../lib/utils/PriceUtils';
import { calculateCostPerHour } from '../../lib/transformers/PriceCalculator';
import { getSafeGgDealsUrl } from '../../lib/validators/ggDealsUrl';
import ExternalLink from '../../lib/components/ExternalLink';
import DealCard from './DealCard';
import { Attribution, ResourcesCard, SteamPageButton } from './GameSections';
import { GameDealsData } from '../../lib/transformers/DealSummary';

interface ComparisonProps {
	storeName: string;
	storePrice: number;
	dealPrice: number;
	analysis: DealAnalysis;
	currency: string;
}

interface GameDealsProps {
	game: ProcessedGameData;
	deals: GameDealsData;
	showSteamPage: boolean;
}

function SavingsNote({
	storeName,
	storePrice,
	dealPrice,
	analysis,
	currency,
}: Readonly<ComparisonProps>) {
	if (storePrice === dealPrice) return <span className="deal-note">Equal to {storeName}</span>;
	if (analysis.savings < 0) return <span className="deal-note">Worse than {storeName}</span>;

	return (
		<span>
			Save extra{' '}
			<span className="positive">{formatPrice(Math.abs(analysis.savings), currency)}</span>
		</span>
	);
}

function StoreComparison(props: Readonly<ComparisonProps>) {
	return (
		<p className="deal-comparison">
			<span className="positive">{props.analysis.discount}%</span> off {props.storeName} ·{' '}
			<SavingsNote {...props} />
		</p>
	);
}

export default function GameDeals({ game, deals, showSteamPage }: Readonly<GameDealsProps>) {
	const { store, deal, currentBest, historicalBest, rarities } = deals;
	const { reviewSummary, averagePlaytime = 0 } = game.steam;
	const dealsUrl = getSafeGgDealsUrl(deal.url);

	return (
		<>
			<DealCard
				label={`${store.name} Discount Rating`}
				price={store.price.final}
				currency={store.price.currency}
				discount={store.price.discount_percent}
				costPerHour={calculateCostPerHour(store.price.final, averagePlaytime)}
				rarity={rarities.store}
				reviewSummary={reviewSummary}
			>
				<p className={`store-status ${store.status.className}`}>{store.status.text}</p>
			</DealCard>

			<DealCard
				label="Current Best Deal"
				price={deal.currentBest}
				currency={deal.currency}
				discount={currentBest.rawDiscount}
				costPerHour={calculateCostPerHour(deal.currentBest, averagePlaytime)}
				rarity={rarities.currentBest}
				reviewSummary={reviewSummary}
			>
				<StoreComparison
					storeName={store.name}
					storePrice={store.price.final}
					dealPrice={deal.currentBest}
					analysis={currentBest}
					currency={deal.currency}
				/>
			</DealCard>

			<DealCard
				label="Historical Low"
				price={deal.historicalBest}
				currency={deal.currency}
				discount={historicalBest.rawDiscount}
				costPerHour={calculateCostPerHour(deal.historicalBest, averagePlaytime)}
				rarity={rarities.historicalBest}
				reviewSummary={reviewSummary}
			>
				<StoreComparison
					storeName={store.name}
					storePrice={store.price.final}
					dealPrice={deal.historicalBest}
					analysis={historicalBest}
					currency={deal.currency}
				/>
			</DealCard>

			{dealsUrl && (
				<ExternalLink href={dealsUrl} className="primary-button">
					View All Deals on GG.deals
				</ExternalLink>
			)}
			{showSteamPage && <SteamPageButton appId={game.appId} />}

			<ResourcesCard title={game.title} appId={game.appId} />
			<Attribution includesDeals />
		</>
	);
}
