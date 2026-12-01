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

import type { CheckboxProps, CheckboxStyle } from './props'
import type { NewComponentTypes, SharedTokens } from '@instructure/ui-themes'
import { calcSpacingFromShorthand } from '@instructure/emotion'

/**
 * ---
 * private: true
 * ---
 * Generates the style object from the theme and provided additional information
 * @param  {Object} componentTheme The theme variable object.
 * @param  {Object} props the props of the component, the style is applied to
 * @param  {Object} sharedTokens Shared theme token object
 * @param  {Object} state the state of the component, the style is applied to
 * @return {Object} The final style object, which will be used in the component
 */
const generateStyle = (
  componentTheme: ReturnType<NewComponentTypes['Checkbox']>,
  props: CheckboxProps,
  sharedTokens: SharedTokens
): CheckboxStyle => {
  const { inline, size, variant, margin, labelPlacement } = props

  // toggleFullWidth calculation based on Toggle facade width (1.625rem * 1.5) and the marginInlineEnd (0.75rem)
  const toggleFullWidth = `calc(1.625rem * 1.5 + 0.75rem)`

  const sizeVariants = {
    small: {
      paddingLeft:
        variant === 'toggle'
          ? toggleFullWidth
          : `calc(${componentTheme.gap} + ${componentTheme.controlSizeSm})`
    },
    medium: {
      paddingLeft:
        variant === 'toggle'
          ? toggleFullWidth
          : `calc(${componentTheme.gap} + ${componentTheme.controlSizeMd})`
    },
    large: {
      paddingLeft:
        variant === 'toggle'
          ? toggleFullWidth
          : `calc(${componentTheme.gap} + ${componentTheme.controlSizeLg})`
    }
  }
  const sizeVariant =
    sizeVariants[size as keyof typeof sizeVariants] ?? sizeVariants.medium

  return {
    requiredAsterisk: {
      label: 'checkbox__requiredAsterisk',
      color: componentTheme.asteriskColor
    },
    indentedError: {
      paddingLeft: sizeVariant.paddingLeft
    },
    indentedToggleError: {
      paddingLeft: sizeVariant.paddingLeft
    },
    checkbox: {
      label: 'checkbox',
      position: 'relative',
      width: '100%',
      // Resolves spacing tokens (or custom CSS values) into a margin shorthand.
      margin: calcSpacingFromShorthand(margin, {
        ...sharedTokens.spacing,
        ...sharedTokens.legacy.spacing
      }),
      ...(inline && {
        display: 'inline-block',
        verticalAlign: 'middle',
        width: 'auto'
      })
    },
    // this container is added to reduce the clickable area of the checkbox to the actual checkbox and label,
    // except when `start-stretch` stretches them over the whole row
    container: {
      width: labelPlacement === 'start-stretch' ? '100%' : 'fit-content'
    },
    input: {
      label: 'checkbox__input',
      padding: 0,
      margin: 0,
      fontSize: 'inherit',
      lineHeight: 'inherit',
      width: 'auto',
      position: 'absolute',
      top: 0,
      insetInlineStart: 0,
      insetInlineEnd: 'auto',
      opacity: 0.0001 /* selenium cannot find fully transparent elements */
    },
    control: {
      label: 'checkbox__control',
      all: 'initial',
      display: 'block',
      direction: 'inherit',
      textAlign: 'start'
    }
  }
}

export default generateStyle
