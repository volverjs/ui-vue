---
name: volverjs-ui-vue
description: |
  Build Vue 3 interfaces with @volverjs/ui-vue, the component library of the Volver design system (paired with @volverjs/style for CSS). Covers the 35 Vv components with their real prop, slot and event names, shared props, BEM modifiers, group components, options mapping, icons, plugin setup, auto-import resolver, composables and the json-render catalog for AI-generated UI.
  Use this skill whenever a project depends on @volverjs/ui-vue or renders Vv-prefixed components (VvButton, VvInputText, VvCombobox, VvDialog, VvDropdown, VvAlert, VvTab, VvNav, VvCard, VvInputRange...), even when the user only says "form", "modal", "select", "dropdown menu", "tabs", "notifications" or "the design system" without naming the library. Also use it when contributing to the ui-vue library itself, when configuring VolverPlugin or VolverResolver, when writing useAlert/useDropdownContextmenu code, and when generating UI from JSON with the Volver catalog.
---

# @volverjs/ui-vue

Vue 3 component library of the Volver design system. Components are unstyled shells that emit BEM
classes (`vv-button`, `vv-button--primary`, `vv-button__label`); the CSS comes from `@volverjs/style`.
The single most common mistake when writing Volver code is guessing a prop name (`clearable`,
`floatingLabel`...) or carrying a value from one component to another (`iconPosition="after"` is right
on an input and wrong on a button). Prop names here are specific and the library does not warn
on unknown props, so a wrong name fails silently at runtime. Verify before writing.

## 1. Source of truth: read the code, not your memory

The package ships its `src/` folder, so the same paths work in the library repo and in any project
that installed it (prefix with `node_modules/@volverjs/ui-vue/` in the latter):

| What | Where |
|------|-------|
| Props with JSDoc, events | `src/components/Vv<Name>/index.ts` (`VvNavItem`/`VvNavSeparator` are in `VvNav/`, `VvDropdown*` in `VvDropdown/`) |
| Slots, scope and dynamic modifiers | `src/components/Vv<Name>/Vv<Name>.vue` |
| Shared prop objects (`ClearProps`, `IconProps`, `DropdownProps`...) | `src/props/index.ts` |
| Enums (`Side`, `Placement`, `Position`, `ButtonType`...) | `src/constants.ts` |
| Working examples for every component | `src/stories/<Name>/*.stories.ts` |
| Plugin, icons, resolver, composables, json-render | `README.md` of the package |
| Which modifiers exist per component | `node_modules/@volverjs/style/src/settings/components/_vv-<name>.scss`, key `modifier` |

Fast path, from the project root. The scripts live in the `scripts/` folder next to this file and
locate the package on their own:

```bash
sh scripts/inspect-component.sh VvCombobox VvDialog   # props, events, slots, stories
sh scripts/list-modifiers.sh vv-button                 # valid modifiers, from @volverjs/style
```

Run the inspect script for every component you are about to use for the first time in a session. It
is cheaper than debugging a silent prop mismatch.

## 2. Component catalog (35 components)

**Form controls**: `VvInputText` (types text, password, number, email, tel, url, color, search, date,
time, datetime-local, month, week; iMask masking, suggestions, step actions, password toggle, clear
action, unit, count), `VvTextarea`, `VvInputRange` (slider with `min`/`max`/`step`, `showValue`,
`unit`, `formatValue`), `VvInputFile` (drop area, preview, sortable, progress), `VvSelect` (native
select, optgroups, `multiple`), `VvCombobox` (dropdown select: `searchable`, `multiple`, `addable`,
`badges`, async `searchFunction`, `native` fallback), `VvCheckbox` (binary or array mode, `switch`,
`indeterminate`), `VvRadio`, `VvCheckboxGroup`, `VvRadioGroup`.

**Actions**: `VvAction` (renders `button`, `a`, `router-link` or `nuxt-link` from `href`/`to`),
`VvButton` (extends VvAction: `label`, `icon`, `loading`, `toggle`/`value`), `VvButtonGroup`
(`toggle`, `multiple`, shared `modelValue`).

