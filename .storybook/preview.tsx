import type { Preview } from '@storybook/react-vite';
import browserStub from './browserStub';

const preview: Preview = {
	parameters: { layout: 'centered' },
	beforeEach: () => browserStub.storage.local.clear(),
};

export default preview;
