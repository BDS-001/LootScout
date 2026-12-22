import type { Meta, StoryObj } from '@storybook/react-vite';
import {
	DEFAULT_DETECTION_ERROR_MESSAGE,
	GameDetectionError,
} from '../../lib/sites/GameDetectionError';
import PopupLayout from '../PopupLayout';
import PopupNav from '../PopupNav';
import DetectionError from './DetectionError';

const meta = {
	title: 'Popup/Detection Error',
	component: DetectionError,
	decorators: [
		(Story) => (
			<PopupLayout
				showHeader
				nav={<PopupNav pages={['home', 'game', 'settings']} current="game" onSelect={() => {}} />}
			>
				<Story />
			</PopupLayout>
		),
	],
} satisfies Meta<typeof DetectionError>;

export default meta;

type Story = StoryObj<typeof meta>;

export const UnreadablePage: Story = {
	args: { message: GameDetectionError.unreadable('Green Man Gaming').message },
};

export const NotSoldOnSteam: Story = {
	args: { message: GameDetectionError.notOnSteam().message },
};

export const SteamPackage: Story = {
	args: { message: GameDetectionError.unsupportedSteamType().message },
};

export const UnexpectedError: Story = {
	args: { message: DEFAULT_DETECTION_ERROR_MESSAGE },
};
