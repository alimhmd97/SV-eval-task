import nextVitals from 'eslint-config-next/core-web-vitals'
import nextTs from 'eslint-config-next/typescript'
import perfectionist from 'eslint-plugin-perfectionist'
import { defineConfig, globalIgnores } from 'eslint/config'

const alias = (pattern) => [{ elementNamePattern: pattern }]

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    plugins: { perfectionist },
    rules: {
      '@typescript-eslint/no-explicit-any': 'error',
      // Import order from docs/dev/conventions.md
      'perfectionist/sort-imports': [
        'error',
        {
          customGroups: [
            {
              anyOf: alias('^(react|react-dom|next)(/.*)?$'),
              groupName: 'react'
            },
            { anyOf: alias('^@/lib/'), groupName: 'lib' },
            {
              anyOf: alias('^@/(query|query-client)(/.*)?$'),
              groupName: 'query'
            },
            { anyOf: alias('^@/hooks/'), groupName: 'hooks' },
            { anyOf: alias('^@/stores/'), groupName: 'stores' },
            { anyOf: alias('^@/types/'), groupName: 'types' },
            { anyOf: alias('^@/utils(/.*)?$'), groupName: 'utils' },
            { anyOf: alias('^@/components/'), groupName: 'components' },
            { anyOf: alias('^@/app/'), groupName: 'feature' }
          ],
          groups: [
            'side-effect',
            'react',
            'external',
            'lib',
            'query',
            'hooks',
            'stores',
            'types',
            'utils',
            'components',
            'feature',
            ['parent', 'sibling', 'index'],
            'side-effect-style',
            'type'
          ],
          internalPattern: ['^@/.*'],
          newlinesBetween: 1,
          order: 'asc',
          type: 'natural'
        }
      ],
      'perfectionist/sort-jsx-props': [
        'error',
        { order: 'asc', type: 'natural' }
      ],
      'perfectionist/sort-named-imports': [
        'error',
        { order: 'asc', type: 'natural' }
      ],
      'perfectionist/sort-objects': [
        'error',
        { order: 'asc', partitionByNewLine: true, type: 'natural' }
      ]
    }
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    '.next/**',
    'out/**',
    'build/**',
    'next-env.d.ts',
    'lib/generated/**',
    'flous-ai-docs/**'
  ])
])

export default eslintConfig
