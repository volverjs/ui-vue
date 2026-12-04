# Combobox options drawn as items

> **Status**: Accepted, phase 1 next
> **Date**: 2026-12-03, decisions 2026-12-04
> **Scope**: The options of `VvCombobox` drawn with the anatomy of `vv-item` (a tile, a title, a description), a quiet selection look an application opts into (a neutral surface, a step of weight and a check), the same look for the options of a multiple `VvSelect`, initials in `VvAvatar`, and `update:search` emitted once. Most of it is in this library; the anatomy and the look are in `@volverjs/style`, described here so the two land together. The adoption in 8bot closes the spec.
> **Related specs**: [`floating-elements.md`](./floating-elements.md) (#3, the filter that matches the label alone), [`new-style-blocks.md`](./new-style-blocks.md) (`VvItem` and `VvItemGroup`, phase 2)

## Overview

8bot, a product built on both libraries, has fourteen comboboxes that pick a person, an organization or an agent. Each drew its option by hand in the `option` slot or showed plain text, and the chosen value differed again: an avatar and a name in the list and the name alone once chosen, a bold name over a grey model, plain text `Name (email)`. In December 2026 8bot gave the people pickers one component of its own, `PkUserCombobox`, with one row everywhere: a tile with a photo or initials, the name, the email under it, a check on the chosen row, and the same person on one line in the closed field. Organizations and agents asked for the same row, which is when it became clear the row belongs here.

What the application had to write around the library is what this spec moves into it:

1. **An option is one line of text.** The anatomy a picker of records needs is already in `@volverjs/style` since 0.1.30, as `vv-item` (`media`, `content`, `title`, `description`, `check`), but `vv-dropdown-option` has none of it, so every consumer rebuilds it with utilities in a slot.
2. **The selection look.** A chosen option takes the brand surface and bold text, the focused one the success surface, and every row has room for a hint ("Press enter to select"). `vv-item` shows a chosen row with a neutral surface, a step of weight and a check. 8bot wants the second look on every combobox, and wrote it as a class of its own (`u-combobox-rich` in `packages/style/custom/_index.scss`). It first tried the `--vv-dropdown-option-*` properties, which reach nothing when the library is compiled with `$use-custom-props-for-components: false`, as 8bot compiles it. The default stays as it is: the quiet look is a modifier an application opts into (decided 2026-12-03, so no other application changes look on an update).
3. **`debounce-search` does not debounce what the consumer hears.** `search` is a `defineModel`, so `update:search` is emitted at every key, and the watcher on the debounced text emits it a second time when the delay is over. A consumer that looks records up on `update:search` sends one request per key and then a duplicate of the last. Four pickers in 8bot did: two now work around it (a timer of their own, a debounced watcher), two still send a lookup per key.
4. **`VvAvatar` draws no initials.** Without an image it renders its slot, so each application computes the initials of a name itself (8bot's `PkAvatar`).

## Design

### `@volverjs/style` 0.1.36

- **The anatomy of an option.** `vv-dropdown-option` gets the elements `media`, `content`, `title` and `description`, with the declarations of their namesakes in `vv-item`: the title truncates on one line in `--color-word-1`, the description is `--text-12` in `--color-word-3` and truncates on one line (an option is a row to pick, the two lines of `vv-item` would make the list jump). An option with a `media` child centres its children instead of aligning them on the baseline, which is what keeps the hint and the label on one line today: `:has(> &__media)`, through `wrap-with-where` as `vv-item` does for its title. The anatomy carries no check of its own: the check belongs to the quiet look (below), so an option drawn with the anatomy and a plain one get the same row when chosen.
- **The quiet look, opt in.** A modifier `quiet` on `vv-dropdown` reaches the options in it:
  - selected: `--color-surface-1`, `--font-medium`, `--color-word-1`, and a check at the end of the row. The style draws it as an `::after` of the option, so a plain option has it as well as one drawn with the anatomy: the `--bg-check` icon of `vv-checkbox` as a `mask-image` over `currentcolor`, `--text-12` wide, not shrinking, pushed to the end with `margin-inline-start: auto`. A mask rather than the background image the checkbox uses, because that image carries its own colour and would not follow the text or the dark theme;
  - focused (keyboard or pointer, as today): `--color-surface-1` and `--color-word-1`, nothing for `unselectable` (today the danger surface);
  - the hint keeps its element and its slot, so an application that wants no hint passes empty labels as today; with the check at the end, a hint still shown sits before it;
  - the `inert` option (the line that says the list is empty) takes no surface when focused, as today.
  The colours come from the roles of the conventions in `AGENTS.md` of that repository, and `check:colors` runs on them. It is a modifier of the dropdown rather than of each option because that is what `VvCombobox` already passes (`dropdownModifiers`), and an application turns it on for every combobox with one default of the plugin. A combobox that passes its own `dropdownModifiers` replaces the default and has to name `quiet` itself.
- **The quiet look of a native select.** The same modifier on `vv-select` reaches the options of a `--multiple` select: a checked option takes `--color-surface-1`, `--font-medium` and `--color-word-1` instead of the brand surface. No check and no anatomy: a native `option` draws no pseudo element and holds text alone. The options in an `optgroup` keep the gap `AGENTS.md` of that repository lists under the selectors that look into a block (they take none of the styles of the options), which this spec does not close.
- **Docs**: the listbox page shows an option with the anatomy, and the quiet modifier next to the default; the select page shows a multiple select with the quiet modifier.

### `@volverjs/ui-vue` 0.0.33

- **Three keys on `OptionsProps`**, read like `labelKey`, a property path or a function of the option:
  - `descriptionKey`: the second line of the option;
  - `avatarKey`: the image of a `VvAvatar` in the `media` element; an option without an image gets the initials of its label (below);
  - `iconKey`: an icon in the `media` element, drawn on the tile of the avatar, for an option that stands for no record (8bot's "All agents" in a filter).

  `useOptions` returns `getOptionDescription`, `getOptionAvatar` and `getOptionIcon`. With none of the three set, nothing changes: the option renders its label, as today.
- **The option.** When one of the three keys is set, the default content of the `option` slot of `VvCombobox` is the anatomy: `media` (the avatar or the icon), then `content` with `title` and `description`. The check of a selected option is the style's, under `quiet`: the component renders none. The slot props gain `description`, `avatar` and `icon`, so a slot that redraws a part keeps the rest.
- **`VvSelect`** needs no code: it already passes `modifiers` to its block, so `modifiers="quiet"` reaches the options of a multiple select. A story shows it.
- **The chosen value.** With one of the keys set and without `badges`, the default content of the `value` slot repeats the option on one line: a smaller tile, the title, then the description in its colour, which shrinks to nothing before the title loses a letter. With `badges`, each badge gets the small tile before its label. A `multiple` combobox without `badges` keeps today's joined labels.
- **The default filter** matches the description as well as the label, and ignores accents and case in both (floating-elements #3 asked for the value; the description is where a picker of records keeps what the user types after the name: an email, a slug).
- **`VvAvatar`** gets a `name` prop: with no image and no slot it renders the initials of the first two words of the name that start with a letter or a digit, upper case, as 8bot's `PkAvatar` does. The rule fits Latin, Greek and Cyrillic names; a name in a script without case keeps its first two characters.
- **`update:search` once.** The field keeps the typed text locally; the model and `update:search` follow `debounceSearch`, once per change of the debounced text. With `debounceSearch` at 0, its default, the model follows every key as today, without the duplicate. `change:search`, deprecated, keeps emitting with it. A consumer bound with `v-model:search` sees its text arrive after the delay it asked for, which is the documented behaviour and so a fix, but it goes in the changelog under `Changed` too.
- **Stories**: `ItemOptions` (avatar, description, the value on one line, the filter on the description), `ItemOptionsBadges`, `ItemOptionsIcon`, `Quiet` (a plain list and one with the anatomy, the check on the chosen row of both), `Select/MultipleQuiet`, and `DebouncedSearch`, whose play test types four letters with a delay of 300ms and counts one `update:search`; without the fix it counts five. Light and dark, `toHaveNoViolations` on each.
- **Skill and catalog**: the three keys, the slot props and the modifier go into `skills/volverjs-ui-vue/SKILL.md`, the three keys into the catalog entry of the combobox.

### 8bot, after both releases

One pull request in 8bot-ai-monorepo, on its next release round:

- the bump of both libraries, and in the plugin defaults (`apps/frontend/src/modules/componentLibrary.ts`, and `apps/web-component/src/lib.ts` for the widget) `dropdownModifiers: 'mobile quiet'` and empty hint labels for `VvCombobox`: about sixty comboboxes take the quiet look, check included, at once (none of them passes its own `dropdownModifiers` on 2026-12-04, so none is left out). No multiple `VvSelect` exists in 8bot that day, so its default waits for the first one;
- `PkUserCombobox` keeps only what is 8bot's (the remote lookup, the signed in user's tile, the picked person kept across a remount) and draws through the keys; `PkUserOption` and `u-combobox-rich` are deleted;
- organizations (four fields: the role in the user's own organizations, the slug in the system panels), agents (the sub-agent with its model, the agent filters with type and status and an icon tile for "All agents"), and the agents of a member as a pick list of `vv-item` rows with a search, as the members of an agent are picked today (`PjAgentMemberAccessDialog`);
- the search is always there in a picker of records, people, organizations and agents, while a list of fixed values keeps 8bot's rule of a search from eight options up;
- `DESIGN.md` and the gotchas of 8bot follow: the one on `debounce-search` is closed.

## Decisions

Taken on 2026-12-04, on the three questions the proposal left open:

1. **The modifier is `quiet`**, as `VvAlert`'s and `action-quiet` of `VvButton`, rather than `item`, which would say where the look comes from but reads as the element or the block of the same name.
2. **The check belongs to the modifier**, not to the anatomy: every chosen option under `quiet` has it, plain text included, drawn by the style. An application opts into the whole look at once, and 8bot's sixty plain comboboxes reach its design rule (a choice is a surface, a weight and a check) with one default. No current consumer gets a check it did not ask for, since `quiet` is new.
3. **`VvSelect` is in, for the style alone**: `quiet` on a multiple select gives its checked options the neutral surface and the weight, with no check and no anatomy, which a native option cannot hold.

## Rollout phases

| Phase | Items | Release | Exit criterion |
| --- | --- | --- | --- |
| 1 | the anatomy of `vv-dropdown-option`, the `quiet` modifier of `vv-dropdown` with its check, `quiet` on a multiple `vv-select`, the docs | `@volverjs/style` 0.1.36 | the listbox and select pages render both looks in both themes |
| 2 | the three keys, the option and value content, the filter, `VvAvatar` initials, `update:search` once, stories, skill, catalog | `@volverjs/ui-vue` 0.0.33 | the stories pass with style 0.1.36 |
| 3 | the adoption in 8bot | 8bot release after 0.0.33 | `PkUserOption` and `u-combobox-rich` deleted, the fourteen pickers draw through the keys or a pick list |
