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

        // a toggle pressed by the click, whether it writes its name or its
        // `value` in the model
        if (args.toggle) {
            await expect(element).toHaveAttribute('aria-pressed', 'true')
            await expect(element).toHaveClass('pressed')
        }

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

export async function labelsFromDefaultsTest({ canvasElement }: PlayAttributes) {
    const canvas = within(canvasElement)
    await expect(await canvas.findByRole('button', { name: 'Caricamento' })).toBeVisible()

    await userEvent.click(canvas.getByRole('button', { name: 'Language' }))
    await expect(await canvas.findByRole('button', { name: 'Chargement' })).toBeVisible()

    // a label set on the button wins, an empty one included
    await expect(canvas.getByRole('button', { name: 'Saving' })).toBeVisible()
    await expect(canvas.getByRole('button', { name: 'Icon alone' })).toHaveTextContent(/^$/)

    // accessibility
    await expect(canvas.getByTestId('element')).toHaveNoViolations()
}

/**
 * A button whose `pressed` follows a state of the page, as the toggle of a
 * header: `aria-pressed` reads `"false"`, `"true"`, then `"false"` again.
 * A `pressed` of `false` rendered no `aria-pressed`, so the first render had
 * none and a toggle switched off kept `aria-pressed=""`, which reads as no
 * state at all. `ariaRemovedTest` covers the attribute leaving on its own.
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
 * An `aria-label` and a `pressed` set back to `undefined` leave the button:
 * Vue set them as properties, which an `undefined` turns into an empty
 * attribute, `aria-label=""` an empty name and `aria-pressed=""` no state.
 */
export async function ariaRemovedTest({ canvasElement }: PlayAttributes) {
    const canvas = within(canvasElement)
    const element = await canvas.findByTestId('element')

    await expect(element).toHaveAttribute('aria-label', 'Mute the notifications')
    await expect(element).toHaveAttribute('aria-pressed', 'true')

    await userEvent.click(await canvas.findByTestId('remove'))
    await expect(element).not.toHaveAttribute('aria-label')
    await expect(element).not.toHaveAttribute('aria-pressed')
    await expect(element).toHaveAccessibleName('Mute')
    await expect(element).toHaveNoViolations()
}
