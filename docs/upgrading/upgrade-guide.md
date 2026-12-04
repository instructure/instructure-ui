---
title: Upgrade guide for new theming
category: Upgrading
order: 2
relevantForAI: true
---

# Upgrade Guide to the /v11_7 components

## New theming system

InstUI v11.7 introduces a new theming engine. Components imported from `/v11_7` consume design tokens directly from the active theme. Components imported from `/v11_6` continue to use the legacy `generateComponentTheme` approach. **Both engines run side-by-side in the same app without conflict** — you can migrate component-by-component on your own schedule.

### What's different

- **Layered token model.** Tokens are organized as **primitives** (raw values like colors and spacings) → **semantics** (contextual mappings like `color.text.base`) → **components** (per-component tokens). Cross-component concerns such as focus rings and box shadows live in `sharedTokens`. Most overrides happen at the component layer.
- **No per-component `theme.ts`.** v11.7 components don't define a `generateComponentTheme` function, their tokens are emitted by the active theme rather than computed by the component itself.

### New themes

The new engine ships four themes:

- **`legacyCanvas`** — visually identical to the old `canvas`, on the new engine. Recommended for apps migrating without a visual redesign.
- **`legacyCanvasHighContrast`** — visual parity with old `canvasHighContrast`.
- **`light`** — new light theme.
- **`dark`** — new dark theme.

The legacy `canvas` and `canvasHighContrast` themes still exist and remain the correct choice for v11.6 components.

### Override mechanism

The two entry points are the same as in the legacy system:

- **Provider-scoped** — `themeOverride` prop on `InstUISettingsProvider`, applied to its subtree.
- **Per-component** — `themeOverride` prop directly on a single component instance. Has the highest priority and overrides any provider-level setting for that instance.

What changed:

- **Theme overrides**: in v11.7 `InstUISettingsProvider`'s theme prop only accepts a full theme object. For v11.7 or later use the new `themeOverride` prop
- **Token names/values**: Lots of components had their theme tokens changed -- removed, added or renamed. Check the rest of this guide for the full list of changes.
- **Branding (`ic-brand-*` variables)**: the legacy Canvas `ic-brand-*` variables are now exposed under `semantics.color.institutional.*` in the new theming system. Branding overrides are supported on the `canvas` (legacy) theme. Support for the new `light` and `dark` themes is coming soon. High-contrast themes will never accept branding overrides, by design.

| Legacy variable                                     | New semantic token                      |
| --------------------------------------------------- | --------------------------------------- |
| `ic-brand-primary`                                  | `brandPrimary`                          |
| `ic-brand-font-color-dark`                          | `brandFontColorDark`                    |
| `ic-link-color`                                     | `linkColor`                             |
| `ic-brand-button--primary-bgd`                      | `brandButtonPrimaryBgd`                 |
| `ic-brand-button--primary-text`                     | `brandButtonPrimaryText`                |
| `ic-brand-global-nav-bgd`                           | `brandGlobalNavBgd`                     |
| `ic-global-nav-link-hover`                          | `globalNavLinkHover`                    |
| `ic-brand-global-nav-menu-item__text-color`         | `brandGlobalNavMenuItemTextColor`       |
| `ic-brand-global-nav-menu-item__text-color--active` | `brandGlobalNavMenuItemTextColorActive` |

`themeOverride` remains separate from the `theme` prop — `theme` swaps the active theme entirely, `themeOverride` layers changes on top. See [New theme overrides](new-theme-overrides) for subtree-scoped overrides, primitives / semantics overrides, shared tokens, and priority rules.

### Migrating an app

Because the legacy and new engines run side-by-side, **you don't have to migrate everything at once**. Reasonable strategies:

- A few components first (e.g. `Alert` and `Button`), leaving the rest on `/v11_6`.
- A whole route or feature subtree at a time, scoped via a local `InstUISettingsProvider` with the new theme.
- The whole app in a single sweep.

The recommended path uses the **`updateInstUIImportVersions` codemod**

1. **Inspect first.** Run the codemod in **diagnose mode** (`--diagnose=true`) to list every versioned `@instructure/*` import in your codebase and the version each is pinned to. No files are modified.

