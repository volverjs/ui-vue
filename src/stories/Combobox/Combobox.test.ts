import type { PlayAttributes } from '@/test/types'
import { userEvent, waitFor, within } from 'storybook/test'
import { defaultTest as selectDefaultTest } from '@/stories/Select/Select.test'
import { expect } from '@/test/expect'
import { tab } from '@/test/keyboard'
import { sleep } from '@/test/sleep'
import { inBothThemes } from '@/test/theme'

export async function defaultTest({ canvasElement, args }: PlayAttributes) {
    // native
    if (args.native) {
        await selectDefaultTest({ canvasElement, args })
        return
    }

    const { getOptionValue } = useOptions(args)

    const element = await within(canvasElement).findByTestId('element')
    const value = await within(canvasElement).findByTestId('value')
    const dropdown = element.getElementsByClassName(
        'vv-dropdown',
    )[0] as HTMLElement
    const dropdownFirstItem = dropdown.querySelectorAll(
        'div[role="option"]',
    )[0] as HTMLElement
    const dropdownSecondItem = dropdown.querySelectorAll(
        'div[role="option"]',
    )[1] as HTMLElement
    const hint = element.getElementsByClassName('vv-select__hint')[0]

    // disabled
    if (args.disabled) {
        await expect(element).toHaveClass('vv-select--disabled')
    }

    // readonly
    if (args.readonly) {
        await expect(element).toHaveClass('vv-select--readonly')
    }

    if (
        !args.invalid
        && !args.disabled
        && !args.readonly
        && args.options
        && args.options.length > 0
    ) {
        // select first value
        if (!args.autoselectFirst) {
            await expect(dropdownFirstItem).toBeClicked()
            await sleep()
        }

        const firstValue = getOptionValue(
            args.options[0].options?.[0] ?? args.options[0],
        )
        // in grouped options the first element is not selectable
        if (args.multiple) {
            await expect(JSON.parse(value.innerHTML)).toEqual([firstValue])
        } else {
            await expect(value.innerHTML).toEqual(firstValue)
        }

        // select second value
        if (args.options && args.options.length > 1) {
            await expect(dropdownSecondItem).toBeClicked()
            await sleep()
            const secondValue = getOptionValue(
                args.options[0].options?.[1] ?? args.options[1],
            )
            if (args.multiple) {
                await expect(JSON.parse(value.innerHTML)).toEqual([
                    firstValue,
                    secondValue,
                ])
            } else {
                await expect(value.innerHTML).toEqual(secondValue)
            }
        }
    }

    // invalid
    if (args.invalid) {
        await expect(element).toHaveClass('vv-select--invalid')
        if (args.invalidLabel) {
            await expect(hint.innerHTML).toEqual(args.invalidLabel)
        }
    }

    // valid
    if (args.valid) {
        await expect(element).toHaveClass('vv-select--valid')
        if (args.validLabel) {
            await expect(hint.innerHTML).toEqual(args.validLabel)
        }
    }

    // loading
    if (args.loading) {
        await expect(element).toHaveClass('vv-select--loading')
    }

    // hint
    if (args.hintLabel) {
        await expect(hint.innerHTML).toEqual(args.hintLabel)
    }

    // aria-labelledby
    // It may only be there when the element it names is, or the combobox points
    // at an id that is not in the document and ends up with no accessible name
    // while appearing to have one. The expected value follows the same
    // precedence the template does: a caller's `ariaLabelledby` is a deliberate
    // override and wins over the component's own label, so asserting the
    // internal id unconditionally would fail on a legitimate usage.
    //
    // `||` and not `??`, to keep matching the template: an empty string is
    // falsy but not nullish, and the component falls back to its own label
    // rather than emitting an empty reference.
    const comboboxEl = element.querySelector('[role="combobox"]')
    const labelEl = element.querySelector('label')
    await expect(labelEl === null).toEqual(!args.label)
    const expectedLabelledby
        = args.ariaLabelledby || (args.label ? labelEl?.id : undefined)
    if (expectedLabelledby) {
        await expect(comboboxEl?.getAttribute('aria-labelledby')).toEqual(
            expectedLabelledby,
        )
    } else {
        await expect(comboboxEl?.hasAttribute('aria-labelledby')).toEqual(false)
    }

    // check accessibility
    await expect(element).toHaveNoViolations()
}

