import type { Meta, StoryObj } from '@storybook/vue3-vite'
import type { App } from 'vue'
import { computed, createApp, onBeforeUnmount, onMounted, ref } from 'vue'
import VvButton from '@/components/VvButton/VvButton.vue'
import VvDialog from '@/components/VvDialog/VvDialog.vue'
import VvDropdown from '@/components/VvDropdown/VvDropdown.vue'
import VvDropdownAction from '@/components/VvDropdown/VvDropdownAction.vue'
import VvDropdownItem from '@/components/VvDropdown/VvDropdownItem.vue'
import VvDropdownOptgroup from '@/components/VvDropdown/VvDropdownOptgroup.vue'
import VvDropdownOption from '@/components/VvDropdown/VvDropdownOption.vue'
import VvIcon from '@/components/VvIcon/VvIcon.vue'
import VolverPlugin from '@/Volver'
import { argTypes, defaultArgs } from './Dropdown.settings'
import {
    actionClickTest,
    actionPressedTest,
    ancestorInMotionTest,
    closeRequestHiddenTest,
    closeRequestTest,
    closeRequestUnsupportedTest,
    contentChangesWhileOpenTest,
    defaultTest,
    enterOnItemInShadowRootTest,
    enterOnItemTest,
    expandEventsTest,
    flipNearViewportBottomTest,
    gridRoleTest,
    idClearedTest,
    keyboardNavigationTest,
    longListNearViewportBottomTest,
    noResizeObserverLoopTest,
    onScreenKeyboardOnTriggerTest,
    pressOnMobileBackdropTest,
    pressOnOptgroupInShadowRootTest,
    pressOnOptgroupTest,
    reopenAfterResizeTest,
    roomBelowTest,
    shadowRoots,
    shadowRootTest,
    shiftTabOutTest,
    sizeApplyTest,
    sizeOffOnScreenKeyboardTest,
    sizeOffTest,
    tabOutInShadowRootTest,
    tabOutTest,
    topLayerExpandedOnMountTest,
    topLayerTest,
    triggerClickWhileOpenTest,
    triggerWidthAfterResizeTest,
    wrapperReferenceTest,
} from './Dropdown.test'

const meta: Meta<typeof VvDropdown> = {
    title: 'Components/Dropdown',
    component: VvDropdown,
    args: defaultArgs,
    argTypes,
    tags: ['autodocs'],
}

export default meta

type Story = StoryObj<typeof VvDropdown>

export const Default: Story = {
    args: {
        ...defaultArgs,
    },
    render: args => ({
        components: { VvDropdown, VvDropdownAction, VvIcon, VvButton },
        setup() {
            const expanded = ref(false)
            return { expanded, args }
        },
        watch: {
            expanded(newValue) {
                if (!newValue) {
                    return
                }
                setTimeout(() => {
                    this.centerWrapper()
                }, 300)
            },
        },
        methods: {
            centerWrapper() {
                this.$refs.toggle?.$el?.scrollIntoView({
                    inline: 'center',
                    block: 'center',
                })
            },
        },
        mounted() {
            this.centerWrapper()
        },
        template: /* html */ `
			<div style="min-height: 200px">
				<div class="absolute inset-0 overflow-auto" ref="container">
					<div style="width: 200%; height: 200%" ref="wrapper" data-testId="wrapper">
						<vv-dropdown v-model="expanded" v-bind="args">
							<vv-button ref="toggle" class="absolute top-full left-full -translate-1/2" modifiers="full-bleed" data-testId="trigger">
								Toggle dropdown
							</vv-button>
							<template #items>
								<vv-dropdown-action>
									<vv-icon name="add" /> Create
								</vv-dropdown-action>
								<vv-dropdown-action>
									<vv-icon name="edit" /> Update
								</vv-dropdown-action>
								<vv-dropdown-action>
									<vv-icon name="trash" /> Delete
								</vv-dropdown-action>
							</template>
						</vv-dropdown>
					</div>
				</div>
			</div>
		`,
    }),
    play: defaultTest,
}

export const Arrow: Story = {
    ...Default,
    args: {
        ...defaultArgs,
        arrow: true,
        offset: 10,
    },
}

export const AutoPlacement: Story = {
    ...Default,
    args: {
        ...defaultArgs,
        flip: false,
        autoPlacement: true,
        arrow: true,
        offset: 10,
    },
}

export const TriggerWidth: Story = {
    ...Default,
    args: {
        ...defaultArgs,
        triggerWidth: true,
    },
}

/**
 * The trigger fills a sidebar that a button closes and opens again: the
 * dropdown opens as wide as the trigger is now, and follows it when it changes
 * width while open.
 */
