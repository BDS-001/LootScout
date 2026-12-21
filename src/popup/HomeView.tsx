import { SUPPORTED_SITES } from '../lib/constants/supportedSites';
import ExternalLink from '../lib/components/ExternalLink';

export default function HomeView() {
	return (
		<div className="home">
			<img src="/icon/lootscout96.png" alt="" className="home-logo" />
			<h1 className="home-title">LootScout</h1>
			<p className="home-text">Visit one of these sites to see the deals:</p>
			<ul className="home-sites">
				{SUPPORTED_SITES.map((site) => (
					<li key={site.name}>
						<ExternalLink href={site.url} className="popup-button">
							{site.name}
						</ExternalLink>
					</li>
				))}
			</ul>
		</div>
	);
}