**Display**: `VvCard` (`title`, slots header/default/content/footer), `VvBadge` (`value`), `VvAvatar`
(`imgSrc`, `name` for the initials), `VvAvatarGroup` (`items`, `toShow`, `totalItems`), `VvProgress` (`value`, `max`,
required `label`), `VvIcon` (`name`, `prefix`, `provider`), `VvAlert`, `VvAlertGroup`, `VvTooltip`
(CSS-only, `value` + `position`).

**Navigation**: `VvNav` (`items: NavItem[]`), `VvNavItem`, `VvNavSeparator`, `VvBreadcrumb`
(`routes: NavItem[]`), `VvTab` (`items: NavItemTab[]`, `panel::<tab>` slots, `lazy`).

**Overlays and containers**: `VvDialog` (native `<dialog>`, top layer), `VvDropdown` (Floating UI,
`topLayer` opt-in) with `VvDropdownAction`, `VvDropdownItem`, `VvDropdownOption`,
`VvDropdownOptgroup`, `VvAccordion` (`<details>`), `VvAccordionGroup`, `VvVirtualScroll`
(@tanstack/vue-virtual; without `getItemKey` an object item is its own key, so a reorder moves
its row and its size, a primitive is keyed by its index; pass `getItemKey` when the items carry
an id and get replaced by copies).

## 3. Shared props: the names that actually exist

Most components spread these objects from `src/props/index.ts`. Learn the exact names.

| Concern | Props | Notes |
|--------|-------|-------|
| Identity | `id`, `name` | `name` is **required** on every input, checkbox, radio, select, combobox, file and on the groups |
| Label and hint | `label`, `hintLabel`, `placeholder` | hint family slots: `hint`, `loading`, `valid`, `invalid` |
| Accessible name | `ariaLabel`, `ariaLabelledby`, `ariaDescribedby` | input, textarea, select, combobox, checkbox, radio, file. `label` is optional, so a field drawn without one needs these to be named at all. Write them as attributes (`aria-label="Ward"`): they reach the control, not the block. `aria-describedby` appends the field's own hint rather than replacing it. VvInputRange takes any `aria-` attribute instead |
| Validation | `valid`, `validLabel`, `invalid`, `invalidLabel` | labels accept a string or an array of strings |
| State | `disabled`, `readonly`, `required`, `loading`, `loadingLabel` | |
| Icon | `icon`, `iconPosition` | the values depend on the component. VvInputText, VvTextarea, VvSelect, VvCombobox, VvInputFile: `before` (default) or `after`, enum `Position`. VvButton redefines it: `left` (default), `right`, `top` or `bottom`, enum `Side`. A value from the other set warns, and on a field it hides the icon. VvAlert takes the prop and ignores it |
| Floating label | `floating` | not `floatingLabel` |
| Clear action | `showClearAction`, `iconClear`, `labelClear` | not `clearable`. The button is in the page only while there is a value to clear, as the one of a VvInputText with `type="search"`, which needs no `showClearAction`; a click on it gives the focus back to the field, or leaves it in the list of a VvCombobox when that is open |
| Count | `count` = `true`, `'limit'` or `'countdown'` | with `maxlength` |
| Debounce | `debounce` (ms) | input, textarea, range |
| Persistence | `storageKey`, `storageType` (`'local'` or `'session'`) | VvInputText and VvTextarea keep the history of their suggestions under the key, VvAccordionGroup its open items; no key, no history. A key changed while mounted keeps the value already stored under it, or else starts from the value of the previous key, and leaves the item of the previous key in the storage. A change of `storageType` alone moves the key to the other storage. Components on the same key, in the page or in other tabs, follow each other's writes |
| Options | `options`, `labelKey`, `valueKey`, `disabledKey`, `descriptionKey`, `avatarKey`, `iconKey` | see section 6; VvCombobox alone draws the last three |
| Links | `to`, `href`, `target`, `rel` | on VvAction, VvButton, nav items, breadcrumb routes |
| BEM | `modifiers` | string (space separated) or string array |
| Floating UI | `placement`, `strategy`, `offset`, `shift`, `flip`, `autoPlacement`, `arrow`, `size`, `keepOpen`, `autofocusFirst`, `triggerWidth`, `topLayer`, `transitionName` | VvDropdown and VvCombobox. On VvCombobox `keepOpen` is its own prop: it keeps the list open after a single selection, and a click outside still closes it. `flip` keeps from the edge the `padding` of `size` (10px by default) unless its own options set one, and both count the `offset`. A list that fits on neither side stays on the one asked for and scrolls, or goes to the side with more room when that one has less than 160px. `strategy` is `absolute` if not set, or `fixed` in a `<dialog>`, so that the list goes past the edge of the panel. `triggerWidth` reads the trigger at every placement, so the dropdown follows a trigger resized while it was closed or while it is open: no `apply` in `size` is needed to copy `rects.reference.width` |

