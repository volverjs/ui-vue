import type { Meta, StoryObj } from '@storybook/vue3-vite'
import VvInputText from '@/components/VvInputText/VvInputText.vue'
import { useVolver } from '@/composables/useVolver'
import { argTypes, defaultArgs } from './InputText.settings'
import { Default } from './InputText.stories'
import { labelsFromDefaultsTest, searchClearTest } from './InputText.test'

const meta: Meta<typeof VvInputText> = {
    title: 'Components/InputText/Type',
    component: VvInputText,
    args: defaultArgs,
    argTypes,
}

export default meta

type Story = StoryObj<typeof VvInputText>

export const Text: Story = {
    ...Default,
    args: {
        ...Default.args,
        type: 'text',
    },
}

export const Password: Story = {
    ...Default,
    args: {
        ...Default.args,
        type: 'password',
    },
}

export const Date: Story = {
    ...Default,
    args: {
        ...Default.args,
        type: 'date',
    },
}

export const DateTime: Story = {
    ...Default,
    args: {
        ...Default.args,
        type: 'datetime-local',
    },
}

export const Time: Story = {
    ...Default,
    args: {
        ...Default.args,
        type: 'time',
    },
}

export const Month: Story = {
    ...Default,
    args: {
        ...Default.args,
        type: 'month',
    },
}

export const Week: Story = {
    ...Default,
    args: {
        ...Default.args,
        type: 'week',
    },
}

export const Number: Story = {
    ...Default,
    args: {
        ...Default.args,
        type: 'number',
    },
}

export const Email: Story = {
    ...Default,
    args: {
        ...Default.args,
        type: 'email',
    },
}

export const Tel: Story = {
    ...Default,
    args: {
        ...Default.args,
        type: 'tel',
    },
}

export const Url: Story = {
    ...Default,
    args: {
        ...Default.args,
        type: 'url',
    },
}

export const Color: Story = {
    ...Default,
    args: {
        ...Default.args,
        type: 'color',
    },
}

export const Search: Story = {
    ...Default,
    args: {
        ...Default.args,
        type: 'search',
    },
}

/**
 * The clear action of a search is there while there is a text to clear, and a
 * click on it gives the focus back to the field.
 */
export const SearchClear: Story = {
    ...Search,
    play: searchClearTest,
}

export const LabelsFromDefaults: Story = {
    render: () => ({
        components: { VvInputText },
        setup() {
            const french = ref(false)
            const volver = useVolver()
            if (volver) {
                volver.defaults.value = {
                    VvInputText: {
                        get labelShowPassword() {
                            return french.value ? 'Afficher' : 'Mostra password'
                        },
                        get labelHidePassword() {
                            return french.value ? 'Masquer' : 'Nascondi password'
                        },
                        labelStepUp: 'Aumenta',
                        labelStepDown: 'Diminuisci',
                        labelClear: 'Svuota',
                        labelRemoveSuggestion: 'Rimuovi suggerimento',
                        // the field does not read it, so neither do its buttons
                        disabled: true,
                    },
                }
            }
            // stored before the field mounts and reads it
            localStorage.setItem('input-text-labels-from-defaults', '["Lorem"]')
            return { french, search: ref('Lorem') }
        },
        template: /* html */ `
            <vv-input-text type="password" name="password" label="Password" />
            <vv-input-text type="password" name="own" label="Own label" label-show-password="Reveal" />
            <vv-input-text type="number" name="number" label="Number" />
            <vv-input-text v-model="search" type="search" name="search" label="Search" />
            <button type="button" data-testid="language" @click="french = true">Language</button>
            <vv-input-text type="text" name="history" label="History" storage-key="input-text-labels-from-defaults" />
        `,
    }),
    play: labelsFromDefaultsTest,
}
