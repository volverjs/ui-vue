import type { PlayAttributes } from '@/test/types'
import { fireEvent, userEvent, waitFor, within } from 'storybook/test'
import { expect } from '@/test/expect'
import { hasBrowserKeys, press, requestClose, tab } from '@/test/keyboard'
import { showOnScreenKeyboard } from '@/test/onScreenKeyboard'
import { sleep } from '@/test/sleep'

export async function defaultTest({ canvasElement }: PlayAttributes) {
    const wrapper = await within(canvasElement).findByTestId('wrapper')
    const trigger = await within(canvasElement).findByTestId('trigger')

    await expect(trigger).toBeClicked()
    await sleep(100)
    const dropdown = wrapper.getElementsByClassName('vv-dropdown')[0]
    await expect(dropdown).toBeDefined()

    // check accessibility
    await expect(dropdown).toHaveNoViolations()
}

export async function gridRoleTest({ canvasElement }: PlayAttributes) {
    const canvas = within(canvasElement)
    const trigger = await canvas.findByTestId('trigger')
    await expect(trigger).toHaveAttribute('aria-haspopup', 'grid')

    await userEvent.click(trigger)
    const pin = await canvas.findByRole('button', { name: 'Pin' })
    // the trigger of a menu in the row is a button too
    await expect(canvas.getByRole('button', { name: 'More' })).toBeVisible()
    await expect(canvasElement).toHaveNoViolations()
    await userEvent.click(pin)
    await sleep(500)
    await expect(pin).toBeVisible()

    await userEvent.click(canvas.getByTestId('menu'))
    await expect(await canvas.findByRole('menuitem', { name: 'Pin' })).toBe(pin)
    await expect(trigger).toHaveAttribute('aria-haspopup', 'true')
    await expect(canvas.getByRole('menuitem', { name: 'More' })).toBeVisible()
    await expect(canvasElement).toHaveNoViolations()
    await userEvent.click(pin)
    await waitFor(() => expect(pin).not.toBeVisible())
}

function getDropdown(wrapper: HTMLElement) {
    return wrapper.getElementsByClassName('vv-dropdown')[0]
}

/**
 * The dropdown is in the top layer: it is positioned against the viewport, it
 * overlaps a bar that declares a higher z-index in an outer stacking context,
 * and it is painted above it anyway
 */
async function expectAboveTheBar(
    canvasElement: HTMLElement,
    dropdown: Element,
) {
    await expect(dropdown.matches(':popover-open')).toBe(true)
    await expect(globalThis.getComputedStyle(dropdown).position).toBe('fixed')

    const bar = await within(canvasElement).findByTestId('bar')
    const barRect = bar.getBoundingClientRect()
    const dropdownRect = dropdown.getBoundingClientRect()
    await expect(dropdownRect.top).toBeLessThan(barRect.bottom)
    await expect(dropdownRect.bottom).toBeGreaterThan(barRect.top)

    const overlapY
        = (Math.max(dropdownRect.top, barRect.top)
            + Math.min(dropdownRect.bottom, barRect.bottom)) / 2
    await expect(
        document
            .elementFromPoint(dropdownRect.left + 4, overlapY)
            ?.closest('.vv-dropdown'),
    ).toBe(dropdown)
}

export async function idClearedTest({ canvasElement }: PlayAttributes) {
    const canvas = within(canvasElement)
    const trigger = await canvas.findByTestId('trigger')
    const list = () =>
        canvasElement.getElementsByClassName(
            'vv-dropdown__list',
        )[0] as HTMLElement
    expect(list().id).toBe('menu')
    expect(trigger.getAttribute('aria-controls')).toBe('menu')

    // without an id the dropdown falls back to one of its own
    expect(await canvas.findByTestId('clear')).toBeClicked()
    await sleep()
    expect(list().id).not.toBe('')
    expect(trigger.getAttribute('aria-controls')).toBe(list().id)
}

export async function topLayerTest({ canvasElement }: PlayAttributes) {
    const wrapper = await within(canvasElement).findByTestId('wrapper')
    const trigger = await within(canvasElement).findByTestId('trigger')
    const dropdown = getDropdown(wrapper)

    await expect(dropdown).toBeDefined()
    // "manual" popover: no light dismiss, the component keeps its own click
    // outside handling
    await expect(dropdown.getAttribute('popover')).toBe('manual')
    await expect(dropdown.matches(':popover-open')).toBe(false)

    await expect(trigger).toBeClicked()
    await sleep(100)

    await expectAboveTheBar(canvasElement, dropdown)
    await expect(dropdown).toHaveNoViolations()
}

export async function topLayerExpandedOnMountTest({
    canvasElement,
}: PlayAttributes) {
    const wrapper = await within(canvasElement).findByTestId('wrapper')

    // wait for the first placement computed by floating-ui
    await sleep(100)

    // expanded through the model, so the promotion happens on mount without any
    // interaction
    await expectAboveTheBar(canvasElement, getDropdown(wrapper))
}

function getList(dropdown: Element) {
    return dropdown.getElementsByClassName('vv-dropdown__list')[0] as HTMLElement
}

/**
 * The list scrolls inside the dropdown, so a dropdown capped below the height
 * of its items shows on the list: the dropdown itself never overflows
 */
async function expectNotSquashed(dropdown: Element) {
    const list = getList(dropdown)
    await expect(list.scrollHeight).toBeLessThanOrEqual(list.clientHeight + 1)
}

async function expectAbove(dropdown: Element, trigger: Element) {
    await expect(dropdown.getBoundingClientRect().bottom).toBeLessThanOrEqual(
        trigger.getBoundingClientRect().top + 0.5,
    )
}

async function expectBelow(dropdown: Element, trigger: Element) {
    await expect(dropdown.getBoundingClientRect().top).toBeGreaterThanOrEqual(
        trigger.getBoundingClientRect().bottom - 0.5,
    )
}

export async function flipNearViewportBottomTest({
    canvasElement,
}: PlayAttributes) {
    const canvas = within(canvasElement)
    const trigger = await canvas.findByTestId('trigger')
    const dropdown = getDropdown(await canvas.findByTestId('wrapper'))

    // let floating-ui place the collapsed dropdown first: measured 0px tall,
    // "size" used to cap the next opening to the room left below the trigger
    await sleep(200)
    await userEvent.click(trigger)

    // the dropdown moves above the trigger and is not squashed
    await waitFor(() => expectAbove(dropdown, trigger))
    await expectNotSquashed(dropdown)
    await expect(dropdown).toHaveNoViolations()
}

