import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { ref } from 'vue'
import VvButton from '@/components/VvButton/VvButton.vue'
import VvCheckbox from '@/components/VvCheckbox/VvCheckbox.vue'
import VvCombobox from '@/components/VvCombobox/VvCombobox.vue'
import VvDialog from '@/components/VvDialog/VvDialog.vue'
import VvInputText from '@/components/VvInputText/VvInputText.vue'
import { INJECTION_KEY_VOLVER } from '@/constants'
import { labelsFromDefaultsTest } from '@/stories/Select/Select.test'
import { Volver } from '@/Volver'
import { argTypes, defaultArgs } from './Combobox.settings'
import {
    actionsInSlotsTest,
    ariaDescribedbyTest,
    ariaLabelTest,
    arrowsInLongListTest,
    autofocusPastDisabledTest,
    autoOpenEscapeTest,
    clearActionInOpenListTest,
    clearActionListenerTest,
    clearActionOnUnlistedOptionTest,
    clearActionTest,
    clearAndRetypeTest,
    clearSearchTest,
    closeRequestInDialogTest,
    debouncedSearchTest,
    defaultTest,
    enterOnOneGroupTest,
    enterOpensSearchTest,
    enterPastDisabledTest,
    focusAfterChoiceTest,
    focusMovedWhileOpeningTest,
    focusOnHoverTouchTest,
    keyboardTest,
    lowDialogTest,
    onScreenKeyboardTest,
    pressInDropdownSlotsTest,
    pressOnMobileBackdropTest,
    scrollbarInDialogTest,
    scrollKeptTest,
    searchInTurkishLocaleTest,
    shiftTabOutTest,
} from './Combobox.test'

const meta: Meta<typeof VvCombobox> = {
    title: 'Components/Combobox',
    // @ts-expect-error missing generic components support
    component: VvCombobox,
    args: defaultArgs,
    argTypes,
    tags: ['autodocs'],
}

export default meta

type Story = StoryObj<typeof VvCombobox>

export const Default: Story = {
    args: {
        ...defaultArgs,
    },
    render: args => ({
        components: { VvCombobox },
        setup() {
            return { args }
        },
        data: () => ({ inputValue: undefined }),
        template: /* html */ `
			<vv-combobox v-bind="args" v-model="inputValue" :data-testData="inputValue" data-testId="element">
				<template #dropdown::before v-if="args['dropdown::before']"><div class="flex" v-html="args['dropdown::before']"></div></template>
				<template #dropdown::after v-if="args['dropdown::after']"><div class="flex" v-html="args['dropdown::after']"></div></template>
				<template #before v-if="args.before"><div class="flex" v-html="args.before"></div></template>
				<template #after v-if="args.after"><div class="flex" v-html="args.after"></div></template>
				<template #hint v-if="args.hint"><span v-html="args.hint"></span></template>
			</vv-combobox>
			<div>Value: <span data-testId="value">{{inputValue}}</span></div>
		`,
    }),
    play: defaultTest,
}

export const Keyboard: Story = {
    ...Default,
    play: keyboardTest,
}

/** `Enter` opens the list with the focus in the search, and chooses nothing. */
export const EnterOpensSearch: Story = {
    ...Default,
    args: {
        ...defaultArgs,
        searchable: true,
        options: ['Only one'],
    },
    play: enterOpensSearchTest,
}

/**
 * A press on the heading of a group leaves the focus in the search, and `Enter`
 * on a search that leaves one group chooses its first option.
 */
export const EnterOnOneGroup: Story = {
    ...Default,
    args: {
        ...defaultArgs,
        searchable: true,
        options: [
            {
                label: 'First group',
                options: [
                    { label: 'Alpha', value: 'alpha' },
                    { label: 'Alps', value: 'alps' },
                ],
            },
            {
                label: 'Second group',
                options: [{ label: 'Beta', value: 'beta' }],
            },
        ],
    },
    play: enterOnOneGroupTest,
}

export const Disabled: Story = {
    ...Default,
    args: {
        ...defaultArgs,
        disabled: true,
    },
}

