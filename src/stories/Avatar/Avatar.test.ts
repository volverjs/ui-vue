import type { PlayAttributes } from '@/test/types'
import { within } from 'storybook/test'
import { expect } from '@/test/expect'
import { inBothThemes } from '@/test/theme'

/**
 * Names and the initials an avatar draws for them: a word that starts with
 * neither a letter nor a digit is skipped, and a script without case keeps the
 * first two characters.
 */
export const namedAvatars: [name: string, initials: string][] = [
    ['Mario Rossi', 'MR'],
    ['Anna Maria Bianchi', 'AM'],
    ['élodie durand', 'ÉD'],
    ['[bench] S1', 'S'],
    ['CAI - Marche', 'CM'],
    ['3M Italia', '3I'],
    ['Αλέξανδρος Παπαδόπουλος', 'ΑΠ'],
    ['Иван Петров', 'ИП'],
    ['王小明', '王小'],
]

export async function defaultTest({ canvasElement, args }: PlayAttributes) {
    const element = await within(canvasElement).findByTestId('element')

    // slot default
    if (!args.default && !args.imgSrc) {
        throw new Error('Default slot or imgSrc is required!')
    }

    const modifiers
        = !args.modifiers || Array.isArray(args.modifiers)
            ? args.modifiers
            : args.modifiers.split(' ')

    // modifiers
    if (modifiers) {
        for (const modifier of modifiers) {
            expect(element).toHaveClass(`vv-avatar--${modifier}`)
        }
    }

    // check img tag exist
    if (args.imgSrc && !args.default) {
        expect(element).toHaveImgChild('img')
    }

    // check accessibility
    await expect(element).toHaveNoViolations()
}

export async function nameTest({ canvasElement }: PlayAttributes) {
    const canvas = within(canvasElement)
    const element = await canvas.findByTestId('element')
    const avatars = canvas.getAllByTestId('initials')

    await expect(avatars).toHaveLength(namedAvatars.length)
    for (const [index, [name, initials]] of namedAvatars.entries()) {
        await expect(avatars[index]).toHaveTextContent(initials)
        await expect(avatars[index]).toHaveAttribute('aria-label', name)
    }

    // an image wins over the initials, and takes the name as its text
    const image = canvas.getByTestId('image')
    await expect(image).toHaveTextContent('')
    await expect(image.querySelector('img')).toHaveAttribute('alt', 'Mario Rossi')

    // and so does the slot
    await expect(canvas.getByTestId('slot')).toHaveTextContent('VV')

    // a slot over an image takes its place, and the name with it
    const slotOverImage = canvas.getByTestId('slot-over-image')
    await expect(slotOverImage.querySelector('img')).toBeNull()
    await expect(slotOverImage).toHaveAttribute('role', 'img')
    await expect(slotOverImage).toHaveAttribute('aria-label', 'Mario Rossi')

    await inBothThemes(() => expect(element).toHaveNoViolations())
}
