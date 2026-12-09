import type { ArgTypes, Meta } from '@storybook/vue3-vite'
import type { VvButton } from '@/components'
import normal from '@/assets/icons/normal.json'
import {
    DefaultSlotArgTypes,
    DisabledArgTypes,
    LoadingArgTypes,
    ModifiersArgTypes,
    UnselectableArgTypes,
} from '@/stories/argTypes'

export const defaultArgs: Meta<typeof VvButton>['args'] = {
    label: 'Button',
    type: 'button',
    toggle: false,
    unselectable: true,
    loading: false,
    pressed: undefined,
    active: false,
    disabled: false,
    rel: 'noopener noreferrer',
    iconPosition: 'left',
    icon: undefined,
}

export const argTypes: ArgTypes = {
    modifiers: {
        ...ModifiersArgTypes.modifiers,
        options: [
            'primary',
            'secondary',
            'danger',
            'ghost',
            'link',
            'action',
            'action-quiet',
            'static-light',
            'static-dark',
            'full-bleed',
            'block',
            'rounded',
        ],
    },
    icon: {
        options: ['', ...Object.keys(normal.icons)],
        control: {
            type: 'select',
        },
    },
    iconPosition: {
        options: ['left', 'right', 'top', 'bottom'],
        control: {
            type: 'radio',
        },
        table: {
            defaultValue: { summary: 'left' },
        },
    },
    label: {
        table: {
            category: '',
        },
        description: 'The label of the button',
        control: { type: 'text' },
    },
    toggle: {
        description: 'Whether the button is toggleable',
        control: { type: 'boolean' },
        table: {
            defaultValue: { summary: 'false' },
        },
    },
    value: {
        description: 'The button value',
        table: {
            defaultValue: { summary: 'undefined' },
        },
    },
    uncheckedValue: {
        description: 'The button unchecked value',
        table: {
            defaultValue: { summary: 'undefined' },
        },
    },
    ...UnselectableArgTypes,
    ...LoadingArgTypes,
    ...DisabledArgTypes,
    pressed: {
        description:
            'Whether the button is pressed. On a toggle, `true` or `false` renders `aria-pressed="true"` or `"false"`; a button that is not a toggle leaves it unset and renders no `aria-pressed`',
        control: { type: 'boolean' },
        table: {
            defaultValue: { summary: 'undefined' },
        },
    },
    active: {
        description: 'Whether the button is active',
        control: { type: 'boolean' },
        table: {
            defaultValue: { summary: 'false' },
        },
    },
    rel: {
        description: 'The rel attribute of the button',
        control: { type: 'text' },
        table: {
            defaultValue: { summary: 'noopener noreferrer' },
        },
    },
    type: {
        options: ['button', 'submit', 'reset'],
        control: {
            type: 'radio',
        },
        table: {
            defaultValue: { summary: 'button' },
        },
    },
    href: {
        description: 'The href attribute',
        control: { type: 'text' },
    },
    target: {
        description: 'The target attribute',
        control: { type: 'text' },
    },
    to: {
        description: 'The router link / nuxt link settings',
        control: { type: 'object' },
    },
    ...DefaultSlotArgTypes,
    before: {
        description: 'Before label slot',
        control: {
            type: 'text',
        },
        table: {
            category: 'Slots',
            type: {
                summary: 'html',
            },
        },
    },
    after: {
        description: 'After label slot',
        control: {
            type: 'text',
        },
        table: {
            category: 'Slots',
            type: {
                summary: 'html',
            },
        },
    },
}
