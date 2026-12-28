<script setup lang="ts">
import type { MaskedNumberOptions } from 'imask'
import type { InputHTMLAttributes, Ref } from 'vue'
import type { InputType } from '../VvInputText'
import { StorageSerializers } from '@vueuse/core'
import { useIMask } from 'vue-imask'
import { DropdownRole, StorageType } from '../../constants'
import {
    getDateFromInputValue,
    getInputValueFromDate,
    isDateIsoString,
} from '../../utils/DateUtilities'
import HintSlotFactory from '../common/HintSlot'
import VvDropdown from '../VvDropdown/VvDropdown.vue'
import VvDropdownOption from '../VvDropdown/VvDropdownOption.vue'
import { ACTION_ICONS } from '../VvIcon'
import VvIcon from '../VvIcon/VvIcon.vue'
import {
    INPUT_TYPES,
    VvInputTextEvents,
    VvInputTextProps,
} from '../VvInputText'
import VvInputTextActionsFactory from '../VvInputText/VvInputTextActions'

type SuggestionValue = string | number | Date
// the input types `getInputValueFromDate` formats: all the date-like ones but week
type DateInputType = 'date' | 'time' | 'month' | 'datetime-local'

// props, emit, slots and attrs
const props = defineProps(VvInputTextProps)

const emit = defineEmits(VvInputTextEvents)

const slots = useSlots()

// inject plugin
const volver = useVolver()

// props merged with volver defaults (now only for labels)
const propsDefaults = useDefaults<typeof VvInputTextProps>(
    'VvInputText',
    VvInputTextProps,
    props,
)

// data
const {
    count,
    debounce,
    icon,
    iconPosition,
    iconRemoveSuggestion,
    id,
    invalid,
    label,
    loading,
    maxlength,
    minlength,
    modelValue,
    step,
    storageType,
    type,
    unit,
    valid,
} = toRefs(props)
const hasId = useUniqueId(id)
const hasHintId = computed(() => `${hasId.value}-hint`)
// BUG: https://www.samanthaming.com/tidbits/88-css-placeholder-shown/
const inputTextPlaceholder = computed(() =>
    props.floating && isEmpty(props.placeholder) ? ' ' : props.placeholder,
)

// debounce
const {
    model: localModelValue,
    flush: flushModelValue,
    cancel: cancelModelValue,
} = useDebouncedInput(
    modelValue,
    emit,
    debounce,
)

// seconds
const hasSeconds = computed(() => {
    // `Number`, not `parseInt`: a step of "0.5" asks for seconds too
    const stepValue = Number(step.value)
    if (Number.isNaN(stepValue)) {
        return false
    }
    return stepValue % 60 !== 0
})
// a step below one second, or with a fraction, makes the field show milliseconds
const hasMilliseconds = computed(() => {
    const stepValue = Number(step.value)
    return !Number.isNaN(stepValue) && !Number.isInteger(stepValue)
})

// mask
const NEGATIVE_ZERO_REGEX = /^-0?[.,]?[0*]?$/
const MASK_REGEX = /./
const MASK_NUMBER_REGEX = /^-$|^$/
const maskReady = ref(false)
const modelValueDate = ref<Date>()
const modelValueDateIsoString = ref<string>()
const { el, mask, typed, masked, unmasked } = useIMask(
    computed(
        () => {
            if (!props.iMask) {
                return {
                    mask: MASK_REGEX,
                }
            }
            if (props.iMask.mask === Number) {
                const toReturn = { ...props.iMask } as MaskedNumberOptions
                if (props.min) {
                    toReturn.min = Number(props.min)
                }
                if (props.max) {
                    toReturn.max = Number(props.max)
                }
                return toReturn
            }
            return props.iMask
        },
    ),
    {
        emit,
        onAccept: () => {
            if (!maskReady.value) {
                return
            }
            emit('update:masked', masked.value)
            if (type.value === INPUT_TYPES.NUMBER) {
                handleNumberAccept()
                return
            }
            if (type.value === INPUT_TYPES.DATETIME_LOCAL
                || type.value === INPUT_TYPES.DATE
                || type.value === INPUT_TYPES.TIME
                || type.value === INPUT_TYPES.MONTH) {
                handleDateAccept()
                return
            }
            if (!localModelValue.value && !unmasked.value) {
                return
            }
            localModelValue.value = unmasked.value
        },
    },
)

