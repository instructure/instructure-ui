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

import { render } from 'vitest-browser-react'
import { page } from 'vitest/browser'
import { fireEvent } from '@testing-library/dom'
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'

import { FocusRegion } from '../FocusRegion.js'

describe('FocusRegion', () => {
  let container: HTMLElement
  let focusRegion: FocusRegion

  beforeEach(async () => {
    await render(
      <div data-testid="container">
        <button data-testid="button1">Button 1</button>
        <button data-testid="button2">Button 2</button>
      </div>
    )
    container = page.getByTestId('container').element() as HTMLElement
  })

  afterEach(() => {
    if (focusRegion) {
      focusRegion.deactivate()
    }
  })

  describe('constructor options', () => {
    it('should create FocusRegion with default options', () => {
      focusRegion = new FocusRegion(container, {})
      expect(focusRegion.id).toBeDefined()
      expect(focusRegion.focused).toBe(false)
    })

    it('should handle shouldCloseOnDocumentClick option', async () => {
      const onDismiss = vi.fn()
      focusRegion = new FocusRegion(container, {
        shouldCloseOnDocumentClick: true,
        onDismiss
      })

      focusRegion.activate()

      // Click outside the container
      const outsideElement = document.createElement('div')
      document.body.appendChild(outsideElement)

      fireEvent.mouseDown(outsideElement)
      fireEvent.click(outsideElement, { button: 0, detail: 1 })

      await vi.waitFor(() => {
        expect(onDismiss).toHaveBeenCalledWith(expect.any(Object), true)
      })

      document.body.removeChild(outsideElement)
    })

    it('should not close on document click when shouldCloseOnDocumentClick is false', async () => {
      const onDismiss = vi.fn()
      focusRegion = new FocusRegion(container, {
        shouldCloseOnDocumentClick: false,
        onDismiss
      })

      focusRegion.activate()

      // Click outside the container
      const outsideElement = document.createElement('div')
      document.body.appendChild(outsideElement)

      fireEvent.click(outsideElement, { button: 0, detail: 1 })

      // Wait a bit to ensure no dismiss is called
      await new Promise((resolve) => setTimeout(resolve, 50))
      expect(onDismiss).not.toHaveBeenCalled()

      document.body.removeChild(outsideElement)
    })

    it('should handle shouldCloseOnEscape option', async () => {
      const onDismiss = vi.fn()
      focusRegion = new FocusRegion(container, {
        shouldCloseOnEscape: true,
        onDismiss
      })

      focusRegion.activate()

      fireEvent.keyUp(document, { keyCode: 27 }) // ESC key

      await vi.waitFor(() => {
        expect(onDismiss).toHaveBeenCalledWith(expect.any(Object), undefined)
      })
    })

    it('should not close on escape when shouldCloseOnEscape is false', async () => {
      const onDismiss = vi.fn()
      focusRegion = new FocusRegion(container, {
        shouldCloseOnEscape: false,
        onDismiss
      })

      focusRegion.activate()

      fireEvent.keyUp(document, { keyCode: 27 }) // ESC key

      // Wait a bit to ensure no dismiss is called
      await new Promise((resolve) => setTimeout(resolve, 50))
      expect(onDismiss).not.toHaveBeenCalled()
    })

    it('should handle isTooltip option for escape key behavior', async () => {
      const onDismiss = vi.fn()
      focusRegion = new FocusRegion(container, {
        shouldCloseOnEscape: true,
        isTooltip: true,
        onDismiss
      })

      focusRegion.activate()

      const escapeEvent = new KeyboardEvent('keyup', { keyCode: 27 })
      const stopPropagationSpy = vi.spyOn(escapeEvent, 'stopPropagation')

      fireEvent(document, escapeEvent)

      await vi.waitFor(() => {
        expect(stopPropagationSpy).toHaveBeenCalled()
        expect(onDismiss).toHaveBeenCalled()
      })
    })

    it('should handle file input focus with escape key', async () => {
      const { container: fileContainer } = await render(
        <div data-testid="file-container">
          <input type="file" data-testid="file-input" />
        </div>
      )

      const fileInput = page.getByTestId('file-input').element()
      const fileRegion = new FocusRegion(fileContainer, {
        shouldCloseOnEscape: true,
        onDismiss: vi.fn()
      })

      fileRegion.activate()
      fileInput.focus()

      const blurSpy = vi.spyOn(fileInput, 'blur')

      fireEvent.keyUp(document, { keyCode: 27 })

      await vi.waitFor(() => {
        expect(blurSpy).toHaveBeenCalled()
      })

      fileRegion.deactivate()
    })

    it('should handle onDismiss callback', async () => {
      const onDismiss = vi.fn()
      focusRegion = new FocusRegion(container, { onDismiss })

      focusRegion.activate()
      focusRegion.handleDismiss(new KeyboardEvent('keyup') as any)

      expect(onDismiss).toHaveBeenCalledWith(expect.any(Object), undefined)
    })

    it('should handle iframe clicks for dismissal', async () => {
      const onDismiss = vi.fn()
      focusRegion = new FocusRegion(container, {
        shouldCloseOnDocumentClick: true,
        onDismiss
      })

      const iframe = document.createElement('iframe')
      document.body.appendChild(iframe)

      focusRegion.activate()
      focusRegion.handleFrameClick(new MouseEvent('click') as any, iframe)

      await vi.waitFor(() => {
        expect(onDismiss).toHaveBeenCalledWith(expect.any(Object), true)
      })

      document.body.removeChild(iframe)
    })
  })

  describe('document click dismissal', () => {
    const click = (el: Element) => fireEvent.click(el, { button: 0, detail: 1 })
    let outside: HTMLElement

    beforeEach(() => {
      outside = document.createElement('div')
      document.body.appendChild(outside)
    })

    afterEach(() => {
      outside.remove()
    })

    it('should dismiss on mousedown and click outside the region', () => {
      const onDismiss = vi.fn()
      focusRegion = new FocusRegion(container, {
        shouldCloseOnDocumentClick: true,
        onDismiss
      })
      focusRegion.activate()

      fireEvent.mouseDown(outside)
      click(outside)

      expect(onDismiss).toHaveBeenCalledTimes(1)
    })

    it('should not dismiss when the region is activated after mousedown and the click is inside', () => {
      const onDismiss = vi.fn()
      focusRegion = new FocusRegion(container, {
        shouldCloseOnDocumentClick: true,
        onDismiss
      })
      const button = page.getByTestId('button1').element()

      fireEvent.mouseDown(button)
      focusRegion.activate()
      click(button)

      expect(onDismiss).not.toHaveBeenCalled()
    })

    it('should not dismiss when the region is activated after mousedown, even if the click is outside', () => {
      const onDismiss = vi.fn()
      focusRegion = new FocusRegion(container, {
        shouldCloseOnDocumentClick: true,
        onDismiss
      })

      // e.g. a stacked dialog closing on mouseup hands control back to this region
      fireEvent.mouseDown(outside)
      focusRegion.activate()
      click(outside)

      expect(onDismiss).not.toHaveBeenCalled()
    })

    it('should dismiss on a later click that has its own mousedown outside', () => {
      const onDismiss = vi.fn()
      focusRegion = new FocusRegion(container, {
        shouldCloseOnDocumentClick: true,
        onDismiss
      })

      fireEvent.mouseDown(outside)
      focusRegion.activate()
      click(outside)
      fireEvent.mouseDown(outside)
      click(outside)

      expect(onDismiss).toHaveBeenCalledTimes(1)
    })

    it('should not dismiss when the clicked element is removed by a click handler', () => {
      const onDismiss = vi.fn()
      focusRegion = new FocusRegion(container, {
        shouldCloseOnDocumentClick: true,
        onDismiss
      })
      const button = page.getByTestId('button1').element()
      button.addEventListener('click', () => button.remove())
      focusRegion.activate()

      // missed mousedown: the decision relies on the click event path
      click(button)
      expect(onDismiss).not.toHaveBeenCalled()

      // seen mousedown: the decision was already made before removal
      const button2 = page.getByTestId('button2').element()
      button2.addEventListener('click', () => button2.remove())
      fireEvent.mouseDown(button2)
      click(button2)
      expect(onDismiss).not.toHaveBeenCalled()
    })

    it('should not dismiss when a drag starts inside and ends outside the region', () => {
      const onDismiss = vi.fn()
      focusRegion = new FocusRegion(container, {
        shouldCloseOnDocumentClick: true,
        onDismiss
      })
      focusRegion.activate()

      fireEvent.mouseDown(page.getByTestId('button1').element())
      // the browser dispatches click on the common ancestor of mousedown and mouseup
      click(document.body)

      expect(onDismiss).not.toHaveBeenCalled()
    })

    it('should not reuse a previous mousedown result for a later click', () => {
      const onDismiss = vi.fn()
      focusRegion = new FocusRegion(container, {
        shouldCloseOnDocumentClick: true,
        onDismiss
      })
      const button = page.getByTestId('button1').element()
      focusRegion.activate()

      fireEvent.mouseDown(button)
      click(button)
      // this click has no mousedown of its own, so the earlier one doesn't apply
      click(outside)

      expect(onDismiss).not.toHaveBeenCalled()
    })

    it('should drop a stale mousedown result when the region is reactivated', () => {
      const onDismiss = vi.fn()
      focusRegion = new FocusRegion(container, {
        shouldCloseOnDocumentClick: true,
        onDismiss
      })
      focusRegion.activate()
      fireEvent.mouseDown(outside)

      focusRegion.deactivate()
      focusRegion.activate()
      click(outside)

      expect(onDismiss).not.toHaveBeenCalled()
    })
  })

  describe('activation and deactivation', () => {
    it('should track active state correctly', () => {
      focusRegion = new FocusRegion(container, {})

      expect(focusRegion.focused).toBe(false)

      focusRegion.activate()
      expect(focusRegion.focused).toBe(true)

      focusRegion.deactivate()
      expect(focusRegion.focused).toBe(false)
    })

    it('should handle deactivation with keyboard option', () => {
      focusRegion = new FocusRegion(container, {})

      focusRegion.activate()
      focusRegion.deactivate({ keyboard: false })

      expect(focusRegion.focused).toBe(false)
    })
  })

  describe('updateElement', () => {
    it('should update element and options', () => {
      focusRegion = new FocusRegion(container, {
        shouldCloseOnDocumentClick: false
      })

      const newContainer = document.createElement('div')
      const newOptions = {
        shouldCloseOnDocumentClick: true,
        shouldCloseOnEscape: true
      }

      focusRegion.updateElement(newContainer, newOptions)

      // The internal state should be updated
      expect(focusRegion).toBeDefined()
    })

    it('should not add event listeners when updateElement is called on inactive region', async () => {
      const onDismiss = vi.fn()
      focusRegion = new FocusRegion(container, {
        shouldCloseOnDocumentClick: false,
        shouldCloseOnEscape: false,
        onDismiss
      })

      // Do NOT activate the region - it should remain inactive
      expect(focusRegion.focused).toBe(false)

      // Update element with options that would add listeners if region was active
      const newContainer = document.createElement('div')
      const newOptions = {
        shouldCloseOnDocumentClick: true,
        shouldCloseOnEscape: true,
        onDismiss
      }

      focusRegion.updateElement(newContainer, newOptions)

      // Region should still be inactive
      expect(focusRegion.focused).toBe(false)

      // Click outside the container - should NOT dismiss since no listeners were added
      const outsideElement = document.createElement('div')
      document.body.appendChild(outsideElement)

      fireEvent.click(outsideElement, { button: 0, detail: 1 })

      fireEvent.keyUp(document, { keyCode: 27 })
      expect(onDismiss).not.toHaveBeenCalled()

      document.body.removeChild(outsideElement)
    })
  })

  describe('keyboardFocusable', () => {
    it('should detect keyboard focusable elements', () => {
      focusRegion = new FocusRegion(container, {})

      expect(focusRegion.keyboardFocusable).toBe(true)
    })

    it('should return false for non-focusable containers', async () => {
      await render(<div data-testid="empty"></div>)
      const emptyElement = page.getByTestId('empty').element()

      focusRegion = new FocusRegion(emptyElement, {})

      expect(focusRegion.keyboardFocusable).toBe(false)
    })
  })
})
