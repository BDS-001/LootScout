export type PopupPage = 'home' | 'game' | 'settings';

const PAGE_LABELS: Record<PopupPage, string> = {
	home: 'Home',
	game: 'Game Details',
	settings: 'Quick Settings',
};

interface PopupNavProps {
	pages: readonly PopupPage[];
	current: PopupPage;
	onSelect: (page: PopupPage) => void;
}

export default function PopupNav({ pages, current, onSelect }: Readonly<PopupNavProps>) {
	return (
		<nav className="popup-nav">
			{pages.map((page) => (
				<button
					key={page}
					type="button"
					className="nav-tab"
					aria-current={page === current ? 'page' : undefined}
					onClick={() => onSelect(page)}
				>
					{PAGE_LABELS[page]}
				</button>
			))}
		</nav>
	);
}
