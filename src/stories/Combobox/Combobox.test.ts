import type { PlayAttributes } from '@/test/types'
import { fireEvent, userEvent, waitFor, within } from 'storybook/test'
import { defaultTest as selectDefaultTest } from '@/stories/Select/Select.test'
import { expect } from '@/test/expect'
import { hasBrowserKeys, press, requestClose, tab } from '@/test/keyboard'
import { showOnScreenKeyboard } from '@/test/onScreenKeyboard'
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
    // it opens a list, not a menu
    await expect(combobox).toHaveAttribute('aria-haspopup', 'listbox')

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

/**
 * The Enter that opens the list is released in the search, which has the focus
 * by then: it chooses nothing, and the next one answers the search.
 */
export async function enterOpensSearchTest({ canvasElement }: PlayAttributes) {
    const element = await within(canvasElement).findByTestId('element')
    const combobox = element.querySelector('[role="combobox"]') as HTMLElement
    const search = () => element.querySelector('input[type="search"]')

    const openWithEnter = async () => {
        await press('{Enter}')
        await sleep(200)
        await expect(combobox).toHaveAttribute('aria-expanded', 'true')
        await expect(search()).toHaveFocus()
    }

    combobox.focus()
    await openWithEnter()
    await expect(combobox).not.toHaveTextContent('Only one')
    await expect(element).toHaveNoViolations()
    await press('{Enter}')
    await waitFor(() => expect(combobox).toHaveTextContent('Only one'))
    await waitFor(() => expect(combobox).toHaveFocus())
    await expect(combobox).toHaveAttribute('aria-expanded', 'false')

    // a choice made again is taken back
    await openWithEnter()
    await expect(combobox).toHaveTextContent('Only one')
}

/**
 * What is typed after a press on the heading of a group goes to the search.
 * It leaves one group: Enter chooses its first option.
 */
