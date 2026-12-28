import type { Meta, StoryObj } from '@storybook/vue3-vite'
import VvButton from '@/components/VvButton/VvButton.vue'
import { INJECTION_KEY_VOLVER } from '@/constants'
import { Volver } from '@/Volver'
import { argTypes, defaultArgs } from './Button.settings'
import { Default } from './Button.stories'
import { labelsFromDefaultsTest } from './Button.test'

const meta: Meta<typeof VvButton> = {
    title: 'Components/Button/Loading',
    component: VvButton,
    args: defaultArgs,
    argTypes,
}

export default meta

type Story = StoryObj<typeof VvButton>

export const Loading: Story = {
    ...Default,
    args: {
        ...Default.args,
        loading: true,
    },
}

export const Icon: Story = {
    ...Default,
    args: {
        ...Default.args,
        loadingIcon: 'reload',
        loading: true,
    },
}

export const Label: Story = {
    ...Default,
    args: {
        ...Default.args,
        loadingLabel: 'Reloading...',
        loading: true,
    },
}

/**
 * The loading label comes from the `defaults` of the plugin, and follows them
 * when the language of the application changes.
 */
export const LabelsFromDefaults: Story = {
    render: () => ({
        components: { VvButton },
        setup() {
            const volver = new Volver({
                defaults: { VvButton: { loadingLabel: 'Caricamento' } },
            })
            provide(INJECTION_KEY_VOLVER, volver)
            function changeLanguage() {
                volver.defaults.value = { VvButton: { loadingLabel: 'Chargement' } }
            }
            return { changeLanguage }
        },
        template: /* html */ `
			<div data-testId="element">
				<vv-button label="Save" loading />
				<vv-button label="Own label" loading loading-label="Saving" />
				<vv-button label="No label" loading loading-label="" aria-label="Icon alone" />
				<vv-button label="Language" @click="changeLanguage" />
			</div>
		`,
    }),
    play: labelsFromDefaultsTest,
}
