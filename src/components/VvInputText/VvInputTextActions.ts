import type { Component, Ref } from 'vue'
import type { VvInputTextPropsTypes } from '.'
import { INPUT_TYPES } from '.'
import VvInputClearAction from '../common/VvInputClearAction'
import VvInputPasswordAction from '../common/VvInputPasswordAction'
import VvInputStepAction from '../common/VvInputStepAction'
import VvIcon from '../VvIcon/VvIcon.vue'

export default function VvInputTextActionsFactory(
    type: typeof INPUT_TYPES[keyof typeof INPUT_TYPES],
    parentProps: Readonly<Ref<VvInputTextPropsTypes>>,
    isDirty: Ref<boolean>,
): Component {
    return {
        name: 'VvInputTextActions',
        components: {
            VvIcon,
            VvInputPasswordAction,
            VvInputStepAction,
            VvInputClearAction,
        },
        setup() {
            const isDisabled = computed(() => {
                return parentProps.value.disabled || parentProps.value.readonly
            })

            return {
                isDirty,
                isDisabled,
            }
        },
        render() {
            const props = parentProps.value
            let actions = null
            switch (type) {
                case INPUT_TYPES.SEARCH: {
                    if (!this.isDirty) {
                        break
                    }
                    const { onClear } = this.$attrs
                    actions = [
                        h(VvInputClearAction, {
                            disabled: this.isDisabled,
                            label: props.labelClear,
                            onClear,
                        }),
                    ]
                    break
                }
                case INPUT_TYPES.PASSWORD: {
                    const { onTogglePassword } = this.$attrs
                    actions = [
                        h(VvInputPasswordAction, {
                            disabled: this.isDisabled,
                            onTogglePassword,
                            labelShow: props.labelShowPassword,
                            labelHide: props.labelHidePassword,
                            iconShow: props.iconShowPassword,
                            iconHide: props.iconHidePassword,
                        }),
                    ]
                    break
                }
                case INPUT_TYPES.NUMBER: {
                    const { onStepUp, onStepDown } = this.$attrs
                    actions = [
                        h(VvInputStepAction, {
                            mode: 'up',
                            disabled:
								this.isDisabled
								|| (props.max !== undefined
								    && props.modelValue === props.max),
                            label: props.labelStepUp,
                            onStepUp,
                            onStepDown,
                        }),
                        h(VvInputStepAction, {
                            mode: 'down',
                            disabled:
								this.isDisabled
								|| (props.min !== undefined
								    && props.modelValue === props.min),
                            label: props.labelStepDown,
                            onStepUp,
                            onStepDown,
                        }),
                    ]
                    break
                }
            }

            return Array.isArray(actions)
                ? h('div', { class: 'vv-input-text__actions-group' }, actions)
                : actions
        },
    }
}
