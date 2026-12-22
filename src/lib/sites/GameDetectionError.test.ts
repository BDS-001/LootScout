import { describe, expect, it } from 'vitest';
import {
	DEFAULT_DETECTION_ERROR_MESSAGE,
	GameDetectionError,
	getDetectionErrorMessage,
} from './GameDetectionError';

describe('getDetectionErrorMessage', () => {
	it('uses the message of a detection error', () => {
		expect(getDetectionErrorMessage(GameDetectionError.notOnSteam())).toBe(
			GameDetectionError.notOnSteam().message
		);
	});

	it.each([new Error('Cannot access contents of the page'), 'failed', undefined])(
		'falls back to the default message for %s',
		(error) => {
			expect(getDetectionErrorMessage(error)).toBe(DEFAULT_DETECTION_ERROR_MESSAGE);
		}
	);
});