## 4. Modifiers: the class is free, the style is not

`modifiers="primary rounded"` produces `vv-button--primary vv-button--rounded`. Any string is accepted,
but only the modifiers declared by `@volverjs/style` do anything. Components also add dynamic ones on
their own (`--disabled`, `--icon-only`, `--reverse`, `--floating`, `--valid`, `--invalid`,
`--readonly`), so do not pass those by hand.

Declared by `@volverjs/style` 0.1.26 (regenerate with `scripts/list-modifiers.sh` when the version changes):

| Component | Modifiers |
|-----------|-----------|
| vv-button | `primary` `secondary` `danger` `ghost` `link` `action` `action-quiet` `static-light` `static-dark` `rounded` `block` `full-bleed` |
| vv-button-group | `block` `vertical` `compact` |
| vv-alert | `success` `danger` `warning` `info` `accent` `brand` `notification` `callout` `nowrap` |
| vv-alert-group | `stack` `reverse` `fixed` `absolute` `top-start` ... `bottom-end` `full-bleed` |
| vv-badge | `sm` `rounded` `outline` `ghost` `action` `white` `black` `gray` `danger` `success` `warning` `info` `accent` |
| vv-avatar | `rounded` `square` `bordered` `ring` `sm` (0.1.36) `md` `lg` `transparent` `surface` `gray` `danger` `success` `warning` `info` `accent` |
| vv-avatar-group | `tight` `relaxed` |
| vv-card | `glass` |
| vv-dialog | `small` `fullscreen` |
| vv-dropdown | `rounded` `block` `full-bleed` `dialog` `mobile` `quiet` (0.1.36) |
| vv-select | `quiet` (0.1.36, the checked options of a `multiple` select); the rest are set by the component |
| vv-accordion | `bordered` `square` `marker-right` |
| vv-accordion-group | `condensed` |
| vv-checkbox-group | `horizontal` |
| vv-input-file | `drop-area` `square` `circle` `hidden` `with-progress` |
| vv-input-range | `valid` `invalid` `readonly`, all three set by the component |
| vv-textarea | `resizable` |
| vv-nav | `sidebar` `aside` `tabs` `full` |
| vv-tooltip | `visible` `top` `bottom` `left` |
| vv-breadcrumb | `multiline` |

Default button (no modifier) is the brand color. There is no `large`/`small` on buttons: sizing comes
from utility classes of `@volverjs/style` (see the `volverjs-style` skill when available).

## 5. Icons: the design system ships its own set

`VvIcon` wraps Iconify. The plugin registers the Volver collections under provider `vv` with prefixes
`normal` (default), `detailed` and `simple`, each with about 200 icons. A bare name resolves inside
those collections:

```vue
<VvIcon name="search" />                 <!-- @vv:normal:search -->
<VvIcon name="search" prefix="simple" /> <!-- @vv:simple:search -->
<VvButton icon="trash" modifiers="danger" label="Delete" />
<VvInputText name="q" icon="search" icon-position="after" label="Search" />
```

Names that exist in the bundled set include `add`, `edit`, `trash`, `close`, `search`, `check`,
`check-circle`, `warning`, `error`, `information`, `calendar`, `time`, `email`, `phone`, `user`,
`home`, `settings`, `download`, `upload`, `copy`, `filter`, `menu`, `more-vertical`,
`chevron-down/up/left/right`, `arrow-down/up/left/right`, `eye-on`, `eye-off`, `lock`, `unlock`,
`external-link`, `star`, `heart`, `bell`, `logout`, `login`, `reload`, `image`, `file`, `pdf`.
List the full set with `node -e "console.log(Object.keys(require('@volverjs/ui-vue/src/assets/icons/normal.json').icons).join(' '))"`.

