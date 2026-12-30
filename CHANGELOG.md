# Changelog

All notable changes to this project will be documented in this file.

## [0.0.45] - 2026-12-30

### Fixed

- "Done" on the keyboard of an iPhone leaves the list of a `VvCombobox` with `searchable` open after a finger that pulled a list already at its end, too. That pull scrolls nothing, and the field took the finger for one still on the screen until the next press, so "Done" closed the list. The `OnScreenKeyboard` story of `Combobox` fails without the fix.
- A `VvButton`, or any `VvAction`, in the `before`, `after`, `value` or `placeholder` slot of a `VvCombobox` is a button of its own. It was taken for the one that opens the list: a screen reader announced it so, from its `aria-haspopup`, `aria-expanded` and `aria-controls`, it looked pressed while the list was open, and with no `click` listener a click on one in `before` or `after` opened the list. The field alone opens it now: a button beside it that did so with no listener does no more. One in `value` or `placeholder` is in the field, which its click still reaches: `@click.stop` keeps the list closed. The `ActionsInSlots` story of `Combobox` fails without the fix.

## [0.0.44] - 2026-12-29

### Changed

- `VvDropdown` takes `role="grid"`, for a list whose entries hold a button of their own, which an option of a `listbox` cannot: a `VvDropdownOption` is then a `row`, its content goes in elements with `role="gridcell"`, and a `VvButton` in it is a button, where in a menu it is an item that closes it. The `GridRole` story of `Dropdown` shows one. `VvDropdown` also exposes `expanded`, and keeps an `aria-labelledby` set on it when its trigger has no `id`; it dropped the attribute.

### Fixed

- The suggestions of a `VvInputText` and of a `VvTextarea` have the roles a screen reader expects: a grid named as the field, a row for each suggestion, and the button that removes a stored one in a cell of its own. They were a `menu` with no item in it. The keys and the look do not change: the arrows go through the suggestions and their buttons as before. While the suggestions are open a query by label, as `getByLabelText`, finds the grid next to the field: `getByRole` tells them apart. The `SuggestionsRoles` story of `InputText` and the `LabelsFromDefaults` one of `Textarea` fail without the fix.
- A `VvIcon` that changes while it is on the page loads its new `src`, or draws its new `svg`, as one just mounted does: it read them once, so an icon of its own for a password shown and hidden, or for a language, was not drawn after the change. An answer that comes late, for the icon it was before, is dropped: it was registered under the name of the new one, for every other icon with that name too. While a page renders on a server, an icon that cannot be fetched no longer leaves an unhandled rejection, which can end the process of Node: the browser asks for it again, and reports it. The `IconChange` and `IconChangeWhileLoading` stories of `Icon` fail without the fix.
- The field of a `VvCombobox`, as the trigger of any `VvDropdown` with `role="listbox"`, says that it opens a list: its `aria-haspopup` is `listbox`. It was `true`, which stands for a menu.

## [0.0.43] - 2026-12-28

### Fixed

- The clear action of a `VvCombobox` and of a `VvSelect` takes `labelClear` from the `defaults` of the plugin, and a `VvButton` with `loading` takes `loadingLabel`: 0.0.42 left these two out. They read their own props alone, so an application in another language had "Clear" read out by a screen reader, and "Loading..." in sight on every button that did not set its own label. A label set on the component wins, an empty one included; one equal to the text of the library, as "Clear", counts as not set, as for all the `defaults`. The other props of `VvButton` take the `defaults` as before, only where the plugin registers the component. The `LabelsFromDefaults` stories of `Combobox`, `Select` and `Button` fail without the fix.

## [0.0.42] - 2026-12-28

### Fixed

- The buttons in a `VvInputText`, to show and hide a password, to step a number and to clear a search, take their labels, and the password one its icons, from the `defaults` of the plugin, as `loadingLabel` does, and follow them when they change with the language of the application. A component registered by the plugin, through `components` or `aliases`, keeps the labels it was installed with, as for all its `defaults`. They read the props of the field alone, once, so an application in another language had "Show password" read out by a screen reader unless each field set `labelShowPassword`. The `LabelsFromDefaults` story of `InputText` changes the language of a field; it fails without the fix.
- The close button of a `VvDialog` takes `labelClose` from the `defaults` of the plugin, for its name and for its tooltip, and the one of a `VvAlert` takes `closeLabel`. So do the buttons of a `VvInputFile`, with `labelAdd`, `labelReplace`, `labelDownload` and `labelRemove`, and the one that removes a suggestion of a `VvInputText` or of a `VvTextarea`, with `labelRemoveSuggestion`. They read their own props alone, so an application in another language had "Close" on every dialog that did not set `labelClose`. The other props of `VvDialog` and `VvAlert` take the `defaults` as before, only where the plugin registers the component. The `LabelsFromDefaults` stories of `Dialog`, `Alert`, `InputFile` and `Textarea`, and the one of `InputText`, fail without the fix.

## [0.0.41] - 2026-12-28

### Fixed

- On a phone the list of a `VvCombobox` with `searchable` ends above the on-screen keyboard. With the `mobile` modifier, the default, it covers the page: its last options and the "Close" button were under the keyboard, and a finger that scrolled on took the page behind with it, and the search out of sight. It opened too high, with no search in sight, when the keyboard was open already for another field. A `VvDropdown` above a trigger the keyboard covers moves up too. The `OnScreenKeyboard` story of `Combobox` and `OnScreenKeyboardOnTrigger` of `Dropdown` fail without the fix.
- On an iPhone "Done" on the keyboard leaves the list of a `VvCombobox` open, with more options in sight and the focus in the field. "Done" takes the focus out of the search to hide the keyboard, and the list closed with it.
- A `VvDropdown` whose `size` is turned off after it was opened leaves its height and its width to the stylesheet. It kept the last `max-height` and `max-width` that `size` had given it, so a long list stayed as high as the room it had then. The `SizeOff` and `SizeOffOnScreenKeyboard` stories of `Dropdown` turn it off with the list open; both fail without the fix.

## [0.0.40] - 2026-12-27

### Changed

- The clear action of a `VvCombobox` and of a `VvSelect` with `showClearAction`, and the one of a `VvInputText` with `type="search"`, is in the page only while there is a value to clear. An empty field drew it disabled: a grey X that read as a value to remove, and that kept the chevron of a combobox or of a select away from the border. A click on it gives the focus to the field, where it was lost with the button, unless the list of the combobox is open; `autoOpen` does not open the list on it. A rule of an application on `.vv-select__action:disabled` or on a disabled `.vv-input-text__action` that hides the button of an empty field is no longer needed. The `ClearAction` stories of `Combobox` and `Select`, and `SearchClear` of `InputText`, clear a field; all fail without the change.

### Fixed

- A press on the clear action of a `VvCombobox` with the list open leaves the list open and the focus in it: in the search with `searchable`, and otherwise on the option that has it, or on the first one when that option goes with the value, as the one of a value that is not among the `options`. The button took the focus and lost it as it was disabled, so the list closed and what was typed next was lost. The `ClearActionInOpenList` story of `Combobox` clears and searches again, and `ClearActionOnUnlistedOption` clears from such an option; both fail without the fix.
- The clear action of a `VvInputText` with `type="search"` and a `debounce` empties the model at once, and the field with it. The text stayed for the time of the `debounce`, and what was typed meanwhile was added to it. The `DebouncedClear` story of `InputText` types right after a clear; it fails without the fix.
- A press on the heading of a group in a `VvCombobox` leaves the focus in the search. The heading took it, and what was typed next was lost. In a `VvDropdown` with a `VvDropdownOptgroup` the focus goes back to the item, and the arrows go on from there, unless a control in the slot of the heading took it or sent it elsewhere. The heading has no `tabindex` any more, which its `role="presentation"` does not allow, so a list with groups passes the checks of axe: it failed `aria-required-children` and `presentation-role-conflict`. The `EnterOnOneGroup` story of `Combobox`, and `PressOnOptgroup` and `PressOnOptgroupInShadowRoot` of `Dropdown`, press a heading; all fail without the fix.

## [0.0.39] - 2026-12-26

### Fixed

- `Enter` opens a `VvCombobox` with `searchable` and leaves the focus in the search. The key opened the list as it went down and was released in the search, which took it as an answer: the focus went to the first option, and with a single option the list closed again with that option chosen, or taken back if it was chosen already. The search now answers to the next press. The `EnterOpensSearch` story of `Combobox` opens a list of one option; it fails without the fix.
- A `VvDropdown` in a `<dialog>`, as `VvDialog`, is `fixed` when no `strategy` is set, the list of `VvCombobox` and the suggestions of `VvInputText` and `VvTextarea` included. The panel of the dialog clips an `absolute` one, so `size` capped it to the room under the field inside the panel, which is nothing in a low dialog or under its last field: the list opened a few pixels high, or with no height at all. It now goes past the edge of the panel, as the one of a native select. A `strategy` that is set, `absolute` included, stays as it is. The `LowDialog` story of `Combobox` opens a list in a dialog as low as its field; it fails without the fix.
- A `VvDropdown` that fits on neither side of its trigger opens where there is more room, when the side asked for has less than 160px. It stayed there with the few pixels it had: a list of 20 options was 15px high in a field at the bottom of the window. With more room than that it stays on the side asked for and scrolls, as before, so that it does not change side while a search shortens it. A `flip` with options of its own follows those. The `LongListNearViewportBottom` story of `Dropdown` opens a long list at the bottom of the window; it fails without the fix.
- In Safari a `VvDropdown` that opens while its trigger moves, as a `VvCombobox` with `autoOpen` in a `VvDialog`, raises no `ResizeObserver loop completed with undelivered notifications` error. Safari measures an element in motion anew at each read, so the dropdown, placed again in reply to its own resize, changed size once more, up to a dozen times in an opening. It is now placed a frame after the resize. The `NoResizeObserverLoop` story of `Dropdown` moves the trigger at each resize; it fails without the fix.

## [0.0.38] - 2026-12-24

### Fixed

- Back on Android closes an open `VvDropdown`, and so the list of `VvCombobox`, the suggestions of `VvInputText` and `VvTextarea` and a context menu, as it closes a native select. It acted on what was under the dropdown: it left the page, or closed the `VvDialog` around the field with what was typed in it, which showed most with the `mobile` modifier, where the list covers the screen. It now closes what was opened last, a nested dropdown before the outer one and a dropdown before the dialog around it, `keepOpen` or not, and gives the focus back as `Esc` does; with `keepOpen` the dropdown closes too, as on `Esc`. An open dropdown out of sight, in a closed dialog or in a page kept by a `KeepAlive`, leaves Back to the rest of the page. It goes through the `CloseWatcher` of the browser (Chrome 126, Firefox 149, Safari 27.3) and not through its history; where it is missing nothing changes. `Esc` works as before, with one exception: a listener that calls `stopPropagation()` on its `keydown` and not `preventDefault()` kept the dropdown open, and now the browser closes it. The `CloseRequest` and `CloseRequestHidden` stories of `Dropdown`, `NestedCloseRequest`, and `CloseRequestInDialog` and `CloseRequestInKeepOpenDialog` of `Combobox` send the request of the browser; all fail without the fix.
- The arrow keys scroll the list of a `VvDropdown` to the item they reach, `VvCombobox` and the suggestions of `VvInputText` and `VvTextarea` included. The focus moved on with no scroll, so past the items in sight, or from the first one up to the last, it went where nobody could see it. The list scrolls as little as it takes, and the page stays where it is. `Enter` in the search of a `VvCombobox`, which goes to the first result, takes the list there too, and so does the opening of a list that starts with more disabled items than it shows. The `ArrowsInLongList` story of `Combobox` walks 200 options, `EnterPastDisabled` and `AutofocusPastDisabled` reach the first one past 50 disabled ones; all fail without the fix.
- `focusOnHover` moves the focus to an option when the mouse moves, and no longer when the options move under a still one. The browsers tell of an entered option in both cases, so with the mouse at rest on the list the arrows could not go past the options in sight, and in a `VvCombobox` opened from the keyboard, or filtered by a search, the focus left the search and the text typed next was lost. After a turn of the mouse wheel, too, the option under the mouse takes the focus as soon as the mouse moves. The `FocusOnHoverTouch` story of `Combobox` has a still mouse too; it fails without the fix.
- A `VvDropdown` opens with its list at the top again. Since 0.0.37 the list kept the scroll it was closed with, while the focus went to the first item, out of sight.

## [0.0.37] - 2026-12-23

### Fixed

- A `VvCombobox` stays open on a press on a disabled button in `dropdown::before` and `dropdown::after`, or on any other disabled control there. 0.0.36 kept the focus in the field by preventing the `mousedown`, which the browsers do not send from a disabled control, while they still move the focus out of the field: the list closed 50ms later. They do send a `pointerdown`, before the focus moves, with a mouse as on a touch, so the combobox gives the focus back to the element that loses it. The release of the mouse, any other press, a key, or a touch that turns into a scroll ends the wait: a press outside, `Tab` and `Esc` close the list as before, and the click of a button can move the focus elsewhere. The `PressInDropdownSlots` story of `Combobox` has a disabled button too, and finds the list open and the focus in the search; it fails without the fix.
- In Safari, a `VvCombobox` stays open on a press on a button or a link in `dropdown::before` and `dropdown::after`. Safari gives no focus to what is pressed there with the mouse and moves it to what is around the field, the `<dialog>` of a `VvDialog` or the body, so the list closed under the button, whose click still ran. The focus now goes back to the element that loses it, in the same way.
- The list of a `VvDropdown` keeps its scroll when the dropdown is placed again. To measure its items the dropdown clears the cap `size` gives it, and a list with no cap has nothing to scroll: the browser took it back to its top. Each choice in a `VvCombobox` with `multiple` did so, since it changes the hint of the option, and so did a scroll of the page, as the one that starts when the mouse wheel goes past the end of the list, or a change of the size of the window. It had done so since 0.0.25. The scroll is now kept through each placement. The results of a search are still read from the first one: what is typed in a field around the list, as the search or the field of `VvInputText`, takes the list back to its top, while options loaded later leave it where it is. The `ScrollKept` story of `Combobox` chooses an option down the list, resizes the window and searches; it fails without the fix.
- A `VvDropdown` with `strategy="fixed"` opened while something around it moves is placed again once that stands still, `VvCombobox` included. A `translate` or a `transform` on an ancestor holds a fixed element, so while a `VvDialog` moved in, the dropdown was measured on the dialog. The trigger is where it was at the end of the transition, so nothing told the dropdown to move: a combobox with `autoOpen` in a dialog opened at times with a list 0px high, away from its field, until the page scrolled or changed size. The end of a transition or of an animation of an ancestor now places it, in a shadow root too as long as both are in the same root. The `AncestorInMotion` story of `Dropdown` opens a dropdown in a panel in motion, which the `ScrollbarInDialog` story of `Combobox` met at random, and `AncestorInMotionInShadowRoot` does the same in a shadow root; both fail without the fix.
- A press on the backdrop closes a `VvDropdown` with the `dialog` modifier, which `@volverjs/style` shows from 0.1.42 on, or with `mobile` on a phone. The dropdown covers the page there and is the backdrop of its list, so a click on it was a click inside, and only `Esc` or a choice closed it; a `VvCombobox` closed, since the press took the focus out of its field. `keepOpen` keeps it open, as on a click outside, and so does a press that starts on the list, as a selection of text that ends on the backdrop. A dropdown of an application that sets `--dropdown-custom-position: true` by itself follows the same rule: a click on its own room, out of the list and of the slots, closes it. The `PressOnMobileBackdrop` story of `Dropdown` presses the backdrop on a phone; it fails without the fix.

## [0.0.36] - 2026-12-23

### Fixed

