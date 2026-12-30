<script setup lang="ts" generic="T extends string | Option">
import type { Ref } from 'vue'
import type { VvComboboxEvents } from '.'
import type { Option } from '../../types/generic'
import { toRefs } from 'vue'
import { useVvComboboxProps } from '.'
import { DropdownRole } from '../../constants'
import DropdownTriggerBoundary from '../common/DropdownTriggerBoundary'
import HintSlotFactory from '../common/HintSlot'
import VvInputClearAction from '../common/VvInputClearAction'
import VvAvatar from '../VvAvatar/VvAvatar.vue'
import VvBadge from '../VvBadge/VvBadge.vue'
import VvButton from '../VvButton/VvButton.vue'
import VvDropdown from '../VvDropdown/VvDropdown.vue'
import VvDropdownOptgroup from '../VvDropdown/VvDropdownOptgroup.vue'
import VvDropdownOption from '../VvDropdown/VvDropdownOption.vue'
import VvIcon from '../VvIcon/VvIcon.vue'
import VvSelect from '../VvSelect/VvSelect.vue'

// props, emit and slots
// WARNING: This is a provisiaonal implementation, it may change in the future
const props = defineProps(useVvComboboxProps<T>())
const emit = defineEmits<VvComboboxEvents>()
const slots = useSlots()

// props merged with volver defaults (now only for labels)
const VvComboboxProps = useVvComboboxProps<T>()
const propsDefaults = useDefaults<typeof VvComboboxProps>(
    'VvCombobox',
    VvComboboxProps,
    props,
)

// template ref
const inputEl: Ref<HTMLElement | null> = ref(null)
const inputSearchEl: Ref<HTMLElement | null> = ref(null)
const wrapperEl: Ref<HTMLElement | null> = ref(null)
const dropdownEl = ref<InstanceType<typeof VvDropdown>>()

// hint slot
const {
    HintSlot,
    hasHintLabelOrSlot,
    hasInvalidLabelOrSlot,
    hintSlotScope,
} = HintSlotFactory(propsDefaults, slots)

// focus
const { focused } = useComponentFocus(inputEl, emit)
const { focused: focusedWithin } = useFocusWithin(wrapperEl)

// Debounced collapse to avoid premature closing on iOS Safari,
// where focus briefly moves to document.body during element transitions
let collapseTimer: ReturnType<typeof setTimeout> | undefined
function scheduleCollapse() {
    clearTimeout(collapseTimer)
    collapseTimer = setTimeout(() => {
        if (!focused.value && !focusedWithin.value && expanded.value) {
            collapse()
        }
    }, 50)
}
onBeforeUnmount(() => clearTimeout(collapseTimer))

/**
 * True while a choice gives the focus back to the field, until the watchers of
 * that focus have run: with `autoOpen` the focus opened the list again. The
 * clear action gives it back in the same way. See `focusField`.
 */
let focusingField = false

watch(focused, (newValue) => {
    if (!props.autoOpen) {
        return
    }
    if (newValue && !expanded.value) {
        // the dropdown gives the focus back on Esc, and a choice and the clear
        // action give it back too: the list stays closed
        if (dropdownEl.value?.restoringFocus || focusingField) {
            return
        }
        clearTimeout(collapseTimer)
        expand()
        return
    }
    if (!newValue && expanded.value && !focusedWithin.value) {
        scheduleCollapse()
    }
})

watch(focusedWithin, (newValue) => {
    if (newValue) {
        clearTimeout(collapseTimer)
        return
    }
    if (!focused.value && expanded.value) {
        scheduleCollapse()
    }
})

/**
 * The nodes a press goes through, from its target up to the nearest dropdown,
 * the last one: none for a press outside a dropdown.
 */
function pathToDropdown(e: Event) {
    const path = e.composedPath()
    const index = path.findIndex(
        node =>
            node instanceof Element && node.classList.contains('vv-dropdown'),
    )
    return path.slice(0, index + 1)
}
/**
 * Whether a press on `node` may give it the focus. A custom element may hold a
 * field in a closed shadow root, which the path of the event does not show.
 */
function mayTakeFocus(node: EventTarget) {
    return (
        (node instanceof HTMLElement || node instanceof SVGElement)
        && (node.tabIndex >= 0
            || node.hasAttribute('tabindex')
            || ('isContentEditable' in node && node.isContentEditable)
            || node.localName.includes('-'))
    )
}
/**
 * A press in the dropdown on what takes no focus, as a text or a label in
 * `dropdown::before` and `dropdown::after`, keeps the focus where it is: the
 * browser moved it out of the field, to the body or to the dialog around it,
 * and the list closed. A dropdown with a custom position, as with the `mobile`
 * modifier, is the backdrop of its list: a press on it still closes the list.
 * The position is read on the dropdown pressed, which may be one nested in a
 * slot of this one.
 */
