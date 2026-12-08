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

import { useEffect, useRef } from 'react'
import type { SyntheticEvent } from 'react'

// the pointer or focus only passing over an item on its way elsewhere doesn't count
// about 200 ms is the delay Canvas suggested for starting its lazy loads
const REQUEST_DELAY = 200

type ContentRequestHandlers = {
  onMouseEnter: (event: SyntheticEvent) => void
  onMouseLeave: () => void
  onFocus: (event: SyntheticEvent) => void
  onBlur: () => void
  onTouchStart: (event: SyntheticEvent) => void
}

/**
 * ---
 * private: true
 * ---
 * Returns hover, focus and touch handlers for an item that call `onRequest` when the user rests the pointer or focus on it, or touches it, while its SubNav is closed
 */
const useSubNavContentRequest = (
  onRequest: ((event: SyntheticEvent, itemID: string) => void) | undefined,
  openSubNav: string | undefined
) => {
  const timeoutRef = useRef<ReturnType<typeof setTimeout>>()
  // a touch is followed by mouse events, and the item should get one call for both
  const requestedRef = useRef<string>()
  const skipFocusRef = useRef(false)
  // the timeout reads the newest value, not the one from when it started
  const openSubNavRef = useRef(openSubNav)
  useEffect(() => {
    openSubNavRef.current = openSubNav
  }, [openSubNav])

  useEffect(() => () => clearTimeout(timeoutRef.current), [])

  const request = (event: SyntheticEvent, itemID: string) => {
    if (openSubNavRef.current === itemID || requestedRef.current === itemID)
      return
    requestedRef.current = itemID
    onRequest?.(event, itemID)
  }

  const cancelRequest = () => {
    clearTimeout(timeoutRef.current)
    requestedRef.current = undefined
  }

  const scheduleRequest = (event: SyntheticEvent, itemID: string) => {
    clearTimeout(timeoutRef.current)
    timeoutRef.current = setTimeout(() => request(event, itemID), REQUEST_DELAY)
  }

  const getContentRequestHandlers = (
    itemID: string
  ): ContentRequestHandlers | undefined =>
    onRequest && {
      onMouseEnter: (event) => scheduleRequest(event, itemID),
      onMouseLeave: cancelRequest,
      onFocus: (event) => {
        if (skipFocusRef.current) {
          skipFocusRef.current = false
          return
        }
        scheduleRequest(event, itemID)
      },
      onBlur: cancelRequest,
      onTouchStart: (event) => request(event, itemID)
    }

  // focus that GlobalNav moves back to an item after its SubNav closes doesn't come from the user
  const skipNextFocus = () => {
    skipFocusRef.current = true
  }

  return { getContentRequestHandlers, skipNextFocus }
}

export default useSubNavContentRequest
export { useSubNavContentRequest }
export type { ContentRequestHandlers }