export const TriggerWidthAfterResize: Story = {
    args: {
        ...defaultArgs,
        // the same place at every width, so that the coordinates do not change
        placement: 'bottom-start',
        triggerWidth: true,
    },
    render: args => ({
        components: { VvDropdown, VvDropdownAction, VvButton },
        setup() {
            const sidebarOpen = ref(false)
            return { args, sidebarOpen }
        },
        // away from the edge, where "flip" would move the dropdown to keep the
        // padding of "size"
        template: /* html */ `
			<div class="p-lg">
				<vv-button data-testId="sidebar-toggle" label="Toggle sidebar" modifiers="secondary" @click="sidebarOpen = !sidebarOpen" />
				<div data-testId="sidebar" class="mt-md" :style="{ width: sidebarOpen ? '235px' : '63px', minHeight: '160px' }">
					<vv-dropdown v-bind="args">
						<vv-button data-testId="trigger" label="Menu" modifiers="block" />
						<template #items>
							<vv-dropdown-action>Create</vv-dropdown-action>
							<vv-dropdown-action>Update</vv-dropdown-action>
							<vv-dropdown-action>Delete</vv-dropdown-action>
						</template>
					</vv-dropdown>
				</div>
			</div>
		`,
    }),
    play: triggerWidthAfterResizeTest,
}

/**
 * The same without `size`, which the width does not depend on.
 */
export const TriggerWidthAfterResizeWithoutSize: Story = {
    ...TriggerWidthAfterResize,
    args: {
        ...TriggerWidthAfterResize.args,
        size: false,
    },
}

// A trigger inside a panel with its own stacking context, below a bar that
// declares a higher z-index: the layout that traps an in-flow dropdown
const topLayerTemplate = /* html */ `
	<div style="padding-top: 240px">
		<div
			data-testId="bar"
			style="position: relative; z-index: 100; height: 48px; display: flex; align-items: center; padding: 0 16px; background: var(--color-surface-1); border-bottom: 1px solid var(--color-surface-3)">
			Bar with a higher z-index
		</div>
		<div
			ref="wrapper"
			data-testId="wrapper"
			style="position: relative; z-index: 1; height: 140px; overflow: auto; padding: 8px 16px; background: var(--color-surface)">
			<vv-dropdown v-model="expanded" v-bind="args">
				<vv-button data-testId="trigger">
					Toggle dropdown
				</vv-button>
				<template #items>
					<vv-dropdown-action>
						<vv-icon name="add" /> Create
					</vv-dropdown-action>
					<vv-dropdown-action>
						<vv-icon name="edit" /> Update
					</vv-dropdown-action>
					<vv-dropdown-action>
						<vv-icon name="trash" /> Delete
					</vv-dropdown-action>
				</template>
			</vv-dropdown>
		</div>
	</div>
`

function topLayerRender(expandedOnMount = false) {
    return (args: Story['args']) => ({
        components: { VvDropdown, VvDropdownAction, VvIcon, VvButton },
        setup() {
            const expanded = ref(expandedOnMount)
            return { expanded, args }
        },
        template: topLayerTemplate,
    })
}

const topLayerArgs: Story['args'] = {
    ...defaultArgs,
    topLayer: true,
    placement: 'top',
    flip: false,
    offset: 8,
}

/**
 * Without `topLayer` the dropdown is trapped in the panel and painted under the
 * bar, whatever its own `z-index`: the Popover API takes it out to the top
 * layer.
 */
export const TopLayer: Story = {
    args: topLayerArgs,
    render: topLayerRender(),
    play: topLayerTest,
}

/**
 * The dropdown is expanded through its model on mount: it reaches the top layer
 * without any interaction.
 */
export const TopLayerExpandedOnMount: Story = {
    args: topLayerArgs,
    render: topLayerRender(true),
    play: topLayerExpandedOnMountTest,
}

/**
 * A trigger held at a fixed place of the viewport, with a list of `count`
 * actions
 */
function renderFixedTrigger(position: string, count = 3) {
    return (args: Story['args']) => ({
        components: { VvDropdown, VvDropdownAction, VvButton },
        setup() {
            const actions = Array.from({ length: count }, (_, i) => `Action ${i + 1}`)
            return { args, actions }
        },
        template: /* html */ `
			<div data-testId="wrapper" style="position: fixed; inset-inline: 16px; ${position}">
				<vv-dropdown v-bind="args">
					<vv-button data-testId="trigger" label="Toggle dropdown" />
					<template #items>
						<vv-dropdown-action v-for="action in actions" :key="action">
							{{ action }}
						</vv-dropdown-action>
					</template>
				</vv-dropdown>
			</div>
		`,
    })
}

// a fixed story would sit over the docs page, unless its block contains it
const containedInDocs = { docs: { story: { height: '320px' } } }

/**
 * The trigger sits near the bottom of the viewport, as on the last row of a
 * long table: with no room below, the dropdown opens above it at its full
 * height.
 */