- A `VvCombobox` stays open on a press on what takes no focus in its dropdown, as a text, or the label of a checkbox, in `dropdown::before` and `dropdown::after`, or the room around them. The press moved the focus out of the field, to the body or to the `<dialog>` around it, and the list closed 50ms later, in a page as in a `VvDialog`. The focus now stays where it is, as on a press on the list itself since 0.0.35, so what is typed next still goes to the search. A press on a control, or on a custom element, which may hold one, is left to the browser, and so is a press on the backdrop of the `mobile` modifier, which closes the list as before. A disabled button there still closes the list: the browsers send no `mousedown` from it. The `PressInDropdownSlots` story of `Combobox` presses a text, the room of the dropdown and the label of a checkbox in a dialog, and finds the list open; it fails without the fix. `PressOnMobileBackdrop` presses the backdrop on a phone and finds the list closed.

## [0.0.35] - 2026-12-22

### Fixed

- A `VvCombobox` in a `VvDialog` stays open while the scrollbar of its list is dragged. A press on the scrollbar of the list of a `VvDropdown` moved the focus to the nearest element around the dropdown that takes it, the `<dialog>` of a modal among them, and out of the field: the combobox closed its list 50ms later, while the mouse wheel scrolled it with no trouble. A press on the list itself, on its scrollbar or between its items, now keeps the focus where it is, as in a native select, in every dropdown. A press on an item, or elsewhere in the dropdown, as on the backdrop of the `mobile` modifier, is left to the browser. The `ScrollbarInDialog` story of `Combobox` presses the list of a combobox in a dialog and finds it open with the focus in the search; it fails without the fix.

## [0.0.34] - 2026-12-15

### Changed

- The patch and minor releases `ncu` offers, taking only those published at least two days before: Storybook to 10.6.10, `vue` and `@vue/compiler-sfc` to 3.5.47, `vite` to 8.4.2, `vitest`, `@vitest/browser` and `@vitest/browser-playwright` to 5.1.2, `playwright` to 1.66.0, `@vitejs/plugin-vue` to 6.1.1, `vue-tsc` to 3.4.1, `eslint` to 10.17.0, `@babel/core` to 8.1.7 and its two presets to 8.1.5, `sass-embedded` to 1.109.0, `glob` to 14.0.9, `prettier` to 3.10.2, `@types/node` to 26.6.12 and `baseline-browser-mapping` to 2.11.44 among the development dependencies, `@iconify/vue` to 5.0.6 and `@tanstack/vue-virtual` to 3.13.60 among the runtime ones, which moves `@tanstack/virtual-core` from 3.19.13 to 3.20.0, and `@iconify/utils` to 3.1.8 and `yargs` to 18.2.1 among the optional ones, which the `generate-icons` bin uses. The peer dependency floors do not move. The install ran with `minimumReleaseAge` at two days, given on the command line, and the stories pass on a cold cache, as in CI, with no change. Held back: `@tanstack/vue-virtual` 3.14.0, `prettier` 3.10.3, `vite` 8.4.4 and `unimport` 7.2.1, published in the last two days, and `pnpm` 12.29.0: a standalone pnpm that switches to the version in `packageManager` fails to install it, as it failed with 12.28.0, since the native binary of `@pnpm/exe` is never put in place and every command then ends with `ENOEXEC`, so `packageManager` stays at 12.23.0.
- `glob` moves to 15.0.3, a major, among the development dependencies. It removes the stream functions and turns the iterators into plain iterables, none of which the build scripts call: they call `globSync` alone, and every pattern finds the same files on 14 and on 15. 15 walks in another order, though, and the build wrote the exports of `package.json` in that order: it sorted them with a comparator that returned a boolean, which is no order. The exports, `.` first, and the paths of `typesVersions` are now sorted by code point, so two builds write the same `package.json` whatever `glob` returns; the published `package.json` lists them in that order, with the same entries.
- `@json-render/core` and `@json-render/vue` move to 0.24.0 among the development dependencies, the version the registry and the catalog are typed and tested against. 0.24 lists no breaking change: it adds `evaluateStaticSpec`, server entry points and arrays of steps in `onSuccess` and `onError`, and `catalog.validate()` now checks the props of each component of a catalog with several components against its own schema and keeps the `on` bindings of an element. The registry, the catalog and the specs of the stories need no change, and the published declarations compile against it. The peer dependencies stay at `>=0.19.0`.
- Four majors stay behind. Storybook 11, out since 2026-12-01 and at 11.0.6 published on 2026-12-15, moves the addons, the Vitest addon and the Vue renderer together, and waits for a round of its own. `@antfu/eslint-config` 10.0.0 and `chokidar` 6 stay behind for the reasons given in 0.0.31, and `typescript` 7, which `.ncurc.yml` rejects, has no 6.x release past 6.0.3 to take.
- `@volverjs/style` moves from 0.1.36 to 0.1.40 among the development dependencies, the version the stories and the tests render with. The peer dependency stays at `>=0.1.28`, so an application gets what follows by updating `@volverjs/style`. 0.1.37 draws in `--color-word-2` the description of an option of `VvCombobox`, of the chosen value of a `VvSelect` and of a `vv-item` row, and the text other components drew in `word-3` or `word-4`, which missed 4.5:1 in the dark theme; it gives the track of a `VvCheckbox` switch a contrast that shows its state, and keeps the tile of the chosen value of a filled select visible while the field has the focus. 0.1.38 adds `zoom`, a transition of `vv-dialog` for a panel that covers most of the window, which `VvDialog` takes as `transition="zoom"`; an open dialog clips what overflows with `overflow: clip`, so the focus that `showModal()` gives in the `enter` hook no longer scrolls a panel that is still moving in; the `fullscreen` modifier gets its maximum sizes back without the custom properties; a `VvAlertGroup` in a middle position is centered without a translate, and the alerts of a stack wrap on a phone. 0.1.39 lets an application leave components out of the build with `$components-exclude`. 0.1.38 and 0.1.40 rewrite the `:has()` rules of the fields, the tooltip and the checkbox so that none comes before the subject of its rule: a `:has()` of an application on a container high in the page no longer restyles every field at each change of the DOM in Chrome. No component changes: the markup of this version is what the rules look for, and every story passes against it, axe included in both themes.

### Fixed

- A `keepOpen` `VvDialog` stays open on a second `Esc` in a row. It prevented only the `cancel` of the dialog, and the browser lets a page refuse that once per user activation: two `Esc` in a row, or one after a first `Esc` spent elsewhere, closed the dialog and lost what was typed in its form. The dialog on top now also prevents the `keydown` of `Esc` while it is open, wherever the focus is, on the body included, and a prevented `keydown` sends no `cancel` at all. A dialog shown over it still closes on `Esc`, since only the dialog on top takes the key; a focus in another dialog and a search field with a text, which `Esc` clears, keep the key too. A close the page cannot refuse, as the back gesture of a phone, still closes it, and the model follows as before. The native `cancel` of `Esc` no longer reaches the `keepOpen` dialog on top: a listener that reacts to the key listens to `keydown`. The `KeepOpenEscape` story of `Dialog` presses `Esc` in a field, on the body, in a search field with and without a text, over a second dialog and in a shadow root inside a dialog of the page, and `KeepOpenEscapeKeepAlive` leaves the page of a dialog kept by a `KeepAlive`; both fail without the fix.
- A single choice in `VvCombobox` gives the focus back to the field. The list closed with the focus inside it, on the option clicked or in the search, and the focus fell on the body: out of the field for the keyboard and for a screen reader, and out of a dialog around it. With `autoOpen` the list stays closed when the focus comes back, as after `Esc`. A `multiple` combobox, and one with `keepOpen`, keep the list open and the focus where it is. The `FocusAfterChoice` and `AutoOpenFocusAfterChoice` stories choose an option with the mouse and with the keyboard and find the focus on the combobox and the list closed; both fail without the fix.
- A `VvDialog` open in a page kept by a `KeepAlive` is modal again when the page comes back. Taken out of the document, the dialog left the top layer, and back in it the dialog stayed open but not modal: no backdrop, the page behind it within reach and no `cancel` on `Esc`. It is now shown as modal again, on top of the dialogs already open, and the dialogs of the page in the order they were shown in, so a dialog shown over another one stays over it; a page that moves on again in its own `activated` hook, as a guard that redirects, leaves them open for the next time. While the page is away, a click in the page shown in its place no longer closes a dialog of the page left as a click outside. The `KeepOpenEscapeKeepAlive` story opens a second dialog over a `keepOpen` one, leaves the page, comes back with a click and finds both dialogs modal, the second one on top; it fails without each of the fixes.

## [0.0.33] - 2026-12-09

### Changed

- `pressed`, on `VvAction`, `VvButton` and `VvDropdownAction`, is unset by default instead of `false`, so a toggle that is off is told apart from a button that is not a toggle. `true` or `false` renders `aria-pressed="true"` or `"false"`, and the off state is announced as "toggle button, not pressed", as the WAI-ARIA button pattern asks; unset renders no `aria-pressed`. A `VvButton` with `toggle`, and every button of a `VvButtonGroup` with `toggle`, always renders it: an unselected one rendered none, and a screen reader announced it as a plain button. A `menuitem` still takes none, and a dropdown trigger still says it is open through `aria-expanded` alone. The `pressed` class is unchanged. A button that is not a toggle and passed `:pressed="false"` should leave the prop unset, or it now reads as a toggle that is off. The type of the resolved prop is `boolean | undefined`. The `Pressed` story of `ButtonGroup/Toggle` and the toggle stories of `Button` fail without the change.
- The options of `VvCombobox` can be drawn as items, a tile, a title and a description, through three keys `OptionsProps` gains, read like `labelKey` as a property path or a function of the option: `descriptionKey`, the second line; `avatarKey`, the image of a `VvAvatar` on the tile, which shows the initials of the label when an option has none; and `iconKey`, an icon on the tile, for an option that stands for no record, such as "All agents" in a filter. `useOptions` returns `getOptionDescription`, `getOptionAvatar` and `getOptionIcon`. With one of the keys set the default content of the `option` slot is the anatomy of the option, `media` with the tile and `content` with `title` and `description`, and the slot props gain `description`, `avatar` and `icon`, so a slot that redraws a part keeps the rest. The component draws no check on a chosen option: the `quiet` modifier of the dropdown does. Without `badges` the closed field repeats a single chosen option on one line, a smaller tile, the title, then the description, which shrinks to nothing before the title loses a letter; with `badges` each badge gets the small tile before its label, and a `multiple` combobox without `badges` keeps the labels joined. Every tile carries the `surface` modifier, `sm` in the field and in the badges, and is hidden from assistive technologies, since the label next to it says the same. With none of the keys set nothing changes. The keys need `@volverjs/style` 0.1.36, which styles the elements of the option and of the value and the `sm` avatar: with an older version they render unstyled. The peer dependency stays at `>=0.1.28`, since the keys are opt in. The json-render catalog takes the three keys, the fields `description`, `avatar` and `icon` of an option, and `dropdownModifiers`. `ItemOptions`, `ItemOptionsBadges` and `ItemOptionsIcon` open the list, find each option with its tile, its label and its description, choose one and find it on one line in the field or in a badge, and check both themes with axe; an `ItemOptions` story of the registry renders a spec with the keys.
- The default filter of `VvCombobox` searches the description as well as the label, and ignores accents and case in both, by the rules of no locale, so that a Turkish locale does not lower an "I" to a dotless "ı": "nicolo" finds "Nicolò", and a picker of people finds a person by the email kept in the description. A `searchFunction` is unaffected. `ItemOptions` types a domain found only in a description, in upper case, and a name without its accent, and `SearchInTurkishLocale` finds "İpek" for "ipek" and "ÉLODIE" for "elodie" with a Turkish default locale, where stripping the accents before lowering the case found neither.
- `VvAvatar` takes a `name`: without an image and without a slot it shows the initials of the first two words of the name that start with a letter or a digit, upper case, so "[bench] S1" gives "S" and "CAI - Marche" gives "CM", and a name in a script without case keeps its first two characters. A `Name` story draws the initials of nine names, Latin, Greek, Cyrillic and Chinese among them, and checks both themes with axe.
- A consumer of `VvCombobox` bound with `v-model:search` and a `debounceSearch` gets the text typed after the delay it asked for, as documented, and no longer at every key (see the fix below).
- The clear action of `VvCombobox` empties the search field too. It emitted `update:search` with an empty text and left the field alone, so the text typed stayed there unless the parent bound `v-model:search`; it now empties the field and the model, and emits `update:search` and the deprecated `change:search` only when the search held a text. A `ClearSearch` story types a search, clears the combobox and finds the search empty and one `change:search` for each `update:search`.
- A `VvAvatar` with a `name` takes it as its accessible name, and as the text of its image, in place of "avatar". An avatar whose slot replaces its image names itself as well, with its `name` or "avatar": it had no name at all, since only the image it no longer shows was named. The `Name` story finds the name on an avatar with a slot over its image.
- The `quiet` modifier of `VvDropdown`, which `VvCombobox` takes in `dropdownModifiers`, and of a `multiple` `VvSelect`, comes with `@volverjs/style` 0.1.36: the chosen option takes a neutral surface and a medium weight, and in the list of a combobox a check at the end of the row, which the style draws. An application turns it on for every combobox with `defaults: { VvCombobox: { dropdownModifiers: 'mobile quiet' } }`. With an older version of the style the modifier draws nothing. A `Quiet` story chooses an option in a plain list and in one drawn as items, and finds the check on the chosen row alone; `MultipleQuiet` finds the neutral surface on the checked option of a multiple select.
- `@volverjs/style` moves from 0.1.35 to 0.1.36 among the development dependencies, the version the stories and the tests render with. The peer dependency stays at `>=0.1.28`, so an application gets what follows by updating `@volverjs/style`. 0.1.36 styles what the keys of `VvCombobox` draw: the anatomy of `vv-dropdown-option` (`__media`, `__content`, `__title` and `__description`, the description on one line), the chosen value of `vv-select` on one line (`__value-media`, `__value-title` and `__value-description`, laid out in a grid and spaced by margins, so that the description shrinks to nothing before the title loses a letter), `__badge-media`, the tile before the label of a badge, 2px from its edges, and `vv-avatar--sm`, the 20px tile of the value and of a badge. It adds the `quiet` modifier of `vv-dropdown` and of a `multiple` `vv-select`, and on the tinted rows of the default look the description of an option takes the readable role of the surface of the row, as the row does. No component changes for it: the markup of this version is what the new rules look for. `Quiet` and `MultipleQuiet` find the check and the neutral surface, which 0.1.35 does not draw, and the stories of the item options check both themes with axe against the published package.

### Fixed

