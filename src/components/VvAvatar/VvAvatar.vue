<script setup lang="ts">
import { VvAvatarProps } from '@/components/VvAvatar'

const props = defineProps(VvAvatarProps)
const { modifiers } = toRefs(props)

// bem css classes
const bemCssClasses = useModifiers('vv-avatar', modifiers)

// initials
const initials = computed(() => getInitials(props.name))
</script>

<script lang="ts">
export default {
    name: 'VvAvatar',
}
</script>

<template>
    <span
        :class="bemCssClasses"
        :role="imgSrc ? undefined : 'img'"
        :aria-label="imgSrc ? undefined : name || 'avatar'"
    >
        <slot name="default">
            <img v-if="imgSrc" :src="imgSrc" :alt="name || 'avatar'">
            <template v-else>{{ initials }}</template>
        </slot>
    </span>
</template>
