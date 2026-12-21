import { ApiError } from '../shared/types';
import { STEAM_PERMISSION_INSTRUCTIONS } from '../constants/messages';

const DEFAULT_ERROR_MESSAGE =
	'There was an error getting the pricing information. Please try again in a few minutes.';

const ERROR_DETAILS_BY_CODE: Record<number, string> = {
	429: 'Rate limit exceeded. Please try again in a few minutes.',
	404: 'Game not found in our database.',
	500: 'Server error. Our team has been notified.',
	401: 'Authentication failed. Please check extension settings.',
};

export function getUserFriendlyError(error?: ApiError): string {
	if (!error) return DEFAULT_ERROR_MESSAGE;

	if (error.code === 429) {
		return 'Rate limit reached. Add your own GG.deals API key in the extension settings to avoid this, or try again in a few minutes.';
	}

	if (error.name === 'MissingSteamPermission') {
		return STEAM_PERMISSION_INSTRUCTIONS;
	}

	if (error.name?.includes('GG.deals') && !error.code) {
		return 'Unable to connect to pricing service. Adding your own GG.deals API key may help avoid connection issues.';
	}

	return error.message || DEFAULT_ERROR_MESSAGE;
}

export function getErrorDetails(error?: ApiError): string | null {
	if (!error) return null;

	return ERROR_DETAILS_BY_CODE[error.code] || (error.code ? `Error code: ${error.code}` : null);
}