- A toggle that was pressed and then released keeps no `aria-pressed=""`: `VvAction` bound `ariaPressed` and `ariaLabel`, which Vue sets as properties of the element, and a property set back to `undefined` became an empty attribute instead of being removed. Chrome showed no pressed state for it, so a screen reader announced a plain button. `VvAction`, `VvProgress` and the step, password and clear actions of the fields now bind `aria-pressed` and `aria-label` as attributes, which Vue removes on `undefined`; an `aria-label` taken away from a `VvButton` leaves it, instead of naming it with an empty string. The `AriaRemoved` story of `Button`, which takes both away, and the `PressedChange` story of `Button/State` fail without the fix.
- A `VvNavItem` takes no `aria-pressed`, whatever `pressed` says: it gives `role="menuitem"` to its `VvAction` as an attribute, and `VvAction` kept `aria-pressed` off a menu item only when a dropdown gave the role, so a `pressed` item rendered `aria-pressed="true"` on a `menuitem`, which axe refuses. The `ItemPressed` story of `Nav` fails without the fix.
- A toggle `VvButton` with a `value` is pressed when the model holds that value. A click wrote `value` in the model, but the pressed state compared the model with the `name` of the button, or with its generated id: in `<VvButtonGroup v-model="view" toggle>` with `<VvButton value="list" />` and `<VvButton value="grid" />`, neither button ever took the `pressed` class or `aria-pressed="true"`. A button without a `value` is pressed by its name, as before. The `PressedByValue` story of `ButtonGroup/Toggle` and the `TrueFalse` and `YesNo` stories of `Button/Toggle` fail without the fix.
- A button selected in a toggle `VvButtonGroup` with `multiple`, or in a toggle `VvButton` with an array model, emits `update:modelValue` with a new array. It pushed its value into the array of the prop, so the model changed only when that array was deeply reactive, and an `@update:model-value` listener, or a `shallowRef` behind the model, heard nothing; a button deselected already emitted a new array. The `MultipleUpdate` story of `ButtonGroup/Toggle` fails without the fix.
- `VvCombobox` emits `update:search` once, with the latest text typed, when `debounceSearch` is over: the keys typed within the delay make a single update. The search field was bound to the model, so `update:search` went out at every key, and the watcher on the debounced text emitted it once more when the delay was over: a consumer that looks records up on `update:search` sent a request for every key, and then a second one for the last text. The field now keeps the text typed, and the model follows it after the delay. With `debounceSearch` at 0, its default, the model still follows every key, without the second emit. `change:search`, deprecated, goes out with it. A text the parent sets reaches the field at once and is no longer emitted back after the delay, and the clear action empties the search field (see above). A `DebouncedSearch` story types four letters with a delay of 300ms and counts one `update:search`, after the delay; without the fix it counts five. The model takes the text of the field whenever the delay ends on a text it does not hold, so a search cleared and typed again within the delay reaches it too, as `ClearAndRetype` finds.
- An item of `VvDropdown` with `focusOnHover`, as the options of `VvCombobox` are by default, takes the focus under a mouse alone. It took it on `mouseenter`, which a tap on touch fires before the click: after typing in the search a tap on an option showed the ring of the keyboard focus, since a focus moved by script after a key keeps the keyboard modality, and the colour of the focus stayed on the last option touched. The item now takes the focus on `pointerenter` from a mouse; on touch the focus stays where it was, and the keyboard and the mouse work as before. A `FocusOnHoverTouch` story types in the search, enters an option as a tap does and finds the focus still in the search, then enters another with the mouse and finds the focus on it; without the fix the tap moves the focus to the option.

## [0.0.32] - 2026-11-27

### Changed

- `@volverjs/style` moves from 0.1.34 to 0.1.35 among the development dependencies, the version the stories and the tests render with. The peer dependency stays at `>=0.1.28`, so an application gets what follows by updating `@volverjs/style`. The select of `VvSelect`, the textarea of `VvTextarea`, the file input of `VvInputFile` and the slider of `VvInputRange` are styled as the control of the field alone, a child of the wrapper of the field: a control of the same type in the `before` or `after` slot, such as a native select in the `before` slot of a `VvSelect`, no longer takes the paddings and the 52px height of the field, and a disabled one no longer dims the whole field. The floating label of `VvInputText` and `VvTextarea` reads the placeholder of the field's own control: an input with a placeholder in the `after` slot of a `VvInputText`, or in either slot of a `VvTextarea`, kept the label down over the text typed while a `debounce` held back the model, from which the components set `dirty`. With `$zero-specificity-for-components: false` the rules of the input of `VvInputText` get back the specificity of 0.1.33, which 0.1.34 had raised. No component changes: each control already sits where the new selectors look for it. A `BeforeSelect` story puts a disabled native select in the `before` slot of a `VvSelect` and finds the field at full opacity and the select in the slot lower than the field's own; with 0.1.34 the field is at half opacity and both selects are 52px tall.

### Fixed

- A `time` or `datetime-local` field of `VvInputText` with a `step` below one second, such as `0.5` or `0.001`, shows the milliseconds of its model and reads those typed. With a `Date` or an ISO model, a value with a fraction of a second, as the browser writes it for such a step (`12:30:00.500`), threw an error that nothing caught, so the model was not updated, and the field showed the model to the second at most. A fraction of one to three digits is now read in local time like the rest of the value, and the field writes the milliseconds of the model, and of `min` and `max`, unless they are 0. `TypeTimeMilliseconds` and `TypeDateTimeMilliseconds` render a model with milliseconds, find them in the field, then type a time with a fraction and find it in the model; without the fix the field shows the seconds only and the model does not change.
- A `storageKey` changed while `VvInputText`, `VvTextarea` or `VvAccordionGroup` is mounted leaves the item of the previous key in the storage, as it was. The storage of the previous key was removed, though another field with the same key could be using it, and then kept running: it shared the value with the storage of the new key and wrote it back under the previous key at every change, so the removed item came back with the values added after the change. Every key now has a storage of its own, stopped when the key or `storageType` changes and when the component is unmounted, which also stops the listeners a field left behind, and it writes at once, so a value changed in the same tick as the key is not lost. The storage of a new key also took its format from the value of the previous one: the name of the open accordion of a `VvAccordionGroup` without `collapse`, a string, was written bare, so that the next mount could not read it back, and a key emptied from another tab got the previous history back. It now takes its format, and the value it falls back to, from the default of the component, as at the first mount. As before, a new key with nothing stored starts from the value of the previous one, and a change of `storageType` alone moves the same key to the other storage. The component now also follows a write under its key from elsewhere, from another component on the page or from another tab: it kept the copy it read when the key was bound, so two fields on the same key overwrote each other's history, and the next change of one wrote back what the other had removed. A `StorageKeyChange` story of `VvInputText` types in a field, changes its key, types again, and finds the previous item unchanged; without the fix it is removed, and without the removal it gets the value typed under the new key. A `StorageKeyChange` story of `VvAccordionGroup` opens an accordion and changes the key; without the fix the new key holds `a-2` bare.
- With `experimentalFeatures.forceInputSuggestions`, a `VvInputText` that has been a `password` keeps no history while it is mounted. An application that shows the password by moving the `type` prop to `text`, instead of using the toggle of the field, gave the field a key while it was `text`, and a blur in that state stored the password in clear in the browser storage. A field mounted as `text`, the password shown from the start, keeps a history like any text field until it becomes a password, and then removes the values it stored, in one write for each key it had: a change of `name` leaves the item of the previous name, and the new one starts from it. Another field on the same key loses them as well, and its next value does not write them back. Two fields swapped to show a password, with `v-if` or a `key`, are two fields: the one that shows it needs an empty `storageKey`. The toggle of the field changes the type it renders, not the prop, and was not affected. A `ForcedSuggestionsShownPassword` story shows the password that way twice, types it and leaves the field, and finds it nowhere in the storage, while a text field next to it keeps its history; without the fix the password is stored. `ForcedSuggestionsMountedShownPassword` starts with the password shown, types two values, renames the field, and finds both values gone from both names once the field is a password again. `ForcedSuggestionsSharedShownPassword` adds a second field with the same name after the password was stored, hides the password and types in the second field: the password is nowhere in the storage, while without the fix the second field writes it back.

## [0.0.31] - 2026-11-26

### Changed

- The patch and minor releases `ncu` offers, taking only those published at least two days before: Storybook to 10.6.8, `vue` and `@vue/compiler-sfc` to 3.5.46, `@vueuse/core` to 15.1.0, `@json-render/core` and `@json-render/vue` to 0.23.2, `@babel/core` to 8.1.3, `terser` to 5.51.4 and `baseline-browser-mapping` to 2.11.39 among the development dependencies, and `@tanstack/vue-virtual` to 3.13.54 among the runtime ones, which moves `@tanstack/virtual-core` from 3.19.11 to 3.19.13. `@json-render` 0.23 lists no breaking change, and `@vueuse/core` 15.1.0 adds nothing to `auto-imports.d.ts`. The peer dependency floors do not move. `pnpm` moves to 12.23.0, its `latest` release, and `packageManager` with it. The install ran with `minimumReleaseAge` at two days, given on the command line. Held back: Storybook 10.6.9, `vite` 8.4.0, `@types/node` 26.6.7 to 26.6.11, `vitest` 5.1.2 and `pnpm` 12.24.0, published in the last two days, `@antfu/eslint-config` 10 and `chokidar` 6, majors held back for the reasons below, `typescript` 7, which `.ncurc.yml` rejects, and `@volverjs/style`, which moves on its own branch.
- `glob` moves to 14.0.6, a major, among the development dependencies. It matches the magic part of a pattern with minimatch 11 in place of a regular expression, closer to Bash in some edge cases, and starts an `ignore` pattern that begins with `/` where any other pattern with `/` starts. The build scripts call `globSync` alone, with the extglob patterns that pick the components and the directives and the ones that collect the declarations, none of them an `ignore` with `/`, and every pattern finds the same files on 13 and on 14.
- `unimport` moves to 7.0.3, a major, among the development dependencies. Its one breaking change makes `acorn` an optional peer dependency. `vite.config.ts` reads only `builtinPresets` from it, to drop the types from the `vue` preset, and the presets are the same in 6.5.0 and 7.0.3: `auto-imports.d.ts` and `.eslintrc-auto-import.json` come out unchanged. `unplugin-auto-import` 21.1.0, its latest release, still depends on `unimport` 6 and keeps its own copy of 6.5.0, so two versions are installed until it moves.
- `vitest`, `@vitest/browser` and `@vitest/browser-playwright` move to 5.1.1, a major, among the development dependencies, and leave `.ncurc.yml`. It held them back because `@storybook/addon-vitest` peered on `vitest ^3 || ^4`, and it has peered on `^4 || ^5` since 10.6.5 at least. The stories need no change. On a cold cache, as in CI, Vite found `dot-prop` in the middle of the run, optimized again and reloaded the page: Vitest 4 recovered, while the tester of Vitest 5 never got its iframe back and every file after the reload timed out. `dot-prop` is reached only through `useOptions`, an auto-imported composable, which the dependency scan does not see, so `vitest.config.ts` now lists it in `optimizeDeps.include` and the reload no longer happens. Vitest 5 needs Node `^22.12` or `>=24` to run the tests, which `AGENTS.md` now asks of a contributor; the published package still declares `>=20.19`. The rejection had also hidden every patch of Vitest 4 from `ncu`: 4.1.12, out since 2026-10-15, had never been taken, and `.ncurc.yml` now says how to check the patches of a package it rejects.
- Two majors stay behind. `@antfu/eslint-config` 10 turns on `antfu/reasonable-newline`, which asks for line breaks in lists, objects and ternaries it finds too dense: `CI=true pnpm lint` fails with 263 errors in 64 files, among them 22 components, 23 stories and 9 composables. `--fix` rewrites them all, but either that rewrite or turning the rule off is a choice of style for a change of its own, and a rewrite of 64 files would conflict with every open branch. `chokidar` 6 needs Node 22.22 or later, where the package declares `>=20.19`, and it is the optional dependency the `generate-icons` bin watches with, so it would raise the Node an application needs for `generate-icons --watch`; the API the script uses does not change.
- `@volverjs/style` moves from 0.1.29 to 0.1.34 among the development dependencies, the version the stories and the tests render with. The peer dependency stays at `>=0.1.28`, so an application gets what follows by updating `@volverjs/style`. 0.1.34 fixes content in the `before` slot wider than the row of the field, such as the badges of the addresses in a Cc field, which squeezed the input to 0px, so that it could no longer be seen or clicked, in `VvInputText`, `VvSelect`, `VvCombobox` and `VvInputRange`: the row now wraps, and the control keeps at least `min(10rem, 50%)` of it. In the same release the floating label of a `VvInputText` or a `VvSelect` with content before the control stays floated, an input in the `before` or `after` slot of `VvInputText`, such as a `VvCheckbox`, no longer takes the styles of the field nor dims it when disabled, and `floating` with `autoWidth` moves the text under the label. The versions in between needed no change in the stories. A `BeforeOverflow` story, by Francesco Bruno, adds a third address to a field 28rem wide and checks that `__inner` keeps at least 96px and that a click at the middle of the input reaches it; with 0.1.33 `__inner` gets 0px.

## [0.0.30] - 2026-11-26

### Fixed

- `VvInputText` keeps no history of what was typed in a field without a storage key. Leaving any field stored its value in a list in memory, and the next focus offered it back as a suggestion, without `storageKey` and without `forceInputSuggestions`: only the browser storage needed a key. An empty `storageKey`, the only way to keep one field out of `forceInputSuggestions`, did the same. The history now needs a key again, as it did before the `suggestions` prop came in 0.0.13 and as it does in `VvTextarea`; the `suggestions` prop is unaffected. A `NoStorageKey` story types in a field, empties it and finds no suggestion on the next focus, and `EmptyStorageKey` does the same with `storageKey: ''`; without the fix both find the value typed before.
- `experimentalFeatures.forceInputSuggestions` keeps the history of the text fields only: `text`, `search`, `url`, `tel` and `email`. Every field with a `name` kept one, so a `password` was stored in clear in the browser storage, and a `date`, `time` or `datetime-local` field listed its raw value (`2026-11-25T10:30`, or an ISO string in UTC) over its date picker. A field of another type still keeps a history when it is given a `storageKey`. What an earlier version stored stays in the browser storage under the `name` of the field: an application that turned the feature on with a `password` field should remove that item from the storage it used, `localStorage` unless `storageType` says otherwise. A `ForcedSuggestions` story fills a text, a password and a date field with the feature on, and finds the text alone in the storage and no suggestion on the date; without the fix the password is stored. A text field with an empty `storageKey` in the same story keeps no history.
- A `datetime-local` or `time` field no longer rewrites the model it shows. The field shows the model at its own precision, minutes unless `step` asks for seconds, and merged that value back as soon as it rendered: `09:29:29.917Z` became `09:29:00.917Z` with no input. Editing the field now sets the milliseconds too: `11:00` on a model with `.917` gave `…:00.917Z`. With a `debounce`, typing back the value the field showed drops the one typed before it, still waiting for its timer. A `TypeDateTimeEdit` story renders a model with seconds and milliseconds, finds it unchanged, then edits the field and finds the exact instant it shows; without the fix the model changes on render. `TypeDateTimeRevert` types another value and then the one shown, with a `debounce`, and finds the model unchanged.
- A `date` or `datetime-local` field moved from the 31st of a month to a shorter one lands on the day picked. The year, the month and the day of a `Date` or ISO model were set one at a time, so the 31st of January moved to February overflowed into March before the day was set: the 28th of February gave the 28th of March. A `month` field gave the 3rd of March, and now keeps the day of the model within the month picked, the 28th. `TypeDateMonthEnd` and `TypeMonthMonthEnd` move a model on the 31st of January to February; without the fix both land in March.
- A `date`, `time`, `month` or `datetime-local` field with an ISO model, emptied and filled again, gives the model an ISO string again. Emptying it emitted `''`, and the field forgot that the model was an ISO string, so the next value reached the model as the field writes it, `2026-11-25T10:29`, in local time with no zone. A model emptied to `''` by the application is treated the same way. `TypeDateTimeClear` empties a field with an ISO model and types back the value it showed, and finds that instant in the model; without the fix it finds the string of the field. `TypeDateTimeClearDate` does the same with a `Date` model.

## [0.0.29] - 2026-11-18

### Fixed

