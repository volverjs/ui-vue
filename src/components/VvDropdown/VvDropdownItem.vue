<script setup lang="ts">
import { VvDropdownItemProps } from '.'

const props = defineProps(VvDropdownItemProps)

const { role, expanded, onAction } = useInjectedDropdownItem()
const element = ref(null)
useDropdownProvideAction({ expanded, onAction })
const { focused } = useFocus(element)
const { focused: focusedWithin } = useFocusWithin(element)

// Focus the item under a mouse. Not under a finger: a tap fires `mouseenter`
// before the click, and the focus moved there by script after typing showed
// the ring of the keyboard, then stayed on the last item touched.
useEventListener(element, 'pointerenter', (event: PointerEvent) => {
    if (props.focusOnHover && event.pointerType === 'mouse') {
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
