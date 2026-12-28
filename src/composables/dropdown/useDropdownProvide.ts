import type { Ref } from 'vue'
import type { DropdownItemState } from '../../constants'
import mitt from 'mitt'
import { Fragment } from 'vue'
import {
    ActionRoles,
    DropdownItemRole,

    DropdownRole,
    INJECTION_KEY_DROPDOWN_ACTION,
    INJECTION_KEY_DROPDOWN_ITEM,
    INJECTION_KEY_DROPDOWN_TRIGGER,
} from '../../constants'

/**
 * Share the dropdown reference and the event bus with all its children.
 * @param {Ref<HTMLElement | null>} reference the dropdown reference
 */
export function useDropdownProvideTrigger({
    reference,
    id,
    expanded,
    aria,
}: {
    reference: Ref<HTMLElement | null | undefined>
    id: Ref<string | number>
    expanded: Ref<boolean>
    aria: Ref<{
        'aria-controls': string
        'aria-haspopup': boolean | `${DropdownRole}`
        'aria-expanded': boolean
    }>
}) {
    const bus = mitt<{
        click: Event
        mouseover: Event
        mouseleave: Event
    }>()
    const component = defineComponent({
        name: 'VvDropdownTriggerProvider',
        setup() {
            provide(INJECTION_KEY_DROPDOWN_TRIGGER, {
                reference,
                id,
                expanded,
                aria,
                bus,
            })
        },
        render() {
            return h(Fragment, {}, this.$slots.default?.())
        },
    })

    return {
        bus,
        component,
    }
}

/**
 * Share the dropdown item role with all its children.
 * @param {Ref<string>} role the dropdown item role
 */
export function useDropdownProvideItem({
    role,
    ...others
}: Omit<DropdownItemState, 'role'> & {
    role: Ref<`${DropdownRole}`>
}) {
    const itemRole = computed(() => {
        switch (role.value) {
            case DropdownRole.listbox:
                return DropdownItemRole.option
            case DropdownRole.grid:
                return DropdownItemRole.row
            default:
                return DropdownItemRole.presentation
        }
    })
    provide(INJECTION_KEY_DROPDOWN_ITEM, {
        role: itemRole,
        ...others,
    })
    return { itemRole }
}

/**
 * Share the role of the actions in a dropdown item with all its children: a
 * button in a row of a grid is a button, not an item of a menu.
 * @param {Ref<string>} itemRole the dropdown item role
 */
export function useDropdownProvideAction({
    itemRole,
    expanded,
    onAction,
}: {
    itemRole?: DropdownItemState['role']
    expanded?: Ref<boolean>
    onAction?: () => void
}) {
    provide(INJECTION_KEY_DROPDOWN_ACTION, {
        role: computed(() =>
            itemRole?.value === DropdownItemRole.row
                ? undefined
                : ActionRoles.menuitem,
        ),
        expanded,
        onAction,
    })
}
