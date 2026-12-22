import './game-view.css';
import { ApiError, ProcessedGameData } from '../../lib/shared/types';
import { getErrorDetails, getUserFriendlyError } from '../../lib/utils/errorMessages';
import { GameDealsData } from '../../lib/transformers/DealSummary';
import { GameState, useGameData } from '../hooks/useGameData';
import { ActiveGame } from '../../lib/sites/types';
import { STEAM_SITE } from '../../lib/constants/supportedSites';
import GameDeals from './GameDeals';
import { Attribution, GameCard, GameTitle, ResourcesCard, SteamPageButton } from './GameSections';

interface GameErrorProps {
	appId: string;
	appName: string | null;
	error?: ApiError;
	showSteamPage: boolean;
	onRetry: () => void;
}

interface GameContentProps {
	game: ProcessedGameData;
	deals: GameDealsData | null;
	includePlaytime: boolean;
	showSteamPage: boolean;
	onRetry: () => void;
}

const SPECIAL_STATUS_LABELS: Record<string, string> = {
	steam_free_game: 'Free to Play',
	steam_coming_soon: 'Coming Soon',
};

function GameError({ appId, appName, error, showSteamPage, onRetry }: Readonly<GameErrorProps>) {
	const details = getErrorDetails(error);

	return (
		<>
			<GameCard label="Expedition Failed">
				<p className="status-text status-error">Unable to scout for deals</p>
				<p className="status-text">{getUserFriendlyError(error)}</p>
				{details && <p className="status-details">{details}</p>}
				<button type="button" className="primary-button status-action" onClick={onRetry}>
					Try Again
				</button>
			</GameCard>
			{showSteamPage && <SteamPageButton appId={appId} />}
			{appName && <ResourcesCard title={appName} appId={appId} />}
		</>
	);
}

function GameContent({
	game,
	deals,
	includePlaytime,
	showSteamPage,
	onRetry,
}: Readonly<GameContentProps>) {
	const { status } = game.lootScout.steam;
	const specialLabel = SPECIAL_STATUS_LABELS[status.className];

	let body;
	if (deals) {
		body = <GameDeals game={game} deals={deals} showSteamPage={showSteamPage} />;
	} else if (specialLabel) {
		body = (
			<>
				<GameCard label={specialLabel}>
					<p className="status-text">{status.text}</p>
				</GameCard>
				{showSteamPage && <SteamPageButton appId={game.appId} />}
				<ResourcesCard title={game.title} appId={game.appId} />
				<Attribution includesDeals={false} />
			</>
		);
	} else {
		body = (
			<GameError
				appId={game.appId}
				appName={game.title}
				showSteamPage={showSteamPage}
				onRetry={onRetry}
			/>
		);
	}

	return (
		<>
			<GameTitle game={game} includePlaytime={includePlaytime} />
			{body}
		</>
	);
}

interface GameStateViewProps {
	activeGame: ActiveGame;
	state: GameState;
	onRetry: () => void;
}

export function GameStateView({ activeGame, state, onRetry }: Readonly<GameStateViewProps>) {
	const showSteamPage = activeGame.site !== STEAM_SITE;

	switch (state.status) {
		case 'loading':
			return (
				<GameCard label="Scouting for deals...">
					<p className="status-text">Running expedition to find the best prices</p>
				</GameCard>
			);
		case 'error':
			return (
				<GameError
					appId={activeGame.appId}
					appName={activeGame.appName}
					error={state.error}
					showSteamPage={showSteamPage}
					onRetry={onRetry}
				/>
			);
		case 'success':
			return (
				<GameContent
					game={state.game}
					deals={state.deals}
					includePlaytime={state.includePlaytime}
					showSteamPage={showSteamPage}
					onRetry={onRetry}
				/>
			);
	}
}

export default function GameView({ activeGame }: Readonly<{ activeGame: ActiveGame }>) {
	const { state, retry } = useGameData(activeGame);
	return <GameStateView activeGame={activeGame} state={state} onRetry={retry} />;
}
