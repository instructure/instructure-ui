/*
 * The MIT License (MIT)
 *
 * Copyright (c) 2015 - present Instructure, Inc.
 *
 * Permission is hereby granted, free of charge, to any person obtaining a copy
 * of this software and associated documentation files (the "Software"), to deal
 * in the Software without restriction, including without limitation the rights
 * to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
 * copies of the Software, and to permit persons to whom the Software is
 * furnished to do so, subject to the following conditions:
 *
 * The above copyright notice and this permission notice shall be included in all
 * copies or substantial portions of the Software.
 *
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 * FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 * LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
 * OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
 * SOFTWARE.
 */

import type {
  AnchorHTMLAttributes,
  ChangeEvent,
  MouseEvent,
  SyntheticEvent
} from 'react'

import type { ComponentStyle, NewThemeOverrideProp } from '@instructure/emotion'
import type { OtherHTMLAttributes, Renderable } from '@instructure/shared-types'
import type { NewComponentTypes } from '@instructure/ui-themes'

type GlobalNavCountLabel = string | ((count: number) => string)

type GlobalNavElementProps = Pick<
  AnchorHTMLAttributes<HTMLElement>,
  'id' | 'className' | 'target' | 'rel'
> & {
  // object literals typed as HTML attributes reject data-* keys without this
  [key: `data-${string}`]: string | number | boolean | undefined
}

type GlobalNavSubNavItem = {
  /**
   * Identifies the item in `openSubNav` and is its React key, but isn't rendered to the DOM.
   */
  itemID: string
  /**
   * The visible text and accessible name of the item.
   */
  label: string
  /**
   * The URL of the page, ignored for items with a `subNav`.
   */
  href?: string
  /**
   * Called when the user activates the item, also when it opens a deeper level.
   */
  onClick?: (event: MouseEvent<HTMLElement>) => void
  /**
   * Whether the item is the current page, which sets `aria-current="page"`.
   */
  current?: boolean
  /**
   * The deeper level that the item opens as a disclosure button.
   */
  // GlobalNav doesn't tell the app when the user leaves a deeper level, so the app couldn't clear its search
  subNav?: GlobalNavSubNav & { search?: never }
  /**
   * An optional trailing icon or status indicator, for example a hidden-from-students icon.
   */
  endIcon?: Renderable
  /**
   * Accessible label and hover tooltip text for `endIcon`.
   */
  endIconLabel?: string
  /**
   * HTML attributes for the item's link or button: `id`, `className`, `target`, `rel` and `data-*`.
   */
  elementProps?: GlobalNavElementProps
}

type GlobalNavMainNavItem = Omit<
  GlobalNavSubNavItem,
  'subNav' | 'endIcon' | 'endIconLabel'
> & {
  /**
   * The SubNav panel that the rail item opens.
   */
  subNav?: GlobalNavSubNav
  /**
   * The icon of the rail item.
   */
  icon: Renderable
  /**
   * The number in the badge, which is hidden when it is 0 or missing.
   */
  badgeCount?: number
  /**
   * Screen reader text of the badge.
   */
  badgeLabel?: GlobalNavCountLabel
}

type GlobalNavAccountItem = Omit<GlobalNavSubNavItem, 'subNav'> & {
  /**
   * The icon before the label.
   */
  icon?: Renderable
}

type GlobalNavSubNavStatus =
  | {
      type: 'loading'
      /**
       * The text under the spinner, also read by screen readers.
       */
      label: string
      /**
       * Read by screen readers when the app removes the loading status.
       */
      loadedLabel?: string
    }
  | {
      type: 'error'
      title: string
      message?: string
      retry?: {
        label: string
        onClick: (event: MouseEvent<HTMLElement>) => void
      }
    }

type GlobalNavSubNavSearch = {
  /**
   * The accessible name of the search field, for example "Search courses".
   */
  label: string
  /**
   * The text in the empty field.
   */
  placeholder?: string
  /**
   * The text in the field.
   */
  value: string
  /**
   * Called when the user types.
   */
  onChange: (event: ChangeEvent<HTMLInputElement>, value: string) => void
  /**
   * Read by screen readers when the user stops typing, for example "3 courses found".
   */
  resultsLabel?: string
}

