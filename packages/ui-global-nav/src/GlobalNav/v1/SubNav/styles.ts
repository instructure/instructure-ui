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
import { toggleTransition } from '../utils/toggleTransition.js'
import type { SubNavStyle } from './props.js'

type StyleParams = {
  shut: boolean
  toStrip: boolean
  animating: boolean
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
  componentTheme: ReturnType<NewComponentTypes['SubNav']>,
  params: StyleParams
): SubNavStyle => {
  const { shut, toStrip, animating } = params

  return {
    subNav: {
      label: 'subNav',
      width: shut
        ? toStrip
          ? componentTheme.minimizedWidth
          : 0
        : componentTheme.width,
      // clip, not hidden: focus moves into the opening panel, and a scroll container would scroll to it
      overflow: animating ? 'clip' : undefined,
      flexShrink: 0,
      boxSizing: 'border-box',
      display: 'flex',
      flexDirection: 'column',
      minHeight: 0,
      backgroundColor: componentTheme.backgroundColor,
      color: componentTheme.textColor,
      borderInlineStart: `0.0625rem solid ${componentTheme.borderColor}`,
      // the panel is the end of the rail card, so it takes the card's end corners
      borderStartEndRadius: 'inherit',
      borderEndEndRadius: 'inherit',
      transition: toggleTransition('width')
    }
  }
}

export default generateStyle
