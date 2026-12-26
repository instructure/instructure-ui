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

import { createRef, useState } from 'react'
import { render } from 'vitest-browser-react'
import { page, userEvent } from 'vitest/browser'
import { describe, it, expect, vi, afterEach } from 'vitest'
import { runAxeCheck } from '@instructure/ui-axe-check'

import { GlobalNav } from '@instructure/ui-global-nav/latest'
import type { GlobalNavSubNavStatus } from '@instructure/ui-global-nav/latest'

const requiredProps = {
  label: 'Main navigation',
  collapsed: false,
  onCollapse: vi.fn(),
  collapseLabel: 'Collapse navigation',
  expandLabel: 'Expand navigation',
  backLabel: (title: string) => `Back to ${title}`,
  closeSubNavLabel: 'Close sub navigation',
  expandSubNavLabel: 'Open sub navigation',
  items: [],
  logo: { name: 'Canvas' }
}

const coursesItem = (status?: GlobalNavSubNavStatus) => ({
  itemID: 'courses',
  icon: null,
  label: 'Courses',
  subNav: { title: 'Courses', status, items: [] }
})

describe('<GlobalNav />', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('should render a navigation landmark named by the label', async () => {
    await render(<GlobalNav {...requiredProps} />)
    const nav = page.getByRole('navigation', { name: 'Main navigation' })
    await expect.element(nav).toBeInTheDocument()
  })

  it('should forward the ref to the nav element', async () => {
    const ref = createRef<HTMLElement>()
    await render(<GlobalNav {...requiredProps} ref={ref} />)
    expect(ref.current?.tagName).toBe('NAV')
  })

  it('should be accessible', async () => {
    const { container } = await render(<GlobalNav {...requiredProps} />)
    const axeCheck = await runAxeCheck(container)
    expect(axeCheck).toBe(true)
  })

  it('should wait before showing and announcing the loading status', async () => {
    vi.useFakeTimers()
    const { container } = await render(
      <GlobalNav
        {...requiredProps}
        items={[coursesItem({ type: 'loading', label: 'Loading courses' })]}
        openSubNav="courses"
      />
    )
    const status = container.querySelector('[role="status"]')

    await vi.advanceTimersByTimeAsync(399)
    expect(container.textContent).not.toContain('Loading courses')

    await vi.advanceTimersByTimeAsync(1)
    expect(status?.textContent).toBe('Loading courses')
  })

  it('should call the retry of the error status', async () => {
    const onClick = vi.fn()
    await render(
      <GlobalNav
        {...requiredProps}
        items={[
          coursesItem({
            type: 'error',
            title: "Courses didn't load",
            retry: { label: 'Try again', onClick }
          })
        ]}
        openSubNav="courses"
      />
    )

    await page.getByRole('button', { name: 'Try again' }).click()
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('should call onRequestSubNavContent when focus rests on an item', async () => {
    vi.useFakeTimers()
    const onRequestSubNavContent = vi.fn()
    await render(
      <GlobalNav
        {...requiredProps}
        items={[coursesItem()]}
        onRequestSubNavContent={onRequestSubNavContent}
      />
    )

    page.getByRole('button', { name: 'Courses' }).element().focus()
    await vi.advanceTimersByTimeAsync(199)
    expect(onRequestSubNavContent).not.toHaveBeenCalled()

    await vi.advanceTimersByTimeAsync(1)
    expect(onRequestSubNavContent).toHaveBeenCalledWith(
      expect.anything(),
      'courses'
    )
  })

  it('should focus the SubNav container on pointer open and the first item on keyboard open', async () => {
    const Controlled = () => {
      const [openSubNav, setOpenSubNav] = useState<string | undefined>()
      return (
        <GlobalNav
          {...requiredProps}
          openSubNav={openSubNav}
          onSubNavChange={(_e, id) => setOpenSubNav(id)}
          items={[
            {
              itemID: 'courses',
              icon: null,
              label: 'Courses',
              subNav: {
                title: 'Courses',
                items: [{ itemID: 'bio', label: 'Biology 101', href: '#bio' }]
              }
            }
          ]}
        />
      )
    }

    await render(<Controlled />)

    // Pointer click should not focus the first child link directly
    const trigger = page.getByRole('button', { name: 'Courses' })
    await trigger.click()
    const firstLink = page.getByRole('link', { name: 'Biology 101' })
    await expect.element(firstLink).toBeInTheDocument()
    expect(document.activeElement).not.toBe(firstLink.element())

    // Close via pointer click
    await page.getByRole('button', { name: 'Close sub navigation' }).click()

    // Keyboard activation (Enter) should move focus to the first child item
    ;(trigger.element() as HTMLElement).focus()
    await userEvent.keyboard('{Enter}')
    await expect.element(firstLink).toHaveFocus()
  })

  it('should prevent host a:focus underline rules from leaking onto SubNavItem links', async () => {
    const style = document.createElement('style')
    style.textContent = 'a:focus { text-decoration: underline; }'
    document.head.appendChild(style)

    try {
      await render(
        <GlobalNav
          {...requiredProps}
          openSubNav="courses"
          items={[
            {
              itemID: 'courses',
              icon: null,
              label: 'Courses',
              subNav: {
                title: 'Courses',
                items: [{ itemID: 'bio', label: 'Biology 101', href: '#bio' }]
              }
            }
          ]}
        />
      )
      const link = page
        .getByRole('link', { name: 'Biology 101' })
        .element() as HTMLElement
      link.focus()
      expect(getComputedStyle(link).textDecorationLine).toBe('none')
    } finally {
      style.remove()
    }
  })
})
