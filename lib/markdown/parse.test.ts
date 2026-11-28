import { describe, expect, it } from 'bun:test'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

import {
  inlineText,
  type MdBlock,
  parseInline,
  parseMarkdown,
  slugify
} from './parse'

describe('parseMarkdown', () => {
  it('parses headings with ids', () => {
    expect(parseMarkdown('## Where AI is used')).toEqual([
      {
        children: [{ type: 'text', value: 'Where AI is used' }],
        depth: 2,
        id: 'where-ai-is-used',
        type: 'heading'
      }
    ])
  })

  it('joins paragraph lines and splits on blank lines', () => {
    const blocks = parseMarkdown('one\ntwo\n\nthree')
    expect(blocks).toHaveLength(2)
    expect(
      inlineText(
        (blocks[0] as Extract<MdBlock, { type: 'paragraph' }>).children
      )
    ).toBe('one two')
  })

  it('parses unordered and ordered lists', () => {
    const [ul, ol] = parseMarkdown('- a\n- b\n\n1. x\n2. y')
    expect(ul).toMatchObject({ ordered: false, type: 'list' })
    expect(ol).toMatchObject({ ordered: true, type: 'list' })
    expect((ul as Extract<MdBlock, { type: 'list' }>).items).toHaveLength(2)
  })

  it('parses a list right after a paragraph', () => {
    const blocks = parseMarkdown('Three steps:\n1. one\n2. two')
    expect(blocks.map((b) => b.type)).toEqual(['paragraph', 'list'])
  })

  it('parses tables with header and rows', () => {
    const [table] = parseMarkdown('| A | B |\n| --- | ---: |\n| 1 | **2** |')
    expect(table).toMatchObject({ align: ['start', 'end'], type: 'table' })
    const rows = (table as { rows: unknown[][] }).rows
    expect(rows).toHaveLength(1)
    expect(rows[0][1]).toEqual([
      { children: [{ type: 'text', value: '2' }], type: 'strong' }
    ])
  })

  it('keeps fenced code as-is', () => {
    const [code] = parseMarkdown('```\na ──► b\n  # not a heading\n```')
    expect(code).toEqual({
      lang: '',
      type: 'code',
      value: 'a ──► b\n  # not a heading'
    })
  })
})

describe('parseInline', () => {
  it('parses strong, em, code and links', () => {
    expect(parseInline('**b** *i* `c` [l](x.md)')).toEqual([
      { children: [{ type: 'text', value: 'b' }], type: 'strong' },
      { type: 'text', value: ' ' },
      { children: [{ type: 'text', value: 'i' }], type: 'em' },
      { type: 'text', value: ' ' },
      { type: 'code', value: 'c' },
      { type: 'text', value: ' ' },
      {
        children: [{ type: 'text', value: 'l' }],
        href: 'x.md',
        type: 'link'
      }
    ])
  })

  it('does not treat snake_case or `_feature/` as emphasis', () => {
    expect(parseInline('a_b_c')).toEqual([{ type: 'text', value: 'a_b_c' }])
    expect(parseInline('`_feature/`')).toEqual([
      { type: 'code', value: '_feature/' }
    ])
  })
})

describe('slugify', () => {
  it('makes url-safe ids', () => {
    expect(slugify('Self-improve: the docs learn')).toBe(
      'self-improve-the-docs-learn'
    )
  })
})

describe('docs/overview', () => {
  const dir = join(import.meta.dir, '../../docs/overview')

  it('every overview doc parses and starts with a title', () => {
    for (const file of readdirSync(dir).filter((f) => f.endsWith('.md'))) {
      const blocks = parseMarkdown(readFileSync(join(dir, file), 'utf8'))
      expect(blocks[0]).toMatchObject({ depth: 1, type: 'heading' })
    }
  })
})