function onMousedownWrapper(e: MouseEvent) {
    const path = pathToDropdown(e)
    const isBackdrop
        = path.length === 1
            && getComputedStyle(path[0] as Element)
                .getPropertyValue('--dropdown-custom-position')
                .trim() === 'true'
    if (!path.length || isBackdrop) {
        return
    }
    if (!path.slice(0, -1).some(mayTakeFocus)) {
        e.preventDefault()
    }
}
/**
 * True while a press on a control in the dropdown may take the focus out of the
 * field: it goes back where it was as it leaves. Two presses do so. From a
 * disabled control the browsers send no `mousedown` to prevent, and move the
 * focus all the same, on a touch once the finger is lifted. Safari gives no
 * focus to a button or a link pressed with the mouse, and moves it to what is
 * around the field. The release of the mouse, any other press, a key, or a
 * touch that turns into a scroll ends the wait, so a focus that leaves for
 * another reason, as the click of that button, is let go.
 */
let isControlPressed = false
/** True from a press anywhere on the page to its end. */
let isPressed = false
useEventListener(
    ['pointerdown', 'pointerup', 'pointercancel', 'mousedown', 'mouseup', 'keydown'],
    (e: Event) => {
        isPressed = e.type === 'pointerdown' || e.type === 'mousedown'
        // the only event at the end of a touch that `VvDropdown` keeps from
        // scrolling; the focus leaves a disabled control after it
        if (e.type === 'pointerup') {
            return
        }
        const isInside
            = expanded.value
                && e.composedPath().includes(wrapperEl.value as EventTarget)
        const path = isInside ? pathToDropdown(e).slice(0, -1) : []
        isControlPressed
            = e.type === 'pointerdown'
                ? path.some(
                        node => node instanceof Element && node.matches(':disabled'),
                    )
                : e.type === 'mousedown' && path.some(mayTakeFocus)
    },
    { capture: true, passive: true },
)
useEventListener(wrapperEl, 'focusout', (e: FocusEvent) => {
    // "Done" on the keyboard of an iPhone hides it by taking the focus out of
    // the search, to nothing, and the list closed. The field takes the focus and
    // needs no keyboard: the list stays open, with more items in sight
    if (
        !isPressed
        && !isControlPressed
        && !e.relatedTarget
        && e.target === inputSearchEl.value
        && expanded.value
        && isOnScreenKeyboardOpen()
    ) {
        focusField()
        return
    }
    if (!isControlPressed) {
        return
    }
    isControlPressed = false
    const to = e.relatedTarget
    if (!(to instanceof Node && wrapperEl.value?.contains(to))) {
        (e.target as HTMLElement).focus({ preventScroll: true })
    }
})

// search
const searchModel = defineModel('search', {
    type: String,
    default: '',
    required: false,
})
// The text in the field. The model follows it after `debounceSearch`: bound
// to the field, the model emitted `update:search` at every key, and the
// debounced text emitted it once more.
const searchText = ref(searchModel.value)
// The text of the field once `debounceSearch` is over, which the list is
// filtered by and the model takes. Compared with the model when the delay ends,
// not with the text before it: a search cleared and typed again within the
// delay ends on the text it had, and the model, emptied by the clear, has to
// take it back.
const debouncedSearchText = ref(searchModel.value)
const commitSearch = useDebounceFn(() => {
    const value = searchText.value
    debouncedSearchText.value = value
    // a text the model already holds came from the parent
    if (value === searchModel.value) {
        return
    }
    searchModel.value = value
    // DEPRECATED: Must be removed in the future
    emit('change:search', value)
}, () => Number(props.debounceSearch))
watch(searchText, () => {
    commitSearch()
})
watch(searchModel, (value) => {
    // the parent taking the text it was given: the field may hold more by now
    if (value === debouncedSearchText.value) {
        return
    }
    searchText.value = value
})

// expanded
const expanded = ref(false)
function toggleExpanded() {
    if (isDisabledOrReadonly.value)
        return
    expanded.value = !expanded.value
}
function expand() {
    if (isDisabledOrReadonly.value || expanded.value)
        return
    expanded.value = true
}
function collapse() {
    if (isDisabledOrReadonly.value || !expanded.value)
        return
    expanded.value = false
}
function onAfterExpand() {
    // the dropdown focused the search on opening already: take the focus back
    // only if it left the dropdown, not from an option the user moved to while
    // the list faded in
    if (propsDefaults.value.searchable && inputSearchEl.value) {
        const dropdown = inputSearchEl.value.closest('.vv-dropdown')
        // the focus in the dropdown's own root: inside a shadow root
        // `document.activeElement` is the host
        const root = inputSearchEl.value.getRootNode() as Document | ShadowRoot
        if (!dropdown?.contains(root.activeElement)) {
            inputSearchEl.value.focus({
                preventScroll: true,
            })
        }
    }
}
function onAfterCollapse() {
    if (!propsDefaults.value.keepSearch) {
        searchText.value = ''
    }
}

