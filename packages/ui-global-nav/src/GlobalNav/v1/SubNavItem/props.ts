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

import type { MouseEvent } from 'react'

import type { ComponentStyle } from '@instructure/emotion'

import type { GlobalNavAccountItem, GlobalNavSubNavItem } from '../props.js'

type SubNavItemProps = {
  /**
   * The data of the item.
   */
  item: GlobalNavSubNavItem & Pick<GlobalNavAccountItem, 'icon'>
  /**
   * Whether the item is the log out button of the account panel, which has its own text color.
   */
  logout?: boolean
  /**
   * Called with the link or button element of the item.
   */
  elementRef?: (element: HTMLElement | null) => void
  /**
   * Called when the user activates an item with a `subNav`, after `item.onClick`.
   */
  onDrillIn?: (
    event: MouseEvent<HTMLElement>,
    item: GlobalNavSubNavItem
  ) => void
}

type SubNavItemStyle = ComponentStyle<
  'item' | 'icon' | 'label' | 'endIcon' | 'chevron'
>

export type { SubNavItemProps, SubNavItemStyle }
