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

import { forwardRef, useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { MouseEvent, SyntheticEvent } from 'react'
import { useStyleNew } from '@instructure/emotion'
import { omitProps, useDeterministicId } from '@instructure/ui-react-utils'

import type {
  GlobalNavMainNavItem,
  GlobalNavProps,
  GlobalNavSubNav
} from './props.js'
import { allowedProps } from './props.js'
import generateStyle, { generateMainNavStyle } from './styles.js'
import { AccountItem } from './AccountItem/index.js'
import { AccountPanel } from './AccountPanel/index.js'
import { CollapseButton } from './CollapseButton/index.js'
import { CollapsedSubNav } from './CollapsedSubNav/index.js'
import { InstitutionLogo } from './InstitutionLogo/index.js'
import { MainNavItem } from './MainNavItem/index.js'
import { SubNav } from './SubNav/index.js'
import type { FocusIntent } from './SubNav/props.js'
import { useSubNavContentRequest } from './utils/useSubNavContentRequest.js'
import { useCollapsePhase } from './utils/useCollapsePhase.js'

// React 18 warns about useLayoutEffect on the server, where there is no layout to measure
const useClientLayoutEffect =
  typeof window === 'undefined' ? useEffect : useLayoutEffect

/**
---
category: components
---
**/
const GlobalNav = forwardRef<HTMLElement, GlobalNavProps>(
  (props: GlobalNavProps, ref) => {
    const {
      label,
      collapsed,
      onCollapse,
      collapseLabel,
      expandLabel,
      backLabel,
      closeSubNavLabel,
      collapseSubNavLabel,
      expandSubNavLabel,
      openSubNav,
      onSubNavChange,
      onRequestSubNavContent,
      items,
      logo,
      account,
      themeOverride
    } = props

    const findPanel = (
      itemID: string | undefined
    ): { itemID: string; subNav: GlobalNavSubNav } | undefined => {
      // the account panel is a SubNav with the account content, so it shares the panel frame and the focus rules
      if (account && itemID === account.itemID) {
        return {
          itemID: account.itemID,
          subNav: {
            title: account.label,
            renderContent: () => <AccountPanel account={account} />
          }
        }
      }
      const item = items.find((item) => item.itemID === itemID && item.subNav)
      return item?.subNav && { itemID: item.itemID, subNav: item.subNav }
    }
    const openPanel = findPanel(openSubNav)

    const railRef = useRef<HTMLDivElement>(null)
    const phase = useCollapsePhase(collapsed, railRef)
    // the sizes animate while the full content is still there, the icon-only content waits for the end
    const compact = phase !== 'expanded' && phase !== 'expanding'
    const iconOnly = phase === 'collapsed'
    const animating = phase !== 'expanded' && phase !== 'collapsed'

    // the panel stays while it closes, so its width can animate
    const panelPhase = useCollapsePhase(!openPanel, railRef)
    const [lastPanelID, setLastPanelID] = useState(openPanel?.itemID)
    if (openPanel && openPanel.itemID !== lastPanelID) {
      setLastPanelID(openPanel.itemID)
    }
    const renderedPanel =
      openPanel ??
      (panelPhase !== 'collapsed' ? findPanel(lastPanelID) : undefined)
    const panelShut = panelPhase !== 'expanded' && panelPhase !== 'expanding'
    const panelAnimating =
      panelPhase !== 'expanded' && panelPhase !== 'collapsed'

    const styles = useStyleNew({
      generateStyle,
      themeOverride,
      params: { collapsed: compact, subNavOpen: !!renderedPanel },
      componentId: 'GlobalNav',
      displayName: 'GlobalNav'
    })

    // MainNav is a separate token set, and useStyleNew reads one set per call
    const mainNavStyles = useStyleNew({
      generateStyle: generateMainNavStyle,
      params: { collapsed: compact, logoMark: !!logo.src },
      componentId: 'MainNav'
    })

    const getId = useDeterministicId('GlobalNav')
    const subNavId = getId('GlobalNav-subNav')
    const titleId = getId('GlobalNav-subNavTitle')

    const focusIntentRef = useRef<FocusIntent>()
    const triggerRefs = useRef(new Map<string, HTMLElement>())
    const renderedSubNavRef = useRef<string>()
    const headerRef = useRef<HTMLDivElement>(null)
    const collapseButtonRef = useRef<Element | null>(null)

    const { getContentRequestHandlers, skipNextFocus } =
      useSubNavContentRequest(onRequestSubNavContent, openSubNav)

    // the SubNav buttons line up with the rail's collapse button, whose position depends on the logo
    const updateCollapseButtonTop = () => {
      const rail = railRef.current
      const button = collapseButtonRef.current
      if (!rail || !button) return
      const buttonRect = button.getBoundingClientRect()
      const top =
        buttonRect.top - rail.getBoundingClientRect().top - rail.clientTop
      rail.style.setProperty('--globalNav-collapseButtonTop', `${top}px`)
      rail.style.setProperty(
        '--globalNav-collapseButtonHeight',
        `${buttonRect.height}px`
      )
    }

    // after every render, because the theme and the collapsed state move the button,
    // and before paint, so a SubNav that is open on page load doesn't jump
    useClientLayoutEffect(updateCollapseButtonTop)

    // the header also resizes without a render, for example when the logo image loads
    useEffect(() => {
      const header = headerRef.current
      if (!header || typeof ResizeObserver === 'undefined') return
      const observer = new ResizeObserver(updateCollapseButtonTop)
      observer.observe(header)
      return () => observer.disconnect()
    }, [])

    // the SubNav of the current page collapses to a strip, other SubNavs close completely
    const currentSectionID =
      items.find((item) => item.current && item.subNav)?.itemID ??
      (account?.current ? account.itemID : undefined)
    const collapsible =
      !!renderedPanel && renderedPanel.itemID === currentSectionID

    useEffect(() => {
      const intent = focusIntentRef.current
      // an intent lives for one commit, so a change that the app ignores doesn't move focus later
      focusIntentRef.current = undefined
      const closedID = renderedSubNavRef.current
      renderedSubNavRef.current = openPanel?.itemID

      if (
        !openPanel &&
        closedID !== undefined &&
        (intent?.target === 'trigger' || intent?.target === 'rescue')
      ) {
        const trigger = triggerRefs.current.get(closedID)
        if (trigger && trigger !== document.activeElement) {
          skipNextFocus()
          trigger.focus()
        }
      }
    })

    const toggleSubNav = (event: SyntheticEvent, itemID: string) => {
      const next = openSubNav === itemID ? undefined : itemID
      focusIntentRef.current = next
        ? { target: 'first' }
        : { target: 'trigger' }
      onSubNavChange?.(event, next)
      if (next) onRequestSubNavContent?.(event, next)
    }

    const handleItemActivate = (
      event: MouseEvent<HTMLElement>,
      item: GlobalNavMainNavItem
    ) => {
      if (item.subNav) {
        toggleSubNav(event, item.itemID)
      } else if (
        openPanel &&
        // a link opened in a new tab or window keeps the SubNav open
        !(event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
      ) {
        focusIntentRef.current = { target: 'none' }
        onSubNavChange?.(event, undefined)
      }
    }

    const handleSubNavClose = (event: SyntheticEvent) => {
      focusIntentRef.current = { target: 'trigger' }
      onSubNavChange?.(event, undefined)
    }

    const handleSubNavExpand = (event: SyntheticEvent) => {
      if (!currentSectionID) return
      focusIntentRef.current = { target: 'first' }
      onSubNavChange?.(event, currentSectionID)
      onRequestSubNavContent?.(event, currentSectionID)
    }

    return (
      <nav
        {...omitProps(props, allowedProps)}
        ref={ref}
        aria-label={label}
        css={styles?.globalNav}
      >
        <div ref={railRef} css={styles?.rail}>
          <div css={mainNavStyles?.mainNav}>
            <div ref={headerRef} css={mainNavStyles?.header}>
              <InstitutionLogo
                logo={logo}
                collapsed={iconOnly}
                compact={compact}
                animating={animating}
              />
              <CollapseButton
                collapsed={collapsed}
                compact={compact}
                collapseLabel={collapseLabel}
                expandLabel={expandLabel}
                onCollapse={onCollapse}
                elementRef={(element) => {
                  collapseButtonRef.current = element
                }}
              />
            </div>
            {!iconOnly && <div css={mainNavStyles?.divider} />}
            <ul css={mainNavStyles?.items}>
              {items.map((item) => (
                <MainNavItem
                  key={item.itemID}
                  item={item}
                  collapsed={iconOnly}
                  compact={compact}
                  animating={animating}
                  open={openSubNav === item.itemID}
                  subNavId={
                    openPanel?.itemID === item.itemID ? subNavId : undefined
                  }
                  onActivate={handleItemActivate}
                  contentRequestHandlers={
                    item.subNav
                      ? getContentRequestHandlers(item.itemID)
                      : undefined
                  }
                  elementRef={(element) => {
                    if (element) {
                      triggerRefs.current.set(item.itemID, element)
                    } else {
                      triggerRefs.current.delete(item.itemID)
                    }
                  }}
                />
              ))}
            </ul>
            {account && (
              <div css={mainNavStyles?.account}>
                <AccountItem
                  account={account}
                  collapsed={iconOnly}
                  compact={compact}
                  animating={animating}
                  open={openSubNav === account.itemID}
                  panelId={
                    openPanel?.itemID === account.itemID ? subNavId : undefined
                  }
                  onActivate={(event) => toggleSubNav(event, account.itemID)}
                  contentRequestHandlers={getContentRequestHandlers(
                    account.itemID
                  )}
                  elementRef={(element) => {
                    if (element) {
                      triggerRefs.current.set(account.itemID, element)
                    } else {
                      triggerRefs.current.delete(account.itemID)
                    }
                  }}
                />
              </div>
            )}
          </div>
          {renderedPanel ? (
            <SubNav
              key={renderedPanel.itemID}
              subNav={renderedPanel.subNav}
              subNavId={subNavId}
              titleId={titleId}
              collapsible={collapsible}
              closeSubNavLabel={
                collapsible
                  ? collapseSubNavLabel ?? closeSubNavLabel
                  : closeSubNavLabel
              }
              backLabel={backLabel}
              onClose={handleSubNavClose}
              focusIntentRef={focusIntentRef}
              shut={panelShut}
              toStrip={!!currentSectionID}
              animating={panelAnimating}
              closing={!openPanel}
            />
          ) : (
            currentSectionID && (
              <CollapsedSubNav
                label={expandSubNavLabel}
                onExpand={handleSubNavExpand}
              />
            )
          )}
        </div>
      </nav>
    )
  }
)

GlobalNav.displayName = 'GlobalNav'

export default GlobalNav
export { GlobalNav }
