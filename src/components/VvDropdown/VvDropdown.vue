<script setup lang="ts">
import type {
    AutoPlacementOptions,
    FlipOptions,
    Middleware,
    MiddlewareState,
    OffsetOptions,
    ShiftOptions,
    SizeOptions,
} from '../../types/floating-ui'
import {
    arrow,
    autoPlacement,
    autoUpdate,
    detectOverflow,
    flip,
    offset,
    shift,
    size,
    useFloating,
} from '@floating-ui/vue'
import { VvDropdownProps } from '.'
import { DropdownRole, Side, Strategy } from '../../constants'

// props, emit and attrs
const props = defineProps(VvDropdownProps)

const emit = defineEmits([
    'update:modelValue',
    'beforeEnter',
    'afterLeave',
    'beforeExpand',
    'beforeCollapse',
    'afterExpand',
    'afterCollapse',
    'before-enter',
    'after-leave',
    'enter',
    'afterEnter',
    'enterCancelled',
    'beforeLeave',
    'leave',
    'leaveCancelled',
])

const { id } = toRefs(props)
const hasId = useUniqueId(id)
const attrs = useAttrs() as Record<string, unknown>

// template elements
const localReferenceEl = ref()
const floatingEl = ref()
const arrowEl = ref()
const listEl = ref()
const referenceEl = computed({
    get: () => props.reference ?? localReferenceEl.value,
    set: (newValue) => {
        localReferenceEl.value = newValue
    },
})

// top layer, through the Popover API
const {
    isTopLayer,
    popover: hasPopover,
    show: showInTopLayer,
    hide: hideFromTopLayer,
} = useTopLayer(floatingEl, () => props.topLayer)

// an element in the top layer has no offset parent to be positioned against,
// so the coordinates have to be computed on the viewport. In a dialog too,
// unless told otherwise: the panel clips an absolute dropdown, and "size" left
// it no height under the last field of a dialog
const hasStrategy = computed(() => {
    if (isTopLayer.value) {
        return Strategy.fixed
    }
    return props.strategy
        ?? (floatingEl.value?.closest('dialog') ? Strategy.fixed : undefined)
})

// ref to store the value of css-var "--dropdown-custom-position"
const hasCustomPosition = ref(false)

/**
 * What the on-screen keyboard leaves in sight of the page, when it is open and
 * the dropdown covers the page, as with the `mobile` and `dialog` modifiers. A
 * stylesheet may place a dropdown elsewhere: next to its trigger it is not
 * `fixed`, and moves with the page.
 */
function getSight() {
    return hasCustomPosition.value
        && isOnScreenKeyboardOpen()
        && getComputedStyle(floatingEl.value).position === 'fixed'
        ? globalThis.visualViewport
        : undefined
}

// observe dropdown style for "--dropdown-custom-position" css var to disable floating-ui
onMounted(() => {
    useMutationObserver(
        floatingEl.value,
        () => {
            hasCustomPosition.value
                = globalThis
                    .getComputedStyle(floatingEl.value)
                    .getPropertyValue('--dropdown-custom-position')
                    ?.trim() === 'true'
        },
        {
            attributeFilter: ['style'],
            window: globalThis.window,
        },
    )
})

// floating ui

// Resolve the common "boolean enables defaults, object provides options" pattern
function resolveMiddleware<T>(
    value: boolean | T,
    whenEnabled: () => Middleware,
    whenConfigured: (options: T) => Middleware,
): Middleware {
    return typeof value === 'boolean' ? whenEnabled() : whenConfigured(value)
}

// a collapsed or hidden dropdown measures 0: its size says nothing of the room
// its items need
function isEmpty(rect: { width: number, height: number }) {
    return !rect.width && !rect.height
}

// "size" caps the dropdown to the room left, and a capped dropdown always fits
// where it is: once per pass, clear a cap the content fills, so that "flip"
// measures the height of the items, after a reopening or a change of content. A
// list with no cap has nothing to scroll and goes back to its top: "size" gives
// it back the scroll kept here, once
let keptScroll: ScrollToOptions | undefined
const uncap: Middleware = {
    name: 'uncap',
    fn({ elements, rects, middlewareData }) {
        const { style } = elements.floating as HTMLElement
        const filled
            = rects.floating.height >= Number.parseFloat(style.maxHeight) - 1
                || rects.floating.width >= Number.parseFloat(style.maxWidth) - 1
        if (middlewareData.uncap || !filled || isEmpty(rects.floating)) {
            return {}
        }
        keptScroll = {
            top: listEl.value?.scrollTop,
            left: listEl.value?.scrollLeft,
            behavior: 'instant',
        }
        style.maxHeight = ''
        style.maxWidth = ''
        return { data: { uncapped: true }, reset: { rects: true } }
    },
}