function handleNumberAccept() {
    if (MASK_NUMBER_REGEX.test(unmasked.value)) {
        if (
            localModelValue.value === null
            || localModelValue.value === undefined
        ) {
            return
        }
        localModelValue.value = undefined
        return
    }
    if (NEGATIVE_ZERO_REGEX.test(unmasked.value)) {
        localModelValue.value = 0
        return
    }
    if (typeof typed.value !== 'number') {
        localModelValue.value = Number(typed.value)
        return
    }
    localModelValue.value = typed.value
}

function mergeDateIntoModelValue(date: Date) {
    const toReturn = new Date(modelValueDate.value || modelValueDateIsoString.value as string)
    // The field shows the model at its own precision (no seconds without `hasSeconds`):
    // showing it is no change, and merging it back would drop what the field cannot show.
    // A value typed before it and still waiting for the `debounce` is dropped, or its
    // timer would emit a value the field no longer shows. An empty model is no match:
    // a cleared field keeps the date it held only to know whether the model is a
    // `Date` or an ISO string.
    if (
        !isEmpty(modelValue?.value)
        && dateInputType.value
        && getInputValueFromDate(toReturn, dateInputType.value, hasSeconds.value, hasMilliseconds.value)
        === getInputValueFromDate(date, dateInputType.value, hasSeconds.value, hasMilliseconds.value)
    ) {
        cancelModelValue()
        return
    }
    if (type.value === INPUT_TYPES.DATETIME_LOCAL
        || type.value === INPUT_TYPES.DATE) {
        // in one call: set one at a time, the 31st of January moved to February
        // overflowed into March before the day was set
        toReturn.setFullYear(date.getFullYear(), date.getMonth(), date.getDate())
    }
    if (type.value === INPUT_TYPES.MONTH) {
        // the day of the model, within the month picked
        const lastDay = new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate()
        toReturn.setFullYear(
            date.getFullYear(),
            date.getMonth(),
            Math.min(toReturn.getDate(), lastDay),
        )
    }
    if (type.value === INPUT_TYPES.DATETIME_LOCAL
        || type.value === INPUT_TYPES.TIME) {
        toReturn.setHours(date.getHours())
        toReturn.setMinutes(date.getMinutes())
        // the milliseconds too, or those of the previous value stayed
        toReturn.setSeconds(date.getSeconds(), date.getMilliseconds())
    }
    if (modelValueDate.value instanceof Date) {
        if (localModelValue.value?.getTime() === toReturn.getTime()) {
            return
        }
        localModelValue.value = toReturn
        return
    }
    localModelValue.value = toReturn.toISOString()
}

function handleDateAccept() {
    // onAccept only calls this for date-like input types
    const dateType = type.value as DateInputType
    if (!typed.value) {
        if (!localModelValue.value) {
            return
        }
        if (modelValueDate.value) {
            localModelValue.value = undefined
            return
        }
        localModelValue.value = ''
        return
    }
    if (!(typed.value instanceof Date) && !modelValueDate.value && !modelValueDateIsoString.value) {
        localModelValue.value = typed.value
        return
    }

    let date = typed.value
    if (!(date instanceof Date)) {
        date = getDateFromInputValue(typed.value, dateType)
    }
    if (modelValueDate.value || modelValueDateIsoString.value) {
        mergeDateIntoModelValue(date)
        return
    }
    localModelValue.value = getInputValueFromDate(date, dateType, hasSeconds.value, hasMilliseconds.value)
}

