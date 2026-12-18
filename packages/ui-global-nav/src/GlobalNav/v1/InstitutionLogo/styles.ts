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

import { calcFocusOutlineStyles } from '@instructure/emotion'
import type { NewComponentTypes, SharedTokens } from '@instructure/ui-themes'
import { toggleTransition } from '../utils/toggleTransition.js'
import type { InstitutionLogoStyle } from './props.js'

type StyleParams = {
  collapsed: boolean
  compact: boolean
  animating: boolean
  isLink: boolean
  wordmark: boolean
}

/**
 * ---
 * private: true
 * ---
 * Generates the style object from the theme and provided additional information
 * @param componentTheme The theme variable object.
 * @param params Additional parameters to customize the style.
 * @param sharedTokens Shared token object that stores common values for the theme.
 * @return The final style object, which will be used in the component
 */
const generateStyle = (
  componentTheme: ReturnType<NewComponentTypes['MainNavInstitutionLogo']>,
  params: StyleParams,
  sharedTokens: SharedTokens
): InstitutionLogoStyle => {
  const { collapsed, compact, animating, isLink, wordmark } = params

  const focusStyles = isLink
    ? calcFocusOutlineStyles(sharedTokens.focusOutline)
    : undefined
  // the wordmark is shorter than the collapsed logo, so the padding centers it
  const compactPadding = wordmark
    ? `calc((${componentTheme.minimizedHeight} - ${componentTheme.wordmarkHeight}) / 2)`
    : 0

  return {
    logo: {
      label: 'institutionLogo',
      display: 'flex',
      alignItems: 'center',
      gap: componentTheme.gap,
      boxSizing: 'border-box',
      // lets the header's row shrink the logo to nothing
      minHeight: 0,
      width: compact ? componentTheme.minimizedWidth : '100%',
      padding: compact ? compactPadding : componentTheme.padding,
      ...(collapsed && {
        height: componentTheme.minimizedHeight,
        justifyContent: 'center'
      }),
      // the collapsed rail centers the logo
      marginInlineStart: compact
        ? `calc((var(--globalNav-contentWidth) - ${componentTheme.minimizedWidth}) / 2)`
        : 0,
      overflow: animating ? 'hidden' : undefined,
      color: componentTheme.textColor,
      textDecoration: 'none',
      // page-wide a:hover and a:focus rules are more specific than the base class
      '&:hover, &:focus': {
        textDecoration: 'none'
      },
      ...focusStyles,
      transition: [
        focusStyles?.transition,
        toggleTransition('width', 'padding', 'margin-inline-start')
      ]
        .filter(Boolean)
        .join(', ')
    },
    mark: {
      label: 'institutionLogo__mark',
      // the mark has the collapsed logo size in both rail states
      width: wordmark ? 'auto' : componentTheme.minimizedWidth,
      height: wordmark
        ? componentTheme.wordmarkHeight
        : componentTheme.minimizedHeight,
      objectFit: 'contain',
      flexShrink: 0
    },
    name: {
      label: 'institutionLogo__name',
      fontFamily: componentTheme.fontFamily,
      fontWeight: componentTheme.fontWeight,
      fontSize: componentTheme.fontSize,
      lineHeight: componentTheme.lineHeight,
      // a name that wraps while the width animates makes the logo taller
      whiteSpace: animating ? 'nowrap' : undefined,
      opacity: compact ? 0 : 1,
      transition: toggleTransition('opacity')
    }
  }
}

export default generateStyle
