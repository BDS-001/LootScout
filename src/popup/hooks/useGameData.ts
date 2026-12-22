import { useEffect, useState } from 'react';
import browser from 'webextension-polyfill';
import { ApiError, ProcessedGameData, isGameDataResponse } from '../../lib/shared/types';
import { GameDealsData, resolveStore, summarizeDeals } from '../../lib/transformers/DealSummary';
import { getSettings } from '../../lib/services/SettingsService';
import { debug } from '../../lib/utils/debug';
import { ActiveGame, StoreListing } from '../../lib/sites/types';

export type GameState =
	| { status: 'loading' }
	| { status: 'error'; error?: ApiError }
	| {
			status: 'success';
			game: ProcessedGameData;
			deals: GameDealsData | null;
			includePlaytime: boolean;
	  };

export async function toGameState(
	response: unknown,
	listing: StoreListing | undefined
): Promise<GameState> {
	if (!isGameDataResponse(response)) return { status: 'error' };
	if (!response.success) return { status: 'error', error: response.data };

	const game = response.data;
	const store = resolveStore(game, listing);
	const [deals, settings] = await Promise.all([summarizeDeals(game, store), getSettings()]);

	return {
		status: 'success',
		game,
		deals,
		includePlaytime: settings.modifiers.playtime.active,
	};
}

async function loadGame({ appId, store }: ActiveGame): Promise<GameState> {
	const response: unknown = await browser.runtime.sendMessage({ action: 'getAppData', appId });
	return toGameState(response, store);
}

export function useGameData(activeGame: ActiveGame): { state: GameState; retry: () => void } {
	const [state, setState] = useState<GameState>({ status: 'loading' });
	const [attempt, setAttempt] = useState(0);

	useEffect(() => {
		let active = true;
		setState({ status: 'loading' });

		const applyState = (next: GameState) => {
			if (active) setState(next);
		};

		loadGame(activeGame)
			.then(applyState)
			.catch((error: unknown) => {
				debug.error('Failed to load game data', error);
				applyState({ status: 'error' });
			});

		return () => {
			active = false;
		};
	}, [activeGame, attempt]);

	return { state, retry: () => setAttempt((count) => count + 1) };
}