// the width "triggerWidth" gives the dropdown, or 0 when it gives none: a
// custom position leaves the width to the stylesheet, and a virtual reference,
// such as the pointer of a context menu, has none to give
function getTriggerWidth(rects: MiddlewareState['rects']) {
    return props.triggerWidth && !hasCustomPosition.value
        ? rects.reference.width
        : 0
}

// "triggerWidth" gives the dropdown the width the trigger has in each pass. A
// trigger that changes width changes nothing reactive, nor the coordinates of
// a dropdown aligned to its start, so the width is read from the rects. It is
// written once per pass and the dropdown measured again, so that the
// middleware after it measure the dropdown at that width
const triggerWidth: Middleware = {
    name: 'triggerWidth',
    fn({ elements, rects, middlewareData }) {
        const { style } = elements.floating as HTMLElement
        const width = getTriggerWidth(rects)
        // the browser keeps six significant digits of the width it is given
        const written = Number.parseFloat(style.width) || 0
        if (middlewareData.triggerWidth || Math.abs(width - written) < 0.01) {
            return {}
        }
        style.width = width ? `${width}px` : ''
        return { reset: { rects: true } }
    },
}

// a dropdown that fits on neither side stays on the one it is asked for, where
// it scrolls, so that it does not change side as a search shortens it. With no
// room there for a few items it goes to the side that has more. "flip" keeps
// the overflow of each side it tries, the one asked for first, and nothing, in
// spite of its types, once the dropdown fits
const MIN_ROOM = 160
function isTight({ placement, rects, middlewareData }: MiddlewareState) {
    const length = /^(?:top|bottom)/.test(placement) ? 'height' : 'width'
    const overflow = middlewareData.flip?.overflows?.[0]?.overflows[0] ?? 0
    return rects.floating[length] - overflow < MIN_ROOM
}

const middleware = computed<Middleware[]>(() => {
    const toReturn: Middleware[] = []

    // first, so that the others measure the dropdown at its width
    if (props.triggerWidth) {
        toReturn.push(triggerWidth)
    }

    if (props.size) {
        toReturn.push(uncap)
    }

    // before the middleware that place the dropdown, so that they measure it
    // where the offset puts it
    if (props.offset) {
        toReturn.push(
            ['string', 'number'].includes(typeof props.offset)
                ? offset(Number(props.offset))
                : offset(props.offset as OffsetOptions),
        )
    }

    // "flip" keeps from the edge the room "size" keeps, so that it does not
    // stay on a side where the items would be capped a few pixels short
    const padding = typeof props.size === 'object' ? props.size.padding : undefined

    if (props.autoPlacement) {
        toReturn.push(
            resolveMiddleware(
                props.autoPlacement,
                () => autoPlacement(),
                options =>
                    autoPlacement(options as AutoPlacementOptions),
            ),
        )
    } else if (props.flip) {
        toReturn.push(
            resolveMiddleware(
                props.flip,
                () =>
                    flip(state => ({
                        padding,
                        fallbackStrategy: isTight(state)
                            ? 'bestFit'
                            : 'initialPlacement',
                    })),
                options => flip({ padding, ...(options as FlipOptions) }),
            ),
        )
    }

    if (props.shift) {
        toReturn.push(
            resolveMiddleware(
                props.shift,
                () => shift(),
                options => shift(options as ShiftOptions),
            ),
        )
    }

    // the on-screen keyboard may cover the trigger, and the dropdown above it
    toReturn.push({
        name: 'aboveKeyboard',
        async fn(state) {
            if (!state.placement.startsWith('top') || !isOnScreenKeyboardOpen()) {
                return {}
            }
            const { bottom } = await detectOverflow(state, { padding })
            return { y: state.y - Math.max(0, bottom) }
        },
    })

    if (props.size) {
        // on the element and not through the template, so that "size" measures
        // the capped dropdown right away and places it on its real height
        const apply = ({
            availableWidth,
            availableHeight,
            elements,
            rects,
        }: MiddlewareState & {
            availableWidth: number
            availableHeight: number
        }) => {
            const scroll = keptScroll
            keptScroll = undefined
            // "size" may go off during the pass, and what it wrote with it
            if (!props.size || isEmpty(rects.floating)) {
                return
            }
            const { style } = elements.floating as HTMLElement
            if (hasCustomPosition.value) {
                const sight = getSight()
                style.maxHeight = sight ? `${sight.height}px` : ''
                style.marginTop = sight ? `${sight.offsetTop}px` : ''
            } else {
                style.marginTop = ''
                // as wide as the trigger, past the room left if need be
                style.maxWidth = getTriggerWidth(rects)
                    ? ''
                    : `${Math.max(0, availableWidth)}px`
                style.maxHeight = `${Math.max(0, availableHeight)}px`
            }
            if (scroll) {
                listEl.value?.scrollTo(scroll)
            }
        }
        toReturn.push(
            resolveMiddleware(
                props.size,
                () => size({ apply }),
                // an "apply" in the options runs too, after the cap
                options =>
                    size({
                        ...(options as SizeOptions),
                        apply: (state) => {
                            apply(state)
                            return (options as SizeOptions)?.apply?.(state)
                        },
                    }),
            ),
        )
    }

    if (props.arrow) {
        toReturn.push(
            arrow({
                element: arrowEl,
            }),
        )
    }

    return toReturn
})
const { x, y, middlewareData, placement, strategy, update } = useFloating(
    referenceEl,
    floatingEl,
    {
        placement: computed(() => props.placement),
        strategy: hasStrategy,
        middleware,
    },
)
const dropdownPlacement = computed(() => {
    if (hasCustomPosition.value) {
        return undefined
    }
    return {
        position: strategy.value,
        top: `${y.value ?? 0}px`,
        left: `${x.value ?? 0}px`,
    }
})
// the middleware is gone once "triggerWidth" is off, and so has to be its width
watch(
    () => props.triggerWidth,
    (value) => {
        if (!value && floatingEl.value) {
            floatingEl.value.style.width = ''
        }
    },
)
// and what "size" gave it, once "size" is off
watch(
    () => props.size,
    (value) => {
        if (!value && floatingEl.value) {
            const { style } = floatingEl.value
            style.maxHeight = ''
            style.maxWidth = ''
            style.marginTop = ''
        }
    },
)

