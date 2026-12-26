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

import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { RefObject } from 'react'
import { getCSSStyleDeclaration } from '@instructure/ui-dom-utils'
import { ms } from '@instructure/ui-utils'

// React 18 warns about useLayoutEffect on the server, where there is no layout to measure
const useClientLayoutEffect =
  typeof window === 'undefined' ? useEffect : useLayoutEffect

type CollapsePhase =
  | 'expanded'
  | 'collapsing'
  | 'collapsed'
  | 'expandStart'
  | 'expanding'

// the longest of the element's transitions, 0 when reduced motion turns them off
const getTransitionTime = (element: Element | null) => {
  const durations = getCSSStyleDeclaration(element)?.transitionDuration
  if (!durations) return 0
  return Math.max(...durations.split(',').map((value) => ms(value.trim())))
}

/**
 * ---
 * private: true
 * ---
 * Returns the phase of a collapse animation, of the rail or of the SubNav panel. The full DOM stays while it collapses and comes back at the collapsed sizes before it expands, so CSS transitions can run both ways
 */
const useCollapsePhase = (
  collapsed: boolean,
  elementRef: RefObject<Element>
): CollapsePhase => {
  const [phase, setPhase] = useState<CollapsePhase>(
    collapsed ? 'collapsed' : 'expanded'
  )
  const collapsedRef = useRef(collapsed)

  // before paint, so the render where `collapsed` and the phase disagree is never shown
  useClientLayoutEffect(() => {
    if (collapsedRef.current === collapsed) return
    collapsedRef.current = collapsed

    const time = getTransitionTime(elementRef.current)
    if (!time) {
      setPhase(collapsed ? 'collapsed' : 'expanded')
      return
    }

    if (collapsed) {
      setPhase('collapsing')
      const timeout = setTimeout(() => setPhase('collapsed'), time)
      return () => clearTimeout(timeout)
    }

    let frame = 0
    let timeout: ReturnType<typeof setTimeout> | undefined
    const expand = () => {
      setPhase('expanding')
      timeout = setTimeout(() => setPhase('expanded'), time)
    }
    // a collapse that hasn't finished still has the full DOM, so its transitions just turn around
    if (phase === 'collapsing') {
      expand()
    } else {
      setPhase('expandStart')
      // the first frame paints the collapsed sizes, which the second frame's transitions start from
      frame = requestAnimationFrame(() => {
        frame = requestAnimationFrame(expand)
      })
    }
    return () => {
      cancelAnimationFrame(frame)
      clearTimeout(timeout)
    }
  }, [collapsed])

  return phase
}

export default useCollapsePhase
export { useCollapsePhase }
export type { CollapsePhase }
