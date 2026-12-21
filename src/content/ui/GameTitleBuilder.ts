import * as dom from '../utils/DomBuilder';
import { attachTooltip } from './Tooltip';
import { isRecentlyReleased, RECENT_RELEASE_THRESHOLD_DAYS } from '../utils/gameAge';

function createPlaytimeAsterisk(includePlaytime: boolean): HTMLElement {
	const asterisk = dom.setAttribute(
		dom.setText(dom.createElement('button', 'playtime-asterisk') as HTMLButtonElement, '*'),
		'aria-label',
		'Recently released, show playtime note'
	) as HTMLButtonElement;

	const tooltip = dom.createElement('div', 'rarity-tooltip');
	const line1 = dom.setText(
		dom.createElement('div'),
		`Recently released (< ${RECENT_RELEASE_THRESHOLD_DAYS} days)`
	);
	const line2 = dom.setText(dom.createElement('div'), 'Playtime data may be limited.');

	dom.addChild(tooltip, line1, line2);
	if (includePlaytime) {
		const line3 = dom.setText(
			dom.createElement('div'),
			'Playtime is not affecting the deal rarity'
		);
		dom.addChild(tooltip, line3);
	}

	attachTooltip(asterisk, tooltip);
	return dom.addChild(dom.createElement('span'), asterisk, tooltip);
}

export function createGameTitleSection(
	title: string,
	averagePlaytime?: number,
	releaseDate?: string,
	includePlaytime: boolean = true
): HTMLElement {
	const titleSection = dom.createElement('div', 'game-title-section');
	const titleDiv = dom.setText(dom.createElement('div', 'game-title'), title);
	dom.addChild(titleSection, titleDiv);

	if (averagePlaytime && averagePlaytime > 0) {
		const playtimeDiv = dom.createElement('div', 'game-playtime');
		dom.setText(playtimeDiv, `Average playtime: ${averagePlaytime} hours`);

		if (releaseDate && isRecentlyReleased(releaseDate)) {
			dom.addChild(playtimeDiv, createPlaytimeAsterisk(includePlaytime));
		}

		dom.addChild(titleSection, playtimeDiv);
	}

	return titleSection;
}
