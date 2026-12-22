import '../popup/popup-view.css';
import { ReactNode } from 'react';
import PopupLayout from '../popup/PopupLayout';
import PopupNav, { PopupPage } from '../popup/PopupNav';

const POPUP_SIZE = { width: 350, height: 600 };

interface PopupFrameProps {
	page?: PopupPage;
	pages?: PopupPage[];
	showHeader?: boolean;
	children: ReactNode;
}

export default function PopupFrame({
	page,
	pages = ['home', 'game', 'settings'],
	showHeader = page !== undefined && page !== 'home',
	children,
}: Readonly<PopupFrameProps>) {
	const nav = page && <PopupNav pages={pages} current={page} onSelect={() => {}} />;

	return (
		<div style={POPUP_SIZE}>
			<PopupLayout showHeader={showHeader} nav={nav}>
				{children}
			</PopupLayout>
		</div>
	);
}
