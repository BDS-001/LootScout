import './Settings.css';
import CountrySelect from '../../lib/components/CountrySelect';
import ApiKeyInput from '../../lib/components/ApiKeyInput';
import ModifierSettings from '../../lib/components/ModifierSettings';
import InPageDealSettings from '../../lib/components/InPageDealSettings';

export default function Settings() {
	return (
		<main className="settings-page">
			<div className="settings-header">
				<img src="/icon/lootscout64.png" alt="" className="settings-icon" />
				<h1 className="settings-title">LootScout Settings</h1>
			</div>

			<div className="settings-section">
				<CountrySelect />
			</div>

			<div className="settings-section">
				<ApiKeyInput />
			</div>

			<div className="settings-section">
				<h2 className="settings-section-title">Deals on Store Pages</h2>
				<p className="settings-section-description">
					Show the LootScout deal panel directly on store pages. Changes apply the next time a page
					loads.
				</p>
				<InPageDealSettings />
			</div>

			<div className="settings-section">
				<h2 className="settings-section-title">Rarity Modifiers</h2>
				<p className="settings-section-description">
					Adjust how rarity is calculated by including additional factors.
				</p>
				<ModifierSettings />
			</div>
		</main>
	);
}