// group
function isGroup(option: T) {
    if (typeof option === 'string') {
        return false
    }
    return option.options?.length
}

// data
const {
    id,
    icon,
    iconPosition,
    modifiers,
    disabled,
    required,
    readonly,
    loading,
    valid,
    invalid,
    floating,
} = toRefs(props)
const hasId = useUniqueId(id)
const hasHintId = computed(() => `${hasId.value}-hint`)
const hasDropdownId = computed(() => `${hasId.value}-dropdown`)
const hasSearchId = computed(() => `${hasId.value}-search`)
const hasLabelId = computed(() => `${hasId.value}-label`)

// `aria-describedby` takes a list of ids, so the field's own hint joins what the
// caller pointed at instead of replacing it. Caller first: that is the order the
// two are read in. A computed and not a template expression only because the
// template has no room for it.
const hasDescribedby = computed(
    () =>
        [
            props.ariaDescribedby,
            hasHintLabelOrSlot.value ? hasHintId.value : undefined,
        ]
            .filter(Boolean)
            .join(' ') || undefined,
)

// tabindex
const isDisabledOrReadonly = computed(() => props.disabled || props.readonly)
const hasTabindex = computed(() => {
    return isDisabledOrReadonly.value ? -1 : props.tabindex
})

// modelValue
const localModelValue = computed({
    get: () => {
        if (Array.isArray(props.modelValue)) {
            return props.modelValue
        }
        return props.modelValue !== undefined && props.modelValue !== null ? [props.modelValue] : []
    },
    set: (value: unknown[]) => {
        emit('update:modelValue', props.multiple || Array.isArray(props.modelValue) ? value : value.pop())
    },
})
const sizeOfModelValue = computed(() => localModelValue.value.length)
const isDirty = computed(() => sizeOfModelValue.value > 0)
const hasMaxValues = computed(() => {
    if (!props.multiple) {
        return 1
    }
    if (props.maxValues === undefined) {
        return Infinity
    }
    return Number(props.maxValues)
})
const isUnselectable = computed(() => {
    if (isDisabledOrReadonly.value) {
        return false
    }
    // DEPRECATED: Must be removed in the future
    if (!props.unselectable) {
        return false
    }
    return Number(props.minValues) === 0 || (sizeOfModelValue.value > Number(props.minValues))
})
const isSelectable = computed(() => {
    if (isDisabledOrReadonly.value) {
        return false
    }
    if (!props.multiple) {
        return true
    }
    return sizeOfModelValue.value < hasMaxValues.value
})

// loading
const localLoading = ref(false)
const isLoading = computed(() => localLoading.value || loading.value)

// icons
const { hasIconBefore, hasIconAfter } = useComponentIcon(icon, iconPosition)

// styles
const bemCssClasses = useModifiers(
    'vv-select',
    modifiers,
    computed(() => ({
        'disabled': disabled.value,
        'required': required.value,
        'loading': isLoading.value,
        'readonly': readonly.value,
        'icon-before': hasIconBefore.value !== undefined,
        'icon-after': hasIconAfter.value !== undefined,
        'valid': valid.value,
        'invalid': invalid.value,
        'dirty': isDirty.value,
        'focus': (focused.value || focusedWithin.value || expanded.value) && !isDisabledOrReadonly.value,
        'floating': floating.value,
        'badges': props.badges,
    })),
)

// options
const addedOptions = ref<Set<string | Option>>(new Set())
const {
    getOptionLabel,
    getOptionValue,
    getOptionGrouped,
    isOptionDisabled,
    getOptionDescription,
    getOptionAvatar,
    getOptionIcon,
} = useOptions(props)

const hasPlainOptions = computed(() => {
    const toReturn = [...addedOptions.value] as T[]
    for (const item of props.options) {
        if (isGroup(item)) {
            toReturn.push(...getOptionGrouped(item))
        } else {
            toReturn.push(item)
        }
    }
    return toReturn
})