export const FlipNearViewportBottom: Story = {
    args: {
        ...defaultArgs,
        strategy: 'fixed',
        offset: 5,
    },
    parameters: containedInDocs,
    render: renderFixedTrigger('bottom: 48px'),
    play: flipNearViewportBottomTest,
}

/**
 * The same with the default `absolute` strategy.
 */
export const FlipNearViewportBottomAbsolute: Story = {
    args: {
        ...defaultArgs,
        offset: 5,
    },
    parameters: containedInDocs,
    render: renderFixedTrigger('bottom: 48px'),
    play: flipNearViewportBottomTest,
}

/**
 * A list too long for either side opens where there is more room, unless a few
 * items fit below the trigger.
 */
export const LongListNearViewportBottom: Story = {
    ...FlipNearViewportBottom,
    render: renderFixedTrigger('bottom: 48px', 100),
    play: longListNearViewportBottomTest,
}

/**
 * The on-screen keyboard of a phone covers the trigger: the dropdown above it
 * ends above the keyboard, and goes back to the trigger with it gone.
 */
export const OnScreenKeyboardOnTrigger: Story = {
    ...LongListNearViewportBottom,
    play: onScreenKeyboardOnTriggerTest,
}

/**
 * A list with no room on either side opens capped. The container then grows,
 * and the dropdown opens again at the height of its items, above the trigger.
 */
export const ReopenAfterResize: Story = {
    args: {
        ...defaultArgs,
    },
    render: args => ({
        components: { VvDropdown, VvDropdownAction, VvButton },
        setup() {
            const actions = Array.from({ length: 6 }, (_, i) => `Action ${i + 1}`)
            return { args, actions }
        },
        template: /* html */ `
			<div data-testId="container" style="position: relative; overflow: auto; height: 300px">
				<div data-testId="anchor" style="position: absolute; inset-inline: 16px; top: 130px">
					<vv-dropdown v-bind="args">
						<vv-button data-testId="trigger" label="Toggle dropdown" />
						<template #items>
							<vv-dropdown-action v-for="action in actions" :key="action">
								{{ action }}
							</vv-dropdown-action>
						</template>
					</vv-dropdown>
				</div>
			</div>
		`,
    }),
    play: reopenAfterResizeTest,
}

/**
 * A list taller than the room on either side opens capped, with no
 * ResizeObserver loop error, even with its trigger in motion.
 */
export const NoResizeObserverLoop: Story = {
    args: {
        ...defaultArgs,
        strategy: 'fixed',
        offset: 5,
    },
    parameters: containedInDocs,
    render: renderFixedTrigger('top: 45vh', 40),
    play: noResizeObserverLoopTest,
}

/**
 * The items change while the dropdown is open, as in a list filtered by a
 * search: the dropdown moves to the side that has room for them.
 */
export const ContentChangesWhileOpen: Story = {
    args: {
        ...defaultArgs,
        strategy: 'fixed',
        offset: 5,
        keepOpen: true,
        // as wide as the trigger, so that only the height follows the items
        triggerWidth: true,
    },
    parameters: containedInDocs,
    render: args => ({
        components: { VvDropdown, VvDropdownAction, VvButton },
        setup() {
            const count = ref(1)
            const actions = computed(() =>
                Array.from({ length: count.value }, (_, i) => `Action ${i + 1}`),
            )
            return { args, count, actions }
        },
        template: /* html */ `
			<div class="flex gap-sm">
				<button v-for="value in [6, 10, 40]" :key="value" class="vv-button" @click="count = value">{{ value }} actions</button>
			</div>
			<div data-testId="wrapper" style="position: fixed; inset-inline: 16px; bottom: 200px">
				<vv-dropdown v-bind="args">
					<vv-button data-testId="trigger" label="Toggle dropdown" />
					<template #items>
						<vv-dropdown-action v-for="action in actions" :key="action">
							{{ action }}
						</vv-dropdown-action>
					</template>
				</vv-dropdown>
			</div>
		`,
    }),
    play: contentChangesWhileOpenTest,
}

/**
 * Below the trigger there is room for the items, but not for the padding that
 * `size` keeps from the edge: the dropdown opens above, not capped a few pixels
 * short of its items.
 */
export const FlipWithinSizePadding: Story = {
    args: {
        ...defaultArgs,
        strategy: 'fixed',
    },
    parameters: containedInDocs,
    render: renderFixedTrigger('top: 100px'),
    play: roomBelowTest(5),
}

/**
 * Below the trigger there is room for the items, but not for the offset that
 * separates them from it: the dropdown opens above, not past the edge of the
 * viewport.
 */
export const FlipWithOffset: Story = {
    args: {
        ...defaultArgs,
        strategy: 'fixed',
        offset: 20,
    },
    parameters: containedInDocs,
    render: renderFixedTrigger('top: 100px'),
    play: roomBelowTest(15),
}

