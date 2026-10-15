// Freeze the URL slug of every visible product: `npm run sync-slugs` (add `-- --check` to only report).
// Existing entries are never changed; only products missing from src/data/slugRegistry.js are added.
import { writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { createClient } from '@sanity/client'
import { SLUG_REGISTRY } from '../src/data/slugRegistry.js'
import { buildSlugMap } from '../src/utils/slug.js'

const client = createClient({
  projectId: process.env.VITE_SANITY_PROJECT_ID || 'j7s2sxwm',
  dataset: process.env.VITE_SANITY_DATASET || 'production',
  apiVersion: '2025-05-01',
  useCdn: false,
})

// Same visibility rule as the site: hidden products are not public, so their titles must not end up in the bundle.
const docs = await client.fetch(
  '*[_type == "product" && (!defined(isHidden) || isHidden != true)]{ _id, title }',
)
const products = docs.map((doc) => ({ id: doc._id, name: doc.title }))
const slugs = buildSlugMap(products, SLUG_REGISTRY)

const added = products.filter((product) => !SLUG_REGISTRY[product.id])
const merged = { ...SLUG_REGISTRY }
added.forEach((product) => {
  merged[product.id] = slugs[product.id]
})

console.log(`${products.length} visible products, ${Object.keys(SLUG_REGISTRY).length} frozen, ${added.length} new`)
added.forEach((product) => console.log(`  + ${slugs[product.id]}  (${product.id})`))

if (process.argv.includes('--check')) {
  process.exit(added.length ? 1 : 0)
}

if (added.length) {
  const body = Object.keys(merged)
    .sort()
    .map((id) => `  ${JSON.stringify(id)}: ${JSON.stringify(merged[id])},`)
    .join('\n')
  const header = `// Frozen product URL slugs: { sanityProductId: slug }.
// A product keeps the slug it was first published with even if its title changes (see src/utils/slug.js).
// Add new products with \`npm run sync-slugs\` before each deploy, then commit this file.
// Only edit an existing slug on purpose: it changes a live URL (old links and Google results would 404).
`
  await writeFile(
    fileURLToPath(new URL('../src/data/slugRegistry.js', import.meta.url)),
    `${header}export const SLUG_REGISTRY = {\n${body}\n}\n`,
  )
  console.log('src/data/slugRegistry.js updated. Commit it.')
}
