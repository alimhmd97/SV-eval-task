import type { NextConfig } from 'next'

import createNextIntlPlugin from 'next-intl/plugin'

const withNextIntl = createNextIntlPlugin('./lib/i18n/request.ts')

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      '*.css': {
        as: '*.css',
        loaders: ['@tailwindcss/turbopack']
      },
      // `import text from './file.md?raw'` → the file as a string (/overview)
      '*.md': { condition: { query: '?raw' }, type: 'text' }
    }
  }
}

export default withNextIntl(nextConfig)
