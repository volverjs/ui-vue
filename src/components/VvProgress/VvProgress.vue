<script setup lang="ts">
import { VvProgressProps } from '.'

// props
const props = defineProps(VvProgressProps)

const { value, max, label: ariaLabel } = toRefs(props)
const indeterminate = computed(() => props.value === undefined)

// styles
const { modifiers } = toRefs(props)
const bemCssClasses = useModifiers(
    'vv-progress',
    modifiers,
    computed(() => ({ indeterminate: indeterminate.value })),
)
</script>

<script lang="ts">
export default {
    name: 'VvProgress',
}
</script>

<template>
    <progress
        v-bind="{
            'class': bemCssClasses,
            'aria-label': ariaLabel,
            'max': max,
            'value': value,
        }"
    />
</template>
