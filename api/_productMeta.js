// Pure helpers for api/product-page.js: build per-product <head> tags and inject them into index.html.
export const SITE_ORIGIN = 'https://mjbosco.com'
const SITE_NAME = 'MJBOSCO'
const USD_EXCHANGE_RATE = 16000 // keep in sync with src/constants/shop.js

const escapeAttr = (value) =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')

export const plainText = (value) => String(value ?? '').replace(/\s+/g, ' ').trim()

export const makeDescription = (product) => {
  const text = plainText(product.description)
  if (!text) return `${product.name} — authentic vintage streetwear from ${SITE_NAME}.`
  if (text.length <= 155) return text
  return `${text.slice(0, 155).replace(/\s+\S*$/, '')}…`
}

export const priceUsd = (price) =>
  typeof price === 'number' ? (price / USD_EXCHANGE_RATE).toFixed(2) : null

export const buildProductMeta = (product, slug, imageUrls) => {
  const url = `${SITE_ORIGIN}/product/${slug}`
  const title = `${plainText(product.name)} | ${SITE_NAME}`
  const description = makeDescription(product)
  const price = priceUsd(product.price)
  const soldOut = product.stock === 0 || product.isReserved === true

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: plainText(product.name),
    description,
    sku: product.id,
    url,
    ...(imageUrls.length ? { image: imageUrls } : {}),
    ...(price
      ? {
          offers: {
            '@type': 'Offer',
            url,
            priceCurrency: 'USD',
            price,
            availability: soldOut ? 'https://schema.org/OutOfStock' : 'https://schema.org/InStock',
            seller: { '@type': 'Organization', name: SITE_NAME },
          },
        }
      : {}),
  }

  return { url, title, description, price, imageUrls, jsonLd }
}

const setTag = (html, pattern, tag) => (pattern.test(html) ? html.replace(pattern, tag) : html.replace('</head>', `    ${tag}\n  </head>`))

export const injectMeta = (html, meta) => {
  const { url, title, description, imageUrls, price, jsonLd } = meta
  const image = imageUrls[0]
  let out = html
  out = setTag(out, /<title>[\s\S]*?<\/title>/i, `<title>${escapeAttr(title)}</title>`)
  out = setTag(out, /<meta name="title"[^>]*>/i, `<meta name="title" content="${escapeAttr(title)}" />`)
  out = setTag(out, /<meta name="description"[^>]*>/i, `<meta name="description" content="${escapeAttr(description)}" />`)
  out = setTag(out, /<link rel="canonical"[^>]*>/i, `<link rel="canonical" href="${url}" />`)
  out = setTag(out, /<meta property="og:type"[^>]*>/i, `<meta property="og:type" content="product" />`)
  out = setTag(out, /<meta property="og:url"[^>]*>/i, `<meta property="og:url" content="${url}" />`)
  out = setTag(out, /<meta property="og:title"[^>]*>/i, `<meta property="og:title" content="${escapeAttr(title)}" />`)
  out = setTag(out, /<meta property="og:description"[^>]*>/i, `<meta property="og:description" content="${escapeAttr(description)}" />`)
  out = setTag(out, /<meta property="twitter:url"[^>]*>/i, `<meta property="twitter:url" content="${url}" />`)
  out = setTag(out, /<meta property="twitter:title"[^>]*>/i, `<meta property="twitter:title" content="${escapeAttr(title)}" />`)
  out = setTag(out, /<meta property="twitter:description"[^>]*>/i, `<meta property="twitter:description" content="${escapeAttr(description)}" />`)
  if (image) {
    out = setTag(out, /<meta property="og:image"[^>]*>/i, `<meta property="og:image" content="${escapeAttr(image)}" />`)
    out = setTag(out, /<meta property="og:image:width"[^>]*>/i, `<meta property="og:image:width" content="1200" />`)
    out = setTag(out, /<meta property="og:image:height"[^>]*>/i, `<meta property="og:image:height" content="630" />`)
    out = setTag(out, /<meta property="twitter:image"[^>]*>/i, `<meta property="twitter:image" content="${escapeAttr(image)}" />`)
  }
  if (price) {
    out = out.replace(
      '</head>',
      `    <meta property="product:price:amount" content="${price}" />\n    <meta property="product:price:currency" content="USD" />\n  </head>`,
    )
  }
  const json = JSON.stringify(jsonLd).replace(/</g, '\\u003c')
  return out.replace('</head>', `    <script type="application/ld+json">${json}</script>\n  </head>`)
}
