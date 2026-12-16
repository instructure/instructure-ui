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

import { useEffect, useRef, useState } from 'react'
import type { FocusEvent, SyntheticEvent } from 'react'

import { useStyleNew } from '@instructure/emotion'
import { ScreenReaderContent } from '@instructure/ui-a11y-content'
import {
  CloseButton,
  CondensedButton,
  IconButton
} from '@instructure/ui-buttons/latest'
import { findTabbable } from '@instructure/ui-dom-utils'
import {
  ChevronLeftInstUIIcon,
  PanelLeftCloseInstUIIcon
} from '@instructure/ui-icons'
import { callRenderProp } from '@instructure/ui-react-utils'

import type { GlobalNavSubNavStatus } from '../props.js'
import { SubNavItem } from '../SubNavItem/index.js'
import { SubNavSearch } from '../SubNavSearch/index.js'
import { SubNavStatus } from '../SubNavStatus/index.js'
import type { SubNavLevelProps } from './props.js'
import generateStyle from './styles.js'

// a load that finishes sooner shows and announces nothing, so a fast panel doesn't flicker
// the default announcementDelay of SkeletonLoader, so both loading screens wait the same time
// TODO: decide whether this delay becomes a theme token
const LOADING_DELAY = 400

/**
---
private: true
id: GlobalNav.SubNavLevel
---
**/
const SubNavLevel = (props: SubNavLevelProps) => {
  const {
    subNav,
    titleId,
    collapsible,
    closeSubNavLabel,
    onClose,
    back,
    onDrillIn,
    focusIntentRef
  } = props

  const styles = useStyleNew({
    generateStyle,
    componentId: 'SubNav'
  })

  const itemRefs = useRef(new Map<string, HTMLElement>())
  const closeRef = useRef<HTMLElement | null>(null)
  const focusInsideRef = useRef(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const bodyRef = useRef<HTMLDivElement>(null)
  const searchRef = useRef<HTMLInputElement | null>(null)

  const findFirstElement = () =>
    searchRef.current ??
    (findTabbable(bodyRef.current)[0] as HTMLElement | undefined) ??
    closeRef.current

  useEffect(() => {
    const root = rootRef.current
    const intent = focusIntentRef.current
    const firstElement = findFirstElement()
    if (intent?.target === 'rescue' || intent?.target === 'first') {
      focusIntentRef.current = undefined
      firstElement?.focus()
    } else if (intent?.target === 'item') {
      focusIntentRef.current = undefined
      ;(itemRefs.current.get(intent.itemID) ?? firstElement)?.focus()
    }

    return () => {
      // React fires no blur event for an element it removes, so the flag still says whether focus was inside
      // StrictMode runs this cleanup without removing the level, and then focus is still in it
      if (
        focusInsideRef.current &&
        !focusIntentRef.current &&
        !root?.contains(document.activeElement)
      ) {
        focusIntentRef.current = { target: 'rescue' }
      }
    }
  }, [focusIntentRef])

  // new content from the app, for example when loading ends, removes the focused element without a blur event
  useEffect(() => {
    const root = rootRef.current
    if (
      focusInsideRef.current &&
      root &&
      !root.contains(document.activeElement)
    ) {
      findFirstElement()?.focus()
    }
  })

  // the region mounts empty with the level, because screen readers skip a region that appears with its message
  const [loadedAnnouncement, setLoadedAnnouncement] = useState('')
  const previousStatusRef = useRef<GlobalNavSubNavStatus | undefined>(
    subNav.status
  )
  useEffect(() => {
    const previous = previousStatusRef.current
    previousStatusRef.current = subNav.status
    if (subNav.status) {
      // a region reads only changes, so the next load needs an empty one to announce the same text
      setLoadedAnnouncement('')
    } else if (previous?.type === 'loading') {
      setLoadedAnnouncement(previous.loadedLabel ?? '')
    }
  }, [subNav.status])

  const loading = subNav.status?.type === 'loading'
  const [loadingVisible, setLoadingVisible] = useState(false)
  useEffect(() => {
    if (!loading) return undefined
    const timeout = setTimeout(() => setLoadingVisible(true), LOADING_DELAY)
    return () => {
      clearTimeout(timeout)
      setLoadingVisible(false)
    }
  }, [loading])
  // the items stay until the loading screen shows, so a fast load or search doesn't empty the list
  const statusShown =
    subNav.status?.type === 'error' || (loading && loadingVisible)

  const handleBlur = (event: FocusEvent<HTMLDivElement>) => {
    focusInsideRef.current = event.currentTarget.contains(
      event.relatedTarget as Node | null
    )
  }

  const handleCloseRef = (element: Element | null) => {
    closeRef.current = element as HTMLElement | null
  }

  const handleSearchRef = (element: HTMLInputElement | null) => {
    searchRef.current = element
  }

  const items = subNav.items ?? []

  return (
    <div
      ref={rootRef}
      css={styles?.level}
      onFocus={() => {
        focusInsideRef.current = true
      }}
      onBlur={handleBlur}
    >
      <div css={styles?.header}>
        {back ? (
          <span css={styles?.back}>
            <CondensedButton
              color="secondary"
              size="small"
              // the design shows it as plain text, without a hover background
              themeOverride={{ secondaryGhostHoverBackground: 'transparent' }}
              renderIcon={<ChevronLeftInstUIIcon />}
              aria-label={back.label}
              // the cast is safe: the click event is typed for ViewProps, but React passes the DOM button's event
              onClick={(event) =>
                back.onClick(event as unknown as SyntheticEvent)
              }
            >
              {back.title}
            </CondensedButton>
          </span>
        ) : (
          <h2 id={titleId} css={styles?.title}>
            {subNav.title}
          </h2>
        )}
        {collapsible ? (
          <IconButton
            screenReaderLabel={closeSubNavLabel}
            renderIcon={PanelLeftCloseInstUIIcon}
            withBackground={false}
            withBorder={false}
            size="small"
            elementRef={handleCloseRef}
            // the cast is safe: the click event is typed for ViewProps, but React passes the DOM button's event
            onClick={(event) => onClose(event as unknown as SyntheticEvent)}
          />
        ) : (
          <CloseButton
            screenReaderLabel={closeSubNavLabel}
            size="small"
            elementRef={handleCloseRef}
            // the cast is safe: the click event is typed for ViewProps, but React passes the DOM button's event
            onClick={(event) => onClose(event as unknown as SyntheticEvent)}
          />
        )}
      </div>
      {back && (
        <h2 id={titleId} css={styles?.title}>
          {subNav.title}
        </h2>
      )}
      <div css={styles?.divider} />
      {subNav.search && (
        <SubNavSearch search={subNav.search} inputRef={handleSearchRef} />
      )}
      <div ref={bodyRef} css={styles?.body}>
        {subNav.status && (
          <SubNavStatus
            // a new screen remounts, which announces it again
            key={subNav.status.type}
            status={subNav.status}
            loadingVisible={loadingVisible}
          />
        )}
        {/* the content keeps its place next to the status, so it doesn't remount when a load starts */}
        {statusShown ? null : subNav.renderContent !== undefined ? (
          callRenderProp(subNav.renderContent)
        ) : (
          <>
            {items.length > 0 && (
              <ul css={styles?.items}>
                {items.map((item) => (
                  <SubNavItem
                    key={item.itemID}
                    item={item}
                    elementRef={(element) => {
                      if (element) {
                        itemRefs.current.set(item.itemID, element)
                      } else {
                        itemRefs.current.delete(item.itemID)
                      }
                    }}
                    onDrillIn={onDrillIn}
                  />
                ))}
              </ul>
            )}
            {subNav.renderAfterItems !== undefined && (
              <div css={styles?.afterItems}>
                {callRenderProp(subNav.renderAfterItems)}
              </div>
            )}
          </>
        )}
      </div>
      {subNav.renderFooter !== undefined && (
        <div css={styles?.footer}>{callRenderProp(subNav.renderFooter)}</div>
      )}
      <ScreenReaderContent role="status">
        {loadedAnnouncement}
      </ScreenReaderContent>
    </div>
  )
}

export default SubNavLevel
export { SubNavLevel }
