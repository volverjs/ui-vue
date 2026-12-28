import type { Meta, StoryObj } from '@storybook/vue3-vite'
import VvDialog from '@/components/VvDialog/VvDialog.vue'
import { INJECTION_KEY_VOLVER } from '@/constants'
import { Volver } from '@/Volver'
import { argTypes, defaultArgs } from './Dialog.settings'
import {
    closedByBrowserTest,
    defaultTest,
    keepOpenEscapeKeepAliveTest,
    keepOpenEscapeTest,
    labelsFromDefaultsTest,
    openOnMountTest,
    reopenOnCloseTest,
} from './Dialog.test'

const meta: Meta<typeof VvDialog> = {
    title: 'Components/Dialog',
    component: VvDialog,
    args: defaultArgs,
    argTypes,
    tags: ['autodocs'],
}

export default meta

type Story = StoryObj<typeof VvDialog>

export const Default: Story = {
    args: {
        ...defaultArgs,
    },
    render: args => ({
        components: { VvDialog },
        setup() {
            return { args }
        },
        data: () => ({ open: false }),
        methods: {
            onClick() {
                this.open = !this.open
            },
        },
        template: /* html */ `
			<vv-dialog v-bind="args" v-model="open" data-testId="element">
				<template #header v-if="args.header"><div v-html="args.header"></div></template>
				<template #default v-if="args.default"><div v-html="args.default"></div></template>
				<template #footer v-if="args.footer"><div v-html="args.footer"></div></template>
			</vv-dialog>
			<button class="vv-button" @click="onClick" data-testId="button">Toggle</button>
		`,
    }),
    play: defaultTest,
}

export const KeepOpen: Story = {
    ...Default,
    args: {
        ...defaultArgs,
        keepOpen: true,
    },
}

/**
 * A dialog whose model is already true when it mounts, as on a page that opens
 * one straight away.
 */
export const OpenOnMount: Story = {
    args: {
        ...defaultArgs,
    },
    render: args => ({
        components: { VvDialog },
        setup() {
            return { args }
        },
        data: () => ({ open: true, events: [] as string[] }),
        template: /* html */ `
			<vv-dialog
				v-bind="args"
				v-model="open"
				data-testId="element"
				@before-enter="events.push('beforeEnter')"
				@open="events.push('open')"
			>
				<div v-html="args.default"></div>
			</vv-dialog>
			<div>Events: <span data-testId="events">{{ events.join(' ') }}</span></div>
		`,
    }),
    play: openOnMountTest,
}

/**
 * A `keepOpen` dialog that the browser closes anyway, as on a second `Esc` in
 * a row, opened again by a button that sets the model to `true`.
 */
export const KeepOpenClosedByBrowser: Story = {
    args: {
        ...defaultArgs,
        keepOpen: true,
    },
    render: args => ({
        components: { VvDialog },
        setup() {
            return { args }
        },
        data: () => ({ open: false, events: [] as string[] }),
        template: /* html */ `
			<vv-dialog
				v-bind="args"
				v-model="open"
				data-testId="element"
				@close="events.push('close')"
			>
				<div v-html="args.default"></div>
			</vv-dialog>
			<button class="vv-button" @click="open = true" data-testId="button">Open</button>
			<div>Model: <span data-testId="model">{{ open }}</span></div>
			<div>Events: <span data-testId="events">{{ events.join(' ') }}</span></div>
		`,
    }),
    play: closedByBrowserTest,
}

/**
 * A `keepOpen` dialog with a form takes `Esc` wherever the focus is, so a
 * second `Esc` in a row does not close it, and a dialog shown over it still
 * closes on `Esc`.
 */
export const KeepOpenEscape: Story = {
    args: {
        ...defaultArgs,
        keepOpen: true,
    },
    render: args => ({
        components: { VvDialog },
        setup() {
            return { args }
        },
        data: () => ({ open: false, inner: false }),
        template: /* html */ `
			<vv-dialog v-bind="args" v-model="open" data-testId="element">
				<label>Name <input data-testId="field" /></label>
				<label>Search <input type="search" data-testId="search" /></label>
				<button class="vv-button" @click="inner = true" data-testId="open-inner">Open another dialog</button>
			</vv-dialog>
			<vv-dialog v-model="inner" title="Another dialog" data-testId="inner">
				<label>Note <input data-testId="inner-field" /></label>
			</vv-dialog>
			<button class="vv-button" @click="open = true" data-testId="button">Open</button>
		`,
    }),
    play: keepOpenEscapeTest,
}

