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
  PanelRightCloseInstUIIcon,
  PanelRightOpenInstUIIcon
} from '@instructure/ui-icons'

import type { CollapseButtonProps } from './props.js'
import generateStyle, {
  generateMainNavItemStyle,
  generateSizeStyle
} from './styles.js'

/**
---
private: true
id: GlobalNav.CollapseButton
---
**/
const CollapseButton = (props: CollapseButtonProps) => {
  const {
    collapsed,
    compact,
    collapseLabel,
    expandLabel,
    onCollapse,
    elementRef
  } = props

  const styles = useStyleNew({
    generateStyle,
    params: { compact },
    componentId: 'CollapseButton'
  })

  // MainNavItem and BaseButton are separate token sets, and useStyleNew reads one set per call
  const mainNavItemStyles = useStyleNew({
    generateStyle: generateMainNavItemStyle,
    componentId: 'CollapseButton',
    useTokensFrom: 'MainNavItem'
  })
  const sizeStyles = useStyleNew({
    generateStyle: generateSizeStyle,
    componentId: 'CollapseButton',
    useTokensFrom: 'BaseButton'
  })

  const Icon = collapsed ? PanelRightCloseInstUIIcon : PanelRightOpenInstUIIcon

  return (
    <>
      <div css={[styles?.space, sizeStyles?.space]} />
      <div css={[styles?.collapseButton, sizeStyles?.collapseButton]}>
        <button
          type="button"
          ref={elementRef}
          css={[styles?.button, sizeStyles?.button, mainNavItemStyles?.button]}
          onClick={(event) => onCollapse(event, !collapsed)}
        >
          <span css={mainNavItemStyles?.icon}>
            <Icon size="sm" />
          </span>
          <ScreenReaderContent>
            {collapsed ? expandLabel : collapseLabel}
          </ScreenReaderContent>
        </button>
      </div>
    </>
  )
}

export default CollapseButton
export { CollapseButton }