function updateMaskValue(newValue: SuggestionValue | undefined | null) {
    // Handle empty values. They keep the date references: a date field cleared
    // emits '' for an ISO model and undefined for a Date, and the value typed
    // next has to reach the model in the same form.
    if (newValue === undefined || newValue === null || newValue === '') {
        typed.value = ''
        unmasked.value = ''
        return
    }

    // Handle Date mask
    if (props.iMask?.mask === Date) {
        typed.value = newValue instanceof Date ? newValue : new Date(newValue)
        return
    }

    // Handle negative zero for numbers
    if (
        type.value === INPUT_TYPES.NUMBER
        && NEGATIVE_ZERO_REGEX.test(unmasked.value)
        && newValue === 0
    ) {
        return
    }

    // Handle date/time types
    if (isDateTimeLike.value) {
        if (newValue instanceof Date || isDateIsoString(newValue)) {
            // Store the date reference
            if (newValue instanceof Date) {
                modelValueDate.value = newValue
                modelValueDateIsoString.value = undefined
            } else {
                modelValueDateIsoString.value = newValue as string
                modelValueDate.value = undefined
            }

            // Format for display (skip week type as it's not supported by getInputValueFromDate)
            if (dateInputType.value) {
                const newDate = new Date(newValue)
                typed.value = getInputValueFromDate(newDate, dateInputType.value, hasSeconds.value, hasMilliseconds.value)
                unmasked.value = typed.value
            }
            return
        }

        // Clear date references if not a valid date
        modelValueDate.value = undefined
        modelValueDateIsoString.value = undefined
    }

    // Default case
    typed.value = newValue
    unmasked.value = `${typed.value}`
}
onMounted(() => {
    if (mask.value) {
        maskReady.value = true
        updateMaskValue(props.modelValue)
    }
})
watch(
    () => props.modelValue,
    (newValue) => {
        if (mask.value) {
            updateMaskValue(newValue)
        }
    },
)
watch(
    () => props.masked,
    (newValue) => {
        masked.value = newValue ?? ''
    },
)

// template refs
const inputEl = el as Ref<HTMLInputElement>
const innerEl = ref<HTMLInputElement>()
const wrapperEl = ref<HTMLDivElement>()
const suggestionsDropdownEl = ref<InstanceType<typeof VvDropdown>>()

defineExpose({
    /** Reference to the input element */
    $input: inputEl,
    /** Reference to the inner element */
    $inner: innerEl,
    /** Reference to the wrapper element */
    $wrapper: wrapperEl,
    /**
     * Emit a debounced value immediately, without waiting for its timer, and
     * return it. Useful before reading the model on a custom submit.
     */
    flush: flushModelValue,
})

// focus
const { focused } = useComponentFocus(inputEl, emit)
const isFocused = computed(
    () => focused.value && !props.disabled && !props.readonly,
)
function handleFocusChange(isFocused: boolean) {
    if (isFocused) {
        handleInputFocus()
    } else {
        handleInputBlur()
    }
}

function handleInputFocus() {
    if (propsDefaults.value.selectOnFocus && inputEl.value) {
        inputEl.value.select()
    }
    // the dropdown gives the focus back on Esc: the suggestions stay closed
    if (
        allSuggestions.value.size
        && !suggestionsDropdownEl.value?.restoringFocus
    ) {
        suggestionsDropdownEl.value?.show()
    }
}

function handleInputBlur() {
    // Leaving the field commits it: a debounced value must not be lost, and the
    // suggestion stored below has to be the final one. The emit is synchronous
    // but `localModelValue` keeps reading the previous prop until the parent
    // re-renders, so the committed value comes from `flush()` itself.
    const committed = flushModelValue() ?? localModelValue.value

    // without a storage key there is no history, as in `VvTextarea`
    if (!storageKey.value || !storageSuggestions.value || isEmpty(committed)) {
        return
    }

    const suggestionsLimit = props.maxSuggestions

    // Remove oldest if limit reached and value not already present
    if (
        storageSuggestions.value.size >= suggestionsLimit
        && !storageSuggestions.value.has(committed)
    ) {
        storageSuggestions.value = new Set(
            [...storageSuggestions.value].slice(
                storageSuggestions.value.size - suggestionsLimit + 1,
            ),
        )
    }
    storageSuggestions.value.add(committed)
    if (isForcedStorageKey.value) {
        forcedValues.add(committed)
    }
}