export async function enterOnOneGroupTest({ canvasElement }: PlayAttributes) {
    const element = await within(canvasElement).findByTestId('element')
    const combobox = element.querySelector('[role="combobox"]') as HTMLElement
    const headings = element.getElementsByClassName('vv-dropdown-optgroup')

    await userEvent.click(combobox)
    await waitFor(() =>
        expect(element.querySelector('input[type="search"]')).toHaveFocus(),
    )
    await expect(element).toHaveNoViolations()
    await userEvent.click(headings[1])
    await press('Al')
    await waitFor(() => expect(headings).toHaveLength(1))
    await expect(element.querySelectorAll('[role="option"]')).toHaveLength(2)
    await press('{Enter}')
    await waitFor(() => expect(combobox).toHaveTextContent('Alpha'))
    await waitFor(() =>
        expect(combobox).toHaveAttribute('aria-expanded', 'false'),
    )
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
 * A single choice closes the list and gives the focus back to the combobox,
 * with the mouse and with the keyboard, and the list stays closed with
 * `autoOpen` too. The focus was left on the body, outside the field and
 * outside a dialog around it.
 */
export async function focusAfterChoiceTest({ canvasElement }: PlayAttributes) {
    const element = await within(canvasElement).findByTestId('element')
    const combobox = element.querySelector('[role="combobox"]') as HTMLElement
    const firstOption = () => waitFor(() => {
        const found = element.querySelector<HTMLElement>('[role="option"]')
        expect(found).toBeVisible()
        return found as HTMLElement
    })

    await userEvent.click(combobox)
    await userEvent.click(await firstOption())
    await waitFor(() => expect(combobox).toHaveAttribute('aria-expanded', 'false'))
    await expect(combobox).toHaveFocus()
    await sleep(500)
    await expect(combobox).toHaveAttribute('aria-expanded', 'false')
    await expect(combobox).toHaveFocus()

    await userEvent.click(combobox)
    const option = await firstOption()
    option.focus()
    await userEvent.keyboard('{Enter}')
    await waitFor(() => expect(combobox).toHaveAttribute('aria-expanded', 'false'))
    await expect(combobox).toHaveFocus()
    await sleep(500)
    await expect(combobox).toHaveAttribute('aria-expanded', 'false')
}

/**
 * In a dialog, a press on the list itself, as on its scrollbar, leaves the
 * list open with the focus in the search. The browser gave the focus to the
 * dialog, the nearest element around the list that takes it, and the
 * combobox closed the list 50ms later. The headless browser of the tests
 * hides the scrollbars, so the press is the one of user-event: unless the
 * `mousedown` is prevented it takes the focus out of the field too, to the
 * body, since a `<dialog>` is not among the elements it focuses.
 */
export async function scrollbarInDialogTest({ canvasElement }: PlayAttributes) {
    const canvas = within(canvasElement)
    const dialog = await canvas.findByTestId('dialog') as HTMLDialogElement
    await userEvent.click(canvas.getByTestId('button'))
    // the list opened while the dialog moves in is placed on the dialog in motion
    await waitFor(() =>
        expect(canvas.getByTestId('entered')).toHaveTextContent('true'),
    )
    const element = within(dialog).getByTestId('element')
    const combobox = element.querySelector('[role="combobox"]') as HTMLElement
    const list = element.querySelector('.vv-dropdown__list') as HTMLElement
    const search = () =>
        element.querySelector<HTMLInputElement>('input[type="search"]')

    await userEvent.click(combobox)
    await waitFor(() => expect(search()).toHaveFocus())
    await waitFor(() => {
        expect(list.clientHeight).toBeGreaterThan(0)
        expect(list.scrollHeight).toBeGreaterThan(list.clientHeight)
    })
    await userEvent.pointer({ keys: '[MouseLeft]', target: list })
    await sleep(200)
    await expect(combobox).toHaveAttribute('aria-expanded', 'true')
    await expect(search()).toHaveFocus()
    await expect(element).toHaveNoViolations()
}

/**
 * In a dialog as low as its field the list is not held in the room under the
 * field: it goes past the edge of the dialog, as the one of a native select.
 */
export async function lowDialogTest({ canvasElement }: PlayAttributes) {
    const canvas = within(canvasElement)
    const dialog = await canvas.findByTestId('dialog') as HTMLDialogElement
    await userEvent.click(canvas.getByTestId('button'))
    const element = within(dialog).getByTestId('element')
    const combobox = element.querySelector('[role="combobox"]') as HTMLElement
    const list = element.querySelector('.vv-dropdown__list') as HTMLElement
    const panel = dialog.querySelector('article') as HTMLElement
    await waitFor(() => expect(combobox).toBeVisible())

    await userEvent.click(combobox)
    await waitFor(() => expect(list.clientHeight).toBeGreaterThan(200))
    await waitFor(() => {
        const { left, bottom } = list.getBoundingClientRect()
        expect(bottom).toBeGreaterThan(panel.getBoundingClientRect().bottom)
        expect(bottom).toBeLessThanOrEqual(document.documentElement.clientHeight)
        expect(
            list.contains(document.elementFromPoint(left + 20, bottom - 5)),
        ).toBe(true)
    })
    await expect(dialog).toHaveNoViolations()
}

/**
 * In a dialog, the list stays open while a text of `dropdown::before` is
 * pressed, with the focus in the search, and while the label of a checkbox in
 * `dropdown::after` is, which checks the checkbox, or a disabled button there.
 * The press took the focus out of the field, and the list closed 50ms later.
 */
export async function pressInDropdownSlotsTest({ canvasElement }: PlayAttributes) {
    const canvas = within(canvasElement)
    const dialog = await canvas.findByTestId('dialog') as HTMLDialogElement
    await userEvent.click(canvas.getByTestId('button'))
    await waitFor(() =>
        expect(canvas.getByTestId('entered')).toHaveTextContent('true'),
    )
    const element = within(dialog).getByTestId('element')
    const combobox = element.querySelector('[role="combobox"]') as HTMLElement
    const dropdown = element.querySelector('.vv-dropdown') as HTMLElement
    const search = () =>
        element.querySelector<HTMLInputElement>('input[type="search"]')
    const press = async (target: HTMLElement) => {
        await userEvent.pointer({ keys: '[MouseLeft>]', target })
        await sleep(200)
        await expect(combobox).toHaveAttribute('aria-expanded', 'true')
        await userEvent.pointer({ keys: '[/MouseLeft]', target })
    }

    await userEvent.click(combobox)
    await waitFor(() => expect(search()).toHaveFocus())
    await press(within(element).getByTestId('text'))
    await expect(search()).toHaveFocus()
    // the room of the dropdown around its slots
    await press(dropdown)
    await expect(search()).toHaveFocus()
    // left to the browser: a control drawn in SVG, a custom element, which may
    // hold a field, and the backdrop of a dropdown nested in this one
    const nodes = document.createElement('div')
    nodes.innerHTML = `
        <svg class="decorative"><a href="#"><circle r="4" /></a></svg>
        <svg tabindex="0"></svg>
        <custom-field></custom-field>
        <div class="vv-dropdown" style="--dropdown-custom-position: true"></div>
    `
    dropdown.append(nodes)
    const isLeftToBrowser = (selector: string) =>
        fireEvent.mouseDown(nodes.querySelector(selector) as Element)
    await expect(isLeftToBrowser('circle')).toBe(true)
    await expect(isLeftToBrowser('svg[tabindex]')).toBe(true)
    await expect(isLeftToBrowser('custom-field')).toBe(true)
    await expect(isLeftToBrowser('.vv-dropdown')).toBe(true)
    await expect(isLeftToBrowser('.decorative')).toBe(false)
    nodes.remove()

    const checkbox = within(dropdown).getByRole('checkbox')
    await press(within(dropdown).getByText('Show the archived ones'))
    await expect(checkbox).toBeChecked()
    await expect(combobox).toHaveAttribute('aria-expanded', 'true')
    await expect(element).toHaveNoViolations()

    // the browsers send a `pointerdown` from a disabled button, then move the
    // focus with no `mousedown`, and Safari moves it on the `mousedown` of any
    // button: user-event does neither, so the test moves the focus
    const disabled = within(dropdown).getByRole('button', { name: 'Add' })
    const pressDisabled = () => fireEvent.pointerDown(disabled)
    const pressControl = () => fireEvent.mouseDown(checkbox)
    for (const start of [pressDisabled, pressControl]) {
        search()?.focus()
        await start()
        search()?.blur()
        await sleep(200)
        await expect(combobox).toHaveAttribute('aria-expanded', 'true')
        await expect(search()).toHaveFocus()
    }
    // on a phone the focus moves once the finger is lifted, with the keyboard
    // open: it is no "Done", which would leave the search for the field
    const hideKeyboard = showOnScreenKeyboard(300)
    try {
        await pressDisabled()
        await fireEvent.pointerUp(disabled)
        search()?.blur()
        await sleep(200)
        await expect(combobox).toHaveAttribute('aria-expanded', 'true')
        await expect(search()).toHaveFocus()
    } finally {
        hideKeyboard()
    }
    // a focus that leaves the field after the press is let go: after a touch
    // that turns into a scroll, a key, or the release of the mouse
    for (const [start, end] of [
        [pressDisabled, () => fireEvent.pointerCancel(disabled)],
        [pressDisabled, () => userEvent.keyboard('{Shift}')],
        [pressControl, () => fireEvent.mouseUp(checkbox)],
    ]) {
        await start()
        await end()
        search()?.blur()
        await waitFor(() =>
            expect(combobox).toHaveAttribute('aria-expanded', 'false'),
        )
        await userEvent.click(combobox)
        await waitFor(() => expect(search()).toHaveFocus())
        // at the end of the opening the list takes back a focus that left it
        await waitFor(() =>
            expect(dropdown.className).not.toContain('enter-active'),
        )
    }
}

/**
 * A button in a slot of the field is a button of its own, not the one that opens
 * the list: it says nothing of the list, and a click on one before or after the
 * field does not open it. One in `value` is in the field, which its click reaches.
 */
export async function actionsInSlotsTest({ canvasElement }: PlayAttributes) {
    const canvas = within(canvasElement)
    const element = await canvas.findByTestId('element')
    const combobox = element.querySelector('[role="combobox"]') as HTMLElement
    const buttons = ['Before', 'Value', 'After'].map(name =>
        within(element).getByRole('button', { name }),
    )
    const expectNoTrigger = async () => {
        for (const button of buttons) {
            await expect(button).not.toHaveAttribute('aria-controls')
            await expect(button).not.toHaveAttribute('aria-haspopup')
            await expect(button).not.toHaveAttribute('aria-expanded')
            await expect(button).not.toHaveClass('pressed')
        }
    }

    await expectNoTrigger()
    const [before, value, after] = buttons
    await userEvent.click(before)
    await expect(combobox).toHaveAttribute('aria-expanded', 'false')
    await userEvent.click(after)
    await expect(canvas.getByTestId('clicks')).toHaveTextContent('1')
    await expect(combobox).toHaveAttribute('aria-expanded', 'false')

    await userEvent.click(value)
    await expect(combobox).toHaveAttribute('aria-expanded', 'true')
    await expect(combobox).toHaveAttribute('aria-haspopup', 'listbox')
    await expectNoTrigger()
    await expect(element).toHaveNoViolations()
}

/**
 * A list scrolled down stays where it is after a choice, which changes the
 * hint of the option, and when the page scrolls or the window changes size:
 * each of them places the dropdown again, and took the list back to its top.
 * The results of a search are read from the first one, wherever the focus is
 * by the time they come.
 */
export async function scrollKeptTest({ canvasElement }: PlayAttributes) {
    const element = await within(canvasElement).findByTestId('element')
    const combobox = element.querySelector('[role="combobox"]') as HTMLElement
    const list = element.querySelector('.vv-dropdown__list') as HTMLElement
    const search = () =>
        element.querySelector('input[type="search"]') as HTMLInputElement

    await userEvent.click(combobox)
    await waitFor(() => {
        expect(search()).toHaveFocus()
        expect(list.scrollHeight).toBeGreaterThan(list.clientHeight + 1000)
    })
    await expect(element).toHaveNoViolations()
    list.scrollTop = 1000

    const option = within(list).getByRole('option', { name: /^Option 30\b/ })
    await userEvent.click(option)
    await waitFor(() => expect(option).toHaveAttribute('aria-selected', 'true'))
    await sleep(200)
    await expect(list.scrollTop).toBe(1000)

    globalThis.dispatchEvent(new Event('resize'))
    await sleep(200)
    await expect(list.scrollTop).toBe(1000)

    await userEvent.type(search(), '1')
    await waitFor(() =>
        expect(within(list).queryByText('Option 2')).toBeNull(),
    )
    await sleep(200)
    await expect(list.scrollHeight).toBeGreaterThan(list.clientHeight + 1000)
    await expect(list.scrollTop).toBe(0)

    // an item loaded later, in a list opened again with the text it had
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(list).not.toBeVisible())
    await userEvent.click(combobox)
    await waitFor(() => {
        expect(search()).toHaveFocus()
        expect(list.scrollHeight).toBeGreaterThan(list.clientHeight + 1000)
    })
    await expect(search()).toHaveValue('1')
    await sleep(500)
    list.scrollTop = 1000
    const loaded = document.createElement('div')
    list.append(loaded)
    await sleep(200)
    await expect(list.scrollTop).toBe(1000)
    loaded.remove()

    // the focus goes to an option in the same task, before the results come
    const [first] = within(list).getAllByRole('option')
    search().value = ''
    search().dispatchEvent(new Event('input', { bubbles: true }))
    first.focus({ preventScroll: true })
    await within(list).findByText('Option 2')
    await sleep(200)
    await expect(list.scrollTop).toBe(0)
}

