import type { MaybeRefOrGetter } from 'vue'
import { toValue, watch } from 'vue'

/** The part of `CloseWatcher` used here, which TypeScript 6.0 does not declare */
type CloseWatcherConstructor = new () => EventTarget & { destroy: () => void }

/**
 * Close an element when the device asks to, as Back does on Android.
 *
 * The browser does it by itself for a `<dialog>` and an `auto` popover, any
 * other element asks for it with a `CloseWatcher`. A request closes only what
 * was opened last. The history of the browser is not touched: inside a custom
 * element it belongs to the page around it. `Esc` is a close request too,
 * unless a listener prevents its `keydown`.
 *
 * Where the browser has no `CloseWatcher` nothing happens.
 *
 * @param active - Whether the element is open and in sight
 * @param close - Closes the element
 * @see https://developer.mozilla.org/en-US/docs/Web/API/CloseWatcher
 */
export function useCloseRequest(
    active: MaybeRefOrGetter<boolean>,
    close: () => void,
) {
    watch(
        () => toValue(active),
        (isActive, _, onCleanup) => {
            const { CloseWatcher } = globalThis as {
                CloseWatcher?: CloseWatcherConstructor
            }
            if (!isActive || !CloseWatcher) {
                return
            }
            const watcher = new CloseWatcher()
            watcher.addEventListener('close', () => close())
            onCleanup(() => watcher.destroy())
        },
        { immediate: true },
    )
}