watch(isFocused, handleFocusChange)

// visibility
const isVisible = useElementVisibility(inputEl)
watch(isVisible, (newValue) => {
    if (newValue && props.autofocus && !props.disabled && !props.readonly) {
        focused.value = true
    }
})

// password
const showPassword = ref(false)
const isPassword = computed(() => props.type === INPUT_TYPES.PASSWORD)
function onTogglePassword() {
    showPassword.value = !showPassword.value
}

// time, datetime and date
const isDateTime = computed(() => isDateTimeLike.value)

// number
const isNumber = computed(() => props.type === INPUT_TYPES.NUMBER)
function onStepUp() {
    if (!isDisabledOrReadonly.value) {
        if (props.iMask) {
            typed.value = Number(typed.value) + Number(step?.value ?? 1)
            return
        }
        inputEl.value.stepUp()
        localModelValue.value = Number(inputEl.value.value)
    }
}
function onStepDown() {
    if (!isDisabledOrReadonly.value) {
        if (props.iMask) {
            typed.value = Number(typed.value) - Number(step?.value ?? 1)
            return
        }
        inputEl.value.stepDown()
        localModelValue.value = Number(inputEl.value.value)
    }
}

// search
const isSearch = computed(() => props.type === INPUT_TYPES.SEARCH)
function onClear() {
    localModelValue.value = ''
    // past the `debounce`, or the field kept the text until then, and what was
    // typed next was added to it
    flushModelValue()
    // the button goes with the text, and the focus on it would go with it
    focused.value = true
    emit('clear')
}

// icons
const { hasIconBefore, hasIconAfter } = useComponentIcon(icon, iconPosition)
const iconAfter = computed(() => {
    if (hasIconAfter.value !== undefined) {
        return hasIconAfter.value
    }
    switch (props.type) {
        case INPUT_TYPES.COLOR:
            return { name: ACTION_ICONS.showColorPicker }
        case INPUT_TYPES.DATE:
        case INPUT_TYPES.DATETIME_LOCAL:
        case INPUT_TYPES.WEEK:
        case INPUT_TYPES.MONTH:
            return { name: ACTION_ICONS.showDatePicker }
        case INPUT_TYPES.TIME:
            return { name: ACTION_ICONS.showTimePicker }
    }
    return undefined
})
const { hasIcon: hasIconRemoveSuggestion }
    = useComponentIcon(iconRemoveSuggestion)

// count
const { formatted: countFormatted } = useTextCount(localModelValue, {
    mode: count.value,
    upperLimit: Number(maxlength?.value),
    lowerLimit: Number(minlength?.value),
})

// tabindex
const isDisabledOrReadonly = computed(() => props.disabled || props.readonly)
const hasTabindex = computed(() => {
    return isDisabledOrReadonly.value ? -1 : props.tabindex
})

// dirty
const isDirty = computed(() => !isEmpty(modelValue?.value))

// invalid
const isInvalid = computed(() => {
    if (invalid.value === true) {
        return true
    }
    if (valid.value === true) {
        return false
    }
    return undefined
})

// the input types that take free text, `password` aside
const TEXT_INPUT_TYPES: InputType[] = [
    INPUT_TYPES.TEXT,
    INPUT_TYPES.SEARCH,
    INPUT_TYPES.URL,
    INPUT_TYPES.TEL,
    INPUT_TYPES.EMAIL,
]

