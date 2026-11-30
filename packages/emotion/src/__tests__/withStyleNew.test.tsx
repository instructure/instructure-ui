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

import { Component } from 'react'
import { render } from 'vitest-browser-react'
import { page } from 'vitest/browser'
import { describe, it, expect } from 'vitest'
import { canvas, light } from '@instructure/ui-themes'

import { withStyleNew } from '../withStyleNew.js'
import { InstUISettingsProvider } from '../InstUISettingsProvider/index.js'
import type { ThemeOrLegacyOverride } from '../EmotionTypes'

type InstitutionalToken = 'brandPrimary' | 'brandButtonPrimaryBgd'

const generateComponentTheme = ({ semantics }: any) => ({
  brandPrimary: semantics.color.institutional.brandPrimary,
  brandButtonPrimaryBgd: semantics.color.institutional.brandButtonPrimaryBgd
})

const generateStyle = (componentTheme: Record<InstitutionalToken, string>) => ({
  ...componentTheme
})

const createComponent = (token: InstitutionalToken) => {
  class Base extends Component<{ styles?: Record<string, string> }> {
    static displayName = 'LegacyFallbackTestComponent'

    render() {
      return <div data-testid="value">{this.props.styles?.[token]}</div>
    }
  }
  return withStyleNew(
    generateStyle as any,
    undefined,
    undefined,
    generateComponentTheme
  )(Base)
}

const defaultInstitutional = (theme: typeof canvas | typeof light) =>
  (theme.newTheme.semantics as any)(theme.newTheme.primitives).color
    .institutional

// the provider's legacy override path takes partial themes without a `key`
const legacyOverride = (override: Record<string, string>) =>
  override as unknown as ThemeOrLegacyOverride

const renderedValue = () => page.getByTestId('value').element().textContent

describe('withStyleNew legacy ic-brand fallback', () => {
  const BrandPrimary = createComponent('brandPrimary')
  const ButtonBgd = createComponent('brandButtonPrimaryBgd')

  it('maps a legacy ic-brand value onto the institutional semantics on canvas', async () => {
    await render(
      <InstUISettingsProvider
        theme={legacyOverride({ 'ic-brand-primary': '#ff0000' })}
      >
        <BrandPrimary />
      </InstUISettingsProvider>
    )

    expect(renderedValue()).toBe('#ff0000')
  })

  it('does not apply legacy values once institutional overrides are set', async () => {
    await render(
      <InstUISettingsProvider
        theme={legacyOverride({ 'ic-brand-button--primary-bgd': '#ff0000' })}
        themeOverride={{
          semantics: { color: { institutional: { brandPrimary: '#00ff00' } } }
        }}
      >
        <ButtonBgd />
      </InstUISettingsProvider>
    )

    expect(renderedValue()).toBe(
      defaultInstitutional(canvas).brandButtonPrimaryBgd
    )
  })

  it('keeps the institutional override for the token it sets', async () => {
    await render(
      <InstUISettingsProvider
        theme={legacyOverride({ 'ic-brand-primary': '#ff0000' })}
        themeOverride={{
          semantics: { color: { institutional: { brandPrimary: '#00ff00' } } }
        }}
      >
        <BrandPrimary />
      </InstUISettingsProvider>
    )

    expect(renderedValue()).toBe('#00ff00')
  })

  it('ignores legacy ic-brand values on the light theme', async () => {
    await render(
      <InstUISettingsProvider
        theme={{ ...light, 'ic-brand-primary': '#ff0000' } as typeof light}
      >
        <BrandPrimary />
      </InstUISettingsProvider>
    )

    expect(renderedValue()).toBe(defaultInstitutional(light).brandPrimary)
  })
})
