import { PRODUCT_CATEGORIES } from '../constants/shop'

export const normalizeCategory = (value) =>
  value?.toString().trim().toLowerCase().replace(/[-\s]/g, '').replace(/s$/g, '')

const primaryCategoryKeys = PRODUCT_CATEGORIES.map((category) => normalizeCategory(category))

const isPrimaryProductCategory = (category) =>
  primaryCategoryKeys.includes(normalizeCategory(category))

export const isProductHomage = (product) => {
  if (product.isHomage === true) return true
  const normCat = normalizeCategory(product.category)
  if (normCat === 'homagetees' || normCat === 'homage' || normCat === 'bootleg') return true
  const nameLower = (product.name || product.title || '').toLowerCase()
  const descLower = (product.desc || product.description || '').toLowerCase()
  return nameLower.includes('homage') || nameLower.includes('bootleg') || descLower.includes('bootleg')
}

export const filterProductsByCategory = (products, categoryFilter) => {
  return products.filter((product) => {
    if (categoryFilter === 'All') return true
    if (categoryFilter === 'New Drop') return product.isNewDrop
    if (categoryFilter === 'Others') return !isPrimaryProductCategory(product.category)

    if (categoryFilter === 'Homage Tees' || categoryFilter === 'Homage') {
      return isProductHomage(product)
    }

    if (categoryFilter === 'Vintage Archive') {
      const isTee = normalizeCategory(product.category) === 'tshirt' || normalizeCategory(product.category) === 'tshirts'
      return isTee && !isProductHomage(product)
    }

    if (categoryFilter === 'T-Shirts' || categoryFilter === 'All Tees') {
      return normalizeCategory(product.category) === 'tshirt' || normalizeCategory(product.category) === 'tshirts' || isProductHomage(product)
    }

    return normalizeCategory(product.category) === normalizeCategory(categoryFilter)
  })
}
