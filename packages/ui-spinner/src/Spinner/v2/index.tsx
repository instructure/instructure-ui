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

import { useState, useEffect, forwardRef } from 'react'

import { useStyleNew } from '@instructure/emotion'
import {
  callRenderProp,
  omitProps,
  useDeterministicId
} from '@instructure/ui-react-utils'
import { ScreenReaderContent } from '@instructure/ui-a11y-content'
import { logError as error } from '@instructure/console'

import { AISpinnerIcon } from './AISpinnerIcon.js'
import generateStyle from './styles.js'
import {
  syncSpinnerAnimations,
  syncSpinnerAnimationStart
} from '../syncSpinnerAnimations.js'
import type { SpinnerProps } from './props'
import { allowedProps } from './props.js'

/**
---
category: components
---
**/
const Spinner = forwardRef<HTMLDivElement, SpinnerProps>((props, ref) => {
  const {
    size = 'medium',
    variant = 'default',
    delay,
    renderTitle,
    margin,
    themeOverride
  } = props

  const [shouldRender, setShouldRender] = useState(!delay)
  // SSR-safe deterministic ID generation (stable across server/client render)
  const titleId = useDeterministicId('Spinner')()

  const styles = useStyleNew({
    generateStyle,
    themeOverride,
    params: {
      size,
      variant,
      margin
    },
    componentId: 'Spinner',
    displayName: 'Spinner'
  })

  useEffect(() => {
    if (delay) {
      const delayTimeout = setTimeout(() => {
        setShouldRender(true)
      }, delay)

      return () => clearTimeout(delayTimeout)
    }
    return undefined
  }, [delay])

  const isAI = variant === 'ai' || variant === 'ai-on-color'

  const renderCircle = () => (
    <svg
      ref={syncSpinnerAnimations}
      onAnimationStart={syncSpinnerAnimationStart}
      css={styles?.circle}
      role="img"
      aria-labelledby={titleId}
      focusable="false"
    >
      <title id={titleId}>{callRenderProp(renderTitle)}</title>
      <g role="presentation">
        {variant === 'default' && (
          <circle
            css={styles?.circleTrack}
            cx="50%"
            cy="50%"
            r={styles?.radius as string}
          />
        )}
        <circle
          css={styles?.circleSpin}
          cx="50%"
          cy="50%"
          r={styles?.radius as string}
        />
      </g>
    </svg>
  )

  // The icon accepts only a string `title`, but `renderTitle` can be any node.
  // So the label goes on the wrapping element instead.
  const renderAIIcon = () => (
    <>
      <ScreenReaderContent id={titleId}>
        {callRenderProp(renderTitle)}
      </ScreenReaderContent>
      <span
        ref={syncSpinnerAnimations}
        onAnimationStart={syncSpinnerAnimationStart}
        css={styles?.aiSpin}
      >
        <AISpinnerIcon color={variant === 'ai' ? 'ai' : 'onColor'} />
      </span>
    </>
  )

  const renderSpinner = () => {
    error(
      !!renderTitle,
      '[Spinner] The `renderTitle` prop is necessary for screen reader support.'
    )

    const passthroughProps = omitProps(props, allowedProps)

    return (
      <div
        {...(isAI && { role: 'img', 'aria-labelledby': titleId })}
        {...passthroughProps}
        css={styles?.spinner}
        ref={ref}
        data-cid="Spinner"
      >
        {isAI ? renderAIIcon() : renderCircle()}
      </div>
    )
  }

  return shouldRender ? renderSpinner() : null
})

Spinner.displayName = 'Spinner'

export default Spinner
export { Spinner }