// placement
const side = computed(
    () =>
        placement.value.split('-')[0] as
        | Side.top
        | Side.right
        | Side.bottom
        | Side.left,
)
const arrowPlacement = computed(() => {
    if (hasCustomPosition.value) {
        return undefined
    }
    const staticSide = {
        [Side.top]: Side.bottom,
        [Side.right]: Side.left,
        [Side.bottom]: Side.top,
        [Side.left]: Side.right,
    }[side.value]
    return {
        left:
				middlewareData.value.arrow?.x === undefined
				    ? undefined
				    : `${middlewareData.value.arrow?.x}px`,
        top:
				middlewareData.value.arrow?.y === undefined
				    ? undefined
				    : `${middlewareData.value.arrow?.y}px`,
        [staticSide]: `${-(arrowEl.value?.offsetWidth ?? 0) / 2}px`,
    }
})

// visibility
const modelValue = useVModel(props, 'modelValue', emit)
const localModelValue = ref(false)
const expanded = computed({
    get: () => modelValue.value ?? localModelValue.value,
    set: (newValue) => {
        if (modelValue.value === undefined) {
            localModelValue.value = newValue
            return
        }
        modelValue.value = newValue
    },
})
// keep only an open dropdown in place. A collapsed one is not displayed and
// measures 0, and "size" would cap the next opening to the room left below the
// trigger. Started after the DOM is updated, the first pass measures the
// dropdown on display and caps it before the ResizeObserver reports its size
watch(
    [expanded, referenceEl, floatingEl, hasStrategy],
    ([isExpanded, reference, floating, positioning], _, onCleanup) => {
        if (!isExpanded || !reference || !floating) {
            return
        }
        onCleanup(
            autoUpdate(reference, floating, update, {
                animationFrame: positioning === Strategy.fixed,
                // see below
                elementResize: false,
            }),
        )
    },
    { flush: 'post', immediate: true },
)
// placed again a frame after a resize, and not in reply to it as `autoUpdate`
// does: Safari measures a trigger in motion, as in a dialog that opens, anew at
// each read, so the reply gave the dropdown one more size, and the browser
// raised the "ResizeObserver loop" error
useResizeObserver(
    () =>
        // a virtual reference, as the pointer of a context menu, has no size. By
        // its `nodeType`: this runs on the server too, which has no `Element`
        [referenceEl.value, floatingEl.value].filter(
            el => expanded.value && unrefElement(el)?.nodeType,
        ),
    () =>
        requestAnimationFrame(() => {
            if (expanded.value) {
                update()
            }
        }),
)
// the items change the room the dropdown needs, which a capped dropdown does
// not show by its own size, so the ResizeObserver does not see it
useMutationObserver(
    listEl,
    () => {
        if (expanded.value) {
            update()
        }
    },
    { childList: true, subtree: true, characterData: true },
)
function scrollListToTop() {
    listEl.value?.scrollTo({ top: 0, behavior: 'instant' })
}
// what is typed in a field around the list, a search in the dropdown or the
// field that opens it, filters the items: the results are read from the first
useEventListener(
    () => (expanded.value ? floatingEl.value?.getRootNode() : undefined),
    'input',
    (e: Event) => {
        const field = e.target
        const reference = referenceEl.value?.$el ?? referenceEl.value
        if (
            field instanceof Node
            && !listEl.value?.contains(field)
            && [floatingEl.value, reference].some(
                element => element instanceof Node && element.contains(field),
            )
        ) {
            scrollListToTop()
        }
    },
    { capture: true, passive: true },
)
// an ancestor in motion, as the panel of a `VvDialog` that opens, holds a fixed
// dropdown until its transition is over. Placed just before the end, the
// dropdown stayed capped to that ancestor and out of place: the trigger is
// where it was by then, and nothing else tells to place it again. These events
// do not leave a shadow root, so they are read in the root of the dropdown
useEventListener(
    () => (expanded.value ? floatingEl.value?.getRootNode() : undefined),
    ['transitionend', 'transitioncancel', 'animationend', 'animationcancel'],
    (e: Event) => {
        if (
            e.target instanceof Node
            && e.target !== floatingEl.value
            && e.target.contains(floatingEl.value)
        ) {
            update()
        }
    },
    { capture: true, passive: true },
)
// promote the dropdown after the DOM is updated and before the browser paints,
// so it is never shown in place first. A post effect also covers a dropdown
// expanded on mount, and one whose "topLayer" is turned on while it is open. It
// goes back to the document flow at the end of the leave transition, see
// "after-leave"
watchPostEffect(() => {
    if (expanded.value) {
        showInTopLayer()
    }
})
function show() {
    expanded.value = true
}
function hide() {
    expanded.value = false
}
function toggle() {
    expanded.value = !expanded.value
}
function init(el: HTMLElement) {
    referenceEl.value = el
}
onClickOutside(
    floatingEl,
    () => {
        if (!props.keepOpen && expanded.value) {
            expanded.value = false
        }
    },
    { ignore: [referenceEl] },
)
/**
 * With the `dialog` modifier, and with `mobile` on a phone, the dropdown covers
 * the page as the backdrop of its list: a click on it is a click outside. The
 * press has to start there too, or a text selected from the list to the
 * backdrop would close it.
 */
