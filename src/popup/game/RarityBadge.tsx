import { ReactNode } from 'react';
import { RarityAnalysis } from '../../lib/utils/getRarity';
import { RARITY_CHART } from '../../lib/constants/rarityChart';
import { formatModifier, getModifierClass, getRarityClass } from '../../lib/utils/rarityFormat';
import TooltipButton from '../../lib/components/TooltipButton';

interface RarityBadgeProps {
	analysis: RarityAnalysis;
	reviewSummary?: string;
}

interface BreakdownRowProps {
	label: string;
	value: ReactNode;
	detail: string;
	disabled?: boolean;
}

function BreakdownRow({ label, value, detail, disabled = false }: Readonly<BreakdownRowProps>) {
	return (
		<p className={disabled ? 'breakdown-disabled' : undefined}>
			<span className="breakdown-label">{label}</span> {value}{' '}
			<span className="breakdown-detail">({detail})</span>
		</p>
	);
}

function Modifier({ bonus }: Readonly<{ bonus: number }>) {
	return <span className={getModifierClass(bonus)}>{formatModifier(bonus)}</span>;
}

function RarityBreakdown({ analysis, reviewSummary }: Readonly<RarityBadgeProps>) {
	const base = RARITY_CHART[analysis.baseScore];

	return (
		<>
			<p className="tooltip-header">Deal Analysis:</p>
			<BreakdownRow
				label="Discount:"
				value={<span className={getRarityClass(base.name)}>{base.name}</span>}
				detail={base.range}
			/>
			{analysis.reviewScoreUsed && analysis.reviewScore !== undefined && (
				<BreakdownRow
					label="Review Score:"
					value={<Modifier bonus={analysis.reviewBonus} />}
					detail={reviewSummary || 'Missing'}
				/>
			)}
			{analysis.playtimeUsed && analysis.playtime !== undefined && (
				<BreakdownRow
					label="Playtime:"
					value={<Modifier bonus={analysis.playtimeBonus} />}
					detail={`${analysis.playtime} hours`}
					disabled={analysis.isRecentlyReleased}
				/>
			)}
			<p className="final-rarity">
				<strong className={getRarityClass(analysis.name)}>{analysis.name}</strong>
			</p>
		</>
	);
}

export default function RarityBadge({ analysis, reviewSummary }: Readonly<RarityBadgeProps>) {
	return (
		<TooltipButton
			className="rarity-badge"
			label={`${analysis.name}, show deal analysis`}
			tooltip={<RarityBreakdown analysis={analysis} reviewSummary={reviewSummary} />}
		>
			<span className={getRarityClass(analysis.name)}>{analysis.name}</span>
		</TooltipButton>
	);
}
