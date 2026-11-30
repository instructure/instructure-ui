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

import { Component } from 'react'

import {
  CheckInstUIIcon,
  XInstUIIcon,
  renderIconWithProps
} from '@instructure/ui-icons'

import { withStyleNew } from '@instructure/emotion'

import generateStyle from './styles.js'

import { allowedProps } from './props.js'
import type { ToggleFacadeProps } from './props'

/**
---
parent: Checkbox
---
**/
export class ToggleFacadeBase extends Component<ToggleFacadeProps> {
  static displayName = 'ToggleFacade'
  static readonly componentId = 'ToggleFacade'
  static readonly themeId = 'Toggle'

  static allowedProps = allowedProps
  static defaultProps = {
    checked: false,
    focused: false,
    hovered: false,
    size: 'medium',
    disabled: false,
    readOnly: false,
    labelPlacement: 'end'
  }

  ref: Element | null = null

  handleRef = (el: Element | null) => {
    this.ref = el
  }

  componentDidMount() {
    this.props.makeStyles?.()
  }

  componentDidUpdate() {
    this.props.makeStyles?.()
  }

  renderIcon() {
    const { disabled, readOnly, checked } = this.props

    const getIconColor = () => {
      if (disabled) {
        return 'disabledBaseColor'
      }
      if (readOnly) {
        return 'mutedColor'
      }
      if (checked) {
        return 'successColor'
      }
      return 'baseColor'
    }

    const iconColor = getIconColor()

    if (checked) {
      // a check mark is not directional, so it must not be mirrored in RTL
      return renderIconWithProps(
        <CheckInstUIIcon bidirectional={false} />,
        'xs',
        iconColor
      )
    } else {
      return renderIconWithProps(XInstUIIcon, 'xs', iconColor)
    }
  }

  renderLabel() {
    const { children, styles } = this.props

    return <span css={styles?.label}>{children}</span>
  }

  render() {
    const { labelPlacement, styles } = this.props

    return (
      <span css={styles?.toggleFacade} ref={this.handleRef}>
        {(labelPlacement === 'top' ||
          labelPlacement === 'start' ||
          labelPlacement === 'start-stretch') &&
          this.renderLabel()}
        <span css={styles?.facade} aria-hidden="true">
          <span css={styles?.icon}>
            <span css={styles?.iconToggle}>{this.renderIcon()}</span>
          </span>
        </span>
        {labelPlacement === 'end' && this.renderLabel()}
      </span>
    )
  }
}

const ToggleFacade = withStyleNew(generateStyle, 'Toggle')(ToggleFacadeBase)
type ToggleFacade = ToggleFacadeBase

export default ToggleFacade
export { ToggleFacade }
