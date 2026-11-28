/** `import text from './file.md?raw'` — loaded as a string (turbopack rule in next.config.ts). */
declare module '*.md?raw' {
  const content: string
  export default content
}