/**
 * A list too long for either side stays below the trigger while a few items
 * fit there, and goes above, where there is more room, when they do not.
 */
export async function longListNearViewportBottomTest({
    canvasElement,
}: PlayAttributes) {
    const canvas = within(canvasElement)
    const wrapper = await canvas.findByTestId('wrapper')
    const trigger = await canvas.findByTestId('trigger')
    const dropdown = getDropdown(wrapper) as HTMLElement
    const list = getList(dropdown)

    await userEvent.click(trigger)
    await waitFor(() => expectAbove(dropdown, trigger))
    await expect(list.clientHeight).toBeGreaterThan(200)
    await expect(list.scrollHeight).toBeGreaterThan(list.clientHeight + 1)
    await expect(dropdown).toHaveNoViolations()
    await userEvent.click(trigger)
    await waitFor(() => expect(dropdown).not.toBeVisible())

    wrapper.style.bottom = '200px'
    await userEvent.click(trigger)
    await waitFor(() => expectBelow(dropdown, trigger))
    await expect(list.clientHeight).toBeGreaterThan(160)
}

/**
 * The on-screen keyboard covers the trigger, and most of the dropdown above it:
 * the dropdown moves up to end above the keyboard, and back with it gone.
 */
export async function onScreenKeyboardOnTriggerTest({
    canvasElement,
}: PlayAttributes) {
    const canvas = within(canvasElement)
    const wrapper = await canvas.findByTestId('wrapper')
    const trigger = await canvas.findByTestId('trigger')
    const dropdown = getDropdown(wrapper) as HTMLElement

    await userEvent.click(trigger)
    await waitFor(() => expectAbove(dropdown, trigger))
    await sleep(300)
    const sight = trigger.getBoundingClientRect().top - 100
    const hideKeyboard = showOnScreenKeyboard(sight)
    try {
        // not with `waitFor`, which reads the dropdown between its new height
        // and its new place too
        await sleep(300)
        const { top, bottom } = dropdown.getBoundingClientRect()
        await expect(bottom).toBeLessThanOrEqual(sight)
        await expect(top).toBeGreaterThanOrEqual(0)
        await expect(bottom - top).toBeGreaterThan(sight - 30)
        await expect(dropdown).toHaveNoViolations()
    } finally {
        hideKeyboard()
    }
    await sleep(300)
    await expect(dropdown.getBoundingClientRect().bottom).toBeCloseTo(
        trigger.getBoundingClientRect().top - 5,
        0,
    )
}

export async function reopenAfterResizeTest({
    canvasElement,
}: PlayAttributes) {
    const canvas = within(canvasElement)
    const container = await canvas.findByTestId('container')
    const anchor = await canvas.findByTestId('anchor')
    const trigger = await canvas.findByTestId('trigger')
    const dropdown = getDropdown(container) as HTMLElement
    const list = getList(dropdown)

    // no room for the list on either side: it opens below, capped
    await userEvent.click(trigger)
    await waitFor(() =>
        expect(list.scrollHeight).toBeGreaterThan(list.clientHeight + 1),
    )
    const capped = dropdown.offsetHeight
    const natural = capped - list.clientHeight + list.scrollHeight
    await userEvent.click(trigger)
    await waitFor(() => expect(dropdown).not.toBeVisible())

    // the container grows: room above for the whole list, and room below for
    // more than the old cap but not for the list
    container.style.height = '600px'
    const below = (capped + natural) / 2 + 10
    anchor.style.top = `${600 - trigger.offsetHeight - below}px`

    // the old cap is not measured as the height of the list
    await userEvent.click(trigger)
    await waitFor(() => expectAbove(dropdown, trigger))
    await expectNotSquashed(dropdown)
}

export async function noResizeObserverLoopTest({
    canvasElement,
}: PlayAttributes) {
    const canvas = within(canvasElement)
    const trigger = await canvas.findByTestId('trigger')
    const wrapper = await canvas.findByTestId('wrapper')
    const dropdown = getDropdown(wrapper)
    const list = getList(dropdown)

    // a list taller than the room on either side, opened three times: its cap
    // is set before the ResizeObserver reports the new size, not in reply
    const errors: string[] = []
    const onError = (event: ErrorEvent) => errors.push(event.message)
    globalThis.addEventListener('error', onError)
    // Safari measures a trigger in motion, as in a dialog that opens, anew at
    // each read: here it moves a little more at each size of the dropdown
    let shift = 0
    const motion = new ResizeObserver(() => {
        shift = Math.min(shift + 2, 60)
        // not on the trigger, whose CSS transition would delay it
        wrapper.style.marginTop = `${shift}px`
    })
    motion.observe(dropdown)
    try {
        for (let i = 0; i < 3; i++) {
            await userEvent.click(trigger)
            await waitFor(() =>
                expect(list.scrollHeight).toBeGreaterThan(list.clientHeight + 1),
            )
            await sleep(100)
            await userEvent.click(trigger)
            await waitFor(() => expect(dropdown).not.toBeVisible())
        }
    } finally {
        motion.disconnect()
        globalThis.removeEventListener('error', onError)
    }
    await expect(shift).toBeGreaterThan(2)
    await expect(errors).toEqual([])
}

export async function contentChangesWhileOpenTest({
    canvasElement,
}: PlayAttributes) {
    const canvas = within(canvasElement)
    const trigger = await canvas.findByTestId('trigger')
    const dropdown = getDropdown(await canvas.findByTestId('wrapper'))
    const list = getList(dropdown)
    const show = (count: number) =>
        userEvent.click(canvas.getByRole('button', { name: `${count} actions` }))

    // one action fits below the trigger
    await userEvent.click(trigger)
    await waitFor(() => expectBelow(dropdown, trigger))

    // ten do not: the dropdown grows to its cap and moves above
    await show(10)
    await waitFor(() => expectAbove(dropdown, trigger))
    await expectNotSquashed(dropdown)

    // forty fit on neither side: capped below, as the placement asks
    await show(40)
    await waitFor(async () => {
        await expectBelow(dropdown, trigger)
        await expect(list.scrollHeight).toBeGreaterThan(list.clientHeight + 1)
    })
    // let the ResizeObserver report the move, which places the dropdown again
    await sleep(200)

    // six fit above, while the capped dropdown keeps its size: nothing but the
    // items tells that it has to move
    await show(6)
    await waitFor(() => expectAbove(dropdown, trigger))
    await expectNotSquashed(dropdown)
}

