import { INJECTION_KEY_DROPDOWN_TRIGGER } from '../../constants'

/**
 * Hides the dropdown around it from the actions in its slot, which would take
 * themselves for its trigger.
 */
export default defineComponent({
    name: 'VvDropdownTriggerBoundary',
    setup(_, { slots }) {
        provide(INJECTION_KEY_DROPDOWN_TRIGGER, {})
        return () => slots.default?.()
    },
})