- `VvDropdown` closes when `Tab` takes the focus out of it. `Tab` past the last item moved the focus to the element after the dropdown, and `Shift+Tab` from the first one to its trigger, and the dropdown stayed open over the page, with its trigger at `aria-expanded="true"`, until a click outside or `Esc`: it closed on a click outside, on `Esc` and on an item, and on nothing else. In the chat widget of a consumer `Tab` from the last item of the header menu reached the close button of the header with the menu still drawn. The dropdown now closes when a `Tab` takes the focus out of it, and leaves the focus where the browser took it, on the trigger too: unlike `Esc`, it does not give it back. Only `Tab` closes it. A press on the trigger moves the focus to it before the click that toggles the dropdown, which closing on that focus would open again, and the pointer is left to the click outside, as before. A focus that leaves the window, for another tab or the address bar, leaves the dropdown open. A dropdown nested in another is inside it: `Tab` through the items of the nested one leaves both open, `Tab` or `Shift+Tab` from the nested one to an item of the outer one closes the nested one alone, and `Tab` past the last item of both closes both. Inside a shadow root the element the focus moves to is read in the dropdown's own tree, and an element of the page assigned to a `<slot>` inside the dropdown counts as inside it, and so does one a wrapper forwards to that slot through a slot of its own, in open and closed roots alike. In the top layer the dropdown is still in the document after its trigger. `keepOpen` keeps the dropdown open, as on a click outside. A field that opens its dropdown on focus keeps it closed when `Tab` takes the focus back to it, as after `Esc`, through `restoringFocus`. The list of `VvCombobox`, which already closed once the focus left the field, closes on `Shift+Tab` from its search or its first option back to the combobox, with `autoOpen` too, where the focus would open it again and take the focus back into it, so that `Shift+Tab` could not get past the combobox. The suggestions of `VvInputText` and `VvTextarea` close on `Tab` past the last one, where they stayed open over the next field, and on `Shift+Tab` from the first one back to the field. The stories press the browser's own `Tab` when they run in Vitest: the `Tab` of user-event moves the focus itself, with no render between the `focusout` and the `focus`, and missed the combobox with `autoOpen`. A `TabOut` story presses `Enter` on the trigger and `Tab` past the last item and finds the dropdown closed and the focus on the button after it; without the fix the dropdown stays open. `TabOutTopLayer` does the same in the top layer, `ShiftTabOut` from the first item to the trigger, `TabOutInShadowRoot` both in a shadow root, past a button of the page assigned to a `<slot>` among the items, `TabOutInClosedShadowRoot` the same in a closed one, `TabOutThroughForwardedSlot` and `TabOutThroughForwardedSlotInClosedRoot` with the button forwarded through a wrapper, and `NestedTabOut` on the multilevel dropdown goes through the cases of nested dropdowns: each fails without the fix. `TabOutKeepOpen` finds the dropdown open with `keepOpen`, and `TriggerClickWhileOpen` clicks the trigger with the focus on an item and finds the dropdown closed once and not opened again. `ShiftTabOut` on `VvCombobox` types in the search, moves between the search and an option with the list open, finds it closed on the combobox and reaches the button before it, and `AutoOpenShiftTabOut` does the same with `autoOpen`; `SuggestionsTabOut` on `VvInputText` finds the suggestions closed back on the field and past the last one: without the fix the list stays open, and with `autoOpen` the focus does not get past the combobox. The new stories of the dropdown and of `VvCombobox` check it open with axe.

## [0.0.28] - 2026-11-17

### Fixed

- An item of a `VvDropdown` menu closes the menu once it has run. A `VvDropdownAction`, or a `VvButton` placed inside a `VvDropdownItem`, ran its click and left the menu open, unless the handler called the `hide` of the `items` slot: a menu item that opened a view stayed drawn over that view until a click outside, and every consumer had to remember the `hide`. The item now tells its dropdown, which closes and, when the focus was on the item, gives it back to the trigger as on `Esc`, so that a keyboard user does not land on the body. The dropdown closes before the click handlers run, so a handler that opens a dialog or moves the focus elsewhere has the last word. An item of a nested menu closes the menu it is nested in too, and the item that opens a nested menu only opens it. A dropdown placed inside an item of another menu keeps the role that item gives to the actions in it, but only its own items close a menu: a button in its trigger or in its `before` or `after` slot, such as the close button of `VvCombobox`, would otherwise have closed the outer menu. A listbox is left alone, since the field that owns it decides when it closes, and so is a dropdown with `keepOpen`, which now keeps it open on an item as on a click outside: that is the way to keep a menu open after its items, for one whose items act in place. A `hide` already in a handler does no harm. An `ActionClick` story clicks an action and finds the menu closed and the focus on the trigger; without the fix the menu stays open. `ActionClickKeepOpen` finds it open with `keepOpen`. A `NestedClick` story on the multilevel dropdown opens the nested menu with a click, which leaves the outer one open, and finds both closed after a click on an item of the nested one; without the fix both stay open. A `NestedInItem` story places a dropdown with `keepOpen` inside an item of a menu and finds the menu still open after a click on a button in the `after` slot of the inner dropdown; without the boundary the menu closes. The new stories check the menu with axe. The `EnterOnItem` stories find the menu closed and the focus on the trigger after `Enter` and after `Space` on an action, and an option still leaving it open.

## [0.0.27] - 2026-11-17

### Changed

- The patch and minor releases `ncu` offers, taking only those published at least two days before: Storybook to 10.6.7, `vite` to 8.3.8, `vue` and `@vue/compiler-sfc` to 3.5.45, `eslint` to 10.15.0, `playwright` to 1.65.1, `prettier` to 3.10.1, `@babel/core` to 8.1.2, `@json-render/core` and `@json-render/vue` to 0.22.0, `@vue/test-utils` to 2.6.0, `@vitejs/plugin-vue` to 6.0.11, `sass-embedded` to 1.108.2, `glob` to 13.0.7, `@tsconfig/node18` to 18.2.8 and `baseline-browser-mapping` to 2.11.37 among the development dependencies, and `@tanstack/vue-virtual` to 3.13.52 among the runtime ones. The peer dependency floors do not move. `pnpm` moves to 12.21.0, its `latest` release, and `packageManager` with it; the switch worked without the `ENOEXEC` of earlier moves. `playwright` 1.65.1 runs the same build of Chromium as 1.64.1, so nothing new to download. The install ran with `minimumReleaseAge` at two days, given on the command line. Held back: `@json-render/core` and `@json-render/vue` 0.23.1 and `baseline-browser-mapping` 2.11.38, published in the last two days, `@antfu/eslint-config` 10, `glob` 14, `unimport` 7 and `chokidar` 6, which are majors, `typescript` 7 and `vitest` 5, which `.ncurc.yml` rejects, and `@volverjs/style` 0.1.32, which `feat/style-0.1.31` moves.

### Fixed

- `VvDropdown` moves the focus with the arrows inside a shadow root. The arrows found the focused item through `document.activeElement`, which inside a shadow root is the host, so in a custom element they read it as no item and moved the focus to the first one every time: the items past the first could not be reached with the keyboard. They now read the `activeElement` of the root that holds the dropdown, and look only at elements that take the focus: an `input` of type `hidden` no longer counts, and `aria-hidden="false"`, which hides nothing, no longer hides an element. `VvCombobox` reads the focus the same way when its list has opened, where inside a shadow root it took the focus back to the search from an option the user had reached. An `InShadowRoot` story moves through the items of a dropdown in a shadow root; without the fix the arrow leaves the focus on the first item.
- `VvDropdown` gives the focus back on `Esc`. It closed the dropdown and left the focus on the item it hid, so the focus fell on the body, in a custom element and outside one alike. When the focus was inside the dropdown it now goes back to the element the dropdown is placed against; to the element inside it that controls the dropdown, or else to the first one there that takes the focus, when that element is a wrapper, as the one of the `role="combobox"` of `VvCombobox`; and to the element that had the focus before the dropdown opened when there is no such element, as with the pointer of `useDropdownContextmenu`. A field that opens its dropdown on focus stays closed when the focus comes back to it this way: `VvCombobox` with `autoOpen` opened its list again at once, and the suggestions of `VvInputText` and `VvTextarea` took a second `Esc`. The dropdown exposes `restoringFocus` for a field of its own to do the same. A `KeyboardNavigation` story closes a dropdown with `Esc` and finds the focus back on its trigger, which carries `aria-hidden="false"`; without the fix it finds it on the body. A `WrapperReference` story places the dropdown against a wrapper with a hidden input before its trigger, and the `Keyboard` story of `VvCombobox` finds the focus back on the combobox, where `Space` opens the list again. `AutoOpenEscape` on `VvCombobox` and `SuggestionsEscape` on `VvInputText` find the list closed after `Esc`; without the fix it is open.
- `VvDropdown` answers a key only in the dropdown it was pressed in, and runs the item `Enter` or `Space` acts on once. Every open dropdown heard the keys on `window`: in nested dropdowns the outer one moved the focus too, so the arrows skipped an item, and `Esc` closed every level at once. Now `Esc` in a nested dropdown closes it alone and gives the focus back to the item that opened it, as a submenu does, and a second `Esc` closes the outer one. On `Enter` and `Space` the dropdown clicked the focused item, which a button or a link already does by itself: a `VvDropdownAction` ran its click twice, and the item that opens a nested dropdown opened it and closed it at once, so a submenu could not be opened from the keyboard. Inside a shadow root the target of the key is the host, so the dropdown clicked the host, and a `VvDropdownOption`, which only the dropdown clicks, was not chosen. The dropdown now clicks only an item the browser does not handle by itself (a button, a `summary`, a link or an `area` on `Enter`, a field or an editable element on any key), and reads the focused item in its own root, a closed shadow root included. An `EnterOnItem` story presses `Enter` and `Space` on an action and on an option and finds each run once; without the fix the action runs twice. An `EnterOnItemInShadowRoot` story does the same in a shadow root; without the fix the option does not run. A `NestedKeyboard` story on the multilevel dropdown opens the nested one with `Enter`, which without the fix leaves it closed, moves one item there with an arrow, closes it alone with `Esc` and the outer one with a second.
- `VvAction`, and so `VvDropdownAction`, no longer adds `aria-pressed` to the item that opens a nested dropdown while that dropdown is open. A `menuitem` takes no `aria-pressed`, and the state of the dropdown it opens is already in its `aria-expanded`: axe found the attribute not allowed on the item of a multilevel menu with its submenu open. `aria-pressed` now comes only from the `pressed` prop, and never on a `menuitem`; the `pressed` class keeps following the open dropdown. The `NestedKeyboard` story checks the menu with axe while both dropdowns are open; without the fix it finds the attribute.

## [0.0.26] - 2026-11-04

### Changed

- The patch and minor releases `ncu` offers, taking only those published at least two days before: Storybook to 10.6.4, `vite` to 8.3.5, `@babel/core` to 8.0.9, `@json-render/core` and `@json-render/vue` to 0.21.3, `sass-embedded` to 1.106.1 and `baseline-browser-mapping` to 2.11.33 among the development dependencies, and `@iconify/vue` to 5.0.4 and `@tanstack/vue-virtual` to 3.13.49 among the runtime ones, which moves `@tanstack/virtual-core` from 3.19.6 to 3.19.8. The peer dependency floors do not move. `pnpm` moves to 12.15.0, and `packageManager` with it, without the `ENOEXEC` of the earlier switches. The install ran with `minimumReleaseAge` at two days, given on the command line, so that the caret ranges resolve within the same window: `pnpm-workspace.yaml` keeps it at 0. The last round wrote `^10.6.2` and `^2.11.29`, and its lockfile resolved Storybook 10.6.3 and `baseline-browser-mapping` 2.11.30, which it listed as held back. Held back: Storybook 10.6.5, `baseline-browser-mapping` 2.11.34 and `pnpm` 12.16.1, published in the last two days, `@antfu/eslint-config` 10, `glob` 14, `unimport` 7 and `chokidar` 6, which are majors, and `@volverjs/style` 0.1.32, which `feat/style-0.1.31` moves.
- A second round of the patch and minor releases `ncu` offers, taking only those published at least two days before, with the same window on the install: Storybook to 10.6.5, `eslint` to 10.14.0, `vue-tsc` to 3.3.14, `@babel/core` to 8.0.10, `@json-render/core` and `@json-render/vue` to 0.21.4, `sass-embedded` to 1.107.1, `@types/node` to 26.6.6 and `baseline-browser-mapping` to 2.11.34 among the development dependencies, and `@iconify/vue` to 5.0.5 and `@tanstack/vue-virtual` to 3.13.51 among the runtime ones, which moves `@tanstack/virtual-core` from 3.19.8 to 3.19.10. The peer dependency floors do not move. `pnpm` moves to 12.16.1, its `latest` release, and `packageManager` with it: `ncu --target minor` offered 12.17.0, which npm tags `next-12`. Held back: `@babel/core` 8.1.0, `@tanstack/vue-virtual` 3.13.52 and `baseline-browser-mapping` 2.11.35, published in the last two days, `@antfu/eslint-config` 10, `glob` 14, `unimport` 7 and `chokidar` 6, which are majors, and `@volverjs/style` 0.1.32, which `feat/style-0.1.31` moves.

### Fixed

- `VvDropdown` with `triggerWidth` takes the width the trigger has when it opens, and follows it while open. The width came from a `computed` that read `offsetWidth`, which Vue does not track, so it was read again only when the coordinates or the strategy changed. A field in a sidebar, 63px wide with the sidebar closed, opened the dropdown again at 63px once the sidebar was open and the field 235px wide, since the dropdown opened at the same place; a trigger resized while the dropdown was open, aligned to its start, left it at the old width too. The width is now written by a middleware that runs first in every placement, from the size Floating UI measures for the trigger, and the dropdown is measured again after it, so `flip`, `shift` and `size` measure the dropdown at that width: before, `flip` measured the old one, and near the edge of the viewport could align the dropdown to the end of the trigger until the next placement. It works with `size` off too. The width is the one Floating UI measures, which keeps the fraction of a pixel and the scale of a `transform` on the trigger, where `offsetWidth` rounded it and left the transform out. A reference with no width, such as the pointer of `useDropdownContextmenu`, still leaves the dropdown to its content, and so does a hidden trigger, which gave it `width: 0px`. `size` now caps that width to the room left, as it does without `triggerWidth`: the cap was dropped for any reference, so wide items ran past the edge of the viewport. A dropdown with `--dropdown-custom-position`, as with the `dialog` modifier, still gets no width. An `apply` in `size` that wrote `rects.reference.width` on the dropdown to work around the bug is no longer needed. A `TriggerWidthAfterResize` story opens the dropdown with the sidebar closed, opens the sidebar and the dropdown again at the same place and finds it as wide as the trigger, then resizes the trigger while the dropdown is open and finds the dropdown following it; without the fix it stays at 63px. A `TriggerWidthAfterResizeWithoutSize` story does the same with `size` off.
- `VvNav` and `VvBreadcrumb` scroll sideways on a vertical turn of the mouse wheel. `@volverjs/style` draws the menu of the `tabs` modifier, and so the tabs of `VvTab`, and the list of `vv-breadcrumb` as rows that scroll only sideways with their scrollbar hidden, while a mouse wheel turns on the vertical axis: the items past the edge were out of a mouse's reach, with no scrollbar to drag either, and only a trackpad could swipe to them. Six tabs in a settings panel 383px wide left the last one unreachable. A vertical turn over the list now scrolls it sideways, at once: the lists scroll smoothly, and a smooth scroll that each step of the wheel restarted lost part of the distance. The browser keeps the event for a sideways gesture, a pinch to zoom, a list that fits or also scrolls vertically, and at the end the wheel heads to, so the page scrolls on past the list. It keeps it too over an element inside the list that can still scroll vertically, such as the items of a dropdown, for an event that cannot be cancelled, which keeps its default scroll, and for one another listener has cancelled already, such as a list nested in this one. A wheel that counts lines or pages rather than pixels scrolls the list by lines of 40px or by its width. A right-to-left list scrolls toward its left. `Wheel` stories of `Nav` and `Breadcrumb` turn the wheel over a list wider than its box and find it scrolled by the same distance, left alone at either end; without the fix the list does not move. The `Nav` one also finds the tabs left alone over a list inside them that can still scroll, for an event that cannot be cancelled or is cancelled already, on a list that scrolls vertically as well, and at either end right to left, across a range of widths, since Chromium can shift the range of a right-to-left list by a pixel, and scrolled by 40px for a line. The ends are found by scrolling the list and cancelling the event only if it moved, rather than worked out from the room, which held the page back at either end of such a list.

## [0.0.25] - 2026-10-21

### Changed

