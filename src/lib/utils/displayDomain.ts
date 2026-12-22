export function getDisplayDomain(url: string): string {
	return new URL(url).hostname.replace(/^www\./, '');
}
