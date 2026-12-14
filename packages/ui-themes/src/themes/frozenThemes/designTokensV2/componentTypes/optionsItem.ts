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

export type OptionsItem = {
  afterLabelContentVOffset: string
  background: string
  /** code only token */
  beforeLabelContentVOffset: string
  color: string
  descriptionColor: string
  selectedDescriptionColor: string
  descriptionFontSize: string
  descriptionFontWeight: string | number
  descriptionLineHeight: string | number
  fontFamily: string
  fontSize: string
  fontWeight: string | number
  fontWeightSelected: string | number
  highlightedBackground: string
  highlightedLabelColor: string
  /** code only token */
  iconPadding: string
  lineHeight: string | number
  paddingHorizontal: string
  paddingVertical: string
  selectedBackground: string
  selectedHighlightedBackground: string
  selectedLabelColor: string
  selectedIndicatorColor: string
  descriptionPaddingStart: string
  nestedPadding: string
}

export default OptionsItem
