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
import type { AccountItemStyle } from './props.js'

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
  componentTheme: ReturnType<NewComponentTypes['MainNavAccountItem']>,
  params: StyleParams
): AccountItemStyle => {
  const { collapsed, compact, animating, current, open } = params

  const focusStyles = current
    ? calcBandFocusStyles(
        componentTheme.selectedOuterFocusOutlineColor,
        componentTheme.selectedInnerFocusOutlineColor
      )
    : calcBandFocusStyles(
        componentTheme.outerFocusOutlineColor,
        componentTheme.innerFocusOutlineColor
      )
  // the text fades out before the item swaps to the avatar-only content
  const fade = {
    opacity: compact ? 0 : 1,
    transition: toggleTransition('opacity')
  }
  // MainNavAccountItem has no border width token
  const borderWidth = '0.0625rem'
  // the shrinking item keeps its border, so the avatar moves to where the avatar-only item centers it
  const centered = compact && !collapsed

  return {
    item: {
      label: 'accountItem',
      boxSizing: 'border-box',
      margin: 0,
      ...(collapsed
        ? {
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: componentTheme.minimizedItemSize,
            height: componentTheme.minimizedItemSize,
            padding: 0,
            border: 'none'
          }
        : {
            display: 'grid',
            // the DOM order puts the name before the role, for screen readers
            gridTemplateColumns: '1fr auto',
            // the height can't animate from auto, but a row can animate from 1fr to 0fr
            gridTemplateRows: compact ? 'auto 0fr' : 'auto 1fr',
            gridTemplateAreas: '"avatar pill" "name end"',
            alignItems: 'center',
            gap: compact ? 0 : componentTheme.padding,
            width: compact
              ? componentTheme.minimizedItemSize
              : 'var(--globalNav-contentWidth)',
            // the collapsed height, so the swap to the avatar-only content doesn't move the avatar
            minHeight: componentTheme.minimizedItemSize,
            padding: compact ? 0 : componentTheme.padding,
            overflow: animating ? 'hidden' : undefined,
            border: `${borderWidth} solid ${
              compact ? 'transparent' : componentTheme.borderColor
            }`
          }),
      borderRadius: componentTheme.borderRadius,
      backgroundColor: current
        ? componentTheme.currentBackgroundColor
        : open
        ? componentTheme.selectedBackgroundColor
        : componentTheme.backgroundColor,
      color: current
        ? componentTheme.currentTextColor
        : componentTheme.textColor,
      fontFamily: componentTheme.titleFontFamily,
      fontSize: componentTheme.titleFontSize,
      fontWeight: componentTheme.fontWeight,
      lineHeight: componentTheme.lineHeight,
      textAlign: 'start',
      cursor: 'pointer',
      ...(!current &&
        !open && {
          '&:hover': { backgroundColor: componentTheme.hoverBackgroundColor }
        }),
      ...focusStyles,
      transition: `${focusStyles.transition}, ${toggleTransition(
        'width',
        'padding',
        'gap',
        'grid-template-rows',
        'border-color'
      )}`
    },
    avatar: {
      label: 'accountItem__avatar',
      gridArea: 'avatar',
      justifySelf: 'start',
      position: 'relative',
      display: 'flex',
      // the translate is half of the avatar's own width, so any avatar size ends up centered
      insetInlineStart: centered
        ? `calc((${componentTheme.minimizedItemSize} - 2 * ${borderWidth}) / 2)`
        : 0,
      transform: centered ? 'translateX(-50%)' : 'none',
      ...(centered && { '[dir="rtl"] &': { transform: 'translateX(50%)' } }),
      transition: toggleTransition('inset-inline-start', 'transform')
    },
    verification: {
      label: 'accountItem__verification',
      position: 'absolute',
      // overlaps the top end corner of the avatar
      top: '-0.25rem',
      insetInlineEnd: '-0.375rem',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      boxSizing: 'border-box',
      width: componentTheme.verificationBadgeSize,
      height: componentTheme.verificationBadgeSize,
      // MainNavAccountItem has no badge border width token
      border: `0.0625rem solid ${componentTheme.verificationBadgeBorderColor}`,
      borderRadius: componentTheme.verificationBadgeBorderRadius,
      backgroundColor: componentTheme.verificationBadgeBackgroundColor
    },
    pill: {
      label: 'accountItem__pill',
      gridArea: 'pill',
      alignSelf: 'start',
      display: 'flex',
      ...fade
    },
    name: {
      label: 'accountItem__name',
      gridArea: 'name',
      minWidth: 0,
      // a grid item is at least as tall as its content, which would stop the row at 0fr
      minHeight: 0,
      overflowWrap: 'anywhere',
      // a name that wraps while the width animates makes the item taller
      whiteSpace: animating ? 'nowrap' : undefined,
      ...fade
    },
    end: {
      label: 'accountItem__end',
      gridArea: 'end',
      justifySelf: 'end',
      minHeight: 0,
      display: 'flex',
      alignItems: 'center',
      gap: componentTheme.padding,
      ...fade
    },
    tooltipTrigger: {
      label: 'accountItem__tooltipTrigger',
      display: 'block'
    }
  }
}

export default generateStyle