const hasOptions = computed(() => {
    const toReturn = [...props.options, ...addedOptions.value] as T[]
    for (const item of localModelValue.value) {
        if (!hasPlainOptions.value.some((option) => {
            const optionValue = getOptionValue(option)
            if (typeof optionValue === 'object' && typeof item === 'object') {
                return JSON.stringify(optionValue) === JSON.stringify(item)
            }
            return optionValue === item
        })) {
            toReturn.push(item)
        }
    }
    return toReturn
})
watch(addedOptions, (newValue) => {
    if (newValue.size > 0) {
        emit('update:options', hasOptions.value)
    }
})
function isOptionDisabledOrNotSelectable(option: T) {
    return isOptionDisabled(option) || (!isSelectable.value && !isOptionSelected(option))
}

const filteredOptions = computedAsync(async () => {
    if (propsDefaults.value.searchFunction) {
        localLoading.value = true
        const toReturn = await Promise.resolve(
            propsDefaults.value.searchFunction(
                debouncedSearchText.value,
                hasOptions.value,
            ),
        )
        localLoading.value = false
        return toReturn
    }

    const searchTerm = foldForSearch(debouncedSearchText.value.trim())

    // If no search term, return all options
    if (!searchTerm) {
        return hasOptions.value
    }

    // the label and the description, without accents and case in both
    const matches = (option: T) =>
        foldForSearch(getOptionLabel(option)).includes(searchTerm)
        || foldForSearch(getOptionDescription(option) ?? '').includes(searchTerm)

    return hasOptions.value?.reduce<T[]>((acc, option) => {
        // If it's a group, filter its options
        if (isGroup(option)) {
            const groupLabel = foldForSearch(getOptionLabel(option))
            const groupOptions = getOptionGrouped(option)

            // Filter options within the group
            const filteredGroupOptions = groupOptions.filter(matches)

            // Include the group if its label matches or if it has matching options
            if (groupLabel.includes(searchTerm)) {
                // If group label matches, include all its options
                acc.push(option)
            } else if (filteredGroupOptions.length > 0) {
                // If only some options match, create a filtered group
                const filteredGroup = typeof option === 'object'
                    ? { ...option as object, options: filteredGroupOptions }
                    : option
                acc.push(filteredGroup as T)
            }

            return acc
        }

        // For normal options, search in the label and the description
        if (matches(option)) {
            acc.push(option)
        }

        return acc
    }, [])
})

/**
 * Check if an option is selected
 * @param {string | Option} option
 */
function isOptionSelected(option: string | Option): boolean {
    const optionValue = getOptionValue(option)
    if (typeof optionValue === 'object') {
        return localModelValue.value.some((item) => {
            if (typeof item === 'object') {
                return JSON.stringify(item) === JSON.stringify(optionValue)
            }
            return false
        })
    }
    return localModelValue.value.includes(optionValue)
}

/**
 * Compute the label to show to the user
 * Check if is multiple mode, object mode or "string" mode
 */
const selectedOptions = computed(() => {
    const toReturn = hasOptions.value.reduce<T[]>(
        (acc, value) => {
            if (isGroup(value)) {
                return [...acc, ...getOptionGrouped(value)]
            }
            return [...acc, value]
        },
        [],
    )
    return toReturn.filter(option => isOptionSelected(option))
})

const hasValue = computed(() => {
    return selectedOptions.value
        .map((option: T) => getOptionLabel(option))
        .join(props.separator)
})

// Options drawn as items, a tile, a title and a description, when one of the
// keys is set. With the avatars on every option gets a tile, the initials of
// its label without an image, so the titles line up.
const hasItemKeys = computed(() =>
    Boolean(props.descriptionKey || props.avatarKey || props.iconKey),
)
function getOptionItem(option: T) {
    const icon = getOptionIcon(option)
    return {
        label: getOptionLabel(option),
        description: getOptionDescription(option),
        avatar: getOptionAvatar(option),
        icon,
        hasMedia: Boolean(icon || props.avatarKey),
    }
}
type ComboboxItem = ReturnType<typeof getOptionItem>

// The list: a group, then its options
const listedOptions = computed(() =>
    (filteredOptions.value ?? []).flatMap((option) => {
        if (isGroup(option)) {
            return [
                { group: option },
                ...getOptionGrouped(option).map(item => ({
                    option: item,
                    item: getOptionItem(item),
                })),
            ]
        }
        return [{ option, item: getOptionItem(option) }]
    }),
)

// The chosen value repeats the option on one line, a single one: a multiple
// combobox without badges keeps the labels joined
const selectedItem = computed(() =>
    hasItemKeys.value && !props.multiple && selectedOptions.value.length === 1
        ? getOptionItem(selectedOptions.value[0])
        : undefined,
)
const selectedItems = computed(() =>
    hasItemKeys.value ? selectedOptions.value.map(getOptionItem) : [],
)

