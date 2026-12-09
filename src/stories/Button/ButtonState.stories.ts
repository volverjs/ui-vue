import type { Meta, StoryObj } from '@storybook/vue3-vite'
import VvButton from '@/components/VvButton/VvButton.vue'
import { argTypes, defaultArgs } from './Button.settings'
import { Default } from './Button.stories'
import { pressedChangeTest } from './Button.test'

const meta: Meta<typeof VvButton> = {
    title: 'Components/Button/State',
    component: VvButton,
    args: defaultArgs,
    argTypes,
}

export default meta

type Story = StoryObj<typeof VvButton>

export const Active: Story = {
    ...Default,
    args: {
        ...Default.args,
        active: true,
        label: 'Active button',
    },
}

export const Pressed: Story = {
    ...Default,
    args: {
        ...Default.args,
        pressed: true,
        label: 'Pressed button',
    },
}

/**
 * A toggle whose `pressed` comes from the page, as the toggle of a header:
 * off, it says `aria-pressed="false"`, and pressed then released it says
 * `"false"` again, never `""`.
 */
export const PressedChange: Story = {
    args: {
        ...defaultArgs,
        label: 'Notifications',
    },
    render: args => ({
        components: { VvButton },
        setup() {
            return { args, isOn: ref(false) }
        },
        template: /* html */ `
			<vv-button v-bind="args" :pressed="isOn" data-testId="element" @click="isOn = !isOn" />
		`,
    }),
    play: pressedChangeTest,
}

export const Disabled: Story = {
    ...Default,
    args: {
        ...Default.args,
        disabled: true,
        label: 'Disabled button',
    },
}
