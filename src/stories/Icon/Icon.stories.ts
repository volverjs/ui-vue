import type { Meta, StoryObj } from '@storybook/vue3-vite'
import NormalIcons from '@/assets/icons/normal.json'
import VvIcon from '@/components/VvIcon/VvIcon.vue'
import { INJECTION_KEY_VOLVER } from '@/constants'
import { Volver } from '@/Volver'
import { argTypes, defaultArgs } from './Icon.settings'
import { iconChangeTest, iconChangeWhileLoadingTest } from './Icon.test'

const meta: Meta<typeof VvIcon> = {
    title: 'Components/Icon',
    component: VvIcon,
    args: defaultArgs,
    argTypes,
    tags: ['autodocs'],
}

export default meta

type Story = StoryObj<typeof VvIcon>

export const Default: Story = {
    args: {
        ...defaultArgs,
    },
    render: args => ({
        components: { VvIcon },
        setup() {
            return { args }
        },
        template: /* html */ `<vv-icon v-bind="args" />`,
    }),
}

export const Remote: Story = {
    ...Default,
    args: {
        ...defaultArgs,
        name: 'fingerprint',
        src: 'https://raw.githubusercontent.com/google/material-design-icons/master/src/action/fingerprint/materialicons/24px.svg',
    },
}

export const Inline: Story = {
    ...Default,
    args: {
        ...defaultArgs,
        name: 'bell-2',
        svg: `<svg viewBox="0 0 24 24">${NormalIcons.icons.bell.body}</svg>`,
    },
}

const CIRCLE = '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8" /></svg>'
const RECT = '<svg viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" /></svg>'
/** Iconify keeps an icon by its name: each run of a story has names of its own. */
const freshId = () => Date.now()

/**
 * Two icons already on the page that change, a remote one and an inline one,
 * as the icon of a password shown and hidden.
 */
export const IconChange: Story = {
    render: () => ({
        components: { VvIcon },
        setup() {
            const toSrc = (svg: string) => `data:image/svg+xml,${encodeURIComponent(svg)}`
            const changed = ref(false)
            const id = freshId()
            const remote = computed(() => changed.value
                ? { name: `remote-rect-${id}`, src: toSrc(RECT) }
                : { name: `remote-circle-${id}`, src: toSrc(CIRCLE) })
            const inline = computed(() => changed.value
                ? { name: `inline-rect-${id}`, svg: RECT }
                : { name: `inline-circle-${id}`, svg: CIRCLE })
            return { changed, remote, inline }
        },
        template: /* html */ `
			<div data-testId="remote"><vv-icon v-bind="remote" /></div>
			<div data-testId="inline"><vv-icon v-bind="inline" /></div>
			<button class="vv-button" @click="changed = true" data-testId="change">Change</button>
		`,
    }),
    play: iconChangeTest,
}

/**
 * A remote icon that changes while the first one is still loading: the late
 * answer draws nothing, and does not take the name of the second one.
 */
export const IconChangeWhileLoading: Story = {
    render: () => ({
        components: { VvIcon },
        setup() {
            const answers: Record<string, (svg: string) => void> = {}
            const volver = new Volver()
            volver.fetchIcon = src => new Promise((resolve) => {
                answers[src] = resolve
            })
            provide(INJECTION_KEY_VOLVER, volver)
            const icon = ref('first')
            return {
                icon,
                id: freshId(),
                answerFirst: () => answers.first?.(CIRCLE),
                answerSecond: () => answers.second?.(RECT),
            }
        },
        template: /* html */ `
			<div data-testId="element"><vv-icon :name="icon + '-' + id" :src="icon" /></div>
			<button class="vv-button" @click="icon = 'second'" data-testId="change">Change</button>
			<button class="vv-button" @click="answerFirst" data-testId="answer-first">Answer first</button>
			<button class="vv-button" @click="answerSecond" data-testId="answer-second">Answer second</button>
		`,
    }),
    play: iconChangeWhileLoadingTest,
}