A name with an Iconify prefix (`mdi:home`) falls through to the public Iconify API and is fetched
over the network at runtime. Do not use it in a design-system project unless the user asks for it;
prefer the bundled names or a custom collection generated with the package's `generate-icons` bin
(see `src/components/VvIcon/README.md`).

`src` (a URL) and `svg` (a string) draw an icon of your own and register it under `name`: an icon that
changes on the page needs a new `name` with the new `src` or `svg`.

## 6. Core patterns

### Links and buttons: VvAction decides the tag

`disabled` forces `<button>`; `to` renders `router-link` (or `nuxt-link` with the plugin's `nuxt`
option); `href` renders `<a>`; otherwise `defaultTag` (button). VvButton, VvNavItem, VvBreadcrumb
items and VvDropdownAction all follow this rule, so a menu entry becomes a link by adding `to`.

```vue
<VvButton label="Save" modifiers="primary" type="submit" :loading="saving" />
<VvButton :to="{ name: 'home' }" icon="home" label="Home" modifiers="ghost" />
<VvButton href="https://example.com" target="_blank" icon="external-link" icon-position="right" label="Docs" />
<VvButton icon="trash" aria-label="Delete" modifiers="action-quiet" />   <!-- icon-only: no label, no default slot -->
<VvButton icon="bell" aria-label="Notifications" modifiers="action-quiet" :pressed="isOn" @click="isOn = !isOn" />   <!-- toggle -->
```

Slots: `default` (replaces the whole inner content), `before`, `label`, `after`, `loading`.

`pressed` is for a toggle: `true` or `false` renders `aria-pressed="true"` or `"false"`, so the off
state is announced too ("toggle button, not pressed"). A button that is not a toggle leaves `pressed`
unset and renders no `aria-pressed`: `:pressed="false"` on a plain button turns it into a toggle for a
screen reader. A VvButton with `toggle`, and every button of a VvButtonGroup with `toggle`, renders
`aria-pressed` on its own: it is pressed when the model holds the value its click writes, its
`value`, or its `name` when it has none. A menu item (VvDropdownAction, VvNavItem) never renders
`aria-pressed`, whatever `pressed` says. A dropdown trigger takes no `aria-pressed` from the open
state, which it says through `aria-expanded`, though a `pressed` or `toggle` of its own still
renders one; the `pressed` class follows the prop and the open dropdown.

### Groups: the parent owns the state

Children read `modelValue`, `disabled`, `readonly`, `valid`/`invalid` (inputs) or `toggle`,
`multiple`, `modifiers` (buttons) from the group through provide/inject. Set those on the group, not
on the children. Groups need a `name`.

```vue
<VvButtonGroup v-model="view" toggle :item-modifiers="'secondary'">
  <VvButton value="list" icon="view-list" label="List" />
  <VvButton value="grid" icon="grid" label="Grid" />
</VvButtonGroup>

<VvCheckboxGroup v-model="channels" name="channels" label="Notify me by"
  :options="[{ label: 'Email', value: 'email' }, { label: 'SMS', value: 'sms' }]"
  :invalid="!channels.length" invalid-label="Pick at least one" />

<VvRadioGroup v-model="plan" name="plan" vertical>
  <VvRadio name="plan" value="free" label="Free" />
  <VvRadio name="plan" value="pro" label="Pro" />
</VvRadioGroup>

<VvAccordionGroup v-model="openSection">          <!-- one open at a time unless `collapse` -->
  <VvAccordion name="a" title="Shipping">...</VvAccordion>
  <VvAccordion name="b" title="Returns">...</VvAccordion>
</VvAccordionGroup>
```

A standalone `VvCheckbox` bound to a boolean needs both values, otherwise the unchecked state is
`undefined`: `<VvCheckbox v-model="agree" name="agree" :value="true" :unchecked-value="false" label="I agree" switch />`.

