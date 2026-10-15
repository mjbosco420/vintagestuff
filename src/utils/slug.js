import { SLUG_REGISTRY } from '../data/slugRegistry.js'

const PRODUCT_PATH = /^\/product\/([^/]+)\/?$/

export const slugify = (text = '') =>
  String(text)
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/['"‘’“”]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .replace(/^(.{1,80})(?:-.*)?$/, '$1')
    .replace(/-+$/, '')

const idTail = (id) => String(id).slice(-4).toLowerCase()

// { productId: slug }
// 1. A product keeps the slug it was first published with (src/data/slugRegistry.js), even if its title is edited later,
//    so shared links and Google's index never break.
// 2. Products not in the registry yet get a slug from their title. Same title as another product, or a clash with a
//    frozen slug, adds the tail of the id so every slug stays unique.
export const buildSlugMap = (products, registry = SLUG_REGISTRY) => {
  const map = {}
  const taken = new Set(Object.values(registry))

  products.forEach((product) => {
    if (registry[product.id]) map[product.id] = registry[product.id]
  })

  const fresh = products.filter((product) => !map[product.id])
  const bases = fresh.map((product) => slugify(product.name) || 'item')
  const counts = bases.reduce((acc, base) => ({ ...acc, [base]: (acc[base] || 0) + 1 }), {})
  fresh.forEach((product, index) => {
    const base = bases[index]
    map[product.id] = counts[base] > 1 || taken.has(base) ? `${base}-${idTail(product.id)}` : base
  })

  return map
}

export const productPath = (slug) => `/product/${slug}`

export const slugFromPath = (pathname) => {
  const match = PRODUCT_PATH.exec(pathname)
  if (!match) return null
  try {
    return decodeURIComponent(match[1])
  } catch {
    return null
  }
}