// The tile of an item: its icon, its image or the initials of its label.
// Hidden from assistive technologies, the label next to it says the same.
function ItemAvatar({ item, modifiers }: { item: ComboboxItem, modifiers: string }) {
    return h(
        VvAvatar,
        {
            'imgSrc': item.avatar,
            'name': item.label,
            modifiers,
            'aria-hidden': 'true',
        },
        item.icon ? { default: () => h(VvIcon, item.icon) } : undefined,
    )
}

/**
 * Function triggered on click on input
 */
function onClickInput() {
    props.autoOpen ? expand() : toggleExpanded()
}

/**
 * Function triggered on option click
 * @param option {T} option value
 */
function onInput(option: string | Option) {
    const isSelected = isOptionSelected(option)
    const optionValue = getOptionValue(option)
    if (isSelected && isUnselectable.value) {
        localModelValue.value = localModelValue.value.filter((item) => {
            if (typeof optionValue === 'object' && typeof item === 'object') {
                return JSON.stringify(item) !== JSON.stringify(optionValue)
            }
            return item !== optionValue
        })
    } else if (!isSelected && isSelectable.value) {
        if (props.multiple) {
            localModelValue.value = [...localModelValue.value, optionValue]
        } else {
            localModelValue.value = [optionValue]
        }
    }
    if (!props.multiple && !props.keepOpen) {
        focusAfterChoice()
        collapse()
    }
}

/**
 * The list closes on a single choice, and the focus inside it, on the option
 * or in the search, was left on the body when it hid: outside the field, and
 * outside a dialog the field is in. It goes back to the field, as on `Esc`.
 * A focus outside the list stays where it is, as a control in a slot of the
 * field when `autoselectFirst` chooses an option that arrived late.
 */
function focusAfterChoice() {
    if (expanded.value && getFocusInList()) {
        focusField()
    }
}

/**
 * The element of the list that has the focus.
 */
function getFocusInList() {
    // the floating element of the dropdown, a child of the wrapper
    const list = wrapperEl.value?.querySelector(':scope > .vv-dropdown')
    // inside a shadow root `document.activeElement` is the host
    const root = list?.getRootNode() as Document | ShadowRoot | undefined
    const active = root?.activeElement
    return active && list?.contains(active) ? active : undefined
}

/**
 * Gives the focus to the field and leaves the list as it is, with `autoOpen`
 * too.
 */
function focusField() {
    focusingField = true
    setTimeout(() => {
        focusingField = false
    })
    inputEl.value?.focus({ preventScroll: true })
}

/**
 * Function triggered on clear button click
 */
function onClear() {
    localModelValue.value = []
    searchText.value = ''
    // the debounced text finds the model empty already: tell it here
    if (searchModel.value) {
        searchModel.value = ''
        // DEPRECATED: Must be removed in the future
        emit('change:search', '')
    }
    focusAfterClear()
    emit('clear')
}

/**
 * The option that had the focus on a clear, until the list is drawn again.
 */
let clearedOption: Element | undefined

/**
 * The button goes with the value, and the focus on it would go with it: it goes
 * to the field. In an open list it goes from an option to the search, which the
 * clear has emptied, and with no search it stays on the option.
 */
function focusAfterClear() {
    const active = getFocusInList()
    if (!active) {
        focusField()
        return
    }
    const option = active.closest('[role="option"]')
    if (option && inputSearchEl.value) {
        inputSearchEl.value.focus({ preventScroll: true })
        return
    }
    clearedOption = option ?? undefined
}

/**
 * The option of a value that is not among the options goes with the value, and
 * the focus on it is left on the body: it goes to the first option, or to the
 * field when none takes it. A focus the application moved stays there.
 */
watch(
    listedOptions,
    () => {
        const isFocusLost
            = clearedOption
                && !clearedOption.isConnected
                && document.activeElement === document.body
        clearedOption = undefined
        if (!isFocusLost || !expanded.value) {
            return
        }
        if (listedOptions.value.some(entry => 'option' in entry && !isOptionDisabled(entry.option))) {
            dropdownEl.value?.focusFirstListElement()
        } else {
            focusField()
        }
    },
    { flush: 'post' },
)

/**
 * Auto select the first option if autoOpen is enabled
 */
watch(
    hasOptions,
    (newValue) => {
        if (newValue?.length && props.autoselectFirst && !isDirty.value) {
            // Find the first selectable option (skip groups)
            const firstOption = newValue.find(opt => !isGroup(opt))
            if (firstOption) {
                onInput(firstOption)
                return
            }
            // If all are groups, select first option from first group
            const firstGroup = newValue.find(opt => isGroup(opt))
            if (firstGroup) {
                const groupOptions = getOptionGrouped(firstGroup)
                if (groupOptions.length) {
                    onInput(groupOptions[0])
                }
            }
        }
    },
    { immediate: true },
)

