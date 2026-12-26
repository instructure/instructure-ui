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

import type { NewComponentTypes, SharedTokens } from '@instructure/ui-themes'
import type { SubNavLevelStyle } from './props.js'

/**
 * ---
 * private: true
 * ---
 * Generates the style object from the theme and provided additional information
 * @param componentTheme The theme variable object.
 * @param sharedTokens Shared token object that stores common values for the theme.
 * @return The final style object, which will be used in the component
 */
const generateStyle = (
  componentTheme: ReturnType<NewComponentTypes['SubNav']>,
  _params: undefined,
  sharedTokens: SharedTokens
): SubNavLevelStyle => {
  const focusRingSize = `calc(${sharedTokens.focusOutline.width} + ${sharedTokens.focusOutline.offset})`

  return {
    level: {
      label: 'subNavLevel',
      display: 'flex',
      flexDirection: 'column',
      flex: 1,
      minHeight: 0,
      boxSizing: 'border-box',
      gap: componentTheme.gap,
      padding: componentTheme.padding,
      // GlobalNav sets the variable, so the close handle lines up with the rail's collapse button
      paddingTop: `var(--globalNav-collapseButtonTop, ${componentTheme.padding})`
    },
    header: {
      label: 'subNavLevel__header',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: componentTheme.gap
    },
    back: {
      label: 'subNavLevel__back',
      // pushes the close handle to the end, and lets a long parent title shrink
      marginInlineEnd: 'auto',
      minWidth: 0
    },
    title: {
      label: 'subNavLevel__title',
      minWidth: 0,
      margin: 0,
      fontFamily: componentTheme.titleFontFamily,
      fontSize: componentTheme.titleFontSize,
      fontWeight: componentTheme.titleFontWeight,
      lineHeight: componentTheme.titleLineHeight,
      overflowWrap: 'break-word'
    },
    divider: {
      label: 'subNavLevel__divider',
      // SubNav has no divider width token
      borderTop: `0.0625rem solid ${componentTheme.strokeColor}`
    },
    body: {
      label: 'subNavLevel__body',
      flex: 1,
      minHeight: 0,
      overflowY: 'auto',
      // the scroll container clips focus rings that reach past its edges
      padding: focusRingSize,
      margin: `calc(-1 * ${focusRingSize})`
    },
    items: {
      label: 'subNavLevel__items',
      display: 'flex',
      flexDirection: 'column',
      gap: componentTheme.navItemsGap,
      listStyle: 'none',
      margin: 0,
      padding: 0
    },
    afterItems: {
      label: 'subNavLevel__afterItems',
      marginBlockStart: componentTheme.gap
    },
    footer: {
      label: 'subNavLevel__footer',
      flexShrink: 0,
      // SubNav has no divider width token
      borderTop: `0.0625rem solid ${componentTheme.strokeColor}`,
      paddingBlockStart: componentTheme.gap
    }
  }
}

export default generateStyle