type GlobalNavSubNavCommon = {
  /**
   * The heading of the panel.
   */
  title: string
  /**
   * A loading or error screen in place of `items` or `renderContent`, for content that the app loads.
   */
  status?: GlobalNavSubNavStatus
  /**
   * Content under the scrolling area that stays visible, for example a link to all items or pagination.
   */
  renderFooter?: Renderable
}

type GlobalNavSubNavWithItems = GlobalNavSubNavCommon & {
  /**
   * The links of the panel, and buttons that open a deeper level.
   */
  items?: GlobalNavSubNavItem[]
  /**
   * A search field above the items for long lists, which the app filters.
   */
  search?: GlobalNavSubNavSearch
  /**
   * Content in the scrolling area after the items, for example a button that shows more items.
   */
  renderAfterItems?: Renderable
  renderContent?: never
}

type GlobalNavSubNavWithContent = GlobalNavSubNavCommon & {
  /**
   * Any content in place of `items`, inside the panel frame.
   */
  renderContent: Renderable
  items?: never
  search?: never
  renderAfterItems?: never
}

// a SubNav shows either items or custom content, never both
type GlobalNavSubNav = GlobalNavSubNavWithItems | GlobalNavSubNavWithContent

type GlobalNavLogo = {
  /**
   * The URL of the logo image.
   */
  src?: string
  /**
   * The name of the institution or product, shown next to the image or used as the alternative text of a wordmark.
   */
  name: string
  /**
   * Whether to show `name` as text. Set it to `false` when `src` is a wide logo that already shows the name, for example a product wordmark. Defaults to `true`.
   */
  showName?: boolean
  /**
   * The URL that the logo links to.
   */
  href?: string
}

type GlobalNavToggle = {
  /**
   * Identifies the toggle and is its React key.
   */
  itemID: string
  /**
   * The icon before the label.
   */
  icon?: Renderable
  /**
   * The visible text and accessible name of the toggle.
   */
  label: string
  /**
   * Whether the toggle is on.
   */
  checked: boolean
  /**
   * Whether the toggle can't be switched, which keeps it visible but greyed out.
   */
  disabled?: boolean
  /**
   * Called when the user switches the toggle, with the new `checked` value.
   */
  onChange: (event: ChangeEvent<HTMLInputElement>, checked: boolean) => void
}

type GlobalNavAccountOption = {
  /**
   * Identifies the account and is its React key.
   */
  itemID: string
  /**
   * The visible text and accessible name of the account in the menu.
   */
  label: string
  /**
   * The URL of the avatar of the account.
   */
  avatarSrc?: string
  /**
   * The URL that switches to the account.
   */
  href?: string
  /**
   * Called when the user picks the account.
   */
  onClick?: (event: MouseEvent<HTMLElement>) => void
}

type GlobalNavAccount = {
  /**
   * Identifies the account panel in `openSubNav`.
   */
  itemID: string
  /**
   * The heading of the account panel.
   */
  label: string
  /**
   * The user's name, shown on the rail item and in the panel.
   */
  name: string
  /**
   * The URL of the user's avatar.
   */
  avatarSrc?: string
  /**
   * The text of the role pill.
   */
  userType?: string
  /**
   * The name of the user's institution.
   */
  institution?: string
  /**
   * Whether the current page belongs to the account, for example the profile.
   */
  current?: boolean
  /**
   * The number in the badge of the rail item, which is hidden when it is 0 or missing.
   */
  badgeCount?: number
  /**
   * Screen reader text of the badge.
   */
  badgeLabel?: GlobalNavCountLabel
  /**
   * A reminder to verify the account, shown as a badge on the avatar and a link under the institution.
   */
  verification?: {
    badgeLabel: string
    linkLabel: string
    href?: string
    onClick?: (event: MouseEvent<HTMLElement>) => void
  }
  /**
   * The other accounts of the user, which the button next to the name lists in a menu.
   */
  switcher?: {
    label: string
    accounts: GlobalNavAccountOption[]
  }
  /**
   * Any content above `items`, for content that can't be account items.
   */
  renderContent?: Renderable
  /**
   * The links of the panel.
   */
  items?: GlobalNavAccountItem[]
  /**
   * A section of toggles with a heading, for example user interface settings.
   */
  toggles?: {
    label: string
    items: GlobalNavToggle[]
  }
  /**
   * The log out button at the end of the panel.
   */
  logout?: {
    label: string
    href?: string
    onClick?: (event: MouseEvent<HTMLElement>) => void
  }
  /**
   * HTML attributes for the account item's button: `id`, `className` and `data-*`.
   */
  elementProps?: Pick<
    GlobalNavElementProps,
    'id' | 'className' | `data-${string}`
  >
}

