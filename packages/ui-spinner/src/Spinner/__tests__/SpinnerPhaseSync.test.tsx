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

import { StrictMode, act } from 'react'
import { renderToString } from 'react-dom/server'
import { hydrateRoot } from 'react-dom/client'
import { render } from 'vitest-browser-react'
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'

import { Spinner as SpinnerV2 } from '@instructure/ui-spinner/latest'
import { Spinner as SpinnerV1 } from '@instructure/ui-spinner/v11_6'

const tick = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

const rotationDeg = (el: Element) => {
  const { a, b } = new DOMMatrixReadOnly(getComputedStyle(el).transform)
  const deg = (Math.atan2(b, a) * 180) / Math.PI
  return (deg + 360) % 360
}

// Shortest distance between two angles on a circle.
const angleDiff = (x: number, y: number) => {
  const d = Math.abs(x - y) % 360
  return Math.min(d, 360 - d)
}

const timelineNow = () => document.timeline.currentTime as number

type Circle = { svg: Element; rotate: CSSAnimation; morph: CSSAnimation }

const circleAnimations = (container: Element): Circle => {
  const svg = container.querySelector('svg[role="img"]')!
  const circles = svg.querySelectorAll('circle')
  const spin = circles[circles.length - 1]
  const rotate = svg.getAnimations()[0] as CSSAnimation
  const morph = spin.getAnimations()[0] as CSSAnimation
  return { svg, rotate, morph }
}

const aiAnimation = (container: Element) => {
  const span = container.querySelector('span[class*="aiSpin"]')!
  return span.getAnimations()[0] as CSSAnimation
}

const variants = [
  { name: 'v2 (latest)', Spinner: SpinnerV2 },
  { name: 'v1 (v11_6)', Spinner: SpinnerV1 }
] as const