/** The option named `name` has the focus, and the list shows the whole of it. */
async function expectFocusInSight(list: HTMLElement, name: string) {
    const option = within(list).getByRole('option', {
        name: new RegExp(`^${name}\\b`),
    })
    await waitFor(() => expect(option).toHaveFocus())
    const { top, bottom } = option.getBoundingClientRect()
    const sight = list.getBoundingClientRect()
    await expect(top).toBeGreaterThanOrEqual(sight.top - 1)
    await expect(bottom).toBeLessThanOrEqual(sight.bottom + 1)
}

/**
 * The arrows scroll the list to the option they reach, past either end too, and
 * so does Enter in the search, which goes to the first result. A list closed
 * down its options opens again from the first one.
 */
export async function arrowsInLongListTest({ canvasElement }: PlayAttributes) {
    const element = await within(canvasElement).findByTestId('element')
    const combobox = element.querySelector('[role="combobox"]') as HTMLElement
    const list = element.querySelector('.vv-dropdown__list') as HTMLElement
    const search = () =>
        element.querySelector('input[type="search"]') as HTMLInputElement
    const open = async () => {
        await userEvent.click(combobox)
        await waitFor(() => {
            expect(search()).toHaveFocus()
            expect(list.scrollHeight).toBeGreaterThan(list.clientHeight + 1000)
        })
    }
    const pressTimes = async (key: string, times: number) => {
        for (let i = 0; i < times; i++) {
            await press(key)
        }
    }
    const expectInSight = (name: string) => expectFocusInSight(list, name)

    // a list that still slides into place does not scroll the page
    list.style.transitionDuration = '1min'
    await open()
    await waitFor(() => expect(list.getAnimations()).toHaveLength(1))
    await press('{ArrowUp}')
    await expectInSight('Option 200')
    await expect(globalThis.scrollY).toBe(0)
    list.style.transitionDuration = ''
    list.getAnimations().forEach(animation => animation.finish())
    await waitFor(() =>
        expect(element.querySelector('[class*="enter-active"]')).toBeNull(),
    )
    await expect(element).toHaveNoViolations()

    await pressTimes('{ArrowDown}', 2)
    await expectInSight('Option 1')
    await pressTimes('{ArrowDown}', 30)
    await expectInSight('Option 31')
    await pressTimes('{ArrowUp}', 20)
    await expectInSight('Option 11')

    await pressTimes('{ArrowDown}', 20)
    await press('{Enter}')
    await waitFor(() => expect(list).not.toBeVisible())
    await open()
    await sleep(200)
    await expect(list.scrollTop).toBe(0)

    list.scrollTop = 1000
    await press('{Enter}')
    await expectInSight('Option 1')
}