/**
 * Opens the dropdown where its items fit, to measure them, then moves the
 * trigger so that the room below it is `extra` pixels more than their height:
 * not enough once the padding of `size` and the offset are counted
 */
export function roomBelowTest(extra: number) {
    return async ({ canvasElement }: PlayAttributes) => {
        const canvas = within(canvasElement)
        const wrapper = await canvas.findByTestId('wrapper')
        const trigger = await canvas.findByTestId('trigger')
        const dropdown = getDropdown(wrapper) as HTMLElement

        await userEvent.click(trigger)
        await waitFor(() => expectBelow(dropdown, trigger))
        await expectNotSquashed(dropdown)
        const height = dropdown.offsetHeight
        await userEvent.click(trigger)
        await waitFor(() => expect(dropdown).not.toBeVisible())

        wrapper.style.top = 'auto'
        wrapper.style.bottom = `${height + extra}px`
        await userEvent.click(trigger)
        await waitFor(() => expectAbove(dropdown, trigger))
        await expectNotSquashed(dropdown)
    }
}

export async function triggerWidthAfterResizeTest({
    canvasElement,
}: PlayAttributes) {
    const canvas = within(canvasElement)
    const sidebar = await canvas.findByTestId('sidebar')
    const trigger = await canvas.findByTestId('trigger')
    const dropdown = getDropdown(sidebar) as HTMLElement
    // as wide as the trigger and below its start, both at once: the width is
    // written within a pass, before the coordinates
    const expectPlaced = (width: number) =>
        waitFor(async () => {
            const triggerRect = trigger.getBoundingClientRect()
            const dropdownRect = dropdown.getBoundingClientRect()
            await expect(triggerRect.width).toBeCloseTo(width, 0)
            await expect(dropdownRect.width).toBeCloseTo(width, 0)
            await expect(dropdownRect.left).toBeCloseTo(triggerRect.left, 0)
            await expect(dropdownRect.top).toBeCloseTo(triggerRect.bottom, 0)
        })

    // opened with the sidebar closed, as wide as the trigger
    await userEvent.click(trigger)
    await expectPlaced(63)

    // the sidebar opens, and the click closes the dropdown
    await userEvent.click(canvas.getByTestId('sidebar-toggle'))
    await waitFor(() => expect(dropdown).not.toBeVisible())

    // opened again at the same place, since the trigger starts where it did:
    // nothing but the trigger tells that the width has changed
    await userEvent.click(trigger)
    await expectPlaced(235)

    // the trigger changes width while the dropdown is open
    sidebar.style.width = '160px'
    await expectPlaced(160)
    await expect(dropdown).toHaveNoViolations()
}

export async function contextmenuRerenderTest({ canvasElement }: PlayAttributes) {
    const canvas = within(canvasElement)
    const target = await canvas.findByTestId('target')
    const rerender = canvas.getByTestId('rerender')
    const list = () =>
        canvasElement.getElementsByClassName('vv-dropdown__list')[0] as HTMLElement

    // bound once the dropdown ref is filled: a right click opens the menu
    target.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, clientX: 20, clientY: 20 }))
    await waitFor(() => expect(list()).toBeVisible())
    await userEvent.keyboard('{Escape}')

    // count the listeners each later render of the host adds and removes
    let listeners = 0
    const add = target.addEventListener.bind(target)
    const remove = target.removeEventListener.bind(target)
    target.addEventListener = ((type: string, ...rest: [EventListener]) => {
        listeners += type === 'contextmenu' ? 1 : 0
        return add(type, ...rest)
    }) as typeof target.addEventListener
    target.removeEventListener = ((type: string, ...rest: [EventListener]) => {
        listeners -= type === 'contextmenu' ? 1 : 0
        return remove(type, ...rest)
    }) as typeof target.removeEventListener
    for (let render = 0; render < 3; render++) {
        await userEvent.click(rerender)
        await sleep()
    }

    // the same dropdown stays bound as it was: every render used to add one
    // more listener and keep the others
    await expect(rerender).toHaveTextContent('3')
    await expect(listeners).toBe(0)

    // with the dropdown removed nothing is left listening for it, and drawn
    // again it is bound once more, and only once
    const toggle = canvas.getByTestId('toggle')
    await userEvent.click(toggle)
    await waitFor(() => expect(listeners).toBe(-1))
    await userEvent.click(toggle)
    await waitFor(() => expect(listeners).toBe(0))
    target.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, clientX: 20, clientY: 20 }))
    await waitFor(() => expect(list()).toBeVisible())
}

export async function expandEventsTest({ canvasElement }: PlayAttributes) {
    const canvas = within(canvasElement)
    const trigger = await canvas.findByTestId('trigger')
    const events = await canvas.findByTestId('events')

    await userEvent.click(trigger)
    await waitFor(() =>
        expect(events).toHaveTextContent(/^beforeExpand afterExpand$/),
    )
    await userEvent.click(trigger)
    await waitFor(() =>
        expect(events).toHaveTextContent(
            /^beforeExpand afterExpand beforeCollapse afterCollapse$/,
        ),
    )
}

export async function sizeApplyTest({ canvasElement }: PlayAttributes) {
    const canvas = within(canvasElement)
    const trigger = await canvas.findByTestId('trigger')
    const room = await canvas.findByTestId('room')

    // the "apply" passed in "size" runs along with the one of the dropdown. It
    // widens the open dropdown, which is placed once more in the same pass
    await userEvent.click(trigger)
    await waitFor(() => expect(room).toHaveTextContent(/^\d+$/))
    const dropdown = canvasElement.querySelector('.vv-dropdown') as HTMLElement
    await waitFor(() => expect(dropdown.offsetWidth).toBe(320))
}

/**
 * The list is as high as the room below the trigger, and as its items once
 * `size` is off.
 */
export async function sizeOffTest({ canvasElement }: PlayAttributes) {
    const canvas = within(canvasElement)
    const dropdown = getDropdown(await canvas.findByTestId('wrapper')) as HTMLElement
    const list = getList(dropdown)

    await userEvent.click(await canvas.findByTestId('trigger'))
    await waitFor(() =>
        expect(list.scrollHeight).toBeGreaterThan(list.clientHeight + 1),
    )
    await expect(dropdown.style.maxWidth).not.toBe('')

    // both at once: the dropdown is being placed, with `size`, as it goes off
    window.dispatchEvent(new Event('resize'))
    canvas.getByTestId('size-off').click()
    await sleep(300)
    await expect(dropdown).toBeVisible()
    await expectNotSquashed(dropdown)
    await expect(dropdown.style.maxWidth).toBe('')
    await expect(dropdown).toHaveNoViolations()
}