- Development dependencies updated within their majors, the patch and minor releases `ncu` offered: Storybook to 10.6.1, `vite` to 8.3.2, `vue-tsc` to 3.3.12, `eslint` to 10.12.0, `sass-embedded` to 1.105.1, `@volverjs/style` to 0.1.29, whose modifiers are the same as in 0.1.28, `@types/node` to 26.6.4 and `baseline-browser-mapping` to 2.11.27. The peer dependency floors do not move. `unimport` 7, a major, is held back, and so is `pnpm` 12.9.1, the package manager CI runs, which was a day old.
- A second round of the patch and minor releases `ncu` offers, taking only those published at least two days before: Storybook to 10.6.2, `vite` to 8.3.4, `vue` and `@vue/compiler-sfc` to 3.5.44, `vue-tsc` to 3.3.13, `eslint` to 10.13.0, `playwright` to 1.64.1, the three `@babel` packages to 8.0.7, `@json-render/core` and `@json-render/vue` to 0.21.1, `@vitejs/plugin-vue` to 6.0.10, `unimport` to 6.5.0, `sass-embedded` to 1.105.2, `zod` to 4.6.7, `prettier` to 3.9.10, `react` and `react-dom` to 19.3.1, `@types/node` to 26.6.5 and `baseline-browser-mapping` to 2.11.29 among the development dependencies, and `@tanstack/vue-virtual` to 3.13.47 among the runtime ones, which moves `@tanstack/virtual-core` from 3.17.11 to 3.19.6. The peer dependency floors do not move. `pnpm` moves to 12.14.0, and `packageManager` with it: the switch failed with the same `ENOEXEC` as the moves to 12.4.2 and 12.6.0, and `node install.js` inside `.tools/pnpm/12.14.0/node_modules/pnpm` repaired it again. `playwright` 1.64.1 runs a new build of Chromium, which `npx playwright install chromium` downloads. Held back: Storybook 10.6.3, `baseline-browser-mapping` 2.11.30 and `@iconify/vue` 5.0.4, published in the last two days, and `unimport` 7 and `chokidar` 6, which are majors.

### Fixed

- `VvInputText` keeps the year to four digits in every input type that has one. Without a `max` the browser takes a longer year, up to 275760 in Chrome, so a `datetime-local` let the user type `222222`. Only `date` had a default `max`, `9999-12-31`: `datetime-local` now defaults to `9999-12-31T23:59:59.999`, the last instant of 9999 so that no `step` goes past it, `month` to `9999-12` and `week` to `9999-W52`. A `max` passed to the component still wins. `DefaultMaxDate`, `DefaultMaxDateTime`, `DefaultMaxMonth` and `DefaultMaxWeek` stories set a six digit year on the input and find it out of range; without the fix the last three find it in range.
- `VvInputText` writes a `min` or a `max` given as a `Date` or an ISO string, the form `toISOString()` writes, in the format of the input, as it already writes the model. Both props declare `Date`, but the attribute was `String(value)`, `Wed Jan 02 2030 18:45:00 GMT+0100` or `2030-01-02T17:45:00.000Z`, which a date input does not read, so the limit was silently dropped. They now become `2030-01-02` for `date`, `2030-01-02T18:45` for `datetime-local`, `2030-01` for `month` and `18:45` for `time`, in local time and with the seconds when the `step` asks for them, like the value. `week` still takes only a string, since the model cannot format a week either. An empty `min` is no longer written as `min=""` or `min="null"`, and a `max` that cannot be formatted, such as an invalid `Date`, leaves the default `max` in place. An `EmptyLimits` story checks both. `DateLimitsDate`, `DateLimitsDateTime`, `DateLimitsMonth` and `DateLimitsTime` stories pass a `Date` or an ISO string and find the attributes in the format of the input.
- `VvInputText` shows the seconds of a date-like value when a string `step` is fractional. The step was read with `parseInt`, so `step="0.5"` became `0`, a whole number of minutes, and the seconds were dropped from the value shown and, with the fix above, from a `min` or `max` given as a `Date`: a `min` of `12:30:15` was written `12:30` and let the input take `12:30:00`. The step is now read with `Number`, which a number `step` already went through. A `DateLimitsTimeFractionalStep` story passes `step="0.5"` and finds the seconds in the limits.
- `iconPosition` on `VvInputText`, `VvTextarea`, `VvSelect`, `VvCombobox` and `VvInputFile`, and `capture` on `VvInputFile`, warn on a value they do not take. Both declared their check as `validation`, an option Vue does not know, so it never ran: a side such as `left`, which only `VvButton` takes, was accepted without a word, and the field drew no icon at all, since only `before` and `after` place one. An application that passes such a value now sees a Vue warning in development. An `InvalidPosition` story on `VvInputText` and an `InvalidCapture` story on `VvInputFile` record the console and find the warning.
- The json-render catalog offers `Button` the sides `VvButton` draws its icon on: `left`, `right`, `top` and `bottom`. It offered the `before` and `after` of the fields, which `VvButton` refuses, so a model following the catalog could only write a value that warned and left the icon on the left. `InputText` keeps `before` and `after`. A `ButtonIconPosition` story validates a spec with a button on each axis against the catalog and finds the icons on the right and on top.
- `VvDialog` follows a close the browser makes on its own, and opens again after it. With `keepOpen` the dialog prevents the `cancel` that `Esc` sends, but the browser lets a page prevent it only once per user activation, and `Esc` is not one: a second `Esc` in a row, or the first in a dialog opened before the user touched the page, sends a `cancel` that cannot be prevented, and the browser closes the dialog. The model stayed `true`, so a button that set it to `true` changed nothing and the dialog did not open again, and a button that toggled it took two clicks. The dialog now listens to its own `close` event and sets the model to `false`, emitting `close` as for any other close, which also covers a `dialog.close()` called from outside and a `<form method="dialog">`. A `KeepOpenClosedByBrowser` story closes the dialog as the browser does, finds the model `false` and the event emitted, and opens the dialog again. The model follows only a dialog that is still closed: when the component closes the dialog, the native `close` comes after the component's own, so a listener of `close` that opens the dialog again, as a wizard moving to its next step, keeps it open. A `ReopenOnClose` story opens it again from `@close` and finds it still open once the native `close` has come.
- `VvDropdown` emits `afterExpand` once open and `beforeCollapse` as it starts closing. `afterExpand` came only from the end of a leave transition while the dropdown was expanded, and `beforeCollapse` only from the start of an enter transition while it was collapsed, so on a normal opening and closing neither came at all: the opening emitted only `beforeExpand` and the closing only `afterCollapse`. Each event now comes from its own transition hook. `VvCombobox` listens to `afterExpand` to focus its search field, which the dropdown has already focused on opening: it now takes the focus back only when the focus is outside the dropdown, so an option the user reached while the list faded in, 300ms by default, keeps it. An `ExpandEvents` story opens and closes a dropdown and finds the four events in order; on 0.0.24 it finds only `beforeExpand` and `afterCollapse`. A `FocusMovedWhileOpening` story on `VvCombobox` focuses an option while the list fades in and finds it still focused after the transition.
- An `apply` passed in the `size` object of `VvDropdown` runs. The dropdown passed its own `apply`, which caps the dropdown, in place of the one in the options, so the consumer's never ran and nothing said so. Both now run, the dropdown's first. A `SizeApply` story shows the room below the trigger from its own `apply`; on 0.0.24 it stays empty.
- The spacers of `VvVirtualScroll` and `useVirtualScroll` no longer collapse inside a flex container along the scroll axis, such as a flex column holding a vertical list. Their style set only the `height`, or the `width` when horizontal, so they kept the default `flex-shrink: 1`, and an empty element has no minimum size: as soon as the rows overflowed the container, the browser shrank both spacers to 0. The rows then sat where the virtualizer did not expect them, the browser's scroll anchoring moved the offset to keep them in place, and the virtualizer drew the previous range, back and forth every frame: the list shook with no input and could not be scrolled much past the overscan. The style of both spacers now carries `flexShrink: 0`, which reaches an application that binds `startSpacer.style` and `endSpacer.style` itself, so a wrapper that added it is no longer needed. A `FlexColumn` story on `VvVirtualScroll` and one on `useVirtualScroll` scroll a flex column past the overscan and find each spacer as high as its style says; without the fix the end spacer measures 0. The `Horizontal` story, which worked around the bug with a `shrink-0` class on the spacers, now does without it and checks their width the same way.
- `useVirtualScroll` follows `getItemKey`, `overscan` and `horizontal` when they change, and `getItemKey` takes a ref. The three were read once, when the composable was called, so the virtualizer kept the values it was created with: `VvVirtualScroll` called `measure()` when `overscan` or `horizontal` changed, but as many rows as before were drawn past the viewport, and after a switch of axis the spacers turned while the virtualizer kept reading the scroll along the previous one. A reorder with the same count left the layout as it was too. The virtualizer keeps the size of each item by key but places the items by index, and rebuilds that layout only when an option it watches changes, so each row moved kept the size of the row that was at its index before. The only way out was `measure()`, which drops every measured size: the rows fell back to the estimate and the list jumped. A new function in `getItemKey` now rebuilds the layout from the sizes the virtualizer already has, so an application can hand it a new function when the order changes, for example from a `computed` over its items, and drop the call to `measure()`. `VvVirtualScroll` does it on every change of `items`, a reorder in place included. It no longer calls `measure()` when the number of items changes, which dropped every size measured so far at each page loaded at the end of the list, and still does when `estimateSize` or `horizontal` change. A `Reorder` story on `VvVirtualScroll` moves an item to the top in place, and one on `useVirtualScroll` replaces the array of rows it measures: both find each row as high as the layout says right after the move. Without the fix the row moved to the top is 120px high where the layout gives it 40. A `ChangeOptions` story drops the overscan and finds fewer rows drawn, then switches to horizontal, scrolls along it and finds both spacers drawn.
- `VvVirtualScroll` keeps each row with its item when the items change order. Without `getItemKey` an item was keyed by its index, so after a reorder the row at an index stayed where it was and only its content changed: what the row held of its own, the text typed in an input, the focus, the state of a component in the slot, stayed at the position instead of following the item, and a size measured for the item stayed there too. An object is now its own key, as long as the same object stays in the list, so its row and its size move with it. A primitive is still keyed by its index, since two equal values cannot be told apart. An item replaced by a copy, as an immutable update does, gets a new key, and its row is drawn anew: a list whose items carry an id passes `getItemKey`, as before. A `RowState` story types in the input of the third row, moves that item to the top and finds the text in the first row; keyed by index, the text stayed in the third.
- `VvDropdown` moves to the opposite side when the one it asks for has no room, and opens at the height of its items. `autoUpdate` positioned the dropdown while it was collapsed too, on the first pass when it mounted and whenever its ResizeObserver saw it hidden, with either strategy. Hidden, the dropdown is `display: none` and measures 0px, so the `size` middleware capped `max-height` to the room left below the trigger, 26px for the last row of a table near the bottom of the viewport. On open, `flip` measured the capped height, found that it fitted and kept the dropdown below, squashed to a strip a few pixels tall. `autoUpdate` now runs only while the dropdown is open, started once the dropdown is displayed, and `size` leaves alone a dropdown that measures 0, collapsed or inside a hidden panel. A cap left from an earlier opening misled `flip` the same way: before `flip` measures, a cap the items fill is now cleared, so the room the items need is what decides the side. `size` writes its cap on the element instead of through the template, which lets it measure the capped dropdown in the same pass and set it at its real height, and before the ResizeObserver reports the new size: an opening that changed the size from inside that observer would raise `ResizeObserver loop completed with undelivered notifications`. A negative room, a trigger scrolled out of the viewport, caps at 0 instead of writing a value the browser refuses. `FlipNearViewportBottom` and `FlipNearViewportBottomAbsolute` stories open a dropdown from a trigger 48px from the bottom of the viewport, with each strategy, and find it above the trigger and its list not scrolling; on 0.0.24 it stays below. A `ReopenAfterResize` story opens a capped list, grows its container and opens it again above the trigger at the height of its items, where the old cap kept it below. A `NoResizeObserverLoop` story opens a list taller than the room three times and records no error.
- `VvDropdown` follows the items that change while it is open, as a list filtered by a search or options loaded late. A dropdown capped by `size` keeps the size of its cap whatever the number of its items, so its ResizeObserver reported nothing and the dropdown stayed where it was: below the trigger and scrolling, after the list shrank to a height the room above could hold. A change of the items now places the dropdown again. A `ContentChangesWhileOpen` story grows a list until it moves above the trigger, then until it fits on neither side and stays below capped, then shrinks it to six actions and finds it above at their height; without the fix it stays below.
- `VvDropdown` counts its `offset` and the padding of `size` when `flip` picks a side. The offset came after the other middleware, so `flip` and `size` measured the dropdown where it would be without it: `flip` kept a side the dropdown then overflowed by the offset, past the edge of the viewport, and the cap of `size` was larger than the room by as much. The offset now comes first, as floating-ui asks. `flip` also measured the room with no padding while `size` keeps 10px from the edge by default, so with less than 10px to spare `flip` kept the side and `size` capped the dropdown a few pixels short of its items. `flip` now takes the padding of `size`, unless its own options set one. A `FlipWithinSizePadding` story leaves 5px more than the items below the trigger, and a `FlipWithOffset` story 15px with an offset of 20, and both find the dropdown above and its list not scrolling; each fails without its own fix.

## [0.0.24] - 2026-09-24

### Changed

- `pnpm build` ends by checking the published declarations as an application would compile them. `scripts/declarations.js` imports each of the 45 subpaths of `exports` by its name, so the `types` of each is the file it resolves to, and compiles every declaration `./dist/*` publishes apart from those of the stories and the tests, with `skipLibCheck` off. It fails the build on any error TypeScript reports in a file of the package, leaving the declarations of the dependencies alone, and when `auto-imports.d.ts` declares global types again. It found four of the five defects in the first entry under Fixed, none of which shows from inside the repository, where the names they lack exist. TypeScript does not report every name it cannot resolve, one inside some type arguments for one, so the check catches what it reports.
- `VvDialog` emits `open` from the `enter` hook of its transition instead of `before-enter`, since that is where `showModal()` now runs (see Fixed). `open` still comes after the dialog is open, but now after `beforeEnter` rather than before it.
- `unimport` joins the development dependencies, at the version `unplugin-auto-import` already installed, so the auto-import configuration can take the `vue` preset without its types.

### Fixed

- The published declarations resolve in an application. Compiled as a consumer compiles them, the declarations of 0.0.23 held 137 errors in 41 files. With `skipLibCheck` on, as most applications have it, the errors were not reported and the types they named silently became `any`, props included.
  - 57 files named `globalThis.ExtractPropTypes`, `globalThis.ComputedRef`, `globalThis.VNode` and other Vue types. The `vue` preset of the auto-import declared the types of Vue as globals in `auto-imports.d.ts`, which is not published, and `vue-tsc` wrote every type it inferred from them as `globalThis.<Name>`. The preset is now taken without its types, the `dirs` types are off too, and the fourteen files that used `PropType` or `Ref` without importing it import it.
  - 13 files imported through `@/`, the path alias of the repository. The build now rewrites each one as the relative path it means.
  - The `InputType` of `VvInputText` used `ValueOf`, a global type of `src/shims.d.ts`, which is not published either. It is written out, and the global is gone.
  - `icons.d.ts` copied the whole icon set, 37 KB, and imported three JSON files that are not in `dist`, so `detailed`, `normal` and `simple` were `any`. The collections are typed as `IconifyJSON`. The default export, whose type listed every icon, now has that type too, so a type derived from it, such as the union of the icon names, widens to `string`; `VvIcon` takes a string name either way.
  - Six subpath exports had no types at all: `vv-dropdown-action`, `vv-dropdown-item`, `vv-dropdown-optgroup`, `vv-dropdown-option`, `vv-nav-item` and `vv-nav-separator`. Their `types` pointed to a folder named after the component, where the build writes the JavaScript, while `vue-tsc` writes the declaration next to the source, in the folder of `VvDropdown` or `VvNav`. The path now comes from the source.
