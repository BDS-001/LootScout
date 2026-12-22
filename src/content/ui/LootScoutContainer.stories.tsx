import type { Meta, StoryObj } from '@storybook/react-vite';
import { disablePlaytimeModifier, ERRORS, GAMES, STEAM_GAME } from '../../storybook/fixtures';
import SteamPagePanel from '../../storybook/SteamPagePanel';

const ERROR_CONTEXT = { appId: STEAM_GAME.appId, gameTitle: STEAM_GAME.appName ?? undefined };

const meta = {
	title: 'Steam Page/LootScout Panel',
	component: SteamPagePanel,
	args: {
		state: { status: 'success', gameData: GAMES.betterDealElsewhere, countryCode: 'ca' },
	},
} satisfies Meta<typeof SteamPagePanel>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Loading: Story = {
	args: { state: { status: 'loading' } },
};

export const BetterDealElsewhere: Story = {};

export const SteamHistoricalLow: Story = {
	args: { state: { status: 'success', gameData: GAMES.steamHistoricalLow, countryCode: 'ca' } },
};

export const SteamBestCurrentDeal: Story = {
	args: { state: { status: 'success', gameData: GAMES.steamBestCurrentDeal, countryCode: 'ca' } },
};

export const RecentlyReleased: Story = {
	args: { state: { status: 'success', gameData: GAMES.recentlyReleased, countryCode: 'ca' } },
};

export const WithoutPlaytimeData: Story = {
	args: { state: { status: 'success', gameData: GAMES.withoutPlaytime, countryCode: 'ca' } },
};

export const PlaytimeExcluded: Story = {
	beforeEach: disablePlaytimeModifier,
};

export const WithoutRegion: Story = {
	args: { state: { status: 'success', gameData: GAMES.betterDealElsewhere } },
};

export const FreeToPlay: Story = {
	args: { state: { status: 'success', gameData: GAMES.freeToPlay, countryCode: 'ca' } },
};

export const ComingSoon: Story = {
	args: { state: { status: 'success', gameData: GAMES.comingSoon, countryCode: 'ca' } },
};

export const MissingData: Story = {
	args: { state: { status: 'error', error: ERRORS.missingData, ...ERROR_CONTEXT } },
};

export const RateLimited: Story = {
	args: { state: { status: 'error', error: ERRORS.rateLimited, ...ERROR_CONTEXT } },
};

export const ConnectionFailed: Story = {
	args: { state: { status: 'error', error: ERRORS.connectionFailed, ...ERROR_CONTEXT } },
};

export const MissingPermission: Story = {
	args: { state: { status: 'error', error: ERRORS.missingPermission, ...ERROR_CONTEXT } },
};

export const CommunicationFailed: Story = {
	args: { state: { status: 'error', error: ERRORS.communicationFailed, ...ERROR_CONTEXT } },
};
