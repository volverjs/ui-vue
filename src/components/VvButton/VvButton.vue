<script setup lang="ts">
import { useGroupProps, VvButtonEvents, VvButtonProps } from '.'
import { Side } from '../../constants'
import VvAction from '../VvAction/VvAction.vue'
import VvIcon from '../VvIcon/VvIcon.vue'

// props, attrs, slots and emit
const props = defineProps(VvButtonProps)

const emit = defineEmits(VvButtonEvents)

const attrs = useAttrs() as Record<string, unknown>
const slots = useSlots()

// props merged with volver defaults (now only for the loading label)
const propsDefaults = useDefaults<typeof VvButtonProps>(
    'VvButton',
    VvButtonProps,
    props,
)

// data
const {
    id,
    modifiers,
    iconPosition,
    icon,
    label,
    modelValue,
    disabled,
    toggle,
    unselectable,
} = useGroupProps(props, emit)
const hasId = useUniqueId(id)
const name = computed(() => (attrs?.name as string) || hasId.value)

// expose root element
const rootEl = ref<{ $el: HTMLElement } | null>(null)
const $el = computed(() => rootEl.value?.$el)
defineExpose({
    /** Reference to the root element */
    $el,
})

/**
 * @description The value a toggle writes in the model: `value`, or the name.
 * @returns {string | number | boolean} The toggle value.
 */
const toggleValue = computed(() => {
    return props.value === undefined ? name.value : props.value
})

/**
 * @description The component pressed state by prop or group. A toggle is
 * pressed when the model holds the value its click writes: the name alone
 * left a button with a `value` never pressed.
 * @returns {boolean | undefined} The pressed state, unset on a button that
 * is not a toggle and has no `pressed`.
 */
const pressed = computed(() => {
    if (!toggle.value) {
        return props.pressed
    }
    if (Array.isArray(modelValue.value)) {
        return contains(toggleValue.value, modelValue.value)
    }
    return equals(toggleValue.value, modelValue.value)
})

/**
 * @description Define component classes with BEM style.
 * @returns {Array} The component classes.
 */
const bemCssClasses = useModifiers(
    'vv-button',
    modifiers,
    computed(() => ({
        'reverse': [Side.right, Side.bottom].includes(
            iconPosition.value as Side,
        ),
        'column': [Side.top, Side.bottom].includes(
            iconPosition.value as Side,
        ),
        'icon-only': Boolean(
            icon?.value && !label?.value && !slots.default,
        ),
    })),
)

/**
 * @description Define icon attributes.
 * @returns {object} The icon attributes.
 */
const { hasIcon } = useComponentIcon(icon)

/**
 * @description Catch click event
 */
const hasListeners = computed(() => {
    if (!toggle.value) {
        return undefined
    }
    return {
        onClick,
    }
})
function onClick() {
    if (toggle.value) {
        if (Array.isArray(modelValue.value)) {
            if (contains(toggleValue.value, modelValue.value)) {
                if (unselectable.value) {
                    modelValue.value = modelValue.value.filter(
                        n => n !== toggleValue.value,
                    )
                }
                return
            }
            // a new array, as the removal above: a `push` changed the array
            // of the prop in place and emitted no `update:modelValue`
            modelValue.value = [...modelValue.value, toggleValue.value]
            return
        }
        if (toggleValue.value === modelValue.value && unselectable.value) {
            modelValue.value = props.uncheckedValue
            return
        }
        modelValue.value = toggleValue.value
    }
}
</script>

<script lang="ts">
export default {
    name: 'VvButton',
    inheritAttrs: false,
}
</script>

<template>
    <VvAction
        v-bind="{
            ...attrs,
            ...hasListeners,
            disabled,
            pressed,
            active,
            type,
            to,
            href,
            target,
            rel,
            ariaLabel,
        }"
        :id="hasId"
        ref="rootEl"
        :class="bemCssClasses"
    >
        <!-- @slot Default slot -->
        <slot>
            <!-- #region loading -->
            <template v-if="loading">
                <!-- @slot Slot for loading content -->
                <slot name="loading">
                    <VvIcon
                        v-if="loadingIcon"
                        class="vv-button__loading-icon"
                        :name="loadingIcon"
                    />
                    <span v-if="propsDefaults.loadingLabel" class="vv-button__label">
                        {{ propsDefaults.loadingLabel }}
                    </span>
                </slot>
            </template>
            <!-- #endregion -->
            <!-- #region button -->
            <template v-else>
                <!-- @slot Before label and icon -->
                <slot name="before" />
                <VvIcon
                    v-if="hasIcon"
                    v-bind="hasIcon"
                    class="vv-button__icon"
                />
                <span v-if="label" class="vv-button__label">
                    <!-- @slot Use this slot for button label -->
                    <slot name="label">
                        {{ label }}
                    </slot>
                </span>
                <!-- @slot After label and icon -->
                <slot name="after" />
            </template>
            <!-- #endregion -->
        </slot>
    </VvAction>
</template>
