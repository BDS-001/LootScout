import { useEffect, useState } from 'react';
import browser from 'webextension-polyfill';
import { STEAM_ORIGINS } from '../../lib/constants/steamOrigins';
import { STEAM_PERMISSION_INSTRUCTIONS } from '../../lib/constants/messages';
import { debug } from '../../lib/utils/debug';

export const FALLBACK_PERMISSION_ERROR =
	'Could not confirm Steam permissions. Grant access from the extension menu to enable enhancements.';

export interface SteamPermission {
	hasPermission: boolean | null;
	warning: string;
	isRequesting: boolean;
	request: () => Promise<void>;
}

export function useSteamPermission(): SteamPermission {
	const [hasPermission, setHasPermission] = useState<boolean | null>(null);
	const [warning, setWarning] = useState('');
	const [isRequesting, setIsRequesting] = useState(false);

	const applyResult = (granted: boolean) => {
		setHasPermission(granted);
		setWarning(granted ? '' : STEAM_PERMISSION_INSTRUCTIONS);
	};

	const applyFailure = (context: string, error: unknown) => {
		debug.error(context, error);
		setHasPermission(false);
		setWarning(FALLBACK_PERMISSION_ERROR);
	};

	useEffect(() => {
		browser.permissions
			.contains({ origins: STEAM_ORIGINS })
			.then(applyResult)
			.catch((error: unknown) => applyFailure('Error checking Steam permissions', error));
	}, []);

	const request = async () => {
		if (isRequesting) return;

		setIsRequesting(true);
		try {
			applyResult(await browser.permissions.request({ origins: STEAM_ORIGINS }));
		} catch (error) {
			applyFailure('Error requesting Steam permissions', error);
		} finally {
			setIsRequesting(false);
		}
	};

	return { hasPermission, warning, isRequesting, request };
}
