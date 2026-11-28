import type { Metadata } from 'next'
import Link from 'next/link'

import { BookOpen, Briefcase, GitBranch } from 'lucide-react'
import { getTranslations } from 'next-intl/server'

import { inlineText } from '@/lib/markdown/parse'
import { getOverviewDocs, type OverviewSlug } from '@/lib/overview/docs'

const ICONS: Record<OverviewSlug, typeof BookOpen> = {
  business: Briefcase,
  'docs-flow': GitBranch,
  'how-it-works': BookOpen
}

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('overview')
  return { title: t('title') }
}

export default async function OverviewPage() {
  const [t, docs] = await Promise.all([
    getTranslations('overview'),
    getOverviewDocs()
  ])

  return (
    <div className="flex max-w-3xl flex-col gap-8">
      <div className="flex flex-col gap-3">
        <h1 className="text-[28px] leading-tight font-semibold tracking-tight lg:text-4xl">
          {t('heading')}
        </h1>
        <p className="text-[15px] leading-7 text-muted-foreground">
          {t('subtitle')}
        </p>
      </div>

      <ul className="flex flex-col gap-3">
        {docs.map((doc) => {
          const Icon = ICONS[doc.slug]
          const intro = doc.blocks.find((b) => b.type === 'paragraph')
          return (
            <li key={doc.slug}>
              <Link
                className="flex items-start gap-4 rounded-3xl border bg-card p-5 transition hover:border-primary/40 hover:bg-muted/40 active:scale-[0.98]"
                href={`/overview/${doc.slug}`}
              >
                <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-accent text-accent-foreground">
                  <Icon className="size-5" />
                </span>
                <span
                  className="flex min-w-0 flex-col gap-1"
                  dir="ltr"
                  lang="en"
                >
                  <span className="text-[17px] font-semibold">{doc.title}</span>
                  {intro && (
                    <span className="line-clamp-2 text-sm text-muted-foreground">
                      {inlineText(intro.children)}
                    </span>
                  )}
                </span>
              </Link>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