/**
 * The `id` is cleared after mount: the dropdown falls back to an id of its own,
 * which the trigger keeps pointing at.
 */
export const IdCleared: Story = {
    args: defaultArgs,
    render: args => ({
        components: { VvDropdown, VvDropdownAction, VvButton },
        setup() {
            const id = ref('menu')
            return { args, id }
        },
        template: /* html */ `
			<vv-dropdown v-bind="args" :id="id">
				<vv-button data-testId="trigger" label="Menu" />
				<template #items>
					<vv-dropdown-action>Action</vv-dropdown-action>
				</template>
			</vv-dropdown>
			<vv-button data-testId="clear" class="mt-24" label="Clear the id" modifiers="secondary" :disabled="!id" @click="id = ''" />
		`,
    }),
    play: idClearedTest,
}

/**
 * `beforeExpand` and `afterExpand` around an opening, `beforeCollapse` and
 * `afterCollapse` around a closing.
 */
export const ExpandEvents: Story = {
    args: {
        ...defaultArgs,
    },
    render: args => ({
        components: { VvDropdown, VvDropdownAction, VvButton },
        setup() {
            const events = ref<string[]>([])
            return { args, events }
        },
        template: /* html */ `
			<div style="min-height: 120px">
				<vv-dropdown
					v-bind="args"
					@before-expand="events.push('beforeExpand')"
					@after-expand="events.push('afterExpand')"
					@before-collapse="events.push('beforeCollapse')"
					@after-collapse="events.push('afterCollapse')"
				>
					<vv-button data-testId="trigger" label="Toggle dropdown" />
					<template #items>
						<vv-dropdown-action>Create</vv-dropdown-action>
					</template>
				</vv-dropdown>
			</div>
			<output data-testId="events">{{ events.join(' ') }}</output>
		`,
    }),
    play: expandEventsTest,
}

/**
 * An `apply` passed in `size` runs, here to show the room left below the
 * trigger and to widen the dropdown, which is placed again at its new width.
 */
export const SizeApply: Story = {
    args: {
        ...defaultArgs,
    },
    render: args => ({
        components: { VvDropdown, VvDropdownAction, VvButton },
        setup() {
            const room = ref('')
            const size = {
                padding: 10,
                apply: ({ availableHeight, elements, rects }: {
                    availableHeight: number
                    elements: { floating: HTMLElement }
                    rects: { floating: { width: number } }
                }) => {
                    room.value = `${Math.round(availableHeight)}`
                    elements.floating.style.minWidth = rects.floating.width
                        ? '320px'
                        : ''
                },
            }
            return { args, room, size }
        },
        template: /* html */ `
			<div style="min-height: 120px; padding-inline: 160px">
				<vv-dropdown v-bind="args" :size="size">
					<vv-button data-testId="trigger" label="Toggle dropdown" />
					<template #items>
						<vv-dropdown-action>Create</vv-dropdown-action>
					</template>
				</vv-dropdown>
			</div>
			<output data-testId="room">{{ room }}</output>
		`,
    }),
    play: sizeApplyTest,
}

/**
 * `size` turned off while the dropdown is open leaves its height and its width
 * to the stylesheet.
 */
export const SizeOff: Story = {
    args: {
        ...defaultArgs,
        strategy: 'fixed',
        flip: false,
        keepOpen: true,
    },
    parameters: containedInDocs,
    render: args => ({
        components: { VvDropdown, VvDropdownAction, VvButton },
        setup() {
            return { args, size: ref(true) }
        },
        template: /* html */ `
			<div data-testId="wrapper" style="position: fixed; inset-inline: 16px; top: 16px">
				<vv-dropdown v-bind="args" :size="size">
					<vv-button data-testId="trigger" label="Toggle dropdown" />
					<template #items>
						<vv-dropdown-action v-for="index in 40" :key="index">
							Action {{ index }}
						</vv-dropdown-action>
					</template>
				</vv-dropdown>
				<vv-button data-testId="size-off" label="Turn size off" modifiers="secondary" @click="size = false" />
			</div>
		`,
    }),
    play: sizeOffTest,
}

/** The same on a phone, where the dropdown covers the page. */
export const SizeOffOnScreenKeyboard: Story = {
    ...SizeOff,
    args: {
        ...SizeOff.args,
        modifiers: 'mobile',
    },
    globals: { viewport: { value: 'mobile1' } },
    play: sizeOffOnScreenKeyboardTest,
}

// `aria-hidden="false"` hides nothing: Escape still gives the trigger the focus
const keyboardTemplate = /* html */ `
	<vv-dropdown v-bind="args">
		<vv-button data-testId="trigger" label="Toggle dropdown" aria-hidden="false" />
		<template #items>
			<vv-dropdown-action>Create</vv-dropdown-action>
			<vv-dropdown-action>Update</vv-dropdown-action>
			<vv-dropdown-action>Delete</vv-dropdown-action>
		</template>
	</vv-dropdown>
`

