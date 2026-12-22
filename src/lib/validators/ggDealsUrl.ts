const GG_DEALS_HOST = 'gg.deals';

/**
 * Returns the normalized URL if it is an https link to gg.deals (or a subdomain),
 * otherwise null. Guards the "View All Deals" link, whose URL comes from an API response.
 */
export function getSafeGgDealsUrl(value: string): string | null {
	let url: URL;
	try {
		url = new URL(value);
	} catch {
		return null;
	}

	if (url.protocol !== 'https:' || url.port !== '' || url.username || url.password) {
		return null;
	}

	const isGgDeals = url.hostname === GG_DEALS_HOST || url.hostname.endsWith(`.${GG_DEALS_HOST}`);
	return isGgDeals ? url.href : null;
}
