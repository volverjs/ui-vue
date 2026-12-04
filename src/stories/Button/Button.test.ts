import type { PlayAttributes } from '@/test/types'
import { userEvent, within } from 'storybook/test'
import { expect } from '@/test/expect'

/**
 * A toggle says whether it is pressed, off included; a button that is not a
 * toggle and has no `pressed` says nothing.
 */
async function expectPressedState(
    element: HTMLElement,
    args: PlayAttributes['args'],
) {
    if (args.toggle) {
        // no story selects the toggle before the play function
        await expect(element).toHaveAttribute('aria-pressed', 'false')
        return
    }
    if (args.pressed === undefined) {
        await expect(element).not.toHaveAttribute('aria-pressed')
        return
    }
    await expect(element).toHaveAttribute(
        'aria-pressed',
        String(args.pressed),
    )
}

export async function defaultTest(
    { canvasElement, args }: PlayAttributes = {} as PlayAttributes,
) {
    const element = await within(canvasElement).findByTestId('element')

    const modifiers
        = !args.modifiers || Array.isArray(args.modifiers)
            ? args.modifiers
            : [args.modifiers]

    await expect(element).toHaveClass('vv-button')

    // icon
    if (args.icon) {
        await expect(element.innerHTML).toContain('vv-icon')
    }

    // modifiers
    if (modifiers) {
        for (const modifier of modifiers) {
            await expect(element).toHaveClass(`vv-button--${modifier}`)
        }
    }

    // pressed, before the click below presses a toggle
    await expectPressedState(element, args)

    // disabled
    if (args.disabled) {
        await expect(element).not.toBeClicked()
    } else {
        await expect(element).toBeClicked()

        // link
        if (args.href) {
            await expect(element).toHaveProperty('href')
        }
        if (args.target) {
            await expect(element).toHaveProperty('target')
        }
    }

    // accessibility
    await expect(element).toHaveNoViolations()
}

/**
 * A button whose `pressed` follows a state of the page, as the toggle of a
 * header: `aria-pressed` reads `"false"`, `"true"`, then `"false"` again.
 * Vue set `aria-pressed` as a property, so the first render had none and a
 * toggle switched off kept `aria-pressed=""`, which reads as no state at all.
 */
export async function pressedChangeTest({ canvasElement }: PlayAttributes) {
    const element = await within(canvasElement).findByTestId('element')

    await expect(element).toHaveAttribute('aria-pressed', 'false')
    await expect(element).not.toHaveClass('pressed')
    await expect(element).toHaveNoViolations()

    await userEvent.click(element)
    await expect(element).toHaveAttribute('aria-pressed', 'true')
    await expect(element).toHaveClass('pressed')

    await userEvent.click(element)
    await expect(element).toHaveAttribute('aria-pressed', 'false')
    await expect(element).not.toHaveClass('pressed')
    await expect(element).toHaveNoViolations()
}

/**
 * An `aria-label` set back to `undefined` leaves the button: Vue set it as a
 * property, which an `undefined` turns into `aria-label=""`, an empty name.
 */
export async function ariaLabelRemovedTest({ canvasElement }: PlayAttributes) {
    const canvas = within(canvasElement)
    const element = await canvas.findByTestId('element')

    await expect(element).toHaveAttribute('aria-label', 'Mute the notifications')

    await userEvent.click(await canvas.findByTestId('remove-label'))
    await expect(element).not.toHaveAttribute('aria-label')
    await expect(element).toHaveAccessibleName('Mute')
    await expect(element).toHaveNoViolations()
}