- `pnpm build` no longer rewrites `auto-imports.d.ts`. Every build the script starts runs in parallel with its own auto-import plugin, and all of them wrote the same file, which once came out with a duplicated tail. The build does not need to write it, since `generate-tsd` has already read it, and `pnpm dev` keeps it up to date.
- `VvCheckbox`, `VvRadio` and `VvInputFile` take `ariaLabel`, `ariaLabelledby` and `ariaDescribedby`, as `VvInputText`, `VvTextarea`, `VvSelect` and `VvCombobox` already do. Their `label` is optional, and with none drawn the control had no name at all: an `aria-label` written on the component landed on its block, the `<label>` that wraps the checkbox or the `<div>` around the file input, and named nothing. They now reach the control, and `aria-describedby` joins the field's own hint instead of replacing it. An `AriaLabel` story for each finds the control by its name and runs the accessibility check.
- `VvDialog` is named by its title. The title was a bare text node in the header, so a dialog with a title had no accessible name. It is now wrapped in an element the dialog points at with `aria-labelledby`, a `<span>` that the flex header lays out as it did the text. With the `header` slot the title is gone, and so is the reference: the caller names the dialog then. Every `Dialog` story with a title now finds the dialog by it.
- `VvDialog` opens when it mounts with its model already `true`. The dialog is opened by `showModal()` in a hook of its transition, and a `<Transition>` runs no hook on the first render without `appear`, so the dialog was never opened, and the browser keeps a `<dialog>` without `open` hidden. The transition now has `appear`, and `showModal()` moved to the `enter` hook: on mount `before-enter` runs while the dialog is not in the document yet, and `showModal()` needs it to be. An `OpenOnMount` story finds the dialog open, as a modal, and named by its title.
- The json-render catalog can name every field. `ariaLabel` is on every form field and on `Dialog`, described to the model as required when there is no `label`, or no `title`, and the registry passes it on. A `FieldsWithoutLabel` story renders the ten form fields without a label and finds each by its name, and a `DialogWithoutTitle` story finds the dialog by its `ariaLabel`.

  A `Dialog` with no `$bindState` starts open, as it always meant to, and with the fix above it is now shown as soon as the spec renders: before it was in the page, but hidden.
- `VvNav` emits `click` when the click lands on markup inside an item. The listener on the list read the index of the item from the element clicked, which the `item` slot can fill with its own markup, so a click on it was lost: a `VvTab` with a `nav-item` slot did not switch tabs when a label drawn by the slot was clicked. The item is now looked up from the element clicked outwards, by the class of its link or button, never past the list, so markup with a `data-index` of its own is not taken for it. A `NavItemSlot` story on `VvTab` switches tabs with a click on such markup and from the keyboard.
- `v-contextmenu` binds its menu once. The directive binds on update, since the dropdown is usually a template ref still empty on the first render, and every later render of the host component added another `contextmenu` listener and another `scroll` listener, of which the unmount removed only the last. Only a different dropdown binds anew now, a dropdown that is removed leaves nothing listening for it, and one not rendered yet no longer throws. A `Rerender` story renders the host three times after the menu is bound and finds no listener added, then removes the dropdown and draws it again and finds its listener removed and added back once.
- `useDropdownContextmenu` registers its listeners only when a target is passed. The check read the `computed` that wraps the target, which is always truthy, so it never checked anything. With no target the listeners did nothing anyway, so nothing changes on screen.

## [0.0.23] - 2026-09-24

### Changed

- Dependencies updated within their majors, the patch and minor releases `ncu` offered: `@babel/core` and `@babel/preset-env` to 8.0.6, `@vue/compiler-sfc` and `vue` to 3.5.43, `@types/node` to 26.6.2, `eslint` to 10.11.0, `prettier` to 3.9.9, `sass-embedded` to 1.105.0 and `baseline-browser-mapping` to 2.11.25 among the development dependencies, `@iconify/vue` to 5.0.3 among the runtime ones and `yargs` to 18.2.0 among the optional ones. The peer dependency floors do not move, since nothing here needs the new releases.
- `pnpm` moves to 12.6.0, and `packageManager` with it. The switch failed with the same `ENOEXEC` as the move to 12.4.2, and the repair recorded for 0.0.22 fixed it again: `node install.js` inside `.tools/pnpm/12.6.0/node_modules/pnpm`.
- `@json-render/core` and `@json-render/vue` move to 0.21.0 among the development dependencies, and the peer dependency floors stay at `>=0.19.0`. The release lists no breaking change, but it lets a Vue spec fill named slots, and `catalog.prompt()` now lists the named slots of the catalog and tells the model how to fill them: `summary` on `Accordion`, `header` and `footer` on `Card`, and `footer` on `Dialog` and `Alert`. The registry handed only `children` on, as the default slot, so the slots the prompt offered were dropped without a word. Those four components now also pass on the named slots json-render delivers in `slots`, while the default slot still comes from `children`, since json-render's `slots` always holds a default, children or not. Only the slots the catalog declares are passed on, since a spec can name any and json-render only warns about the others, and only when they list an element that exists, so an empty or not yet streamed list draws no empty footer. An element hidden by `visible` still opens its slot, since whether it shows is only known once it renders: a footer holding only hidden elements is drawn empty, as a default slot already was.

  `Dialog` and `Alert` no longer declare a `header` slot, which the prompt would now have offered: on `VvDialog` it replaces the close button along with the title, and on `VvAlert` it replaces the title, which is what names the alert, so an `alertdialog` would lose its accessible name. The components read `slots` from their context instead of destructuring it in their signature, so the published declarations still type check against the 0.19 and 0.20 types, which have no `slots`, and at runtime there is none there either, so nothing changes on those versions.

  A `NamedSlots` story, the first for the `json-render` entry point, renders a spec through the registry with a `footer` on a card and on an alert and a `summary` on an accordion, and finds all three drawn, while an undeclared `header` on the alert and an empty `footer` on a second card draw nothing.
- The keyboard handler of `VvCombobox`, which opens the list on Enter and Space from the focused control, is bound in the template with `@keydown` next to the `@click` it mirrors, instead of from the script with `onKeyStroke`. The behaviour does not change. SonarCloud reads keyboard support from the template only, so it took the control for mouse only, and that issue and the one on `VvInputFile` below were the two new reliability bugs that failed the quality gate of `main`. A `Keyboard` story, the first to drive the combobox from the keyboard, opens it with Enter, closes it with Escape and opens it again with Space.

### Fixed

- `VvInputFile` lets the keyboard pick the file its drop area previews. With several files in a drop area, a click on an item of the list chose the one shown, and nothing else could: the items could not take the focus and listened to the mouse alone. While there is a choice to make they now take the focus, pick the file on Enter and Space and mark the chosen one with `aria-current`. The handler answers only keys pressed on the item itself, so the download and remove buttons inside it keep their own. A `SelectFromKeyboard` story, the first play test of the component, walks the list from the keyboard and runs the accessibility check.
- `VvAccordion` opens on mount when it has `not` and no model, which is what its documentation always said. The state started from `false` and `not` was read only by the watch on `modelValue`, and only for a boolean, so without a v-model that watch did nothing and `<VvAccordion not />` rendered closed, while `VvAccordionGroup` with `not` and no model already opened its first item on mount, or all of them with `collapse`. The state now starts from `not`. With a boolean model the immediate watch overwrites it before the watch that emits is registered, so `not` keeps inverting the model as before, and no `update:modelValue` leaves on mount with or without a model. A v-model bound to `undefined` counts as no model, and opens too.

  Inside a `VvAccordionGroup` the accordion still starts closed whatever its own `not` says, because the group owns the state. Starting from `not` there as well would have left the final state to the group, which toggles every accordion, but the accordion would have emitted `update:modelValue` every time the group closed it on arrival.

  None of it was caught because every `Accordion` story binds a v-model. A `NotWithoutModel` story draws the accordion with `not` and no model and finds it open on arrival, with `aria-expanded="true"` and nothing emitted, then closed after a click on the summary. A `NotInGroup` story draws it inside a group, adds a second one after the group has mounted, and finds both closed with nothing emitted. The JSDoc of `not` and its description in the stories say what it does in each case.
- `VvAccordionGroup` gives its state to an accordion that registers after the group has mounted. The group sent the `toggle` that opens or closes each accordion once, from `onMounted`, so an accordion added later, by a `v-for` over items that load after the page or by an `items` array that grows, never heard from it and stayed closed while the group counted it as open. With `v-model="'a-2'"` and the items arriving late, `a-2` rendered closed; a `not` group, whose model lists the closed accordions, rendered every late one closed while `expandedAccordions` listed them all as open.

  An accordion that registers after the mount now receives its `toggle` on registration, with the state the model gives its name. Where only one can be open, a `not` group without `collapse`, the accordion already open wins, as it does on mount, and the late one stays closed with the model recording it among the closed ones: a list that grows does not close what the user opened, and a list that loads late opens its first item, while a `not` group with `collapse` opens them all. The toggle goes out for a closed state too, and like every toggle it emits `update:modelValue` only when the model changes.

  `LateItems` and `LateItemsNot` stories draw the group with one item, load the others after the mount, and find the accordion named by the model open, or the one already open for the `not` group, with the model listing the others as closed.
- An accordion renamed inside a `VvAccordionGroup` takes the state the model gives its new name. The group sees a rename as an `unregister` of the old name followed by a `register` of the new one, and after the mount it sent nothing for it, so the accordion kept the state of its old name while the model spoke about the new one: open under `a-1` with `v-model="'a-1'"` and renamed to `b-1`, it stayed open while `expandedAccordions` held only `a-1`. It now gets the toggle every late registration gets, the closing one included. The model is not rewritten to follow the rename, since it is keyed by name.

  A `Rename` story renames an open accordion to a name the model does not give as open, then back, and finds it closed, then open again, with nothing emitted.
- `VvAccordionGroup` emits `update:modelValue` once for each operation, and only when the model changes. Every `toggle` wrote the model back through its setter, changed or not, and the setter emitted every time, so a group emitted once for each accordion on mount, every time with the value it already had: three accordions and `v-model="'a-1'"` emitted `'a-1'` three times, and in a `not` group each write handed the parent a new array holding the same names. A toggle that opens one accordion where only one can be open also closes the others, and the parent heard each step of it. The writes of a toggle, of the toggles sent on mount and of `expand` and `collapse` now make up one operation, and at its end the group compares the model with the one it started from, a string by value and an array by the names it holds, whatever their order, and emits the result once if they differ. The storage is written as before, so a `storageKey` still records the model the group mounted with.

  An application that listened to `update:modelValue` to learn the model on mount now hears it only when the group changes it, which an uncontrolled `not` group still does when it fills its list of closed accordions. A string model in a `collapse` group, which the group warns about, and an array in a group without `collapse` are still normalized by the first toggle, since the shape differs and the comparison sees it. The `LateItems` stories record every `update:modelValue` and find none for a model that never changes, and one for each change in the `not` group, and the `NotModel` story below hears the result of its mount once.
- `VvAccordionGroup` reads its own writes to the model until the parent passes them back. A toggle can write the model several times in a row, when it closes the other accordions or when several of them register together, and every write was computed from `props.modelValue`, which the parent updates only when it next renders. With a controlled model those writes built on a stale value: a `not` group with `v-model` set to `[]` opened its last accordion on mount instead of the first, emitting nine times on the way for three accordions, and a string model in a `collapse` group was normalized once for each accordion. The late registrations above hit it too, since accordions that register together write one after the other. The group now reads the value it last wrote until the next tick, by which the parent has rendered and passed it back, and the prop again after that. A model bound to `null`, the shape the `Not` story uses, reads the storage instead, which is updated at once, and that is why the suite never saw it.

  A `NotModel` story mounts a `not` group with `v-model` set to `[]` and finds the first accordion open, and the `LateItemsNot` story now binds `[]` as well.
- `VvAccordionGroup` applies a model changed from outside. The group opened and closed its accordions only through the toggles of its bus, and nothing watched the model, so a parent that set `v-model` from `'a-1'` to `'a-3'` changed the model and nothing else: `a-1` stayed open and `a-3` closed. The group now watches the model it is given, or the storage when it is given none, deeply so that an array changed in place counts too, and when the value is not the echo of its own last write it sends every accordion the state the model gives it, the same toggles it sends on mount. A model that breaks the single open rule is resolved as on mount and the result is emitted once, while one that does not emits nothing, since it came from the parent. A parent that overrides the value inside its own `update:modelValue` handler gets that value applied, and one that ignores the event keeps what the group drew, as before. The order of an array model means nothing to the group, which writes the names in the order the accordions registered, so a parent that keeps them sorted, or a second group bound to the same model, is not taken for a change: compared in order, the two rewrote each other until Vue stopped them for recursion.

  `ExternalModel` and `ExternalModelNot` stories change the model from the parent and find the accordions following it, with nothing emitted. A `SortedModel` story sorts every update in the parent and finds nothing emitted on mount, and a single emit for a click.
- A `not` group keeps a closed accordion in its model while that accordion is not registered. The model of a `not` group lists the closed accordions, and every write rebuilt it from the registered ones, so an accordion removed for a while, by a `v-if` or by a list that filters it out, fell off the list at the next write and came back open: with `v-model` set to `['a-2']` in a `not collapse` group, removing `a-2`, adding `a-3` and putting `a-2` back opened it. In 0.0.22 that next write took a click, while the late registrations of this release write on their own, so it now happened with no click at all. The names of the model that are not registered keep their place ahead of the registered ones.

  A `NotCollapseRemount` story plays that sequence and finds `a-2` back closed, with the model still `['a-2']` and nothing emitted.
- `VvAccordionGroup` keeps both accordions registered when two of them swap their names, as a `v-for` keyed by index does when its list is reordered. The group held the registered names in a set, and a swap briefly gives two accordions the same name: the first one to move registered a name the second still held, and the second, moving on, unregistered it for both. The group then ignored the first accordion from there on, so expanding all left it closed. Registrations are now counted by name, and a name leaves the group only when no accordion holds it any more.

  A `SwapNames` story swaps the names of two accordions and expands all, and finds both open.
- `VvAccordion` keeps an id when its `name` is cleared after mount. The name fell back to `useId()` inside a computed, and the computed runs again when the name changes, from the watch that registers the accordion, where there is no component instance: `useId()` warned and returned an empty string, so the `details` lost its id and `aria-controls` pointed at nothing. The fallback is now taken once, in setup.

  Every accordion now takes that id, named or not, and Vue counts these ids across the whole tree, so the ids it generates for the components rendered after an accordion move by one. They carry no meaning, but a snapshot that recorded them changes. A `NameCleared` story clears the name and finds the id still set and still the target of `aria-controls`.
- `VvDropdown` keeps an id when its `id` is cleared after mount. `useUniqueId`, which gives twelve components their fallback id, called `useId()` inside a computed, with the same flaw as the accordion above: for `VvDropdown` the first to read the computed after the change is not the render, so the list lost its id and the trigger's `aria-controls` pointed at nothing. Ten of the others read it in render, where an instance is active, and got a new id each time their `id` changed. `useUniqueId` now takes the fallback once, when it is called, and the computed only picks it, so a component keeps the same fallback for its whole life.

  As with the accordion, every component that calls `useUniqueId` now takes that id whether it has an `id` or not, so the ids Vue generates move for the components rendered after them. An `IdCleared` story clears the id of a dropdown and finds the list still carrying one, still the target of the trigger's `aria-controls`.