// suggestions
// `forceInputSuggestions` keeps a history of the text fields only: a password
// would be stored in clear, and a date or a number listed as its raw value.
// A field that has been a password stays out of it while mounted: an
// application that shows the password by moving `type` to `text` would store
// it at the blur.
const hasBeenPassword = ref(isPassword.value)
const storageKey = computed(() => props.storageKey ?? (
    volver?.experimentalFeatures.forceInputSuggestions
    && !hasBeenPassword.value
    && TEXT_INPUT_TYPES.includes(type.value)
        ? props.name
        : undefined
))
const isForcedStorageKey = computed(() => props.storageKey == null && !!storageKey.value)
const storageSuggestions = usePersistence<Set<SuggestionValue>>(
    storageKey,
    storageType,
    new Set(),
)
// The values this field stored under the keys `forceInputSuggestions` gave it,
// and every one of those keys. A field mounted as `text`, the password shown,
// removes the values from all of them when it turns into a password, as the
// password may have been typed while shown: a change of `name` leaves the
// item of the previous key, and the next key starts from its values.
const forcedValues = new Set<SuggestionValue>()
const forcedKeys = new Map<string, { key: string, storageType: `${StorageType}` }>()
watch(
    [storageKey, storageType],
    ([key, type]) => {
        if (key && isForcedStorageKey.value) {
            forcedKeys.set(`${type}\n${key}`, { key, storageType: type })
        }
    },
    { immediate: true },
)
// One write for each key, as `useStorage` makes it, with the event that
// tells the fields bound to that key: written change by change, the storage
// of the key kept the first change of the tick only, and holds still after
// its own write until the next tick.
function removeFromStoredSet(key: string, type: `${StorageType}`, values: Set<SuggestionValue>) {
    const storage = type === StorageType.session ? sessionStorage : localStorage
    const oldValue = storage.getItem(key)
    if (oldValue === null) {
        return
    }
    const stored: Set<SuggestionValue> = StorageSerializers.set.read(oldValue)
    for (const value of values) {
        stored.delete(value)
    }
    const newValue = StorageSerializers.set.write(stored)
    if (newValue === oldValue) {
        return
    }
    storage.setItem(key, newValue)
    window.dispatchEvent(new StorageEvent('storage', { key, oldValue, newValue, storageArea: storage }))
}
watch(isPassword, (newValue) => {
    if (!newValue) {
        return
    }
    if (forcedValues.size) {
        for (const { key, storageType: type } of forcedKeys.values()) {
            removeFromStoredSet(key, type, forcedValues)
        }
        if (storageSuggestions.value) {
            storageSuggestions.value = new Set(
                [...storageSuggestions.value].filter(value => !forcedValues.has(value)),
            )
        }
    }
    forcedValues.clear()
    forcedKeys.clear()
    hasBeenPassword.value = true
})
const allSuggestions = computed(() => {
    const merged = new Map<SuggestionValue, { isFromStorage: boolean }>()

    // Add storage suggestions
    if (storageKey.value && storageSuggestions.value) {
        for (const suggestion of storageSuggestions.value) {
            merged.set(suggestion, { isFromStorage: true })
        }
    }

    // Add external suggestions (overwrite if exists, mark as not from storage)
    if (props.suggestions) {
        for (const suggestion of props.suggestions) {
            merged.set(suggestion, { isFromStorage: false })
        }
    }

    return merged
})
const filteredSuggestions = computed(() => {
    if (allSuggestions.value.size === 0) {
        return []
    }
    return [...allSuggestions.value.entries()]
        .filter(
            ([suggestion]) =>
                isEmpty(localModelValue.value)
                || (`${suggestion}`
                    .toLowerCase()
                    .includes(`${localModelValue.value}`.toLowerCase())
                    && suggestion !== localModelValue.value),
        )
        .reverse()
        .map(([suggestion]) => suggestion)
})
const hasSuggestions = computed(
    () =>
        allSuggestions.value.size > 0,
)
// The open suggestions are named as the field. Closed they are not: hidden, a
// query by label found them next to the field
const suggestionsName = computed(() =>
    suggestionsDropdownEl.value?.expanded
        ? {
                'aria-label': props.ariaLabel || props.label,
                'aria-labelledby': props.ariaLabelledby || undefined,
            }
        : undefined,
)
function onSuggestionSelect(suggestion: SuggestionValue) {
    localModelValue.value = suggestion
    suggestionsDropdownEl.value?.hide()
    emit('suggestion:selected', suggestion)
}
function onSuggestionRemove(suggestion: SuggestionValue) {
    // Only remove from storage if it came from storage
    if (allSuggestions.value.get(suggestion)?.isFromStorage) {
        storageSuggestions.value?.delete(suggestion)
        emit('suggestion:removed', suggestion)
    }
}

