import './popup-view.css';
import { useState } from 'react';
import { useSteamPermission } from './hooks/useSteamPermission';
import { useActiveGame } from './hooks/useActiveGame';
import PopupLayout from './PopupLayout';
import PopupNav, { PopupPage } from './PopupNav';
import PermissionPrompt from './settings/PermissionPrompt';
import QuickSettings from './settings/QuickSettings';
import GameView from './game/GameView';
import DetectionError from './game/DetectionError';
import HomeView from './HomeView';

export function LoadingStatus() {
	return <p className="popup-status">Loading...</p>;
}

function GrantedPopup() {
	const activeGame = useActiveGame();
	const [selectedPage, setSelectedPage] = useState<PopupPage | null>(null);

	if (activeGame.status === 'loading') {
		return (
			<PopupLayout showHeader={false}>
				<LoadingStatus />
			</PopupLayout>
		);
	}

	const isGamePage = activeGame.status !== 'none';
	const pages: PopupPage[] = isGamePage ? ['home', 'game', 'settings'] : ['home', 'settings'];
	const page = selectedPage ?? (isGamePage ? 'game' : 'home');

	let content: JSX.Element;
	if (page === 'settings') {
		content = <QuickSettings />;
	} else if (page === 'game' && activeGame.status === 'detected') {
		content = <GameView activeGame={activeGame.game} />;
	} else if (page === 'game' && activeGame.status === 'failed') {
		content = <DetectionError message={activeGame.message} />;
	} else {
		content = <HomeView />;
	}

	return (
		<PopupLayout
			showHeader={page !== 'home'}
			nav={<PopupNav pages={pages} current={page} onSelect={setSelectedPage} />}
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
