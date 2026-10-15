import { useState, useRef, useEffect } from 'react'

export default function ProductLightbox({ image, onClose, images = [], onSelectImage }) {
  const [zoomScale, setZoomScale] = useState(1.0)
  const [lensPos, setLensPos] = useState({ x: 0, y: 0 })
  const [showLens, setShowLens] = useState(false)
  const [bgPos, setBgPos] = useState('50% 50%')
  const imgRef = useRef(null)

  // Reset zoom scale when image changes
  useEffect(() => {
    setZoomScale(1.0)
    setShowLens(false)
  }, [image])

  // Close on Escape keypress
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [onClose])

  const handleZoomIn = () => {
    setZoomScale((scale) => Math.min(scale + 0.5, 3.0))
  }

  const handleZoomOut = () => {
    setZoomScale((scale) => Math.max(scale - 0.5, 1.0))
  }

  const handleMouseMove = (e) => {
    if (zoomScale > 1.0 || !imgRef.current) return
    const rect = imgRef.current.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top

    // Ensure cursor is inside the image bounds
    if (x < 0 || x > rect.width || y < 0 || y > rect.height) {
      setShowLens(false)
      return
    }

    const bgX = (x / rect.width) * 100
    const bgY = (y / rect.height) * 100

    setLensPos({ x: e.clientX, y: e.clientY })
    setBgPos(`${bgX}% ${bgY}%`)
    setShowLens(true)
  }

  const handleMouseLeave = () => {
    setShowLens(false)
  }

  return (
    <div className="fixed inset-0 z-[200] flex flex-col justify-between bg-black/95 p-4 backdrop-blur-2xl md:p-8 select-none">
      {/* Header */}
      <div className="flex w-full items-center justify-between z-10 px-4">
        <h3 className="text-sm font-bold uppercase tracking-wider text-white/50">Detail View</h3>
        <button
          onClick={onClose}
          className="rounded-full bg-white/10 hover:bg-white/20 active:scale-95 transition p-3 text-white text-lg font-bold w-12 h-12 flex items-center justify-center border border-white/10 cursor-pointer"
        >
          ✕
        </button>
      </div>

      {/* Main Image Area */}
      <div className="relative flex flex-1 items-center justify-center overflow-hidden my-4">
        <div
          className="relative max-w-full max-h-[70vh] cursor-zoom-in overflow-hidden rounded-xl"
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
        >
          <img
            ref={imgRef}
            src={image}
            alt="Product detail"
            className="max-w-full max-h-[70vh] object-contain transition-transform duration-200 ease-out select-none pointer-events-none"
            style={{
              transform: `scale(${zoomScale})`,
            }}
          />

          {/* Magnifying glass lens (Only active when scale is 1.0 and hovering) */}
          {showLens && zoomScale === 1.0 && (
            <div
              className="fixed pointer-events-none w-48 h-48 rounded-full border-2 border-white/30 shadow-[0_0_30px_rgba(0,0,0,0.8)] z-50 bg-no-repeat"
              style={{
                left: `${lensPos.x - 96}px`,
                top: `${lensPos.y - 96}px`,
                backgroundImage: `url(${image})`,
                backgroundSize: `${300}% ${300}%`,
                backgroundPosition: bgPos,
              }}
            />
          )}
        </div>

        {/* Zoom Controls (Float right) */}
        <div className="absolute right-4 top-1/2 -translate-y-1/2 flex flex-col gap-2 z-10">
          <button
            onClick={handleZoomIn}
            className="w-12 h-12 rounded-full bg-white/10 hover:bg-white/20 border border-white/10 text-white font-bold flex items-center justify-center text-xl transition active:scale-90 cursor-pointer"
            title="Zoom In"
          >
            ＋
          </button>
          <button
            onClick={handleZoomOut}
            disabled={zoomScale === 1.0}
            className={`w-12 h-12 rounded-full border text-white font-bold flex items-center justify-center text-xl transition active:scale-90 ${
              zoomScale === 1.0 ? 'bg-white/5 border-white/5 opacity-50 cursor-not-allowed' : 'bg-white/10 hover:bg-white/20 border-white/10 cursor-pointer'
            }`}
            title="Zoom Out"
          >
            －
          </button>
        </div>
      </div>

      {/* Thumbnail Selector (Footer) */}
      {images.length > 1 && (
        <div className="flex w-full justify-center gap-3 overflow-x-auto py-2 z-10">
          {images.map((img, idx) => (
            <button
              key={img}
              onClick={() => onSelectImage(img)}
              className={`w-16 h-16 md:w-20 md:h-20 rounded-xl overflow-hidden border transition p-1 cursor-pointer ${
                img === image ? 'border-white' : 'border-white/10 hover:border-white/30'
              }`}
            >
              <img
                src={img}
                alt={`Thumbnail ${idx + 1}`}
                className="w-full h-full object-cover rounded-lg pointer-events-none"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
