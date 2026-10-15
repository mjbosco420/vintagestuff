import { createClient } from '@sanity/client'
import { checkCsrf } from './_csrf.js'

const sanityToken = (process.env.SANITY_SECRET_API_TOKEN || '').trim()
const sanityProjectId = (process.env.VITE_SANITY_PROJECT_ID || process.env.SANITY_PROJECT_ID || 'j7s2sxwm').trim()
const sanityDataset = (process.env.VITE_SANITY_DATASET || process.env.SANITY_DATASET || 'production').trim()

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method not allowed' })
  }

  if (!checkCsrf(req, res)) return

  try {
    const { productId, increment } = req.body

    if (!productId) {
      return res.status(400).json({ message: 'Product ID is required.' })
    }
    if (!sanityToken) {
      return res.status(500).json({ message: 'Server configuration error: missing Sanity token.' })
    }

    const serverClient = createClient({
      projectId: sanityProjectId,
      dataset: sanityDataset,
      apiVersion: '2025-05-01',
      useCdn: false,
      token: sanityToken,
    })

    const result = await serverClient
      .patch(productId)
      .setIfMissing({ likes: 0 })
      .inc({ likes: increment ? 1 : -1 })
      .commit()

    return res.status(200).json({ success: true, likes: result.likes })
  } catch (error) {
    console.error('Failed to update product likes:', error)
    return res.status(500).json({ message: error.message || 'Failed to update likes.' })
  }
}