export const Readonly: Story = {
    ...Default,
    args: {
        ...defaultArgs,
        readonly: true,
    },
}

export const Unselectable: Story = {
    ...Default,
    args: {
        ...defaultArgs,
        unselectable: true,
    },
}

export const Valid: Story = {
    ...Default,
    args: {
        ...defaultArgs,
        valid: true,
        validLabel: 'Selected response is valid.',
    },
}

export const Invalid: Story = {
    ...Default,
    args: {
        ...defaultArgs,
        invalid: true,
        invalidLabel: 'Selected response is invalid.',
    },
}

export const Hint: Story = {
    ...Default,
    args: {
        ...defaultArgs,
        hintLabel: 'Please fill the input above.',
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

export const Searchable: Story = {
    ...Default,
    args: {
        ...defaultArgs,
        searchable: true,
        searchPlaceholder: 'Search...',
    },
}

/**
 * `update:search` follows `debounceSearch`: four letters typed within the
 * delay reach the consumer once, as the whole text, after the delay.
 */
export const DebouncedSearch: Story = {
    args: {
        ...defaultArgs,
        searchable: true,
        debounceSearch: 300,
    },
    render: args => ({
        components: { VvCombobox },
        setup() {
            const searches = ref<string[]>([])
            return { args, inputValue: ref(), searches }
        },
        template: /* html */ `
			<vv-combobox v-bind="args" v-model="inputValue" data-testId="element" @update:search="searches.push($event)" />
			<div>Searches: <span data-testId="searches">{{ searches.length }}</span></div>
			<div>Last search: <span data-testId="search">{{ searches.at(-1) }}</span></div>
		`,
    }),
    play: debouncedSearchTest,
}

/**
 * An option focused while the list fades in keeps the focus once it has: the
 * search field already took it on opening.
 */
export const FocusMovedWhileOpening: Story = {
    ...Searchable,
    play: focusMovedWhileOpeningTest,
}

/**
 * The clear action is there while there is a value to clear. A click on it gives
 * the focus back to the field, and does not open the list with `autoOpen`.
 */
export const ClearAction: Story = {
    args: {
        ...defaultArgs,
        autoOpen: true,
        showClearAction: true,
    },
    render: args => ({
        components: { VvCombobox },
        setup() {
            return { args, inputValue: ref('Option 1') }
        },
        template: /* html */ `
			<vv-combobox v-bind="args" v-model="inputValue" data-testId="element" />
			<div>Value: <span data-testId="value">{{ inputValue }}</span></div>
		`,
    }),
    play: clearActionTest,
}

/**
 * The clear action takes its label from the `defaults` of the plugin, and
 * follows them when the language of the application changes.
 */
export const LabelsFromDefaults: Story = {
    render: () => ({
        components: { VvCombobox },
        setup() {
            const volver = new Volver({
                defaults: { VvCombobox: { labelClear: 'Svuota' } },
            })
            provide(INJECTION_KEY_VOLVER, volver)
            function changeLanguage() {
                volver.defaults.value = { VvCombobox: { labelClear: 'Vider' } }
            }
            return { changeLanguage, options: ['Option 1', 'Option 2'] }
        },
        template: /* html */ `
			<div data-testId="element">
				<vv-combobox model-value="Option 1" :options="options" name="combobox" label="Combobox" show-clear-action />
				<vv-combobox model-value="Option 1" :options="options" name="own" label="Own label" show-clear-action label-clear="Reset" />
				<button type="button" @click="changeLanguage" data-testId="language">Language</button>
			</div>
		`,
    }),
    play: labelsFromDefaultsTest,
}

/**
 * A click on the clear action with the list open leaves it open, with the focus
 * in the search.
 */
export const ClearActionInOpenList: Story = {
    ...ClearAction,
    args: {
        ...defaultArgs,
        searchable: true,
        showClearAction: true,
    },
    play: clearActionInOpenListTest,
}

/**
 * The option of a value that is not among the options goes with the value: the
 * focus on it goes to the first one.
 */
export const ClearActionOnUnlistedOption: Story = {
    ...ClearAction,
    args: {
        ...defaultArgs,
        options: ['Option 2', 'Option 3'],
        showClearAction: true,
    },
    play: clearActionOnUnlistedOptionTest,
}

/**
 * An application that moves the focus on `clear` keeps it where it moved it,
 * when the option that had it goes with the value too.
 */
export const ClearActionListener: Story = {
    args: {
        ...defaultArgs,
        options: ['Option 2', 'Option 3'],
        keepOpen: true,
        showClearAction: true,
    },
    render: args => ({
        components: { VvCombobox },
        setup() {
            const next = ref<HTMLInputElement>()
            return { args, inputValue: ref('Option 1'), next }
        },
        template: /* html */ `
			<vv-combobox v-bind="args" v-model="inputValue" data-testId="element" @clear="next.focus()" />
			<input ref="next" aria-label="Next" data-testId="next">
		`,
    }),
    play: clearActionListenerTest,
}

/**
 * The clear action empties the search the consumer holds, which hears it
 * through `update:search` and the deprecated `change:search` alike.
 */
export const ClearSearch: Story = {
    args: {
        ...defaultArgs,
        searchable: true,
        keepSearch: true,
        showClearAction: true,
        debounceSearch: 300,
    },
    render: args => ({
        components: { VvCombobox },
        setup() {
            const changes = ref<string[]>([])
            return { args, inputValue: ref('Option 1'), search: ref(''), changes }
        },
        template: /* html */ `
			<vv-combobox
				v-bind="args"
				v-model="inputValue"
				v-model:search="search"
				data-testId="element"
				@change:search="changes.push($event)"
			/>
			<div>Value: <span data-testId="value">{{ inputValue }}</span></div>
			<div>Search: <span data-testId="search">{{ search }}</span></div>
			<div>Changes: <span data-testId="changes">{{ changes.join('|') }}</span></div>
		`,
    }),
    play: clearSearchTest,
}

/**
 * A search cleared and typed again within `debounceSearch` reaches the model
 * once the delay is over, as any other text typed.
 */
export const ClearAndRetype: Story = {
    ...ClearSearch,
    play: clearAndRetypeTest,
}

/**
 * The search ignores accents and case by the rules of no locale: in a Turkish
 * locale "ipek" finds "İpek" and "elodie" finds "ÉLODIE".
 */
export const SearchInTurkishLocale: Story = {
    ...Default,
    args: {
        ...defaultArgs,
        searchable: true,
        options: ['İpek Yılmaz', 'ÉLODIE DURAND', 'Mario Rossi'],
    },
    play: searchInTurkishLocaleTest,
}

/**
 * `focusOnHover` follows a mouse that moves: a tap on an option, or a still
 * mouse the options scroll under, leaves the focus where it was, and a mouse
 * over an option moves it there.
 */
export const FocusOnHoverTouch: Story = {
    ...Searchable,
    play: focusOnHoverTouchTest,
}

export const KeepSearch: Story = {
    args: {
        ...defaultArgs,
        searchable: true,
        keepSearch: true,
    },
    render: args => ({
        components: { VvInputText, VvCombobox },
        setup() {
            const searchValue = ref('Option 2')
            return { args, searchValue }
        },
        data: () => ({ inputValue: undefined }),
        template: /* html */ `
            <div class="flex flex-col gap-xs">
                <vv-input-text
                    v-model="searchValue"
                    label="Search Input"
                    name="search-input"
                    placeholder="Type the initial value of the search"
                />
                <vv-combobox
                    v-bind="args"
                    v-model="inputValue"
                    v-model:search="searchValue"
                    :data-testData="inputValue"
                    data-testId="element"
                >
                    <template #dropdown::before v-if="args['dropdown::before']">
                        <div class="flex" v-html="args['dropdown::before']"></div>
                    </template>
                    <template #dropdown::after v-if="args['dropdown::after']">
                        <div class="flex" v-html="args['dropdown::after']"></div>
                    </template>
                    <template #before v-if="args.before">
                        <div class="flex" v-html="args.before"></div>
                    </template>
                    <template #after v-if="args.after">
                        <div class="flex" v-html="args.after"></div>
                    </template>
                    <template #hint v-if="args.hint">
                        <span v-html="args.hint"></span>
                    </template>
                </vv-combobox>
                <div class="mt-4">
                    <div>Selected Value: <span data-testId="value">{{inputValue}}</span></div>
                    <div>Search Value: <span data-testId="search-value">{{searchValue}}</span></div>
                </div>
            </div>
        `,
    }),
}

export const Addable: Story = {
    ...Default,
    args: {
        ...defaultArgs,
        searchable: true,
        addable: true,
    },
}

export const Floating: Story = {
    ...Default,
    args: {
        ...defaultArgs,
        floating: true,
    },
}

export const Native: Story = {
    ...Default,
    args: {
        ...defaultArgs,
        native: true,
    },
}

export const Arrow: Story = {
    ...Default,
    args: {
        ...defaultArgs,
        arrow: true,
        offset: 10,
        triggerWidth: false,
        placement: 'bottom-end',
        dropdownModifiers: 'full-bleed rounded',
    },
}

export const Badges: Story = {
    ...Default,
    args: {
        ...defaultArgs,
        badges: true,
        multiple: true,
    },
}

export const AutoOpen: Story = {
    ...Default,
    args: {
        ...defaultArgs,
        autoOpen: true,
    },
}

/**
 * Escape from an option closes the list, and the combobox the focus goes back
 * to does not open it again.
 */
export const AutoOpenEscape: Story = {
    ...AutoOpen,
    play: autoOpenEscapeTest,
}

/**
 * A choice closes the list and gives the focus back to the combobox, which
 * keeps the list closed.
 */
export const FocusAfterChoice: Story = {
    ...Searchable,
    play: focusAfterChoiceTest,
}

/**
 * The same with `autoOpen`, where the focus given back would open the list
 * again.
 */
export const AutoOpenFocusAfterChoice: Story = {
    ...AutoOpen,
    play: focusAfterChoiceTest,
}

/**
 * In a dialog, a press on the list itself, as on its scrollbar, leaves the
 * list open with the focus in the search, while the scrollbar is dragged.
 */
export const ScrollbarInDialog: Story = {
    args: {
        ...defaultArgs,
        searchable: true,
        options: Array.from({ length: 50 }, (_, index) => `Option ${index + 1}`),
    },
    render: args => ({
        components: { VvCombobox, VvDialog },
        setup() {
            return { args, inputValue: ref(), open: ref(false), entered: ref(false) }
        },
        template: /* html */ `
			<vv-dialog v-model="open" title="Dialog" data-testId="dialog" @after-enter="entered = true">
				<vv-combobox v-bind="args" v-model="inputValue" data-testId="element" />
			</vv-dialog>
			<button class="vv-button" @click="open = true" data-testId="button">Open</button>
			<div>Entered: <span data-testId="entered">{{ entered }}</span></div>
		`,
    }),
    play: scrollbarInDialogTest,
}

/**
 * A press on a text in `dropdown::before` leaves the list open with the focus
 * in the search, as one on a disabled button in `dropdown::after` does, and a
 * click on the label of a checkbox there leaves it open and checks the checkbox.
 */
export const PressInDropdownSlots: Story = {
    args: {
        ...defaultArgs,
        searchable: true,
    },
    render: args => ({
        components: { VvButton, VvCheckbox, VvCombobox, VvDialog },
        setup() {
            return {
                args,
                archived: ref(false),
                entered: ref(false),
                inputValue: ref(),
                open: ref(false),
            }
        },
        template: /* html */ `
			<vv-dialog v-model="open" title="Dialog" data-testId="dialog" @after-enter="entered = true">
				<vv-combobox v-bind="args" v-model="inputValue" data-testId="element">
					<template #dropdown::before>
						<p class="p-sm bg-surface-1" data-testId="text">Choose one of the options</p>
					</template>
					<template #dropdown::after>
						<div class="p-sm bg-surface-1">
							<vv-checkbox v-model="archived" name="archived" label="Show the archived ones" />
							<vv-button label="Add" disabled />
						</div>
					</template>
				</vv-combobox>
			</vv-dialog>
			<button class="vv-button" @click="open = true" data-testId="button">Open</button>
			<div>Entered: <span data-testId="entered">{{ entered }}</span></div>
		`,
    }),
    play: pressInDropdownSlotsTest,
}

/**
 * Buttons in the slots of the field, as one that plays the voice chosen: only
 * the field opens the list, and only the field says so.
 */
export const ActionsInSlots: Story = {
    render: args => ({
        components: { VvButton, VvCombobox },
        setup() {
            return { args, clicks: ref(0), inputValue: ref(args.options?.[0]) }
        },
        template: /* html */ `
			<vv-combobox v-bind="args" v-model="inputValue" data-testId="element">
				<template #before><vv-button label="Before" /></template>
				<template #value><vv-button label="Value" /></template>
				<template #after><vv-button label="After" @click="clicks++" /></template>
			</vv-combobox>
			<div>Clicks: <span data-testId="clicks">{{ clicks }}</span></div>
		`,
    }),
    play: actionsInSlotsTest,
}

/**
 * A list scrolled down stays where it is after a choice and when the page
 * scrolls, and goes back to its top for the results of a search.
 */
export const ScrollKept: Story = {
    ...Default,
    args: {
        ...defaultArgs,
        multiple: true,
        searchable: true,
        keepSearch: true,
        options: Array.from({ length: 200 }, (_, index) => `Option ${index + 1}`),
    },
    play: scrollKeptTest,
}

/**
 * The arrows scroll a long list to the option they reach, which is always in
 * sight, and the list opens again from its first option.
 */
export const ArrowsInLongList: Story = {
    ...Default,
    args: {
        ...defaultArgs,
        searchable: true,
        strategy: 'absolute',
        transitionName: 'vv-dropdown--fade-block',
        options: ScrollKept.args?.options,
    },
    play: arrowsInLongListTest,
}

/**
 * Enter in the search goes to the first option, past the disabled ones, and
 * takes the list to it.
 */
export const EnterPastDisabled: Story = {
    ...Default,
    args: {
        ...defaultArgs,
        searchable: true,
        options: Array.from({ length: 200 }, (_, index) => ({
            label: `Option ${index + 1}`,
            value: index,
            disabled: index < 50,
        })),
    },
    play: enterPastDisabledTest,
}

/** Without a search the first option takes the focus as the list opens. */
export const AutofocusPastDisabled: Story = {
    ...EnterPastDisabled,
    args: { ...EnterPastDisabled.args, searchable: false },
    play: autofocusPastDisabledTest,
}

/**
 * On a phone the dropdown covers the page, with the `mobile` modifier, and is
 * the backdrop of its list: a press on it closes the list.
 */
export const PressOnMobileBackdrop: Story = {
    ...Default,
    globals: { viewport: { value: 'mobile1' } },
    play: pressOnMobileBackdropTest,
}

/**
 * The list that covers the page of a phone ends above the on-screen keyboard,
 * and "Done" on the keyboard leaves it open.
 */
export const OnScreenKeyboard: Story = {
    ...PressOnMobileBackdrop,
    args: {
        ...defaultArgs,
        searchable: true,
        options: Array.from({ length: 30 }, (_, index) => `Option ${index + 1}`),
    },
    play: onScreenKeyboardTest,
}

/**
 * Typing in the search and `Tab` between the search and the options leave
 * the list open; `Shift+Tab` from the search back to the combobox closes it,
 * as `Esc` does, and a second one reaches the button before the combobox.
 */
export const ShiftTabOut: Story = {
    args: {
        ...defaultArgs,
        searchable: true,
    },
    render: args => ({
        components: { VvCombobox, VvButton },
        setup() {
            return { args, inputValue: ref() }
        },
        template: /* html */ `
			<vv-button data-testId="previous" label="Previous" />
			<vv-combobox v-bind="args" v-model="inputValue" data-testId="element" />
		`,
    }),
    play: shiftTabOutTest,
}

/**
 * The same with `autoOpen`, where the focus on the combobox opened the list
 * again and took the focus back into it: `Shift+Tab` could not get past it.
 */
export const AutoOpenShiftTabOut: Story = {
    ...ShiftTabOut,
    args: {
        ...defaultArgs,
        searchable: true,
        autoOpen: true,
    },
}

export const KeepOpen: Story = {
    ...Default,
    args: {
        ...defaultArgs,
        keepOpen: true,
    },
}

export const autoselectFirst: Story = {
    ...Default,
    args: {
        ...defaultArgs,
        autoselectFirst: true,
    },
}

export const Size: Story = {
    ...Default,
    args: {
        ...defaultArgs,
        'dropdown::before':
			'<div class="bg-brand text-white flex-1 text-center uppercase">Before</div>',
        'dropdown::after':
			'<div class="bg-brand text-white flex-1 text-center uppercase">After</div>',
        'options': Array.from({ length: 30 }, (_, i) => ({
            label: `Option ${i + 1}`,
            value: String(i + 1),
        })),
    },
}

/**
 * A combobox with no visible label, named by `aria-label` instead. `label` is
 * optional while a `role="combobox"` needs a name, so this is the shape that
 * had neither: every other story here passes a label, which is why nothing
 * caught it. The attribute is written in kebab-case at the call site, as it is
 * on `VvInputRange`, and reaches the control because the component declares it
 * as a prop.
 */
export const AriaLabel: Story = {
    ...Default,
    args: {
        ...defaultArgs,
        label: undefined,
    },
    render: args => ({
        components: { VvCombobox },
        setup() {
            return { args }
        },
        data: () => ({ inputValue: undefined }),
        template: /* html */ `
			<vv-combobox v-bind="args" v-model="inputValue" aria-label="Reparto" data-testId="element" />
			<div>Value: <span data-testId="value">{{inputValue}}</span></div>
		`,
    }),
    play: ariaLabelTest,
}

/**
 * Help text the page already draws, pointed at from the field. This is the one
 * of the three that does not override: the field's own `hintLabel` is appended
 * to the caller's ids rather than replacing them, because `aria-describedby`
 * takes a list.
 */
export const AriaDescribedby: Story = {
    ...Default,
    args: {
        ...defaultArgs,
        hintLabel: 'Pick the ward you were referred to.',
    },
    render: args => ({
        components: { VvCombobox },
        setup() {
            return { args }
        },
        data: () => ({ inputValue: undefined }),
        template: /* html */ `
			<div>
				<span id="extra-help">Ask at the desk if the ward is not listed.</span>
				<vv-combobox v-bind="args" v-model="inputValue" aria-describedby="extra-help" data-testId="element" />
			</div>
			<div>Value: <span data-testId="value">{{inputValue}}</span></div>
		`,
    }),
    play: ariaDescribedbyTest,
}

function renderInDialog(keepOpen: boolean): Story['render'] {
    return args => ({
        components: { VvCombobox, VvDialog },
        setup() {
            return { args, keepOpen, inputValue: ref(), open: ref(false) }
        },
        // with no title there is no close button before the combobox, which
        // takes the focus as the dialog opens
        template: /* html */ `
			<vv-dialog v-model="open" :keep-open="keepOpen" aria-label="Dialog" data-testId="dialog">
				<vv-combobox v-bind="args" v-model="inputValue" data-testId="element" />
			</vv-dialog>
			<button class="vv-button" @click="open = true" data-testId="button">Open</button>
		`,
    })
}

/**
 * With no `strategy` the list of a combobox in a dialog is `fixed`: the room
 * inside a low dialog left it a few pixels high.
 */
export const LowDialog: Story = {
    args: {
        ...defaultArgs,
        strategy: undefined,
    },
    render: renderInDialog(false),
    play: lowDialogTest,
}

/**
 * Back on Android closes the list of a combobox and leaves the dialog around
 * it open, though one press opened both.
 */
export const CloseRequestInDialog: Story = {
    args: {
        ...defaultArgs,
        autoOpen: true,
        searchable: true,
    },
    render: renderInDialog(false),
    play: closeRequestInDialogTest(false),
}

/** The same in a `keepOpen` dialog. */
export const CloseRequestInKeepOpenDialog: Story = {
    ...CloseRequestInDialog,
    render: renderInDialog(true),
    play: closeRequestInDialogTest(true),
}