let isBackdropPressed = false
useEventListener(
    floatingEl,
    'pointerdown',
    (e: PointerEvent) => {
        isBackdropPressed
            = hasCustomPosition.value && e.target === floatingEl.value
    },
    { capture: true, passive: true },
)
useEventListener(
    floatingEl,
    'click',
    (e: MouseEvent) => {
        if (
            isBackdropPressed
            && e.target === floatingEl.value
            && !props.keepOpen
        ) {
            hide()
        }
    },
    { passive: true },
)
/**
 * With the on-screen keyboard open the page behind a dropdown that covers it
 * can always scroll, and took the dropdown out of sight: a finger that moves up
 * or down scrolls the list, or nothing.
 */
let finger: { x: number, y: number, delta: number, isSideways?: boolean } | undefined
useEventListener(
    floatingEl,
    'touchstart',
    (e: TouchEvent) => {
        const [{ clientX: x, clientY: y }] = e.touches
        finger = { x, y, delta: 0 }
    },
    { passive: true },
)
useEventListener(
    () => (expanded.value ? floatingEl.value : undefined),
    'touchmove',
    (e: TouchEvent) => {
        if (!finger) {
            return
        }
        const [{ clientX, clientY }] = e.touches
        finger.isSideways ??= Math.abs(finger.x - clientX) > Math.abs(finger.y - clientY)
        // the way it moves now: it may turn back before it leaves
        finger.delta = finger.y - clientY || finger.delta
        finger.y = clientY
        if (
            e.cancelable
            // a pinch zooms the page
            && e.touches.length === 1
            && !finger.isSideways
            && getSight()
            && !scrollsBlockInside(e, finger.delta)
        ) {
            e.preventDefault()
        }
    },
    { passive: false },
)

