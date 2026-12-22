import type { Meta, StoryObj } from '@storybook/react-vite';
import PopupFrame from '../storybook/PopupFrame';
import { LoadingStatus } from './PopupView';

const meta = {
	title: 'Popup/Loading',
	component: LoadingStatus,
	decorators: [
		(Story) => (
			<PopupFrame>
				<Story />
			</PopupFrame>
		),
	],
} satisfies Meta<typeof LoadingStatus>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Loading: Story = {};
