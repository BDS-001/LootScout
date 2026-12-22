import type { Meta, StoryObj } from '@storybook/react-vite';
import PopupFrame from '../storybook/PopupFrame';
import HomeView from './HomeView';

const meta = {
	title: 'Popup/Home',
	component: HomeView,
} satisfies Meta<typeof HomeView>;

export default meta;

type Story = StoryObj<typeof meta>;

export const OnGamePage: Story = {
	decorators: [
		(Story) => (
			<PopupFrame page="home">
				<Story />
			</PopupFrame>
		),
	],
};

export const NoGameDetected: Story = {
	decorators: [
		(Story) => (
			<PopupFrame page="home" pages={['home', 'settings']}>
				<Story />
			</PopupFrame>
		),
	],
};
