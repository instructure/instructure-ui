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
import type {
  AccountPanelStyle,
  AccountPanelVerificationStyle
} from './props.js'

/**
 * ---
 * private: true
 * ---
 * Generates the style object from the theme and provided additional information
 * @param componentTheme The theme variable object.
 * @return The final style object, which will be used in the component
 */
const generateStyle = (
  componentTheme: ReturnType<NewComponentTypes['SubNav']>
): AccountPanelStyle => {
  return {
    panel: {
      label: 'accountPanel',
      display: 'flex',
      flexDirection: 'column',
      gap: componentTheme.gap,
      minHeight: '100%'
    },
    card: {
      label: 'accountPanel__card',
      display: 'flex',
      flexDirection: 'column'
    },
    cardHeader: {
      label: 'accountPanel__cardHeader',
      display: 'flex',
      alignItems: 'flex-start',
      justifyContent: 'space-between',
      marginBlockEnd: componentTheme.gap
    },
    avatar: {
      label: 'accountPanel__avatar',
      position: 'relative',
      display: 'flex'
    },
    cardBody: {
      label: 'accountPanel__cardBody',
      display: 'flex',
      alignItems: 'center',
      gap: componentTheme.gap
    },
    cardText: {
      label: 'accountPanel__cardText',
      display: 'flex',
      flexDirection: 'column',
      flex: 1,
      minWidth: 0
    },
    option: {
      label: 'accountPanel__option',
      display: 'flex',
      alignItems: 'center',
      gap: componentTheme.gap
    },
    divider: {
      label: 'accountPanel__divider',
      // SubNav has no divider width token
      borderTop: `0.0625rem solid ${componentTheme.strokeColor}`
    },
    content: {
      label: 'accountPanel__content'
    },
    items: {
      label: 'accountPanel__items',
      display: 'flex',
      flexDirection: 'column',
      gap: componentTheme.navItemsGap,
      listStyle: 'none',
      margin: 0,
      padding: 0
    },
    footer: {
      label: 'accountPanel__footer',
      display: 'flex',
      flexDirection: 'column',
      gap: componentTheme.gap,
      // pushes the toggles and log out to the end of the panel
      marginBlockStart: 'auto',
      // SubNav has no divider width token
      borderTop: `0.0625rem solid ${componentTheme.strokeColor}`,
      paddingBlockStart: componentTheme.gap
    },
    toggles: {
      label: 'accountPanel__toggles',
      display: 'flex',
      flexDirection: 'column',
      gap: componentTheme.gap
    },
    togglesTitle: {
      label: 'accountPanel__togglesTitle',
      margin: 0
    },
    toggleItems: {
      label: 'accountPanel__toggleItems',
      display: 'flex',
      flexDirection: 'column',
      gap: componentTheme.gap,
      listStyle: 'none',
      margin: 0,
      padding: 0
    },
    toggleLabel: {
      label: 'accountPanel__toggleLabel',
      display: 'flex',
      alignItems: 'flex-start',
      gap: componentTheme.gap,
      minWidth: 0
    },
    toggleIcon: {
      label: 'accountPanel__toggleIcon',
      display: 'flex',
      flexShrink: 0
    },
    toggleText: {
      label: 'accountPanel__toggleText',
      minWidth: 0,
      overflowWrap: 'break-word',
      lineHeight: 1.35
    }
  }
}

/**
 * Generates the verification badge style from the `MainNavAccountItem` tokens
 */
const generateVerificationStyle = (
  componentTheme: ReturnType<NewComponentTypes['MainNavAccountItem']>
): AccountPanelVerificationStyle => {
  return {
    verification: {
      label: 'accountPanel__verification',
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
    }
  }
}

export default generateStyle
export { generateVerificationStyle }
