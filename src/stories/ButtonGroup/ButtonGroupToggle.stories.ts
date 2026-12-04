import type { Meta, StoryObj } from '@storybook/vue3-vite'
import VvButton from '@/components/VvButton/VvButton.vue'
import VvButtonGroup from '@/components/VvButtonGroup/VvButtonGroup.vue'
import { argTypes, defaultArgs } from './ButtonGroup.settings'
import { Default } from './ButtonGroup.stories'
import { multipleUpdateTest, togglePressedTest } from './ButtonGroup.test'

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
    play: togglePressedTest(1, 0),
}

/**
 * Buttons that write their `value` in the model, without a name, are
 * pressed by it: they compared the model with their name, and were never
 * pressed.
 */
export const PressedByValue: Story = {
    args: {
        ...defaultArgs,
        toggle: true,
    },
    render: args => ({
        components: { VvButton, VvButtonGroup },
        setup() {
            return { args, view: ref('list') }
        },
        template: /* html */ `
			<vv-button-group v-bind="args" v-model="view" data-testId="button-group">
				<vv-button value="list" label="List" />
				<vv-button value="grid" label="Grid" />
			</vv-button-group>
		`,
    }),
    play: togglePressedTest(0, 1),
}

export const Multiple: Story = {
    ...Default,
    args: {
        ...Default.args,
        toggle: true,
        multiple: true,
    },
}

/**
 * A button selected in a multiple group emits `update:modelValue` with a
 * new array: it pushed into the array of the prop, so a listener, or a
 * `shallowRef` behind the model, never heard of it.
 */
export const MultipleUpdate: Story = {
    args: {
        ...defaultArgs,
        toggle: true,
        multiple: true,
    },
    render: args => ({
        components: { VvButton, VvButtonGroup },
        setup() {
            const value = shallowRef(['1a'])
            const updates = ref(0)
            function onUpdate(newValue: string[]) {
                value.value = newValue
                updates.value++
            }
            return { args, value, updates, onUpdate }
        },
        template: /* html */ `
			<vv-button-group v-bind="args" :model-value="value" data-testId="button-group" @update:model-value="onUpdate">
				<vv-button name="1a">Button 1</vv-button>
				<vv-button name="2b">Button 2</vv-button>
				<vv-button name="3c">Button 3</vv-button>
			</vv-button-group>
			<output data-testId="value">{{ value.join(',') }}</output>
			<output data-testId="updates">{{ updates }}</output>
		`,
    }),
    play: multipleUpdateTest,
}

export const Unselectable: Story = {
    ...Default,
    args: {
        ...Default.args,
        toggle: true,
        unselectable: true,
    },
}
