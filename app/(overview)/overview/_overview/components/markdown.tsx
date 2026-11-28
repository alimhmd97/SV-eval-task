import Link from 'next/link'

import type { MdBlock, MdInline } from '@/lib/markdown/parse'

import { cn } from '@/utils'

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table'

const ALIGN = { center: 'text-center', end: 'text-end', start: 'text-start' }

/**
 * Renders a parsed doc. Links to another `*.md` overview file become
 * `/overview/<slug>`; other links open in a new tab.
 */
export function Markdown({
  blocks,
  slugs
}: {
  blocks: MdBlock[]
  slugs: readonly string[]
}) {
  return (
    <div className="flex flex-col gap-4 text-[15px] leading-7">
      {blocks.map((block, i) => (
        <Block block={block} key={i} slugs={slugs} />
      ))}
    </div>
  )
}

function Block({ block, slugs }: { block: MdBlock; slugs: readonly string[] }) {
  const inline = (nodes: MdInline[]) => <Inline nodes={nodes} slugs={slugs} />

  switch (block.type) {
    case 'code':
      return (
        <pre className="overflow-x-auto rounded-2xl border bg-muted/50 p-4 font-mono text-[13px] leading-6">
          <code>{block.value}</code>
        </pre>
      )

    case 'heading': {
      const Tag = block.depth <= 2 ? 'h2' : 'h3'
      return (
        <Tag
          className={cn(
            'scroll-mt-24 font-semibold tracking-tight',
            Tag === 'h2'
              ? 'mt-6 border-b pb-2 text-xl first:mt-0'
              : 'mt-3 text-[17px]'
          )}
          id={block.id}
        >
          {inline(block.children)}
        </Tag>
      )
    }

    case 'list': {
      const Tag = block.ordered ? 'ol' : 'ul'
      return (
        <Tag
          className={cn(
            'flex flex-col gap-1.5 ps-6',
            block.ordered ? 'list-decimal' : 'list-disc',
            'marker:text-muted-foreground'
          )}
        >
          {block.items.map((item, i) => (
            <li className="ps-1" key={i}>
              {inline(item)}
            </li>
          ))}
        </Tag>
      )
    }

    case 'paragraph':
      return <p>{inline(block.children)}</p>

    case 'table':
      return (
        <>
          {/* Mobile: one card per row, no horizontal scrolling */}
          <div className="flex flex-col gap-2 lg:hidden">
            {block.rows.map((row, r) => (
              <dl
                className="flex flex-col gap-2 rounded-2xl border bg-card p-4"
                key={r}
              >
                {row.map((cell, c) => (
                  <div className="flex flex-col" key={c}>
                    <dt className="text-[13px] text-muted-foreground">
                      {inline(block.header[c] ?? [])}
                    </dt>
                    <dd className={cn(c === 0 && 'font-medium')}>
                      {inline(cell)}
                    </dd>
                  </div>
                ))}
              </dl>
            ))}
          </div>

          {/* Desktop: a real table */}
          <div className="hidden overflow-hidden rounded-2xl border lg:block">
            <Table>
              <TableHeader className="bg-muted/50">
                <TableRow>
                  {block.header.map((cell, c) => (
                    <TableHead
                      className={cn('whitespace-normal', ALIGN[block.align[c]])}
                      key={c}
                    >
                      {inline(cell)}
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {block.rows.map((row, r) => (
                  <TableRow key={r}>
                    {row.map((cell, c) => (
                      <TableCell
                        className={cn(
                          'py-3 align-top whitespace-normal',
                          ALIGN[block.align[c]]
                        )}
                        key={c}
                      >
                        {inline(cell)}
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </>
      )
  }
}

function Inline({
  nodes,
  slugs
}: {
  nodes: MdInline[]
  slugs: readonly string[]
}) {
  return nodes.map((node, i) => {
    switch (node.type) {
      case 'code':
        return (
          <code
            className="rounded-md bg-muted px-1.5 py-0.5 font-mono text-[0.85em]"
            key={i}
          >
            {node.value}
          </code>
        )
      case 'em':
        return (
          <em key={i}>
            <Inline nodes={node.children} slugs={slugs} />
          </em>
        )
      case 'link': {
        const slug = /([\w-]+)\.md(#.*)?$/.exec(node.href)
        const className =
          'font-medium text-primary underline underline-offset-4'
        return slug && slugs.includes(slug[1]) ? (
          <Link
            className={className}
            href={`/overview/${slug[1]}${slug[2] ?? ''}`}
            key={i}
          >
            <Inline nodes={node.children} slugs={slugs} />
          </Link>
        ) : (
          <a
            className={className}
            href={node.href}
            key={i}
            rel="noreferrer"
            target="_blank"
          >
            <Inline nodes={node.children} slugs={slugs} />
          </a>
        )
      }
      case 'strong':
        return (
          <strong className="font-semibold" key={i}>
            <Inline nodes={node.children} slugs={slugs} />
          </strong>
        )
      case 'text':
        return node.value
    }
  })
}
