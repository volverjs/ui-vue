import type { Meta, StoryObj } from '@storybook/vue3-vite'
import VvAlert from '@/components/VvAlert/VvAlert.vue'
import { INJECTION_KEY_VOLVER } from '@/constants'
import { Volver } from '@/Volver'
import { argTypes, defaultArgs } from './Alert.settings'
import { defaultTest, labelsFromDefaultsTest } from './Alert.test'

const meta: Meta<typeof VvAlert> = {
    title: 'Components/Alert',
    component: VvAlert,
    args: defaultArgs,
    argTypes,
    tags: ['autodocs'],
}

export default meta

export type Story = StoryObj<typeof VvAlert>

export const Default: Story = {
    args: defaultArgs,
    play: defaultTest,
    render: args => ({
        components: { VvAlert },
        setup() {
            return { args }
        },
        template: /* html */ `
			<vv-alert v-bind="args" data-testId="element">
				<template #header v-if="args.header"><div v-html="args.header"></div></template>
				<template #title::before v-if="args['title::before']"><div v-html="args['title::before']"></div></template>
				<template #title::after v-if="args['title::after']"><div v-html="args['title::after']"></div></template>
				<template #default v-if="args.default"><div v-html="args.default"></div></template>
				<template #footer v-if="args.footer"><div v-html="args.footer"></div></template>
			</vv-alert>
        `,
    }),
}

export const Dismissable: Story = {
    ...Default,
    args: {
        ...defaultArgs,
        dismissable: true,
    },
}

export const AutoClose: Story = {
    ...Default,
    args: {
        ...defaultArgs,
        autoClose: 8000,
    },
}

export const Icon: Story = {
    ...Default,
    args: {
        ...defaultArgs,
        icon: 'warning',
    },
}

/**
 * An alert is often just a line of text, with nothing to head it. Every other
 * story passes a title, which is why this one exists: without a title there is
 * no element for `aria-labelledby` to point at, and the attribute has to be
 * left off rather than left dangling.
 */
export const ContentOnly: Story = {
    ...Default,
    args: {
        ...defaultArgs,
        title: undefined,
    },
}

/**
 * The close button takes its label from the `defaults` of the plugin, and
 * follows it when the language of the application changes.
 */
export const LabelsFromDefaults: Story = {
    render: () => ({
        components: { VvAlert },
        setup() {
            const volver = new Volver({
                defaults: { VvAlert: { closeLabel: 'Chiudi' } },
            })
            provide(INJECTION_KEY_VOLVER, volver)
            function changeLanguage() {
                volver.defaults.value = { VvAlert: { closeLabel: 'Fermer' } }
            }
            return { changeLanguage }
        },
        template: /* html */ `
			<vv-alert title="Alert" dismissable data-testId="element" />
			<vv-alert title="Own label" dismissable close-label="Dismiss" />
			<button class="vv-button" @click="changeLanguage" data-testId="language">Language</button>
        `,
    }),
    play: labelsFromDefaultsTest,
}
