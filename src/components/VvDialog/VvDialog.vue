<script setup lang="ts">
import type { DialogHTMLAttributes, Ref } from 'vue'
import { VvDialogEvents, VvDialogProps } from '.'

// props, emit and template refs
const props = defineProps(VvDialogProps)

const emit = defineEmits(VvDialogEvents)

// props merged with volver defaults (now only for labels)
const propsDefaults = useDefaults<typeof VvDialogProps>(
    'VvDialog',
    VvDialogProps,
    props,
)

const dialogEl: Ref<HTMLDialogElement | undefined> = ref()

// data
const modelValue = useVModel(props, 'modelValue', emit)
const localModelValue = ref(false)
const isOpened = computed({
    get: () => modelValue.value ?? localModelValue.value,
    set: (newValue) => {
        if (modelValue.value === undefined) {
            localModelValue.value = newValue
            return
        }
        modelValue.value = newValue
    },
})

// template ref
const modalWrapper = ref(null)

/**
 * @description Define component classes with BEM style.
 * @returns {Array} The component classes.
 */
const { id, modifiers } = toRefs(props)
const bemCssClasses = useModifiers(
    'vv-dialog',
    modifiers,
    // DEPRECATED: Must be removed in the future
    computed(() => {
        if (props.size) {
            return { [props.size]: !!props.size }
        }
        return {}
    }),
)

const dialogAttrs = computed(() => {
    const { id } = props
    return {
        id,
    } as DialogHTMLAttributes
})

// the dialog is named by its title, unless the header slot replaces it: the
// caller then names it, with `aria-labelledby` or `aria-label`
const hasId = useUniqueId(id)
const hasTitleId = computed(() => `${hasId.value}-title`)

// transitions: with `appear` on the <Transition>, a dialog mounted open runs
// these hooks too. `showModal()` is called on `enter` and not before: for a
// dialog mounted open `before-enter` runs while it is not in the document yet,
// and `showModal()` needs it to be.
const transitionName = computed(() => `vv-dialog--${props.transition}`)
const dialogTransitionHandlers = {
    'before-enter': () => {
        emit('beforeEnter')
    },
    'after-leave': () => {
        if (dialogEl.value?.open) {
            dialogEl.value?.close()
        }
        forgetShown()
        emit('close')
        emit('afterLeave')
    },
    'enter': (el: Element) => {
        const dialog = el as HTMLDialogElement
        if (!dialog.open) {
            dialog.showModal()
        }
        // a `beforetoggle` listener can refuse the opening, and no `close`
        // would take the dialog off the top again
        if (dialog.open) {
            markShown(dialog)
        }
        emit('open')
        emit('enter')
    },
    'after-enter': () => {
        emit('afterEnter')
    },
    'enter-cancelled': () => {
        emit('enterCancelled')
    },
    'before-leave': () => {
        emit('beforeLeave')
    },
    'leave': () => {
        emit('leave')
    },
    'leave-cancelled': () => {
        emit('leaveCancelled')
    },
}

// methods
// True while a `KeepAlive` keeps the page of the dialog out of the document: a
// click in the page shown in its place closed the dialog of the page left
let deactivated = false
onClickOutside(modalWrapper, () => {
    if (!props.keepOpen && !deactivated) {
        close()
    }
})

function close() {
    isOpened.value = false
}

function open() {
    isOpened.value = true
}

defineExpose({
    /** Close the dialog */
    close,
    /** Open the dialog */
    open,
})

function onCancel() {
    if (!props.keepOpen) {
        close()
    }
}

// the browser can still close a `keepOpen` dialog: a close request it does not
// let the page refuse (the back gesture of a phone, twice in a row),
// `dialog.close()` and `<form method="dialog">` close it, and the model updates
// accordingly. Only if the dialog is still closed: the native `close` of a close the component makes
// comes after its own `close`, and a listener may have opened the dialog again.
function onClose() {
    if (!dialogEl.value?.open) {
        forgetShown()
    }
    if (isOpened.value && !dialogEl.value?.open) {
        close()
    }
}

