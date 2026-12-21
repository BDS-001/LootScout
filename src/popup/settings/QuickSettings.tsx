import { useEffect, useState } from 'react';
import { getSettings, updateSettings } from '../../lib/services/SettingsService';
import { ModifierSettings } from '../../lib/shared/types';
import { debug } from '../../lib/utils/debug';
import CountrySelect from '../../lib/components/CountrySelect';
import ApiKeyInput from '../../lib/components/ApiKeyInput';

const MODIFIER_TOGGLES: Array<{ key: keyof ModifierSettings; label: string }> = [
	{ key: 'playtime', label: 'Include Playtime' },
	{ key: 'review', label: 'Include Review Score' },
];

export default function QuickSettings() {
	const [modifiers, setModifiers] = useState<ModifierSettings | null>(null);

	useEffect(() => {
		getSettings()
			.then((settings) => setModifiers(settings.modifiers))
			.catch((error: unknown) => debug.error(error));
	}, []);

	const toggleModifier = (key: keyof ModifierSettings, active: boolean) => {
		if (!modifiers) return;

		const updated = { ...modifiers, [key]: { ...modifiers[key], active } };
		setModifiers(updated);
		void updateSettings({ modifiers: updated });
	};

	return (
		<>
			<div className="setting-item">
				<CountrySelect />
			</div>

			<div className="setting-item">
				<span className="setting-label">Rarity Modifiers</span>
				<p className="setting-description">
					Adjust how rarity is calculated by including additional factors
				</p>
				<div className="toggle-group">
					{MODIFIER_TOGGLES.map(({ key, label }) => (
						<div className="toggle-item" key={key}>
							<label className="toggle-label">
								<input
									type="checkbox"
									checked={modifiers?.[key].active ?? true}
									onChange={(e) => toggleModifier(key, e.target.checked)}
									className="toggle-checkbox"
								/>
								<span className="toggle-switch"></span>
								<span className="toggle-text">{label}</span>
							</label>
						</div>
					))}
				</div>
			</div>

			<div className="setting-item">
				<ApiKeyInput />
			</div>
		</>
	);
}