/**
 * The arrows move the focus through the items, Escape closes the dropdown and
 * gives the focus back to the trigger.
 */
export const KeyboardNavigation: Story = {
    args: {
        ...defaultArgs,
    },
    render: args => ({
        components: { VvDropdown, VvDropdownAction, VvButton },
        setup() {
            return { args }
        },
        template: /* html */ `
			<div style="min-height: 160px">${keyboardTemplate}</div>
		`,
    }),
    play: keyboardNavigationTest,
}

/**
 * Mounts `template` in an app of its own inside a shadow root, as a custom
 * element does, with the state `setup` returns. `light` is the content of the
 * host, which a `<slot>` in the shadow root draws. With `forward` the app is
 * in the shadow root of a wrapper inside that root, which forwards the
 * content of the host to its slot `forward` through a `<slot>` of its own, as
 * nested custom elements do. The root of the app, closed with `mode`, goes in
 * `shadowRoots`.
 */
function renderInShadowRoot(
    template: string,
    setup: () => Record<string, unknown>,
    {
        light = '',
        mode = 'open',
        forward = '',
    }: { light?: string, mode?: ShadowRootMode, forward?: string } = {},
) {
    return () => ({
        setup() {
            const host = ref<HTMLElement>()
            let app: App | undefined
            onMounted(() => {
                if (!host.value) {
                    return
                }
                let root = host.value.attachShadow({ mode })
                if (forward) {
                    const wrapper = document.createElement('div')
                    wrapper.innerHTML = `<div slot="${forward}"><slot></slot></div>`
                    root.append(wrapper)
                    root = wrapper.attachShadow({ mode })
                }
                shadowRoots.set(host.value, root)
                // the page's styles, so the dropdown looks the same
                for (const sheet of document.querySelectorAll(
                    'style, link[rel="stylesheet"]',
                )) {
                    root.append(sheet.cloneNode(true))
                }
                const container = document.createElement('div')
                root.append(container)
                app = createApp({
                    components: {
                        VvDropdown,
                        VvDropdownAction,
                        VvDropdownOptgroup,
                        VvDropdownOption,
                        VvButton,
                    },
                    setup,
                    template,
                })
                app.use(VolverPlugin)
                app.mount(container)
            })
            onBeforeUnmount(() => app?.unmount())
            return { host }
        },
        template: /* html */ `
			<div ref="host" data-testId="host" style="min-height: 160px">${light}</div>
		`,
    })
}

/**
 * The same keyboard with the dropdown in a shadow root, as inside a custom
 * element: there `document.activeElement` is the host, not the item.
 */
export const InShadowRoot: Story = {
    args: {
        ...defaultArgs,
    },
    render: args => renderInShadowRoot(keyboardTemplate, () => ({ args }))(),
    play: shadowRootTest,
}

const enterTemplate = /* html */ `
	<vv-dropdown v-bind="args">
		<vv-button data-testId="trigger" label="Toggle dropdown" />
		<template #items>
			<vv-dropdown-action @click="actions++">Action</vv-dropdown-action>
			<vv-dropdown-option @click="options++">Option</vv-dropdown-option>
		</template>
	</vv-dropdown>
	<output data-testId="count">{{ actions }} {{ options }}</output>
`

/**
 * Enter and Space run the focused item once: the action, a button the browser
 * activates by itself, and the option, which the dropdown clicks.
 */
export const EnterOnItem: Story = {
    args: {
        ...defaultArgs,
    },
    render: args => ({
        components: { VvDropdown, VvDropdownAction, VvDropdownOption, VvButton },
        setup() {
            return { args, actions: ref(0), options: ref(0) }
        },
        template: /* html */ `
			<div style="min-height: 160px">${enterTemplate}</div>
		`,
    }),
    play: enterOnItemTest,
}

/**
 * A press on the heading of a group, or on a disabled control in it, gives the
 * focus back to the item, and one on a control in the heading moves it there, or
 * where the control sends it.
 */
export const PressOnOptgroup: Story = {
    args: {
        ...defaultArgs,
    },
    render: args => ({
        components: { VvDropdown, VvDropdownAction, VvDropdownOptgroup, VvButton },
        setup() {
            return { args }
        },
        template: /* html */ `
			<div style="min-height: 160px">
				<vv-dropdown v-bind="args">
					<vv-button data-testId="trigger">Open</vv-button>
					<template #items>
						<vv-dropdown-optgroup>
							<span data-testId="heading">Group</span>
							<button type="button" role="menuitem" data-testId="control">All</button>
							<button type="button" role="menuitem" data-testId="disabled" disabled>None</button>
						</vv-dropdown-optgroup>
						<vv-dropdown-action>First</vv-dropdown-action>
						<vv-dropdown-action>Second</vv-dropdown-action>
					</template>
				</vv-dropdown>
			</div>
		`,
    }),
    play: pressOnOptgroupTest,
}

