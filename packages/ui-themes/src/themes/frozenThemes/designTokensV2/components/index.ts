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

import optionsDark from './options/dark'
import optionsLight from './options/light'
import optionsCanvas from './options/canvas'
import optionsCanvasHighContrast from './options/canvasHighContrast'
import type Options from './options/type'

import optionsItemDark from './optionsItem/dark'
import optionsItemLight from './optionsItem/light'
import optionsItemCanvas from './optionsItem/canvas'
import optionsItemCanvasHighContrast from './optionsItem/canvasHighContrast'
import type OptionsItem from './optionsItem/type'

import optionsSeparatorDark from './optionsSeparator/dark'
import optionsSeparatorLight from './optionsSeparator/light'
import optionsSeparatorCanvas from './optionsSeparator/canvas'
import optionsSeparatorCanvasHighContrast from './optionsSeparator/canvasHighContrast'
import type OptionsSeparator from './optionsSeparator/type'

export type { Options, OptionsItem, OptionsSeparator }

export default {
  dark: {
    Options: optionsDark,
    OptionsItem: optionsItemDark,
    OptionsSeparator: optionsSeparatorDark
  },
  light: {
    Options: optionsLight,
    OptionsItem: optionsItemLight,
    OptionsSeparator: optionsSeparatorLight
  },
  canvas: {
    Options: optionsCanvas,
    OptionsItem: optionsItemCanvas,
    OptionsSeparator: optionsSeparatorCanvas
  },
  canvasHighContrast: {
    Options: optionsCanvasHighContrast,
    OptionsItem: optionsItemCanvasHighContrast,
    OptionsSeparator: optionsSeparatorCanvasHighContrast
  }
}
