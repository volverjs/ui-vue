import type { PlayAttributes } from '@/test/types'
import { userEvent, within } from 'storybook/test'
import { expect } from '@/test/expect'

export async function labelsFromDefaultsTest({ canvasElement }: PlayAttributes) {
    const canvas = within(canvasElement)
    await expect(await canvas.findByRole('button', { name: 'Chiudi' })).toBeVisible()

    await userEvent.click(canvas.getByTestId('language'))
    await expect(await canvas.findByRole('button', { name: 'Fermer' })).toBeVisible()

    // a label set on the alert wins
    await expect(canvas.getByRole('button', { name: 'Dismiss' })).toBeVisible()

    // check accessibility
    await expect(canvas.getByTestId('element')).toHaveNoViolations()
}

export async function defaultTest({ canvasElement, args }: PlayAttributes) {
    const element = await within(canvasElement).findByTestId('element')

    expect(element).toHaveClass('vv-alert')

    const modifiers
        = !args.modifiers || Array.isArray(args.modifiers)
            ? args.modifiers
            : args.modifiers.split(' ')

    const alertHeaderEl
        = element.getElementsByClassName('vv-alert__header')?.[0]
    const closeButtonEl = element.getElementsByClassName('vv-alert__close')?.[0]
    const alertContentEl
        = element.getElementsByClassName('vv-alert__content')?.[0]
    const alertFooterEl
        = element.getElementsByClassName('vv-alert__footer')?.[0]

    // modifiers
    if (modifiers) {
        for (const modifier of modifiers) {
            expect(element).toHaveClass(`vv-alert--${modifier}`)
        }
    }

    // dismissable
    if (args.dismissable) {
        expect(element).toHaveClass('vv-alert--dismissable')
        expect(closeButtonEl).not.toBeUndefined()
    }

    // autoclose
    if (args.autoClose) {
        expect(element).toHaveClass('vv-alert--auto-close')
        expect(closeButtonEl).not.toBeUndefined()
        expect(closeButtonEl.firstChild).toHaveClass('vv-alert__close-mask')
    }

    if (!args.autoClose && !args.dismissable) {
        expect(closeButtonEl).toBeUndefined()
    }

    // icon
    if (args.icon) {
        expect(alertHeaderEl.firstChild).toHaveClass('vv-alert__icon')
    }

    // slot default
    if (args.default) {
        const div = document.createElement('div')
        div.innerHTML = args.default
        expect(alertContentEl.firstElementChild?.innerHTML).toEqual(
            div.innerHTML,
        )
    }

    // slot header
    if (args.header) {
        const div = document.createElement('div')
        div.innerHTML = args.header
        expect(alertHeaderEl.firstElementChild?.innerHTML).toEqual(
            div.innerHTML,
        )
    }

    // slot title before
    if (args['title::before']) {
        const div = document.createElement('div')
        div.innerHTML = args['title::before']
        expect(alertHeaderEl.firstElementChild?.innerHTML).toEqual(
            div.innerHTML,
        )
    }

    // slot title after
    if (args['title::after']) {
        const div = document.createElement('div')
        div.innerHTML = args['title::after']
        expect(alertHeaderEl.lastElementChild?.innerHTML).toEqual(div.innerHTML)
    }

    // slot footer
    if (args.footer) {
        const div = document.createElement('div')
        div.innerHTML = args.footer
        expect(alertFooterEl.firstElementChild?.innerHTML).toEqual(
            div.innerHTML,
        )
    }

    // aria-labelledby
    // The id it points at belongs to the title element, so the attribute may
    // only be there when that element is: a reference to an id that is not in
    // the document names nothing, and axe reports it as `aria-valid-attr-value`.
    // A `header` slot is the case that is easy to miss, since it replaces the
    // default header and takes the title with it even when `title` is set.
    const alertTitleEl = element.getElementsByClassName('vv-alert__title')?.[0]
    if (args.title && !args.header) {
        expect(alertTitleEl).not.toBeUndefined()
        expect(element.getAttribute('aria-labelledby')).toEqual(
            alertTitleEl?.id,
        )
    } else {
        expect(alertTitleEl).toBeUndefined()
        expect(element.hasAttribute('aria-labelledby')).toEqual(false)
    }

    // check accessibility
    await expect(element).toHaveNoViolations()
}
