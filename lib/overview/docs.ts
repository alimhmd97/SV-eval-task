import 'server-only'

import { inlineText, type MdBlock, parseMarkdown } from '@/lib/markdown/parse'

import business from '@/docs/overview/business.md?raw'
import docsFlow from '@/docs/overview/docs-flow.md?raw'
import howItWorks from '@/docs/overview/how-it-works.md?raw'

/**
 * The docs shown at /overview, in reading order. The files in docs/overview/
 * are bundled as strings (`?raw`, see next.config.ts): no file reads at
 * runtime, so nothing extra to deploy.
 */
export const OVERVIEW_DOCS = [
  { slug: 'business', source: business },
  { slug: 'how-it-works', source: howItWorks },
  { slug: 'docs-flow', source: docsFlow }
] as const

export type OverviewSlug = (typeof OVERVIEW_DOCS)[number]['slug']

export type OverviewDoc = {
  blocks: MdBlock[]
  slug: OverviewSlug
  title: string
}

export function isOverviewSlug(slug: string): slug is OverviewSlug {
  return OVERVIEW_DOCS.some((doc) => doc.slug === slug)
}

export async function getOverviewDoc(slug: OverviewSlug): Promise<OverviewDoc> {
  const { source } = OVERVIEW_DOCS.find((doc) => doc.slug === slug)!
  const parsed = parseMarkdown(source)
  const [first, ...rest] = parsed
  const hasTitle = first?.type === 'heading' && first.depth === 1
  return {
    blocks: hasTitle ? rest : parsed,
    slug,
    // "Flous AI — Business in brief" → "Business in brief"
    title: hasTitle ? inlineText(first.children).replace(/^.*?—\s*/, '') : slug
  }
}

export async function getOverviewDocs(): Promise<OverviewDoc[]> {
  return Promise.all(OVERVIEW_DOCS.map(({ slug }) => getOverviewDoc(slug)))
}
