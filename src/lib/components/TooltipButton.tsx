import { ReactNode, useLayoutEffect, useRef } from 'react';
import { attachTooltip } from '../utils/attachTooltip';

interface TooltipButtonProps {
	className: string;
	label: string;
	tooltip: ReactNode;
	children: ReactNode;
}

export default function TooltipButton({
	className,
	label,
	tooltip,
	children,
}: Readonly<TooltipButtonProps>) {
	const triggerRef = useRef<HTMLButtonElement>(null);
	const tooltipRef = useRef<HTMLDivElement>(null);

	useLayoutEffect(() => {
		if (!triggerRef.current || !tooltipRef.current) return;
		return attachTooltip(triggerRef.current, tooltipRef.current);
	}, []);

	return (
		<>
			<button ref={triggerRef} type="button" className={className} aria-label={label}>
				{children}
			</button>
			<div ref={tooltipRef} className="tooltip">
				{tooltip}
			</div>
		</>
	);
}