### Options: strings or objects, keys as path or function

`VvSelect`, `VvCombobox`, `VvCheckboxGroup`, `VvRadioGroup` share `OptionsProps`. Default keys are
`label`, `value`, `disabled`. Keys accept a dot path (`'meta.id'`) or a function
`(option) => string`. An option with an `options` array becomes an optgroup.

```vue
<VvSelect v-model="fruit" name="fruit" label="Fruit" :options="['Apple', 'Banana']" />
<VvCombobox v-model="userId" name="user" label="User" :options="users"
  label-key="fullName" value-key="id" disabled-key="inactive" searchable show-clear-action />
<VvCombobox v-model="tags" name="tags" label="Tags" :options="allTags" multiple badges addable />
```

`VvCombobox` emits `update:search` (use `v-model:search`) once, with the latest text typed, when
`debounceSearch` is over: the keys typed within the delay make a single update. Its default
filter searches the label and the description, ignoring accents and case; pass a `searchFunction`
for async filtering. A single choice closes the list and gives the focus back to the field, which
stays closed with `autoOpen` too. It renders a `VvSelect` when `native` is true. Slots: `option`
(`{ option, selectedOptions, selected, disabled, description, avatar, icon }`), `option-group`,
`value`, `placeholder`, `no-results`, `no-options`, `dropdown::before`, `dropdown::after`,
`before`, `after` and the hint family. The field alone opens the list: a `VvButton` in `before`
or `after`, as one that plays the voice chosen, does only what its own `click` does. One in `value`
or `placeholder` is in the field, which opens on its click too, unless that has `@click.stop`.

A picker of records draws each option as an item through three more keys, path or function like
the others: `descriptionKey` (a second line, searched too), `avatarKey` (the image of a `VvAvatar`
on a tile, the initials of the label without one) and `iconKey` (a `VvIcon` name or props on the
tile, for an option that stands for no record). With any of them set the option renders
`vv-dropdown-option__media` and `__content` with `__title` and `__description`, and the closed
field repeats a single choice on one line, a small tile and the description after the title; with
`badges` each badge gets the small tile. The component draws no check: `quiet` on the dropdown does,
with a neutral surface and a medium weight for the chosen option. The keys and `quiet` need
`@volverjs/style` 0.1.36: with an older version the elements render unstyled and `quiet` draws
nothing. Passing `dropdownModifiers` replaces the default `mobile`, so write both:

```vue
<VvCombobox v-model="assignee" name="assignee" label="Assignee" :options="people"
  label-key="name" value-key="id" description-key="email" avatar-key="photo"
  dropdown-modifiers="mobile quiet" searchable />
<VvSelect v-model="days" name="days" label="Days" :options="weekdays" multiple modifiers="quiet" />
<VvAvatar name="Mario Rossi" />   <!-- MR; the name is its aria-label, and the alt of an image -->
```

Set `quiet` for every combobox with the plugin, `defaults: { VvCombobox: { dropdownModifiers:
'mobile quiet' } }`; a combobox that passes its own `dropdownModifiers` replaces it.

### Dropdown: trigger in the default slot, entries in `#items`

The first `VvAction`/`VvButton` inside the default slot registers itself as the Floating UI
reference and gets `aria-expanded`. Menus use `VvDropdownAction` (an action, so `to`/`href` work);
listboxes use `VvDropdownOption` with `role="listbox"`. An option of a listbox cannot hold a button of
its own: use `role="grid"` then, where a `VvDropdownOption` is a `row`, and put its content and the
button in two elements with `role="gridcell"`. Give every row but the last the class
`vv-dropdown__item-not-last`, which draws the line between two entries.

```vue
<VvDropdown v-model="open" placement="bottom-end" top-layer>
  <VvButton icon="more-vertical" aria-label="Actions" modifiers="action-quiet" />
  <template #items="{ hide }">
    <VvDropdownAction @click="edit(); hide()"><VvIcon name="edit" /> Edit</VvDropdownAction>
    <VvDropdownAction :to="{ name: 'detail', params: { id } }"><VvIcon name="view" /> Open</VvDropdownAction>
    <VvDropdownAction @click="remove(); hide()"><VvIcon name="trash" /> Delete</VvDropdownAction>
  </template>
</VvDropdown>
```

