import { RegionCode } from '../shared/types';
import { isObject } from '../utils/typeGuards';

const STEAM_SEARCH_URL = 'https://store.steampowered.com/api/storesearch/';

interface SteamSearchItem {
	type: string;
	id: number;
	name: string;
}

function isSteamSearchItem(value: unknown): value is SteamSearchItem {
	return (
		isObject(value) &&
		typeof value.type === 'string' &&
		typeof value.id === 'number' &&
		typeof value.name === 'string'
	);
}

function readSearchItems(value: unknown): SteamSearchItem[] {
	if (!isObject(value) || !Array.isArray(value.items)) return [];
	return value.items.filter(isSteamSearchItem);
}

export function normalizeGameTitle(title: string): string {
	return title
		.toLowerCase()
		.replaceAll(/[^\p{L}\p{N}]+/gu, ' ')
		.trim();
}

export async function findSteamAppId(title: string, region: RegionCode): Promise<string | null> {
	const url = new URL(STEAM_SEARCH_URL);
	url.searchParams.set('term', title);
	url.searchParams.set('cc', region);
	url.searchParams.set('l', 'english');

	const response = await fetch(url.toString());
	if (!response.ok) throw new Error(`HTTP ${response.status}: ${response.statusText}`);

	const normalizedTitle = normalizeGameTitle(title);
	const match = readSearchItems(await response.json()).find(
		(item) => item.type === 'app' && normalizeGameTitle(item.name) === normalizedTitle
	);

	return match ? String(match.id) : null;
}
