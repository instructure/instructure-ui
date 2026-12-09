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

import type { ComponentStyle } from '@instructure/emotion'

import type { GlobalNavLogo } from '../props.js'

type InstitutionLogoProps = {
  /**
   * The logo data.
   */
  logo: GlobalNavLogo
  /**
   * Whether the rail is collapsed.
   */
  collapsed: boolean
  /**
   * Whether the logo has its collapsed size, from the start of the collapse animation until the expand animation starts.
   */
  compact: boolean
  /**
   * Whether the rail is animating between collapsed and expanded.
   */
  animating: boolean
}

type InstitutionLogoStyle = ComponentStyle<'logo' | 'mark' | 'name'>

export type { InstitutionLogoProps, InstitutionLogoStyle }