// aria
const hasAriaLabelledby = computed(() => {
    return referenceEl.value?.getAttribute?.('id') ?? undefined
})
const referenceAria = computed(() => ({
    'aria-controls': hasId.value,
    // `true` stands for a menu
    'aria-haspopup': props.role === DropdownRole.menu || props.role,
    'aria-expanded': expanded.value,
}))

// provide to dropdown
const { component: VvDropdownTriggerProvider, bus }
    = useDropdownProvideTrigger({
        reference: referenceEl,
        id: hasId,
        expanded,
        aria: referenceAria,
    })
bus.on('click', toggle)

const { role, modifiers } = toRefs(props)

// styles
const bemCssClasses = useModifiers(
    'vv-dropdown',
    modifiers,
    computed(() => ({
        arrow: props.arrow,
    })),
)

// focus
const { focused } = useFocusWithin(floatingEl)
/**
 * The element with the focus in the tree that holds the dropdown. Inside a
 * shadow root `document.activeElement` is the host: the arrows read it as
 * no item and moved the focus to the first one every time.
 */
function activeElementOf(element: Element | undefined) {
    const root = element?.getRootNode() as Document | ShadowRoot | undefined
    return root?.activeElement ?? null
}
// a hidden input takes no focus, and `aria-hidden="false"` hides nothing
const KEYBOARD_FOCUSABLE
    = 'a[href], button, input:not([type="hidden"]), textarea, select, details, [tabindex]:not([tabindex="-1"])'
function isKeyboardFocusable(el: Element) {
    return (
        !el.hasAttribute('disabled') && el.getAttribute('aria-hidden') !== 'true'
    )
}
function getKeyboardFocusableElements(element: Element | null) {
    if (!element) {
        return []
    }
    return [...element.querySelectorAll(KEYBOARD_FOCUSABLE)].filter(
        isKeyboardFocusable,
    ) as HTMLElement[]
}
/**
 * True while the keyboard closes the dropdown and moves the focus, `Esc` back
 * to the trigger or `Tab` out of the dropdown, until the watchers of that
 * focus have run: a field that opens its dropdown on focus (`VvCombobox` with
 * `autoOpen`, the suggestions of `VvInputText` and `VvTextarea`) reads it to
 * stay closed, where the dropdown opened again at once and, with
 * `autofocusFirst`, took the focus back into it.
 */
const restoringFocus = ref(false)
function holdRestoringFocus() {
    restoringFocus.value = true
    setTimeout(() => {
        restoringFocus.value = false
    })
}
/** The element that had the focus before the dropdown opened, outside it. */
let focusBeforeOpen: HTMLElement | undefined
/**
 * The element the focus goes back to on `Esc`: the reference, or the element
 * inside it that controls the dropdown (the `role="combobox"` of the wrapper
 * of `VvCombobox`), or the first one there that takes the focus outside the
 * dropdown. A virtual reference, the pointer of a context menu, is only a
 * position: there the focus goes back where it was before the dropdown opened.
 */
function referenceFocusTarget() {
    const reference = referenceEl.value?.$el ?? referenceEl.value
    if (reference instanceof HTMLElement) {
        if (
            reference.matches(KEYBOARD_FOCUSABLE)
            && isKeyboardFocusable(reference)
        ) {
            return reference
        }
        const controller = reference.querySelector<HTMLElement>(
            `[aria-controls="${CSS.escape(String(hasId.value))}"]`,
        )
        const target
            = controller && isKeyboardFocusable(controller)
                ? controller
                : getKeyboardFocusableElements(reference).find(
                        el => !floatingEl.value?.contains(el),
                    )
        if (target) {
            return target
        }
    }
    return focusBeforeOpen?.isConnected ? focusBeforeOpen : undefined
}
function focusReference() {
    const target = referenceFocusTarget()
    if (!target) {
        return
    }
    holdRestoringFocus()
    target.focus({ preventScroll: true })
}
/** Closes the dropdown: a focus inside it goes back to the reference. */
function hideAndRestoreFocus() {
    // an item of the page in a `<slot>` has the focus outside the shadow root
    const active = activeElementOf(floatingEl.value) ?? document.activeElement
    const focusInside = !!active && isDrawnInside(active)
    hide()
    if (focusInside) {
        focusReference()
    }
}
// Back on Android closes the dropdown as `Esc` does. A dropdown out of sight,
// in a closed dialog or in a page kept by a `KeepAlive`, may still be expanded:
// it has no width, and leaves the request to what is in sight
const { width } = useElementSize(floatingEl, undefined, { box: 'border-box' })
useCloseRequest(() => expanded.value && width.value > 0, hideAndRestoreFocus)
/**
 * The innermost dropdown the key was pressed in. Nested dropdowns all hear
 * the same key on `window`: the outer one moved the focus or clicked the item
 * as well, so an option of a nested dropdown ran twice and the arrows skipped
 * an item. A closed shadow root hides the path, and there the focus inside
 * the dropdown's own root tells.
 */
