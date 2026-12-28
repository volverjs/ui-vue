import type { PlayAttributes } from '@/test/types'
import { userEvent, within } from 'storybook/test'
import { expect } from '@/test/expect'
import { sleep } from '@/test/sleep'

export async function defaultTest({ canvasElement, args }: PlayAttributes) {
    const element = await within(canvasElement).findByTestId('element')
    const value = await within(canvasElement).findByTestId('value')
    const textarea = element.getElementsByTagName('textarea')[0]
    const hint = element.getElementsByClassName('vv-textarea__hint')[0]

    // value
    if (!args.invalid && !args.disabled && !args.readonly) {
        const inputValue = 'Lorem ipsum'
        if (inputValue) {
            await expect(textarea).toBeClicked()
            await userEvent.keyboard(inputValue)
            await sleep()
            if (args.maxlength) {
                await expect(value.innerHTML).toEqual(
                    inputValue.slice(0, args.maxlength),
                )
            } else {
                await expect(value.innerHTML).toEqual(inputValue)
            }
        }
    }

    // disabled
    if (args.disabled) {
        await expect(element).toHaveClass('vv-textarea--disabled')
        await expect(textarea).toHaveProperty('disabled')
        await expect(textarea).not.toBeClicked()
    }

    // readonly
    if (args.readonly) {
        await expect(element).toHaveClass('vv-textarea--readonly')
        await expect(textarea).toHaveProperty('readOnly')
    }

    // invalid
    if (args.invalid) {
        await expect(element).toHaveClass('vv-textarea--invalid')
        await expect(textarea).toHaveProperty('ariaInvalid')
        if (args.invalidLabel) {
            await expect(hint.innerHTML).toEqual(args.invalidLabel)
        }
    }

    // valid
    if (args.valid) {
        await expect(element).toHaveClass('vv-textarea--valid')
        await expect(textarea).toHaveProperty('ariaInvalid', 'false')
        if (args.validLabel) {
            await expect(hint.innerHTML).toEqual(args.validLabel)
        }
    }

    // minlength / maxlength
    if (args.minlength) {
        await expect(textarea).toHaveProperty('minLength', args.minlength)
    }

    if (args.maxlength) {
        await expect(textarea).toHaveProperty('maxLength', args.maxlength)
    }

    // floating
    if (args.floating) {
        await expect(element).toHaveClass('vv-textarea--floating')
    }

    // loading
    if (args.loading) {
        await expect(element).toHaveClass('vv-textarea--loading')
    }

    // hint
    if (args.hintLabel) {
        await expect(hint.innerHTML).toEqual(args.hintLabel)
    }

    // check accessibility
    await expect(element).toHaveNoViolations()
}

export async function labelsFromDefaultsTest({ canvasElement }: PlayAttributes) {
    const canvas = within(canvasElement)
    await userEvent.click(await canvas.findByLabelText('History'))
    // the suggestions are a grid named as the field, as in `VvInputText`
    const grid = await canvas.findByRole('grid', { name: 'History' })
    await expect(within(grid).getAllByRole('gridcell')).toHaveLength(2)
    await expect(within(grid).getByRole('button', { name: 'Rimuovi suggerimento' })).toBeVisible()

    // check accessibility
    await expect(canvasElement).toHaveNoViolations()
}

export async function debouncedTest({ canvasElement, args }: PlayAttributes) {
    const storageKey = args.storageKey as string
    localStorage.removeItem(storageKey)

    const canvas = within(canvasElement)
    const element = await canvas.findByTestId('element')
    const outside = await canvas.findByTestId('outside')
    const value = await canvas.findByTestId('value')
    const textarea = element.getElementsByTagName('textarea')[0]

    // The debounce (300ms) holds the value back.
    textarea.focus()
    textarea.value = 'Lorem ipsum'
    textarea.dispatchEvent(new Event('input', { bubbles: true }))
    await sleep(50)
    await expect(value.innerHTML).toEqual('')

    // Leaving the field commits it, and the suggestion stored is the flushed
    // value, not the prop the component was still reading during the blur.
    outside.focus()
    await sleep(50)
    await expect(value.innerHTML).toEqual('Lorem ipsum')
    await expect(localStorage.getItem(storageKey)).toEqual('["Lorem ipsum"]')
}
