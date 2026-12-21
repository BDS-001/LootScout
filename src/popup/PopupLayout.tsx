import { ReactNode } from 'react';
import browser from 'webextension-polyfill';
import { EXTENSION_PAGES } from '../lib/constants/extensionPages';
import { STEAM_SITE } from '../lib/constants/supportedSites';
import ExternalLink from '../lib/components/ExternalLink';

const VERSION = browser.runtime.getManifest().version;
const GITHUB_URL = 'https://github.com/BDS-001/LootScout';

interface PopupLayoutProps {
	showHeader: boolean;
	actions?: ReactNode;
	children: ReactNode;
}

function openExtensionPage(page: string) {
	void browser.tabs.create({ url: browser.runtime.getURL(page) });
}

export default function PopupLayout({ showHeader, actions, children }: Readonly<PopupLayoutProps>) {
	return (
		<div className="popup-container">
			<div className="popup-actions">
				{actions}
				<ExternalLink href={STEAM_SITE.url} className="popup-button">
					Steam
				</ExternalLink>
			</div>

			{showHeader && (
				<header className="header">
					<div className="title-section">
						<img src="/icon/lootscout64.png" alt="" className="popup-icon" />
						<div>
							<h1 className="popup-title">LootScout</h1>
							<p className="popup-description">
								Compares Steam prices with current & historical best deals - rated with 9 rarity
								levels
							</p>
						</div>
					</div>
				</header>
			)}

			<main className="popup-main">{children}</main>

			<footer className="footer">
				<div className="footer-links">
					<ExternalLink href={GITHUB_URL} className="footer-link">
						Source Code
					</ExternalLink>
					<button
						type="button"
						onClick={() => openExtensionPage(EXTENSION_PAGES.settings)}
						className="footer-link"
					>
						Settings
					</button>
					<button
						type="button"
						onClick={() => openExtensionPage(EXTENSION_PAGES.about)}
						className="footer-link"
					>
						About
					</button>
					<span className="footer-version">v{VERSION}</span>
				</div>
			</footer>
		</div>
	);
}
