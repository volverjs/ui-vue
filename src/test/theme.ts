/**
 * Runs `check` in the light theme and then in the dark one, with the classes
 * the dark mode addon of Storybook sets on `<html>`, and puts back the classes
 * the story started with. Axe runs in a real browser here, so its contrast
 * rule reads the colors of the theme in force.
 */
export async function inBothThemes(check: () => Promise<void>) {
    const root = document.documentElement
    const initial = root.className
    try {
        for (const theme of ['theme--light', 'theme--dark']) {
            root.classList.remove('theme--light', 'theme--dark')
            root.classList.add('theme', theme)
            await check()
        }
    } finally {
        root.className = initial
    }
}
