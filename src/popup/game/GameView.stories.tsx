import type { Meta, StoryObj } from '@storybook/react-vite';
import { useEffect, useState } from 'react';
import { GameDataResponse } from '../../lib/shared/types';
import { ActiveGame } from '../../lib/sites/types';
import {
	disablePlaytimeModifier,
	ERRORS,
	FANATICAL_GAME,
	GAMES,
	STEAM_GAME,
} from '../../storybook/fixtures';
import PopupFrame from '../../storybook/PopupFrame';
import { GameState, toGameState } from '../hooks/useGameData';
import { GameStateView } from './GameView';

interface ResolvedGameViewProps {
	activeGame: ActiveGame;
	response: GameDataResponse;
}

function ResolvedGameView({ activeGame, response }: Readonly<ResolvedGameViewProps>) {
	const [state, setState] = useState<GameState>({ status: 'loading' });

	useEffect(() => {
		toGameState(response, activeGame.store)
			.then(setState)
			.catch(() => setState({ status: 'error' }));
	}, [activeGame, response]);

	return <GameStateView activeGame={activeGame} state={state} onRetry={() => {}} />;
}

const meta = {
	title: 'Popup/Game Details',
	component: ResolvedGameView,
	decorators: [
		(Story) => (
			<PopupFrame page="game">
				<Story />
			</PopupFrame>
		),
	],
	args: {
		activeGame: STEAM_GAME,
		response: { success: true, data: GAMES.betterDealElsewhere },
	},
} satisfies Meta<typeof ResolvedGameView>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Loading: Story = {
	render: ({ activeGame }) => (
		<GameStateView activeGame={activeGame} state={{ status: 'loading' }} onRetry={() => {}} />
	),
};

export const BetterDealElsewhere: Story = {};

export const SteamHistoricalLow: Story = {
	args: { response: { success: true, data: GAMES.steamHistoricalLow } },
};

export const SteamBestCurrentDeal: Story = {
	args: { response: { success: true, data: GAMES.steamBestCurrentDeal } },
};

export const FanaticalPrice: Story = {
	args: { activeGame: FANATICAL_GAME },
};

export const RecentlyReleased: Story = {
	args: { response: { success: true, data: GAMES.recentlyReleased } },
};

export const WithoutPlaytimeData: Story = {
	args: { response: { success: true, data: GAMES.withoutPlaytime } },
};

export const PlaytimeExcluded: Story = {
	beforeEach: disablePlaytimeModifier,
};

export const FreeToPlay: Story = {
	args: { response: { success: true, data: GAMES.freeToPlay } },
};

export const ComingSoon: Story = {
	args: { response: { success: true, data: GAMES.comingSoon } },
};

export const MissingData: Story = {
	args: { response: { success: false, data: ERRORS.missingData } },
};

export const RateLimited: Story = {
	args: { response: { success: false, data: ERRORS.rateLimited } },
};

export const ConnectionFailed: Story = {
	args: { response: { success: false, data: ERRORS.connectionFailed } },
};

export const MissingPermission: Story = {
	args: { response: { success: false, data: ERRORS.missingPermission } },
};