export async function keyboardTest({ canvasElement }: PlayAttributes) {
    const element = await within(canvasElement).findByTestId('element')
    const combobox = element.querySelector('[role="combobox"]') as HTMLElement
    await expect(combobox).toHaveAttribute('aria-expanded', 'false')

    // Enter opens the list from the focused combobox
    combobox.focus()
    await userEvent.keyboard('{Enter}')
    await sleep()
    await expect(combobox).toHaveAttribute('aria-expanded', 'true')

    // Escape closes it and gives the focus back to the combobox, where
    // Space opens it again
    await userEvent.keyboard('{Escape}')
    await sleep()
    await expect(combobox).toHaveAttribute('aria-expanded', 'false')
    await expect(combobox).toHaveFocus()
    await userEvent.keyboard(' ')
    await sleep()
    await expect(combobox).toHaveAttribute('aria-expanded', 'true')
}

export async function focusMovedWhileOpeningTest({
    canvasElement,
}: PlayAttributes) {
    const element = await within(canvasElement).findByTestId('element')
    const combobox = element.querySelector('[role="combobox"]') as HTMLElement

    // the user moves to an option while the list fades in
    await userEvent.click(combobox)
    const option = await waitFor(() => {
        const found = element.querySelector('[role="option"]')
        expect(found).not.toBeNull()
        return found as HTMLElement
    })
    option.focus()
    await expect(option).toHaveFocus()

    // the end of the transition does not take the focus back to the search
    await sleep(500)
    await expect(option).toHaveFocus()
}

export async function ariaLabelTest({ canvasElement }: PlayAttributes) {
    const canvas = within(canvasElement)
    const element = await canvas.findByTestId('element')
    const combobox = element.querySelector('[role="combobox"]')

    // Written as a kebab-case attribute at the call site, it binds to the
    // camelCase prop, so it reaches the control instead of naming the block the
    // user never operates. Declaring the prop is also what takes it out of
    // `$attrs`, which is why the block does not carry a copy.
    await expect(element).not.toHaveAttribute('aria-label')
    await expect(combobox).toHaveAttribute('aria-label', 'Reparto')

    // No visible label means no element to point at, so the reference has to be
    // absent rather than dangling.
    await expect(element.querySelector('label')).toBeNull()
    await expect(combobox).not.toHaveAttribute('aria-labelledby')

    // The point of all of it: axe agrees the combobox has a name.
    await expect(element).toHaveNoViolations()
}

export async function ariaDescribedbyTest({ canvasElement }: PlayAttributes) {
    const canvas = within(canvasElement)
    const element = await canvas.findByTestId('element')
    const combobox = element.querySelector('[role="combobox"]')
    const hint = element.getElementsByClassName('vv-select__hint')[0]

    // `aria-describedby` is a list of ids, so the hint joins what the caller
    // pointed at rather than taking its place. This is the one of the three that
    // merges instead of overriding.
    const describedBy
        = combobox?.getAttribute('aria-describedby')?.split(' ') ?? []
    await expect(describedBy).toContain('extra-help')
    await expect(describedBy).toContain(hint.id)
    await expect(element).not.toHaveAttribute('aria-describedby')
    await expect(element).toHaveNoViolations()
}

/**
 * With `autoOpen`, Escape from an option closes the list and gives the focus
 * back to the combobox, where the list stays closed: the focus given back
 * opened it again at once.
 */
export async function autoOpenEscapeTest({ canvasElement }: PlayAttributes) {
    const element = await within(canvasElement).findByTestId('element')
    const combobox = element.querySelector('[role="combobox"]') as HTMLElement

    combobox.focus()
    const option = await waitFor(() => {
        const found = element.querySelector<HTMLElement>('[role="option"]')
        expect(found).toBeVisible()
        return found as HTMLElement
    })
    option.focus()
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(combobox).toHaveFocus())
    await sleep(500)
    await expect(combobox).toHaveAttribute('aria-expanded', 'false')
}