/** The same in a shadow root, with an item of the page in a `<slot>`. */
export const PressOnOptgroupInShadowRoot: Story = {
    args: {
        ...defaultArgs,
    },
    render: args =>
        renderInShadowRoot(
            /* html */ `
			<vv-dropdown v-bind="args">
				<vv-button data-testId="trigger">Open</vv-button>
				<template #items>
					<vv-dropdown-optgroup data-testId="heading" label="Group" />
					<component is="slot" name="extra" />
				</template>
			</vv-dropdown>
		`,
            () => ({ args }),
            { light: slottedButton() },
        )(),
    play: pressOnOptgroupInShadowRootTest,
}

/**
 * The same keys in a shadow root, where the target of the key is the host
 * and the dropdown clicked it instead of the option.
 */
export const EnterOnItemInShadowRoot: Story = {
    args: {
        ...defaultArgs,
    },
    render: args =>
        renderInShadowRoot(enterTemplate, () => ({
            args,
            actions: ref(0),
            options: ref(0),
        }))(),
    play: enterOnItemInShadowRootTest,
}

const actionClickTemplate = /* html */ `
	<div style="min-height: 160px">
		<vv-dropdown v-bind="args">
			<vv-button data-testId="trigger" label="Toggle dropdown" />
			<template #items>
				<vv-dropdown-action @click="actions++">Action</vv-dropdown-action>
				<vv-dropdown-action>Other action</vv-dropdown-action>
			</template>
		</vv-dropdown>
		<output data-testId="count">{{ actions }}</output>
	</div>
`

/**
 * A click on an action closes the dropdown and gives the focus back to the
 * trigger, without a `hide` in the handler: the dropdown stayed open over
 * what the action had opened.
 */
export const ActionClick: Story = {
    args: {
        ...defaultArgs,
    },
    render: args => ({
        components: { VvDropdown, VvDropdownAction, VvButton },
        setup() {
            return { args, actions: ref(0) }
        },
        template: actionClickTemplate,
    }),
    play: actionClickTest(false),
}

/**
 * With `keepOpen` a click on an action leaves the dropdown open, as a click
 * outside it does.
 */
export const ActionClickKeepOpen: Story = {
    ...ActionClick,
    args: {
        ...defaultArgs,
        keepOpen: true,
    },
    play: actionClickTest(true),
}

/**
 * The actions of a menu take no `aria-pressed`, whatever `pressed` says, and
 * the trigger says it is open through `aria-expanded` alone.
 */
export const ActionPressed: Story = {
    args: {
        ...defaultArgs,
    },
    render: args => ({
        components: { VvDropdown, VvDropdownAction, VvButton },
        setup() {
            return { args }
        },
        template: /* html */ `
			<div style="min-height: 200px">
				<vv-dropdown v-bind="args">
					<vv-button data-testId="trigger" label="Toggle dropdown" />
					<template #items>
						<vv-dropdown-action pressed>Pressed</vv-dropdown-action>
						<vv-dropdown-action :pressed="false">Not pressed</vv-dropdown-action>
						<vv-dropdown-action>Plain</vv-dropdown-action>
					</template>
				</vv-dropdown>
			</div>
		`,
    }),
    play: actionPressedTest,
}

/**
 * A reference that wraps its trigger with a hidden input before it, as a
 * form field does: Escape gives the focus to the trigger, not to the input.
 */
export const WrapperReference: Story = {
    args: {
        ...defaultArgs,
    },
    render: args => ({
        components: { VvDropdown, VvDropdownAction, VvButton },
        setup() {
            const wrapper = ref<HTMLElement>()
            const expanded = ref(false)
            return { args, wrapper, expanded }
        },
        template: /* html */ `
			<div style="min-height: 160px">
				<div ref="wrapper" class="inline-flex">
					<input type="hidden" name="choice" value="">
					<vv-button data-testId="trigger" label="Toggle dropdown" @click="expanded = !expanded" />
				</div>
				<vv-dropdown v-model="expanded" v-bind="args" :reference="wrapper">
					<template #items>
						<vv-dropdown-action>Create</vv-dropdown-action>
						<vv-dropdown-action>Update</vv-dropdown-action>
					</template>
				</vv-dropdown>
			</div>
		`,
    }),
    play: wrapperReferenceTest,
}

