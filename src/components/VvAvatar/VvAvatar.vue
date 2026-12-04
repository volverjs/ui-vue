<script setup lang="ts">
import type { VNode, VNodeArrayChildren } from 'vue'
import { Comment, Fragment, isVNode } from 'vue'
import { VvAvatarProps } from '@/components/VvAvatar'

const props = defineProps(VvAvatarProps)
const slots = useSlots()
const { modifiers } = toRefs(props)

// bem css classes
const bemCssClasses = useModifiers('vv-avatar', modifiers)

// initials
const initials = computed(() => getInitials(props.name))

// Whether the default slot draws something, by the rule Vue uses to fall back
// to the content of a slot: a slot that renders only comments, as a `v-if`
// left false, draws nothing and the image shows
function hasContent(nodes: VNodeArrayChildren): boolean {
    return nodes.some((node) => {
        if (!isVNode(node)) {
            return true
        }
        if (node.type === Comment) {
            return false
        }
        if (node.type === Fragment) {
            return hasContent(node.children as VNodeArrayChildren)
        }
        return true
    })
}

// The image names the avatar when it shows; otherwise the avatar names itself,
// with a slot over an image too
function accessibleName() {
    const content = slots.default?.() as VNode[] | undefined
    if (props.imgSrc && !(content && hasContent(content))) {
        return {}
    }
    return { 'role': 'img', 'aria-label': props.name || 'avatar' }
}
</script>

<script lang="ts">
export default {
    name: 'VvAvatar',
}
</script>

<template>
    <span :class="bemCssClasses" v-bind="accessibleName()">
        <slot name="default">
            <img v-if="imgSrc" :src="imgSrc" :alt="name || 'avatar'">
            <template v-else>{{ initials }}</template>
        </slot>
    </span>
</template>