/**
 * Typing in the search and `Tab` between the search and the options leave
 * the list open. `Shift+Tab` from the search back to the combobox takes the
 * focus out of the list, which closes, as on `Esc`, and stays closed with
 * `autoOpen` too, where the focus opened it again and took the focus back to
 * the search. A second `Shift+Tab` reaches the button before the combobox.
 */
export async function shiftTabOutTest({ canvasElement, args }: PlayAttributes) {
    const canvas = within(canvasElement)
    const element = await canvas.findByTestId('element')
    const previous = canvas.getByTestId('previous')
    const combobox = element.querySelector('[role="combobox"]') as HTMLElement
    const search = () =>
        element.querySelector<HTMLInputElement>('input[type="search"]')
    const option = () => element.querySelector<HTMLElement>('[role="option"]')

    combobox.focus()
    if (!args.autoOpen) {
        await userEvent.keyboard('{Enter}')
    }
    await waitFor(() => expect(search()).toHaveFocus())
    await userEvent.keyboard('Option 1')
    await sleep()
    await tab()
    await expect(option()).toHaveFocus()
    await expect(element).toHaveNoViolations()
    await tab(true)
    await expect(search()).toHaveFocus()
    await sleep(100)
    await expect(combobox).toHaveAttribute('aria-expanded', 'true')

    await tab(true)
    await expect(combobox).toHaveFocus()
    await waitFor(() =>
        expect(combobox).toHaveAttribute('aria-expanded', 'false'),
    )
    await sleep(500)
    await expect(combobox).toHaveFocus()
    await expect(combobox).toHaveAttribute('aria-expanded', 'false')

    await tab(true)
    await expect(previous).toHaveFocus()
    await sleep(100)
    await expect(combobox).toHaveAttribute('aria-expanded', 'false')
}

/**
 * Four letters typed within `debounceSearch` reach the consumer once, after
 * the delay: the model emitted `update:search` at every key, and the watcher
 * on the debounced text emitted it once more, five in all.
 */
export async function debouncedSearchTest({ canvasElement }: PlayAttributes) {
    const canvas = within(canvasElement)
    const element = await canvas.findByTestId('element')
    const combobox = element.querySelector('[role="combobox"]') as HTMLElement
    const searches = canvas.getByTestId('searches')
    const search = () =>
        element.querySelector<HTMLInputElement>('input[type="search"]')

    await userEvent.click(combobox)
    await waitFor(() => expect(search()).toHaveFocus())
    await userEvent.keyboard('Opti')
    await expect(search()).toHaveValue('Opti')
    const beforeTheDelay = searches.textContent

    await sleep(500)
    await expect(searches).toHaveTextContent('1')
    await expect(canvas.getByTestId('search')).toHaveTextContent('Opti')
    // and nothing while the user was still typing
    await expect(beforeTheDelay).toBe('0')

    await inBothThemes(() => expect(element).toHaveNoViolations())
}

// What the browser fires when a pointer enters an element: the pointer event,
// then the compatibility `mouseenter`, which a tap on touch fires as well
function pointerEnter(element: HTMLElement, pointerType: 'mouse' | 'touch') {
    element.dispatchEvent(new PointerEvent('pointerenter', { pointerType }))
    element.dispatchEvent(new MouseEvent('mouseenter'))
}

/**
 * `focusOnHover` moves the focus to an option under a mouse, and not under a
 * finger: a tap fires `mouseenter` before the click, and the focus moved there
 * by script after typing in the search showed the ring of the keyboard.
 */
export async function focusOnHoverTouchTest({ canvasElement }: PlayAttributes) {
    const element = await within(canvasElement).findByTestId('element')
    const combobox = element.querySelector('[role="combobox"]') as HTMLElement
    const search = () =>
        element.querySelector<HTMLInputElement>('input[type="search"]')

    await userEvent.click(combobox)
    await waitFor(() => expect(search()).toHaveFocus())
    await userEvent.keyboard('Option 1')
    const [first, second] = [
        ...element.querySelectorAll<HTMLElement>('[role="option"]'),
    ]

    pointerEnter(first, 'touch')
    await sleep(100)
    await expect(search()).toHaveFocus()

    pointerEnter(second, 'mouse')
    await sleep(100)
    await expect(second).toHaveFocus()

    await inBothThemes(() => expect(element).toHaveNoViolations())
}
