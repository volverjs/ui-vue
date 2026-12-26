<script setup lang="ts">
import { LabelProps } from '../../props'

const props = defineProps({
    ...LabelProps,
})

/**
 * A press on the heading leaves the focus in the dropdown. The heading takes
 * none, and the browser moved it out, where the arrows no longer reached the
 * items: it goes back where it was, unless a control in the slot took it. On
 * `pointerdown`, since a disabled control sends no `mousedown`.
 */
function onPointerdown(e: PointerEvent) {
    const heading = e.currentTarget as HTMLElement
    const { activeElement } = heading.getRootNode() as Document | ShadowRoot
    // an item of the page in a `<slot>` has the focus outside the shadow root
    const active = (activeElement ?? document.activeElement) as HTMLElement | null
    setTimeout(() => {
        if (!heading.closest('.vv-dropdown')?.matches(':focus-within')) {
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
