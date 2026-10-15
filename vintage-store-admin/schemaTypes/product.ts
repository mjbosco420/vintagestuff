export default {
  name: 'product',
  title: 'Products',
  type: 'document',

  fields: [
    {
      name: 'title',
      title: 'Product Name',
      type: 'string',
    },

    {
      name: 'price',
      title: 'Price',
      type: 'number',
    },

    {
      name: 'images',
      title: 'Product Images',
      type: 'array',
      of: [{ type: 'image' }],
    },

    {
      name: 'category',
      title: 'Category',
      type: 'string',
      description: 'Use Hoodies, T-Shirts, Outerwear, or Pants for primary menus. Any other value will appear under Others on the website.',
    },

    {
      name: 'description',
      title: 'Description',
      type: 'text',
    },

    {
      name: 'stock',
      title: 'Stock',
      type: 'number',
    },

    {
      name: 'isReserved',
      title: 'Reserved',
      type: 'boolean',
      initialValue: false,
      description: 'Check this if the product is reserved or shipped.',
    },

    {
      name: 'isHidden',
      title: 'Hide Product',
      type: 'boolean',
      initialValue: false,
      description: 'Aktifkan ini untuk menyembunyikan produk dari website (produk otomatis pindah ke folder Hidden Products).',
    },

    {
      name: 'isHomage',
      title: 'Homage / Bootleg Tee',
      type: 'boolean',
      initialValue: false,
      description: 'Aktifkan ini jika produk adalah Homage / Bootleg Tee (akan muncul khusus di sub-menu HOMAGE TEES).',
    },

    {
      name: 'sizes',
      title: 'Sizes',
      type: 'array',
      of: [{ type: 'string' }],
    },

    {
      name: 'likes',
      title: 'Likes',
      type: 'number',
      initialValue: 0,
      description: 'Total number of likes across all users.',
    },
    {
      name: 'views',
      title: 'Views',
      type: 'number',
      initialValue: 0,
      description: 'Total number of times this product has been viewed.',
    },
    {
      name: 'width',
      title: 'Lebar Dada (Width in cm)',
      type: 'number',
      description: 'Lebar dada pakaian vintage (Pit-to-pit dalam cm). Contoh: 55',
    },
    {
      name: 'length',
      title: 'Panjang Baju (Length in cm)',
      type: 'number',
      description: 'Panjang pakaian vintage dari bahu ke bawah (dalam cm). Contoh: 70',
    },
  ],
}
