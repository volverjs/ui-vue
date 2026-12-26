<script setup lang="ts">
import { LabelProps } from '../../props'

const props = defineProps({
    ...LabelProps,
})

/**
 * A press on the heading keeps the focus where it is, unless it is on a control
 * in the slot. The heading takes no focus, and the browser moved it out of the
 * dropdown, where the arrows no longer reached the items.
 */
function onMousedown(e: MouseEvent) {
    const path = e.composedPath()
    const inside = path.slice(0, path.indexOf(e.currentTarget as EventTarget))
    if (!inside.some(mayTakeFocus)) {
        e.preventDefault()
    }
}
</script>

<script lang="ts">
export default {
    name: 'VvDropdownOptgroup',
}
</script>

<template>
    <li class="vv-dropdown-optgroup" role="presentation" @mousedown="onMousedown">
        <slot>
            {{ props.label }}
        </slot>
    </li>
</template>
