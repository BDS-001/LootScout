import { STEAM_PERMISSION_INSTRUCTIONS } from '../../lib/constants/messages';
import { SteamPermission } from '../hooks/useSteamPermission';

type PermissionPromptProps = Pick<SteamPermission, 'warning' | 'isRequesting' | 'request'>;

export default function PermissionPrompt({
	warning,
	isRequesting,
	request,
}: Readonly<PermissionPromptProps>) {
	return (
		<div className="settings-locked">
			<div className="permission-warning">{warning || STEAM_PERMISSION_INSTRUCTIONS}</div>
			<p className="settings-locked-description">
				Grant LootScout access to Steam to unlock configuration options.
			</p>
			<button
				type="button"
				onClick={() => void request()}
				disabled={isRequesting}
				className="primary-button"
			>
				{isRequesting ? 'Requesting...' : 'Grant Steam Permission'}
			</button>
		</div>
	);
}
