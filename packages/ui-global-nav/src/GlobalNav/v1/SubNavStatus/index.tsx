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

import { useEffect, useState } from 'react'
import type { MouseEvent } from 'react'

import { useStyleNew } from '@instructure/emotion'
import {
  PresentationContent,
  ScreenReaderContent
} from '@instructure/ui-a11y-content'
import { Button } from '@instructure/ui-buttons/latest'
import { Spinner } from '@instructure/ui-spinner/latest'
import { Text } from '@instructure/ui-text/latest'

import type { SubNavStatusProps } from './props.js'
import generateStyle from './styles.js'

// a load that finishes sooner shows and announces nothing, so a fast panel doesn't flicker
// the default announcementDelay of SkeletonLoader, so both loading screens wait the same time
const LOADING_DELAY = 400

/**
---
private: true
id: GlobalNav.SubNavStatus
---
**/
const SubNavStatus = (props: SubNavStatusProps) => {
  const { status } = props

  const styles = useStyleNew({
    generateStyle,
    componentId: 'SubNav'
  })

  const [loadingVisible, setLoadingVisible] = useState(false)

  useEffect(() => {
    if (status.type !== 'loading') return undefined
    const timeout = setTimeout(() => setLoadingVisible(true), LOADING_DELAY)
    return () => clearTimeout(timeout)
  }, [status.type])

  if (status.type === 'loading') {
    return (
      <>
        {/* the region mounts empty, because screen readers skip a region that appears with its message */}
        <ScreenReaderContent role="status">
          {loadingVisible && status.label}
        </ScreenReaderContent>
        {loadingVisible && (
          <div css={styles?.status}>
            <Spinner size="small" renderTitle={status.label} />
            {/* the spinner's title and the region already give screen readers this text */}
            <PresentationContent>
              <Text size="small" color="secondary">
                {status.label}
              </Text>
            </PresentationContent>
          </div>
        )}
      </>
    )
  }

  return (
    <div css={styles?.status}>
      {/* screen readers read an alert when it appears, so the error is heard even when the panel opens with it */}
      <ScreenReaderContent role="alert">
        {[status.title, status.message].filter(Boolean).join(' ')}
      </ScreenReaderContent>
      <PresentationContent>
        <Text weight="bold">{status.title}</Text>
      </PresentationContent>
      {status.message && (
        <PresentationContent>
          <Text size="small" color="secondary">
            {status.message}
          </Text>
        </PresentationContent>
      )}
      {status.retry && (
        <Button
          color="secondary"
          size="small"
          // the cast is safe: the click event is typed for ViewProps, but React passes the DOM button's event
          onClick={(event) =>
            status.retry?.onClick(event as unknown as MouseEvent<HTMLElement>)
          }
        >
          {status.retry.label}
        </Button>
      )}
    </div>
  )
}

export default SubNavStatus
export { SubNavStatus }
