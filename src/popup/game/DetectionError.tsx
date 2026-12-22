import './game-view.css';

export default function DetectionError({ message }: Readonly<{ message: string }>) {
	return (
		<div className="detection-error">
			<p className="detection-error-title">Unable to read this game page</p>
			<p className="detection-error-message">{message}</p>
		</div>
	);
}
