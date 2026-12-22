import { CSSProperties, ReactNode } from 'react';

interface ExternalLinkProps {
	href: string;
	className?: string;
	style?: CSSProperties;
	children: ReactNode;
}

export default function ExternalLink({
	href,
	className,
	style,
	children,
}: Readonly<ExternalLinkProps>) {
	return (
		<a href={href} target="_blank" rel="noopener noreferrer" className={className} style={style}>
			{children}
		</a>
	);
}
