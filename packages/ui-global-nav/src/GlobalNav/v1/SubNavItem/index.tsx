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

import { useStyleNew } from '@instructure/emotion'
import { ScreenReaderContent } from '@instructure/ui-a11y-content'
import {
  ChevronRightInstUIIcon,
  renderIconWithProps
} from '@instructure/ui-icons'
import { Tooltip } from '@instructure/ui-tooltip/latest'

import { getItemElementProps } from '../utils/getItemElementProps.js'
import type { SubNavItemProps } from './props.js'
import generateStyle from './styles.js'

/**
---
private: true
id: GlobalNav.SubNavItem
---
**/
const SubNavItem = (props: SubNavItemProps) => {
  const { item, logout = false, elementRef, onDrillIn } = props

  const styles = useStyleNew({
    generateStyle,
    params: { current: !!item.current, logout },
    componentId: 'SubNavItem'
  })

  const { isLink, props: elementProps } = getItemElementProps(
    item,
    item.subNav ? (event) => onDrillIn?.(event, item) : undefined
  )

  const endIcon = item.endIcon && (
    <span css={styles?.endIcon} aria-hidden="true">
      {renderIconWithProps(item.endIcon, 'sm', undefined)}
    </span>
  )

  const content = (
    <>
      {item.icon && (
        <span css={styles?.icon}>
          {/* the design gives Log out the 20px icon of the toggles */}
          {renderIconWithProps(item.icon, logout ? 'md' : 'sm', undefined)}
        </span>
      )}
      <span css={styles?.label}>{item.label}</span>
      {endIcon &&
        (item.endIconLabel ? (
          <>
            <ScreenReaderContent>{item.endIconLabel}</ScreenReaderContent>
            <Tooltip renderTip={item.endIconLabel} placement="end">
              {endIcon}
            </Tooltip>
          </>
        ) : (
          endIcon
        ))}
      {item.subNav && (
        <span css={styles?.chevron}>
          <ChevronRightInstUIIcon size="md" />
        </span>
      )}
    </>
  )

  return (
    <li>
      {isLink ? (
        <a {...elementProps} ref={elementRef} css={styles?.item}>
          {content}
        </a>
      ) : (
        <button {...elementProps} ref={elementRef} css={styles?.item}>
          {content}
        </button>
      )}
    </li>
  )
}

export default SubNavItem
export { SubNavItem }
