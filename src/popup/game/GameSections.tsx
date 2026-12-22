import { ReactNode } from 'react';
import { ProcessedGameData } from '../../lib/shared/types';
import { isRecentlyReleased, RECENT_RELEASE_THRESHOLD_DAYS } from '../../lib/utils/gameAge';
import { getResourceLinks, getSteamAppUrl } from '../../lib/utils/resourceLinks';
import ExternalLink from '../../lib/components/ExternalLink';
import TooltipButton from '../../lib/components/TooltipButton';

const GG_DEALS_URL = 'https://gg.deals/';
const STEAM_URL = 'https://store.steampowered.com/';

interface GameCardProps {
	label: string;
	badge?: ReactNode;
	children: ReactNode;
}

export function GameCard({ label, badge, children }: Readonly<GameCardProps>) {
	return (
		<section className="game-card">
			<div className="game-card-header">
				<h3 className="game-card-label">{label}</h3>
				{badge}
			</div>
			{children}
		</section>
	);
}

function PlaytimeNote({ includePlaytime }: Readonly<{ includePlaytime: boolean }>) {
	return (
		<>
			<p>Recently released (&lt; {RECENT_RELEASE_THRESHOLD_DAYS} days)</p>
			<p>Playtime data may be limited.</p>
			{includePlaytime && <p>Playtime is not affecting the deal rarity</p>}
		</>
	);
}

export function GameTitle({
	game,
	includePlaytime,
}: Readonly<{
	game: ProcessedGameData;
	includePlaytime: boolean;
}>) {
	const averagePlaytime = game.steam.averagePlaytime ?? 0;

	return (
		<div className="game-heading">
			<h2 className="game-title">{game.title}</h2>
			{averagePlaytime > 0 && (
				<p className="game-playtime">
					Average playtime: {averagePlaytime} hours
					{isRecentlyReleased(game.releaseDate) && (
						<TooltipButton
							className="playtime-note"
							label="Recently released, show playtime note"
							tooltip={<PlaytimeNote includePlaytime={includePlaytime} />}
						>
							*
						</TooltipButton>
					)}
				</p>
			)}
		</div>
	);
}

export function SteamPageButton({ appId }: Readonly<{ appId: string }>) {
	return (
		<ExternalLink href={getSteamAppUrl(appId)} className="secondary-button">
			View Steam Page
		</ExternalLink>
	);
}

export function ResourcesCard({ title, appId }: Readonly<{ title: string; appId: string }>) {
	return (
		<GameCard label="Additional Resources">
			<ul className="resource-links">
				{getResourceLinks(title, appId).map((link) => (
					<li key={link.text}>
						<ExternalLink href={link.url}>{link.text}</ExternalLink>
					</li>
				))}
			</ul>
		</GameCard>
	);
}

export function Attribution({ includesDeals }: Readonly<{ includesDeals: boolean }>) {
	return (
		<p className="attribution">
			Powered by{' '}
			{includesDeals && (
				<>
					<ExternalLink href={GG_DEALS_URL}>GG.deals</ExternalLink> and{' '}
				</>
			)}
			<ExternalLink href={STEAM_URL}>Steam</ExternalLink>.
			<br />
			Not affiliated with {includesDeals && 'GG.deals or '}Valve Corporation.
		</p>
	);
}
