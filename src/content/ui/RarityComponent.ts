import { getRarityAnalysis, RarityAnalysis } from '../../lib/utils/getRarity';
import { RARITY_CHART } from '../../lib/constants/rarityChart';
import * as dom from '../utils/DomBuilder';
import { attachTooltip } from '../../lib/utils/attachTooltip';
import { formatModifier, getModifierClass, getRarityClass } from '../../lib/utils/rarityFormat';

function getPlaytimeDesc(playtime: number): string {
	return `${playtime} hours`;
}

function createTooltipContent(
	analysis: RarityAnalysis,
	reviewSummary: string | null = null
): HTMLElement {
	const base = RARITY_CHART[analysis.baseScore];

	const scoreBreakdown = dom.createElement('div', 'score-breakdown');

	// Discount line
	const discountDiv = dom.createElement('div');
	dom.addChild(
		discountDiv,
		dom.setText(dom.createElement('span', 'breakdown-label'), 'Discount:'),
		' ',
		dom.setText(dom.createElement('span', getRarityClass(base.name)), base.name),
		' ',
		dom.setText(dom.createElement('span', 'detail-text'), `(${base.range})`)
	);
	dom.addChild(scoreBreakdown, discountDiv);

	// Review line
	if (analysis.reviewScoreUsed && analysis.reviewScore !== undefined) {
		const reviewDiv = dom.createElement('div');
		dom.addChild(
			reviewDiv,
			dom.setText(dom.createElement('span', 'breakdown-label'), 'Review Score:'),
			' ',
			dom.setText(
				dom.createElement('span', `modifier-text ${getModifierClass(analysis.reviewBonus)}`),
				formatModifier(analysis.reviewBonus)
			),
			' ',
			dom.setText(dom.createElement('span', 'detail-text'), `(${reviewSummary || 'Missing'})`)
		);
		dom.addChild(scoreBreakdown, reviewDiv);
	}

	// Playtime line
	const { playtime } = analysis;
	if (analysis.playtimeUsed && playtime !== undefined) {
		const playtimeClass = analysis.isRecentlyReleased ? 'lootscout-disabled' : '';
		const playtimeDiv = dom.createElement('div', playtimeClass);
		dom.addChild(
			playtimeDiv,
			dom.setText(dom.createElement('span', 'breakdown-label'), 'Playtime:'),
			' ',
			dom.setText(
				dom.createElement('span', `modifier-text ${getModifierClass(analysis.playtimeBonus)}`),
				formatModifier(analysis.playtimeBonus)
			),
			' ',
			dom.setText(dom.createElement('span', 'detail-text'), `(${getPlaytimeDesc(playtime)})`)
		);
		dom.addChild(scoreBreakdown, playtimeDiv);
	}

	const finalRarity = dom.addChild(
		dom.createElement('div', 'final-rarity'),
		dom.setText(dom.createElement('strong', getRarityClass(analysis.name)), analysis.name)
	);

	return dom.addChild(dom.createElement('div'), scoreBreakdown, finalRarity);
}

export async function createRarityComponent(
	percentage: number,
	reviewScore: number | null = null,
	playtime: number | null = null,
	reviewSummary: string | null = null,
	isRecentlyReleased: boolean = false
): Promise<HTMLElement> {
	const analysis = await getRarityAnalysis(percentage, reviewScore, playtime, isRecentlyReleased);

	const container = dom.createElement('div', 'deal_rarity deal_rarity_corner');

	const badge = dom.setAttribute(
		dom.setText(
			dom.createElement('button', `rarity-badge ${getRarityClass(analysis.name)}`),
			analysis.name
		),
		'aria-label',
		`${analysis.name}, show deal analysis`
	);

	const tooltip = dom.addChild(
		dom.createElement('div', 'rarity-tooltip'),
		dom.setText(dom.createElement('div', 'tooltip-header'), 'Deal Analysis:'),
		createTooltipContent(analysis, reviewSummary)
	);

	dom.addChild(container, badge, tooltip);
	attachTooltip(badge, tooltip);

	return container;
}