- The `json-render` registry gives a component a default slot only when its element has children. A spec lists `children` on every element, `[]` for a leaf, as the schema requires and the prompt shows, and the registry turned that empty list into a default slot. A component that checks for one changed on it: an `Alert` with neither children nor content drew an empty content box, and a `Button` with an icon and no label never became icon only. An empty list now counts as no children, and so does the comment Vue hands on for an element with no `children` at all. The `NamedSlots` story checks that its alert, which has neither, draws no content box, and an `IconOnlyButton` story that its button gets `vv-button--icon-only`.
- The `Button` of the `json-render` catalog takes an `ariaLabel`, handed on to `VvButton`, and its description tells the model that an icon without a label needs one. The catalog gave no way to name a button that shows only an icon, which the fix above makes render as such, so one reached assistive technologies with no name at all. The `IconOnlyButton` story renders one with an `ariaLabel` and runs the accessibility check on it.
- The `json-render` catalog describes the `collapse` of `AccordionGroup` the right way round. It said that `collapse=true` allows only one accordion open at a time and closes the others when one opens, while the component does the opposite: without `collapse` one accordion is open at a time, with it the others stay open. A model building a UI from the catalog got the reverse of what it asked for. The JSDoc of `not` on `VvAccordionGroup`, which said that the items open by default, and the descriptions of `not` and `collapse` in the stories now say what the two props do.
- `VvAvatarGroup` keeps its avatars when it draws them again. An item without a `key` got one from `useUniqueId()`, called inside the computed that builds the list, so every time the list was computed again, on a change of `avatarModifiers`, `items` or `toShow`, each such item got a new key and Vue destroyed its avatar and created another, reloading its image. The key is now a prefix taken once in setup followed by the position of the item. A `StableKeys` story changes `avatarModifiers` and finds the same avatars, restyled in place.

## [0.0.22] - 2026-09-16

### Added

- `VvCheckbox` and `VvRadio` wrap their label in a `vv-checkbox__label` and a `vv-radio__label` span. The label was an anonymous text node sitting between the control and the hint, and no selector reaches a text node, so the CSS had nothing to hold the label beside the control once the flex line wraps: a flex item whose max-content width does not fit starts a new line, so a label longer than the control dropped below the box. Measured in Chrome, the centre of the box ended up 22px above the centre of the first line of the text, with the control left dangling on a row of its own. With an element of its own the label can take `flex: 1; min-width: 0` and wrap inside itself instead.

  The span wraps the slot outlet and not just the `label` prop it falls back to, so content passed through the default slot gets the element too. Nothing else moves: the `<input>`, the `HintSlot` and the `<small>` it renders, the props and the modifier classes are untouched, and both a bare text node and a span are blockified as flex items, so this change on its own draws what it drew before. It pairs with the `label` element added to the `$vv-checkbox` and `$vv-radio` maps in `@volverjs/style` 0.1.28, which is what makes the class do something. That element is written as `:where(.vv-checkbox__label, .vv-checkbox > span:not([class]))`, so plain markup that writes a bare span around its own label is dressed too, while a span carrying a class of its own, a badge or an icon set next to the label, is left where it is instead of being stretched by `flex: 1`.

### Changed

- `@volverjs/style` moves to 0.1.28, and the peer dependency floor with it, `>=0.1.28` in place of `>=0.1.26`. The two releases are one change: this one grows the element, that one dresses it, and a checkbox or a radio with a label longer than its control stays misaligned until both are installed. As with 0.0.19 and its slider, nothing fails loudly on the old style, the label simply keeps dropping below the box, so the floor is what says so at install time.
- The `Checkbox` and `Radio` stories assert that the label element computes `flex-grow: 1` and `min-width: 0`, which holds only when the component renders the span and the installed style dresses it, so the suite fails if either half of the pair goes missing again. It is the same guard the enabled slider got in 0.0.20 with its `cursor: pointer`.
- A `LongLabel` story draws both fields at 220px with a label that cannot fit on the line of the control, which is the width the defect showed at and which no story drew. Its test measures the geometry rather than the declarations: the label wraps onto more than one line, its left edge stays past the right edge of the control instead of starting a row of its own, and the centre of the control lands on the first line of the label to within 2px. That covers what reading `flex-grow` alone cannot, a wrong `flex-basis` or a control that stops being offset onto the first line.
- Development dependencies updated, among them `vite` to 8.3.0, `zod` to 4.6.5, `@babel/core` and `@babel/preset-env` to 8.0.5, `sass-embedded` to 1.104.1, `@vitejs/plugin-vue` to 6.0.9, `@vue/test-utils` to 2.5.1, `prettier` to 3.9.7, `react` and `react-dom` to 19.3.0, and `baseline-browser-mapping` to 2.11.24. `@tanstack/vue-virtual`, the one runtime dependency among them, moves to 3.13.39.
- `@vueuse/core` moves to 15.0.0, a major, and the peer dependency stays `>=14`. The library reads nothing that release takes away: `templateRef` is dropped and was never used, the deprecated timer options give way to `scheduler` and the single `refDebounced` call in `VvCombobox` passes a delay and no options, and `useThrottleFn`, `useEventSource` and `useIDBKeyval`, the three whose behaviour changed, appear nowhere. Nothing here needs 15, so raising the floor would force the upgrade on applications and buy them nothing.

  The auto-import declarations regenerate with it: `templateRef` leaves `auto-imports.d.ts` and `.eslintrc-auto-import.json`, `useLiveAnnouncer`, `useTemporalNow` and `useWebMCP` join them. That the type check and the build pass with `templateRef` gone from the global surface is the evidence that nothing was reaching for it.
- `pnpm` moves to 12.4.2, and `packageManager` with it. The lockfile follows in its `packageManagerDependencies` block, which also picks up the android and freebsd targets the release publishes alongside the ones this project runs on.

  The switch fails on an installation where the native binary was never fetched. pnpm 12 ships a shebang-less placeholder as its `pnpm` bin and replaces it during the package's own install script, which lifecycle scripts being blocked, `--ignore-scripts` and the pnpm and Bun defaults, quietly skips: the launcher then execs a text file and the switch dies with `ENOEXEC` rather than saying what is wrong. `node install.js` inside `.tools/pnpm/<version>/node_modules/pnpm` fetches the binary and repairs the install in place.

## [0.0.21] - 2026-09-10

### Added

- `ariaLabel`, `ariaLabelledby` and `ariaDescribedby` on `VvCombobox`, `VvSelect`, `VvInputText` and `VvTextarea`, so a field can be named and described from outside. `label` is optional on every one of them, and until now a field drawn without one had no way to be named at all: the attribute a caller wrote landed on the block, where it named a wrapper nobody operates, and left the control the user reaches anonymous.

  They are declared props rather than attributes read out of `$attrs`, which is the other way to do it and the way `VvInputRange` does it. Declaring them is what moves them off the block, since Vue takes a declared prop out of `$attrs`, and it leaves the routing of everything else exactly as it was: `class`, `style` and the `data-` hooks a page puts on a field keep addressing the block. The call site does not change shape either, because Vue matches the kebab-case attribute to the camelCase prop, so `<VvSelect aria-label="Ward" />` reads the same here as it does on the slider.

  Note what this moves in the DOM: an application that already writes `aria-label` on one of these four components will find it on the control instead of on the block. It did nothing useful on the block, but a selector or a snapshot that expected it there needs updating.

  `aria-describedby` is the one of the three that does not override. It takes a list of ids, so a field with a hint of its own appends the hint to what the caller pointed at instead of dropping either, the caller's ids first, which is the order the two are read in. The list is not deduplicated, matching `VvInputRange`: a caller that includes the field's own hint id gets it announced twice.

  The two mechanisms now sit side by side, and they are not equivalent. `VvInputRange` forwards every `aria-` attribute to its control, these four forward exactly these three, so something like `aria-details` reaches the slider and stays on the block everywhere else.

### Fixed

- `VvAlert` and `VvCombobox` bound `aria-labelledby` unconditionally while the element carrying that id is conditional, so both pointed at an id that is not in the document whenever it was absent. A reference to a missing element names nothing, which left the control looking named while it was not: for `VvCombobox` that is a `role="combobox"`, which does require an accessible name, and for an `alertdialog` it hid that nothing named the dialog.

  On the alert the condition is a title and no `header` slot, which is the half that is easy to miss: the header slot replaces the whole default header, title included, so an alert with a custom header renders no title element even when `title` is set. The attribute moved out of `useVvAlert`'s `hasProps` and into the template for that reason, since whether a slot was passed is a render-time question and a computed does not track it.

  Neither was caught by the suite because every `Alert` story passes a title and every `Combobox` story passes a label, so the shape with neither was never drawn. Both now have a story that draws it, and the accessibility assertion in `Combobox.test.ts`, which had been commented out, runs again.

## [0.0.20] - 2026-09-07

### Fixed

- `VvInputRange` is dressed again. `@volverjs/style` moves to 0.1.26 among the development dependencies, the release that ships `vv-input-range`: 0.0.19 published the component while the style that draws it was still missing, and the styleguide rendered the field as a bare thumb sitting on no track.

  The failure is not the platform slider showing through. The reset of `@volverjs/style` applies `all: unset` to every element outside a short exclusion list, and `input[type="range"]` is not in it, so a control the library does not dress keeps no appearance of its own. The 0.0.19 entry said otherwise and is corrected there.

  The published package never carried the style, so what this release rebuilds is the styleguide, and an application already on 0.1.26 has nothing to do.
- The `@volverjs/style` peer dependency declares a floor for the first time, `>=0.1.26` in place of `>=0`. A component whose style is missing does not fail loudly, it renders undressed, and the changelog was the only place saying which release it needed. An application still on an older style now hears about it while installing rather than while looking at a slider with no track. Package managers configured to refuse unmet peers will hold the upgrade until `@volverjs/style` moves too, which is the intent: the two are one design system.
- A story asserts that the enabled slider computes `cursor: pointer`, which the dressed control sets and `all: unset` does not, so the suite fails if a component is ever released ahead of its style again.

## [0.0.19] - 2026-09-07

### Added

- `VvInputRange`, a slider for a numeric value between `min` and `max`, with the value picked shown next to it. It takes the props the other fields take (`name`, `label`, `disabled`, `readonly`, `valid`, `invalid`, `hintLabel`, `loading`, `modifiers`, `debounce`, `tabindex`, `autofocus`) and adds `min`, `max`, `step`, `defaultValue`, `showValue`, `unit` and `formatValue`, which localizes the readout without pulling an i18n library into the component. Slots are `before`, `value`, `after` and the hint family, and `flush()` is exposed as on `VvTextarea`, for a debounced value a custom submit has to read before its timer fires.

  A range input has no empty state: with no value of its own it reports the middle of its track, and a native form submits it. The field says the same, publishing that value on mount when the model is undefined, with `defaultValue` choosing it in place of the middle: a form model does not stay empty behind a field that already shows a number, and a schema that wants a number does not reject what the user is looking at. The value the component reports is always the one the thumb sits on, so a model out of range or off the step is clamped and snapped the way the native control does, and both the readout and the filled part of the track follow the slider rather than the model while a debounced drag waits for its timer.

  An `aria-` attribute the component does not declare reaches the slider instead of the block, `aria-label` above all, which is the accessible name of a field used without a visible label. Every other attribute keeps addressing the block, where `class`, `style` and the `data-` hooks a page puts on a field are expected to land.

  It takes no `readonly` attribute either, so `readonly` disables the native control and adds the `--readonly` modifier, the same shape `VvCheckbox`, `VvRadio` and `VvSelect` already use.

  CSS cannot read the value of a range input, so the component writes the filled share of the track on the block as `--input-range-progress`. It needs `@volverjs/style` 0.1.26, the release that ships `vv-input-range`. Not as a nicety: the reset of the style library unsets the user agent appearance of every control it does not dress itself, so without that release the field renders as a bare thumb with no track under it.
- `InputRange` in the json-render catalog and registry, which now declare 27 components.

### Changed

- Development dependencies updated, among them `storybook` and its addons to 10.6.0, `@antfu/eslint-config` to 9.5.1, `eslint` to 10.10.0, `playwright` to 1.63.0, `sass-embedded` to 1.104.0, `@iconify/utils` to 3.1.7 and `@types/node` to 26.4.1, and `packageManager` moves to pnpm 12.3.4.

  `vitest` and the two `@vitest/browser` packages join `typescript` in the reject list of `.ncurc.yml`: Vitest 5 is not supported by `@storybook/addon-vitest`, which peers on `vitest ^3 || ^4` up to and including its 11.0.0 alpha, and installing it makes the storybook project fail to import `.storybook/vitest.setup.ts`, so the suite collects its files and runs no test. They need no `overrides` entry, because nothing pulls vitest transitively.
- The three workflows pin `pnpm/action-setup` to the commit v6.1.0 points at. That is the first release which bootstraps pnpm 12, shipping as a native binary instead of the `@pnpm/exe` package the older path expects, and the floating `v6` tag still points at v6.0.10. The reference is a commit and not a tag because a tag can be moved under the workflow, which the analysis rates as a supply chain risk on a third party action.
- The styleguide workflow uploads the Pages artifact with `actions/upload-pages-artifact@v5`. Version 4 pins `actions/upload-artifact` 4.6.2 inside itself, which still targets Node.js 20, so every run of that job ended with the runner deprecation warning. It was the only one left in the pipeline. Version 5 is the same composite action with the pin moved to `actions/upload-artifact` 7, and it takes the same inputs.

## [0.0.18] - 2026-08-31

### Changed

- `VvInputFile` loads `vuedraggable` on demand instead of importing it at the top of the component. That package ships as a UMD bundle, so bundling it also resolves its `require('vue')`, which pulls in the CJS build of Vue with the template compiler inside. Every application importing anything at all from the components barrel paid for it, whether or not it ever rendered a file input: measured on a chat widget that has none, `vuedraggable`, `sortablejs`, `vue.cjs.prod.js` and `@vue/compiler-core` together weighed 77 kB gzipped of its initial payload, and they now leave the bundle entirely. Applications that do use `VvInputFile` load the sortable list from a separate chunk when the component mounts.
- Runtime dependencies updated: `@tanstack/vue-virtual` to 3.13.36 and `pica` to 10.0.3, both patch releases.
- Development dependencies updated, among them `storybook` and its addons to 10.5.10, `vite` to 8.2.2, `vitest` to 4.1.11, `eslint` to 10.9.1, `vue` to 3.5.42, `vue-tsc` to 3.3.11, `zod` to 4.5.4, `sass-embedded` to 1.103.1, `@json-render/core` and `@json-render/vue` to 0.20.0, and `pnpm` to 11.24.0. `typescript` stays on 6: the `overrides` block holds it back until Volar and typescript-eslint support the native compiler.
- Two new advisories on transitive development dependencies are closed through `overrides`: the `brace-expansion` floor moves to `^5.0.9`, because 5.0.8 is still open to the denial of service that bypasses the mitigation of CVE-2026-14257, and `nanoid` gains a `^3.3.18` floor, because the `postcss` resolved through `@vue/compiler-sfc` still installs 3.3.16. `pnpm audit` reports no vulnerabilities again. Neither package is reachable from the published bundle.

## [0.0.17] - 2026-08-03

### Added

- `VvDropdown` new prop `topLayer`: the floating element is promoted to the top layer through the Popover API, so it is no longer trapped by the stacking context of an ancestor nor clipped by its `overflow`. `strategy: fixed` alone does not help: a `position: fixed` element still belongs to the nearest ancestor stacking context, so an ancestor with a `z-index` (a sliding panel, a sticky toolbar) paints over the dropdown whatever `z-index` the dropdown declares. The popover is created as `manual`, so light dismiss and escape handling stay with the component, and browsers without the Popover API keep rendering the dropdown in flow. It implies `strategy: fixed`, because an element in the top layer is positioned against the viewport, and with it the `animationFrame` update of floating-ui, since the dropdown stops moving with the scroll of an ancestor.
- `VvCombobox`, `VvInputText` and `VvTextarea` expose `topLayer` too, and forward it to the dropdown they own.

  `topLayer` needs `@volverjs/style` >= 0.1.25, which ships the `popover` state on `vv-dropdown`: it neutralizes the user agent styles applied to `[popover]` elements, which would otherwise give the promoted dropdown the user agent border, padding and background. The development dependency moves to that version, so the stories and the tests run against it.

- `docs/specs/floating-elements.md` documents why a floating element is trapped by the stacking context of its ancestors, and the findings collected around it: the label-only option filter, the option list kept in the DOM while the dropdown is closed, the plugin defaults being a static snapshot read through two different paths, the hardcoded English labels, the suggestions dropdown duplicated between `VvInputText` and `VvTextarea`, and the `absolute` default strategy.