const selectProps = computed(() => ({
    id: hasId.value,
    name: props.name,
    tabindex: hasTabindex.value,
    valid: valid.value,
    validLabel: propsDefaults.value.validLabel,
    invalid: invalid.value,
    invalidLabel: propsDefaults.value.invalidLabel,
    hintLabel: propsDefaults.value.hintLabel,
    loading: isLoading.value,
    loadingLabel: propsDefaults.value.loadingLabel,
    disabled: disabled.value,
    readonly: readonly.value,
    modifiers: propsDefaults.value.modifiers,
    options: propsDefaults.value.options,
    labelKey: propsDefaults.value.labelKey,
    valueKey: propsDefaults.value.valueKey,
    icon: propsDefaults.value.icon,
    iconPosition: propsDefaults.value.iconPosition,
    floating: propsDefaults.value.floating,
    unselectable: isUnselectable.value,
    autoselectFirst: propsDefaults.value.autoselectFirst,
    multiple: propsDefaults.value.multiple,
    label: propsDefaults.value.label,
    // The native fallback is a VvSelect, so the name and the description have
    // to travel with the rest: a `native` combobox with no visible label would
    // otherwise be the one shape left anonymous. VvSelect does its own hint
    // merging, so `ariaDescribedby` goes over raw rather than pre-joined.
    ariaLabel: props.ariaLabel,
    ariaLabelledby: props.ariaLabelledby,
    ariaDescribedby: props.ariaDescribedby,
    placeholder: propsDefaults.value.placeholder,
    modelValue: props.modelValue,
}))

const dropdownProps = computed(() => ({
    id: hasDropdownId.value,
    reference: wrapperEl.value,
    placement: propsDefaults.value.placement,
    strategy: propsDefaults.value.strategy,
    transitionName: propsDefaults.value.transitionName,
    offset: propsDefaults.value.offset,
    shift: propsDefaults.value.shift,
    flip: propsDefaults.value.flip,
    autoPlacement: propsDefaults.value.autoPlacement,
    arrow: propsDefaults.value.arrow,
    autofocusFirst: propsDefaults.value.searchable
        ? true
        : propsDefaults.value.autofocusFirst,
    triggerWidth: propsDefaults.value.triggerWidth,
    topLayer: propsDefaults.value.topLayer,
    modifiers: propsDefaults.value.dropdownModifiers,
}))

// slots
const slotProps = computed(() => ({
    valid: props.valid,
    invalid: props.invalid,
    modelValue: props.modelValue,
}))

// keyboard, bound in the template next to the click it mirrors

// the Enter that opens the list is released in the search, which has the focus
// by then: until a new press, that Enter is no answer to the search
let isOpeningEnter = false
function onKeydownInput(e: KeyboardEvent) {
    if ((e.key !== ' ' && e.key !== 'Enter') || props.autoOpen) {
        return
    }
    if (!expanded.value && focused.value) {
        e.preventDefault()
        e.stopImmediatePropagation()
        isOpeningEnter = e.key === 'Enter'
        toggleExpanded()
    }
}
function onKeydownEnterInputSearch(e: KeyboardEvent) {
    if (!e.repeat) {
        isOpeningEnter = false
    }
}
function onKeyupEnterInputSearch() {
    if (isOpeningEnter) {
        return
    }
    if (filteredOptions.value?.length) {
        if (filteredOptions.value.length === 1) {
            const singleResult = filteredOptions.value[0]
            // If it's a group, select the first option from the group
            if (isGroup(singleResult)) {
                onInput(getOptionGrouped(singleResult)[0])
                return
            }
            onInput(singleResult)
            return
        }
        dropdownEl.value?.focusFirstListElement()
        return
    }
    // add option if addable
    if (propsDefaults.value.addable) {
        const trimmedSearch = searchText.value.trim()
        if (!trimmedSearch) {
            return
        }
        // check if option with same label already exists (including options in groups)
        const exists = hasPlainOptions.value.some(opt =>
            getOptionLabel(opt).toLowerCase() === trimmedSearch.toLowerCase(),
        )
        if (exists) {
            return
        }
        addedOptions.value.add(trimmedSearch)
        onInput(trimmedSearch)
    }
}
</script>

<script lang="ts">
export default {
    name: 'VvCombobox',
    components: {
        VvDropdown,
        VvDropdownOption,
        VvDropdownOptgroup,
        VvButton,
    },
}
</script>

