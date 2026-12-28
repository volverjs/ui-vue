import type { PlayAttributes } from '@/test/types'
import { userEvent, waitFor, within } from 'storybook/test'
import { expect } from '@/test/expect'
import { sleep } from '@/test/sleep'

export async function defaultTest(
    { canvasElement, args }: PlayAttributes = {} as PlayAttributes,
) {
    const element = await within(canvasElement).findByTestId('element')
    const button = await within(canvasElement).findByTestId('button')

    // hidden
    await expect(element?.style.display).toEqual('none')

    // open
    await userEvent.click(button)
    await expect(element).toHaveProperty('open', true)

    // named by its title, unless the header slot replaces it, and with it the
    // element the name points at: the caller names the dialog then, and its
    // reference is the only one
    if (args.header) {
        const labelledby = args['aria-labelledby']
        await expect(element.getAttribute('aria-labelledby')).toBe(labelledby ?? null)
        if (labelledby) {
            await expect(
                within(canvasElement).getByRole('dialog', {
                    name: document.getElementById(labelledby)?.textContent ?? '',
                }),
            ).toBe(element)
        }
    } else if (args.title) {
        await expect(
            within(canvasElement).getByRole('dialog', { name: args.title }),
        ).toBe(element)
    }

    // check accessibility
    await expect(element).toHaveNoViolations()

    // size
    if (args.size) {
        await expect(element).toHaveClass(`vv-dialog--${args.size}`)
    }

    // default slot
    if (args.default) {
        const defaultSlot = element.getElementsByClassName(
            'vv-dialog__content',
        )[0].firstElementChild as HTMLElement
        await expect(
            defaultSlot.innerHTML.replace(/<!--(.*?)-->/g, ''),
        ).toEqual(args.default)
    }

    // header slot
    if (args.header) {
        const headerSlot = element.getElementsByClassName(
            'vv-dialog__header',
        )[0].firstElementChild as HTMLElement
        await expect(headerSlot.innerHTML.replace(/<!--(.*?)-->/g, '')).toEqual(
            args.header,
        )
    }

    // footer slot
    if (args.footer) {
        const headerSlot = element.getElementsByClassName(
            'vv-dialog__footer',
        )[0].firstElementChild as HTMLElement
        await expect(headerSlot.innerHTML.replace(/<!--(.*?)-->/g, '')).toEqual(
            args.footer,
        )
    }

    // keep open
    if (!args.keepOpen) {
        await userEvent.click(element)
        await sleep(1000)
        await expect(element).toHaveProperty('open', false)
        await expect(element?.style.display).toEqual('none')
    }
}

export async function openOnMountTest({ canvasElement, args }: PlayAttributes) {
    const element = await within(canvasElement).findByTestId('element')

    // mounted with its model already true, it opens as a modal like a dialog
    // opened later: `showModal()` was never called, and the browser kept a
    // <dialog> with no `open` hidden
    await waitFor(() => expect(element).toHaveProperty('open', true))
    await expect(element.matches(':modal')).toBe(true)

    // `open` once, after `beforeEnter`: it is emitted where `showModal()` runs
    await expect(
        within(canvasElement).getByTestId('events'),
    ).toHaveTextContent(/^beforeEnter open$/)
    await expect(
        within(canvasElement).getByRole('dialog', { name: args.title }),
    ).toBe(element)

    // check accessibility
    await expect(element).toHaveNoViolations()
}

export async function closedByBrowserTest({ canvasElement }: PlayAttributes) {
    const element = await within(canvasElement).findByTestId('element') as HTMLDialogElement
    const button = await within(canvasElement).findByTestId('button')
    const model = within(canvasElement).getByTestId('model')
    const events = within(canvasElement).getByTestId('events')

    await userEvent.click(button)
    await waitFor(() => expect(element).toHaveProperty('open', true))

    // `keepOpen` holds the first `Esc` back
    const cancel = new Event('cancel', { cancelable: true })
    element.dispatchEvent(cancel)
    await expect(cancel.defaultPrevented).toBe(true)
    await expect(element).toHaveProperty('open', true)

    // the second `Esc` in a row comes without a user activation since the
    // first: the browser sends a `cancel` it does not let the page prevent,
    // and closes the dialog. A test cannot press it: the keys of `userEvent`
    // are synthetic and send no `cancel`, and the commands of the test runner
    // count as user activation. It does what the browser does instead.
    element.dispatchEvent(new Event('cancel', { cancelable: false }))
    element.close()

    // the model follows, and `close` is emitted as for any other close
    await waitFor(() => expect(model).toHaveTextContent('false'))
    await waitFor(() => expect(events).toHaveTextContent(/^close$/))

    // so the dialog opens again
    await userEvent.click(button)
    await waitFor(() => expect(element).toHaveProperty('open', true))
    await expect(element.matches(':modal')).toBe(true)
    await expect(model).toHaveTextContent('true')

    // check accessibility
    await expect(element).toHaveNoViolations()
}

