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

import { describe, expect, it } from 'vitest'
// the test compares the browser copy of the parser with the node copy
// oxlint-disable-next-line no-restricted-imports
import { parseFrontMatter as parseInBrowser } from '../src/parseFrontMatter'
import {
  getFrontMatter,
  parseFrontMatter as parseInNode
} from '../buildScripts/utils/getFrontMatter.mts'

const parsers = [
  ['browser parser', parseInBrowser],
  ['node parser', parseInNode]
] as const

describe.each(parsers)('%s', (_name, parse) => {
  it('splits YAML front matter from the content', () => {
    expect(parse('---\ntitle: Home\norder: 2\n---\nBody\ntext')).toEqual({
      data: { title: 'Home', order: 2 },
      content: 'Body\ntext'
    })
  })

  it('returns the input untouched when there is no front matter', () => {
    expect(parse('just text\n---\nnot: matter\n---')).toEqual({
      data: {},
      content: 'just text\n---\nnot: matter\n---'
    })
    expect(parse('')).toEqual({ data: {}, content: '' })
  })

  it('does not treat a longer run of dashes as a delimiter', () => {
    expect(parse('----\ntitle: x\n----\nbody')).toEqual({
      data: {},
      content: '----\ntitle: x\n----\nbody'
    })
  })

  it('handles CRLF line endings and a leading BOM', () => {
    expect(parse('﻿---\r\ntype: example\r\n---\r\ncode()')).toEqual({
      data: { type: 'example' },
      content: 'code()'
    })
  })

  it('treats an unclosed block as all front matter', () => {
    expect(parse('---\ntitle: Open')).toEqual({
      data: { title: 'Open' },
      content: ''
    })
  })

  it('treats a comment-only or empty block as no data', () => {
    expect(parse('---\n# nothing here\n---\nbody')).toEqual({
      data: {},
      content: 'body'
    })
    expect(parse('---\n---\nbody')).toEqual({ data: {}, content: 'body' })
  })

  it('accepts an explicit yaml language tag', () => {
    expect(parse('---yaml\ntitle: A\n---\nbody')).toEqual({
      data: { title: 'A' },
      content: 'body'
    })
  })

  it('refuses non-YAML languages instead of evaluating them', () => {
    const payload = '---js\n({ title: globalThis.__pwned = true })\n---\nbody'
    expect(() => parse(payload)).toThrow('Unsupported front matter language')
    expect((globalThis as Record<string, unknown>).__pwned).toBeUndefined()
  })

  it('rejects front matter that is not a mapping', () => {
    expect(() => parse('---\n- a\n- b\n---\nbody')).toThrow('YAML mapping')
    expect(() => parse('---\njust a string\n---\nbody')).toThrow('YAML mapping')
  })
})

describe('getFrontMatter', () => {
  it('merges the data with the content as `description`', () => {
    expect(getFrontMatter('---\ncategory: guides\n---\nHello')).toEqual({
      category: 'guides',
      description: 'Hello'
    })
  })

  it('accepts a Buffer and defaults to an empty description', () => {
    expect(getFrontMatter(Buffer.from('---\nid: x\n---\nBody'))).toEqual({
      id: 'x',
      description: 'Body'
    })
    expect(getFrontMatter()).toEqual({ description: '' })
  })
})