function dropdownOfKey(e: KeyboardEvent) {
    const inPath = e
        .composedPath()
        .find(
            node =>
                node instanceof Element && node.classList.contains('vv-dropdown'),
        )
    return (
        inPath
        ?? activeElementOf(floatingEl.value)?.closest('.vv-dropdown')
        ?? undefined
    )
}
/**
 * Scrolls the list to an item in it as little as it takes. The list alone:
 * `scrollIntoView` scrolled the page too, after an item of a list that still
 * slides into place.
 */
function scrollListTo(element: Element | null) {
    const list: HTMLElement | undefined = listEl.value
    if (!element || !list?.contains(element)) {
        return
    }
    const { top, height } = element.getBoundingClientRect()
    const sight = list.getBoundingClientRect()
    // the rects have the `scale` of what is around, as a dialog that opens, and
    // the scroll does not. `offsetHeight` is rounded, too rough on a long list
    const scale
        = sight.height / Number.parseFloat(getComputedStyle(list).height) || 1
    const above = (top - sight.top) / scale - list.clientTop
    const below = above + height / scale - list.clientHeight
    list.scrollTop += Math.min(above, Math.max(0, below))
}
/** Focuses an element of the dropdown, and scrolls the list to it. */
function focusInSight(element: HTMLElement | undefined) {
    element?.focus({ preventScroll: true })
    scrollListTo(element ?? null)
}
function focusFirst() {
    nextTick(() =>
        focusInSight(getKeyboardFocusableElements(floatingEl.value)[0]),
    )
}
function focusFirstListElement() {
    nextTick(() => focusInSight(getKeyboardFocusableElements(listEl.value)[0]))
}
function focusNext() {
    nextTick(() => {
        if (focused.value) {
            const focusableElements = getKeyboardFocusableElements(
                floatingEl.value,
            )
            const activeElement = activeElementOf(floatingEl.value)
            if (focusableElements.length === 0 || !activeElement) {
                return
            }
            const activeElementIndex = focusableElements.indexOf(
                activeElement as HTMLElement,
            )
            focusInSight(
                focusableElements[activeElementIndex + 1]
                ?? focusableElements[0],
            )
        }
    })
}
function focusPrev() {
    nextTick(() => {
        if (focused.value) {
            const focusableElements = getKeyboardFocusableElements(
                floatingEl.value,
            )
            const activeElement = activeElementOf(floatingEl.value)
            if (focusableElements.length === 0 || !activeElement) {
                return
            }
            const activeElementIndex = focusableElements.indexOf(
                activeElement as HTMLElement,
            )
            focusInSight(
                focusableElements[activeElementIndex - 1]
                ?? focusableElements.at(-1),
            )
        }
    })
}

watch(expanded, (newValue) => {
    if (newValue) {
        const active = activeElementOf(floatingEl.value) ?? document.activeElement
        focusBeforeOpen
            = active instanceof HTMLElement && !floatingEl.value?.contains(active)
                ? active
                : undefined
    }
    if (newValue && props.autofocusFirst) {
        focusFirst()
        // the list has the cap of this opening only once this task is over
        setTimeout(() => scrollListTo(activeElementOf(floatingEl.value)))
    }
})

defineExpose({
    /** Toggle the dropdown */
    toggle,
    /** Show the dropdown */
    show,
    /** Hide the dropdown */
    hide,
    /**
     * Initialize the dropdown
     * @param {HTMLElement} el - The dropdown reference element to attach to
     */
    init,
    /** Focus the first focusable element */
    focusFirst,
    /** Focus the first focusable element in the list */
    focusFirstListElement,
    /** Focus the next focusable element */
    focusNext,
    /** Focus the previous focusable element */
    focusPrev,
    /** Whether the dropdown is open */
    expanded,
    /** The dropdown has custom position */
    customPosition: hasCustomPosition,
    /** True while `Esc` gives the focus back: a field that opens the dropdown on focus stays closed */
    restoringFocus,
})

// hover
const hovered = useElementHover(floatingEl)

// the dropdown this one is nested in, read before this one provides its own
const { role: parentItemRole, onAction: onParentAction }
    = useInjectedDropdownItem()
