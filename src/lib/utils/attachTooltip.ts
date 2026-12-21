const CLOSE_DELAY_MS = 150;
const GAP_PX = 5;

let tooltipCount = 0;

/**
 * Wires a button to a native popover. Opens on hover, focus, click and Enter/Space;
 * closes on Esc, outside click, mouse leave (after a short delay so the pointer can
 * move onto the tooltip) and blur. Append `tooltip` next to `trigger` in the DOM.
 */
export function attachTooltip(trigger: HTMLButtonElement, tooltip: HTMLElement): () => void {
	const id = `lootscout-tooltip-${tooltipCount++}`;
	const listeners = new AbortController();
	const { signal } = listeners;
	let closeTimer: number | undefined;

	tooltip.id = id;
	tooltip.setAttribute('popover', 'auto');
	tooltip.setAttribute('role', 'tooltip');

	trigger.type = 'button';
	trigger.setAttribute('popovertarget', id);
	// "show", not the default "toggle": hover has usually opened it already, and a toggle
	// would close it again on the click that follows.
	trigger.setAttribute('popovertargetaction', 'show');
	trigger.setAttribute('aria-expanded', 'false');

	const position = () => {
		const rect = trigger.getBoundingClientRect();
		const x = Math.max(
			0,
			Math.min(rect.left, window.innerWidth - (tooltip.offsetWidth || 280) - 10)
		);
		const above = rect.top - tooltip.offsetHeight - GAP_PX;
		// Flip below the trigger when there is no room above it
		const y = above >= 0 ? above : rect.bottom + GAP_PX;

		tooltip.style.setProperty('--tooltip-x', `${x}px`);
		tooltip.style.setProperty('--tooltip-y', `${y}px`);
	};

	const open = () => {
		window.clearTimeout(closeTimer);
		if (tooltip.matches(':popover-open')) return;
		tooltip.showPopover();
		position();
	};

	const scheduleClose = () => {
		closeTimer = window.setTimeout(() => {
			if (tooltip.matches(':popover-open')) tooltip.hidePopover();
		}, CLOSE_DELAY_MS);
	};

	for (const el of [trigger, tooltip]) {
		el.addEventListener('mouseenter', open, { signal });
		el.addEventListener('mouseleave', scheduleClose, { signal });
	}
	trigger.addEventListener('focus', open, { signal });
	trigger.addEventListener('blur', scheduleClose, { signal });

	// The popover is the source of truth: Esc and outside clicks close it too
	tooltip.addEventListener(
		'toggle',
		() => {
			trigger.setAttribute('aria-expanded', String(tooltip.matches(':popover-open')));
		},
		{ signal }
	);

	return () => {
		window.clearTimeout(closeTimer);
		listeners.abort();
	};
}
