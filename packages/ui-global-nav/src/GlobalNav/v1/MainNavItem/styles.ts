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

import type { NewComponentTypes } from '@instructure/ui-themes'
import { calcBandFocusStyles } from '../utils/calcBandFocusStyles.js'
import { toggleTransition } from '../utils/toggleTransition.js'
import type { MainNavItemStyle } from './props.js'

type StyleParams = {
  collapsed: boolean
  compact: boolean
  animating: boolean
  current: boolean
  open: boolean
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
  componentTheme: ReturnType<NewComponentTypes['MainNavItem']>,
  params: StyleParams
): MainNavItemStyle => {
  const { collapsed, compact, animating, current, open } = params

  // same focus ring as SideNavBarItem, which has the same focus tokens
  const focusStyles = current
    ? calcBandFocusStyles(
        componentTheme.selectedOuterFocusOutlineColor,
        componentTheme.selectedInnerFocusOutlineColor
      )
    : calcBandFocusStyles(
        componentTheme.outerFocusOutlineColor,
        componentTheme.innerFocusOutlineColor
      )
  // the text fades out before the item swaps to the icon-only content
  const fade = {
    opacity: compact ? 0 : 1,
    transition: toggleTransition('opacity')
  }
  // the shrinking item keeps its padding, so the icon moves to where the icon-only item centers it
  const centered = compact && !collapsed

  return {
    item: {
      label: 'mainNavItem',
      display: 'flex',
      alignItems: 'center',
      // MainNavItem has no gap token
      gap: componentTheme.horizontalPadding,
      boxSizing: 'border-box',
      width: compact
        ? componentTheme.minimizedItemSize
        : 'var(--globalNav-contentWidth)',
      height: collapsed ? componentTheme.minimizedItemSize : undefined,
      justifyContent: collapsed ? 'center' : undefined,
      margin: 0,
      padding: collapsed
        ? 0
        : `${componentTheme.verticalPadding} ${componentTheme.horizontalPadding}`,
      overflow: animating ? 'hidden' : undefined,
      border: 'none',
      borderRadius: componentTheme.borderRadius,
      backgroundColor: current
        ? componentTheme.currentBackgroundColor
        : open
        ? componentTheme.activeBackgroundColor
        : componentTheme.backgroundColor,
      color: current
        ? componentTheme.currentTextColor
        : componentTheme.fontColor,
      fontFamily: componentTheme.fontFamily,
      fontSize: componentTheme.fontSize,
      fontWeight: componentTheme.fontWeight,
      lineHeight: componentTheme.lineHeight,
      textAlign: 'start',
      textDecoration: componentTheme.linkTextDecoration,
      cursor: 'pointer',
      // page-wide a:hover and a:focus rules are more specific than the base class,
      // and the focus ring already uses the plain &:focus key
      '&:hover, &:focus': {
        textDecoration: componentTheme.linkTextDecoration
      },
      '&:hover': {
        ...(!current &&
          !open && { backgroundColor: componentTheme.hoverBackgroundColor })
      },
      ...(!current &&
        !open && {
          '&:active': {
            backgroundColor: componentTheme.activeBackgroundColor
          }
        }),
      ...focusStyles,
      transition: `${focusStyles.transition}, ${toggleTransition('width')}`
    },
    icon: {
      label: 'mainNavItem__icon',
      position: 'relative',
      display: 'flex',
      alignItems: 'center',
      flexShrink: 0,
      height: componentTheme.iconWrapperHeight,
      // the translate is half of the icon's own width, so any icon size ends up centered
      insetInlineStart: centered
        ? `calc((${componentTheme.minimizedItemSize} - 2 * ${componentTheme.horizontalPadding}) / 2)`
        : 0,
      transform: centered ? 'translateX(-50%)' : 'none',
      ...(centered && { '[dir="rtl"] &': { transform: 'translateX(50%)' } }),
      transition: toggleTransition('inset-inline-start', 'transform')
    },
    badge: {
      label: 'mainNavItem__badge',
      position: 'absolute',
      top: 0,
      // the badge starts at the icon's center, so a longer count grows away from the icon
      insetInlineStart: '50%',
      // flex, so the item's line height doesn't push the badge down
      display: 'flex'
    },
    label: {
      label: 'mainNavItem__label',
      flex: 1,
      // a label that wraps while the width animates makes the item taller
      whiteSpace: animating ? 'nowrap' : undefined,
      ...fade
    },
    inlineBadge: {
      label: 'mainNavItem__inlineBadge',
      display: 'flex',
      ...fade
    },
    chevron: {
      label: 'mainNavItem__chevron',
      display: 'flex',
      flexShrink: 0,
      ...fade
    },
    tooltipTrigger: {
      label: 'mainNavItem__tooltipTrigger',
      display: 'block'
    }
  }
}

export default generateStyle