`VvDropdownAction` takes the action props (`label`, `to`, `href`, `disabled`...) but no `icon`: put a
`VvIcon` in its slot.

The keyboard works inside a shadow root too. The arrows move through the items, `Enter` and `Space`
run the focused one once, and `Esc` closes the dropdown and gives the focus back to its trigger, or
to the element focused before it opened when the reference is only a position. In nested dropdowns
`Esc` closes the inner one alone. `Tab` past the last item, or `Shift+Tab` from the first one, takes
the focus out of the dropdown, which closes and leaves the focus where the browser took it, the
trigger included; from an inner dropdown to an item of the outer one it closes the inner one alone.
On `VvDropdown`, `keepOpen` keeps it open there too, as on a click outside. With the `dialog`
modifier, and with `mobile` below the `xs` breakpoint, the dropdown covers the page as the backdrop
of its list, and a click on that backdrop is a click outside. The list of
`VvCombobox` and the suggestions of `VvInputText` and `VvTextarea` close the same way whatever
their own props, and `Shift+Tab` back to the field leaves them closed, as `Esc` does. A field of
your own that opens its dropdown on focus should stay closed while the exposed `restoringFocus` is
true, as `VvCombobox` with `autoOpen` and the suggestions of `VvInputText` do: after `Esc` or a `Tab`
out of the dropdown it opened again at once, and with `autofocusFirst` took the focus back into it.
Back on Android does what `Esc` does, `keepOpen` included, where the browser has `CloseWatcher`
(Chrome 126, Firefox 149, Safari 27.3): it closes what was opened last, the dropdown before the
`VvDialog` around it. There, a field in the dropdown that keeps `Esc` for itself has to call
`preventDefault()` on the `keydown`: `stopPropagation()` alone leaves the key to the browser, which
closes the dropdown.

Use `top-layer` when the trigger sits inside a panel with its own stacking context (sticky header,
transformed card), otherwise the menu is painted underneath (`docs/specs/floating-elements.md`).
For a right-click menu use `useDropdownContextmenu` or the `v-contextmenu` directive.

### Tabs and navigation: items arrays, panel slots

```vue
<VvTab v-model="tab" :items="[{ label: 'Profile', tab: 'profile' }, { label: 'Billing', tab: 'billing' }]" lazy="once">
  <template #panel::profile>...</template>
  <template #panel::billing>...</template>
</VvTab>

<VvNav modifiers="sidebar" :items="[{ label: 'Home', to: '/' }, { label: 'Docs', href: '/docs', current: true }]" />
<VvBreadcrumb :routes="[{ label: 'Home', to: '/' }, { label: 'Orders' }]" />
```

`NavItem` fields: `label`, `to`, `href`, `target`, `rel`, `title`, `ariaLabel`, `disabled`,
`current`, `class`, `on` (event handlers), `data` (passed to the `item` slot).

The menu of `VvNav` with `tabs`, and so the tabs of `VvTab`, and the list of `VvBreadcrumb` hide
their scrollbar and scroll sideways on a vertical turn of the mouse wheel when they overflow. The
page scrolls on once the list reaches the end the wheel heads to, and an element inside the list
that scrolls vertically keeps the wheel until its own end.

### Alerts: a reactive list rendered by VvAlertGroup

```vue
<script setup lang="ts">
import { useAlert } from '@volverjs/ui-vue/composables'
const { alerts, addAlert, removeAlert } = useAlert()   // no arguments, module-level state
function saved() {
  addAlert({ title: 'Saved', content: 'Your changes are live.', modifiers: 'success', autoClose: 5000 })
}
</script>
<template>
  <VvAlertGroup name="default" :items="alerts" position="fixed" block="top" inline="end" @close="removeAlert" />
</template>
```