// styles
const { modifiers } = toRefs(props)
const bemCssClasses = useModifiers(
    'vv-input-text',
    modifiers,
    computed(() => ({
        'valid': valid.value,
        'invalid': invalid.value,
        'loading': loading.value,
        'disabled': props.disabled,
        'required': props.required,
        'readonly': props.readonly,
        'icon-before': !!hasIconBefore.value,
        'icon-after': !!iconAfter.value,
        'floating': props.floating && !isEmpty(props.label),
        'dirty': isDirty.value,
        'focus': isFocused.value && !isDisabledOrReadonly.value,
        'auto-width': props.autoWidth,
    })),
)

// attrs
const isTextLike = computed(() =>
    isPassword.value || TEXT_INPUT_TYPES.includes(type.value),
)
const isDateTimeLike = computed(() => {
    const dateTimeTypes: InputType[] = [
        INPUT_TYPES.DATE,
        INPUT_TYPES.MONTH,
        INPUT_TYPES.WEEK,
        INPUT_TYPES.TIME,
        INPUT_TYPES.DATETIME_LOCAL,
    ]
    return dateTimeTypes.includes(type.value)
})
const dateInputType = computed(() =>
    isDateTimeLike.value && type.value !== INPUT_TYPES.WEEK
        ? type.value as DateInputType
        : undefined,
)

// Without a `max` the browser takes a year of more than four digits in every
// input that has one, up to 275760 in Chrome. The last instant of 9999 keeps
// the year to four digits whatever the step.
const DEFAULT_MAX: Partial<Record<InputType, string>> = {
    [INPUT_TYPES.DATE]: '9999-12-31',
    [INPUT_TYPES.DATETIME_LOCAL]: '9999-12-31T23:59:59.999',
    [INPUT_TYPES.MONTH]: '9999-12',
    [INPUT_TYPES.WEEK]: '9999-W52',
}

// `min` and `max` take a Date or an ISO string, like the model, but the
// browser reads them only in the format of the input, as it reads the value.
// An empty limit, or a Date that cannot be formatted, is no limit.
function getLimitAttribute(limit: string | number | Date | null | undefined) {
    if (isEmpty(limit)) {
        return undefined
    }
    if ((limit instanceof Date || (typeof limit === 'string' && isDateIsoString(limit)))
        && dateInputType.value) {
        return getInputValueFromDate(limit, dateInputType.value, hasSeconds.value, hasMilliseconds.value) || undefined
    }
    return String(limit)
}