/**
 * A `keydown` of `Esc`, as the browser sends it before it turns the key into a
 * `cancel`: prevented, it sends no `cancel`. A test cannot press the real key
 * (see `closedByBrowserTest`), so it reads whether the page prevented it.
 */
function pressEscape(target: EventTarget) {
    const event = new KeyboardEvent('keydown', {
        key: 'Escape',
        bubbles: true,
        cancelable: true,
        composed: true,
    })
    target.dispatchEvent(event)
    return event.defaultPrevented
}

export async function keepOpenEscapeTest({ canvasElement }: PlayAttributes) {
    const canvas = within(canvasElement)
    const element = await canvas.findByTestId('element') as HTMLDialogElement
    const inner = canvas.getByTestId('inner') as HTMLDialogElement

    await userEvent.click(canvas.getByTestId('button'))
    await waitFor(() => expect(element).toHaveProperty('open', true))

    // the `keepOpen` dialog on top takes `Esc` wherever the focus is: in a
    // field of its own, and on the body, where a choice in a combobox left it.
    // A second `Esc` in a row closed it, since the browser lets a page refuse
    // only one `cancel` for each user activation
    await expect(pressEscape(within(element).getByTestId('field'))).toBe(true)
    await expect(pressEscape(document.body)).toBe(true)

    // a search field with a text keeps the key, which clears it
    const search = within(element).getByTestId('search') as HTMLInputElement
    search.value = 'text'
    await expect(pressEscape(search)).toBe(false)
    search.value = ''
    await expect(pressEscape(search)).toBe(true)

    // a dialog shown over it closes on `Esc` as usual
    await userEvent.click(within(element).getByTestId('open-inner'))
    await waitFor(() => expect(inner).toHaveProperty('open', true))
    await expect(pressEscape(document.body)).toBe(false)
    await expect(pressEscape(within(inner).getByTestId('inner-field'))).toBe(false)

    // once it is closed, the dialog below takes the key again
    await userEvent.click(within(inner).getByRole('button', { name: 'Close' }))
    await waitFor(() => expect(inner).toHaveProperty('open', false))
    await expect(pressEscape(document.body)).toBe(true)

    // a dialog whose opening a `beforetoggle` listener refuses is not on top
    const refuse = (event: Event) => event.preventDefault()
    inner.addEventListener('beforetoggle', refuse)
    try {
        await userEvent.click(within(element).getByTestId('open-inner'))
        await waitFor(() => expect(inner.style.display).toBe(''))
        await expect(inner).toHaveProperty('open', false)
        await expect(pressEscape(document.body)).toBe(true)
    } finally {
        inner.removeEventListener('beforetoggle', refuse)
    }

    // a dialog of the page shown over it keeps the key, with the focus in a
    // shadow root inside it too
    const foreign = document.createElement('dialog')
    const host = document.createElement('div')
    const shadowField = document.createElement('input')
    host.attachShadow({ mode: 'open' }).append(shadowField)
    foreign.append(host)
    canvasElement.append(foreign)
    foreign.showModal()
    try {
        await expect(pressEscape(shadowField)).toBe(false)
    } finally {
        foreign.close()
        foreign.remove()
    }
    await expect(pressEscape(document.body)).toBe(true)

    // check accessibility
    await expect(element).toHaveNoViolations()
}