### Changed

- The three icon sets (`normal`, `simple`, `detailed`) are regenerated: same 200/199/199 icons, a handful of paths shortened by the newer `svgo` (a no-op `h0` dropped, a curve written as its shorthand). Equivalent shapes, smaller payload. They were committed out of sync with what the generator produces, which also left the working tree dirty after every build.
- Development dependencies updated, and the vulnerable transitive ones raised through `overrides`: `pnpm audit` goes from 28 advisories (1 critical, 17 high) to none. `npm-run-all` is gone, it was declared but no script used it, and it was the only thing pulling the critical `shell-quote`. Nothing here is reachable from the published package.
- The release workflows no longer break on their own build output: the version bump uses `npm pkg set` instead of `pnpm version`, which refuses to run on an unclean working tree, and the install keeps the lockfile frozen so a stale one fails the pull request rather than the release.

### Fixed

- `VvInputFile`: the `labelDownload` default said `Downlaod file`, and it is used as the `title` of the download button.

## [0.0.16] - 2026-07-29

### Fixed

- `VvInputText` and `VvTextarea` now commit the model synchronously when no `debounce` is set. `useDebouncedInput` always went through a `setTimeout`, so anything handled in the same task as the keystroke (a click on a submit button, an Enter, a step change in a multi-step form) read the previous value: the last thing typed was either lost or applied after the consumer had already moved on.
- `VvInputText` and `VvTextarea` flush a pending debounced value when the field loses focus, and `VvInputText` also on Enter, instead of dropping it. The value added to the suggestions history is now the final one.
- `VvInputText` and `VvTextarea` read the `debounce` prop reactively: it was captured once during setup, so changing it at runtime had no effect.
- `useDebouncedInput` clears a pending timer when its scope is disposed, so it can no longer emit `update:modelValue` after the component is gone (the emit landed on whatever the parent rendered next).

### Added

- `VvTab` new prop `lazy` to control panel rendering: `false` (default) renders every panel eagerly, `true` renders only the currently active panel, `'once'` renders a panel on first activation and keeps it mounted afterwards.
- `VvInputText` and `VvTextarea` expose `flush()`, to commit a debounced value on demand before reading the model (custom submit, programmatic validation). It returns the committed value, because the emit is synchronous while the prop only comes back on the next parent render.

## [0.0.15] - 2026-06-17

### Fixed

- `useDefaults`: component defaults declared as an array of prop types (e.g. `type: [String, Number]`) are now matched and applied correctly; previously only single-type definitions were honored.
- Object comparison by dotted field path (`equals(a, b, 'a.b.c')` via `resolveFieldData`) no longer throws when an intermediate property is `null`/`undefined`, and returns safely instead.
- `VvInputFile`: `formatBytes` (exposed through the `file-list` and `file-item` slots) now honors an explicit `decimals = 0` instead of falling back to `2`.
- Dropdown and `v-contextmenu` scroll-container lookup (`findScrollContainer`) now guards DOM globals and is safe in non-browser/SSR environments.
- `isDateIsoString` now validates strictly against the canonical UTC form produced by `toISOString()`, aligning the regex pre-check with the equality check.
- `useBlurhash`: image load failures now reject with an `Error` instead of a raw event-arguments array.

### Changed

- `AlertModifier` and `NavItem.on` keys keep their literal autocomplete suggestions while still accepting any string.
- Internal code-quality cleanup addressing SonarCloud findings (`readonly` members, `globalThis` usage, `Set`-based lookups, optional chaining, reduced cognitive complexity in `deepEquals`/`useDefaults`/`VvInputText`). No public behavior changes.

## [0.0.14] - 2026-06-16

### Fixed

- TypeScript declarations (`.d.ts`) were missing from the published package. The `dist` clean step introduced in `0.0.13` ran inside `scripts/build.js`, _after_ `generate-tsd` had emitted the declarations, deleting them before the Vite bundles were generated. Cleaning now runs as a separate `clean` step before `generate-tsd`, so declarations are preserved (fixes `Could not find a declaration file for module '@volverjs/ui-vue/...'`).

## [0.0.13] - 2026-06-16

### Added

- `useVirtualScroll` composable for virtualized lists.
- `VvVirtualScroll` component built on `useVirtualScroll`.
- `VvInputFile` new prop `hidePreview` to hide the file preview.
- `VvInputFile` new scoped slots `drop-area`, `file-list`, and `file-item` for better customization and control.
- `VvInputText` now exposes `$input` and `$wrapper` refs in addition to `$inner`.
- `VvInputText` new prop `suggestions` to provide external suggestions (storage-based suggestions are removable, external ones are permanent).

- **Generative UI**: json-render catalog and registry (`@volverjs/ui-vue/json-render`) enabling LLMs to generate UIs using Volver components.
  - `catalog` — Pre-built `defineCatalog` with 26 curated components (layout, data display, actions, navigation, forms) and Zod-validated props.
  - `registry` — Pre-built `defineRegistry` mapping catalog types to Vue components.
  - `volverComponentDefinitions` — Individual Zod component definitions for building custom catalogs.
  - `volverComponents` — Individual registry component entries for building custom registries.
  - Form components integrate with `$bindState` two-way binding via `useBoundProp`.
- New export entry: `./json-render`.

### Changed

- `package.json` `main`/`module` now point to the generated `index` bundles, added `sideEffects: false` and `src` to published `files`.
- Build now cleans the `dist` folder before running.

### Fixed

- `VvDropdown` applied the `offset` middleware twice.
- `VvTextarea`/`VvInputText` countdown counter returned a ref instead of its value and now counts past the upper limit.
- `Volver.fetchIcon` now throws on HTTP errors instead of returning the error body.
- `useBlurhash` `encode` failed with `pica` v10 and leaked the created object URL.
- Memory leaks: `VvAccordion` event bus listener and `VvAlert` auto-close timer were not cleared on unmount.
- `VvCombobox` searchable dropdown closed prematurely on iOS Safari (focus briefly moves to `document.body` during transitions), preventing search; collapse on focus loss is now debounced.
- Floating-UI option types leaked a non-portable `Derivable` callback variant into the generated type declarations, breaking declaration emit (TS2883).

## [0.0.12] - 2025-11-02

### Added

- `VvCombobox` new slot `option-group` for customizing group labels.

### Changed

- Updated dependencies to latest versions.

### Fixed

- `VvCombobox` option groups filtering and selection handling.

## [0.0.11] - 2025-10-02

### Fixed
- Dependencies upgrade to fix `@iconify/tools` security issue in `axios` package.

## [0.0.10] - 2025-09-23

### Added

- `useBlurhash` composable;
- `VvInputFile` component; 
- `VvAction` prop for `current` class;
- `VvNavItem` and `VvNavSeparator` components;
- Inner types export;
- `VvCombobox` events `update:search` and `update:options`;
- `VvInputText` suggestions;
- Storage selection for `VvAccordionGroup` persistence;
- Scoped slot for items in `VvNav` and `VvTab`;
- added `storageKey` and `storageType` props to `VvTextarea` for suggestions;
- `VvCombobox` and `VvSelect` prop `autoselectFirst` to automatically select the first option when the dropdown is opened;
- `VvCombobox` and `VvSelect` prop `showClearAction` to show a clear action button when there is a value selected;
- `VvCombobox` new prop `addable` to allow adding new items;
- `VvCombobox` new prop `keepSearch` to retain the search input value when the dropdown is closed;
- `VvInputText` add support for iso date format and date object for type `date`, `datetime-local`, `time` and `month`;
- `--watch` flag for `generate-icons` script;
- `--keepColors` flag for `generate-icons` script;
- Replace `ts-dot-prop` with `dot-prop` for deprecation.

### Deprecated

- Event `change:search` on `VvCombobox` (use `update:search`);
- `VvCombobox` prop `unselectable` (use `minValues` instead).

### Changed

- `@volverjs/ui-vue/directives` now exports `vTooltip` and `vContextmenu` directives instead of `tooltip` and `contextmenu`;
- `VvAccordionGroup` prop for storage key `storeKey` is now `storageKey`.
- Align `VvNav` items prop with `VvAction` props;
- Align `VvTab` items prop with `VvAction` and `VvNav` props;
- Replace `uid` with `useId` from `vue`;

### Fixed

- `VvCombobox` keep an array `modelValue` also with `multiple: false`;
- `VvCombobox` focus state;
- `VvTextarea` focus state;
- `v-tooltip` directive update on props change;
- `VvInputText` force type number on stepUp/stepDown;
- Removed `target` prop validation;
- Improved `VvCombobox` support for object values;
- Nuxt compatibility.

## [0.0.9] - 2023-08-30

### Fixed

- `VvCombobox` close label;
- `VvCombobox` badge remove button with type `button`;
- `VvCombobox` default dropdown transition and modifier;
- `VvDropdown` no default modifiers;
- `VvDialog` catch escape keydown event with `keepOpen: true`;
- `VvDialog` triggers `showModal()` and `close()` only if element has `open` attribute;
- `VvDropdown` animation frame update with `strategy: 'fixed'`.

### Changed

- `maska` has been replaced by `vue-imask` in `VvInputText`;
- `mask`, `maskEager`, `maskReversed`, `maskTokens` and `maskTokensReplace` props in `VvInputText` are now `iMask` object.

### Added

- Default props by global plugin configuration for input components;
- Emit of transition events on `VvDialog` and `VvDropdown`;
- `useAlert` to manage alerts, story and test;
- `VvCombobox` custom search function;
- `VvInputText` add `select-on-focus` prop to select all text on focus.

## [0.0.8] - 2023-05-22

### Added

- `VvAlert` new `title` and `close` slots;
- `VvDropdown` `VvCombobox` mobile management;
- Allow dot notation on props `labelKey`, `valueKey`, `disabledKey` in components `VvSelect`, `VvCombo`, `VvRadioGroup`, `VvCheckboxGroup`.

### Fixed

- `focus()` with `preventScroll: true`;
- `VvDropdown` arrow placement;
- `VvCombobox` select option on key "enter".

## [0.0.7] - 2023-05-12

### Fixed

- `VvCombobox` and `VvDropdown` space keydown event.

## [0.0.6] - 2023-05-11

### Added

- `VvAvatar` and `VvAvatarGroup` components and test;
- `VvNav` component and test;
- `VvTab` component and test;
- `VvButton` custom `value` and `unncheckedValue` when it's used as `toggle`;
- `VvAlert` and `VvAlertGroup` components and test.

### Fixed

- Some props types issues;
- `VvButtonGroup` modifiers are now merged with the child modifiers;
- `VvDialog` now uses `showModal()` and `close()` dialog functions;
- `VvInputText`, `VvTextarea`, `VvSelect`, `VvCombobox`, `VvCheckbox` and `VvRadio` hint slots.

### Changed

- `autoClose:true` is now `keepOpen` for `VvCombobox`, `VvDropdown` and `VvDialog`.

### Upgrade

- dev dependencies:

  - `storybook@7.0.0-beta.40` to `storybook@7.0.10` stable version
  - `eslint-plugin-vue`to `v9.12.0`
  - `glob` to `v7.2.3`
  - `terser` to `v5.17.3`
  - `@vitejs/plugin-vue` to `v4.2.2`
  - `@vue/compiler-sfc` to `v3.3.1`

- dependencies:
  - `@volverjs/style` to `v0.1.10`
  - `vue` to `v3.3.1`

## [0.0.5] - 2023-03-29

### Added

- `VvAccordionGroup` and `VvAccordion` support for `not` property to invert the state (closed are in v-model and open are not);
- First test of `useDefaults` composable in `VvCombobox` for globally defined default labels;
- `VvDropdownOption` hint label (deselect, select, selected, etc.);
- `VvDropdown` support for `fixed` strategy;
- `VvInputText` mask and unit;
- `v-contextmenu` directive.

### Fixed

- `VvDropdownAction` label;
- Typescript definitions;
- Enum in PropType;
- `autoClose` prop in `VvCombobox` for single choice.
- `VvAccordionGroup`, `VvButtonGroup` and `VvCheckboxGroup` and `VvRadioGroup` disabled and readonly.
- `VvInputText` and `VvTextarea` support for string `minlength` and `maxlength`.

## [0.0.4] - 2023-02-03

### Added

- `VvAction` component for buttons, anchors, RouterLinks and NuxtLinks;
- `VvDropdownAction` component for dropdown menu items;
- `VvDropdownOption` component for combobox options;
- `VvCombobox` no options message and no options slot;
- `VvCombobox` no search results message and no search results slot;
- unplugin resolver for directives.

### Fixed

- Build script with auto import;
- Now @volverjs/style is a dependency.

## [0.0.3] - 2023-02-01

### Added

- `VvTooltip` component and `v-tooltip` directive.

### Fixed

- Redesign of `VvCombobox` for better accessibility and more flexibility;
- Rewrite of `VvDropdown`, now is applicable to any element with `@floating-ui/vue`.

## [0.0.2] - 2023-01-18

### Added

- `VvCombobox` support for floating label, unselectable items and native select;
- `VvSelect` support for floating label, unselectable items, and multiple selection;
- `VvDropdown` support for unselectable items;
- `VvInputText` autofocus is triggered on element visibility;
- `VvTextarea` autofocus is triggered on element visibility;
- `VvSelect` autofocus is triggered on element visibility.

### Fixed

- `VvButtonGroup` itemModifiers now are merged with the child modifiers;
- `VvInputText` and `VvTextarea` count without maxlength;
- unplugin resolver fix for `VvCombobox`.

## [0.0.1] - 2023-01-17

### Added

- `VvAccordion` component;
- `VvAccordionGroup` component;
- `VvBadge` component;
- `VvBreadcrumb` component;
- `VvButton` component;
- `VvButtonGroup` component;
- `VvCard` component;
- `VvCheckbox` component;
- `VvCheckboxGroup` component;
- `VvCombobox` component;
- `VvDialog` component;
- `VvDropdown` component;
- `VvIcon` component;
- `VvInputText` component;
- `VvProgress` component;
- `VvRadio` component;
- `VvRadioGroup` component;
- `VvSelect` component;
- `VvTextarea` component;
- `VvRadioGroup` component.

[0.0.18]: https://github.com/volverjs/ui-vue/compare/v0.0.17...v0.0.18
[0.0.17]: https://github.com/volverjs/ui-vue/compare/v0.0.16...v0.0.17
[0.0.16]: https://github.com/volverjs/ui-vue/compare/v0.0.15...v0.0.16
[0.0.15]: https://github.com/volverjs/ui-vue/compare/v0.0.14...v0.0.15
[0.0.14]: https://github.com/volverjs/ui-vue/compare/v0.0.13...v0.0.14
[0.0.13]: https://github.com/volverjs/ui-vue/compare/v0.0.12...v0.0.13
[0.0.12]: https://github.com/volverjs/ui-vue/compare/v0.0.11...v0.0.12
[0.0.11]: https://github.com/volverjs/ui-vue/compare/v0.0.10...v0.0.11
[0.0.10]: https://github.com/volverjs/ui-vue/compare/v0.0.9...v0.0.10
[0.0.9]: https://github.com/volverjs/ui-vue/compare/v0.0.8...v0.0.9
[0.0.8]: https://github.com/volverjs/ui-vue/compare/v0.0.7...v0.0.8
[0.0.7]: https://github.com/volverjs/ui-vue/compare/v0.0.6...v0.0.7
[0.0.6]: https://github.com/volverjs/ui-vue/compare/v0.0.5...v0.0.6
[0.0.5]: https://github.com/volverjs/ui-vue/compare/v0.0.4...v0.0.5
[0.0.4]: https://github.com/volverjs/ui-vue/compare/v0.0.3...v0.0.4
[0.0.3]: https://github.com/volverjs/ui-vue/compare/v0.0.2...v0.0.3
[0.0.2]: https://github.com/volverjs/ui-vue/compare/v0.0.1...v0.0.2