/**
 * The first option that takes the focus is in sight from the first opening, and
 * once the list opens again with less room.
 */
export async function autofocusPastDisabledTest({ canvasElement }: PlayAttributes) {
    const element = await within(canvasElement).findByTestId('element')
    const combobox = element.querySelector('[role="combobox"]') as HTMLElement
    const list = element.querySelector('.vv-dropdown__list') as HTMLElement

    const open = async () => {
        await userEvent.click(combobox)
        await waitFor(() => {
            expect(list.scrollHeight).toBeGreaterThan(list.clientHeight + 1000)
            expect(element.querySelector('[class*="enter-active"]')).toBeNull()
        })
    }

    await open()
    await expectFocusInSight(list, 'Option 51')
    await expect(element).toHaveNoViolations()

    const { clientHeight } = list
    await press('{Escape}')
    await waitFor(() => expect(list).not.toBeVisible())
    element.style.marginTop = '200px'
    await open()
    await expect(list.clientHeight).toBeLessThan(clientHeight)
    await expectFocusInSight(list, 'Option 51')
}

/**
 * Enter in the search goes to the first option that takes the focus, past more
 * disabled ones than the list shows, wherever the list is scrolled to and
 * whatever its `scale`, as in a dialog that opens.
 */
export async function enterPastDisabledTest({ canvasElement }: PlayAttributes) {
    const element = await within(canvasElement).findByTestId('element')
    const combobox = element.querySelector('[role="combobox"]') as HTMLElement
    const list = element.querySelector('.vv-dropdown__list') as HTMLElement
    const search = () =>
        element.querySelector('input[type="search"]') as HTMLInputElement

    await userEvent.click(combobox)
    await waitFor(() => {
        expect(search()).toHaveFocus()
        expect(list.scrollHeight).toBeGreaterThan(list.clientHeight + 1000)
        expect(element.querySelector('[class*="enter-active"]')).toBeNull()
    })
    await expect(element).toHaveNoViolations()
    await press('{Enter}')
    await expectFocusInSight(list, 'Option 51')

    for (const scale of ['', '0.5']) {
        list.style.scale = scale
        list.scrollTop = list.scrollHeight
        search().focus()
        await press('{Enter}')
        await expectFocusInSight(list, 'Option 51')
    }
}

/** A press on the dropdown that covers the page, around its list, closes it. */
export async function pressOnMobileBackdropTest({ canvasElement }: PlayAttributes) {
    const element = await within(canvasElement).findByTestId('element')
    const combobox = element.querySelector('[role="combobox"]') as HTMLElement
    const dropdown = element.querySelector('.vv-dropdown') as HTMLElement

    await userEvent.click(combobox)
    // the button a dropdown that covers the page gets
    await within(dropdown).findByRole('button', { name: 'Close' })
    await sleep(200)
    await expect(dropdown.offsetWidth).toBe(document.documentElement.clientWidth)
    await expect(element).toHaveNoViolations()
    await userEvent.pointer({ keys: '[MouseLeft]', target: dropdown })
    await waitFor(() =>
        expect(combobox).toHaveAttribute('aria-expanded', 'false'),
    )
}

/**
 * Moves a finger on `target` to each of the `distances` in turn, in pixels above
 * where it touched, lifts it, and tells whether the last move may scroll. A plain
 * event: Firefox and Safari on a computer have no `TouchEvent`. A touch that
 * scrolls ends with a `pointercancel`, one held back with a `pointerup` alone,
 * as neither sends the events of the mouse.
 */
function swipeUp(target: Element, ...distances: number[]) {
    fireEvent.pointerDown(target, { pointerType: 'touch' })
    const touchAt = (type: string, clientY: number) =>
        target.dispatchEvent(
            Object.assign(new Event(type, { bubbles: true, cancelable: true }), {
                touches: [{ clientX: 0, clientY }],
            }),
        )
    touchAt('touchstart', 200)
    const mayScroll = distances.map(distance => touchAt('touchmove', 200 - distance)).at(-1)
    fireEvent[mayScroll ? 'pointerCancel' : 'pointerUp'](target, { pointerType: 'touch' })
    return mayScroll
}

/**
 * On a phone the list that covers the page ends above the on-screen keyboard,
 * keeps its scroll as the keyboard moves, and a finger that moves on it does not
 * scroll the page behind. "Done" on the keyboard takes the focus out of the
 * search, to nothing: the list stays open, with the focus in the field, after a
 * finger that scrolled nothing too. A press on the backdrop still closes it, and
 * takes the focus away.
 */