<template>
    <div v-if="!native" :id="hasId" :class="bemCssClasses">
        <label v-if="label" :id="hasLabelId" :for="propsDefaults.searchable ? hasSearchId : undefined">
            {{ label }}
        </label>
        <div ref="wrapperEl" class="vv-select__wrapper" @mousedown="onMousedownWrapper">
            <VvDropdown
                ref="dropdownEl" v-model="expanded" v-bind="dropdownProps" :role="DropdownRole.listbox"
                @after-expand="onAfterExpand" @after-collapse="onAfterCollapse"
            >
                <template v-if="propsDefaults.searchable || $slots['dropdown::before']" #before>
                    <!-- @slot Slot before dropdown items -->
                    <slot name="dropdown::before" />
                    <input
                        v-if="propsDefaults.searchable && !disabled" :id="hasSearchId" ref="inputSearchEl"
                        v-model="searchText" aria-autocomplete="list" :aria-controls="hasDropdownId" autocomplete="off"
                        spellcheck="false" type="search" class="vv-dropdown__search"
                        :placeholder="propsDefaults.searchPlaceholder" @keydown.enter="onKeydownEnterInputSearch"
                        @keyup.enter="onKeyupEnterInputSearch"
                    >
                </template>
                <template #default="{ aria }">
                    <!-- the field opens the list, not a button in its slots -->
                    <DropdownTriggerBoundary>
                        <div v-if="$slots.before" class="vv-select__input-before">
                            <!-- @slot Slot before input -->
                            <slot name="before" v-bind="slotProps" />
                        </div>
                        <div class="vv-select__inner">
                            <VvIcon v-if="hasIconBefore" v-bind="hasIconBefore" class="vv-select__icon" />
                            <!--
                                A `role="combobox"` needs an accessible name, and
                                this is where it comes from. Three notes, in the
                                order they bite:

                                `aria-labelledby` mirrors the `v-if` on the <label>
                                above and has to keep mirroring it: bound
                                unconditionally it pointed at an id that is not in
                                the document whenever no `label` was given, which
                                left the control anonymous while looking named. It
                                reads the raw `label` prop, exactly as the <label>
                                does, and not `propsDefaults.label`.

                                An explicit `ariaLabelledby` wins over that, since
                                passing it is a deliberate override. Falsy and not
                                nullish: Vue keeps an empty string and renders a
                                bare `aria-labelledby`, which is the same empty
                                reference this whole block exists to avoid.

                                These are props and not attributes because an
                                attribute would land on the block: see the note on
                                `AriaProps` in ../../props.
                            -->
                            <div
                                ref="inputEl" v-bind="aria" class="vv-select__input" role="combobox"
                                :aria-controls="hasDropdownId" :aria-expanded="expanded"
                                :aria-label="ariaLabel || undefined"
                                :aria-labelledby="ariaLabelledby || (label ? hasLabelId : undefined)"
                                :aria-describedby="hasDescribedby"
                                :aria-errormessage="hasInvalidLabelOrSlot ? hasHintId : undefined" :tabindex="hasTabindex"
                                @click.passive="onClickInput"
                                @keydown="onKeydownInput"
                            >
                                <!-- @slot Slot for value customization -->
                                <slot v-if="hasValue" name="value" v-bind="{ selectedOptions, onInput }">
                                    <div v-if="!badges" class="vv-select__value">
                                        <template v-if="selectedItem">
                                            <span v-if="selectedItem.hasMedia" class="vv-select__value-media">
                                                <ItemAvatar :item="selectedItem" modifiers="surface sm" />
                                            </span>
                                            <span class="vv-select__value-title">{{ selectedItem.label }}</span>
                                            <span v-if="selectedItem.description" class="vv-select__value-description">
                                                {{ selectedItem.description }}
                                            </span>
                                        </template>
                                        <template v-else>
                                            {{ hasValue }}
                                        </template>
                                    </div>
                                    <VvBadge
                                        v-for="(option, index) in selectedOptions" v-else :key="index"
                                        :modifiers="badgeModifiers" class="vv-select__badge"
                                    >
                                        <span
                                            v-if="hasItemKeys && selectedItems[index]?.hasMedia"
                                            class="vv-select__badge-media"
                                        >
                                            <ItemAvatar :item="selectedItems[index]" modifiers="surface sm" />
                                        </span>
                                        {{ getOptionLabel(option) }}
                                        <button
                                            v-if="isUnselectable" :aria-label="propsDefaults.deselectActionLabel"
                                            type="button" @click.stop="onInput(option)"
                                        >
                                            <VvIcon name="close" />
                                        </button>
                                    </VvBadge>
                                </slot>
                                <slot v-else name="placeholder">
                                    {{ placeholder }}
                                </slot>
                            </div>
                            <VvIcon
                                v-if="hasIconAfter" v-bind="hasIconAfter"
                                class="vv-select__icon vv-select__icon-after"
                            />
                        </div>
                        <!-- a press on it leaves the focus in the open list, which closed -->
                        <VvInputClearAction
                            v-if="isUnselectable && isDirty && propsDefaults.showClearAction" input-type="select"
                            :label="propsDefaults.labelClear" :icon="iconClear" @mousedown.prevent @clear="onClear"
                        />
                        <div v-if="$slots.after" class="vv-select__input-after">
                            <!-- @slot Slot after input -->
                            <slot name="after" v-bind="slotProps" />
                        </div>
                    </DropdownTriggerBoundary>
                </template>
                <template #items>
                    <template v-if="!disabled && filteredOptions?.length">
                        <template v-for="(entry, index) in listedOptions" :key="index">
                            <VvDropdownOptgroup v-if="'group' in entry" :label="getOptionLabel(entry.group)">
                                <slot
                                    name="option-group" v-bind="{
                                        option: entry.group,
                                        selectedOptions,
                                    }"
                                >
                                    {{ getOptionLabel(entry.group) }}
                                </slot>
                            </VvDropdownOptgroup>
                            <VvDropdownOption
                                v-else v-bind="{
                                    selected: isOptionSelected(entry.option),
                                    disabled: isOptionDisabledOrNotSelectable(entry.option),
                                    unselectable: isUnselectable,
                                    deselectHintLabel:
                                        propsDefaults.deselectHintLabel,
                                    selectHintLabel:
                                        propsDefaults.selectHintLabel,
                                    selectedHintLabel:
                                        propsDefaults.selectedHintLabel,
                                    focusOnHover,
                                }" class="vv-dropdown-option" @click.passive="onInput(entry.option)"
                            >
                                <!-- @slot Slot for option customization -->
                                <slot
                                    name="option" v-bind="{
                                        option: entry.option,
                                        selectedOptions,
                                        selected: isOptionSelected(entry.option),
                                        disabled: isOptionDisabledOrNotSelectable(entry.option),
                                        description: entry.item.description,
                                        avatar: entry.item.avatar,
                                        icon: entry.item.icon,
                                    }"
                                >
                                    <template v-if="hasItemKeys">
                                        <span v-if="entry.item.hasMedia" class="vv-dropdown-option__media">
                                            <ItemAvatar :item="entry.item" modifiers="surface" />
                                        </span>
                                        <span class="vv-dropdown-option__content">
                                            <span class="vv-dropdown-option__title">{{ entry.item.label }}</span>
                                            <span v-if="entry.item.description" class="vv-dropdown-option__description">
                                                {{ entry.item.description }}
                                            </span>
                                        </span>
                                    </template>
                                    <template v-else>
                                        {{ entry.item.label }}
                                    </template>
                                </slot>
                            </VvDropdownOption>
                        </template>
                    </template>
                    <VvDropdownOption v-else-if="!options.length" modifiers="inert">
                        <!-- @slot Slot for no options available -->
                        <slot name="no-options">
                            {{
                                propsDefaults.addable && searchText.length
                                    ? propsDefaults.addOptionHintLabel
                                    : propsDefaults.noOptionsLabel
                            }}
                        </slot>
                    </VvDropdownOption>
                    <VvDropdownOption v-else modifiers="inert">
                        <!-- @slot Slot for no results available -->
                        <slot name="no-results">
                            {{
                                propsDefaults.addable
                                    ? propsDefaults.addOptionHintLabel
                                    : propsDefaults.noResultsLabel
                            }}
                        </slot>
                    </VvDropdownOption>
                </template>
                <template #after>
                    <!-- @slot Slot after dropdown items -->
                    <slot name="dropdown::after">
                        <!-- Close button if dropdown custom position is enabled and floating-ui disabled -->
                        <VvButton
                            v-if="dropdownEl?.customPosition" :label="propsDefaults.closeLabel"
                            modifiers="secondary" @click="dropdownEl.hide()"
                        />
                    </slot>
                </template>
            </VvDropdown>
        </div>
        <HintSlot :id="hasHintId" class="vv-select__hint">
            <template v-if="$slots.hint" #hint>
                <slot name="hint" v-bind="hintSlotScope" />
            </template>
            <template v-if="$slots.loading" #loading>
                <slot name="loading" v-bind="hintSlotScope" />
            </template>
            <template v-if="$slots.valid" #valid>
                <slot name="valid" v-bind="hintSlotScope" />
            </template>
            <template v-if="$slots.invalid" #invalid>
                <slot name="invalid" v-bind="hintSlotScope" />
            </template>
        </HintSlot>
    </div>
    <VvSelect v-else v-bind="selectProps" @update:model-value="emit('update:modelValue', $event)" />
</template>