// a button after the dropdown, where `Tab` past the items takes the focus,
// and the values the dropdown gives its model; `after` goes after the items
function tabOutTemplate(after = '') {
    return /* html */ `
		<div style="min-height: 160px">
			<vv-dropdown v-model="expanded" v-bind="args" @update:model-value="changes.push($event)">
				<vv-button data-testId="trigger" label="Toggle dropdown" />
				<template #items>
					<vv-dropdown-action>Create</vv-dropdown-action>
					<vv-dropdown-action>Update</vv-dropdown-action>
					<vv-dropdown-action>Delete</vv-dropdown-action>
					${after}
				</template>
			</vv-dropdown>
			<vv-button data-testId="next" label="Next" />
			<output data-testId="changes">{{ changes.join(' ') }}</output>
		</div>
	`
}

/**
 * `Tab` past the last item closes the dropdown and leaves the focus on the
 * button after it: the dropdown stayed open over that button.
 */
export const TabOut: Story = {
    args: {
        ...defaultArgs,
    },
    render: args => ({
        components: { VvDropdown, VvDropdownAction, VvButton },
        setup() {
            return { args, expanded: ref(false), changes: ref<boolean[]>([]) }
        },
        template: tabOutTemplate(),
    }),
    play: tabOutTest(),
}

/**
 * The same in the top layer, where the dropdown is still in the document
 * after its trigger.
 */
export const TabOutTopLayer: Story = {
    ...TabOut,
    args: {
        ...defaultArgs,
        topLayer: true,
    },
    play: tabOutTest({ topLayer: true }),
}

/**
 * With `keepOpen` the dropdown stays open when `Tab` takes the focus out of
 * it, as on a click outside.
 */
export const TabOutKeepOpen: Story = {
    ...TabOut,
    args: {
        ...defaultArgs,
        keepOpen: true,
    },
    play: tabOutTest({ keepOpen: true }),
}

/**
 * `Shift+Tab` from the first item closes the dropdown and leaves the focus on
 * the trigger.
 */
export const ShiftTabOut: Story = {
    ...TabOut,
    play: shiftTabOutTest,
}

/**
 * A click on the trigger with the focus in the dropdown closes it once: the
 * press moves the focus to the trigger before the click that toggles the
 * dropdown.
 */
export const TriggerClickWhileOpen: Story = {
    ...TabOut,
    play: triggerClickWhileOpenTest,
}

// a button of the page for the `<slot>` among the items, assigned to the slot
// named `slot`, or to the unnamed one of a wrapper that forwards it
function slottedButton(slot = 'extra') {
    const assigned = slot ? ` slot="${slot}"` : ''
    return /* html */ `
		<button type="button"${assigned} role="menuitem" data-testId="slotted">Slotted</button>
	`
}

/**
 * `Tab` and `Shift+Tab` out of a dropdown in a shadow root, as inside a
 * custom element, with a button of the page assigned to a `<slot>` after the
 * items.
 */
export const TabOutInShadowRoot: Story = {
    args: {
        ...defaultArgs,
    },
    render: args =>
        renderInShadowRoot(
            // `component` renders the element: a `<slot>` is Vue's own
            tabOutTemplate('<component is="slot" name="extra" />'),
            () => ({
                args,
                expanded: ref(false),
                changes: ref<boolean[]>([]),
            }),
            { light: slottedButton() },
        )(),
    play: tabOutInShadowRootTest,
}

/**
 * The same in a closed shadow root, where the button of the page assigned to
 * the `<slot>` has no `assignedSlot`.
 */
export const TabOutInClosedShadowRoot: Story = {
    args: {
        ...defaultArgs,
    },
    render: args =>
        renderInShadowRoot(
            tabOutTemplate('<component is="slot" name="extra" />'),
            () => ({
                args,
                expanded: ref(false),
                changes: ref<boolean[]>([]),
            }),
            { light: slottedButton(), mode: 'closed' },
        )(),
    play: tabOutInShadowRootTest,
}

/**
 * The same with the button of the page forwarded to the `<slot>` through a
 * wrapper with a slot of its own, as in nested custom elements.
 */
export const TabOutThroughForwardedSlot: Story = {
    args: {
        ...defaultArgs,
    },
    render: args =>
        renderInShadowRoot(
            tabOutTemplate('<component is="slot" name="extra" />'),
            () => ({
                args,
                expanded: ref(false),
                changes: ref<boolean[]>([]),
            }),
            {
                light: slottedButton(''),
                forward: 'extra',
            },
        )(),
    play: tabOutInShadowRootTest,
}

/**
 * The same in closed shadow roots, where the forwarded button has no
 * `assignedSlot` to walk up.
 */
export const TabOutThroughForwardedSlotInClosedRoot: Story = {
    args: {
        ...defaultArgs,
    },
    render: args =>
        renderInShadowRoot(
            tabOutTemplate('<component is="slot" name="extra" />'),
            () => ({
                args,
                expanded: ref(false),
                changes: ref<boolean[]>([]),
            }),
            {
                light: slottedButton(''),
                forward: 'extra',
                mode: 'closed',
            },
        )(),
    play: tabOutInShadowRootTest,
}

