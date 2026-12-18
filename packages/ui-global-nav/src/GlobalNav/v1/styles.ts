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

import { boxShadowObjectsToCSSString } from '@instructure/ui-themes'
import type { NewComponentTypes } from '@instructure/ui-themes'
import type { GlobalNavStyle, MainNavStyle } from './props.js'
import { toggleTransition } from './utils/toggleTransition.js'

type StyleParams = {
  collapsed: boolean
  subNavOpen: boolean
  hasStrip: boolean
}

/**
 * ---
 * private: true
 * ---
 * Generates the style object from the theme and provided additional information
 * @param componentTheme The theme variable object.
 * @param params Additional parameters to customize the style.
 * @return The final style object, which will be used in the component
 */
const generateStyle = (
  componentTheme: ReturnType<NewComponentTypes['GlobalNav']>,
  params: StyleParams
): GlobalNavStyle => {
  const { collapsed, subNavOpen, hasStrip } = params

  return {
    globalNav: {
      label: 'globalNav',
      // the parts of the nav have no duration token, so they all read this one,
      // and with reduced motion they fall back to 0s
      '@media (prefers-reduced-motion: no-preference)': {
        '--globalNav-toggleTransition': componentTheme.toggleTransition
      },
      display: 'flex',
      // fixed while the strip shows, so widening it doesn't move the page
      width:
        subNavOpen || !hasStrip
          ? 'fit-content'
          : collapsed
          ? componentTheme.minimizedminWidth
          : componentTheme.minWidth,
      // the SubNav opens from nothing, so the fit-content width would start below the fixed one
      ...(subNavOpen &&
        hasStrip && {
          minWidth: collapsed
            ? componentTheme.minimizedminWidth
            : componentTheme.minWidth
        }),
      flexShrink: 0,
      height: '100%',
      boxSizing: 'border-box',
      // the width tokens include the outer gap, which is this padding
      padding: collapsed
        ? componentTheme.minimizedMargin
        : componentTheme.margin,
      transition: toggleTransition('width', 'padding')
    },
    rail: {
      label: 'globalNav__rail',
      display: 'flex',
      // the rail can be wider than the width tokens, so it overflows into the padding instead of shrinking
      flexShrink: 0,
      boxSizing: 'border-box',
      backgroundColor: componentTheme.backgroundColor,
      border: `${componentTheme.borderWidth} solid ${componentTheme.borderColor}`,
      borderRadius: collapsed
        ? componentTheme.minimizedBorderRadius
        : componentTheme.borderRadius,
      boxShadow: boxShadowObjectsToCSSString(componentTheme.boxShadow),
      transition: toggleTransition('border-radius')
    }
  }
}

/**
 * Generates the style object of the main column from the `MainNav` tokens
 */
const generateMainNavStyle = (
  componentTheme: ReturnType<NewComponentTypes['MainNav']>,
  params: Pick<StyleParams, 'collapsed'> & { logoMark: boolean }
): MainNavStyle => {
  const { collapsed, logoMark } = params

  return {
    mainNav: {
      label: 'mainNav',
      // the width inside the padding as a length, because a size or offset based on 100% would
      // follow the shrinking rail during the transition and push the centered parts sideways
      '--globalNav-contentWidth': collapsed
        ? `calc(${componentTheme.minimizedWidth} - 2 * ${componentTheme.minimizedMargin})`
        : `calc(${componentTheme.width} - 2 * ${componentTheme.margin})`,
      width: collapsed ? componentTheme.minimizedWidth : componentTheme.width,
      flexShrink: 0,
      boxSizing: 'border-box',
      display: 'flex',
      flexDirection: 'column',
      gap: collapsed ? componentTheme.minimizedGap : componentTheme.gap,
      padding: collapsed
        ? `${componentTheme.minimizedGap} ${componentTheme.minimizedMargin}`
        : componentTheme.margin,
      transition: toggleTransition('width', 'padding', 'gap')
    },
    header: {
      label: 'mainNav__header',
      // the collapse button slides in its own layer between its two places
      position: 'relative',
      // the logo, then the space of the collapse button: beside the logo while expanded, below it while collapsed
      display: 'grid',
      gridTemplateColumns: '1fr auto',
      // a logo without a mark has nothing to show in the collapsed rail
      gridTemplateRows: `${collapsed && !logoMark ? '0fr' : '1fr'} auto`,
      columnGap: collapsed ? 0 : componentTheme.gap,
      rowGap: collapsed && logoMark ? componentTheme.minimizedGap : 0,
      transition: toggleTransition(
        'grid-template-rows',
        'column-gap',
        'row-gap'
      )
    },
    items: {
      label: 'mainNav__items',
      display: 'flex',
      flexDirection: 'column',
      // also while expanded, because a switch of the alignment while the widths animate moves the items
      alignItems: 'center',
      gap: componentTheme.navItemsGap,
      listStyle: 'none',
      margin: 0,
      padding: 0
    },
    account: {
      label: 'mainNav__account',
      // pins the account item to the bottom of the rail
      marginBlockStart: 'auto',
      display: 'flex',
      flexDirection: 'column',
      // the same as the items
      alignItems: 'center'
    },
    divider: {
      label: 'mainNav__divider',
      // MainNav has no divider width token
      borderTop: `0.0625rem solid ${componentTheme.strokeColor}`,
      opacity: collapsed ? 0 : 1,
      // takes back the line and the gap after it, so removing the divider from the collapsed rail doesn't move the items
      marginBlockEnd: collapsed
        ? `calc(-1 * (0.0625rem + ${componentTheme.minimizedGap}))`
        : 0,
      transition: toggleTransition('opacity', 'margin-block-end')
    }
  }
}

export default generateStyle
export { generateMainNavStyle }
