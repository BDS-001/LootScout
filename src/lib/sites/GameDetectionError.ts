export class GameDetectionError extends Error {
	override name = 'GameDetectionError';

	static unreadable(siteName: string): GameDetectionError {
		return new GameDetectionError(
			`The game details on ${siteName} couldn't be read. Try reloading the page.`
		);
	}

	static notOnSteam(): GameDetectionError {
		return new GameDetectionError(
			"This game isn't sold as a Steam key, so there are no deals to compare."
		);
	}

	static steamAppNotFound(): GameDetectionError {
		return new GameDetectionError(
			"This game couldn't be matched to a Steam app, so there are no deals to compare."
		);
	}

	static unsupportedSteamType(): GameDetectionError {
		return new GameDetectionError("Steam bundles and packages aren't supported yet.");
	}
}

export const DEFAULT_DETECTION_ERROR_MESSAGE =
	"The game details on this page couldn't be read. Try reloading the page.";

export function getDetectionErrorMessage(error: unknown): string {
	return error instanceof GameDetectionError ? error.message : DEFAULT_DETECTION_ERROR_MESSAGE;
}