export async function keepOpenEscapeKeepAliveTest({ canvasElement }: PlayAttributes) {
    const canvas = within(canvasElement)
    const element = await canvas.findByTestId('element') as HTMLDialogElement
    await waitFor(() => expect(element).toHaveProperty('open', true))
    await expect(pressEscape(document.body)).toBe(true)

    // a second dialog shown over it takes the top
    await userEvent.click(within(element).getByTestId('open-inner'))
    const inner = canvas.getByTestId('inner') as HTMLDialogElement
    await waitFor(() => expect(inner).toHaveProperty('open', true))
    await expect(pressEscape(document.body)).toBe(false)

    // the `KeepAlive` takes the dialogs out of the document with no `close`:
    // kept on top, the `keepOpen` one held `Esc` back in the whole page
    await userEvent.click(within(inner).getByTestId('leave'))
    await canvas.findByTestId('other')
    await expect(element.isConnected).toBe(false)
    await expect(pressEscape(document.body)).toBe(false)

    // a page that moves on again in its own `activated` hook leaves before its
    // dialogs are shown again: they stay open, out of the document, where the
    // queued show closed them and lost their order
    await userEvent.click(canvas.getByTestId('bounce'))
    await sleep(100)
    await canvas.findByTestId('other')
    await expect(element.isConnected).toBe(false)
    await expect(element).toHaveProperty('open', true)
    await expect(inner).toHaveProperty('open', true)
    await expect(pressEscape(document.body)).toBe(false)

    // back in the document they were open but no longer modal: no backdrop,
    // the page behind them within reach and no `cancel` on `Esc`. Both are
    // modal again, the second one still on top: Vue brings it back first, and
    // shown again in that order the `keepOpen` one went over it. The click on
    // the other page does not close the second one, which is not `keepOpen`:
    // it closed it as a click outside
    await userEvent.click(canvas.getByTestId('back'))
    await waitFor(() => expect(element.isConnected).toBe(true))
    await waitFor(() => expect(element.matches(':modal')).toBe(true))
    await waitFor(() => expect(inner.matches(':modal')).toBe(true))
    await expect(pressEscape(document.body)).toBe(false)

    // closed, it leaves the `keepOpen` one on top, which takes the key again
    await userEvent.click(within(inner).getByRole('button', { name: 'Close' }))
    await waitFor(() => expect(inner).toHaveProperty('open', false))
    await expect(pressEscape(document.body)).toBe(true)

    // check accessibility of the dialog brought back
    await expect(element).toHaveNoViolations()
}

export async function labelsFromDefaultsTest({ canvasElement }: PlayAttributes) {
    const canvas = within(canvasElement)
    const element = await canvas.findByTestId('element')
    const closeButton = await within(element).findByRole('button', { name: 'Chiudi' })
    await expect(closeButton).toHaveAttribute('title', 'Chiudi')

    await userEvent.click(within(element).getByTestId('language'))
    await waitFor(() => expect(closeButton).toHaveAttribute('aria-label', 'Fermer'))
    await expect(closeButton).toHaveAttribute('title', 'Fermer')

    // a label set on the dialog wins
    const ownButton = canvas.getByTestId('own').getElementsByClassName('vv-dialog__close')[0]
    await expect(ownButton).toHaveAttribute('aria-label', 'Dismiss')
    await expect(ownButton).toHaveAttribute('title', 'Dismiss')

    // check accessibility
    await expect(element).toHaveNoViolations()
}

export async function reopenOnCloseTest({ canvasElement }: PlayAttributes) {
    const element = await within(canvasElement).findByTestId('element') as HTMLDialogElement
    const model = within(canvasElement).getByTestId('model')
    const events = within(canvasElement).getByTestId('events')
    await waitFor(() => expect(element).toHaveProperty('open', true))

    // the close button closes the dialog, and the listener of `close` opens it
    // again
    await userEvent.click(within(element).getByRole('button', { name: 'Close' }))
    await waitFor(() => expect(events).toHaveTextContent(/^open close open$/))

    // the native `close` of the first close comes after the reopen, and leaves
    // the dialog open
    await sleep(500)
    await expect(events).toHaveTextContent(/^open close open$/)
    await expect(element).toHaveProperty('open', true)
    await expect(element.matches(':modal')).toBe(true)
    await expect(model).toHaveTextContent('true')
}
