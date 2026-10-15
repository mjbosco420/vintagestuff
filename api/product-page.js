import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createClient } from '@sanity/client'
import imageUrlBuilder from '@sanity/image-url'
import { buildSlugMap } from '../src/utils/slug.js'
import { buildProductMeta, injectMeta } from './_productMeta.js'

const sanityProjectId = (process.env.VITE_SANITY_PROJECT_ID || process.env.SANITY_PROJECT_ID || 'j7s2sxwm').trim()
const sanityDataset = (process.env.VITE_SANITY_DATASET || process.env.SANITY_DATASET || 'production').trim()

const client = createClient({
  projectId: sanityProjectId,
  dataset: sanityDataset,
  apiVersion: '2025-05-01',
  useCdn: true,
})
const builder = imageUrlBuilder(client)

const QUERY = `*[_type == "product" && (!defined(isHidden) || isHidden != true)]{
  _id, title, price, images, description, stock, isReserved
}`

// Only ever serve something that really is the built app shell (never a login or error page).
const isAppShell = (html) => typeof html === 'string' && html.includes('<div id="root">') && html.includes('/assets/index-')

// The built index.html: bundled with this function (vercel.json includeFiles); falls back to fetching it from the same deployment.
const loadShell = async (req) => {
  for (const file of [join(process.cwd(), 'dist', 'index.html'), fileURLToPath(new URL('../dist/index.html', import.meta.url))]) {
    try {
      const html = await readFile(file, 'utf8')
      if (isAppShell(html)) return html
    } catch {
      // try the next location
    }
  }
  const proto = req.headers['x-forwarded-proto'] || 'https'
  const baseRes = await fetch(`${proto}://${req.headers.host}/index.html`, { headers: { cookie: req.headers.cookie || '' } })
  const html = baseRes.ok ? await baseRes.text() : ''
  if (!isAppShell(html)) throw new Error('index.html is not the app shell')
  return html
}

// WhatsApp / Google crawlers read this server-rendered <head>; the React app then takes over in the browser.
export default async function handler(req, res) {
  const slug = String(req.query.slug || '')

  let baseHtml
  try {
    baseHtml = await loadShell(req)
  } catch (error) {
    console.error('product-page: cannot load index.html', error)
    res.setHeader('Cache-Control', 'no-store')
    return res.status(500).send('Temporarily unavailable')
  }

  const sendHtml = (status, html, cache) => {
    res.setHeader('Content-Type', 'text/html; charset=utf-8')
    res.setHeader('Cache-Control', cache)
    return res.status(status).send(html)
  }

  try {
    const docs = await client.fetch(QUERY)
    const products = docs.map((doc) => ({
      id: doc._id,
      name: doc.title,
      price: doc.price,
      description: doc.description,
      stock: doc.stock,
      isReserved: doc.isReserved,
      images: doc.images || [],
    }))
    const slugById = buildSlugMap(products)
    const product = products.find((item) => slugById[item.id] === slug)

    // unknown / hidden product: plain app shell with a real 404 so Google drops it (the app sends visitors to /)
    if (!product) return sendHtml(404, baseHtml, 'public, s-maxage=60')

    const imageUrls = product.images
      .slice(0, 4)
      .map((image, index) => {
        try {
          const img = builder.image(image).format('jpg').quality(80)
          // first image doubles as the social card: 1200x630 on a dark background, product centered
          // ignoreImageParams: skip the builder's auto-crop (rect) so fit=fill pads instead of cropping
          return (index === 0 ? img.width(1200).height(630).fit('fill').bg('0a0a0a').ignoreImageParams() : img.width(1200)).url()
        } catch {
          return null
        }
      })
      .filter(Boolean)

    const meta = buildProductMeta(product, slug, imageUrls)
    return sendHtml(200, injectMeta(baseHtml, meta), 'public, s-maxage=300, stale-while-revalidate=3600')
  } catch (error) {
    console.error('product-page: Sanity error', error)
    return sendHtml(200, baseHtml, 'no-store') // still serve the working app
  }
}
