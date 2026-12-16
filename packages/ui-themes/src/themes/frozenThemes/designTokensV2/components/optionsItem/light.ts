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

import type { SemanticsLight as Semantics } from '../../semantics'

const optionsItem = (semantic: Semantics) => ({
  afterLabelContentVOffset: semantic.spacing.spaceMd,
  background: semantic.color.background.elevatedSurface.base,
  beforeLabelContentVOffset: semantic.spacing.spaceMd,
  color: semantic.color.institutional.brandFontColorDark,
  descriptionColor: semantic.color.text.muted,
  selectedDescriptionColor: semantic.color.text.muted,
  descriptionFontSize: semantic.fontSize.textSm,
  descriptionFontWeight: semantic.fontWeight.body.base,
  descriptionLineHeight: semantic.lineHeight.paragraph.base,
  fontFamily: semantic.fontFamily.base,
  fontSize: semantic.fontSize.textBase,
  fontWeight: semantic.fontWeight.body.base,
  fontWeightSelected: semantic.fontWeight.body.base,
  highlightedBackground: semantic.color.institutional.brandPrimary,
  highlightedLabelColor: semantic.color.text.inverse,
  iconPadding: semantic.spacing.spaceMd,
  lineHeight: semantic.lineHeight.standalone.base,
  paddingHorizontal: semantic.spacing.spaceMd,
  paddingVertical: semantic.spacing.spaceMd,
  selectedBackground:
    semantic.color.background.interactive.action.secondary.base,
  selectedHighlightedBackground: {
    value: semantic.color.background.interactive.action.primary.hover,
    modify: { type: 'alpha', value: 0.1, space: 'lch' }
  },
  selectedLabelColor: semantic.color.text.base,
  selectedIndicatorColor: semantic.color.icon.base,
  descriptionPaddingStart: '0rem',
  nestedPadding: semantic.spacing.spaceMd
})
export default optionsItem
