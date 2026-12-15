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

import { load } from 'js-yaml'
import type { YamlMetaInfo } from '../DataTypes.mjs'

const DELIMITER = '---'
const CLOSING_DELIMITER = `\n${DELIMITER}`

// A copy of this parser lives in src/parseFrontMatter.ts because the node build
// and the browser bundle cannot import each other's sources.
// __node_tests__/frontMatter.test.ts keeps the two in sync.
function parseFrontMatter(input: string): {
  data: Record<string, unknown>
  content: string
} {
  const str = input.replace(/^\uFEFF/, '')
  if (!str.startsWith(DELIMITER) || str.charAt(DELIMITER.length) === '-') {
    return { data: {}, content: str }
  }

  let rest = str.slice(DELIMITER.length)
  const eol = rest.search(/\r?\n/)
  const firstLine = eol === -1 ? rest : rest.slice(0, eol)
  const language = firstLine.trim().toLowerCase()
  // gray-matter evaluated `---js` front matter as code, so only YAML is accepted
  if (language && language !== 'yaml' && language !== 'yml') {
    throw new Error(`Unsupported front matter language "${language}"`)
  }
  rest = rest.slice(firstLine.length)

  const closeIndex = rest.indexOf(CLOSING_DELIMITER)
  const matter = closeIndex === -1 ? rest : rest.slice(0, closeIndex)
  const content =
    closeIndex === -1
      ? ''
      : rest.slice(closeIndex + CLOSING_DELIMITER.length).replace(/^\r?\n?/, '')

  // a block holding only comments parses to nothing
  if (matter.replace(/^\s*#[^\n]+/gm, '').trim() === '') {
    return { data: {}, content }
  }
  const data = load(matter)
  if (data === null || data === undefined) return { data: {}, content }
  if (typeof data !== 'object' || Array.isArray(data)) {
    throw new Error('Front matter must be a YAML mapping')
  }
  return { data: data as Record<string, unknown>, content }
}

export function getFrontMatter(description: string | Buffer = '') {
  const { data, content } = parseFrontMatter(description.toString())
  return { ...data, description: content } as YamlMetaInfo
}

export { parseFrontMatter }
