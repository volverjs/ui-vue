<script setup lang="ts">
import type { VvIconProps } from '.'
import { addIcon, Icon, iconLoaded } from '@iconify/vue'
import { VvIconPropsDefaults } from '.'

// props
const props = withDefaults(defineProps<VvIconProps>(), VvIconPropsDefaults)

const hasRotate = computed(() => {
    if (typeof props.rotate === 'string') {
        return Number.parseFloat(props.rotate)
    }
    return props.rotate
})

// data
const show = ref(true)

// inject plugin
const volver = useVolver()

// classes
const { modifiers } = toRefs(props)
const bemCssClasses = useModifiers('vv-icon', modifiers)

// provider name
const provider = computed(() => {
    return props.provider || volver?.iconsProvider
})

// compose Iconify icon name format
const iconName = computed(
    () => `@${provider.value}:${props.prefix}:${props.name ?? ''}`,
)

// icon name
const icon = computed(() => {
    const name = props.name ?? ''

    // Check if icon with prefix and provider exist
    if (iconLoaded(iconName.value)) {
        return iconName.value
    }

    // Check if icon exist into any collection
    const iconsCollection = volver?.iconsCollections.find(
        (iconsCollection) => {
            const icon = `@${provider.value}:${iconsCollection.prefix}:${name}`
            return iconLoaded(icon)
        },
    )
    if (iconsCollection) {
        return `@${provider.value}:${iconsCollection.prefix}:${name}`
    }

    return name
})

/**
 * Get SVG content from SVG string
 * @param {string} svg
 * @return {SVGSVGElement | null} https://developer.mozilla.org/en-US/docs/Web/API/SVGSVGElement
 */
function getSvgContent(svg: string): SVGSVGElement | null {
    if (globalThis.window === undefined) {
        return null
    }
    const domParser = new globalThis.DOMParser()
    const svgDomString = domParser.parseFromString(svg, 'text/html')
    return svgDomString.querySelector('svg')
}

/**
 * Add icon to current Iconify provider
 * @param {string} name
 * @param {string} svg
 */
function addIconFromSvg(name: string, svg: string) {
    const svgContentEl = getSvgContent(svg)
    const svgContent = svgContentEl?.innerHTML.trim() || ''
    if (svgContentEl && svgContent) {
        addIcon(name, {
            body: svgContent,
            // Set height and width from svg content
            height: svgContentEl.viewBox.baseVal.height,
            width: svgContentEl.viewBox.baseVal.width,
        })
    }
}

// An icon can change while it is on the page. The answer for the one it was
// before draws nothing: it was registered under the name of the new one.
watch(
    [iconName, () => props.src, () => props.svg],
    ([name, src, svg], _previous, onCleanup) => {
        show.value = true
        if (volver && src && !iconLoaded(name)) {
            let isCurrent = true
            onCleanup(() => {
                isCurrent = false
            })
            show.value = false
            volver
                .fetchIcon(src)
                .then((content?: string) => {
                    if (!isCurrent) {
                        return
                    }
                    if (content) {
                        addIconFromSvg(name, content)
                    }
                    // restore visibility even if jsdom is unavailable in SSR
                    show.value = true
                })
                .catch((e) => {
                    if (!isCurrent) {
                        return
                    }
                    show.value = true
                    throw new Error(`Error during fetch icon: ${e?.message}`)
                })
        }
        if (svg) {
            addIconFromSvg(name, svg)
        }
    },
    { immediate: true },
)
</script>

<script lang="ts">
export default {
    name: 'VvIcon',
}
</script>

<template>
    <Icon
        v-if="show"
        :class="bemCssClasses"
        v-bind="{
            inline,
            width,
            height,
            horizontalFlip,
            verticalFlip,
            flip,
            rotate: hasRotate,
            color,
            icon,
        }"
        @load="onLoad"
    />
</template>
