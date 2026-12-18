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

import { useState } from 'react'
import type { TooltipProps } from '@instructure/ui-tooltip/latest'

/**
 * ---
 * private: true
 * ---
 * Returns the Tooltip props of a collapsed rail item, whose tooltip stays hidden while the item's SubNav is open
 */
const useRailTooltip = (
  open: boolean
): Pick<
  TooltipProps,
  'isShowingContent' | 'onShowContent' | 'onHideContent'
> => {
  const [shown, setShown] = useState(false)
  // Tooltip fires no hide event while it's held hidden, so the old state would show it again when the SubNav closes
  if (open && shown) setShown(false)

  return {
    isShowingContent: shown,
    onShowContent: (event) => {
      // focus that comes back after a mouse close isn't focus-visible, and the tooltip would stay until focus moves
      const quietFocus =
        event.type === 'focus' &&
        !(event.target as Element).matches(':focus-visible')
      if (!open && !quietFocus) setShown(true)
    },
    onHideContent: () => setShown(false)
  }
}

export default useRailTooltip
export { useRailTooltip }