2. **Bump import paths.** Same codemod, now in update mode:

   - All versioned components at once: `--versionTo=v11.7`.
   - Only specific components: `--versionTo=v11.7 --components=Button,Alert` (useful for incremental migration).
   - Only imports already at a specific version: `--versionFrom=v11.6 --versionTo=v11.7`.

   Imports that mix versioned components with other symbols are split into two declarations automatically. Utilities and non-versioned exports are left untouched.

   Learn more in the **Codemod** section ([full command reference below](upgrade-guide#Codemods))

3. **Switch the theme.** Replace `canvas` with `legacyCanvas` wherever the bumped components live — visuals stay identical and the new override surface becomes available. Use `light` or `dark` for a redesign. The `theme` prop on `InstUISettingsProvider` can scope this to a subtree.

4. **Update per-component theme overrides.** Many v11.7 components have renamed / added / removed tokens — see the component-specific sections below for the exact changes.

### Further reading

- **[Component versioning](component-versioning)** — how the two engines coexist, import paths, and which themes work with which version.
- **[New theme overrides](new-theme-overrides)** — full guide to the new override structure with worked examples.

## New icons

InstUI has switched to a new icon set based on [Lucide](https://lucide.dev/icons/). We are still keeping some Instructure-specific icons, like product logos, also new custom icons are added. We have a codemod that will help you migrate your code to the new icon set.

### Lucide Icons Package

InstUI introduces new icons based on the [Lucide](https://lucide.dev/icons/) icon library, providing 1,900+ stroke-based icons with improved theming and RTL support. The icons are wrapped with `wrapLucideIcon` to integrate with InstUI's theming system while maintaining access to all native icon props.

**Key differences from `SVGIcon`/`InlineSVG`:**

| Property        | Old API (SVGIcon)                                                                               | New API                                                                                               |
| :-------------- | :---------------------------------------------------------------------------------------------- | :---------------------------------------------------------------------------------------------------- |
| **size**        | `'x-small'` \| `'small'` \| `'medium'` \| `'large'` \| `'x-large'`                              | `'xs'` \| `'sm'` \| `'md'` \| `'lg'` \| `'xl'` \| `'2xl'` \| `number` (pixels)                        |
| **color**       | Limited tokens: `'primary'` \| `'secondary'` \| `'success'` \| `'error'` \| `'warning'` \| etc. | 60+ theme tokens (`'baseColor'`, `'successColor'`, `'actionPrimaryBaseColor'`, etc.) or any CSS color |
| **children**    | `React.ReactNode`                                                                               | ❌ Removed                                                                                            |
| **focusable**   | `boolean`                                                                                       | ❌ Removed                                                                                            |
| **description** | `string` (combined with title)                                                                  | ❌ Removed (use `title` only)                                                                         |
| **src**         | `string`                                                                                        | ❌ Removed                                                                                            |

The new icons automatically sync with theme changes, support all InstUI color tokens, and provide better TypeScript integration. All standard HTML and SVG attributes can be passed directly to Lucide icons and will be spread onto the nested SVG element.

## Focus rings

Focus rings are now styled in a central pseudo-component called `SharedTokens`. You can override here how it looks, for example:

```js
---
type: example
---
<InstUISettingsProvider
  themeOverride={{
    sharedTokens: {
      focusOutline: {
        infoColor: 'green',
        width: '0.4rem',
        offset: '0rem'
        }
      }
  }}
>
  <TextInput
    renderLabel="Name"
    placeholder="Focus me!"
  />
</InstUISettingsProvider>
```

## Codemods

How to use:

It is worth adding `--extensions=ts,tsx` for TypeScript codebases. Also exclude `node_modules` and declaration files to avoid false matches:

```sh
---
type: code
---
npm install @instructure/ui-codemods
npx jscodeshift@latest -t node_modules/@instructure/ui-codemods/lib/[codemod name].ts <path>  \
  --extensions=ts,tsx \
  --ignore-pattern="**/node_modules/**" \
  --ignore-pattern="**/*.d.ts"
```

### updateInstUIImportVersions

Rewrites `@instructure/*` import paths to a specific version subpath (e.g. `@instructure/ui-buttons/v11_7`). Only touches known versioned components — utilities and non-versioned symbols are left untouched. Imports mixing versioned components with other symbols are automatically split into two declarations.

**Diagnose** — inspect which components are imported and at what version, without modifying files:

```sh
---
type: code
---
# inspect all versioned imports
npx jscodeshift@latest -t node_modules/@instructure/ui-codemods/lib/updateInstUIImportVersions.ts <path> \
  --extensions=ts,tsx \
  --ignore-pattern="**/node_modules/**" --ignore-pattern="**/*.d.ts" \
  --diagnose=true

# inspect only specific components
npx jscodeshift@latest -t node_modules/@instructure/ui-codemods/lib/updateInstUIImportVersions.ts <path> \
  --extensions=ts,tsx \
  --ignore-pattern="**/node_modules/**" --ignore-pattern="**/*.d.ts" \
  --diagnose=true --components=Button,Alert
```

**Update** — rewrite import paths:

```sh
---
type: code
---
# all versioned components → v11.7
npx jscodeshift@latest -t node_modules/@instructure/ui-codemods/lib/updateInstUIImportVersions.ts <path> \
  --extensions=ts,tsx \
  --ignore-pattern="**/node_modules/**" --ignore-pattern="**/*.d.ts" \
  --versionTo=v11.7

# only imports already pinned to v11.6
npx jscodeshift@latest -t node_modules/@instructure/ui-codemods/lib/updateInstUIImportVersions.ts <path> \
  --extensions=ts,tsx \
  --ignore-pattern="**/node_modules/**" --ignore-pattern="**/*.d.ts" \
  --versionFrom=v11.6 --versionTo=v11.7

# specific components only
npx jscodeshift@latest -t node_modules/@instructure/ui-codemods/lib/updateInstUIImportVersions.ts <path> \
  --extensions=ts,tsx \
  --ignore-pattern="**/node_modules/**" --ignore-pattern="**/*.d.ts" \
  --versionTo=v11.7 --components=Button,Alert
```

Options:

- `versionTo`: target version, e.g. `v11.7`. Required for update mode.
- `versionFrom`: only rewrite imports already pinned to this version.
- `components`: comma-separated component names. Defaults to all known versioned exports.
- `diagnose`: report matching imports without modifying files.
- `fileName`: write parse errors and transform failures to this file.
- `usePrettier`: run output through Prettier (default `true`).

### migrateToNewIcons

Migrates legacy InstUI icons (`IconXxxLine` / `IconXxxSolid`) to new `XxxInstUIIcon` components. Does the rename based on the official mapping: https://github.com/instructure/instructure-ui/blob/v11.7.5/packages/ui-icons/src/lucide/mapping.json (link just for reference, the codemod will always use the latest version).  
Warns about legacy icons that has no mappings and have to be migrated manually.

This codemod will rename icons if they are imported from:

- `@instructure/ui-icons`
- `@instructure/ui-icons/es/svg`
- `@instructure/ui`

### multiVersionThemeVariablesCodemod

- Renames/removes component theme variables to their new (multi-version) names, basically it does the theme variable changes described in the "Breaking changes" section described below.
- Migrates the legacy provider-level theme override `<InstUISettingsProvider theme={{ componentOverrides: { Comp: {...} } }} />`
  to the new theming-system shape `<InstUISettingsProvider themeOverride={{ components: { Comp: {...} } }} />`

## Breaking changes for each component

### Alert

```js
---
type: embed
---
<V12ChangelogTable
  removed={[
    {name:"boxShadow",note:"now uses sharedTokens.boxShadow.elevation4"},
    {name:"contentPadding",note:"split into contentPaddingVertical and contentPaddingHorizontal"}
  ]}
/>

```

### Avatar

The `color` prop values changed from `shamrock`/`barney`/`crimson`/`fire`/`licorice`/`ash` to `accent1`-`accent6`, and each color now has a separate background and text token.

```js
---
type: embed
---
<V12ChangelogTable
  removed={[
    {name:"boxShadowColor",note:"replaced by a single boxShadow object token"},
    {name:"boxShadowBlur",note:"replaced by a single boxShadow object token"},
    {name:"color",note:"color system reworked to accent1-6; use blueBackgroundColor/blueTextColor"},
    {name:"colorShamrock",note:"color system reworked to accent1-6; use greenBackgroundColor/greenTextColor"},
    {name:"colorBarney",note:"color system reworked to accent1-6; use blueBackgroundColor/blueTextColor"},
    {name:"colorCrimson",note:"color system reworked to accent1-6; use redBackgroundColor/redTextColor"},
    {name:"colorFire",note:"color system reworked to accent1-6; use orangeBackgroundColor/orangeTextColor"},
    {name:"colorLicorice",note:"color system reworked to accent1-6; use ashBackgroundColor/ashTextColor"},
    {name:"colorAsh",note:"color system reworked to accent1-6; use greyBackgroundColor/greyTextColor"},
    {name:"aiFontColor",note:"the AI variant text now uses textOnColor"}
  ]}
  changed={[
    {oldName:"background",newName:"backgroundColor",note:""},
    {oldName:"borderWidthSmall",newName:"borderWidthSm",note:""},
    {oldName:"borderWidthMedium",newName:"borderWidthMd",note:""}
  ]}
/>

```

### BaseButton

All button components (Button, IconButton, CondensedButton) share BaseButton's theme tokens.

#### New `size` prop values

The `size` prop now accepts two additional values: `'condensedSmall'` and `'condensedMedium'`. These compact sizes are designed for use inside other components (e.g., a password-reveal button inside a `TextInput`). Available on Button, BaseButton, IconButton, and CondensedButton.

```js
---
type: embed
---
<V12ChangelogTable
  added={[
    {name:"paddingVertical",note:"replaces per-size paddingTop/paddingBottom"},
    {name:"gapButtonContentSm",note:"replaces iconTextGap and iconTextGapCondensed"},
    {name:"gapButtonContentMd",note:"replaces iconTextGap"},
    {name:"gapButtonContentLg",note:"replaces iconTextGap"},
    {name:"borderRadiusFull",note:"for circle shape"},
    {name:"borderRadiusSm",note:"for condensed variants"},
    {name:"heightXs",note:"for condensedMedium size"},
    {name:"heightXxs",note:"for condensedSmall size"},
    {name:"opacityBase",note:""},
    {name:"opacityDisabled",note:""},
    {name:"tertiaryActiveBorderColor",note:"for ghost primary variant"},
    {name:"tertiaryActiveTextColor",note:"for ghost primary variant"},
    {name:"tertiaryDisabledBorderColor",note:"for ghost primary variant"},
    {name:"tertiaryDisabledTextColor",note:"for ghost primary variant"},
    {name:"tertiaryHoverBorderColor",note:"for ghost primary variant"},
    {name:"tertiaryHoverTextColor",note:"for ghost primary variant"},
    {name:"primaryActiveTextColor",note:""},
    {name:"primaryActiveBorderColor",note:""},
    {name:"primaryDisabledBackgroundColor",note:""},
    {name:"primaryDisabledBorderColor",note:""},
    {name:"primaryDisabledTextColor",note:""},
    {name:"primaryHoverBorderColor",note:""},
    {name:"primaryHoverTextColor",note:""},
    {name:"primaryOnColorActiveBorderColor",note:"for primary-inverse with background"},
    {name:"primaryOnColorActiveTextColor",note:"for primary-inverse with background"},
    {name:"primaryOnColorDisabledBackgroundColor",note:"for primary-inverse with background"},
    {name:"primaryOnColorDisabledBorderColor",note:"for primary-inverse with background"},
    {name:"primaryOnColorDisabledTextColor",note:"for primary-inverse with background"},
    {name:"primaryOnColorHoverBorderColor",note:"for primary-inverse with background"},
    {name:"primaryOnColorHoverTextColor",note:"for primary-inverse with background"},
    {name:"secondaryActiveTextColor",note:""},
    {name:"secondaryActiveBorderColor",note:""},
    {name:"secondaryDisabledBackgroundColor",note:""},
    {name:"secondaryDisabledBorderColor",note:""},
    {name:"secondaryDisabledTextColor",note:""},
    {name:"secondaryHoverBorderColor",note:""},
    {name:"secondaryHoverTextColor",note:""},
    {name:"secondaryOnColorActiveBorderColor",note:"for primary-inverse ghost variant"},
    {name:"secondaryOnColorActiveTextColor",note:"for primary-inverse ghost variant"},
    {name:"secondaryOnColorDisabledBorderColor",note:"for primary-inverse ghost variant"},
    {name:"secondaryOnColorDisabledTextColor",note:"for primary-inverse ghost variant"},
    {name:"secondaryOnColorHoverBorderColor",note:"for primary-inverse ghost variant"},
    {name:"secondaryOnColorHoverTextColor",note:"for primary-inverse ghost variant"},
    {name:"successActiveTextColor",note:""},
    {name:"successActiveBorderColor",note:""},
    {name:"successDisabledBackgroundColor",note:""},
    {name:"successDisabledBorderColor",note:""},
    {name:"successDisabledTextColor",note:""},
    {name:"successHoverBorderColor",note:""},
    {name:"successHoverTextColor",note:""},
    {name:"successSecondaryActiveBorderColor",note:"for success ghost variant"},
    {name:"successSecondaryActiveTextColor",note:"for success ghost variant"},
    {name:"successSecondaryDisabledBorderColor",note:"for success ghost variant"},
    {name:"successSecondaryDisabledTextColor",note:"for success ghost variant"},
    {name:"successSecondaryHoverBorderColor",note:"for success ghost variant"},
    {name:"successSecondaryHoverTextColor",note:"for success ghost variant"},
    {name:"destructiveActiveBorderColor",note:"for danger with background"},
    {name:"destructiveActiveTextColor",note:"for danger with background"},
    {name:"destructiveDisabledBackgroundColor",note:"for danger with background"},
    {name:"destructiveDisabledBorderColor",note:"for danger with background"},
    {name:"destructiveDisabledTextColor",note:"for danger with background"},
    {name:"destructiveHoverBorderColor",note:"for danger with background"},
    {name:"destructiveHoverTextColor",note:"for danger with background"},
    {name:"destructiveSecondaryActiveBorderColor",note:"for danger ghost variant"},
    {name:"destructiveSecondaryActiveTextColor",note:"for danger ghost variant"},
    {name:"destructiveSecondaryDisabledBorderColor",note:"for danger ghost variant"},
    {name:"destructiveSecondaryDisabledTextColor",note:"for danger ghost variant"},
    {name:"destructiveSecondaryHoverBorderColor",note:"for danger ghost variant"},
    {name:"destructiveSecondaryHoverTextColor",note:"for danger ghost variant"},
    {name:"aiBaseTextColor",note:""},
    {name:"aiActiveTextColor",note:""},
    {name:"aiActiveBackgroundTopGradientColor",note:""},
    {name:"aiActiveBackgroundBottomGradientColor",note:""},
    {name:"aiActiveBorderTopGradientColor",note:""},
    {name:"aiActiveBorderBottomGradientColor",note:""},
    {name:"aiHoverTextColor",note:""},
    {name:"aiHoverBackgroundTopGradientColor",note:""},
    {name:"aiHoverBackgroundBottomGradientColor",note:""},
    {name:"aiHoverBorderTopGradientColor",note:""},
    {name:"aiHoverBorderBottomGradientColor",note:""},
    {name:"aiDisabledBackgroundColor",note:""},
    {name:"aiDisabledBorderColor",note:""},
    {name:"aiDisabledTextColor",note:""},
    {name:"aiSecondaryActiveBackgroundTopGradientColor",note:""},
    {name:"aiSecondaryActiveBackgroundBottomGradientColor",note:""},
    {name:"aiSecondaryHoverBackgroundTopGradientColor",note:""},
    {name:"aiSecondaryHoverBackgroundBottomGradientColor",note:""},
    {name:"aiSecondaryTextTopGradientColor",note:""},
    {name:"aiSecondaryTextBottomGradientColor",note:""},
    {name:"aiSecondaryDisabledBorderColor",note:""},
    {name:"aiSecondaryDisabledTextColor",note:""}
  ]}
  removed={[
    {name:"smallPaddingTop",note:"replaced by paddingVertical"},
    {name:"smallPaddingBottom",note:"replaced by paddingVertical"},
    {name:"mediumPaddingTop",note:"replaced by paddingVertical"},
    {name:"mediumPaddingBottom",note:"replaced by paddingVertical"},
    {name:"largePaddingTop",note:"replaced by paddingVertical"},
    {name:"largePaddingBottom",note:"replaced by paddingVertical"},
    {name:"iconSizeSmall",note:"icon sizing handled by Lucide icon system"},
    {name:"iconSizeMedium",note:"icon sizing handled by Lucide icon system"},
    {name:"iconSizeLarge",note:"icon sizing handled by Lucide icon system"},
    {name:"iconTextGap",note:"replaced by gapButtonContentSm/Md/Lg"},
    {name:"iconTextGapCondensed",note:"replaced by gapButtonContentSm"},
    {name:"primaryActiveBoxShadow",note:""},
    {name:"primaryGhostActiveBoxShadow",note:""},
    {name:"primaryGhostBoxShadow",note:"unused token"},
    {name:"primaryGhostHoverBoxShadow",note:"unused token"},
    {name:"secondaryActiveBoxShadow",note:""},
    {name:"secondaryGhostActiveBoxShadow",note:""},
    {name:"successActiveBoxShadow",note:""},
    {name:"successGhostActiveBoxShadow",note:""},
    {name:"dangerActiveBoxShadow",note:""},
    {name:"dangerGhostActiveBoxShadow",note:""},
    {name:"primaryInverseActiveBoxShadow",note:""},
    {name:"primaryInverseGhostActiveBoxShadow",note:""},
    {name:"aiActiveBoxShadow",note:"unused token"}
  ]}
/>

```

### Billboard

```js
---
type: embed
---
<V12ChangelogTable
  removed={[
    {name:"iconHoverColorInverse",note:""},
    {name:"iconHoverColor",note:""},
    {name:"iconColor",note:""},
    {name:"messageColorInverse",note:""}
  ]}
/>

```

### Breadcrumb

```js
---
type: embed
---
<V12ChangelogTable
  added={[
    {name:"gapSm",note:"Gap spacing for small size breadcrumbs"},
    {name:"gapMd",note:"Gap spacing for medium size breadcrumbs"},
    {name:"gapLg",note:"Gap spacing for large size breadcrumbs"}
  ]}
  removed={[
    {name:"fontFamily",note:"handled in Link component"},
    {name:"separatorColor",note:"handled in Link component"},
    {name:"smallSeparatorFontSize",note:"handled in Link component"},
    {name:"smallFontSize",note:"handled in Link component"},
    {name:"mediumSeparatorFontSize",note:"handled in Link component"},
    {name:"mediumFontSize",note:"handled in Link component"},
    {name:"largeSeparatorFontSize",note:"handled in Link component"},
    {name:"largeFontSize",note:"handled in Link component"}
  ]}
/>

```

### Checkbox

`readOnly` checkboxes are now focusable, in line with WCAG accessibility requirements. Previously, `readOnly` checkboxes were treated the same as `disabled` and were excluded from the tab order. Clicking a `readOnly` checkbox still has no effect — neither `onClick` nor `onChange` will fire.

#### Checkbox (simple variant)

```js
---
type: embed
---
<V12ChangelogTable
  added={[
    {name:"controlVerticalMargin",note:""},
    {name:"backgroundHoverColor",note:""},
    {name:"backgroundReadonlyColor",note:""},
    {name:"backgroundDisabledColor",note:""},
    {name:"borderReadonlyColor",note:""},
    {name:"borderDisabledColor",note:""},
    {name:"errorBorderColor",note:""},
    {name:"errorBorderHoverColor",note:""},
    {name:"borderRadius",note:""},
    {name:"borderWidth",note:""},
    {name:"labelHoverColor",note:""},
    {name:"labelDisabledColor",note:""},
    {name:"labelReadonlyColor",note:""},
  ]}
  removed={[
    {name:"iconSizeSmall",note:""},
    {name:"iconSizeMedium",note:""},
    {name:"iconSizeLarge",note:""},
    {name:"padding",note:""},
    {name:"checkedLabelColor",note:""},
    {name:"color",note:""},
    {name:"focusBorderStyle",note:""},
    {name:"focusBorderWidth",note:""},
    {name:"focusBorderColor",note:""},
    {name:"checkErrorInsetWidth",note:"split into new size variants"},
    {name:"toggleErrorInsetWidth",note:"custom calculation added"},
  ]}
  changed={[
    {oldName:"facadeSizeSmall",newName:"controlSizeSm",note:""},
    {oldName:"facadeSizeMedium",newName:"controlSizeMd",note:""},
    {oldName:"facadeSizeLarge",newName:"controlSizeLg",note:""},
    {oldName:"labelFontSizeSmall",newName:"fontSizeSm",note:""},
    {oldName:"labelFontSizeMedium",newName:"fontSizeMd",note:""},
    {oldName:"labelFontSizeLarge",newName:"fontSizeLg",note:""},
    {oldName:"background",newName:"backgroundColor",note:""},
    {oldName:"marginRight",newName:"gap",note:""},
    {oldName:"checkedBackground",newName:"backgroundCheckedColor",note:""},
    {oldName:"checkedBorderColor",newName:"borderCheckedColor",note:""},
    {oldName:"hoverBorderColor",newName:"borderHoverColor",note:""},
    {oldName:"labelColor",newName:"labelBaseColor",note:""},
    {oldName:"labelFontFamily",newName:"fontFamily",note:""},
    {oldName:"labelFontWeight",newName:"fontWeight",note:""},
    {oldName:"labelLineHeight",newName:"lineHeight",note:""},
    {oldName:"requiredInvalidColor",newName:"asteriskColor",note:""},
  ]}
/>

```

#### Checkbox (toggle variant)

```js
---
type: embed
---
<V12ChangelogTable
  added={[
    {name:"labelLineHeightSm",note:""},
    {name:"labelLineHeightMd",note:""},
    {name:"labelLineHeightLg",note:""},
    {name:"labelDisabledColor",note:""},
    {name:"backgroundHoverColor",note:""},
    {name:"backgroundDisabledColor",note:""},
    {name:"backgroundReadonlyColor",note:""},
    {name:"errorBackgroundColor",note:""},
    {name:"errorBackgroundHoverColor",note:""},
    {name:"borderHoverColor",note:""},
    {name:"borderDisabledColor",note:""},
    {name:"borderReadonlyColor",note:""},
    {name:"errorBorderColor",note:""},
    {name:"checkedBorderColor",note:""},
    {name:"checkedBorderHoverColor",note:""},
    {name:"checkedBorderDisabledColor",note:""},
    {name:"checkedBorderReadonlyColor",note:""},
    {name:"checkedBackgroundHoverColor",note:""},
    {name:"checkedBackgroundDisabledColor",note:""},
    {name:"checkedBackgroundReadonlyColor",note:""},
    {name:"uncheckedIconErrorBorderColor",note:""},
    {name:"uncheckedIconBorderHoverColor",note:""},
    {name:"uncheckedIconBorderDisabledColor",note:""},
    {name:"uncheckedIconBorderReadonlyColor",note:""},
    {name:"checkedIconBorderHoverColor",note:""},
    {name:"checkedIconBorderDisabledColor",note:""},
    {name:"checkedIconBorderReadonlyColor",note:""},
    {name:"disabledOpacity",note:""},
  ]}
  removed={[
    {name:"color",note:""},
    {name:"checkedIconColor",note:""},
    {name:"uncheckedIconColor",note:""},
    {name:"focusOutlineColor",note:""},
    {name:"focusBorderWidth",note:""},
    {name:"focusBorderStyle",note:""},
    {name:"labelLineHeight",note:"split into new size variants"},
  ]}
  changed={[
    {oldName:"labelFontSizeSmall",newName:"labelFontSizeSm",note:""},
    {oldName:"labelFontSizeMedium",newName:"labelFontSizeMd",note:""},
    {oldName:"labelFontSizeLarge",newName:"labelFontSizeLg",note:""},
    {oldName:"background",newName:"backgroundColor",note:""},
    {oldName:"checkedBackground",newName:"checkedBackgroundColor",note:""},
  ]}
/>

```

### CloseButton

CloseButton no longer has its own dedicated theme tokens in v11.7. Offset spacing now uses `sharedTokens.spacing`, and visual styling comes from BaseButton tokens.

```js
---
type: embed
---
<V12ChangelogTable
  removed={[
    {name:"offsetMedium",note:"now uses sharedTokens.spacing"},
    {name:"offsetSmall",note:"now uses sharedTokens.spacing"},
    {name:"offsetXSmall",note:"now uses sharedTokens.spacing"},
    {name:"zIndex",note:"hardcoded to 1"}
  ]}
/>

```

### ColorPicker

```js
---
type: embed
---
<V12ChangelogTable
  removed={[
    {name:"warningIconColor",note:""},
    {name:"errorIconColor",note:""},
    {name:"successIconColor",note:""},
    {name:"spacing",note:"now uses sharedTokens.spacing"}
  ]}
/>

```

### DataPermissionLevels

```js
---
type: embed
---
<V12ChangelogTable
  added={[
    {name:"contentContainerBorderRadius",note:""},
    {name:"contentContainerColor",note:""}
  ]}
  removed={[
    {name:"cardPadding",note:""},
    {name:"cardExplainerContainerBottomMargin",note:""},
    {name:"cardGap",note:""}
  ]}
/>

```

### DateInput / DateInput2

**Short version:** Use [`DateInput`](/v11_7/DateInput). Forget `DateInput2` exists.

**The full story:** The original `DateInput` had a complex API — you had to manually wire up calendar navigation, day rendering, and date parsing. We wanted to simplify it but couldn't without breaking changes, so we released `DateInput2` as a drop-in alternative with a much simpler API.

Now that InstUI supports component versioning, we no longer need the separate `DateInput2` name. Instead:

- **[DateInput (v11.7)](/v11_7/DateInput)** — the recommended version. Same component that was previously `DateInput2`, same API. **This is the only version that will receive the new theming.**
- **[DateInput (v11.6)](/v11_6/DateInput)** — the original component. **Deprecated.** Does not support the new theming system.
- **[DateInput2 (v11.6)](/v11_6/DateInput2)** — **Deprecated.** Will not get a v11.7 version and does not support the new theming system. If you're using `DateInput2`, switch your import to `DateInput` (in v11.7) — the API is identical, no other code changes needed.

### DateTimeInput

<!-- TODO: add a codemod for the removed/renamed props (prevMonthLabel, nextMonthLabel → screenReaderLabels) -->

**Removed props:**

| Removed prop          | Replacement                          |
| --------------------- | ------------------------------------ |
| `renderWeekdayLabels` | Built in — no replacement needed     |
| `prevMonthLabel`      | `screenReaderLabels.prevMonthButton` |
| `nextMonthLabel`      | `screenReaderLabels.nextMonthButton` |

**Changed props:**

| Prop         | old API                               | new API                                                   |
| ------------ | ------------------------------------- | --------------------------------------------------------- |
| `dateFormat` | Moment.js format string (e.g. `'LL'`) | Locale string (e.g. `'en-US'`) or `{ parser, formatter }` |

If you were passing a Moment format string like `dateFormat="LL"`, replace it with a locale string or a custom `{ parser, formatter }` object. If you were relying on the default `'LL'` format, note that v11.7 now uses the locale's default date format (e.g. `1/18/2018` in `en-US`) instead of the long format (e.g. `January 18, 2018`). To preserve the long format, pass a custom `{ parser, formatter }` object.

**New props:**

| New prop             | Description                                                                                                                   |
| -------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `screenReaderLabels` | **Required.** Object containing accessible labels: `calendarIcon`, `prevMonthButton`, `nextMonthButton`, `datePickerDialog?`. |
| `withYearPicker`     | Optional. Enables a year dropdown in the calendar.                                                                            |

```js
---
type: code
---
// old API
<DateTimeInput
  prevMonthLabel="Previous month"
  nextMonthLabel="Next month"
/>

// new API
<DateTimeInput
  screenReaderLabels={{
    calendarIcon: 'Open calendar',
    prevMonthButton: 'Previous month',
    nextMonthButton: 'Next month',
    datePickerDialog: 'Date picker' // optional
  }}
/>
```

#### DateTimeInput v11.6 → v11.7 API changes

**Removed props:**

| Removed prop          | Replacement                      |
| --------------------- | -------------------------------- |
| `renderWeekdayLabels` | Built in — no replacement needed |

**New props in v11.7:**

| New prop           | Description                                                                                |
| ------------------ | ------------------------------------------------------------------------------------------ |
| `calendarIcon`     | **Required.** Screen reader label for the calendar icon button that opens the date picker. |
| `datePickerDialog` | Optional. Screen reader label for the date picker dialog.                                  |
| `withYearPicker`   | Optional. Enables a year dropdown in the calendar.                                         |

```jsx
// v11.6
<DateTimeInput
  prevMonthLabel="Previous month"
  nextMonthLabel="Next month"
/>

// v11.7
<DateTimeInput
  prevMonthLabel="Previous month"
  nextMonthLabel="Next month"
  calendarIcon="Open calendar"
  datePickerDialog="Date picker"  // optional
/>
```

### DrawerLayout

- Previously deprecated `_content` prop has been removed from `DrawerLayout.Tray` and `DrawerLayout.Content`. Use `ref` instead.

### Drilldown

Drilldown itself has no token changes. However, its sub-components share tokens with Options components, so the token changes listed under Options apply here as well:

- `Drilldown.Group` uses the same tokens as `Options`
- `Drilldown.Option` uses the same tokens as `Options.Item`
- `Drilldown.Separator` uses the same tokens as `Options.Separator`

### Flex

Gap styling now uses `sharedTokens.legacySpacing`.

```js
---
type: embed
---
<V12ChangelogTable
  removed={[
    {name:"gapButtons",note:""},
    {name:"gapCheckboxes",note:""},
    {name:"gapDataPoints",note:""},
    {name:"gapInputFields",note:""},
    {name:"gapLarge",note:""},
    {name:"gapMedium",note:""},
    {name:"gapMediumSmall",note:""},
    {name:"gapModalElements",note:""},
    {name:"gapModuleElements",note:""},
    {name:"gapPaddingCardLarge",note:""},
    {name:"gapPaddingCardMedium",note:""},
    {name:"gapPaddingCardSmall",note:""},
    {name:"gapRadios",note:""},
    {name:"gapSectionElements",note:""},
    {name:"gapSections",note:""},
    {name:"gapSelects",note:""},
    {name:"gapSmall",note:""},
    {name:"gapSpace0",note:""},
    {name:"gapSpace12",note:""},
    {name:"gapSpace16",note:""},
    {name:"gapSpace2",note:""},
    {name:"gapSpace24",note:""},
    {name:"gapSpace36",note:""},
    {name:"gapSpace4",note:""},
    {name:"gapSpace48",note:""},
    {name:"gapSpace60",note:""},
    {name:"gapSpace8",note:""},
    {name:"gapStatusIndicators",note:""},
    {name:"gapTags",note:""},
    {name:"gapTextareas",note:""},
    {name:"gapToggles",note:""},
    {name:"gapTrayElements",note:""},
    {name:"gapXLarge",note:""},
    {name:"gapXSmall",note:""},
    {name:"gapXxLarge",note:""},
    {name:"gapXxSmall",note:""},
    {name:"gapXxxSmall",note:""}
  ]}
/>

```

### FormField

- Previously deprecated `FormFieldLabel` has been removed.

#### FormFieldGroup

`error` or `success` messages are no longer displayed when the component is `readOnly` or `disabled`.

Setting `disabled` on `FormFieldGroup` now also disables its children. Previously, the `disabled` prop only applied disabled styles to the group container while leaving child inputs interactive.

```js
---
type: embed
---
<V12ChangelogTable
  removed={[
    {name:"errorBorderColor",note:""},
    {name:"errorFieldsPadding",note:""},
    {name:"borderColor",note:""},
    {name:"borderStyle",note:""},
    {name:"borderWidth",note:""},
    {name:"borderRadius",note:""}
  ]}
/>

```

#### FormFieldLayout

```js
---
type: embed
---
<V12ChangelogTable
  removed={[
    {name:"spacing",note:""},
    {name:"inlinePadding",note:""},
    {name:"stackedOrInlineBreakpoint",note:"uses now sharedTokens.breakpoints.md"}
 ]}
  changed={[
    {oldName:"color",newName:"textColor",note:""}
  ]}
/>

```

#### FormFieldMessage

`newError` message type is now deprecated. Both `newError` and the original `error` type now behave identically (using the new implementation that was previously exclusive to `newError`).

```js
---
type: embed
---
<V12ChangelogTable
  removed={[
    {name:"errorIconMarginRight",note:""}
  ]}
  changed={[
    {oldName:"colorHint",newName:"hintTextColor",note:""},
    {oldName:"colorError",newName:"errorTextColor",note:""},
    {oldName:"colorSuccess",newName:"successTextColor",note:""}
  ]}
/>

```

#### FormFieldMessages

```js
---
type: embed
---
<V12ChangelogTable
  removed={[
    {name:"topMargin",note:""}
  ]}
/>

```

### Grid

```js
---
type: embed
---
<V12ChangelogTable
  removed={[
    {name:"mediumMin",note:"value is read from sharedTokens.breakpoints.md"},
    {name:"largeMin",note:"value is read from sharedTokens.breakpoints.lg. Its value is now 64em instead of 62em."},
    {name:"xLargeMin",note:"value is read from sharedTokens.breakpoints.xl. Its value is now 80em instead of 75em."}
  ]}
/>

```

### Grid.Col

```js
---
type: embed
---
<V12ChangelogTable
  removed={[
    {name:"mediumMin",note:"value is read from sharedTokens.breakpoints.md"},
    {name:"largeMin",note:"value is read from sharedTokens.breakpoints.lg"},
    {name:"xLargeMin",note:"value is read from sharedTokens.breakpoints.xl"}
  ]}
/>

```

### Grid.Row

```js
---
type: embed
---
<V12ChangelogTable
  removed={[
    {name:"mediumMin",note:"value is read from sharedTokens.breakpoints.md"},
    {name:"largeMin",note:"value is read from sharedTokens.breakpoints.lg"},
    {name:"xLargeMin",note:"value is read from sharedTokens.breakpoints.xl"}
  ]}
/>

```

### Heading

`color` prop has 2 new values: `primary-on` and `secondary-on`, these are used for colored surfaces.

The default value of the `color` prop has changed from `'inherit'` to `'primary'`. If you need to preserve the previous behavior, explicitly set `color="inherit"`.

- Previously deprecated `'ai'` value of the `color` prop has been removed. Use the `aiVariant` prop instead.

```js
---
type: embed
---
<V12ChangelogTable
  removed={[
    {name:"weightImportant",note:""},
    {name:"lineHeight125",note:""},
    {name:"lineHeight150",note:""}
  ]}
  changed={[
    {oldName:"primaryColor",newName:"baseColor",note:""},
    {oldName:"secondaryColor",newName:"mutedColor",note:""},
    {oldName:"primaryInverseColor",newName:"inverseColor",note:""},
    {oldName:"secondaryInverseColor",newName:"inverseColor",note:""},
    {oldName:"titlePageDesktop",newName:"titlePageDesktop",note:"now returns a full typography object instead of just a font size"},
    {oldName:"titlePageMobile",newName:"titlePageMobile",note:"now returns a full typography object instead of just a font size"},
    {oldName:"titleSection",newName:"titleSection",note:"now returns a full typography object instead of just a font size"},
    {oldName:"titleCardSection",newName:"titleCardSection",note:"now returns a full typography object instead of just a font size"},
    {oldName:"titleModule",newName:"titleModule",note:"now returns a full typography object instead of just a font size"},
    {oldName:"titleCardLarge",newName:"titleCardLarge",note:"now returns a full typography object instead of just a font size"},
    {oldName:"titleCardRegular",newName:"titleCardRegular",note:"now returns a full typography object instead of just a font size"},
    {oldName:"titleCardMini",newName:"titleCardMini",note:"now returns a full typography object instead of just a font size"},
    {oldName:"label",newName:"label",note:"now returns a full typography object instead of just a font size"},
    {oldName:"labelInline",newName:"labelInline",note:"now returns a full typography object instead of just a font size"}
  ]}
/>

```

### Link

- `isWithinText` prop has been removed.
- Previously deprecated `_link` prop has been removed. Use `ref` instead.
- `'inline-small'` and `'standalone-small'` values of the `variant` prop have been removed. Use `variant="inline"` or `variant="standalone"` with `size="small"` instead.

#### New `size` prop

A new `size` prop has been added to control the font size, line height, and icon size/gap. Available values are:

- `'small'`
- `'medium'` (default)
- `'large'`

```js
---
type: embed
---
<V12ChangelogTable
  added={[
    {name:"unstyledTextColor",note:"for non-interactive Links"}
  ]}
  removed={[
    {name:"fontSize",note:""},
    {name:"fontSizeSmall",note:""},
    {name:"lineHeight",note:""},
    {name:"focusOutlineWidth",note:""},
    {name:"focusOutlineStyle",note:""},
    {name:"focusOutlineColor",note:""},
    {name:"focusOutlineBorderRadius",note:""},
    {name:"focusInverseOutlineColor",note:""},
    {name:"focusInverseIconOutlineColor",note:""},
    {name:"iconSize",note:""},
    {name:"iconPlusTextMargin",note:""},
    {name:"iconPlusTextMarginSmall",note:""},
    {name:"textUnderlineOffset",note:""},
    {name:"hoverTextDecorationWithinText",note:""},
    {name:"hoverTextDecorationOutsideText",note:""},
    {name:"textDecorationWithinText",note:""},
    {name:"textDecorationOutsideText",note:""}
  ]}
  changed={[
    {oldName:"color",newName:"textColor",note:""},
    {oldName:"hoverColor",newName:"textHoverColor",note:""},
    {oldName:"colorInverse",newName:"onColorTextColor",note:""}
  ]}
/>

```

### Mask

```js
---
type: embed
---
<V12ChangelogTable
  removed={[
    {name:"zIndex",note:""},
    {name:"borderColor",note:""},
    {name:"focusBorderColor",note:""},
    {name:"borderRadius",note:""},
    {name:"borderWidth",note:""}
  ]}
  changed={[
    {oldName:"background",newName:"backgroundColor",note:""}
  ]}
/>

```

### Menu

Icons for checkbox and radio menu items are now positioned on the right side instead of the left.

```js
---
type: embed
---
<V12ChangelogTable
  removed={[
    {name:"focusBorderStyle",note:"style uses sharedTokens.focusOutline"},
    {name:"focusBorderWidth",note:"style uses sharedTokens.focusOutline"},
    {name:"focusBorderColor",note:"style uses sharedTokens.focusOutline"},
    {name:"focusBorderRadius",note:"style uses sharedTokens.focusOutline"},
    {name:"background",note:""},
    {name:"borderRadius",note:""}
  ]}
/>

```

#### Menu.Item

- Previously deprecated `_node` prop has been removed. Use `ref` instead.

```js
---
type: embed
---
<V12ChangelogTable
  removed={[
    {name:"iconColor",note:""},
    {name:"activeIconColor",note:""},
    {name:"padding",note:"split into paddingVertical and paddingHorizontal"}
  ]}
/>

```

#### Menu.Group

```js
---
type: embed
---
<V12ChangelogTable
  removed={[
    {name:"padding",note:"split into paddingVertical and paddingHorizontal"}
  ]}
/>

```

#### Menu.Separator

```js
---
type: embed
---
<V12ChangelogTable
  removed={[
    {name:"margin",note:"split into marginVertical and marginHorizontal"}
  ]}
/>

```

### Metric

```js
---
type: embed
---
<V12ChangelogTable
  removed={[
    {name:"padding",note:"left-right padding can be set now with the paddingHorizontal theme variable"},
    {name:"fontFamily",note:"font can be set independently on the value and label elements using the valueFontFamily and labelFontFamily variables"}
  ]}
/>

```

#### MetricGroup

```js
---
type: embed
---
<V12ChangelogTable
  removed={[
    {name:"lineHeight",note:""}
  ]}
/>

```

### Modal

```js
---
type: embed
---
<V12ChangelogTable
  added={[
    {name:"borderWidth",note:""},
    {name:"inverseBorderColor",note:""},
    {name:"fullScreenMargin",note:""},
  ]}
  changed={[
    {oldName:"background",newName:"backgroundColor",note:""},
    {oldName:"inverseBackground",newName:"inverseBackgroundColor",note:""},
    {oldName:"boxShadow",newName:"boxShadow",note:"now an object ({ 0: {…}, 1: {…} }) instead of a CSS string"},
  ]}
/>

```

#### Modal Body

```js
---
type: embed
---
<V12ChangelogTable
  added={[
    {name:"padding",note:""},
    {name:"paddingCompact",note:""},
  ]}
  changed={[
    {oldName:"inverseBackground",newName:"inverseBackgroundColor",note:""},
  ]}
/>

```

#### Modal Footer

```js
---
type: embed
---
<V12ChangelogTable
  added={[
    {name:"paddingCompact",note:""},
  ]}
  changed={[
    {oldName:"background",newName:"backgroundColor",note:""},
    {oldName:"inverseBackground",newName:"inverseBackgroundColor",note:""},
  ]}
/>

```

#### Modal Header

```js
---
type: embed
---
<V12ChangelogTable
  added={[
    {name:"borderWith",note:""},
  ]}
  changed={[
    {oldName:"background",newName:"backgroundColor",note:""},
    {oldName:"inverseBackground",newName:"inverseBackgroundColor",note:""},
  ]}
/>

```

### NumberInput

`error` or `success` messages are no longer displayed when the component is `readOnly` or `disabled`.

`newError` message type is now deprecated. Both `newError` and the original `error` type now behave identically (using the new implementation that was previously exclusive to `newError`).

```js
---
type: embed
---
<V12ChangelogTable
  removed={[
    {name:"padding",note:""},
    {name:"borderStyle",note:""},
    {name:"errorOutlineColor",note:""},
    {name:"focusOutlineWidth",note:""},
    {name:"focusOutlineStyle",note:""},
    {name:"focusOutlineColor",note:""},
    {name:"requiredInvalidColor",note:""},
    {name:"arrowsColor",note:""},
    {name:"arrowsActiveBoxShadow",note:""}
  ]}
  changed={[
    {oldName:"mediumFontSize",newName:"fontSizeMd",note:""},
    {oldName:"largeFontSize",newName:"fontSizeLg",note:""},
    {oldName:"mediumHeight",newName:"heightMd",note:""},
    {oldName:"largeHeight",newName:"heightLg",note:""},
    {oldName:"color",newName:"textColor",note:""},
    {oldName:"background",newName:"backgroundColor",note:""},
    {oldName:"arrowsHoverBackgroundColor",newName:"arrowsBackgroundHoverColor",note:""}
  ]}
/>

```

### NutritionFacts

```js
---
type: embed
---
<V12ChangelogTable
  changed={[
    {oldName:"cardBorderRadius",newName:"borderRadius",note:""}
  ]}
/>

```

### Options

```js
---
type: embed
---
<V12ChangelogTable
  removed={[
    {name:"nestedLabelPadding",note:"split into nestedLabelPaddingVertical and nestedLabelPaddingHorizontal"}
  ]}
/>

```

#### Options.Item

```js
---
type: embed
---
<V12ChangelogTable
  removed={[
    {name:"padding",note:"split into paddingVertical and paddingHorizontal"},
  ]}
/>

```

#### Options.Separator

```js
---
type: embed
---
<V12ChangelogTable
  removed={[
    {name:"margin",note:"split into marginVertical and marginHorizontal"}
  ]}
/>

```

### Pagination

- Previously deprecated `_root` prop has been removed. Use `ref` instead.

### Pill

#### Deprecated color prop values

The following `color` prop values have been **removed**:

- `'danger'` - use `'error'` instead
- `'alert'` - use `'info'` instead

```js
---
type: embed
---
<V12ChangelogTable
  added={[
    {name:"fontFamily",note:""},
    {name:"baseTextColor",note:"split from primaryColor"},
    {name:"baseBorderColor",note:"split from primaryColor"},
    {name:"successTextColor",note:"split from successColor"},
    {name:"successBorderColor",note:"split from successColor"},
    {name:"infoTextColor",note:"split from infoColor"},
    {name:"infoBorderColor",note:"split from infoColor"},
    {name:"warningTextColor",note:"split from warningColor"},
    {name:"warningBorderColor",note:"split from warningColor"},
    {name:"errorTextColor",note:"split from dangerColor"},
    {name:"errorBorderColor",note:"split from dangerColor"}
  ]}
  removed={[
    {name:"primaryColor",note:"split into baseTextColor and baseBorderColor"},
    {name:"successColor",note:"split into successTextColor and successBorderColor"},
    {name:"infoColor",note:"split into infoTextColor and infoBorderColor"},
    {name:"warningColor",note:"split into warningTextColor and warningBorderColor"},
    {name:"dangerColor",note:"replaced with errorTextColor and errorBorderColor"},
    {name:"alertColor",note:"use info* variables instead"}
  ]}
  changed={[
    {oldName:"padding",newName:"paddingHorizontal",note:"now only controls horizontal padding"},
    {oldName:"background",newName:"backgroundColor",note:""}
  ]}
/>

```

### ProgressBar

```js
---
type: embed
---
<V12ChangelogTable
  added={[
    {name:"borderColor",note:"full border color for light and dark themes"},
    {name:"borderColorInverse",note:"full border color for light and dark themes"}
  ]}
  removed={[
    {name:"meterBorderColorInverse",note:"unused token"},
    {name:"meterBorderWidthInverse",note:"unused token"},
  ]}
/>

```

### RadioInput

- Setting `readonly` does not set the low level `<input>` to disabled, but to `readonly`. This also means that the input is still focusable when `readonly`
- Its DOM structure has been significantly simplified

```js
---
type: embed
---
<V12ChangelogTable
  added={[
    {name:"backgroundHoverColor",note:""},
    {name:"backgroundReadonlyColor",note:""},
    {name:"backgroundDisabledColor",note:""},
    {name:"borderReadonlyColor",note:""},
    {name:"borderDisabledColor",note:""},
    {name:"borderSelectedColor",note:""},
    {name:"labelHoverColor",note:""},
    {name:"labelDisabledColor",note:""},
    {name:"labelReadonlyColor",note:""},
    {name:"lineHeightSm",note:"replaces the single labelLineHeight token"},
    {name:"lineHeightMd",note:"replaces the single labelLineHeight token"},
    {name:"lineHeightLg",note:"replaces the single labelLineHeight token"},
    {name:"controlVerticalMargin",note:""},
  ]}
  removed={[
    {name:"focusBorderColor",note:"focus outline is now controlled via sharedTokens"},
    {name:"focusBorderWidth",note:"focus outline is now controlled via sharedTokens"},
    {name:"focusBorderStyle",note:"focus outline is now controlled via sharedTokens"},
    {name:"labelLineHeight",note:"split into size-specific lineHeightSm, lineHeightMd, lineHeightLg"},
    {name:"controlSize",note:"unused token"},
  ]}
  changed={[
    {oldName:"background",newName:"backgroundColor",note:""},
    {oldName:"hoverBorderColor",newName:"borderHoverColor",note:""},
    {oldName:"labelColor",newName:"labelBaseColor",note:""},
    {oldName:"labelFontFamily",newName:"fontFamily",note:""},
    {oldName:"labelFontWeight",newName:"fontWeight",note:""},
    {oldName:"simpleFacadeMarginEnd",newName:"gap",note:""},
    {oldName:"simpleFacadeSmallSize",newName:"controlSizeSm",note:""},
    {oldName:"simpleFacadeMediumSize",newName:"controlSizeMd",note:""},
    {oldName:"simpleFacadeLargeSize",newName:"controlSizeLg",note:""},
    {oldName:"simpleCheckedInsetSmall",newName:"checkedInsetSm",note:""},
    {oldName:"simpleCheckedInsetMedium",newName:"checkedInsetMd",note:""},
    {oldName:"simpleCheckedInsetLarge",newName:"checkedInsetLg",note:""},
    {oldName:"simpleFontSizeSmall",newName:"fontSizeSm",note:""},
    {oldName:"simpleFontSizeMedium",newName:"fontSizeMd",note:""},
    {oldName:"simpleFontSizeLarge",newName:"fontSizeLg",note:""},
    {oldName:"toggleShadow",newName:"toggleShadow",note:"now an object ({ 0: {…}, 1: {…} }) instead of a CSS string"}
  ]}
/>
```

### RadioInputGroup

`error` or `success` messages are no longer displayed when the component is `readOnly` or `disabled`.

`newError` message type is now deprecated. Both `newError` and the original `error` type now behave identically (using the new implementation that was previously exclusive to `newError`).

```js
---
type: embed
---
<V12ChangelogTable
  removed={[
    {name:"invalidAsteriskColor",note:""}
  ]}
/>

```

### RangeInput

- `thumbVariant` prop has been removed. The component now always renders the previously-`accessible` thumb (better color contrast, border, and inset focus ring).

```js
---
type: embed
---
<V12ChangelogTable
  removed={[
    {name:"handleFocusRingSize",note:"style uses sharedTokens.focusOutline.width token"},
    {name:"handleFocusRingColor",note:"style uses sharedTokens.focusOutline.onColor token"},
    {name:"handleFocusOutlineColor",note:"only used by the removed deprecated thumb variant"},
    {name:"handleFocusOutlineWidth",note:"only used by the removed deprecated thumb variant"},
    {name:"handleShadowColor",note:"only used by the removed deprecated thumb variant"},
    {name:"valueColor",note:"unused token"}
  ]}
  changed={[
    {oldName:"handleShadow",newName:"boxShadow",note:"now an object ({ 0: {…}, 1: {…} }) instead of a CSS string"},
    {oldName:"valueSmallPadding",newName:"valueSmallPadding",note:"now only sets horizontal padding of the value"},
    {oldName:"valueMediumPadding",newName:"valueMediumPadding",note:"now only sets horizontal padding of the value"},
    {oldName:"valueLargePadding",newName:"valueLargePadding",note:"now only sets horizontal padding of the value"}
  ]}
/>

```

### Rating

```js
---
type: embed
---
<V12ChangelogTable
  removed={[
    {name:"smallIconFontSize",note:""},
    {name:"mediumIconFontSize",note:""},
    {name:"largeIconFontSize",note:""}
  ]}
/>

```

### SideNavBar

```js
---
type: embed
---
<V12ChangelogTable
  added={[
    {name:"margin",note:""},
    {name:"minimizedMargin",note:""},
    {name:"contentMargin",note:""},
    {name:"contentGap",note:""},
    {name:"boxShadow",note:""},
    {name:"borderRadius",note:""},
    {name:"minimizedBorderRadius",note:""},

  ]}
  removed={[
    {name:"focusOutlineInnerWidth",note:"unused token"},
    {name:"focusOutlineOuterWidth",note:"unused token"},
    {name:"focusOutlineInnerColor",note:"unused token"},
    {name:"focusOutlineOuterColor",note:"unused token"},
    {name:"marginBottom",note:"unused token"},
  ]}
/>

```

#### SideNavBarItem

```js
---
type: embed
---
<V12ChangelogTable
  added={[
    {name:"borderRadius",note:""},
    {name:"iconWrapperHeight",note:""},
  ]}
  removed={[
    {name:"iconColor",note:""},
    {name:"iconSize",note:""},
    {name:"selectedIconColor",note:""},

  ]}
  changed={[
    {oldName:"innerFocusOutline",newName:"innerFocusOutlineColor",note:""},
    {oldName:"outerFocusOutline",newName:"outerFocusOutlineColor",note:""},
    {oldName:"selectedInnerFocusOutline",newName:"selectedInnerFocusOutlineColor",note:""},
    {oldName:"selectedOuterFocusOutline",newName:"selectedOuterFocusOutlineColor",note:""},
  ]}
/>

```

### SimpleSelect

- Previously deprecated `_select` prop has been removed. Use `ref` instead.

### SourceCodeEditor

```js
---
type: embed
---
<V12ChangelogTable
  removed={[
    {name:"focusBorderColor",note:"now uses sharedTokens.focusOutline.infoColor"}
  ]}
/>

```

### Spinner

- `as` prop has been removed, `Spinner` will always render as a `<div>` element.
- `elementRef` prop has been removed, use the `ref` prop instead.

```js
---
type: embed
---
<V12ChangelogTable
  removed={[
    {name:"xSmallSize",note:"`xSmallSize` has been removed; use `containerSizeXs` (outer container) and `spinnerSizeXs` (the circle)."},
    {name:"smallSize",note:"`smallSize` has been removed; use `containerSizeSm` (outer container) and `spinnerSizeSm` (the circle)."},
    {name:"mediumSize",note:"`mediumSize` has been removed; use `containerSizeMd` (outer container) and `spinnerSizeMd` (the circle)."},
    {name:"largeSize",note:"`largeSize` has been removed; use `containerSizeLg` (outer container) and `spinnerSizeLg` (the circle)."}
  ]}
  changed={[
    {oldName:"xSmallBorderWidth",newName:"strokeWidthXs",note:""},
    {oldName:"smallBorderWidth",newName:"strokeWidthSm",note:""},
    {oldName:"mediumBorderWidth",newName:"strokeWidthMd",note:""},
    {oldName:"largeBorderWidth",newName:"strokeWidthLg",note:""}
  ]}
/>

```

### Table

#### Table.Cell

```js
---
type: embed
---
<V12ChangelogTable
  added={[
    {name:"paddingVertical",note:"split from padding"},
    {name:"paddingHorizontal",note:"split from padding"}
  ]}
  removed={[
    {name:"padding",note:"split into paddingVertical and paddingHorizontal"},
    {name:"borderColor",note:"unused token"}
  ]}
/>

```

#### Table.ColHeader

```js
---
type: embed
---
<V12ChangelogTable
  added={[
    {name:"paddingVertical",note:"split from padding"},
    {name:"paddingHorizontal",note:"split from padding"}
  ]}
  removed={[
    {name:"padding",note:"split into paddingVertical and paddingHorizontal"},
    {name:"focusOutlineColor",note:""},
    {name:"focusOutlineStyle",note:""},
    {name:"focusOutlineWidth",note:""},
    {name:"sortedIconColor",note:""},
    {name:"unSortedIconColor",note:""},
    {name:"borderColor",note:"unused token"}
  ]}
/>

```

#### Table.Row

```js
---
type: embed
---
<V12ChangelogTable
  added={[
    {name:"paddingVertical",note:"split from padding"},
    {name:"paddingHorizontal",note:"split from padding"}
  ]}
  removed={[
    {name:"padding",note:"split into paddingVertical and paddingHorizontal"}
  ]}
/>

```

#### Table.RowHeader

```js
---
type: embed
---
<V12ChangelogTable
  added={[
    {name:"paddingVertical",note:"split from padding"},
    {name:"paddingHorizontal",note:"split from padding"}
  ]}
  removed={[
    {name:"padding",note:"split into paddingVertical and paddingHorizontal"}
  ]}
/>

```

### Tabs

#### Tabs.Panel

```js
---
type: embed
---
<V12ChangelogTable
  removed={[
    {name:"focusOutlineColor",note:"style uses sharedTokens.focusOutline.infoColor"},
    {name:"borderStyle",note:""}
  ]}
  changed={[
    {oldName:"color",newName:"textColor",note:""}
  ]}
/>

```

#### Tabs.Tab

```js
---
type: embed
---
<V12ChangelogTable
  changed={[
    {oldName:"defaultColor",newName:"defaultTextColor",note:""},
    {oldName:"secondaryColor",newName:"secondaryTextColor",note:""}
  ]}
/>

```

### Tag

- Previously deprecated `title` prop has been removed.
- The `inline` variant has been removed along with the `variant` prop.

```js
---
type: embed
---
<V12ChangelogTable
  removed={[
    {name:"defaultIconColor",note:""},
    {name:"defaultIconHoverColor",note:""},
    {name:"focusOutlineColor",note:""},
    {name:"focusOutlineStyle",note:""},
    {name:"focusOutlineWidth",note:""},
    {name:"padding",note:"paddingHorizontal replaces padding for horizontal padding control"},
    {name:"paddingSmall",note:"paddingHorizontalSmall replaces paddingSmall for horizontal padding control"}
  ]}
/>

```

### Text

- The default `color` prop value has been changed from `undefined` (inherit) to `primary` meaning if you don't set any value, it will have the `primary` color instead of the inherited color.
- Added three new colors: `primary-on` and `secondary-on`, these are used for colored surfaces; `inherit` inherits the color from its ancestor.
- `alert` color has been removed. Please use `primary` instead.
- Some prop values have been deprecated, see [Text](/Text) for more details.

```js
---
type: embed
---
<V12ChangelogTable
  removed={[
    {name:"alertColor",note:""}
  ]}
  changed={[
    {oldName:"primaryColor",newName:"baseColor",note:""},
    {oldName:"secondaryColor",newName:"mutedColor",note:""},
    {oldName:"primaryInverseColor",newName:"inverseColor",note:""},
    {oldName:"secondaryInverseColor",newName:"inverseColor",note:""},
    {oldName:"brandColor",newName:"primaryColor",note:"primaryColor now holds the brand color"},
    {oldName:"dangerColor",newName:"errorColor",note:""},
    {oldName:"weightImportant",newName:"fontWeightImportant",note:""},
    {oldName:"weightRegular",newName:"fontWeightRegular",note:""}
  ]}
/>

```

### TextArea

`error` or `success` messages are no longer displayed when the component is `readOnly` or `disabled`.

```js
---
type: embed
---
<V12ChangelogTable
  removed={[
    {name:"requiredInvalidColor",note:""},
    {name:"borderStyle",note:""},
    {name:"borderTopColor",note:""},
    {name:"borderBottomColor",note:""},
    {name:"borderLeftColor",note:""},
    {name:"borderRightColor",note:""},
    {name:"focusOutlineWidth",note:""},
    {name:"focusOutlineStyle",note:""},
    {name:"focusOutlineColor",note:""}
  ]}
  changed={[
    {oldName:"smallFontSize",newName:"fontSizeSm",note:""},
    {oldName:"mediumFontSize",newName:"fontSizeMd",note:""},
    {oldName:"largeFontSize",newName:"fontSizeLg",note:""},
    {oldName:"color",newName:"textColor",note:""},
    {oldName:"background",newName:"backgroundColor",note:""}
  ]}
/>

```

### TextInput

`error` or `success` messages are no longer displayed when the component is `readOnly` or `disabled`.

`newError` message type is now deprecated. Both `newError` and the original `error` type now behave identically (using the new implementation that was previously exclusive to `newError`).

```js
---
type: embed
---
<V12ChangelogTable
  removed={[
    {name:"padding",note:""},
    {name:"borderStyle",note:""},
    {name:"errorOutlineColor",note:"unused token"},
    {name:"focusOutlineWidth",note:""},
    {name:"focusOutlineStyle",note:""},
    {name:"focusOutlineColor",note:""},
    {name:"requiredInvalidColor",note:""}
  ]}
  changed={[
    {oldName:"smallFontSize",newName:"fontSizeSm",note:""},
    {oldName:"mediumFontSize",newName:"fontSizeMd",note:""},
    {oldName:"largeFontSize",newName:"fontSizeLg",note:""},
    {oldName:"smallHeight",newName:"heightSm",note:""},
    {oldName:"mediumHeight",newName:"heightMd",note:""},
    {oldName:"largeHeight",newName:"heightLg",note:""},
    {oldName:"color",newName:"textColor",note:""},
    {oldName:"background",newName:"backgroundColor",note:""}
  ]}
/>

```

### TimeSelect

- Previously deprecated `_select` prop has been removed. Use `ref` instead.

### ToggleDetails

```js
---
type: embed
---
<V12ChangelogTable
  removed={[
    {name:"toggleFocusBorderColor",note:""}
  ]}
  changed={[
    {oldName:"smallIconSize",newName:"contentPaddingSmall",note:"icon is now self-sized; only controls content padding"},
    {oldName:"mediumIconSize",newName:"contentPaddingMedium",note:"icon is now self-sized; only controls content padding"},
    {oldName:"largeIconSize",newName:"contentPaddingLarge",note:"icon is now self-sized; only controls content padding"}
  ]}
/>

```

### TopNavBar

#### TopNavBar.Brand

The deprecated `renderName` and `nameBackground` props have been removed. Please remove them from your code.

#### TopNavBar.Layout

- `hideActionsUserSeparator` prop has been removed.

### Tray

```js
---
type: embed
---
<V12ChangelogTable
  removed={[
    {name:"borderStyle",note:""},
    {name:"position",note:""}
  ]}
  changed={[
    {oldName:"background",newName:"backgroundColor",note:""},
    {oldName:"xSmallWidth",newName:"widthXs",note:""},
    {oldName:"smallWidth",newName:"widthSm",note:""},
    {oldName:"regularWidth",newName:"widthMd",note:""},
    {oldName:"mediumWidth",newName:"widthLg",note:""},
    {oldName:"largeWidth",newName:"widthXl",note:""},
    {oldName:"boxShadow",newName:"boxShadow",note:"now an object ({ 0: {…}, 1: {…} }) instead of a CSS string"}
  ]}
/>

```

### TreeBrowser

- Previously deprecated `_root` prop has been removed. Use `ref` instead.

#### Icon system migration

TreeBrowser now uses Lucide icons instead of the legacy icon system:

- Default `collectionIcon` changed from `IconFolderLine` to `FolderClosedInstUIIcon`
- Default `collectionIconExpanded` changed from `IconFolderLine` to `FolderClosedInstUIIcon`
- Default `itemIcon` changed from `IconDocumentLine` to `FileTextInstUIIcon`

#### Theme variable changes

```js
---
type: embed
---
<V12ChangelogTable
  removed={[
    {name:"focusOutlineWidth",note:"handled by sharedTokens"},
    {name:"focusOutlineStyle",note:"handled by sharedTokens"},
    {name:"focusOutlineColor",note:"handled by sharedTokens"}
  ]}
/>
```

**TreeButton:**

```js
---
type: embed
---
<V12ChangelogTable
  removed={[
    {name:"focusOutlineWidth",note:"handled by sharedTokens"},
    {name:"focusOutlineStyle",note:"handled by sharedTokens"},
    {name:"focusOutlineColor",note:"handled by sharedTokens"},
    {name:"selectedOutlineWidth",note:"unused token"},
    {name:"iconColor",note:""},
    {name:"iconsMarginRight",note:"unused token"}
  ]}
/>

```

### TruncateText

- Previously deprecated `_ref` prop has been removed. Use `ref` instead.

### View

- Previously deprecated `_element` prop has been removed. Use `ref` instead.
- Previously deprecated `focusRingBorderRadius` prop has been removed. Use the `borderRadius` prop instead.

```js
---
type: embed
---
<V12ChangelogTable
  removed={[
    {name:"arrowSize",note:"unused token"},
    {name:"marginXxxSmall",note:"Use sharedTokens.spacing"},
    {name:"marginXxSmall",note:"Use sharedTokens.spacing"},
    {name:"marginXSmall",note:"Use sharedTokens.spacing"},
    {name:"marginSmall",note:"Use sharedTokens.spacing"},
    {name:"marginMedium",note:"Use sharedTokens.spacing"},
    {name:"marginLarge",note:"Use sharedTokens.spacing"},
    {name:"marginXLarge",note:"Use sharedTokens.spacing"},
    {name:"marginXxLarge",note:"Use sharedTokens.spacing"},
    {name:"paddingXxxSmall",note:"Use sharedTokens.spacing"},
    {name:"paddingXxSmall",note:"Use sharedTokens.spacing"},
    {name:"paddingXSmall",note:"Use sharedTokens.spacing"},
    {name:"paddingSmall",note:"Use sharedTokens.spacing"},
    {name:"paddingMedium",note:"Use sharedTokens.spacing"},
    {name:"paddingLarge",note:"Use sharedTokens.spacing"},
    {name:"paddingXLarge",note:"Use sharedTokens.spacing"},
    {name:"paddingXxLarge",note:"Use sharedTokens.spacing"},
    {name:"shadowDepth1",note:"unused token"},
    {name:"shadowDepth2",note:"unused token"},
    {name:"shadowDepth3",note:"unused token"},
    {name:"shadowResting",note:"Use sharedTokens.boxShadow.elevation*"},
    {name:"shadowAbove",note:"Use sharedTokens.boxShadow.elevation*"},
    {name:"shadowTopmost",note:"Use sharedTokens.boxShadow.elevation*"},
    {name:"borderRadiusSmall",note:"Use sharedTokens.radius*"},
    {name:"borderRadiusMedium",note:"Use sharedTokens.radius*"},
    {name:"borderRadiusLarge",note:"Use sharedTokens.radius*"},
    {name:"borderWidthSmall",note:"Use sharedTokens.width*"},
    {name:"borderWidthMedium",note:"Use sharedTokens.width*"},
    {name:"borderWidthLarge",note:"Use sharedTokens.width*"},
    {name:"focusOutlineStyle",note:"focus outline is now controlled via sharedTokens.focusOutline"},
    {name:"focusOutlineWidth",note:"focus outline is now controlled via sharedTokens.focusOutline"},
    {name:"focusOutlineOffset",note:"focus outline is now controlled via sharedTokens.focusOutline"},
    {name:"focusOutlineInset",note:"focus outline is now controlled via sharedTokens.focusOutline"},
    {name:"focusColorInfo",note:"focus outline is now controlled via sharedTokens.focusOutline"},
    {name:"focusColorDanger",note:"focus outline is now controlled via sharedTokens.focusOutline"},
    {name:"focusColorSuccess",note:"focus outline is now controlled via sharedTokens.focusOutline"},
    {name:"focusColorInverse",note:"focus outline is now controlled via sharedTokens.focusOutline"}
  ]}
/>

```