// placed inside an item of another menu, this dropdown keeps the role that
// item gives to the actions in it, but only its own items close a menu: a
// button in its trigger, `before` or `after` closed the outer one
const { expanded: itemExpanded, onAction: onItemAction }
    = useInjectedDropdownAction()
if (onItemAction) {
    useDropdownProvideAction({ itemRole: parentItemRole, expanded: itemExpanded })
}
/**
 * An item of a menu has run: the menu closes, as a menu does, where it stayed
 * open over the view the item had opened unless each click called `hide`.
 * The focus, if it was on the item, goes back to the trigger as on `Esc`; one
 * the item moved elsewhere stays there. A nested menu closes the one it is
 * nested in too. A listbox or a grid leaves closing to the field that owns it,
 * and `keepOpen` keeps the dropdown open on an item as on a click outside.
 */
function onAction() {
    if (
        !expanded.value
        || props.keepOpen
        || role.value !== DropdownRole.menu
    ) {
        return
    }
    hideAndRestoreFocus()
    onParentAction?.()
}

// provide top dropdown item
const { itemRole } = useDropdownProvideItem({
    role,
    expanded,
    focused,
    hovered,
    onAction,
})

// keyboard
onKeyStroke('Escape', (e) => {
    if (!expanded.value) {
        return
    }
    const owner = dropdownOfKey(e)
    // a dropdown nested in this one closes alone, as a submenu does, and
    // gives the focus back to the item that opened it
    if (
        owner
        && owner !== floatingEl.value
        && floatingEl.value?.contains(owner)
    ) {
        return
    }
    e.preventDefault()
    hide()
    // the focus inside the dropdown would be left on the body
    if (owner === floatingEl.value) {
        focusReference()
    }
})
onKeyStroke('ArrowDown', (e) => {
    if (expanded.value && dropdownOfKey(e) === floatingEl.value) {
        e.preventDefault()
        focusNext()
    }
})
onKeyStroke('ArrowUp', (e) => {
    if (expanded.value && dropdownOfKey(e) === floatingEl.value) {
        e.preventDefault()
        focusPrev()
    }
})
/**
 * Whether the browser handles `key` on `el` by itself: it activates a button
 * on Enter and Space, a link on Enter and a checkbox on Space, and a field
 * or an editable element keeps its keys. A click of the dropdown's own on
 * top of it ran the item twice, and a nested dropdown opened and closed at
 * once.
 */
function handlesKey(el: Element, key: string) {
    if (el instanceof HTMLElement && el.isContentEditable) {
        return true
    }
    switch (el.tagName) {
        case 'BUTTON':
        case 'SUMMARY':
        case 'INPUT':
        case 'TEXTAREA':
        case 'SELECT':
            return true
        case 'A':
        case 'AREA':
            return key === 'Enter' && el.hasAttribute('href')
        default:
            return false
    }
}
onKeyStroke([' ', 'Enter'], (e) => {
    if (!expanded.value || dropdownOfKey(e) !== floatingEl.value) {
        return
    }
    // the focused item, read in the dropdown's own root: inside a shadow
    // root the target of the key is the host
    const item = activeElementOf(floatingEl.value)
    if (item instanceof HTMLElement && !handlesKey(item, e.key)) {
        item.click()
    }
})
/**
 * True from a `Tab` until the browser has moved the focus, which it does once
 * the key has gone through the page, in the same task.
 */
let tabbing = false
useEventListener(
    'keydown',
    (e: KeyboardEvent) => {
        if (e.key !== 'Tab' || !expanded.value) {
            return
        }
        tabbing = true
        setTimeout(() => {
            tabbing = false
        })
    },
    // on capture, so that a listener that stops the key and moves the focus
    // by itself still counts
    { capture: true, passive: true },
)
/**
 * The elements the slots inside `container` draw, and those that the slots
 * inside these draw in turn, as a wrapper does that forwards its own content.
 */
function slottedInto(container: Element): Element[] {
    return [...container.querySelectorAll('slot')].flatMap((slot) => {
        const assigned = slot.assignedElements({ flatten: true })
        return [...assigned, ...assigned.flatMap(slottedInto)]
    })
}
/**
 * Whether `node` is drawn inside the dropdown. `contains` follows the tree a
 * node belongs to, and misses an element of the page assigned to a `<slot>`
 * inside a dropdown in a shadow root: the walk goes up the slots an element
 * is assigned to, through a wrapper that forwards it with a slot of its own
 * too. In a closed root the `assignedSlot` of an element is null, and there
 * the slots of the dropdown name the elements they draw.
 */