type GlobalNavOwnProps = {
  /**
   * Accessible name of the navigation landmark, read by screen readers.
   */
  label: string
  /**
   * Whether the rail is collapsed, a state that the app updates in `onCollapse`.
   */
  collapsed: boolean
  /**
   * Called when the user clicks the collapse button, with the new `collapsed` value.
   */
  onCollapse: (event: SyntheticEvent, collapsed: boolean) => void
  /**
   * Screen reader text of the collapse button when the rail is expanded.
   */
  collapseLabel: string
  /**
   * Screen reader text of the collapse button when the rail is collapsed.
   */
  expandLabel: string
  /**
   * Screen reader text of the back button in a deeper SubNav level, from the title of the level it returns to.
   */
  backLabel: (parentTitle: string) => string
  /**
   * Screen reader text of the button that closes a SubNav.
   */
  closeSubNavLabel: string
  /**
   * Screen reader text of the handle that collapses the current page's SubNav to the strip, `closeSubNavLabel` if not set.
   */
  collapseSubNavLabel?: string
  /**
   * Screen reader text of the button that opens the SubNav of the current page again.
   */
  expandSubNavLabel: string
  /**
   * The `itemID` of the item or account whose SubNav is open, or `undefined` when none is open.
   */
  openSubNav?: string
  /**
   * Called when the user opens or closes a SubNav, with the `itemID` of the item or `undefined`.
   */
  onSubNavChange?: (event: SyntheticEvent, itemID: string | undefined) => void
  /**
   * Called when the user opens the SubNav of a rail item or the account, and earlier when the pointer or focus stays on the item for 200 ms or the user touches it, so the app can load the content.
   */
  onRequestSubNavContent?: (event: SyntheticEvent, itemID: string) => void
  /**
   * The rail items, top to bottom.
   */
  items: GlobalNavMainNavItem[]
  /**
   * The institution logo at the top of the rail.
   */
  logo: GlobalNavLogo
  /**
   * The account item of the rail and its panel.
   */
  account?: GlobalNavAccount
}

type PropKeys = keyof GlobalNavOwnProps

type AllowedPropKeys = Readonly<Array<PropKeys>>

type GlobalNavProps = GlobalNavOwnProps &
  NewThemeOverrideProp<ReturnType<NewComponentTypes['GlobalNav']>> &
  OtherHTMLAttributes<GlobalNavOwnProps>

type GlobalNavStyle = ComponentStyle<'globalNav' | 'rail'>

type MainNavStyle = ComponentStyle<
  'mainNav' | 'header' | 'items' | 'divider' | 'account'
>

const allowedProps: AllowedPropKeys = [
  'label',
  'collapsed',
  'onCollapse',
  'collapseLabel',
  'expandLabel',
  'backLabel',
  'closeSubNavLabel',
  'collapseSubNavLabel',
  'expandSubNavLabel',
  'openSubNav',
  'onSubNavChange',
  'onRequestSubNavContent',
  'items',
  'logo',
  'account'
]

export type {
  GlobalNavProps,
  GlobalNavStyle,
  MainNavStyle,
  GlobalNavMainNavItem,
  GlobalNavSubNav,
  GlobalNavSubNavItem,
  GlobalNavSubNavStatus,
  GlobalNavSubNavSearch,
  GlobalNavLogo,
  GlobalNavAccount,
  GlobalNavAccountItem,
  GlobalNavAccountOption,
  GlobalNavToggle,
  GlobalNavCountLabel,
  GlobalNavElementProps
}
export { allowedProps }
