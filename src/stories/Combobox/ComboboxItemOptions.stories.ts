import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { ref } from 'vue'
import VvCombobox from '@/components/VvCombobox/VvCombobox.vue'
import { argTypes, defaultArgs } from './Combobox.settings'
import {
    itemOptionsBadgesTest,
    itemOptionsIconTest,
    itemOptionsTest,
    quietTest,
} from './Combobox.test'

const meta: Meta<typeof VvCombobox> = {
    title: 'Components/Combobox/ItemOptions',
    // @ts-expect-error missing generic components support
    component: VvCombobox,
    args: defaultArgs,
    argTypes,
}

export default meta

type Story = StoryObj<typeof VvCombobox>

// A photo drawn inline, so the stories need no network
function photo(hue: number) {
    return `data:image/svg+xml,${encodeURIComponent(
        `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 28 28"><rect width="28" height="28" fill="hsl(${hue} 45% 55%)"/><circle cx="14" cy="11" r="5" fill="hsl(${hue} 45% 85%)"/><path d="M4 28c1-6 5-9 10-9s9 3 10 9z" fill="hsl(${hue} 45% 85%)"/></svg>`,
    )}`
}

const people = [
    { id: 'u1', name: 'Mario Rossi', email: 'mario.rossi@example.com' },
    { id: 'u2', name: 'Nicolò Bianchi', email: 'nicolo.bianchi@example.com', image: photo(200) },
    { id: 'u3', name: 'Élodie Durand', email: 'elodie@example.org' },
    { id: 'u4', name: 'Anna Maria Verdi', email: 'anna.verdi@example.com', image: photo(20) },
    { id: 'u5', name: 'Giovanni Leonardo Ferraris Della Valle', email: 'giovanni.leonardo.ferraris.dellavalle@example.com' },
]

const render: Story['render'] = args => ({
    components: { VvCombobox },
    setup() {
        return { args, inputValue: ref() }
    },
    template: /* html */ `
		<vv-combobox v-bind="args" v-model="inputValue" data-testId="element" />
		<div>Value: <span data-testId="value">{{ inputValue }}</span></div>
	`,
})

/**
 * With `avatarKey` and `descriptionKey` each option is an item: a tile with
 * the photo or the initials of the label, the label, and the description under
 * it. The closed field repeats the chosen option on one line, where the
 * description gives way first, and the search finds the description too,
 * without accents and case.
 */
export const ItemOptions: Story = {
    args: {
        ...defaultArgs,
        label: 'Assignee',
        placeholder: 'Select a person',
        options: people,
        labelKey: 'name',
        valueKey: 'id',
        descriptionKey: 'email',
        avatarKey: 'image',
        searchable: true,
    },
    render,
    play: itemOptionsTest,
}

/**
 * With `badges` each badge gets the small tile before its label.
 */
export const ItemOptionsBadges: Story = {
    args: {
        ...ItemOptions.args,
        label: 'Reviewers',
        placeholder: 'Select people',
        multiple: true,
        badges: true,
    },
    render,
    play: itemOptionsBadgesTest,
}

/**
 * `iconKey` draws an icon on the tile, for an option that stands for no
 * record, as "All agents" in a filter of agents.
 */
export const ItemOptionsIcon: Story = {
    args: {
        ...defaultArgs,
        label: 'Agent',
        placeholder: 'Select an agent',
        options: [
            { value: 'all', label: 'All agents', description: 'Every agent of the organization', icon: 'group' },
            { value: 'sales', label: 'Sales assistant', description: 'Draft offers and follow-ups' },
            { value: 'support', label: 'Support desk', description: 'Answer the tickets of the customers', image: photo(140) },
        ],
        descriptionKey: 'description',
        avatarKey: 'image',
        iconKey: 'icon',
    },
    render,
    play: itemOptionsIconTest,
}

/**
 * `quiet` on the dropdown gives the chosen option a neutral surface, a medium
 * weight and a check at the end of the row, drawn by the style: on a plain list
 * and on one drawn as items alike. The hints are empty, as an application that
 * takes this look sets them.
 */
export const Quiet: Story = {
    args: {
        ...defaultArgs,
        dropdownModifiers: 'mobile quiet',
        selectHintLabel: '',
        selectedHintLabel: '',
        deselectHintLabel: '',
    },
    render: args => ({
        components: { VvCombobox },
        setup() {
            return { args, people, plain: ref('Option 2'), person: ref('u2') }
        },
        template: /* html */ `
			<div class="grid gap-md">
				<vv-combobox v-bind="args" v-model="plain" name="plain" label="Plain" data-testId="plain" />
				<vv-combobox
					v-bind="args"
					v-model="person"
					name="person"
					label="Assignee"
					:options="people"
					label-key="name"
					value-key="id"
					description-key="email"
					avatar-key="image"
					data-testId="items"
				/>
			</div>
		`,
    }),
    play: quietTest,
}