// the place of this dialog among the open ones, see `shownDialogs`, and the
// order it was shown in, see `showCount`
let shownEl: HTMLDialogElement | undefined
let shownOrder = 0
function markShown(dialog: HTMLDialogElement) {
    // shown again while it was still leaving, it never left the top layer:
    // a dialog shown in the meantime is still over it
    if (shownEl === dialog) {
        return
    }
    forgetShown()
    shownEl = dialog
    shownOrder = ++showCount
    shownDialogs.push(dialog)
}
function forgetShown() {
    if (!shownEl) {
        return
    }
    const index = shownDialogs.indexOf(shownEl)
    if (index !== -1) {
        shownDialogs.splice(index, 1)
    }
    shownEl = undefined
}
onBeforeUnmount(forgetShown)
// A `KeepAlive` takes the dialog out of the document, which drops it from the
// top layer with no `close`: kept on top, it held `Esc` back in the whole page.
// Back in the document the dialog is still open, but no longer modal: no
// backdrop, the page behind it within reach and no `cancel` on `Esc`. It is
// shown as modal again, in the order the dialogs of the page were shown in:
// see `reopenInOrder`.
let orderWhenDeactivated: number | undefined
onDeactivated(() => {
    deactivated = true
    // a dialog not shown again yet keeps the order it waits with
    if (shownEl) {
        orderWhenDeactivated = shownOrder
    }
    forgetShown()
})
onActivated(() => {
    deactivated = false
    const order = orderWhenDeactivated
    if (order === undefined) {
        return
    }
    reopenInOrder(order, () => {
        const dialog = dialogEl.value
        // the page left again before its dialogs were shown, as a page that
        // moves on in its own `activated` hook: out of the document the
        // dialog cannot be shown, and it waits for the next time
        if (deactivated || !dialog?.isConnected) {
            return
        }
        orderWhenDeactivated = undefined
        if (!isOpened.value || !dialog.open) {
            return
        }
        dialog.close()
        dialog.showModal()
        if (dialog.open) {
            markShown(dialog)
        }
    })
})

// The browser lets a page hold `Esc` back once for each user activation: a
// second `Esc` in a row sends a `cancel` the page cannot prevent, and closed a
// `keepOpen` dialog with whatever was typed in it. A `keydown` of `Esc` the
// page prevents sends no `cancel` at all, so the `keepOpen` dialog on top takes
// the key wherever the focus is, on the body too. A focus in another dialog
// keeps the key, and so does a search field with a text, which `Esc` clears.
useEventListener('keydown', (event: KeyboardEvent) => {
    if (event.key !== 'Escape' || event.defaultPrevented || event.isComposing) {
        return
    }
    const dialog = dialogEl.value
    if (
        !props.keepOpen
        || !dialog?.open
        || shownDialogs.at(-1) !== dialog
    ) {
        return
    }
    // along the composed path: `closest` stops at a shadow root, and missed
    // another dialog around a custom element with the focus inside it
    const path = event.composedPath()
    const owner = path.find(node => node instanceof HTMLDialogElement)
    if (owner && owner !== dialog) {
        return
    }
    const target = path[0]
    if (
        target instanceof HTMLInputElement
        && target.type === 'search'
        && target.value
    ) {
        return
    }
    event.preventDefault()
})
</script>

<script lang="ts">
/**
 * The open dialogs, in the order they were shown: the last one is on top, and
 * only that one takes `Esc` for its `keepOpen`. A dialog shown over a
 * `keepOpen` one closes on `Esc` as usual.
 */
const shownDialogs: HTMLDialogElement[] = []

/** How many times a dialog was shown: the order of each in `shownDialogs`. */
let showCount = 0

/**
 * The dialogs a `KeepAlive` brings back, shown as modal again once all of them
 * are back. Vue runs the `activated` hooks of a page with those registered
 * last first, so a dialog shown over another one was shown again under it:
 * they are shown again in the order they were shown in, the last on top.
 */
const reopening: { order: number, reopen: () => void }[] = []
function reopenInOrder(order: number, reopen: () => void) {
    reopening.push({ order, reopen })
    if (reopening.length > 1) {
        return
    }
    // the `activated` hooks of a page run in the same task
    queueMicrotask(() => {
        const queue = reopening.splice(0).sort((a, b) => a.order - b.order)
        for (const entry of queue) {
            entry.reopen()
        }
    })
}

export default {
    name: 'VvDialog',
}
</script>

<template>
    <Transition :name="transitionName" appear v-on="dialogTransitionHandlers">
        <dialog
            v-show="isOpened"
            v-bind="dialogAttrs"
            ref="dialogEl"
            :aria-labelledby="title && !$slots.header ? hasTitleId : undefined"
            :class="bemCssClasses"
            @cancel.stop.prevent="onCancel"
            @close="onClose"
        >
            <article ref="modalWrapper" class="vv-dialog__wrapper">
                <header v-if="$slots.header || title" class="vv-dialog__header">
                    <!-- @slot Header slot -->
                    <slot name="header">
                        <span :id="hasTitleId">{{ title }}</span>
                        <button
                            type="button"
                            :aria-label="propsDefaults.labelClose"
                            :title="propsDefaults.labelClose"
                            class="vv-dialog__close"
                            @click.passive="close"
                        />
                    </slot>
                </header>
                <div class="vv-dialog__content">
                    <!-- @slot Content slot -->
                    <slot />
                </div>
                <footer v-if="$slots.footer" class="vv-dialog__footer">
                    <!-- @slot Footer slot -->
                    <slot name="footer" />
                </footer>
            </article>
        </dialog>
    </Transition>
</template>