function isDrawnInside(node: Node) {
    const floating = floatingEl.value as HTMLElement | undefined
    if (!floating) {
        return false
    }
    const assigned = new Set(slottedInto(floating))
    let current: Node | null = node
    while (current) {
        if (current === floating || assigned.has(current as Element)) {
            return true
        }
        current
            = current instanceof ShadowRoot
                ? current.host
                : ((current as Element).assignedSlot ?? current.parentNode)
    }
    return false
}
/**
 * `Tab` or `Shift+Tab` past the items takes the focus out of the dropdown,
 * which closes, as a menu does: it stayed open over the element the focus had
 * reached, until a click outside or `Esc`. The focus stays where the browser
 * took it, on the trigger too, and a field that opens the dropdown on focus
 * keeps it closed, as on `Esc`: `VvCombobox` with `autoOpen` opened it again
 * and took the focus back into it, so `Shift+Tab` could not get past it. Only
 * `Tab` counts: a press on the trigger moves the focus to it before the click
 * that toggles the dropdown, which would open it again. A dropdown nested in
 * this one is inside it. Read on the dropdown, `relatedTarget` is retargeted
 * to its tree: an element in a shadow root inside the dropdown is the host,
 * inside it too. A focus that leaves the window, for another tab or the
 * address bar, has none and comes back to the item. `keepOpen` keeps the
 * dropdown open as on a click outside. On capture, so that an item that stops
 * the event does not keep the dropdown open.
 */
useEventListener(
    floatingEl,
    'focusout',
    (e: FocusEvent) => {
        const to = e.relatedTarget
        if (
            !tabbing
            || !expanded.value
            || props.keepOpen
            || !(to instanceof Node)
            || isDrawnInside(to)
        ) {
            return
        }
        holdRestoringFocus()
        hide()
    },
    { capture: true, passive: true },
)
/**
 * A press on the list itself, as on its scrollbar, keeps the focus where it
 * is. In a `VvDialog` the browser moved it to the dialog, and `VvCombobox`
 * closed the list while the scrollbar was dragged. Items and the rest of the
 * dropdown, the `mobile` backdrop included, behave as before.
 */
function onMousedownList(e: MouseEvent) {
    if (e.target === e.currentTarget) {
        e.preventDefault()
    }
}

// the enter transition is the opening and the leave transition the closing:
// an opening during a closing cancels the leave and runs the enter hooks
const dropdownTransitionHandlers = {
    'before-enter': () => {
        emit('beforeExpand')
        emit('beforeEnter')
    },
    'after-leave': () => {
        if (!expanded.value) {
            hideFromTopLayer()
        }
        emit('afterCollapse')
        emit('afterLeave')
    },
    'enter': () => {
        // on display again, the list has the scroll it was closed with
        scrollListToTop()
        emit('enter')
    },
    'after-enter': () => {
        emit('afterExpand')
        emit('afterEnter')
    },
    'enter-cancelled': () => {
        emit('enterCancelled')
    },
    'before-leave': () => {
        emit('beforeCollapse')
        emit('beforeLeave')
    },
    'leave': () => {
        emit('leave')
    },
    'leave-cancelled': () => {
        emit('leaveCancelled')
    },
}
</script>

<script lang="ts">
export default {
    name: 'VvDropdown',
    inheritAttrs: false,
}
</script>

<template>
    <VvDropdownTriggerProvider>
        <slot
            v-bind="{ init, show, hide, toggle, expanded, aria: referenceAria }"
        />
    </VvDropdownTriggerProvider>
    <Transition :name="transitionName" v-on="dropdownTransitionHandlers">
        <div
            v-show="expanded"
            ref="floatingEl"
            :popover="hasPopover"
            :style="dropdownPlacement"
            :class="bemCssClasses"
        >
            <div
                v-if="props.arrow"
                ref="arrowEl"
                :style="arrowPlacement"
                class="vv-dropdown__arrow"
            />
            <slot name="before" v-bind="{ show, hide, toggle, expanded }" />
            <div
                v-bind="attrs"
                :id="hasId"
                ref="listEl"
                :tabindex="!expanded ? -1 : undefined"
                :role="role"
                :aria-labelledby="hasAriaLabelledby ?? (attrs['aria-labelledby'] as string | undefined)"
                class="vv-dropdown__list"
                @mousedown="onMousedownList"
            >
                <slot
                    name="items"
                    v-bind="{
                        show,
                        hide,
                        toggle,
                        expanded,
                        role: itemRole,
                    }"
                />
            </div>
            <slot name="after" v-bind="{ show, hide, toggle, expanded }" />
        </div>
    </Transition>
</template>
