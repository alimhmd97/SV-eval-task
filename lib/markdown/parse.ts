/**
 * Tiny Markdown parser for the docs in `docs/overview/`. Supports the subset
 * those files use: headings, paragraphs, ordered/unordered lists, tables,
 * fenced code, and inline bold, italic, code and links. Returns a plain tree,
 * so the renderer never needs `dangerouslySetInnerHTML`.
 */

export type MdBlock =
  | {
      align: TableAlign[]
      header: MdInline[][]
      rows: MdInline[][][]
      type: 'table'
    }
  | { children: MdInline[]; depth: number; id: string; type: 'heading' }
  | { children: MdInline[]; type: 'paragraph' }
  | { items: MdInline[][]; ordered: boolean; type: 'list' }
  | { lang: string; type: 'code'; value: string }

export type MdInline =
  | { children: MdInline[]; href: string; type: 'link' }
  | { children: MdInline[]; type: 'em' }
  | { children: MdInline[]; type: 'strong' }
  | { type: 'code'; value: string }
  | { type: 'text'; value: string }

type TableAlign = 'center' | 'end' | 'start'

const FENCE = /^```(\S*)\s*$/
const HEADING = /^(#{1,6})\s+(.*)$/
const LIST_ITEM = /^\s*(?:([-*+])|(\d+)[.)])\s+(.*)$/
const TABLE_DIVIDER = /^\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)*\|?\s*$/

export function parseMarkdown(source: string): MdBlock[] {
  const lines = source.replace(/\r\n?/g, '\n').split('\n')
  const blocks: MdBlock[] = []
  let i = 0

  while (i < lines.length) {
    const line = lines[i]

    if (!line.trim()) {
      i++
      continue
    }

    const fence = FENCE.exec(line)
    if (fence) {
      const body: string[] = []
      i++
      while (i < lines.length && !FENCE.test(lines[i])) body.push(lines[i++])
      i++ // closing fence
      blocks.push({ lang: fence[1], type: 'code', value: body.join('\n') })
      continue
    }

    const heading = HEADING.exec(line)
    if (heading) {
      const text = heading[2].trim()
      blocks.push({
        children: parseInline(text),
        depth: heading[1].length,
        id: slugify(text),
        type: 'heading'
      })
      i++
      continue
    }

    if (line.trim().startsWith('|') && TABLE_DIVIDER.test(lines[i + 1] ?? '')) {
      const header = splitRow(line)
      const align = splitRow(lines[i + 1]).map(toAlign)
      const rows: MdInline[][][] = []
      i += 2
      while (i < lines.length && lines[i].trim().startsWith('|'))
        rows.push(splitRow(lines[i++]).map(parseInline))
      blocks.push({
        align,
        header: header.map(parseInline),
        rows,
        type: 'table'
      })
      continue
    }

    const item = LIST_ITEM.exec(line)
    if (item) {
      const ordered = !item[1]
      const items: MdInline[][] = []
      while (i < lines.length) {
        const match = LIST_ITEM.exec(lines[i])
        if (!match || !match[1] === !ordered) break
        let text = match[3]
        i++
        // Lazy continuation lines belong to the same item
        while (
          i < lines.length &&
          lines[i].trim() &&
          !LIST_ITEM.test(lines[i]) &&
          !startsBlock(lines[i])
        )
          text += ` ${lines[i++].trim()}`
        items.push(parseInline(text))
      }
      blocks.push({ items, ordered, type: 'list' })
      continue
    }

    const para: string[] = [line.trim()]
    i++
    while (
      i < lines.length &&
      lines[i].trim() &&
      !startsBlock(lines[i]) &&
      !LIST_ITEM.test(lines[i])
    )
      para.push(lines[i++].trim())
    blocks.push({ children: parseInline(para.join(' ')), type: 'paragraph' })
  }

  return blocks
}

/** Inline: `code`, **strong**, *em* / _em_, [text](href). */
export function parseInline(text: string): MdInline[] {
  const out: MdInline[] = []
  let buffer = ''
  let i = 0

  const flush = () => {
    if (buffer) out.push({ type: 'text', value: buffer })
    buffer = ''
  }

  while (i < text.length) {
    const rest = text.slice(i)

    const code = /^`([^`]+)`/.exec(rest)
    if (code) {
      flush()
      out.push({ type: 'code', value: code[1] })
      i += code[0].length
      continue
    }

    const strong = /^\*\*(.+?)\*\*/.exec(rest)
    if (strong) {
      flush()
      out.push({ children: parseInline(strong[1]), type: 'strong' })
      i += strong[0].length
      continue
    }

    const em =
      /^\*([^*\s][^*]*?)\*/.exec(rest) ?? /^_([^_\s][^_]*?)_(?!\w)/.exec(rest)
    if (em && !/\w/.test(text[i - 1] ?? '')) {
      flush()
      out.push({ children: parseInline(em[1]), type: 'em' })
      i += em[0].length
      continue
    }

    const link = /^\[([^\]]+)\]\(([^)\s]+)\)/.exec(rest)
    if (link) {
      flush()
      out.push({ children: parseInline(link[1]), href: link[2], type: 'link' })
      i += link[0].length
      continue
    }

    buffer += text[i++]
  }

  flush()
  return out
}

/** Plain text of inline nodes (for titles and ids). */
export function inlineText(nodes: MdInline[]): string {
  return nodes
    .map((n) => ('children' in n ? inlineText(n.children) : n.value))
    .join('')
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[*_`]/g, '')
    .replace(/[^\p{L}\p{N}]+/gu, '-')
    .replace(/^-+|-+$/g, '')
}

function splitRow(row: string): string[] {
  return row
    .trim()
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split('|')
    .map((cell) => cell.trim())
}

function startsBlock(line: string) {
  return FENCE.test(line) || HEADING.test(line) || line.trim().startsWith('|')
}

function toAlign(cell: string): TableAlign {
  const start = cell.startsWith(':')
  const end = cell.endsWith(':')
  if (start && end) return 'center'
  return end ? 'end' : 'start'
}
