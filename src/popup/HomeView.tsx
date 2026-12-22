import { SUPPORTED_SITES } from '../lib/constants/supportedSites';
import ExternalLink from '../lib/components/ExternalLink';

function getDisplayDomain(url: string): string {
	return new URL(url).hostname.replace(/^www\./, '');
}

export default function HomeView() {
	return (
		<div className="home">
			<img src="/icon/lootscout96.png" alt="" className="home-logo" />
			<h1 className="home-title">LootScout</h1>
			<p className="home-text">Visit one of these sites to see the deals:</p>
			<ul className="site-grid">
				{SUPPORTED_SITES.map((site) => (
					<li key={site.name}>
						<ExternalLink href={site.url} className="site-tile" style={{ color: site.color }}>
							<span className="site-name">{site.name}</span>
							<span className="site-domain">{getDisplayDomain(site.url)}</span>
						</ExternalLink>
					</li>
				))}
			</ul>
		</div>
	);
}
