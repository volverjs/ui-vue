<script setup lang="ts">
import { LabelProps } from '../../props'

const props = defineProps({
    ...LabelProps,
})

/**
 * A press on the heading leaves the focus in the dropdown. The heading takes
 * none, and the browser moved it to what is around, the page or a dialog, where
 * the arrows no longer reached the items: it goes back where it was. Anywhere
 * else a control in the slot has moved it, and it stays there. On
 * `pointerdown`, since a disabled control sends no `mousedown`.
 */
function onPointerdown(e: PointerEvent) {
    const path = e.composedPath()
    const around = path.slice(path.indexOf(e.currentTarget as EventTarget))
    // from the innermost root out: an item in a `<slot>` has the focus outside
    // the shadow root of the heading
    const getActive = () =>
        around
            .map(node => (node as Document | ShadowRoot).activeElement)
            .find(Boolean) as HTMLElement | undefined
    const active = getActive()
    setTimeout(() => {
        const current = getActive()
        if (!current || around.includes(current)) {
            active?.focus({ preventScroll: true })
        }
    })
}
</script>

<script lang="ts">
export default {
    name: 'VvDropdownOptgroup',
}
</script>

<template>
    <li class="vv-dropdown-optgroup" role="presentation" @pointerdown="onPointerdown">
        <slot>
            {{ props.label }}
        </slot>
    </li>
</template>