/**
 * `size` goes off with the on-screen keyboard open, on a dropdown that covers
 * the page: with the keyboard gone it covers the page again.
 */
export async function sizeOffOnScreenKeyboardTest({
    canvasElement,
}: PlayAttributes) {
    const canvas = within(canvasElement)
    const dropdown = getDropdown(await canvas.findByTestId('wrapper')) as HTMLElement
    const pageHeight = document.documentElement.clientHeight

    await userEvent.click(await canvas.findByTestId('trigger'))
    // the list has slid into place
    await sleep(500)
    await expect(dropdown.getBoundingClientRect().bottom).toBe(pageHeight)
    const hideKeyboard = showOnScreenKeyboard(300, 100)
    try {
        await sleep(300)
        await expect(dropdown.getBoundingClientRect().top).toBe(100)
        await expect(dropdown.getBoundingClientRect().bottom).toBeLessThanOrEqual(400)
        await userEvent.click(canvas.getByTestId('size-off'))
        await sleep(100)
    } finally {
        hideKeyboard()
    }
    await sleep(300)
    await expect(dropdown).toBeVisible()
    await expect(dropdown.getBoundingClientRect().top).toBe(0)
    await expect(dropdown.getBoundingClientRect().bottom).toBe(pageHeight)
    await expect(dropdown).toHaveNoViolations()
}

/**
 * Opened from the trigger, the first item takes the focus, the arrows move it
 * through the items and Escape closes the dropdown and gives it back to the
 * trigger. `root` holds the dropdown: the document, or the shadow root of a
 * custom element, where the focused item is the root's `activeElement` and
 * the document's is the host.
 */
async function keyboardNavigation(
    root: Document | ShadowRoot,
    scope: ParentNode,
    trigger: HTMLElement,
    axeTarget: () => Element | null,
) {
    const items = () => [
        ...scope.querySelectorAll<HTMLElement>('.vv-dropdown-action'),
    ]
    await userEvent.click(trigger)
    await waitFor(() => expect(root.activeElement).toBe(items()[0]))
    await expect(axeTarget()).toHaveNoViolations()

    await userEvent.keyboard('{ArrowDown}')
    await waitFor(() => expect(root.activeElement).toBe(items()[1]))
    await userEvent.keyboard('{ArrowDown}')
    await waitFor(() => expect(root.activeElement).toBe(items()[2]))
    await userEvent.keyboard('{ArrowUp}')
    await waitFor(() => expect(root.activeElement).toBe(items()[1]))

    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(items()[0]).not.toBeVisible())
    await waitFor(() => expect(root.activeElement).toBe(trigger))
}

export async function keyboardNavigationTest({
    canvasElement,
}: PlayAttributes) {
    const trigger = await within(canvasElement).findByTestId('trigger')
    await keyboardNavigation(document, canvasElement, trigger, () =>
        canvasElement.querySelector('.vv-dropdown'))
}

export async function shadowRootTest({ canvasElement }: PlayAttributes) {
    const host = await within(canvasElement).findByTestId('host')
    const trigger = await waitFor(() => {
        const element = host.shadowRoot?.querySelector<HTMLElement>(
            '[data-testid="trigger"]',
        )
        expect(element).toBeTruthy()
        return element as HTMLElement
    })
    const root = host.shadowRoot as ShadowRoot
    // axe runs on the host: on an element inside the shadow root it reports
    // the content as outside any landmark
    await keyboardNavigation(root, root, trigger, () => host)
}

/**
 * A reference that wraps its trigger with a hidden input before it, as a
 * form field does: Escape gives the focus to the trigger, not to the input.
 */
export async function wrapperReferenceTest({ canvasElement }: PlayAttributes) {
    const trigger = await within(canvasElement).findByTestId('trigger')
    const items = () => [
        ...canvasElement.querySelectorAll<HTMLElement>('.vv-dropdown-action'),
    ]
    await userEvent.click(trigger)
    await waitFor(() => expect(document.activeElement).toBe(items()[0]))
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(items()[0]).not.toBeVisible())
    await waitFor(() => expect(document.activeElement).toBe(trigger))
}

/**
 * Enter on the item that opens a nested dropdown opens it, the arrows there
 * move one item, Escape closes the nested dropdown alone and gives the focus
 * back to its item, and a second Escape closes the outer one and gives the
 * focus back to its trigger, whichever dropdown hears the key first.
 */
export async function nestedKeyboardTest({ canvasElement }: PlayAttributes) {
    const trigger = await within(canvasElement).findByTestId('trigger')
    const action = (label: string) =>
        [
            ...canvasElement.querySelectorAll<HTMLElement>(
                '.vv-dropdown-action',
            ),
        ].find(element => element.textContent?.trim() === label)

    await userEvent.click(trigger)
    await waitFor(() => expect(document.activeElement).toBe(action('Update')))
    await userEvent.keyboard('{ArrowDown}{ArrowDown}')
    await waitFor(() => expect(document.activeElement).toBe(action('More')))
    await userEvent.keyboard('{Enter}')
    await waitFor(() => expect(document.activeElement).toBe(action('Create')))
    await expect(canvasElement.querySelector('.vv-dropdown')).toHaveNoViolations()
    await userEvent.keyboard('{ArrowDown}')
    await sleep(100)
    await expect(document.activeElement).toBe(action('Publish'))

    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(action('Create')).not.toBeVisible())
    await waitFor(() => expect(document.activeElement).toBe(action('More')))
    await expect(action('Update')).toBeVisible()

    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(action('Update')).not.toBeVisible())
    await waitFor(() => expect(document.activeElement).toBe(trigger))
}

/**
 * Enter and Space run the focused item once: an action, a button the browser
 * activates by itself, and an option, which the dropdown clicks. The action
 * closes the dropdown and gives the focus back to the trigger; the option
 * leaves it open. `root` holds the dropdown and the counts, as in
 * `keyboardNavigation`.
 */
