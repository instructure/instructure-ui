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

// This is the format of the saved JSON files
import type { Documentation } from 'react-docgen'
import type { BaseTheme } from '@instructure/shared-types'
import type {
  NewBaseTheme,
  LightTheme,
  DarkTheme,
  SharedTokens
} from '@instructure/ui-themes'

type ProcessedFile = Documentation &
  YamlMetaInfo &
  JsDocResult &
  PackagePathData & {
    title: string
    id: string
    componentVersion?: string
    componentDirName?: string
  }

type PackagePathData = {
  extension: string
  esPath: string
  relativePath: string
  packageName: string
  requirePath: string
  requireStr: string
  srcPath: string
  srcUrl: string
  themeUrl?: string
  themePath?: string
}

// YAML front matter of the markdown descriptions
type YamlMetaInfo = {
  category?: string
  describes?: string
  description: string
  id?: string
  title?: string
  // if `true` it will be not in the sidebar but reachable by the URL
  isWIP?: boolean
  order?: string
  parent?: string
  // if true it won't be included in the docs
  private: boolean
  tags?: string
  // points to another component's theme ID to display its theme variables
  // (e.g. Drilldown.Group uses Options theme, so themeId: "Options")
  themeId?: string
}

type JsDocResult = {
  // the comment without the comment characters ("/*" etc)
  description?: string
  // If it's a function it will be the function's name, otherwise
  // it's either the string after the '@module' annotation or the variable's name
  name?: string
  // function params. undefined if the comment is e.g. above imports
  params?: {
    name: string
    type?: string
    defaultValue?: string
    optional?: boolean
    // the description of the param
    description?: string
  }[]
  genericParameters?: {
    name: string
    defaultValue?: string
    constraint?: string
  }[]
  // function return value. undefined if the comment is e.g. above imports
  returns?: JSDocFunctionReturns
}

type JSDocFunctionReturns = {
  description?: string
  type?: string
}

type LibraryOptions = {
  version: string
  repository: string
}

type Section = {
  docs: string[]
  sections: string[]
  level: number
  title?: string
}

export type ParsedDoc = {
  // This holds the navigation menu structure
  sections: Record<string, Section>
  // This holds what children page(s) does a component have. For example `Grid`'s
  // children are `Grid.Col` and `Grid.Row`
  parents: Record<string, { children: string[] }>
  // The description of every component. Keys are component names, e.g. "Tag".
  // Taken from the "describes" field of Readme.md-s
  descriptions: Record<string, string>
  // Hold minimal information about each document that is needed for search
  // functionality
  docs: ParsedDocSummary
}

export type ParsedDocSummary = Record<
  string,
  {
    title: string
    order?: string
    category?: string
    isWIP?: boolean
    tags?: string
    // short name of the owning package (e.g. 'ui-card')
    packageShortName?: string
  }
>

type Glyph = {
  bidirectional: boolean
  lineSrc: string
  solidSrc: string
  name: string
  glyphName: string
}

type LegacyIconsData = Glyph[]

type ResolvedColors = {
  primitives: Record<string, string>
  semantic: Record<string, string>
}

// At runtime, build-docs.mts also attaches `resolvedComponents` (and on
// canvas / canvas-high-contrast: `key`, `description`) to the new-system
// entries. Not declared per-branch; surfaced as optional on `MainDocsData.themes`.
type ThemeResource =
  | (BaseTheme & { resolvedComponents: Record<string, any> }) // legacy-canvas, legacy-canvas-high-contrast
  | (NewBaseTheme & { resolvedColors: ResolvedColors }) // canvas, canvas-high-contrast
  | (LightTheme & { resolvedColors: ResolvedColors }) // light
  | (DarkTheme & { resolvedColors: ResolvedColors }) // dark
  | SharedTokens

type MainDocsData = {
  // ThemeResource is a union where not all members have `key` or `description`
  // (e.g. NewBaseTheme and SharedTokens lack them). Intersecting with { key?, description? }
  // distributes over the union — each branch gets these optional fields — so consumers can
  // safely access resource.key / resource.description without type guards or `any`.
  //   (BaseTheme & { resolvedComponents })  →  has key ✓
  //   (NewBaseTheme & { resolvedColors })   →  gains key? via intersection ✓
  //   SharedTokens                          →  gains key? via intersection ✓
  themes: Record<
    string,
    { resource: ThemeResource & { key?: string; description?: string } }
  >
  library: LibraryOptions
} & ParsedDoc

type VersionMapEntry = {
  exportLetter: string
  /** Maps component directory names (e.g. 'DateInput') to their version (e.g. 'v2') */
  componentDirVersions: Record<string, string>
}

type VersionMap = {
  libraryVersions: string[]
  defaultVersion: string
  mapping: Record<string, Record<string, VersionMapEntry>>
}

type MinorVersionData = {
  libraryVersions: string[]
  defaultVersion: string
  activeVersions: Record<string, Array<string>>
}

export type {
  ProcessedFile,
  PackagePathData,
  YamlMetaInfo,
  JSDocFunctionReturns,
  LibraryOptions,
  Glyph,
  MainDocsData,
  LegacyIconsData,
  JsDocResult,
  MinorVersionData,
  Section,
  ThemeResource,
  ResolvedColors,
  VersionMapEntry,
  VersionMap
}
