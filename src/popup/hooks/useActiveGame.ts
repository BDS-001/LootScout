import { useEffect, useState } from 'react';
import browser from 'webextension-polyfill';
import { debug } from '../../lib/utils/debug';
import { detectGame } from '../../lib/sites/detectGame';
import { getDetectionErrorMessage } from '../../lib/sites/GameDetectionError';
import { ActiveGame } from '../../lib/sites/types';

export type ActiveGameState =
	| { status: 'loading' }
	| { status: 'none' }
	| { status: 'detected'; game: ActiveGame }
	| { status: 'failed'; message: string };

export function useActiveGame(): ActiveGameState {
	const [state, setState] = useState<ActiveGameState>({ status: 'loading' });

	useEffect(() => {
		browser.tabs
			.query({ active: true, currentWindow: true })
			.then(([tab]) => (tab ? detectGame(tab) : null))
			.then((game) => setState(game ? { status: 'detected', game } : { status: 'none' }))
			.catch((error: unknown) => {
				debug.error('Failed to detect a game in the active tab', error);
				setState({ status: 'failed', message: getDetectionErrorMessage(error) });
			});
	}, []);

	return state;
}
