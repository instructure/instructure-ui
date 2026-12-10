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

import { describe, it, expect, afterEach } from 'vitest'

import { syncSpinnerAnimations } from '../syncSpinnerAnimations'

const KEYFRAMES_ID = 'sync-spinner-test-keyframes'

const mount = (html: string) => {
  const host = document.createElement('div')
  host.innerHTML = html
  document.body.appendChild(host)
  return host
}

const tick = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

describe('syncSpinnerAnimations', () => {
  const hosts: HTMLElement[] = []

  const track = (host: HTMLElement) => {
    hosts.push(host)
    return host
  }

  afterEach(() => {
    hosts.splice(0).forEach((host) => host.remove())
    document.getElementById(KEYFRAMES_ID)?.remove()
  })

  const addKeyframes = () => {
    const style = document.createElement('style')
    style.id = KEYFRAMES_ID
    style.textContent = '@keyframes sync-test-spin { to { opacity: 0.5 } }'
    document.head.appendChild(style)
  }

  const animationOf = (el: Element) => el.getAnimations()[0]

  it('pins running infinite CSS animations to the timeline origin', async () => {
    addKeyframes()
    const host = track(
      mount(
        '<div id="a" style="animation: sync-test-spin 2s linear infinite"></div>'
      )
    )
    const el = host.querySelector('#a')!
    await tick(120)
    const animation = animationOf(el)
    expect(animation.startTime).not.toBe(0)

    syncSpinnerAnimations(host)

    expect(animation.startTime).toBe(0)
    expect(animation.currentTime as number).toBeGreaterThan(100)
  })

  it('does not modify paused CSS animations', async () => {
    addKeyframes()
    const host = track(
      mount(
        '<div id="a" style="animation: sync-test-spin 2s linear infinite paused"></div>'
      )
    )
    const animation = animationOf(host.querySelector('#a')!)
    expect(animation.playState).toBe('paused')
    const before = animation.startTime

    syncSpinnerAnimations(host)

    expect(animation.startTime).toBe(before)
  })

  it('does not modify finite CSS animations (reduced motion clamp)', async () => {
    addKeyframes()
    const host = track(
      mount(
        '<div id="a" style="animation: sync-test-spin 2s linear 1; animation-fill-mode: forwards"></div>'
      )
    )
    await tick(60)
    const animation = animationOf(host.querySelector('#a')!)
    const before = animation.startTime
    expect(before).not.toBe(0)

    syncSpinnerAnimations(host)

    expect(animation.startTime).toBe(before)
  })

  it('does not modify non-CSS Web Animations', async () => {
    const host = track(mount('<div id="a"></div>'))
    const el = host.querySelector('#a') as HTMLElement
    const animation = el.animate([{ opacity: 1 }, { opacity: 0.5 }], {
      duration: 2000,
      iterations: Infinity
    })
    await tick(60)
    const before = animation.startTime
    expect(before).not.toBe(0)

    syncSpinnerAnimations(host)

    expect(animation.startTime).toBe(before)
  })

  it('syncs animations on descendants', async () => {
    addKeyframes()
    const host = track(
      mount(
        '<div><span id="a" style="animation: sync-test-spin 2s linear infinite"></span></div>'
      )
    )
    await tick(60)

    syncSpinnerAnimations(host.firstElementChild)

    expect(animationOf(host.querySelector('#a')!).startTime).toBe(0)
  })

  it('does not throw for null', () => {
    expect(() => syncSpinnerAnimations(null)).not.toThrow()
  })

  it('does not throw for a disconnected element', () => {
    expect(() =>
      syncSpinnerAnimations(document.createElement('div'))
    ).not.toThrow()
  })

  it('does not throw when getAnimations is unavailable', () => {
    const host = track(mount('<div id="a"></div>'))
    const el = host.querySelector('#a') as HTMLElement
    Object.defineProperty(el, 'getAnimations', { value: undefined })

    expect(() => syncSpinnerAnimations(el)).not.toThrow()
  })

  it('skips animations whose timeline is not the document timeline or without effect', () => {
    const host = track(mount('<div id="a"></div>'))
    const el = host.querySelector('#a') as HTMLElement
    const otherTimelineAnim = {
      animationName: 'spin',
      playState: 'running',
      timeline: { currentTime: 100 },
      effect: { getComputedTiming: () => ({ iterations: Infinity }) },
      startTime: 42
    }
    const missingEffectAnim = {
      animationName: 'spin',
      playState: 'running',
      timeline: document.timeline,
      effect: null,
      startTime: 42
    }
    Object.defineProperty(el, 'getAnimations', {
      value: () => [otherTimelineAnim, missingEffectAnim]
    })

    syncSpinnerAnimations(el)

    expect(otherTimelineAnim.startTime).toBe(42)
    expect(missingEffectAnim.startTime).toBe(42)
  })
})
