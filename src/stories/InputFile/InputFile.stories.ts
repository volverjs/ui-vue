import type { Meta, StoryObj } from '@storybook/vue3-vite'
import VvInputFile from '@/components/VvInputFile/VvInputFile.vue'
import { INJECTION_KEY_VOLVER } from '@/constants'
import { recordWarnings } from '@/test/warnings'
import { Volver } from '@/Volver'
import { argTypes, defaultArgs } from './InputFile.settings'
import { ariaLabelTest, invalidCaptureTest, labelsFromDefaultsTest } from './InputFile.test'

const meta: Meta = {
    title: 'Components/InputFile',
    component: VvInputFile,
    args: defaultArgs,
    argTypes,
    tags: ['autodocs'],
}

export default meta

type Story = StoryObj<typeof VvInputFile>

export const Default: Story = {
    args: {
        ...defaultArgs,
    },
    render: args => ({
        components: { VvInputFile },
        setup() {
            const files = ref([])
            return {
                args,
                files,
            }
        },
        template: /* html */ `
			<vv-input-file v-bind="args" v-model="files">
				<template #drop-area v-if="args.dropAreaSlot"><div v-html="args.dropAreaSlot"></div></template>
				<template #hint v-if="args['hint']"><div v-html="args['hint']"></div></template>
			</vv-input-file>
		`,
    }),
}

export const Readonly: Story = {
    ...Default,
    args: {
        ...defaultArgs,
        readonly: true,
    },
}

export const Disabled: Story = {
    ...Default,
    args: {
        ...defaultArgs,
        disabled: true,
    },
}

export const Valid: Story = {
    ...Default,
    args: {
        ...defaultArgs,
        valid: true,
        validLabel: 'The field is valid.',
    },
}

export const Invalid: Story = {
    ...Default,
    args: {
        ...defaultArgs,
        invalid: true,
        invalidLabel: 'The field is required.',
    },
}

export const Hint: Story = {
    ...Default,
    args: {
        ...defaultArgs,
        hintLabel: 'Please upload a file.',
    },
}

export const Loading: Story = {
    ...Default,
    args: {
        ...defaultArgs,
        loading: true,
        loadingLabel: 'Loading...',
    },
}

export const Progress: Story = {
    ...Default,
    args: {
        ...defaultArgs,
        progress: 30,
        hintLabel: '30%',
    },
}

/**
 * `capture` names a camera, `user` or `environment`: the validator warns on
 * any other value.
 */
export const InvalidCapture: Story = {
    ...Default,
    args: {
        ...defaultArgs,
        // @ts-expect-error not a camera
        capture: 'front',
    },
    beforeEach: recordWarnings,
    play: invalidCaptureTest,
}

/**
 * A file input with no visible label, next to a heading that already says
 * what to attach, named by `aria-label` instead, with help text the page
 * already draws.
 */
export const AriaLabel: Story = {
    args: {
        ...defaultArgs,
        label: undefined,
        hintLabel: 'PDF, up to 10 MB.',
    },
    render: args => ({
        components: { VvInputFile },
        setup() {
            return { args }
        },
        template: /* html */ `
			<div>
				<span id="extra-help">The invoice of the order you are returning.</span>
				<vv-input-file v-bind="args" aria-label="Attach the invoice" aria-describedby="extra-help" data-testId="element" />
			</div>
		`,
    }),
    play: ariaLabelTest,
}

/**
 * The buttons take their labels from the `defaults` of the plugin, and follow
 * them when the language of the application changes.
 */
export const LabelsFromDefaults: Story = {
    render: () => ({
        components: { VvInputFile },
        setup() {
            const volver = new Volver({
                defaults: {
                    VvInputFile: {
                        labelAdd: 'Aggiungi',
                        labelReplace: 'Sostituisci',
                        labelDownload: 'Scarica',
                        labelRemove: 'Rimuovi',
                    },
                },
            })
            provide(INJECTION_KEY_VOLVER, volver)
            function changeLanguage() {
                volver.defaults.value = {
                    VvInputFile: {
                        labelAdd: 'Ajouter',
                        labelReplace: 'Remplacer',
                        labelDownload: 'Télécharger',
                        labelRemove: 'Supprimer',
                    },
                }
            }
            const file = ref(new File(['file'], 'file.txt', { type: 'text/plain' }))
            return { changeLanguage, file }
        },
        template: /* html */ `
			<vv-input-file name="empty" label="Empty" drop-area />
			<vv-input-file v-model="file" name="file" label="File" drop-area data-testId="element" />
			<vv-input-file name="own" label="Own label" drop-area label-add="Attach" />
			<button class="vv-button" @click="changeLanguage" data-testId="language">Language</button>
		`,
    }),
    play: labelsFromDefaultsTest,
}
