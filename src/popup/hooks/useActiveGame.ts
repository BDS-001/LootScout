import { useEffect, useState } from 'react';
import browser from 'webextension-polyfill';
import { debug } from '../../lib/utils/debug';
import { detectGame } from '../../lib/sites/detectGame';
import { ActiveGame } from '../../lib/sites/types';

export function useActiveGame(): ActiveGame | null | undefined {
	const [game, setGame] = useState<ActiveGame | null | undefined>(undefined);

	useEffect(() => {
		browser.tabs
			.query({ active: true, currentWindow: true })
			.then(([tab]) => (tab ? detectGame(tab) : null))
			.then(setGame)
			.catch((error: unknown) => {
				debug.error('Failed to detect a game in the active tab', error);
				setGame(null);
			});
	}, []);

	return game;
}
