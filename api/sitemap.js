import { createClient } from '@sanity/client'
import { buildSlugMap } from '../src/utils/slug.js'

const SITE_ORIGIN = 'https://mjbosco.com'
const sanityProjectId = (process.env.VITE_SANITY_PROJECT_ID || process.env.SANITY_PROJECT_ID || 'j7s2sxwm').trim()
const sanityDataset = (process.env.VITE_SANITY_DATASET || process.env.SANITY_DATASET || 'production').trim()

const client = createClient({
  projectId: sanityProjectId,
  dataset: sanityDataset,
  apiVersion: '2025-05-01',
  useCdn: true,
})

// Same visibility rule as api/product-page.js: hidden products are not listed.
const QUERY = `*[_type == "product" && (!defined(isHidden) || isHidden != true)]{ _id, title, _updatedAt }`

const day = (iso) => (iso ? String(iso).slice(0, 10) : null)

const urlEntry = (loc, lastmod, changefreq, priority) =>
  `  <url>\n    <loc>${loc}</loc>\n${lastmod ? `    <lastmod>${lastmod}</lastmod>\n` : ''}    <changefreq>${changefreq}</changefreq>\n    <priority>${priority}</priority>\n  </url>`

// /sitemap.xml: homepage + one entry per visible product, always in sync with Sanity.
export default async function handler(req, res) {
  let docs = []
  try {
    docs = await client.fetch(QUERY)
  } catch (error) {
    console.error('sitemap: Sanity error', error)
    // never serve a half-empty sitemap to Google; let it retry later
    res.setHeader('Cache-Control', 'no-store')
    return res.status(503).send('Temporarily unavailable')
  }

  const products = docs.map((doc) => ({ id: doc._id, name: doc.title, updatedAt: doc._updatedAt }))
  const slugById = buildSlugMap(products)
  const newest = products.map((product) => day(product.updatedAt)).filter(Boolean).sort().pop()

  const entries = [
    urlEntry(`${SITE_ORIGIN}/`, newest, 'daily', '1.0'),
    ...products.map((product) =>
      urlEntry(`${SITE_ORIGIN}/product/${slugById[product.id]}`, day(product.updatedAt), 'weekly', '0.8'),
    ),
  ]

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries.join('\n')}\n</urlset>\n`

  res.setHeader('Content-Type', 'application/xml; charset=utf-8')
  res.setHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=86400')
  return res.status(200).send(xml)
}
