import type { Meta, StoryObj } from '@storybook/react-vite';
import { saveApiKey } from '../../lib/api/ApiKeyService';
import { disablePlaytimeModifier } from '../../storybook/fixtures';
import PopupFrame from '../../storybook/PopupFrame';
import QuickSettings from './QuickSettings';

const meta = {
	title: 'Popup/Quick Settings',
	component: QuickSettings,
	decorators: [
		(Story) => (
			<PopupFrame page="settings">
				<Story />
			</PopupFrame>
		),
	],
} satisfies Meta<typeof QuickSettings>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithApiKey: Story = {
	beforeEach: () => saveApiKey('storybook-api-key'),
};

export const PlaytimeExcluded: Story = {
	beforeEach: disablePlaytimeModifier,
};
