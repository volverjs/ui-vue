import type { PlayAttributes } from '@/test/types'
import { userEvent, waitFor, within } from 'storybook/test'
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
 * @param selected the position of the button the model selects at first
 * @param clicked the position of the button the test clicks
 */
export function togglePressedTest(selected: number, clicked: number) {
    return async ({ canvasElement }: PlayAttributes) => {
        const buttonGroup
            = await within(canvasElement).findByTestId('button-group')
        const buttons = [
            ...buttonGroup.querySelectorAll<HTMLElement>('.vv-button'),
        ]
        const expectPressed = async (pressed: number) => {
            for (const [index, button] of buttons.entries()) {
                await expect(button).toHaveAttribute(
                    'aria-pressed',
                    String(index === pressed),
                )
                if (index === pressed) {
                    await expect(button).toHaveClass('pressed')
                } else {
                    await expect(button).not.toHaveClass('pressed')
                }
            }
        }

        await expectPressed(selected)
        await expect(buttonGroup).toHaveNoViolations()

        await userEvent.click(buttons[clicked] as HTMLElement)
        await expectPressed(clicked)
        await expect(buttonGroup).toHaveNoViolations()
    }
}

/**
 * A click on a button of a multiple group emits a new array with its value
 * added, and the button reads as pressed; a second click on it, the group
 * being unselectable, emits the array without it.
 */
export async function multipleUpdateTest({ canvasElement }: PlayAttributes) {
    const canvas = within(canvasElement)
    const buttonGroup = await canvas.findByTestId('button-group')
    const button = (name: string) =>
        buttonGroup.querySelector(`[name="${name}"]`) as HTMLElement
    const value = () => canvas.getByTestId('value').textContent
    const updates = () => canvas.getByTestId('updates').textContent

    await expect(button('1a')).toHaveAttribute('aria-pressed', 'true')
    await expect(button('2b')).toHaveAttribute('aria-pressed', 'false')

    await userEvent.click(button('2b'))
    await waitFor(() => expect(updates()).toBe('1'))
    await expect(value()).toBe('1a,2b')
    await expect(button('1a')).toHaveAttribute('aria-pressed', 'true')
    await expect(button('2b')).toHaveAttribute('aria-pressed', 'true')

    await userEvent.click(button('2b'))
    await waitFor(() => expect(updates()).toBe('2'))
    await expect(value()).toBe('1a')
    await expect(button('2b')).toHaveAttribute('aria-pressed', 'false')
}
