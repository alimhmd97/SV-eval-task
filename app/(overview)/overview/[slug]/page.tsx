import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { ChevronLeft, ChevronRight } from 'lucide-react'
import { getTranslations } from 'next-intl/server'

import { inlineText } from '@/lib/markdown/parse'
import {
  getOverviewDoc,
  isOverviewSlug,
  OVERVIEW_DOCS
} from '@/lib/overview/docs'

import { cn } from '@/utils'

import { Markdown } from '../_overview/components/markdown'

const SLUGS = OVERVIEW_DOCS.map((doc) => doc.slug)

export async function generateStaticParams() {
  return SLUGS.map((slug) => ({ slug }))
}

export async function generateMetadata({
  params
}: PageProps<'/overview/[slug]'>): Promise<Metadata> {
  const { slug } = await params
  if (!isOverviewSlug(slug)) return {}
  const doc = await getOverviewDoc(slug)
  return { title: doc.title }
}

export default async function OverviewDocPage({
  params
}: PageProps<'/overview/[slug]'>) {
  const { slug } = await params
  if (!isOverviewSlug(slug)) notFound()

  const index = SLUGS.indexOf(slug)
  const [t, doc, prev, next] = await Promise.all([
    getTranslations('overview'),
    getOverviewDoc(slug),
    index > 0 ? getOverviewDoc(SLUGS[index - 1]) : null,
    index < SLUGS.length - 1 ? getOverviewDoc(SLUGS[index + 1]) : null
  ])
  const toc = doc.blocks.flatMap((b) =>
    b.type === 'heading' && b.depth === 2
      ? [{ id: b.id, title: inlineText(b.children) }]
      : []
  )

  return (
    <div className="flex gap-10">
      <article className="flex max-w-3xl min-w-0 flex-1 flex-col gap-6">
        <div className="flex flex-col gap-6" dir="ltr" lang="en">
          <h1 className="text-[28px] leading-tight font-semibold tracking-tight lg:text-4xl">
            {doc.title}
          </h1>
          <Markdown blocks={doc.blocks} slugs={SLUGS} />
        </div>

        <nav
          aria-label={t('docs')}
          className="mt-6 grid grid-cols-2 gap-3 border-t pt-6"
        >
          {prev ? (
            <PagerLink
              href={`/overview/${prev.slug}`}
              label={t('previous')}
              title={prev.title}
            />
          ) : (
            <span />
          )}
          {next && (
            <PagerLink
              href={`/overview/${next.slug}`}
              label={t('next')}
              next
              title={next.title}
            />
          )}
        </nav>
      </article>

      {toc.length > 1 && (
        <aside className="sticky top-26 hidden h-fit w-52 shrink-0 flex-col gap-2 xl:flex">
          <p className="text-[13px] font-medium text-muted-foreground">
            {t('onThisPage')}
          </p>
          <ul className="flex flex-col gap-1 border-s" dir="ltr" lang="en">
            {toc.map(({ id, title }) => (
              <li key={id}>
                <a
                  className="block py-1 ps-3 text-sm text-muted-foreground transition hover:text-foreground"
                  href={`#${id}`}
                >
                  {title}
                </a>
              </li>
            ))}
          </ul>
        </aside>
      )}
    </div>
  )
}

function PagerLink({
  href,
  label,
  next,
  title
}: {
  href: string
  label: string
  next?: boolean
  title: string
}) {
  const Icon = next ? ChevronRight : ChevronLeft
  return (
    <Link
      className={cn(
        'flex min-h-11 flex-col gap-0.5 rounded-2xl border bg-card p-4 transition hover:border-primary/40 active:scale-[0.98]',
        next ? 'col-start-2 items-end text-end' : 'items-start'
      )}
      href={href}
    >
      <span className="flex items-center gap-1 text-[13px] text-muted-foreground">
        {!next && <Icon className="size-4 rtl:rotate-180" />}
        {label}
        {next && <Icon className="size-4 rtl:rotate-180" />}
      </span>
      <span className="text-[15px] font-medium" dir="ltr" lang="en">
        {title}
      </span>
    </Link>
  )
}