/**
 * A `keepOpen` dialog and a dialog shown over it, in a page kept by a
 * `KeepAlive`: once the page is left, the dialogs take `Esc` no more, and back
 * on the page both are modal again, in the same order. A page that moves on
 * again in its own `activated` hook leaves them open for the next time.
 */
export const KeepOpenEscapeKeepAlive: Story = {
    args: {
        ...defaultArgs,
        keepOpen: true,
    },
    render: args => ({
        components: {
            DialogPage: defineComponent({
                components: { VvDialog },
                props: { args: Object, bounce: Boolean },
                emits: ['leave'],
                data: () => ({ open: true, inner: false }),
                // a page that moves on as soon as it comes back, as a guard
                // that redirects
                activated() {
                    if (this.bounce) {
                        this.$emit('leave')
                    }
                },
                template: /* html */ `
					<vv-dialog v-bind="args" v-model="open" data-testId="element">
						<button class="vv-button" @click="inner = true" data-testId="open-inner">Open another dialog</button>
					</vv-dialog>
					<vv-dialog v-model="inner" title="Another dialog" data-testId="inner">
						<button class="vv-button" @click="$emit('leave')" data-testId="leave">Go to another page</button>
					</vv-dialog>
				`,
            }),
            OtherPage: {
                props: { args: Object, bounce: Boolean },
                emits: ['back', 'bounce'],
                template: /* html */ `
					<p data-testId="other">Another page</p>
					<button class="vv-button" @click="$emit('back')" data-testId="back">Back to the dialog</button>
					<button class="vv-button" @click="$emit('bounce')" data-testId="bounce">Back and away at once</button>
				`,
            },
        },
        setup() {
            return { args }
        },
        data: () => ({ page: 'DialogPage', bounce: false }),
        template: /* html */ `
			<KeepAlive>
				<component
					:is="page"
					:args="args"
					:bounce="bounce"
					@leave="page = 'OtherPage'; bounce = false"
					@back="page = 'DialogPage'"
					@bounce="bounce = true; page = 'DialogPage'"
				/>
			</KeepAlive>
		`,
    }),
    play: keepOpenEscapeKeepAliveTest,
}

/**
 * A dialog opened again by a listener of its `close` event, as a wizard that
 * moves to its next step.
 */
export const ReopenOnClose: Story = {
    args: {
        ...defaultArgs,
    },
    render: args => ({
        components: { VvDialog },
        setup() {
            return { args }
        },
        data: () => ({ open: true, step: 1, events: [] as string[] }),
        methods: {
            onClose() {
                this.events.push('close')
                if (this.step === 1) {
                    this.step = 2
                    this.open = true
                }
            },
        },
        template: /* html */ `
			<vv-dialog
				v-bind="args"
				v-model="open"
				data-testId="element"
				@open="events.push('open')"
				@close="onClose"
			>
				<div>Step {{ step }}</div>
			</vv-dialog>
			<div>Model: <span data-testId="model">{{ open }}</span></div>
			<div>Events: <span data-testId="events">{{ events.join(' ') }}</span></div>
		`,
    }),
    play: reopenOnCloseTest,
}

/**
 * The close button takes its label from the `defaults` of the plugin, and
 * follows it when the language of the application changes.
 */
export const LabelsFromDefaults: Story = {
    render: () => ({
        components: { VvDialog },
        setup() {
            const volver = new Volver({
                defaults: { VvDialog: { labelClose: 'Chiudi' } },
            })
            provide(INJECTION_KEY_VOLVER, volver)
            function changeLanguage() {
                volver.defaults.value = { VvDialog: { labelClose: 'Fermer' } }
            }
            return { changeLanguage, open: ref(true) }
        },
        template: /* html */ `
			<vv-dialog v-model="open" title="Dialog" data-testId="element">
				<button class="vv-button" @click="changeLanguage" data-testId="language">Language</button>
			</vv-dialog>
			<vv-dialog title="Own label" label-close="Dismiss" data-testId="own" />
		`,
    }),
    play: labelsFromDefaultsTest,
}
