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
import type { ComponentTypes as NewComponentTypes } from './themes/newThemeTokens/componentTypes'
import type {
  SharedTokens,
  BaseTheme as NewBaseTheme,
  TokenBoxshadowValueInst,
  TokenTypographyValueInst
} from './themes/newThemeTokens/commonTypes'
import type { CanvasHighContrastTheme } from './themes/canvasHighContrast'
import type { CanvasTheme, CanvasBrandVariables } from './themes/canvas'
import type { DarkTheme } from './themes/dark'
import type { LightTheme } from './themes/light'
import type {
  BaseTheme,
  Primitives,
  AdditionalPrimitives,
  DataVisualization,
  UI,
  DeepPartial
} from '@instructure/shared-types'

import canvasHighContrast from './themes/canvasHighContrast/index.js'
import canvas from './themes/canvas/index.js'

import dark from './themes/dark/index.js'

import light from './themes/light/index.js'

import {
  primitives,
  additionalPrimitives
} from './legacySharedThemeTokens/colors/primitives.js'
import dataVisualization from './legacySharedThemeTokens/colors/dataVisualization.js'
import { boxShadowObjectsToCSSString } from './utils/boxShadowObjectToString.js'

import { legacyCanvas, legacyCanvasHighContrast } from './themes/newThemeTokens'
import type {
  LegacyCanvas as NewCanvas,
  LegacyCanvasHighContrast as NewCanvasHighContrast,
  Dark,
  Light
} from './themes/newThemeTokens'

import {
  frozenThemesDesignTokensV1,
  frozenThemesDesignTokensV2
} from './themes/frozenThemes'
import type {
  DesignTokensV1ComponentTypes,
  DesignTokensV2ComponentTypes
} from './themes/frozenThemes'

type ThemeMap = {
  canvas: CanvasTheme
  'canvas-high-contrast': CanvasHighContrastTheme
  // needed for custom theme support
  [k: string]: BaseTheme
}

type ThemeKeys = keyof ThemeMap

type KeysOfUnion<T> = T extends unknown ? keyof T : never

type ExclusiveUnion<T, All = T> = T extends unknown
  ? T & { [K in Exclude<KeysOfUnion<All>, keyof T>]?: never }
  : never

type FrozenComponentValuesV1 = {
  Alert: ReturnType<DesignTokensV1ComponentTypes['Alert']>
  Pill: ReturnType<DesignTokensV1ComponentTypes['Pill']>
}

type FrozenComponentValuesV2 = {
  Options: ReturnType<DesignTokensV2ComponentTypes['Options']>
  OptionsItem: ReturnType<DesignTokensV2ComponentTypes['OptionsItem']>
  OptionsSeparator: ReturnType<DesignTokensV2ComponentTypes['OptionsSeparator']>
}

/**
 * Every frozen token-shape map. Register a new frozen version by adding it to
 * this union — nothing below needs to change.
 */
type FrozenComponentValues = FrozenComponentValuesV1 | FrozenComponentValuesV2

type FrozenValueFor<
  K extends PropertyKey,
  Maps = FrozenComponentValues
> = Maps extends Record<K, unknown> ? Maps[K] : never

type NewComponentsAsValue = {
  [K in keyof NewComponentTypes]: K extends KeysOfUnion<FrozenComponentValues>
    ? ExclusiveUnion<ReturnType<NewComponentTypes[K]> | FrozenValueFor<K>>
    : ReturnType<NewComponentTypes[K]>
}

type NewThemeOverrideObject = {
  primitives?: Record<string, any>
  semantics?: Record<string, any>
  sharedTokens?: DeepPartial<SharedTokens>
  components?: DeepPartial<NewComponentsAsValue>
}

type Theme<
  NewThemeType extends NewBaseTheme = NewBaseTheme,
  K extends ThemeKeys = ThemeKeys
> = BaseTheme & { newTheme: NewThemeType } & { key: K } & {
  themeOverride?: NewThemeOverrideObject
} & Partial<CanvasBrandVariables>

type ThemeSpecificStyle<ComponentTheme> = {
  [themeKey in ThemeKeys]?: Partial<ComponentTheme>
}

export {
  dark,
  light,
  canvas,
  canvasHighContrast,
  legacyCanvas,
  legacyCanvasHighContrast,
  primitives,
  additionalPrimitives,
  dataVisualization,
  boxShadowObjectsToCSSString,
  frozenThemesDesignTokensV1,
  frozenThemesDesignTokensV2
}
export default canvas
export type {
  ThemeMap,
  BaseTheme,
  Theme,
  ThemeKeys,
  ThemeSpecificStyle,
  CanvasTheme,
  CanvasBrandVariables,
  CanvasHighContrastTheme,
  DarkTheme,
  LightTheme,
  Primitives,
  AdditionalPrimitives,
  DataVisualization,
  UI,
  NewCanvas,
  NewCanvasHighContrast,
  Dark,
  Light,
  NewComponentTypes,
  DesignTokensV1ComponentTypes,
  DesignTokensV2ComponentTypes,
  NewBaseTheme,
  NewThemeOverrideObject,
  TokenBoxshadowValueInst,
  TokenTypographyValueInst,
  SharedTokens
}