async function enterOnItem(root: Document | ShadowRoot, scope: ParentNode) {
    const trigger = scope.querySelector<HTMLElement>(
        '[data-testid="trigger"]',
    ) as HTMLElement
    const count = () =>
        scope.querySelector('[data-testid="count"]')?.textContent?.trim()
    const action = scope.querySelector<HTMLElement>('.vv-dropdown-action')
    const option = scope.querySelector<HTMLElement>('.vv-dropdown-option')
    await expect(count()).toBe('0 0')

    // each count after a pause, so that a second run after a render shows
    await userEvent.click(trigger)
    await waitFor(() => expect(root.activeElement).toBe(action))
    await userEvent.keyboard('{Enter}')
    await sleep(100)
    await expect(count()).toBe('1 0')
    await waitFor(() => expect(action).not.toBeVisible())
    await waitFor(() => expect(root.activeElement).toBe(trigger))

    await userEvent.click(trigger)
    await waitFor(() => expect(root.activeElement).toBe(action))
    await userEvent.keyboard(' ')
    await sleep(100)
    await expect(count()).toBe('2 0')
    await waitFor(() => expect(action).not.toBeVisible())
    await waitFor(() => expect(root.activeElement).toBe(trigger))

    // the option is focused directly, so that the arrows have no part in it
    await userEvent.click(trigger)
    await waitFor(() => expect(root.activeElement).toBe(action))
    option?.focus()
    await waitFor(() => expect(root.activeElement).toBe(option))
    await userEvent.keyboard('{Enter}')
    await sleep(100)
    await expect(count()).toBe('2 1')
    await userEvent.keyboard(' ')
    await sleep(100)
    await expect(count()).toBe('2 2')
    await expect(option).toBeVisible()
}

export async function enterOnItemTest({ canvasElement }: PlayAttributes) {
    await within(canvasElement).findByTestId('trigger')
    await enterOnItem(document, canvasElement)
}

export async function enterOnItemInShadowRootTest({
    canvasElement,
}: PlayAttributes) {
    const host = await within(canvasElement).findByTestId('host')
    await waitFor(() =>
        expect(host.shadowRoot?.querySelector('[data-testid="trigger"]')).toBeTruthy(),
    )
    const root = host.shadowRoot as ShadowRoot
    await enterOnItem(root, root)
}

/**
 * A press that takes the focus out of `item`, as the browsers do on a disabled
 * button, with no `mousedown`, or on a text. User-event does not on the first,
 * nor in a shadow root.
 */
function pressAndBlur(target: HTMLElement, item: HTMLElement) {
    target.dispatchEvent(
        new PointerEvent('pointerdown', { bubbles: true, composed: true }),
    )
    item.blur()
}

/**
 * A press on the heading of a group gives the focus back to the item, and the
 * arrows go on from there. A control in the heading takes it, or sends it out of
 * the dropdown, and a disabled one does not.
 */
export async function pressOnOptgroupTest({ canvasElement }: PlayAttributes) {
    const canvas = within(canvasElement)
    const trigger = await canvas.findByTestId('trigger')
    await userEvent.click(trigger)
    const control = canvas.getByTestId('control')
    const item = (name: string) => canvas.getByRole('menuitem', { name })
    await waitFor(() => expect(control).toHaveFocus())
    await expect(
        canvasElement.querySelector('.vv-dropdown'),
    ).toHaveNoViolations()
    await press('{ArrowDown}')
    await waitFor(() => expect(item('First')).toHaveFocus())

    await userEvent.click(canvas.getByTestId('heading'))
    await waitFor(() => expect(item('First')).toHaveFocus())
    await press('{ArrowDown}')
    await waitFor(() => expect(item('Second')).toHaveFocus())

    pressAndBlur(canvas.getByTestId('disabled'), item('Second'))
    await waitFor(() => expect(item('Second')).toHaveFocus())

    await userEvent.click(control)
    await sleep(100)
    await expect(control).toHaveFocus()

    control.addEventListener('mousedown', (e) => {
        e.preventDefault()
        trigger.focus()
    })
    await userEvent.click(control)
    await sleep(100)
    await expect(trigger).toHaveFocus()
}

/**
 * An item of the page in a `<slot>` has the focus outside the shadow root of
 * the heading, and gets it back too.
 */
export async function pressOnOptgroupInShadowRootTest({
    canvasElement,
}: PlayAttributes) {
    const host = await within(canvasElement).findByTestId('host')
    const find = (id: string) =>
        host.shadowRoot?.querySelector(`[data-testid="${id}"]`) as HTMLElement
    await waitFor(() => expect(find('trigger')).toBeTruthy())
    const slotted = within(host).getByTestId('slotted')
    await userEvent.click(find('trigger'))
    await waitFor(() => expect(slotted).toBeVisible())
    await expect(host).toHaveNoViolations()

    slotted.focus()
    await expect(slotted).toHaveFocus()
    pressAndBlur(find('heading'), slotted)
    await waitFor(() => expect(slotted).toHaveFocus())
}

/**
 * A click on an action runs it once, closes the dropdown and gives the focus
 * back to the trigger; with `keepOpen` the dropdown stays open.
 */
export function actionClickTest(keepOpen: boolean) {
    return async ({ canvasElement }: PlayAttributes) => {
        const canvas = within(canvasElement)
        const trigger = await canvas.findByTestId('trigger')
        const count = () => canvas.getByTestId('count').textContent?.trim()
        const action = () =>
            canvasElement.querySelector<HTMLElement>('.vv-dropdown-action')
        await userEvent.click(trigger)
        await waitFor(() => expect(action()).toBeVisible())
        await expect(
            canvasElement.querySelector('.vv-dropdown'),
        ).toHaveNoViolations()
        await userEvent.click(action() as HTMLElement)
        await sleep(100)
        await expect(count()).toBe('1')
        if (keepOpen) {
            await expect(action()).toBeVisible()
            return
        }
        await waitFor(() => expect(action()).not.toBeVisible())
        await waitFor(() => expect(document.activeElement).toBe(trigger))
    }
}

/**
 * No action of the menu takes `aria-pressed`, `pressed` set to `true`, to
 * `false` or not set, and the trigger takes none from the open dropdown: it
 * says it is open through `aria-expanded`. The `pressed` class still follows
 * the prop on an action and the open dropdown on the trigger.
 */
