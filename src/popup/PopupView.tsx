import './popup-view.css';
import { useState } from 'react';
import { useSteamPermission } from './hooks/useSteamPermission';
import { useActiveGame } from './hooks/useActiveGame';
import PopupLayout from './PopupLayout';
import PermissionPrompt from './settings/PermissionPrompt';
import QuickSettings from './settings/QuickSettings';
import GameView from './game/GameView';
import HomeView from './HomeView';

function LoadingStatus() {
	return <p className="popup-status">Loading...</p>;
}

function GrantedPopup() {
	const activeGame = useActiveGame();
	const [showQuickSettings, setShowQuickSettings] = useState(false);

	let content: JSX.Element;
	if (activeGame === undefined) {
		content = <LoadingStatus />;
	} else if (showQuickSettings) {
		content = <QuickSettings />;
	} else if (activeGame) {
		content = <GameView activeGame={activeGame} />;
	} else {
		content = <HomeView />;
	}

	return (
		<PopupLayout
			showHeader={showQuickSettings || Boolean(activeGame)}
			actions={
				<button
					type="button"
					className="popup-button"
					aria-pressed={showQuickSettings}
					onClick={() => setShowQuickSettings((open) => !open)}
				>
					Quick Settings
				</button>
			}
		>
			{content}
		</PopupLayout>
	);
}

export default function Popup() {
	const permission = useSteamPermission();

	if (permission.hasPermission === null) {
		return (
			<PopupLayout showHeader={false}>
				<LoadingStatus />
			</PopupLayout>
		);
	}

	if (!permission.hasPermission) {
		return (
			<PopupLayout showHeader>
				<PermissionPrompt {...permission} />
			</PopupLayout>
		);
	}

	return <GrantedPopup />;
}
