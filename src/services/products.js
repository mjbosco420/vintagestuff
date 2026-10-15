import { client, urlFor } from '../sanity'
import { createClient } from '@sanity/client'
import { NEW_DROP_DAYS } from '../constants/shop'
import { formatPrice } from '../utils/formatters'
import { getLikedProducts, getSavedLikes } from '../utils/storage' // getLikedProducts tetap diimpor untuk fallback

// Removals: VITE_SANITY_WRITE_TOKEN has been deleted from client-side for security.
// Operations like likes/views are now routed securely through Vercel serverless APIs.

const PRODUCT_QUERY = `*[_type == "product" && (!defined(isHidden) || isHidden != true)]{
  _id,
  title,
  price,
  images,
  category,
  description,
  stock,
  isReserved,
  isHidden,
  isHomage,
  sizes,
  likes,
  views,
  width,
  length,
  _createdAt
}`

// Sanity originals are 3000x4000; serve resized, auto-format (WebP/AVIF) versions instead.
const CARD_IMAGE_WIDTH = 800
const DETAIL_IMAGE_WIDTH = 1600

const resolveImageUrls = (product, width = DETAIL_IMAGE_WIDTH) =>
  (product.images || [])
    .map((image) => {
      try {
        return urlFor(image).width(width).auto('format').quality(80).url()
      } catch (error) {
        console.warn('Unable to resolve Sanity image URL for product', product._id, error)
        return null
      }
    })
    .filter(Boolean)

const mapProduct = (product, savedLikes, likedProducts) => {
  const images = resolveImageUrls(product)
  const cardImage = resolveImageUrls({ ...product, images: (product.images || []).slice(0, 1) }, CARD_IMAGE_WIDTH)[0]
  const createdAt = product._createdAt ? new Date(product._createdAt).getTime() : null
  const isNewDrop = createdAt
    ? Date.now() - createdAt <= NEW_DROP_DAYS * 24 * 60 * 60 * 1000
    : false

  return {
    id: product._id,
    name: product.title,
    price: formatPrice(product.price),
    image: cardImage || images[0] || '/bg.jpg',
    category: product.category,
    desc: product.description,
    images,
    stock: product.stock,
    isReserved: product.isReserved || false,
    isHidden: product.isHidden || false,
    isHomage: product.isHomage || false,
    sizes: product.sizes || [],
    isNewDrop,
    isLiked: Boolean(likedProducts[product._id]),
    likes: product.likes || 0,
    views: product.views || 0,
    width: product.width || null,
    length: product.length || null,
    createdAt,
  }
}

const sortNewestFirst = (a, b) => (b.createdAt || 0) - (a.createdAt || 0)

const sortProducts = (products) => {
  const visible = products.filter((product) => !product.isHidden)
  const available = visible.filter((product) => product.stock > 0 && !product.isReserved).sort(sortNewestFirst)
  const sold = visible.filter((product) => product.stock === 0 || product.isReserved).sort(sortNewestFirst)

  return [...available, ...sold]
}

export const fetchProducts = async (userId) => {
  const savedLikes = getSavedLikes()
  
  let likedProductsMap = {};
  if (userId) {
    try {
      // Fetch the customer document to get their likedProducts array from Sanity
      const customer = await client.fetch(`*[_type == "customer" && _id == $userId][0]{likedProducts}`, { userId });
      if (customer?.likedProducts) {
        likedProductsMap = customer.likedProducts.reduce((acc, productId) => {
          acc[productId] = true; // Convert array to a map for easy lookup
          return acc;
        }, {});
      }
    } catch (error) {
      console.error('Failed to fetch user liked products from Sanity:', error);
      // Fallback to local storage if Sanity fetch fails for authenticated user
      likedProductsMap = getLikedProducts(userId);
    }
  } else {
    // For anonymous users, use local storage
    likedProductsMap = getLikedProducts(userId);
  }

  const products = await client.fetch(PRODUCT_QUERY)

  return sortProducts(products.map((product) => mapProduct(product, savedLikes, likedProductsMap)))
}

export const updateProductLike = async (productId, increment) => {
  try {
    await fetch('/api/update-like', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ productId, increment }),
    })
  } catch (error) {
    console.error('Failed to update likes in Sanity:', error)
  }
}

export const updateProductViews = async (productId) => {
  try {
    await fetch('/api/update-views', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ productId }),
    })
  } catch (error) {
    console.error('Failed to update views in Sanity:', error)
  }
}