export async function actionPressedTest({ canvasElement }: PlayAttributes) {
    const trigger = await within(canvasElement).findByTestId('trigger')
    const actions = () => [
        ...canvasElement.querySelectorAll<HTMLElement>('.vv-dropdown-action'),
    ]

    await expect(trigger).toHaveAttribute('aria-expanded', 'false')
    await expect(trigger).not.toHaveAttribute('aria-pressed')

    await userEvent.click(trigger)
    await waitFor(() => expect(actions()[0]).toBeVisible())
    await expect(trigger).toHaveAttribute('aria-expanded', 'true')
    await expect(trigger).not.toHaveAttribute('aria-pressed')
    await expect(trigger).toHaveClass('pressed')

    await expect(actions()).toHaveLength(3)
    for (const action of actions()) {
        await expect(action).toHaveAttribute('role', 'menuitem')
        await expect(action).not.toHaveAttribute('aria-pressed')
    }
    await expect(actions()[0]).toHaveClass('pressed')
    await expect(actions()[1]).not.toHaveClass('pressed')
    await expect(actions()[2]).not.toHaveClass('pressed')
    await expect(
        canvasElement.querySelector('.vv-dropdown'),
    ).toHaveNoViolations()
}

/**
 * A click on the item that opens a nested dropdown opens it and leaves the
 * outer one open; a click on an item of the nested one closes both and gives
 * the focus back to the trigger.
 */
export async function nestedClickTest({ canvasElement }: PlayAttributes) {
    const trigger = await within(canvasElement).findByTestId('trigger')
    const action = (label: string) =>
        [
            ...canvasElement.querySelectorAll<HTMLElement>(
                '.vv-dropdown-action',
            ),
        ].find(element => element.textContent?.trim() === label) as HTMLElement

    await userEvent.click(trigger)
    await waitFor(() => expect(action('More')).toBeVisible())
    await userEvent.click(action('More'))
    await waitFor(() => expect(action('Create')).toBeVisible())
    await expect(action('Update')).toBeVisible()
    await expect(canvasElement.querySelector('.vv-dropdown')).toHaveNoViolations()

    await userEvent.click(action('Create'))
    await waitFor(() => expect(action('Create')).not.toBeVisible())
    await waitFor(() => expect(action('Update')).not.toBeVisible())
    await waitFor(() => expect(document.activeElement).toBe(trigger))
}

/**
 * A dropdown placed inside an item of a menu: a click on a button in its
 * `after` slot leaves the menu open, since only an item of a dropdown closes
 * it.
 */
export async function nestedInItemTest({ canvasElement }: PlayAttributes) {
    const canvas = within(canvasElement)
    const trigger = await canvas.findByTestId('trigger')
    const update = () =>
        [
            ...canvasElement.querySelectorAll<HTMLElement>(
                '.vv-dropdown-action',
            ),
        ].find(element => element.textContent?.trim() === 'Update') as HTMLElement

    await userEvent.click(trigger)
    await waitFor(() => expect(update()).toBeVisible())
    await expect(canvasElement.querySelector('.vv-dropdown')).toHaveNoViolations()
    await userEvent.click(canvas.getByTestId('nested-trigger'))
    const done = canvas.getByTestId('done')
    await waitFor(() => expect(done).toBeVisible())

    await userEvent.click(done)
    await sleep(100)
    await expect(done).toBeVisible()
    await expect(update()).toBeVisible()
}

/**
 * The trigger, the items, the button after the dropdown and the values the
 * dropdown gave its model, in `scope`.
 */
function tabOutElements(scope: ParentNode) {
    const byTestId = (id: string) =>
        scope.querySelector<HTMLElement>(`[data-testid="${id}"]`) as HTMLElement
    return {
        trigger: byTestId('trigger'),
        next: byTestId('next'),
        changes: () => byTestId('changes').textContent?.trim(),
        items: () => [
            ...scope.querySelectorAll<HTMLElement>('.vv-dropdown-action'),
        ],
    }
}

/**
 * Opens the dropdown with `Enter` on its trigger, which gives the first item
 * the focus. `root` holds the dropdown, as in `keyboardNavigation`. In
 * Storybook the keys of user-event do not reach a trigger in a closed shadow
 * root: there it is clicked.
 */
async function openWithEnter(
    root: Document | ShadowRoot,
    trigger: HTMLElement,
    first: () => HTMLElement | undefined,
) {
    trigger.focus()
    if (!hasBrowserKeys && root instanceof ShadowRoot && root.mode === 'closed') {
        trigger.click()
    } else {
        await press('{Enter}')
    }
    await waitFor(() => expect(root.activeElement).toBe(first()))
}

/**
 * `Tab` moves the focus through the items with the dropdown open, and past
 * the last one to the button after the dropdown, which closes unless
 * `keepOpen`. The focus stays on that button. With `topLayer` the dropdown is
 * open in the top layer.
 */
export function tabOutTest({ keepOpen = false, topLayer = false } = {}) {
    return async ({ canvasElement }: PlayAttributes) => {
        await within(canvasElement).findByTestId('trigger')
        const { trigger, next, changes, items } = tabOutElements(canvasElement)
        const dropdown = canvasElement.querySelector('.vv-dropdown')

        await openWithEnter(document, trigger, () => items()[0])
        await expect(dropdown).toHaveNoViolations()
        await expect(dropdown?.matches(':popover-open')).toBe(topLayer)
        await tab()
        await tab()
        await expect(document.activeElement).toBe(items()[2])
        await sleep(100)
        await expect(items()[0]).toBeVisible()

        await tab()
        await expect(document.activeElement).toBe(next)
        if (keepOpen) {
            await sleep(100)
            await expect(items()[0]).toBeVisible()
            await expect(trigger).toHaveAttribute('aria-expanded', 'true')
            return
        }
        await waitFor(() => expect(items()[0]).not.toBeVisible())
        await expect(trigger).toHaveAttribute('aria-expanded', 'false')
        await expect(changes()).toBe('true false')
        await expect(document.activeElement).toBe(next)
        await waitFor(() =>
            expect(dropdown?.matches(':popover-open')).toBe(false),
        )
    }
}

/**
 * `Shift+Tab` from the first item closes the dropdown and leaves the focus on
 * the trigger, where the browser took it.
 */
export async function shiftTabOutTest({ canvasElement }: PlayAttributes) {
    await within(canvasElement).findByTestId('trigger')
    const { trigger, changes, items } = tabOutElements(canvasElement)

    await openWithEnter(document, trigger, () => items()[0])
    await expect(
        canvasElement.querySelector('.vv-dropdown'),
    ).toHaveNoViolations()
    await tab(true)
    await expect(document.activeElement).toBe(trigger)
    await waitFor(() => expect(items()[0]).not.toBeVisible())
    await expect(trigger).toHaveAttribute('aria-expanded', 'false')
    await expect(changes()).toBe('true false')
    await expect(document.activeElement).toBe(trigger)
}

