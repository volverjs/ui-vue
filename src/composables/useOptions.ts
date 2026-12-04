import type { Ref } from 'vue'
import type { VvIconProps } from '../components/VvIcon'
import type { Option } from '../types/generic'
import { getProperty } from 'dot-prop'

export function useOptions(props: any) {
    const {
        options,
        labelKey,
        valueKey,
        disabledKey,
        descriptionKey,
        avatarKey,
        iconKey,
    } = toRefs(props)

    const getOptionLabel = <T extends string | Option>(option: T): string => {
        if (typeof option === 'string') {
            return option
        }
        if (typeof labelKey.value === 'function') {
            return labelKey.value(option)
        }
        return String(
            labelKey.value ? getProperty(option, labelKey.value) : option,
        )
    }

    const getOptionValue = <T extends string | Option>(option: T) => {
        if (typeof option === 'string') {
            return option
        }
        if (typeof valueKey.value === 'function') {
            return valueKey.value(option)
        }
        return valueKey.value ? getProperty(option, valueKey.value) : option
    }

    const isOptionDisabled = <T extends string | Option>(option: T): boolean => {
        if (typeof option === 'string') {
            return false
        }
        if (typeof disabledKey.value === 'function') {
            return disabledKey.value(option)
        }
        return disabledKey.value ? Boolean(getProperty(option, disabledKey.value)) : false
    }

    const getOptionGrouped = <T extends string | Option>(option: T) => {
        if (typeof option == 'string') {
            return []
        }
        if (typeof option === 'object' && option && 'options' in option) {
            return option.options as T[]
        }
        return []
    }

    // What an optional key reads: nothing without the key, on a string
    // option (a value no option carries comes back as a bare string too), or
    // when the option has nothing there
    const readOptionKey = (
        key: Ref<string | ((option: Option) => unknown) | undefined> | undefined,
        option: string | Option,
    ): unknown => {
        if (!key?.value || typeof option !== 'object' || !option) {
            return undefined
        }
        const value = typeof key.value === 'function'
            ? key.value(option)
            : getProperty(option, key.value)
        return value ?? undefined
    }

    const getOptionDescription = <T extends string | Option>(
        option: T,
    ): string | undefined => {
        const value = readOptionKey(descriptionKey, option)
        return value === undefined || value === '' ? undefined : String(value)
    }

    const getOptionAvatar = <T extends string | Option>(
        option: T,
    ): string | undefined => {
        const value = readOptionKey(avatarKey, option)
        return typeof value === 'string' && value ? value : undefined
    }

    const getOptionIcon = <T extends string | Option>(
        option: T,
    ): VvIconProps | undefined => {
        const value = readOptionKey(iconKey, option)
        if (typeof value === 'string') {
            return value ? { name: value } : undefined
        }
        return typeof value === 'object' && value ? value as VvIconProps : undefined
    }

    return {
        options,
        getOptionLabel,
        getOptionValue,
        isOptionDisabled,
        getOptionGrouped,
        getOptionDescription,
        getOptionAvatar,
        getOptionIcon,
    }
}
