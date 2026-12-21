import { describe, expect, it } from 'vitest';
import { getSafeGgDealsUrl } from './ggDealsUrl';

describe('getSafeGgDealsUrl', () => {
	it('accepts gg.deals and its subdomains over https', () => {
		expect(getSafeGgDealsUrl('https://gg.deals/game/portal-2/')).toBe(
			'https://gg.deals/game/portal-2/'
		);
		expect(getSafeGgDealsUrl('https://www.gg.deals/game/portal-2/?utm_source=x')).toBe(
			'https://www.gg.deals/game/portal-2/?utm_source=x'
		);
	});

	it('rejects non-https schemes', () => {
		expect(getSafeGgDealsUrl('javascript:alert(1)')).toBeNull();
		expect(getSafeGgDealsUrl('http://gg.deals/game/portal-2/')).toBeNull();
		expect(getSafeGgDealsUrl('data:text/html,<script>alert(1)</script>')).toBeNull();
	});

	it('rejects look-alike and unrelated hosts', () => {
		expect(getSafeGgDealsUrl('https://evilgg.deals/')).toBeNull();
		expect(getSafeGgDealsUrl('https://gg.deals.evil.example/')).toBeNull();
		expect(getSafeGgDealsUrl('https://evil.example/?https://gg.deals/')).toBeNull();
		expect(getSafeGgDealsUrl('https://gg.deals@evil.example/')).toBeNull();
	});

	it('rejects credentials, custom ports, and unparseable input', () => {
		expect(getSafeGgDealsUrl('https://user:pass@gg.deals/')).toBeNull();
		expect(getSafeGgDealsUrl('https://gg.deals:8443/')).toBeNull();
		expect(getSafeGgDealsUrl('')).toBeNull();
		expect(getSafeGgDealsUrl('not a url')).toBeNull();
	});
});