`addAlert` accepts the `Alert` type (`id`, `title`, `content`, `footer`, `icon`, `modifiers`,
`dismissable`, `autoClose`, `closeLabel`, `role`) plus `group` for a second list; read another
group with `getAlerts('name')`. Standalone `<VvAlert>` takes the same props plus slots `header`,
`title`, `title::before`, `title::after`, `close`, `default`, `footer`. The `info` icon is the
default; `success`/`warning`/`danger` pick their icon from the modifier.

### Dialog and card

```vue
<VvDialog v-model="confirmOpen" title="Delete order?" modifiers="small">
  <p>This cannot be undone.</p>
  <template #footer>
    <VvButton label="Cancel" modifiers="secondary" @click="confirmOpen = false" />
    <VvButton label="Delete" modifiers="danger" :loading="deleting" @click="destroy" />
  </template>
</VvDialog>

<VvCard title="Invoice">
  <template #content>...</template>
  <template #footer><VvButton label="Download" icon="download" modifiers="secondary" /></template>
</VvCard>
```

`VvDialog` is a native `<dialog>` opened with `showModal()`: `Esc` and click outside close it unless
`keepOpen`. The browser lets a page refuse the `cancel` of `Esc` only once per user interaction, so
the `keepOpen` dialog on top also prevents the `keydown` of `Esc`, wherever the focus is: a second
`Esc` in a row keeps it open too, and gets no native `cancel`: react to the key on `keydown`. A
dialog shown over it, a focus in another dialog and a search field with a text keep the key. A close the page cannot refuse (the back gesture of a phone,
`dialog.close()`, `<form method="dialog">`) still closes it, and the model follows any close. It emits
`open`, `close` and the transition hooks, and a dialog mounted with its model already `true` opens
too. The `title` names the dialog. The `header` slot replaces title and close
button together, and with them the name: give the dialog an `aria-labelledby` or an `aria-label`
then. `VvCard` puts the default slot straight into the article; `content` and
`footer` add the wrapped sections.

## 7. Setup

Three ways to bring components in; do not mix them in the same project without a reason.

1. **Explicit imports** (tree-shakable): `import { VvButton } from '@volverjs/ui-vue/components'`
   or `import VvButton from '@volverjs/ui-vue/vv-button'`, plus the style
   `import '@volverjs/style/vv-button'` (or `@volverjs/style/scss/vv-button`).
2. **Global registration** through the plugin `components` option.
3. **Auto-import** with `unplugin-vue-components`:

```ts
// vite.config.ts
import Components from 'unplugin-vue-components/vite'
import { VolverResolver } from '@volverjs/ui-vue/resolvers/unplugin'
Components({ resolvers: [VolverResolver({ importStyle: 'scss', directives: true })] })
// options: importStyle (false | 'css' | 'scss'), directives, prefix ('vv'), ignore: string[], cherryPick
```

The plugin is always needed for icons and defaults:

```ts
import { VolverPlugin } from '@volverjs/ui-vue'
import iconsCollections from '@volverjs/ui-vue/icons'
import { vTooltip, vContextmenu } from '@volverjs/ui-vue/directives'
import '@volverjs/style/base'

app.use(VolverPlugin, {
  iconsCollections,                              // IconifyJSON[]; add your own generated collections here
  iconsProvider: 'vv',                           // default
  nuxt: false,                                   // true makes `to` render <nuxt-link>
  components: { VvButton, VvInputText },         // optional global registration
  aliases: { BtnDanger: VvButton },              // extra names for the same component
  defaults: {                                    // default props per component name or alias
    VvInputText: { floating: true, debounce: 300 },
    BtnDanger: { modifiers: 'danger' },
  },
  directives: { tooltip: vTooltip, contextmenu: vContextmenu },
  fetchWithCredentials: false, fetchOptions: undefined,   // for fetchIcon()
  experimentalFeatures: { forceInputSuggestions: false },  // true: a history under `name` for VvTextarea and the text, search, url, tel, email VvInputText (never one that has been a password)
})
```

`defaults` are baked into the prop definitions of components registered through `components` and
`aliases`. The form components (`VvInputText`, `VvTextarea`, `VvSelect`, `VvCombobox`, `VvCheckbox`,
`VvRadio`, the two groups, `VvInputFile`, `VvInputRange`) also read them at runtime, so their
defaults work with explicit imports and auto-import too, and so do `labelClose` of `VvDialog`,
`closeLabel` of `VvAlert` and `loadingLabel` of `VvButton`; for the other props of these three and
the rest they apply only to globally registered components. The instance is available as `$vv` in templates.

