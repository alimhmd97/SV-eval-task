import type { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    background_color: '#f8f9fb',
    description:
      'Turn your bank and wallet SMS into budgets, alerts and savings.',
    display: 'standalone',
    icons: [
      { purpose: 'any', sizes: 'any', src: '/icon.svg', type: 'image/svg+xml' },
      {
        purpose: 'maskable',
        sizes: 'any',
        src: '/icon-maskable.svg',
        type: 'image/svg+xml'
      }
    ],
    name: 'Flous AI',
    orientation: 'portrait',
    short_name: 'Flous',
    start_url: '/',
    theme_color: '#1f9d6f'
  }
}
