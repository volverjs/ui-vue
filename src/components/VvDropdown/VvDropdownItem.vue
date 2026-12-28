<script setup lang="ts">
import { VvDropdownItemProps } from '.'
import { DropdownItemRole } from '../../constants'

const props = defineProps(VvDropdownItemProps)

const { role, expanded, onAction } = useInjectedDropdownItem()
const element = ref(null)
// a button in a row of a grid is a button, not an item of a menu
if (role?.value !== DropdownItemRole.row) {
    useDropdownProvideAction({ expanded, onAction })
}
const { focused } = useFocus(element)
const { focused: focusedWithin } = useFocusWithin(element)

// Focus the item under a mouse that moves. A list that scrolls under a still
// one, as the arrows do, enters an item too, and took the focus back: Safari
// even sends a `pointermove` then, with no movement. Not under a finger: a tap
// fires `mouseenter` before the click, and the focus moved there by script
// after typing showed the ring of the keyboard, then stayed on the last item
// touched.
useEventListener(element, 'pointermove', (event: PointerEvent) => {
    if (
        props.focusOnHover
        && event.pointerType === 'mouse'
        && (event.movementX || event.movementY)
        && !focusedWithin.value
    ) {
        focused.value = true
    }
})
</script>

<script lang="ts">
export default {
    name: 'VvDropdownItem',
}
</script>

<template>
    <div
        v-bind="{ role }"
        ref="element"
        class="vv-dropdown__item"
        :class="{ 'focus-visible': focused || focusedWithin }"
    >
        <slot />
    </div>
</template>
