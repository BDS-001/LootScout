import type { Meta, StoryObj } from '@storybook/react-vite';
import { STEAM_PERMISSION_INSTRUCTIONS } from '../../lib/constants/messages';
import PopupFrame from '../../storybook/PopupFrame';
import { FALLBACK_PERMISSION_ERROR } from '../hooks/useSteamPermission';
import PermissionPrompt from './PermissionPrompt';

const meta = {
	title: 'Popup/Permission Prompt',
	component: PermissionPrompt,
	decorators: [
		(Story) => (
			<PopupFrame showHeader>
				<Story />
			</PopupFrame>
		),
	],
	args: {
		warning: STEAM_PERMISSION_INSTRUCTIONS,
		isRequesting: false,
		request: () => Promise.resolve(),
	},
} satisfies Meta<typeof PermissionPrompt>;

export default meta;

type Story = StoryObj<typeof meta>;

export const PermissionRequired: Story = {};

export const Requesting: Story = {
	args: { isRequesting: true },
};

export const CheckFailed: Story = {
	args: { warning: FALLBACK_PERMISSION_ERROR },
};