## 8. Composables (`@volverjs/ui-vue/composables`)

| Composable | Signature | Use |
|-----------|-----------|-----|
| `useAlert()` | returns `{ alerts, groups, addAlert, removeAlert, getAlerts }` | notifications, see section 6 |
| `useDropdownContextmenu(dropdownRef, targetEl?)` | `Ref<VvDropdown>`, optional element | open a dropdown at the pointer on right click |
| `useDropdownVirtualElement(dropdownRef)` | `Ref<VvDropdown>` | anchor a dropdown to arbitrary coordinates |
| `useBlurhash()` | returns `{ encode, decode, loadImage }` | blurred image placeholders |
| `useVirtualScroll({ scrollEl, count, estimateSize, getItemKey?, overscan?, horizontal? })` | each option takes a value or a ref | custom virtual lists; `VvVirtualScroll` covers the common case. When the items change order, give the `getItemKey` ref a new function (a `computed` over the items): the measured sizes follow their keys, while `virtualizer.measure()` drops them |

Directives: `v-tooltip="'text'"` and `v-tooltip:top="'text'"` (argument is the `Side`),
`v-contextmenu`. Import from `@volverjs/ui-vue/directives`.

## 9. Generative UI (json-render)

`@volverjs/ui-vue/json-render` exports `catalog` (27 Zod-validated component definitions),
`registry` (mapping to the real components), plus `volverComponentDefinitions` and
`volverComponents` to build a subset. Peer dependencies: `@json-render/core`, `@json-render/vue`,
`zod`. Form components support `$bindState` for two-way binding.

With `@json-render/vue` 0.21 or later a spec also fills named slots, through a top-level `slots`
object next to `children`. The catalog declares `summary` on `Accordion`, `header` and `footer` on
`Card`, and `footer` on `Dialog` and `Alert`. The registry passes on only those, and only when they
list an element that exists. A `Button` that shows an icon and no label needs `ariaLabel`, since
that is its only accessible name, and so does every form field without a `label`, and a `Dialog`
without a `title`. A `Dialog` with no `$bindState` opens as soon as the spec renders.

A `Combobox` draws its options as items when `descriptionKey`, `avatarKey` or `iconKey` names a
field of its options, which the catalog declares as `description`, `avatar` (an image URL) and
`icon` (an icon name), and takes `dropdownModifiers`, `mobile quiet` for the quiet look. An `Avatar`
with a `name` and no image shows the initials.

```ts
import { catalog, registry } from '@volverjs/ui-vue/json-render'
const systemPrompt = catalog.prompt({ customRules: ['Use the primary modifier for the main call to action'] })
// <Renderer :spec="spec" :registry="registry" /> inside StateProvider and VisibilityProvider from @json-render/vue
```

The package `README.md` has the full rendering and custom-catalog examples.

## 10. Before you finish: the checklist that catches real bugs

- Every input, select, combobox, checkbox, radio, file and group has a `name`.
- No invented props: `floating` not `floatingLabel`, `showClearAction` not `clearable`,
  `iconPosition` is `before`/`after` on fields and `left`/`right`/`top`/`bottom` on VvButton,
  `imgSrc` and `name` on avatars, `descriptionKey`/`avatarKey`/`iconKey` on a combobox, `routes` on breadcrumbs, `items` on nav/tab/accordion group, `labelClose` on
  dialogs, `closeLabel` on alerts.
- Every modifier you wrote appears in the table of section 4 (or in `list-modifiers.sh` output).
- Icons use bundled names or a registered collection, not random Iconify prefixes.
- Boolean checkboxes have `:value="true" :unchecked-value="false"`.
- Dropdowns inside sticky/transformed containers have `top-layer`.
- Alerts go through `useAlert` and one `VvAlertGroup` with `:items` and `@close`.
- For anything not covered here, you ran `inspect-component.sh` and read the story instead of guessing.
