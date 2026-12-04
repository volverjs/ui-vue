import type { Meta, StoryObj } from '@storybook/vue3-vite'
import VvAvatar from '@/components/VvAvatar/VvAvatar.vue'
import { defaultTest, namedAvatars, nameTest } from '../Avatar/Avatar.test'
import { argTypes, defaultArgs } from './Avatar.settings'

const meta: Meta<typeof VvAvatar> = {
    title: 'Components/Avatar',
    component: VvAvatar,
    args: defaultArgs,
    argTypes,
    tags: ['autodocs'],
}

export default meta

type Story = StoryObj<typeof VvAvatar>

export const Default: Story = {
    args: {
        ...defaultArgs,
        default: 'MR',
    },
    render: args => ({
        components: { VvAvatar },
        setup() {
            return { args }
        },
        template: /* html */ `
			<vv-avatar v-bind="args" data-testId="element">
				<template v-if="args.default"> {{ args.default }} </template>
			</vv-avatar>
    `,
    }),
    play: defaultTest,
}

export const Image: Story = {
    ...Default,
    args: {
        ...defaultArgs,
        imgSrc: 'https://i.pravatar.cc/300',
    },
}

/**
 * Without an image and without a slot, `name` draws its initials: the first
 * letter of its first two words that start with a letter or a digit, upper
 * case, and the first two characters of a name in a script without case. The
 * name is the accessible name of the avatar too.
 */
export const Name: Story = {
    args: {
        ...defaultArgs,
    },
    render: args => ({
        components: { VvAvatar },
        setup() {
            return { args, namedAvatars }
        },
        template: /* html */ `
			<div class="flex flex-wrap gap-sm" data-testId="element">
				<vv-avatar
					v-for="[name] in namedAvatars"
					:key="name"
					v-bind="args"
					:name="name"
					data-testId="initials"
				/>
				<vv-avatar v-bind="args" name="Mario Rossi" img-src="https://i.pravatar.cc/300" data-testId="image" />
				<vv-avatar v-bind="args" name="Mario Rossi" data-testId="slot">VV</vv-avatar>
				<vv-avatar v-bind="args" name="Mario Rossi" img-src="https://i.pravatar.cc/300" data-testId="slot-over-image">VV</vv-avatar>
			</div>
		`,
    }),
    play: nameTest,
}
