import type { PlayAttributes } from '@/test/types'
import { userEvent, within } from 'storybook/test'
import { expect } from '@/test/expect'

export async function defaultTest(
    { canvasElement, args }: PlayAttributes = {} as PlayAttributes,
) {
    const buttonGroup = await within(canvasElement).findByTestId('button-group')
    const firstButton = await within(canvasElement).findByTestId('first-button')
    const modifiers
        = !args.modifiers || Array.isArray(args.modifiers)
            ? args.modifiers
            : [args.modifiers]

    // check modifiers
    if (modifiers) {
        for (const modifier of modifiers) {
            expect(buttonGroup).toHaveClass(`vv-button-group--${modifier}`)
        }
    }

    // check pressed: the buttons of a toggle group, none selected yet, say
    // they are off; those of a group that is not a toggle say nothing
    for (const button of buttonGroup.querySelectorAll('.vv-button')) {
        if (args.toggle) {
            await expect(button).toHaveAttribute('aria-pressed', 'false')
        } else {
            await expect(button).not.toHaveAttribute('aria-pressed')
        }
    }

    // check disabled
    if (args.disabled) {
        await expect(firstButton).not.toBeClicked()
    } else {
        await expect(firstButton).toBeClicked()
    }

    // check accessibility
    await expect(buttonGroup).toHaveNoViolations()
}

/**
 * Every button of a toggle group says whether it is pressed: the selected
 * one `"true"`, the others `"false"`, and a click swaps them. The others had
 * no `aria-pressed`, so a screen reader announced them as plain buttons.
 */
export async function togglePressedTest({ canvasElement }: PlayAttributes) {
    const buttonGroup = await within(canvasElement).findByTestId('button-group')
    const button = (name: string) =>
        buttonGroup.querySelector(`[name="${name}"]`) as HTMLElement
    const expectPressed = async (pressed: string) => {
        for (const name of ['1a', '2b', '3c']) {
            await expect(button(name)).toHaveAttribute(
                'aria-pressed',
                String(name === pressed),
            )
            if (name === pressed) {
                await expect(button(name)).toHaveClass('pressed')
            } else {
                await expect(button(name)).not.toHaveClass('pressed')
            }
        }
    }

    await expectPressed('2b')
    await expect(buttonGroup).toHaveNoViolations()

    await userEvent.click(button('1a'))
    await expectPressed('1a')
    await expect(buttonGroup).toHaveNoViolations()
}