export async function onScreenKeyboardTest({ canvasElement }: PlayAttributes) {
    const element = await within(canvasElement).findByTestId('element')
    const combobox = element.querySelector('[role="combobox"]') as HTMLElement
    const dropdown = element.querySelector('.vv-dropdown') as HTMLElement
    const list = element.querySelector('.vv-dropdown__list') as HTMLElement
    const search = () =>
        element.querySelector('input[type="search"]') as HTMLElement
    const bottomOf = (target: Element) => target.getBoundingClientRect().bottom
    const pageHeight = document.documentElement.clientHeight

    await userEvent.click(combobox)
    await waitFor(() => expect(search()).toHaveFocus())
    const close = await within(dropdown).findByRole('button', { name: 'Close' })
    // the list has slid into place
    await sleep(500)
    await expect(bottomOf(dropdown)).toBe(pageHeight)

    let hideKeyboard = showOnScreenKeyboard(300)
    try {
        await sleep(300)
        await expect(bottomOf(dropdown)).toBeLessThanOrEqual(300)
        await expect(bottomOf(close)).toBeLessThanOrEqual(300)
        await expect(element).toHaveNoViolations()
        list.scrollTo({ top: list.scrollHeight, behavior: 'instant' })
        const { scrollTop } = list
        await expect(scrollTop).toBeGreaterThan(0)
        window.visualViewport?.dispatchEvent(new Event('scroll'))
        await sleep(100)
        await expect(list.scrollTop).toBe(scrollTop)
        await expect(bottomOf(list.lastElementChild as Element)).toBeLessThanOrEqual(300)
        await expect(swipeUp(list.lastElementChild as Element, 50)).toBe(false)
        await expect(swipeUp(list.lastElementChild as Element, -50)).toBe(true)
        // the finger turns back
        await expect(swipeUp(list.lastElementChild as Element, 50, 40)).toBe(true)
        await expect(swipeUp(search(), -50)).toBe(false)

        // the last finger found the list at its end, and scrolled nothing
        search().blur()
        await sleep(100)
        await expect(combobox).toHaveAttribute('aria-expanded', 'true')
        await expect(combobox).toHaveFocus()
        hideKeyboard()
        await sleep(300)
        await expect(bottomOf(dropdown)).toBe(pageHeight)
        await expect(swipeUp(search(), 50)).toBe(true)

        // the page had moved up already, for a field the keyboard covered
        await userEvent.click(search())
        hideKeyboard = showOnScreenKeyboard(300, 100)
        await sleep(300)
        await expect(dropdown.getBoundingClientRect().top).toBe(100)
        await expect(bottomOf(dropdown)).toBeLessThanOrEqual(400)
        await userEvent.pointer({ keys: '[MouseLeft]', target: dropdown })
        await waitFor(() =>
            expect(combobox).toHaveAttribute('aria-expanded', 'false'),
        )
        await expect(combobox).not.toHaveFocus()
    } finally {
        hideKeyboard()
    }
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

// The classes of the direct children of an element, in order
function childClasses(element: Element | null | undefined) {
    return [...(element?.children ?? [])].map(child => child.className)
}

function itemOptionsElements(canvasElement: HTMLElement) {
    const canvas = within(canvasElement)
    const element = canvas.getByTestId('element')
    return {
        element,
        value: canvas.getByTestId('value'),
        combobox: element.querySelector('[role="combobox"]') as HTMLElement,
        search: () =>
            element.querySelector<HTMLInputElement>('input[type="search"]'),
        options: () => [
            ...element.querySelectorAll<HTMLElement>('[role="option"]'),
        ],
    }
}

/**
 * Each option is drawn with its tile, its label and its description, the
 * search finds the description too, without accents and case, and the closed
 * field repeats the chosen option on one line.
 */
export async function itemOptionsTest({ canvasElement }: PlayAttributes) {
    await within(canvasElement).findByTestId('element')
    const { element, value, combobox, search, options }
        = itemOptionsElements(canvasElement)

    await userEvent.click(combobox)
    await waitFor(() => expect(search()).toHaveFocus())
    const [mario, nicolo] = options()
    await expect(mario).toHaveTextContent('Mario Rossi')
    await expect(mario).toHaveTextContent('mario.rossi@example.com')
    // the anatomy the style draws: the tile, the content, then the hint
    await expect(childClasses(mario)).toEqual([
        'vv-dropdown-option__media',
        'vv-dropdown-option__content',
        'vv-dropdown-option__hint',
    ])
    await expect(
        childClasses(mario.querySelector('.vv-dropdown-option__content')),
    ).toEqual(['vv-dropdown-option__title', 'vv-dropdown-option__description'])
    // the initials without a photo, hidden: the label says the same
    const tile = mario.querySelector('.vv-avatar')
    await expect(tile).toHaveTextContent('MR')
    await expect(tile).toHaveAttribute('aria-hidden', 'true')
    await expect(nicolo.querySelector('.vv-avatar img')).not.toBeNull()
    await inBothThemes(() => expect(element).toHaveNoViolations())

    // the description, whatever the case
    await userEvent.keyboard('EXAMPLE.ORG')
    await waitFor(() => expect(options()).toHaveLength(1))
    await expect(options()[0]).toHaveTextContent('Élodie Durand')

    // the label, whatever the accents: "nicolo b" is in neither as written
    await userEvent.clear(search() as HTMLInputElement)
    await userEvent.keyboard('nicolo b')
    await waitFor(() => expect(options()).toHaveLength(1))
    await expect(options()[0]).toHaveTextContent('Nicolò Bianchi')

    await userEvent.clear(search() as HTMLInputElement)
    await userEvent.keyboard('rossi')
    await waitFor(() => expect(options()).toHaveLength(1))
    await userEvent.click(options()[0])
    await waitFor(() => expect(value).toHaveTextContent('u1'))
    await expect(combobox).toHaveTextContent('Mario Rossi')
    await expect(combobox).toHaveTextContent('mario.rossi@example.com')
    await expect(combobox.querySelector('.vv-avatar')).toHaveTextContent('MR')
    await expect(combobox.querySelector('.vv-avatar')).toHaveClass([
        'vv-avatar--surface',
        'vv-avatar--sm',
    ])
    await expect(
        childClasses(combobox.querySelector('.vv-select__value')),
    ).toEqual([
        'vv-select__value-media',
        'vv-select__value-title',
        'vv-select__value-description',
    ])
    await sleep()
    await inBothThemes(() => expect(element).toHaveNoViolations())
}

/**
 * With `badges` each badge gets the tile of its option before the label.
 */
export async function itemOptionsBadgesTest({ canvasElement }: PlayAttributes) {
    await within(canvasElement).findByTestId('element')
    const { element, value, combobox, options }
        = itemOptionsElements(canvasElement)

    await userEvent.click(combobox)
    await waitFor(() => expect(options().length).toBeGreaterThan(1))
    await userEvent.click(options()[0])
    await userEvent.click(options()[1])
    await waitFor(() =>
        expect(JSON.parse(value.textContent ?? '')).toEqual(['u1', 'u2']),
    )

    const badges = [...element.querySelectorAll('.vv-select__badge')]
    await expect(badges).toHaveLength(2)
    await expect(badges[0]).toHaveTextContent('Mario Rossi')
    await expect(badges[0].firstElementChild).toHaveClass(
        'vv-select__badge-media',
    )
    await expect(badges[0].querySelector('.vv-avatar')).toHaveTextContent('MR')
    await expect(badges[1]).toHaveTextContent('Nicolò Bianchi')
    await expect(badges[1].querySelector('.vv-avatar img')).not.toBeNull()
    await inBothThemes(() => expect(element).toHaveNoViolations())
}

/**
 * `iconKey` draws the icon on the tile of an option that has one, and the
 * other options keep their photo or their initials.
 */
export async function itemOptionsIconTest({ canvasElement }: PlayAttributes) {
    await within(canvasElement).findByTestId('element')
    const { element, value, combobox, options }
        = itemOptionsElements(canvasElement)

    await userEvent.click(combobox)
    await waitFor(() => expect(options()).toHaveLength(3))
    const [all, sales, support] = options()
    await expect(all.querySelector('.vv-avatar .vv-icon')).not.toBeNull()
    await expect(all).toHaveTextContent('Every agent of the organization')
    await expect(sales.querySelector('.vv-avatar')).toHaveTextContent('SA')
    await expect(support.querySelector('.vv-avatar img')).not.toBeNull()
    await inBothThemes(() => expect(element).toHaveNoViolations())

    await userEvent.click(all)
    await waitFor(() => expect(value).toHaveTextContent('all'))
    await expect(combobox.querySelector('.vv-avatar .vv-icon')).not.toBeNull()
    await expect(combobox).toHaveTextContent('All agents')
    await sleep()
    await inBothThemes(() => expect(element).toHaveNoViolations())
}

/**
 * Under `quiet` the style draws a check on the chosen option alone, as a mask
 * over the colour of its text, on a plain list and on one drawn as items.
 */
export async function quietTest({ canvasElement }: PlayAttributes) {
    const canvas = within(canvasElement)
    for (const testId of ['plain', 'items']) {
        const element = await canvas.findByTestId(testId)
        const combobox = element.querySelector('[role="combobox"]') as HTMLElement
        await expect(element.querySelector('.vv-dropdown')).toHaveClass(
            'vv-dropdown--quiet',
        )

        await userEvent.click(combobox)
        const options = await waitFor(() => {
            const found = [
                ...element.querySelectorAll<HTMLElement>('[role="option"]'),
            ]
            expect(found[0]).toBeVisible()
            return found
        })
        const chosen = options.find(
            option => option.getAttribute('aria-selected') === 'true',
        ) as HTMLElement
        const other = options.find(option => option !== chosen) as HTMLElement
        await expect(getComputedStyle(chosen, '::after').maskImage).not.toBe(
            'none',
        )
        await expect(getComputedStyle(other, '::after').maskImage).toBe('none')
        await inBothThemes(() => expect(element).toHaveNoViolations())

        await userEvent.click(combobox)
        await waitFor(() =>
            expect(combobox).toHaveAttribute('aria-expanded', 'false'),
        )
    }
}

// What the browser fires when a pointer enters an element: the pointer events,
// then the compatibility `mouseenter`, which a tap on touch fires as well. A
// list that scrolls under a still mouse enters an element with no `movementX`
function pointerEnter(
    element: HTMLElement,
    pointerType: 'mouse' | 'touch',
    movementX = 1,
) {
    element.dispatchEvent(new PointerEvent('pointerenter', { pointerType }))
    element.dispatchEvent(
        new PointerEvent('pointermove', { pointerType, movementX }),
    )
    element.dispatchEvent(new MouseEvent('mouseenter'))
}

/**
 * `focusOnHover` moves the focus to an option under a mouse, and not under a
 * finger: a tap fires `mouseenter` before the click, and the focus moved there
 * by script after typing in the search showed the ring of the keyboard. Nor
 * under a still mouse, which the options move under as the list scrolls.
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

    pointerEnter(first, 'mouse', 0)
    await sleep(100)
    await expect(search()).toHaveFocus()

    pointerEnter(second, 'mouse')
    await sleep(100)
    await expect(second).toHaveFocus()

    // a field in an option keeps the focus while the mouse moves over them
    const field = document.createElement('input')
    first.append(field)
    field.focus()
    pointerEnter(first, 'mouse')
    await sleep(100)
    await expect(field).toHaveFocus()
    field.remove()

    await inBothThemes(() => expect(element).toHaveNoViolations())
}

/**
 * The clear action goes with the value, and leaves no room beside the field. The
 * focus on it goes to the field, where the list stays closed with `autoOpen`.
 */
export async function clearActionTest({ canvasElement }: PlayAttributes) {
    const canvas = within(canvasElement)
    const element = await canvas.findByTestId('element')
    const combobox = element.querySelector('[role="combobox"]') as HTMLElement
    const wrapper = element.querySelector('.vv-select__wrapper') as HTMLElement
    const action = () =>
        element.querySelector<HTMLElement>('.vv-select__action')
    const roomBesideField = () =>
        wrapper.getBoundingClientRect().right
        - combobox.getBoundingClientRect().right

    await expect(action()).toBeEnabled()
    await expect(roomBesideField()).toBeGreaterThan(10)

    await userEvent.click(action() as HTMLElement)
    await waitFor(() => expect(action()).toBeNull())
    await expect(canvas.getByTestId('value')).toHaveTextContent('')
    await expect(roomBesideField()).toBeLessThan(2)
    await expect(combobox).toHaveFocus()
    await sleep(100)
    await expect(combobox).toHaveAttribute('aria-expanded', 'false')

    await inBothThemes(() => expect(element).toHaveNoViolations())
}

/**
 * With the list open the focus stays in the search, so the list stays open and
 * what is typed next filters it.
 */
export async function clearActionInOpenListTest({ canvasElement }: PlayAttributes) {
    const canvas = within(canvasElement)
    const element = await canvas.findByTestId('element')
    const combobox = element.querySelector('[role="combobox"]') as HTMLElement
    const search = () =>
        element.querySelector<HTMLInputElement>('input[type="search"]')
    const options = () => element.querySelectorAll('[role="option"]')

    await userEvent.click(combobox)
    await waitFor(() => expect(search()).toHaveFocus())
    await userEvent.keyboard('Opti')

    await userEvent.click(
        element.querySelector('.vv-select__action') as HTMLElement,
    )
    await sleep(100)
    await expect(canvas.getByTestId('value')).toHaveTextContent('')
    await expect(search()).toHaveValue('')
    await expect(search()).toHaveFocus()
    await expect(combobox).toHaveAttribute('aria-expanded', 'true')

    // from an option the focus goes to the search
    await userEvent.click(options()[2])
    await waitFor(() => expect(combobox).toHaveAttribute('aria-expanded', 'false'))
    await userEvent.click(combobox)
    await waitFor(() => expect(search()).toHaveFocus())
    await userEvent.keyboard('{ArrowDown}{ArrowDown}')
    await waitFor(() => expect(search()).not.toHaveFocus())
    await userEvent.click(
        element.querySelector('.vv-select__action') as HTMLElement,
    )
    await expect(search()).toHaveFocus()

    await userEvent.keyboard('Option 12')
    await waitFor(() => expect(options()).toHaveLength(1))

    await inBothThemes(() => expect(element).toHaveNoViolations())
}

/**
 * The focus on the option of a value that is not among the options goes to the
 * first one, where the arrows go on.
 */
export async function clearActionOnUnlistedOptionTest({ canvasElement }: PlayAttributes) {
    const canvas = within(canvasElement)
    const element = await canvas.findByTestId('element')
    const combobox = element.querySelector('[role="combobox"]') as HTMLElement
    const options = () => [
        ...element.querySelectorAll<HTMLElement>('[role="option"]'),
    ]

    await userEvent.click(combobox)
    await waitFor(() => expect(options()[0]).toHaveFocus())
    await expect(options()).toHaveLength(3)
    options()[2].focus()

    await userEvent.click(
        element.querySelector('.vv-select__action') as HTMLElement,
    )
    await waitFor(() => expect(options()).toHaveLength(2))
    await waitFor(() => expect(options()[0]).toHaveFocus())
    await userEvent.keyboard('{ArrowDown}')
    await waitFor(() => expect(options()[1]).toHaveFocus())
    await expect(combobox).toHaveAttribute('aria-expanded', 'true')

    // on an option that stays, so does the focus
    options()[1].click()
    await waitFor(() => expect(combobox).toHaveAttribute('aria-expanded', 'false'))
    await userEvent.click(combobox)
    await waitFor(() => expect(options()[0]).toHaveFocus())
    options()[1].focus()
    await userEvent.click(
        element.querySelector('.vv-select__action') as HTMLElement,
    )
    await sleep(100)
    await expect(options()[1]).toHaveFocus()

    await inBothThemes(() => expect(element).toHaveNoViolations())
}

/**
 * The focus an application moves on `clear` is not taken back to the list.
 */
export async function clearActionListenerTest({ canvasElement }: PlayAttributes) {
    const canvas = within(canvasElement)
    const element = await canvas.findByTestId('element')
    const combobox = element.querySelector('[role="combobox"]') as HTMLElement
    const options = () => [
        ...element.querySelectorAll<HTMLElement>('[role="option"]'),
    ]

    await userEvent.click(combobox)
    await waitFor(() => expect(options()[0]).toHaveFocus())
    options()[2].focus()
    await userEvent.click(
        element.querySelector('.vv-select__action') as HTMLElement,
    )
    await waitFor(() => expect(options()).toHaveLength(2))
    await sleep(100)
    await expect(canvas.getByTestId('next')).toHaveFocus()

    await inBothThemes(() => expect(element).toHaveNoViolations())
}

/**
 * The clear action empties a search the consumer holds, and tells it through
 * the deprecated `change:search` as well as `update:search`.
 */
export async function clearSearchTest({ canvasElement }: PlayAttributes) {
    const canvas = within(canvasElement)
    const element = await canvas.findByTestId('element')
    const combobox = element.querySelector('[role="combobox"]') as HTMLElement
    const search = () =>
        element.querySelector<HTMLInputElement>('input[type="search"]')

    await userEvent.click(combobox)
    await waitFor(() => expect(search()).toHaveFocus())
    await userEvent.keyboard('Opti')
    await sleep(500)
    await expect(canvas.getByTestId('search')).toHaveTextContent('Opti')
    await expect(canvas.getByTestId('changes')).toHaveTextContent('Opti')
    await userEvent.click(combobox)
    await waitFor(() =>
        expect(combobox).toHaveAttribute('aria-expanded', 'false'),
    )

    await userEvent.click(
        element.querySelector('.vv-select__action') as HTMLElement,
    )
    await sleep(500)
    await expect(canvas.getByTestId('value')).toHaveTextContent('')
    await expect(canvas.getByTestId('search')).toHaveTextContent('')
    await expect(canvas.getByTestId('changes')).toHaveTextContent('Opti|')

    await inBothThemes(() => expect(element).toHaveNoViolations())
}

/**
 * The search folds the case by the rules of no locale. The browser of the
 * tests runs in English, so the default locale of `toLocaleLowerCase` is made
 * Turkish here, where "I" lowers to a dotless "ı": the filter that stripped the
 * accents and then lowered the case by that locale missed "İpek" for "ipek",
 * and "ÉLODIE" for "elodie".
 */
export async function searchInTurkishLocaleTest({ canvasElement }: PlayAttributes) {
    const element = await within(canvasElement).findByTestId('element')
    const combobox = element.querySelector('[role="combobox"]') as HTMLElement
    const search = () =>
        element.querySelector<HTMLInputElement>('input[type="search"]')
    const options = () => [
        ...element.querySelectorAll<HTMLElement>('[role="option"]'),
    ]

    const toLocaleLowerCase = String.prototype.toLocaleLowerCase
    // eslint-disable-next-line no-extend-native
    String.prototype.toLocaleLowerCase = function (locales?: Intl.LocalesArgument) {
        return toLocaleLowerCase.call(this, locales ?? 'tr')
    }
    try {
        await userEvent.click(combobox)
        await waitFor(() => expect(search()).toHaveFocus())
        await userEvent.keyboard('ipek')
        await waitFor(() => expect(options()).toHaveLength(1))
        await expect(options()[0]).toHaveTextContent('İpek Yılmaz')

        await userEvent.clear(search() as HTMLInputElement)
        await userEvent.keyboard('elodie')
        await waitFor(() => expect(options()).toHaveLength(1))
        await expect(options()[0]).toHaveTextContent('ÉLODIE DURAND')
    } finally {
        // eslint-disable-next-line no-extend-native
        String.prototype.toLocaleLowerCase = toLocaleLowerCase
    }

    await inBothThemes(() => expect(element).toHaveNoViolations())
}

/**
 * A search cleared and typed again within the delay reaches the model: the
 * debounced text took the same value as before the clear, so nothing synced it,
 * and the consumer kept the empty search while the field showed the text.
 */
export async function clearAndRetypeTest({ canvasElement }: PlayAttributes) {
    const canvas = within(canvasElement)
    const element = await canvas.findByTestId('element')
    const combobox = element.querySelector('[role="combobox"]') as HTMLElement
    const search = () =>
        element.querySelector<HTMLInputElement>('input[type="search"]')

    await userEvent.click(combobox)
    await waitFor(() => expect(search()).toHaveFocus())
    await userEvent.keyboard('Opti')
    await sleep(500)
    await expect(canvas.getByTestId('search')).toHaveTextContent('Opti')

    await userEvent.click(
        element.querySelector('.vv-select__action') as HTMLElement,
    )
    search()?.focus()
    await userEvent.keyboard('Opti')
    await sleep(500)
    await expect(search()).toHaveValue('Opti')
    await expect(canvas.getByTestId('search')).toHaveTextContent('Opti')
    await expect(canvas.getByTestId('changes')).toHaveTextContent('Opti||Opti')
}

/**
 * In a dialog that opens with its focus on an `autoOpen` combobox, one key
 * opens both, and Back on Android closes the list alone: the focus goes back
 * to the field and the list stays closed. Closed by a choice, the list leaves
 * the next Back to the dialog.
 */
export function closeRequestInDialogTest(keepOpen: boolean) {
    return async ({ canvasElement }: PlayAttributes) => {
        const canvas = within(canvasElement)
        const button = await canvas.findByTestId('button')
        if (!hasBrowserKeys) {
            return
        }
        const dialog = canvas.getByTestId('dialog') as HTMLDialogElement
        const element = within(dialog).getByTestId('element')
        const combobox = element.querySelector('[role="combobox"]') as HTMLElement
        const expectList = (expanded: boolean) =>
            waitFor(() =>
                expect(combobox).toHaveAttribute('aria-expanded', `${expanded}`),
            )

        button.focus()
        await press('{Enter}')
        await waitFor(() => expect(dialog).toHaveProperty('open', true))
        await expectList(true)
        await waitFor(() =>
            expect(element.querySelector('.vv-dropdown')).toContainElement(
                document.activeElement as HTMLElement,
            ),
        )
        await expect(element).toHaveNoViolations()

        await requestClose()
        await expectList(false)
        await sleep(500)
        await expectList(false)
        await expect(combobox).toHaveFocus()
        await expect(dialog).toHaveProperty('open', true)
        if (keepOpen) {
            return
        }

        await userEvent.click(combobox)
        await expectList(true)
        await userEvent.click(
            element.querySelector('[role="option"]') as HTMLElement,
        )
        await expectList(false)
        await requestClose()
        await waitFor(() => expect(dialog).toHaveProperty('open', false))
    }
}
