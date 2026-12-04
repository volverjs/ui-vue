import type { Meta, StoryObj } from '@storybook/vue3-vite'
import VvButton from '@/components/VvButton/VvButton.vue'
import { argTypes, defaultArgs } from './Button.settings'
import { ariaRemovedTest, defaultTest } from './Button.test'

const meta: Meta<typeof VvButton> = {
    title: 'Components/Button',
    component: VvButton,
    args: defaultArgs,
    argTypes,
    tags: ['autodocs'],
}

export default meta

type Story = StoryObj<typeof VvButton>

export const Default: Story = {
    args: {
        ...defaultArgs,
    },
    render: args => ({
        components: { VvButton },
        setup() {
            return { args }
        },
        data: () => ({ currentValue: undefined }),
        template: /* html */ `
			<vv-button v-bind="args" v-model="currentValue" name="my-button" data-testId="element">
				<template #before v-if="args.before"><div v-html="args.before"></div></template>
				<template #default v-if="args.default"><div v-html="args.default"></div></template>
				<template #after v-if="args.after"><div v-html="args.after"></div></template>
			</vv-button>
			<div v-if="args.toggle" class="mt-md">Value: {{ currentValue }}</div>
		`,
    }),
    play: defaultTest,
}

/**
 * An `aria-label` and a `pressed` taken away leave the button, which is
 * named by its label again and is no longer a toggle: they stayed as
 * `aria-label=""` and `aria-pressed=""`.
 */
export const AriaRemoved: Story = {
    args: {
        ...defaultArgs,
        label: 'Mute',
    },
    render: args => ({
        components: { VvButton },
        setup() {
            const ariaLabel = ref<string | undefined>('Mute the notifications')
            const pressed = ref<boolean | undefined>(true)
            function remove() {
                ariaLabel.value = undefined
                pressed.value = undefined
            }
            return { args, ariaLabel, pressed, remove }
        },
        template: /* html */ `
			<vv-button v-bind="args" :aria-label="ariaLabel" :pressed="pressed" data-testId="element" />
			<button type="button" data-testId="remove" @click="remove">
				Remove the aria-label and the pressed state
			</button>
		`,
    }),
    play: ariaRemovedTest,
}
