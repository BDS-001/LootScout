import type { Preview } from '@storybook/react-vite';
import '../src/popup/popup-view.css';

const preview: Preview = {
	parameters: { layout: 'centered' },
	decorators: [
		(Story) => (
			<div style={{ width: 350, height: 600 }}>
				<Story />
			</div>
		),
	],
};

export default preview;
