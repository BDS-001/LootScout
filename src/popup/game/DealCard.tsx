import { ReactNode } from 'react';
import { RarityAnalysis } from '../../lib/utils/getRarity';
import { formatPrice } from '../../lib/utils/PriceUtils';
import { GameCard } from './GameSections';
import RarityBadge from './RarityBadge';

interface DealCardProps {
	label: string;
	price: number;
	currency: string;
	discount: number;
	costPerHour?: number;
	rarity: RarityAnalysis;
	reviewSummary?: string;
	children: ReactNode;
}

export default function DealCard({
	label,
	price,
	currency,
	discount,
	costPerHour,
	rarity,
	reviewSummary,
	children,
}: Readonly<DealCardProps>) {
	return (
		<GameCard label={label} badge={<RarityBadge analysis={rarity} reviewSummary={reviewSummary} />}>
			<div className="deal-price-row">
				<p className="deal-price">
					{formatPrice(price, currency)} <span className="deal-discount">({discount}% off)</span>
				</p>
				{costPerHour ? (
					<p className="deal-meta">{formatPrice(costPerHour, currency)} per hour</p>
				) : null}
			</div>
			{children}
		</GameCard>
	);
}
