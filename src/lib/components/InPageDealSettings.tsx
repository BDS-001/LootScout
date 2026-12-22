import { useEffect, useState } from 'react';
import { IN_PAGE_SITE_KEYS, IN_PAGE_SITES, InPageSiteKey } from '../constants/supportedSites';
import { getSettings, updateSettings } from '../services/SettingsService';
import { AppSettings } from '../shared/types';
import { debug } from '../utils/debug';

type EnabledSites = AppSettings['showDealsOnPage'];

export default function InPageDealSettings() {
	const [enabledSites, setEnabledSites] = useState<EnabledSites | null>(null);

	useEffect(() => {
		getSettings()
			.then((settings) => setEnabledSites(settings.showDealsOnPage))
			.catch((error: unknown) => debug.error('Error loading in-page deal settings:', error));
	}, []);

	const toggleSite = (key: InPageSiteKey, enabled: boolean) => {
		if (!enabledSites) return;

		const updated = { ...enabledSites, [key]: enabled };
		setEnabledSites(updated);
		updateSettings({ showDealsOnPage: updated }).catch((error: unknown) =>
			debug.error('Error saving in-page deal settings:', error)
		);
	};

	return (
		<div className="toggle-group">
			{IN_PAGE_SITE_KEYS.map((key) => (
				<label className="toggle-label" key={key}>
					<input
						type="checkbox"
						checked={enabledSites?.[key] ?? true}
						disabled={!enabledSites}
						onChange={(e) => toggleSite(key, e.target.checked)}
						className="toggle-checkbox"
					/>
					<span className="toggle-switch"></span>
					<span className="toggle-text">{IN_PAGE_SITES[key].name}</span>
				</label>
			))}
		</div>
	);
}
