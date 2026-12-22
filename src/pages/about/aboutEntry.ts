import { SUPPORTED_SITES, SupportedSite } from '../../lib/constants/supportedSites';
import { getDisplayDomain } from '../../lib/utils/displayDomain';

function createTextSpan(className: string, text: string): HTMLSpanElement {
	const span = document.createElement('span');
	span.className = className;
	span.textContent = text;
	return span;
}

function createStoreTile(site: SupportedSite): HTMLLIElement {
	const link = document.createElement('a');
	link.className = 'store-tile';
	link.href = site.url;
	link.target = '_blank';
	link.rel = 'noopener noreferrer';
	link.style.color = site.color;
	link.append(
		createTextSpan('store-name', site.name),
		createTextSpan('store-domain', getDisplayDomain(site.url))
	);

	const item = document.createElement('li');
	item.append(link);
	return item;
}

document
	.getElementById('supported-stores')
	?.replaceChildren(...SUPPORTED_SITES.map(createStoreTile));