/**
 * On a phone the dropdown covers the page, with the `mobile` modifier, and is
 * the backdrop of its list: a press on it closes the dropdown.
 */
export const PressOnMobileBackdrop: Story = {
    ...TabOut,
    args: {
        ...defaultArgs,
        modifiers: 'mobile',
    },
    globals: { viewport: { value: 'mobile1' } },
    play: pressOnMobileBackdropTest,
}

/** With `keepOpen` the press leaves it open, as a click outside does. */
export const PressOnMobileBackdropKeepOpen: Story = {
    ...PressOnMobileBackdrop,
    args: {
        ...PressOnMobileBackdrop.args,
        keepOpen: true,
    },
}

const panelInMotionTemplate = /* html */ `
	<div style="padding: 100px">
		<div data-testId="panel" style="overflow: clip; translate: 0 0.00001px; transition: translate 100ms">
			${tabOutTemplate()}
		</div>
	</div>
`

/**
 * A fixed dropdown opened while the panel around it still moves, as in a
 * `VvDialog` that opens, is placed again once the panel stands still.
 */
export const AncestorInMotion: Story = {
    args: {
        ...defaultArgs,
        strategy: 'fixed',
    },
    render: args => ({
        components: { VvDropdown, VvDropdownAction, VvButton },
        setup() {
            return { args, expanded: ref(false), changes: ref<boolean[]>([]) }
        },
        template: panelInMotionTemplate,
    }),
    play: ancestorInMotionTest,
}

/** The same in a shadow root, which the end of a transition does not leave. */
export const AncestorInMotionInShadowRoot: Story = {
    ...AncestorInMotion,
    render: args =>
        renderInShadowRoot(panelInMotionTemplate, () => ({
            args,
            expanded: ref(false),
            changes: ref<boolean[]>([]),
        }))(),
}

/**
 * Back on Android closes the open dropdown, `keepOpen` too, and the focus goes
 * back to the trigger, as on `Esc`.
 */
export const CloseRequest: Story = {
    ...TabOut,
    args: {
        ...defaultArgs,
        keepOpen: true,
        topLayer: true,
    },
    play: closeRequestTest,
}

/** The same dropdown in a browser without `CloseWatcher`. */
export const CloseRequestUnsupported: Story = {
    ...CloseRequest,
    play: closeRequestUnsupportedTest,
}

/**
 * A grid, for entries that hold a button of their own, which stays a button
 * and leaves the dropdown open. Turned into a menu while it is open, the same
 * entry is an item of the menu, and closes it.
 */
export const GridRole: Story = {
    render: () => ({
        components: { VvDropdown, VvDropdownAction, VvDropdownItem, VvButton },
        setup() {
            const role = ref('grid')
            const cellRole = computed(() => role.value === 'grid' ? 'gridcell' : undefined)
            return { role, cellRole }
        },
        template: /* html */ `
			<vv-dropdown :role="role" aria-label="Files">
				<vv-button data-testId="trigger" label="Toggle dropdown" />
				<template #before>
					<button type="button" data-testId="menu" @click="role = 'menu'">Turn into a menu</button>
				</template>
				<template #items>
					<vv-dropdown-item>
						<div :role="cellRole">File</div>
						<div :role="cellRole"><vv-button label="Pin" /></div>
						<div :role="cellRole">
							<vv-dropdown>
								<vv-button label="More" />
								<template #items><vv-dropdown-action>Rename</vv-dropdown-action></template>
							</vv-dropdown>
						</div>
					</vv-dropdown-item>
				</template>
			</vv-dropdown>
		`,
    }),
    play: gridRoleTest,
}

/**
 * A dropdown left open in a page kept by a `KeepAlive`, in a dialog: while the
 * page is away, Back closes the dialog.
 */
export const CloseRequestHidden: Story = {
    args: {
        ...defaultArgs,
        keepOpen: true,
    },
    render: args => ({
        components: {
            VvDialog,
            VvButton,
            MenuPage: {
                components: { VvDropdown, VvDropdownAction, VvButton },
                props: { args: Object },
                template: /* html */ `
					<div>
						<vv-dropdown v-bind="args">
							<vv-button data-testId="trigger" label="Toggle dropdown" />
							<template #items>
								<vv-dropdown-action>Create</vv-dropdown-action>
							</template>
						</vv-dropdown>
					</div>
				`,
            },
        },
        setup() {
            return { args, open: ref(false), away: ref(false) }
        },
        template: /* html */ `
			<vv-dialog v-model="open" title="Dialog" data-testId="dialog">
				<vv-button data-testId="toggle" label="Toggle page" @click="away = !away" />
				<KeepAlive>
					<menu-page v-if="!away" :args="args" />
				</KeepAlive>
			</vv-dialog>
			<vv-button data-testId="button" label="Open" @click="open = true" />
		`,
    }),
    play: closeRequestHiddenTest,
}