const hasAttrs = computed(() => {
    const typeValue = (() => {
        if (isPassword.value && showPassword.value) {
            return INPUT_TYPES.TEXT
        }
        if (isDateTime.value && !isDirty.value && !focused.value) {
            return INPUT_TYPES.TEXT
        }
        if (props.iMask) {
            return INPUT_TYPES.TEXT
        }
        return props.type
    })()
    const toReturn: InputHTMLAttributes = {
        'type': typeValue,
        'name': props.name,
        'tabindex': hasTabindex.value,
        'disabled': props.disabled,
        'readonly': props.readonly,
        'required': props.required,
        'autocomplete': props.autocomplete,
        // For an input drawn without a visible `label`, which is allowed: see
        // the note on `AriaProps` in ../../props. A search field with only a
        // placeholder is the usual case.
        // `|| undefined`: Vue keeps an empty string and renders a bare
        // attribute, i.e. an empty name or reference.
        'aria-label': props.ariaLabel || undefined,
        'aria-labelledby': props.ariaLabelledby || undefined,
        'aria-invalid': isInvalid.value,
        // A list of ids, so the field's own hint joins what the caller pointed
        // at instead of replacing it. Caller first: that is the reading order.
        'aria-describedby':
            [
                props.ariaDescribedby,
                hasHintLabelOrSlot.value ? hasHintId.value : undefined,
            ]
                .filter(Boolean)
                .join(' ') || undefined,
        'aria-errormessage': hasInvalidLabelOrSlot.value
            ? hasHintId.value
            : undefined,
        'inputMode': props.inputMode,
    } as InputHTMLAttributes

    // Date/time/number attributes
    if (isDateTimeLike.value || typeValue === INPUT_TYPES.NUMBER) {
        toReturn.step = props.step
        toReturn.max = getLimitAttribute(props.max) ?? DEFAULT_MAX[typeValue]
        toReturn.min = getLimitAttribute(props.min)
    }

    // Text-like types with placeholder
    if (isTextLike.value || (typeValue === INPUT_TYPES.TEXT || typeValue === INPUT_TYPES.NUMBER)) {
        toReturn.placeholder = inputTextPlaceholder.value
    }

    // Text-like types with constraints
    if (isTextLike.value) {
        toReturn.minlength = props.minlength
        toReturn.maxlength = props.maxlength
        toReturn.pattern = props.pattern
    }

    // Email multiple
    if (typeValue === INPUT_TYPES.EMAIL) {
        toReturn.multiple = props.multiple
    }

    return toReturn
})

// slots
const slotProps = computed(() => ({
    valid: props.valid,
    invalid: props.invalid,
    modelValue: props.modelValue,
    togglePassword: onTogglePassword,
    stepUp: onStepUp,
    stepDown: onStepDown,
    clear: onClear,
}))

// components
const {
    HintSlot,
    hasHintLabelOrSlot,
    hasInvalidLabelOrSlot,
    hintSlotScope,
} = HintSlotFactory(propsDefaults, slots)
const PasswordInputActions = VvInputTextActionsFactory(
    INPUT_TYPES.PASSWORD,
    props,
    propsDefaults,
    isDirty,
)
const NumberInputActions = VvInputTextActionsFactory(
    INPUT_TYPES.NUMBER,
    props,
    propsDefaults,
    isDirty,
)
const SearchInputActions = VvInputTextActionsFactory(
    INPUT_TYPES.SEARCH,
    props,
    propsDefaults,
    isDirty,
)

// A click anywhere in the box, on the icon or the unit too, focuses the input.
// A shortcut for the pointer only: the keyboard reaches the input itself.
function onClickInner() {
    if (!isDisabledOrReadonly.value) {
        focused.value = true
    }
}

// auto-width
const hasStyle = computed(() => {
    if (!props.autoWidth) {
        return undefined
    }
    return {
        width: localModelValue.value === undefined
            ? undefined
            : `${String(localModelValue.value).length + 1}ch`,
    }
})

// keydown
function onKeyDown(event: KeyboardEvent) {
    switch (event.code) {
        case 'ArrowUp':
            if (isNumber.value) {
                onStepUp()
                event.preventDefault()
            }
            break

        case 'ArrowDown':
            if (isNumber.value) {
                onStepDown()
                event.preventDefault()
            }
            break

        case 'Enter':
        case 'NumpadEnter':
            // Enter submits: whoever listens below, or on the surrounding form,
            // must see the value already committed.
            flushModelValue()
            break
    }
    emit('keydown', event)
}
</script>

<script lang="ts">
export default {
    name: 'VvInputText',
}
</script>