describe('<Spinner /> animation phase sync', () => {
  let consoleErrorMock: ReturnType<typeof vi.spyOn>
  let consoleWarnMock: ReturnType<typeof vi.spyOn>

  beforeEach(() => {
    consoleErrorMock = vi
      .spyOn(console, 'error')
      .mockImplementation(() => undefined)
    consoleWarnMock = vi
      .spyOn(console, 'warn')
      .mockImplementation(() => undefined)
  })

  afterEach(() => {
    consoleErrorMock.mockRestore()
    consoleWarnMock.mockRestore()
  })

  describe.each(variants)('$name circle', ({ Spinner }) => {
    it('pins the rotate and morph animations to startTime 0', async () => {
      const { container } = await render(<Spinner renderTitle="Loading" />)
      const { rotate, morph } = circleAnimations(container)

      expect(rotate.animationName).toBeTruthy()
      expect(morph.animationName).toBeTruthy()
      expect(rotate.animationName).not.toBe(morph.animationName)
      expect(rotate.startTime).toBe(0)
      expect(morph.startTime).toBe(0)
    })

    it('syncs the inverse variant', async () => {
      const { container } = await render(
        <Spinner renderTitle="Loading" variant="inverse" />
      )
      const { rotate, morph } = circleAnimations(container)

      expect(rotate.startTime).toBe(0)
      expect(morph.startTime).toBe(0)
    })

    it('syncs once a delayed spinner renders', async () => {
      const { container } = await render(
        <Spinner renderTitle="Loading" delay={150} />
      )
      expect(container.querySelector('svg')).toBeNull()

      await vi.waitFor(() => {
        expect(container.querySelector('svg')).not.toBeNull()
      })
      const { rotate, morph } = circleAnimations(container)

      expect(rotate.startTime).toBe(0)
      expect(morph.startTime).toBe(0)
    })

    it('syncs inside React.StrictMode', async () => {
      const { container } = await render(
        <StrictMode>
          <Spinner renderTitle="Loading" />
        </StrictMode>
      )
      const { rotate, morph } = circleAnimations(container)

      expect(rotate.startTime).toBe(0)
      expect(morph.startTime).toBe(0)
      expect(consoleErrorMock).not.toHaveBeenCalled()
    })

    it('keeps the phase when one spinner replaces another', async () => {
      const first = await render(<Spinner renderTitle="Page" size="large" />)
      const a1 = circleAnimations(first.container)
      await tick(200)
      const rotateBefore = a1.rotate.currentTime as number
      const morphBefore = a1.morph.currentTime as number
      expect(Math.abs(rotateBefore - timelineNow())).toBeLessThan(50)
      await first.unmount()

      const second = await render(<Spinner renderTitle="Section" />)
      const a2 = circleAnimations(second.container)
      const now = timelineNow()

      expect(a2.rotate.startTime).toBe(0)
      expect(a2.morph.startTime).toBe(0)
      expect(a2.rotate.currentTime as number).toBeGreaterThanOrEqual(
        rotateBefore
      )
      expect(a2.morph.currentTime as number).toBeGreaterThanOrEqual(morphBefore)
      expect(Math.abs((a2.rotate.currentTime as number) - now)).toBeLessThan(50)
      expect(Math.abs((a2.morph.currentTime as number) - now)).toBeLessThan(50)

      const expectedDeg = ((now % 2250) / 2250) * 360
      expect(angleDiff(rotationDeg(a2.svg), expectedDeg)).toBeLessThan(5)
    })

    it('re-syncs after being revealed from display: none', async () => {
      const { container } = await render(
        <div style={{ display: 'none' }}>
          <Spinner renderTitle="Hidden" />
        </div>
      )
      const wrapper = container.firstElementChild as HTMLElement
      await tick(100)
      wrapper.style.display = 'block'

      await vi.waitFor(() => {
        const { rotate, morph } = circleAnimations(container)
        expect(rotate.startTime).toBe(0)
        expect(morph.startTime).toBe(0)
      })
    })

    it('keeps two simultaneous spinners in phase', async () => {
      const first = await render(<Spinner renderTitle="One" />)
      await tick(250)
      const second = await render(<Spinner renderTitle="Two" />)
      const a1 = circleAnimations(first.container)
      const a2 = circleAnimations(second.container)

      expect(a1.rotate.startTime).toBe(0)
      expect(a2.rotate.startTime).toBe(0)
      expect(
        Math.abs(
          (a1.rotate.currentTime as number) - (a2.rotate.currentTime as number)
        )
      ).toBeLessThan(50)
      expect(
        Math.abs(
          (a1.morph.currentTime as number) - (a2.morph.currentTime as number)
        )
      ).toBeLessThan(50)
    })
  })

  describe('<Spinner /> v2 AI variants', () => {
    it.each(['ai', 'ai-on-color'] as const)(
      'pins the %s rotate animation to startTime 0',
      async (variant) => {
        const { container } = await render(
          <SpinnerV2 renderTitle="Loading" variant={variant} />
        )

        expect(aiAnimation(container).startTime).toBe(0)
      }
    )

    it('syncs a delayed AI spinner', async () => {
      const { container } = await render(
        <SpinnerV2 renderTitle="Loading" variant="ai" delay={150} />
      )

      await vi.waitFor(() => {
        expect(container.querySelector('span[class*="aiSpin"]')).not.toBeNull()
      })
      expect(aiAnimation(container).startTime).toBe(0)
    })

    it('syncs when switching between circle and AI variants', async () => {
      const { container, rerender } = await render(
        <SpinnerV2 renderTitle="Loading" variant="default" />
      )
      expect(circleAnimations(container).rotate.startTime).toBe(0)

      await rerender(<SpinnerV2 renderTitle="Loading" variant="ai" />)
      expect(aiAnimation(container).startTime).toBe(0)
      expect(aiAnimation(container).currentTime as number).toBeGreaterThan(0)

      await rerender(<SpinnerV2 renderTitle="Loading" variant="default" />)
      const back = circleAnimations(container)
      expect(back.rotate.startTime).toBe(0)
      expect(back.morph.startTime).toBe(0)
    })

    it('re-syncs an AI spinner revealed from display: none', async () => {
      const { container } = await render(
        <div style={{ display: 'none' }}>
          <SpinnerV2 renderTitle="Hidden AI" variant="ai" />
        </div>
      )
      const wrapper = container.firstElementChild as HTMLElement
      await tick(100)
      wrapper.style.display = 'block'

      await vi.waitFor(() => {
        expect(aiAnimation(container).startTime).toBe(0)
      })
    })

    it('keeps the phase from a circle spinner into an AI spinner', async () => {
      const first = await render(<SpinnerV2 renderTitle="Loading" />)
      await tick(200)
      const before = circleAnimations(first.container).rotate
        .currentTime as number
      await first.unmount()

      const second = await render(<SpinnerV2 renderTitle="AI" variant="ai" />)
      const ai = aiAnimation(second.container)

      expect(ai.startTime).toBe(0)
      expect(ai.currentTime as number).toBeGreaterThanOrEqual(before)
    })
  })

  describe('cross-version handoff', () => {
    it('syncs v1 again if the `as` prop remounts its root element', async () => {
      const { container, rerender } = await render(
        <SpinnerV1 renderTitle="Loading" as="div" />
      )
      expect(circleAnimations(container).rotate.startTime).toBe(0)

      await rerender(<SpinnerV1 renderTitle="Loading" as="span" />)
      const after = circleAnimations(container)
      expect(after.rotate.startTime).toBe(0)
      expect(after.morph.startTime).toBe(0)
    })

    it('continues the phase from a v1 spinner into a v2 spinner', async () => {
      const first = await render(<SpinnerV1 renderTitle="Legacy" />)
      await tick(200)
      const before = circleAnimations(first.container)
      const rotateBefore = before.rotate.currentTime as number
      const morphBefore = before.morph.currentTime as number
      await first.unmount()

      const second = await render(<SpinnerV2 renderTitle="Current" />)
      const after = circleAnimations(second.container)

      expect(after.rotate.startTime).toBe(0)
      expect(after.morph.startTime).toBe(0)
      expect(after.rotate.currentTime as number).toBeGreaterThanOrEqual(
        rotateBefore
      )
      expect(after.morph.currentTime as number).toBeGreaterThanOrEqual(
        morphBefore
      )
      expect(
        Math.abs((after.rotate.currentTime as number) - timelineNow())
      ).toBeLessThan(50)
    })
  })

  describe('SSR and hydration', () => {
    const cases = [
      { name: 'v2 (latest)', Spinner: SpinnerV2, variant: 'default' },
      { name: 'v2 (latest) AI', Spinner: SpinnerV2, variant: 'ai' },
      { name: 'v1 (v11_6)', Spinner: SpinnerV1, variant: 'default' }
    ] as const

    it.each(cases)(
      'hydrates $name without warnings and then syncs',
      async ({ Spinner, variant }) => {
        const Example = () => (
          <Spinner renderTitle="Loading" variant={variant as never} />
        )

        const prevActEnv = (
          globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
        ).IS_REACT_ACT_ENVIRONMENT
        ;(
          globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
        ).IS_REACT_ACT_ENVIRONMENT = true

        let startTime: CSSNumberish | null = null
        try {
          const html = renderToString(<Example />)
          const container = document.createElement('div')
          container.innerHTML = html
          document.body.appendChild(container)

          let root: ReturnType<typeof hydrateRoot>
          await act(async () => {
            root = hydrateRoot(container, <Example />)
          })

          startTime =
            variant === 'ai'
              ? aiAnimation(container).startTime
              : circleAnimations(container).rotate.startTime

          await act(async () => {
            root!.unmount()
          })
          container.remove()
        } finally {
          ;(
            globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
          ).IS_REACT_ACT_ENVIRONMENT = prevActEnv
        }

        const unexpectedWarnings = consoleWarnMock.mock.calls.filter(
          (args: unknown[]) =>
            !String(args[0]).includes(
              'No theme provided for [InstUISettingsProvider]'
            )
        )

        expect(consoleErrorMock).not.toHaveBeenCalled()
        expect(unexpectedWarnings).toEqual([])
        expect(startTime).toBe(0)
      }
    )
  })
})
