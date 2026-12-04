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
import type { KeyboardEvent } from 'react'

import { useStyleNew } from '@instructure/emotion'
import { ScreenReaderContent } from '@instructure/ui-a11y-content'
import { SearchInstUIIcon } from '@instructure/ui-icons'
import { TextInput } from '@instructure/ui-text-input/latest'

import type { SubNavSearchProps } from './props.js'
import generateStyle from './styles.js'

// screen readers would otherwise read a new count on every keystroke
// 500 ms after the last change is the delay the GlobalNav search design draft suggests
const RESULTS_DELAY = 500

/**
---
private: true
id: GlobalNav.SubNavSearch
---
**/
const SubNavSearch = (props: SubNavSearchProps) => {
  const { search, onClose } = props

  const styles = useStyleNew({
    generateStyle,
    componentId: 'SubNav'
  })

  const [resultsAnnouncement, setResultsAnnouncement] = useState(
    search.resultsLabel
  )
  useEffect(() => {
    const timeout = setTimeout(
      () => setResultsAnnouncement(search.resultsLabel),
      RESULTS_DELAY
    )
    return () => clearTimeout(timeout)
  }, [search.value, search.resultsLabel])

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key !== 'Escape') return
    // not every browser clears a search field on Escape, and the app owns the value
    event.preventDefault()
    if (search.value) {
      search.onChange(event, '')
    } else {
      onClose(event)
    }
  }

  return (
    <div css={styles?.search}>
      <TextInput
        type="search"
        size="small"
        renderLabel={<ScreenReaderContent>{search.label}</ScreenReaderContent>}
        placeholder={search.placeholder}
        value={search.value}
        onChange={search.onChange}
        renderBeforeInput={<SearchInstUIIcon inline={false} />}
        // the panel is narrower than the width at which TextInput moves the icon to its own line
        shouldNotWrap
        // the cast is safe: the key event is typed for TextInputOwnProps, but React passes the DOM input's event
        onKeyDown={(event) =>
          handleKeyDown(event as unknown as KeyboardEvent<HTMLInputElement>)
        }
      />
      {/* the region mounts with the first value, so the count isn't read when the panel opens, only its changes */}
      <ScreenReaderContent role="status">
        {resultsAnnouncement}
      </ScreenReaderContent>
    </div>
  )
}

export default SubNavSearch
export { SubNavSearch }
