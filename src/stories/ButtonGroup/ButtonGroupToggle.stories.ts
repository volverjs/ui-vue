import type { Meta, StoryObj } from '@storybook/vue3-vite'
import VvButton from '@/components/VvButton/VvButton.vue'
import VvButtonGroup from '@/components/VvButtonGroup/VvButtonGroup.vue'
import { argTypes, defaultArgs } from './ButtonGroup.settings'
import { Default } from './ButtonGroup.stories'
import { togglePressedTest } from './ButtonGroup.test'

const meta: Meta<typeof VvButtonGroup> = {
    title: 'Components/ButtonGroup/Toggle',
    component: VvButtonGroup,
    args: defaultArgs,
    argTypes,
}

export default meta

type Story = StoryObj<typeof VvButtonGroup>

export const Toggle: Story = {
    ...Default,
    args: {
        ...Default.args,
        toggle: true,
    },
}

/**
 * A toggle group with a button selected: every button says whether it is
 * pressed, and a click on another one swaps the two.
 */
export const Pressed: Story = {
    args: {
        ...defaultArgs,
        toggle: true,
    },
    render: args => ({
        components: { VvButton, VvButtonGroup },
        setup() {
            return { args, value: ref('2b') }
        },
        template: /* html */ `
			<vv-button-group v-bind="args" v-model="value" data-testId="button-group">
				<vv-button name="1a">Button 1</vv-button>
				<vv-button name="2b">Button 2</vv-button>
				<vv-button name="3c">Button 3</vv-button>
			</vv-button-group>
		`,
    }),
    play: togglePressedTest,
}

export const Multiple: Story = {
    ...Default,
    args: {
        ...Default.args,
        toggle: true,
        multiple: true,
    },
}

export const Unselectable: Story = {
    ...Default,
    args: {
        ...Default.args,
        toggle: true,
        unselectable: true,
    },
}
