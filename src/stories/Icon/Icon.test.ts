import type { PlayAttributes } from '@/test/types'
import { userEvent, waitFor, within } from 'storybook/test'
import { expect } from '@/test/expect'

/** The shape drawn by the icon: each icon of these stories has its own. */
function shapeOf(element: HTMLElement) {
    return element.querySelector('svg')?.firstElementChild?.tagName
}

export async function iconChangeTest({ canvasElement }: PlayAttributes) {
    const canvas = within(canvasElement)
    const remote = await canvas.findByTestId('remote')
    const inline = await canvas.findByTestId('inline')
    await waitFor(() => expect(shapeOf(remote)).toBe('circle'))
    await expect(shapeOf(inline)).toBe('circle')

    await userEvent.click(canvas.getByTestId('change'))
    await waitFor(() => expect(shapeOf(remote)).toBe('rect'))
    await expect(shapeOf(inline)).toBe('rect')

    await expect(canvasElement).toHaveNoViolations()
}

export async function iconChangeWhileLoadingTest({ canvasElement }: PlayAttributes) {
    const canvas = within(canvasElement)
    const element = await canvas.findByTestId('element')

    // the second icon is asked for while the first one is still loading
    await userEvent.click(canvas.getByTestId('change'))
    await userEvent.click(canvas.getByTestId('answer-first'))
    await expect(shapeOf(element)).toBeUndefined()

    await userEvent.click(canvas.getByTestId('answer-second'))
    await waitFor(() => expect(shapeOf(element)).toBe('rect'))

    await expect(canvasElement).toHaveNoViolations()
}
