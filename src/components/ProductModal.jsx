import { useState } from 'react'
import ProductLightbox from './ProductLightbox'

export default function ProductModal({
  product,
  zoomedImage,
  onAddToCart,
  onClose,
  onLike,
  onThumbnailClick,
}) {
  const [isLightboxOpen, setIsLightboxOpen] = useState(false)

  if (!product) return null

  const isReserved = product.isReserved
  const isSold = product.stock === 0 || isReserved

  const images = product.images && product.images.length > 0
    ? product.images
    : [product.image].filter(Boolean)

  const currentImage = zoomedImage || (images.length > 0 ? images[0] : '')
  const currentIndex = images.indexOf(currentImage)

  const handlePrev = (e) => {
    e.stopPropagation()
    const activeIndex = currentIndex === -1 ? 0 : currentIndex
    const prevIndex = (activeIndex - 1 + images.length) % images.length
    onThumbnailClick(images[prevIndex])
  }

  const handleNext = (e) => {
    e.stopPropagation()
    const activeIndex = currentIndex === -1 ? 0 : currentIndex
    const nextIndex = (activeIndex + 1) % images.length
    onThumbnailClick(images[nextIndex])
  }

  return (
    <div key={product.id} className="fixed inset-0 z-[100] flex items-start justify-center bg-black/90 p-0 sm:p-2 backdrop-blur-xl pt-32 md:pt-24">
      <div className="relative w-full h-full max-w-6xl max-h-screen overflow-hidden rounded-[20px] border border-white/10 bg-[#090909] shadow-xl">
        <button
          onClick={onClose}
          className="absolute right-4 top-4 z-20 inline-flex h-10 w-10 items-center justify-center rounded-full bg-white text-black shadow-lg"
        >
          x
        </button>

        <div className="grid gap-0 lg:grid-cols-[1.2fr_0.8fr] h-full">
          <div className="bg-[#111] p-1 md:p-2 overflow-auto">
            <div 
              onClick={() => setIsLightboxOpen(true)}
              className="cursor-zoom-in group relative w-full overflow-hidden rounded-[30px] border border-white/10 bg-black"
            >
              <img
                src={currentImage}
                alt={product.name}
                className="h-[500px] w-full object-contain transition duration-300 group-hover:scale-[1.02] sm:h-[650px]"
              />
              {images.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={(e) => { e.stopPropagation(); handlePrev(e); }}
                    className="absolute left-4 top-1/2 z-40 -translate-y-1/2 flex h-12 w-12 items-center justify-center rounded-full bg-black/60 text-white border border-white/10 shadow-lg backdrop-blur-sm transition-all duration-200 hover:bg-white hover:text-black hover:scale-105 active:scale-95"
                    aria-label="Previous image"
                  >
                    <svg className="w-6 h-6 stroke-current fill-none" strokeWidth="2.5" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    onClick={(e) => { e.stopPropagation(); handleNext(e); }}
                    className="absolute right-4 top-1/2 z-40 -translate-y-1/2 flex h-12 w-12 items-center justify-center rounded-full bg-black/60 text-white border border-white/10 shadow-lg backdrop-blur-sm transition-all duration-200 hover:bg-white hover:text-black hover:scale-105 active:scale-95"
                    aria-label="Next image"
                  >
                    <svg className="w-6 h-6 stroke-current fill-none" strokeWidth="2.5" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
                    </svg>
                  </button>
                </>
              )}
              {isReserved ? (
                <div className="absolute inset-0 z-30 flex items-center justify-center pointer-events-none bg-black/40">
                  <span className="rounded-[20px] border border-[#ffb800]/50 bg-[#ffb800]/20 px-8 py-4 text-2xl sm:text-3xl font-black uppercase tracking-[0.2em] text-[#ffb800] backdrop-blur-sm shadow-[0_0_40px_rgba(255,184,0,0.3)]">
                    RESERVED
                  </span>
                </div>
              ) : isSold ? (
                <div className="absolute inset-0 z-30 flex items-center justify-center pointer-events-none">
                  <span className="rounded-[20px] bg-black/60 px-8 py-4 text-3xl font-black uppercase tracking-[0.2em] text-white shadow-lg">
                    SOLD
                  </span>
                </div>
              ) : null}
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-0 transition duration-300 group-hover:opacity-100" />
              <span className="pointer-events-none absolute bottom-4 right-4 rounded-full bg-white/10 px-3 py-2 text-xs uppercase tracking-[0.3em] text-white/90 backdrop-blur-sm z-35">
                Click to zoom
              </span>
            </div>

            {product.images && product.images.length > 1 && (
              <div className="mt-2 flex gap-2 overflow-x-auto pb-2">
                {product.images.map((image, index) => (
                  <button
                    key={image}
                    type="button"
                    onClick={(event) => {
                      event.stopPropagation()
                      onThumbnailClick(image)
                    }}
                    className={`min-w-[120px] sm:min-w-[140px] overflow-hidden rounded-[24px] border p-1 transition ${
                      zoomedImage === image ? 'border-white/50' : 'border-white/10 hover:border-white/20'
                    }`}
                  >
                    <img src={image} alt={`${product.name} ${index + 1}`} className="h-24 w-full object-cover rounded-[20px]" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="p-3 md:p-4 flex flex-col justify-start gap-3 overflow-auto">
            <p className="uppercase tracking-[0.3em] text-xs text-white/40">{product.category}</p>
            <h2 className="text-4xl font-black leading-tight">{product.name}</h2>
            <p className="text-2xl font-semibold text-white/80">{product.price}</p>
            <p className="max-w-xl text-sm leading-relaxed text-white/60">
              {product.desc}
            </p>

            {/* Size Guide / Fit Finder */}
            {(product.width || product.length) && (
              <div className="rounded-2xl border border-white/10 bg-black/20 p-4 text-sm mt-1">
                <p className="text-white/40 text-xs uppercase tracking-wider mb-3">Interactive Size Guide</p>
                
                <div className="flex items-center gap-6">
                  {/* T-Shirt SVG Diagram */}
                  <div className="shrink-0 rounded-xl bg-white/5 p-2 border border-white/5">
                    <svg className="w-28 h-28 text-white/30 stroke-current fill-none" strokeWidth="1" viewBox="0 0 100 100">
                      {/* Outer outline of T-shirt */}
                      <path d="M 38,15 C 34,16 30,19 25,23 L 5,43 C 4,44 4,46 5,47 L 15,57 C 16,58 18,58 19,57 L 25,48 L 25,88 L 75,88 L 75,48 L 81,57 C 82,58 84,58 85,57 L 95,47 C 96,46 96,44 95,43 L 75,23 C 70,19 66,16 62,15 Z" />
                               
                      {/* Front Collar Curve */}
                      <path d="M 38,15 C 44,24 56,24 62,15" />
                      
                      {/* Back Collar Curve (Dashed) */}
                      <path d="M 38,15 C 44,8 56,8 62,15" strokeDasharray="1.5,1.5" />
                      
                      {/* Bottom Hem line (Dashed) */}
                      <line x1="25" y1="85" x2="75" y2="85" strokeDasharray="1.5,1.5" />
                      
                      {/* Horizontal Width Line (At chest level y=48) */}
                      <line x1="25" y1="48" x2="75" y2="48" stroke="#fff" strokeWidth="1.2" />
                      {/* Arrowheads for Width */}
                      <path d="M 29,45 L 25,48 L 29,51" stroke="#fff" strokeWidth="1.2" />
                      <path d="M 71,45 L 75,48 L 71,51" stroke="#fff" strokeWidth="1.2" />
                      
                      {/* Vertical Length Line (At x=35) */}
                      <line x1="35" y1="13" x2="35" y2="92" stroke="#fff" strokeWidth="1.2" />
                      {/* Arrowheads for Length */}
                      <path d="M 32,17 L 35,13 L 38,17" stroke="#fff" strokeWidth="1.2" />
                      <path d="M 32,88 L 35,92 L 38,88" stroke="#fff" strokeWidth="1.2" />
                      
                      {/* Text Labels inside T-shirt */}
                      <text x="38" y="44" fill="#fff" fontSize="3.8" fontWeight="bold" className="fill-white stroke-none font-sans">
                        Chest Width <tspan fontStyle="italic" fontWeight="normal" fontSize="3.2">(Pit-to-Pit)</tspan>
                      </text>
                      
                      <text x="31" y="52.5" textAnchor="middle" fill="#fff" fontSize="4.2" fontStyle="italic" fontWeight="bold" className="fill-white stroke-none font-sans" transform="rotate(-90, 31, 52.5)">
                        Length
                      </text>
                    </svg>
                  </div>

                  {/* Measurements Table/Stats */}
                  <div className="flex-1 space-y-3">
                    {product.width && (
                      <div>
                        <span className="text-white/40 text-xs block">Chest Width (Pit-to-Pit)</span>
                        <p className="mt-0.5 font-bold text-white text-lg">{product.width} cm</p>
                      </div>
                    )}
                    {product.length && (
                      <div>
                        <span className="text-white/40 text-xs block">Length</span>
                        <p className="mt-0.5 font-bold text-white text-lg">{product.length} cm</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            <div className="grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                disabled={isSold}
                onClick={(event) => onAddToCart(product, event)}
                className={`rounded-2xl px-6 py-4 text-sm font-bold transition ${
                  isSold
                    ? 'cursor-not-allowed bg-white/10 text-white/30'
                    : 'bg-white text-black hover:opacity-90'
                }`}
              >
                {isReserved ? 'Reserved' : isSold ? 'Sold' : 'Add to cart'}
              </button>
              <button
                type="button"
                onClick={() => onLike(product.id)}
                className={`rounded-2xl border px-6 py-4 text-sm transition ${
                  product.isLiked
                    ? 'border-white/20 bg-white text-black'
                    : 'border-white/10 bg-white/5 text-white/80 hover:bg-white hover:text-black'
                }`}
              >
                {product.isLiked ? 'Wishlisted' : 'Add to wishlist'}
              </button>
            </div>

            {/* Contact Actions (WhatsApp & Instagram DM) */}
            <div className="mt-1 flex flex-col gap-2">
              <a
                href={isSold ? '#' : `https://wa.me/${import.meta.env.VITE_WHATSAPP_NUMBER || '6289516385374'}?text=${encodeURIComponent(`Hi, I'd like to ask details about the product *${product.name}* (${product.price})`)}`}
                target={isSold ? '_self' : '_blank'}
                rel="noopener noreferrer"
                onClick={(e) => {
                  if (isSold) {
                    e.preventDefault();
                  }
                }}
                className={`flex items-center justify-center gap-2 rounded-2xl px-6 py-4 text-sm font-bold transition w-full ${
                  isSold
                    ? 'cursor-not-allowed bg-white/5 text-white/20 border border-white/5'
                    : 'bg-[#25D366] text-white hover:bg-[#20ba5a] shadow-[0_0_20px_rgba(37,211,102,0.15)]'
                }`}
              >
                <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                  <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946C.06 5.348 5.397.01 12.008.01c3.202.001 6.212 1.246 8.477 3.514 2.266 2.268 3.507 5.28 3.505 8.484-.004 6.657-5.34 11.997-11.953 11.997-2.005-.001-3.973-.502-5.724-1.455L0 24zm6.835-3.003c1.685.999 3.32 1.488 5.177 1.489 5.485 0 9.948-4.468 9.95-9.953.002-2.657-1.02-5.155-2.88-7.019C17.281 3.652 14.78 2.63 12.12 2.63c-5.492 0-9.959 4.469-9.96 9.956-.001 1.905.508 3.56 1.51 5.239l-.992 3.62 3.738-.978zm13.111-7.277c-.302-.15-1.788-.882-2.062-.982-.275-.1-.475-.15-.674.15-.199.3-.772.982-.947 1.182-.175.2-.35.225-.652.075-3.04-1.52-3.83-2.62-4.595-3.93-.2-.349-.021-.539.154-.714.157-.156.349-.4.523-.6.175-.2.233-.349.349-.574.116-.225.058-.425-.029-.575-.088-.15-.674-1.626-.924-2.226-.244-.589-.492-.51-.674-.519-.172-.008-.371-.01-.57-.01-.199 0-.523.075-.797.375-.275.3-1.047 1.026-1.047 2.502 0 1.477 1.073 2.899 1.222 3.1 1.45 1.9 3.06 3.1 4.9 3.8 1.9.7 2.6.8 3.5.7.8-.1 1.8-.7 2.1-1.4.3-.7.3-1.3.2-1.4-.1-.1-.3-.225-.6-.375z" />
                </svg>
                Ask Details via WhatsApp
              </a>
              <a
                href={isSold ? '#' : `https://ig.me/m/mjbosco.vtg`}
                target={isSold ? '_self' : '_blank'}
                rel="noopener noreferrer"
                onClick={(e) => {
                  if (isSold) {
                    e.preventDefault();
                  }
                }}
                className={`flex items-center justify-center gap-2 rounded-2xl px-6 py-4 text-sm font-bold transition w-full ${
                  isSold
                    ? 'cursor-not-allowed bg-white/5 text-white/20 border border-white/5'
                    : 'bg-gradient-to-r from-[#833AB4] via-[#FD1D1D] to-[#F56040] text-white hover:opacity-90 shadow-[0_0_20px_rgba(253,29,29,0.15)]'
                }`}
              >
                <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                  <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.051.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z" />
                </svg>
                Ask Details via Instagram DM
              </a>
            </div>
          </div>
        </div>
      </div>
      {isLightboxOpen && (
        <ProductLightbox
          image={currentImage}
          images={images}
          onClose={() => setIsLightboxOpen(false)}
          onSelectImage={onThumbnailClick}
        />
      )}
    </div>
  )
}
