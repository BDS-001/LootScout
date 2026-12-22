import '../lib/styles/rarities.css';
import '../lib/styles/rarity-text.css';
import '../content/styles/steam-content.css';
import '../content/styles/rightcol.css';
import '../content/styles/rarity-tooltip.css';
import './steam-page.css';
import { useEffect, useRef } from 'react';
import {
	ContainerState,
	createLootScoutContainer,
	updateContainerState,
} from '../content/ui/LootScoutContainer';

export default function SteamPagePanel({ state }: Readonly<{ state: ContainerState }>) {
	const columnRef = useRef<HTMLDivElement>(null);

	useEffect(() => {
		const column = columnRef.current;
		if (!column) return;

		const container = createLootScoutContainer();
		column.replaceChildren(container);
		void updateContainerState(container, state);

		return () => column.replaceChildren();
	}, [state]);

	return (
		<div className="steam-page">
			<div ref={columnRef} className="rightcol game_meta_data" />
		</div>
	);
}