/**
 * A click on the trigger with the focus in the dropdown: the press moves the
 * focus to the trigger before the click toggles the dropdown, which closes
 * once and stays closed.
 */
export async function triggerClickWhileOpenTest({
    canvasElement,
}: PlayAttributes) {
    await within(canvasElement).findByTestId('trigger')
    const { trigger, changes, items } = tabOutElements(canvasElement)

    await openWithEnter(document, trigger, () => items()[0])
    await expect(
        canvasElement.querySelector('.vv-dropdown'),
    ).toHaveNoViolations()
    await userEvent.click(trigger)
    await sleep(100)
    await expect(changes()).toBe('true false')
    await waitFor(() => expect(items()[0]).not.toBeVisible())
    await expect(document.activeElement).toBe(trigger)
}

/**
 * The shadow root of each host of a story, a closed one too, which
 * `host.shadowRoot` does not give.
 */
export const shadowRoots = new WeakMap<Element, ShadowRoot>()

/**
 * `Tab` past the last item and `Shift+Tab` from the first one close a
 * dropdown in a shadow root, where `relatedTarget` is read in the dropdown's
 * own tree. A button of the page assigned to a `<slot>` after the items is
 * drawn inside the dropdown, which stays open while it has the focus.
 */
export async function tabOutInShadowRootTest({
    canvasElement,
}: PlayAttributes) {
    const host = await within(canvasElement).findByTestId('host')
    await waitFor(() =>
        expect(
            shadowRoots.get(host)?.querySelector('[data-testid="trigger"]'),
        ).toBeTruthy(),
    )
    const root = shadowRoots.get(host) as ShadowRoot
    const { trigger, next, changes, items } = tabOutElements(root)
    const slotted = within(host).getByTestId('slotted')

    await openWithEnter(root, trigger, () => items()[0])
    await expect(trigger).toHaveAttribute('aria-expanded', 'true')
    // axe runs on the host, as in `shadowRootTest`. It does not enter a
    // closed root, and finds there the slotted item out of its menu: there
    // the slot of the menu has to draw the button of the page instead
    if (root.mode === 'open') {
        await expect(host).toHaveNoViolations()
    } else {
        // the elements a slot draws, through a wrapper that forwards its own
        const drawn = (container: Element): Element[] =>
            [...container.querySelectorAll('slot')].flatMap((slot) => {
                const assigned = slot.assignedElements({ flatten: true })
                return [...assigned, ...assigned.flatMap(drawn)]
            })
        const menu = root.querySelector('[role="menu"]') as Element
        await expect(drawn(menu)).toContain(slotted)
    }
    await tab(false, items()[1])
    await tab(false, items()[2])
    await tab(false, slotted)
    await expect(document.activeElement).toBe(slotted)
    await sleep(100)
    await expect(items()[0]).toBeVisible()
    await tab(false, next)
    await expect(root.activeElement).toBe(next)
    await waitFor(() => expect(items()[0]).not.toBeVisible())
    await expect(root.activeElement).toBe(next)
    await expect(changes()).toBe('true false')

    await openWithEnter(root, trigger, () => items()[0])
    await tab(true, trigger)
    await expect(root.activeElement).toBe(trigger)
    await waitFor(() => expect(items()[0]).not.toBeVisible())
    await expect(root.activeElement).toBe(trigger)
    await expect(changes()).toBe('true false true false')

    if (!hasBrowserKeys) {
        return
    }
    // Back with the focus on the button of the page, as on `Esc`
    await openWithEnter(root, trigger, () => items()[0])
    slotted.focus()
    await requestClose()
    await waitFor(() => expect(items()[0]).not.toBeVisible())
    await expect(root.activeElement).toBe(trigger)
}

/**
 * In nested dropdowns `Tab` through the items of the nested one leaves both
 * open, and `Shift+Tab` from its first item back to More closes it alone,
 * since the focus is still in the outer one. `Tab` past its last item, the
 * last of the outer one too, closes both and leaves the focus on the button
 * after them.
 */
export async function nestedTabOutTest({ canvasElement }: PlayAttributes) {
    const canvas = within(canvasElement)
    const trigger = await canvas.findByTestId('trigger')
    const next = canvas.getByTestId('next')
    const action = (label: string) =>
        [
            ...canvasElement.querySelectorAll<HTMLElement>(
                '.vv-dropdown-action',
            ),
        ].find(element => element.textContent?.trim() === label) as HTMLElement

    await openWithEnter(document, trigger, () => action('Update'))
    await tab()
    await tab()
    await expect(document.activeElement).toBe(action('More'))
    await userEvent.keyboard('{Enter}')
    await waitFor(() => expect(document.activeElement).toBe(action('Create')))
    await tab()
    await expect(document.activeElement).toBe(action('Publish'))
    await sleep(100)
    await expect(action('Create')).toBeVisible()
    await expect(action('Update')).toBeVisible()
    await expect(canvasElement.querySelector('.vv-dropdown')).toHaveNoViolations()

    await tab(true)
    await tab(true)
    await expect(document.activeElement).toBe(action('More'))
    await waitFor(() => expect(action('Create')).not.toBeVisible())
    await expect(action('Update')).toBeVisible()
    await expect(document.activeElement).toBe(action('More'))

    await userEvent.keyboard('{Enter}')
    await waitFor(() => expect(document.activeElement).toBe(action('Create')))
    await tab()
    await tab()
    await expect(document.activeElement).toBe(next)
    await waitFor(() => expect(action('Publish')).not.toBeVisible())
    await waitFor(() => expect(action('Update')).not.toBeVisible())
    await expect(document.activeElement).toBe(next)
}

/**
 * A press on the backdrop closes the dropdown, unless it has `keepOpen`. One
 * on the list does not, nor one that starts on an item and ends on the
 * backdrop, as a selection of text does: the browser sends the click to the
 * dropdown, the nearest element around both.
 */
export async function pressOnMobileBackdropTest({ canvasElement, args }: PlayAttributes) {
    await within(canvasElement).findByTestId('trigger')
    const { trigger, items } = tabOutElements(canvasElement)
    const dropdown = canvasElement.querySelector('.vv-dropdown') as HTMLElement

    await userEvent.click(trigger)
    await waitFor(() => expect(items()[0]).toBeVisible())
    await expect(dropdown.offsetWidth).toBe(document.documentElement.clientWidth)
    await expect(dropdown).toHaveNoViolations()

    await userEvent.click(getList(dropdown))
    await fireEvent.pointerDown(items()[0])
    await fireEvent.click(dropdown)
    await sleep(500)
    await expect(items()[0]).toBeVisible()

    await userEvent.click(dropdown)
    if (args.keepOpen) {
        await sleep(500)
        await expect(items()[0]).toBeVisible()
        return
    }
    await waitFor(() => expect(items()[0]).not.toBeVisible())
}

