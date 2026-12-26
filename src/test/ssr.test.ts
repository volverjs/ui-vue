import { expect, it } from 'vitest'
import { createSSRApp } from 'vue'
import { renderToString } from 'vue/server-renderer'
import VvCombobox from '@/components/VvCombobox/VvCombobox.vue'
import VvDropdown from '@/components/VvDropdown/VvDropdown.vue'

// These run in Node: the stories run in a browser, where a global of the page,
// as `Element`, read while a component renders on the server goes unnoticed.

const pointer = { getBoundingClientRect: () => ({ x: 0, y: 0 }) }

it.each([
    ['closed', {}, true],
    ['open', { modelValue: true }, false],
    ['open on a virtual reference', { modelValue: true, reference: pointer }, false],
])('renders a VvDropdown %s', async (_, props, hidden) => {
    const html = await renderToString(createSSRApp(VvDropdown, props))
    expect(html).toContain('vv-dropdown')
    expect(html.includes('display:none')).toBe(hidden)
})

it('renders a VvCombobox', async () => {
    const html = await renderToString(
        createSSRApp(VvCombobox, { name: 'combobox', options: ['Option 1'] }),
    )
    expect(html).toContain('role="combobox"')
})