<template>
    <div :class="bemCssClasses">
        <label v-if="label" :for="hasId" class="vv-input-text__label">
            {{ label }}
        </label>
        <div ref="wrapperEl" class="vv-input-text__wrapper">
            <div v-if="$slots.before" class="vv-input-text__input-before">
                <!-- @slot Slot before input icon -->
                <slot name="before" v-bind="slotProps" />
            </div>
            <div
                ref="innerEl"
                class="vv-input-text__inner"
                @click.stop="onClickInner"
            >
                <VvIcon
                    v-if="hasIconBefore"
                    v-bind="hasIconBefore"
                    class="vv-input-text__icon"
                />
                <input
                    :id="hasId"
                    ref="inputEl"
                    v-bind="hasAttrs"
                    :style="hasStyle"
                    @keyup="emit('keyup', $event)"
                    @keydown="onKeyDown"
                    @keypress="emit('keypress', $event)"
                >
                <div
                    v-if="(unit || $slots.unit) && isDirty"
                    class="vv-input-text__unit"
                >
                    <!-- @slot Slot to replace unit -->
                    <slot name="unit" v-bind="slotProps">
                        {{ unit }}
                    </slot>
                </div>
            </div>
            <!-- @slot Slot to replace right icon -->
            <VvIcon
                v-if="iconAfter"
                v-bind="iconAfter"
                class="vv-input-text__icon vv-input-text__icon-after"
            />
            <PasswordInputActions
                v-else-if="isPassword && !hideActions && !isDisabledOrReadonly"
                @toggle-password="onTogglePassword"
            />
            <NumberInputActions
                v-else-if="isNumber && !hideActions && !isDisabledOrReadonly"
                @step-up="onStepUp"
                @step-down="onStepDown"
            />
            <SearchInputActions
                v-else-if="isSearch && !hideActions && !isDisabledOrReadonly"
                @clear="onClear"
            />
            <!-- @slot Slot after input -->
            <div v-if="$slots.after" class="vv-input-text__input-after">
                <!-- @slot Slot before input icon -->
                <slot name="after" v-bind="slotProps" />
            </div>
            <span v-if="count" class="vv-input-text__limit">
                <!-- @slot Slot to replace count -->
                <slot name="count" v-bind="slotProps">
                    {{ countFormatted }}
                </slot>
            </span>
        </div>
        <HintSlot :id="hasHintId" class="vv-input-text__hint">
            <template v-if="$slots.hint" #hint>
                <slot name="hint" v-bind="hintSlotScope" />
            </template>
            <template v-if="$slots.loading" #loading>
                <slot name="loading" v-bind="hintSlotScope" />
            </template>
            <template v-if="$slots.valid" #valid>
                <slot name="valid" v-bind="hintSlotScope" />
            </template>
            <template v-if="$slots.invalid" #invalid>
                <slot name="invalid" v-bind="hintSlotScope" />
            </template>
        </HintSlot>
        <!-- a grid: an option of a listbox cannot hold the button that removes it -->
        <VvDropdown
            v-if="hasSuggestions"
            ref="suggestionsDropdownEl"
            v-bind="suggestionsName"
            :role="DropdownRole.grid"
            :reference="wrapperEl"
            :autofocus-first="false"
            :trigger-width="true"
            :top-layer="propsDefaults.topLayer"
        >
            <template #items>
                <!-- the class draws the line that the style gives to an option by its role -->
                <VvDropdownOption
                    v-for="(value, index) in filteredSuggestions"
                    :key="String(value)"
                    :class="{ 'vv-dropdown__item-not-last': index < filteredSuggestions.length - 1 }"
                    @click.stop="onSuggestionSelect(value)"
                >
                    <div class="flex-1" role="gridcell">
                        <slot name="suggestion" v-bind="{ value }">
                            {{ value }}
                        </slot>
                    </div>
                    <div
                        v-if="allSuggestions.get(value)?.isFromStorage && hasIconRemoveSuggestion"
                        role="gridcell"
                    >
                        <button
                            type="button"
                            tabindex="-1"
                            class="cursor-pointer"
                            :title="propsDefaults.labelRemoveSuggestion"
                            @click.stop="onSuggestionRemove(value)"
                        >
                            <VvIcon v-bind="hasIconRemoveSuggestion" />
                        </button>
                    </div>
                </VvDropdownOption>
            </template>
        </VvDropdown>
    </div>
</template>