/**
 * A panel with a `translate` holds a fixed dropdown inside it. Its transition
 * ends with the trigger where it was, and the dropdown stayed where the panel
 * had held it, away from the trigger.
 */
export async function ancestorInMotionTest({ canvasElement }: PlayAttributes) {
    const host = within(canvasElement).queryByTestId('host')
    const { trigger, panel, dropdown } = await waitFor(() => {
        const root = (host && shadowRoots.get(host)) ?? canvasElement
        const find = (selector: string) => {
            const found = root.querySelector<HTMLElement>(selector)
            expect(found).toBeTruthy()
            return found as HTMLElement
        }
        return {
            trigger: find('[data-testid="trigger"]'),
            panel: find('[data-testid="panel"]'),
            dropdown: find('.vv-dropdown'),
        }
    })
    const centerOf = (element: Element) => {
        const { left, width } = element.getBoundingClientRect()
        return left + width / 2
    }
    const expectPlaced = async () => {
        await expectBelow(dropdown, trigger)
        await expect(centerOf(dropdown)).toBeCloseTo(centerOf(trigger), 0)
    }

    await userEvent.click(trigger)
    await waitFor(expectPlaced)
    await expect(host ?? dropdown).toHaveNoViolations()

    const stopped = new Promise(resolve =>
        panel.addEventListener('transitionend', resolve, { once: true }),
    )
    panel.style.translate = 'none'
    await stopped
    await waitFor(async () => {
        await expectPlaced()
        await expectNotSquashed(dropdown)
    })
}

/**
 * Back on Android closes the dropdown and gives the focus back to the trigger,
 * as `Esc` does, which still closes it once.
 */
export async function closeRequestTest({ canvasElement }: PlayAttributes) {
    await within(canvasElement).findByTestId('trigger')
    if (!hasBrowserKeys) {
        return
    }
    const { trigger, changes, items } = tabOutElements(canvasElement)

    await openWithEnter(document, trigger, () => items()[0])
    await expect(canvasElement.querySelector('.vv-dropdown')).toHaveNoViolations()
    await requestClose()
    await waitFor(() => expect(items()[0]).not.toBeVisible())
    await expect(document.activeElement).toBe(trigger)
    await expect(changes()).toBe('true false')

    await openWithEnter(document, trigger, () => items()[0])
    await press('{Escape}')
    await waitFor(() => expect(items()[0]).not.toBeVisible())
    await expect(document.activeElement).toBe(trigger)
    await expect(changes()).toBe('true false true false')
}

/** In a browser without `CloseWatcher` the dropdown opens, and `Esc` closes it. */
export async function closeRequestUnsupportedTest({ canvasElement }: PlayAttributes) {
    await within(canvasElement).findByTestId('trigger')
    const { trigger, items } = tabOutElements(canvasElement)
    const browser = globalThis as { CloseWatcher?: unknown }
    const { CloseWatcher } = browser
    browser.CloseWatcher = undefined
    try {
        await openWithEnter(document, trigger, () => items()[0])
        await press('{Escape}')
        await waitFor(() => expect(items()[0]).not.toBeVisible())
        await expect(document.activeElement).toBe(trigger)
    } finally {
        browser.CloseWatcher = CloseWatcher
    }
}

/**
 * Back closes the nested dropdown alone and gives the focus back to the item
 * that opened it, then the outer one.
 */
export async function nestedCloseRequestTest({ canvasElement }: PlayAttributes) {
    const trigger = await within(canvasElement).findByTestId('trigger')
    if (!hasBrowserKeys) {
        return
    }
    const action = (label: string) =>
        [
            ...canvasElement.querySelectorAll<HTMLElement>(
                '.vv-dropdown-action',
            ),
        ].find(element => element.textContent?.trim() === label)

    await openWithEnter(document, trigger, () => action('Update'))
    // drawn in the same frame, the two would not be in the order they opened in
    await sleep(100)
    await tab()
    await tab()
    await expect(document.activeElement).toBe(action('More'))
    await press('{Enter}')
    await waitFor(() => expect(document.activeElement).toBe(action('Create')))
    await expect(canvasElement.querySelector('.vv-dropdown')).toHaveNoViolations()

    await requestClose()
    await waitFor(() => expect(action('Create')).not.toBeVisible())
    await expect(document.activeElement).toBe(action('More'))
    await expect(action('Update')).toBeVisible()

    await requestClose()
    await waitFor(() => expect(action('Update')).not.toBeVisible())
    await expect(document.activeElement).toBe(trigger)
}

/**
 * An open dropdown out of sight, here in a page a `KeepAlive` took away, takes
 * no Back: the dialog around it closes at once. Back in sight, it closes first.
 */
export async function closeRequestHiddenTest({ canvasElement }: PlayAttributes) {
    const canvas = within(canvasElement)
    const button = await canvas.findByTestId('button')
    if (!hasBrowserKeys) {
        return
    }
    const dialog = canvas.getByTestId('dialog') as HTMLDialogElement
    const pressOn = async (element: HTMLElement) => {
        element.focus()
        await press('{Enter}')
    }
    const item = () => dialog.querySelector('.vv-dropdown-action')

    await pressOn(button)
    await waitFor(() => expect(dialog).toHaveProperty('open', true))
    await pressOn(within(dialog).getByTestId('trigger'))
    await waitFor(() => expect(item()).toBeVisible())
    await expect(dialog).toHaveNoViolations()

    await pressOn(within(dialog).getByTestId('toggle'))
    await waitFor(() => expect(item()).toBeNull())
    await sleep(100)
    await requestClose()
    await waitFor(() => expect(dialog).toHaveProperty('open', false))

    await pressOn(button)
    await waitFor(() => expect(dialog).toHaveProperty('open', true))
    await pressOn(within(dialog).getByTestId('toggle'))
    await waitFor(() => expect(item()).toBeVisible())
    await sleep(100)
    await requestClose()
    await waitFor(() => expect(item()).not.toBeVisible())
    await expect(dialog).toHaveProperty('open', true)
}
