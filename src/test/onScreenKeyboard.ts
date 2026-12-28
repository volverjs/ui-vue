/**
 * Leaves `height` pixels of the page in sight, `offsetTop` from its top, as the
 * on-screen keyboard of a phone does, which no browser shows in a test. It
 * returns the function that puts the keyboard away.
 */
export function showOnScreenKeyboard(height: number, offsetTop = 0) {
    const viewport = window.visualViewport as EventTarget & {
        height?: number
        offsetTop?: number
    }
    Object.defineProperties(viewport, {
        height: { configurable: true, value: height },
        offsetTop: { configurable: true, value: offsetTop },
    })
    viewport.dispatchEvent(new Event('resize'))
    return () => {
        // the ones of the prototype are in sight again
        delete viewport.height
        delete viewport.offsetTop
        viewport.dispatchEvent(new Event('resize'))
    }
}
