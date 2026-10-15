import { useState, useRef } from 'react'
import { CATEGORIES, TSHIRT_SUBCATEGORIES } from '../constants/shop'

export default function CategoryFilter({ activeCategory, onCategoryClick, searchQuery, onSearchChange }) {
  const [isTeeHovered, setIsTeeHovered] = useState(false)
  const [isSubMenuManuallyOpen, setIsSubMenuManuallyOpen] = useState(false)
  const hoverTimeoutRef = useRef(null)

  const isTeeCategoryActive =
    activeCategory === 'T-Shirts' ||
    activeCategory === 'Homage Tees'

  // Sub-bar shows when hovered OR explicitly opened on mobile/toggle
  const showSubBar = isTeeHovered || isSubMenuManuallyOpen

  const handleMouseEnterTee = () => {
    if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current)
    setIsTeeHovered(true)
  }

  const handleMouseLeaveTee = () => {
    hoverTimeoutRef.current = setTimeout(() => {
      setIsTeeHovered(false)
      setIsSubMenuManuallyOpen(false)
    }, 250)
  }

  const handleTeeButtonClick = () => {
    // If currently in Homage Tees, clicking T-Shirts switches to all T-Shirts and auto-hides submenu
    if (activeCategory === 'Homage Tees') {
      onCategoryClick('T-Shirts')
      setIsSubMenuManuallyOpen(false)
      setIsTeeHovered(false)
      return
    }

    // If currently on T-Shirts: toggle auto-hide on click
    if (activeCategory === 'T-Shirts') {
      setIsSubMenuManuallyOpen((prev) => !prev)
      setIsTeeHovered(false)
      return
    }

    // If coming from another category (All, Hoodies, etc.):
    onCategoryClick('T-Shirts')
    setIsSubMenuManuallyOpen(false)
    setIsTeeHovered(false)
  }

  const handleHomageClick = (subId) => {
    onCategoryClick(subId)
    setIsSubMenuManuallyOpen(false)
    setIsTeeHovered(false)
  }

  return (
    <section id="collections" className="mx-auto max-w-7xl px-6 py-20">
      <div className="mx-auto mb-10 max-w-md">
        <input
          type="text"
          placeholder="Search for vintage pieces..."
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          className="w-full rounded-full border border-white/10 bg-white/5 px-6 py-4 text-sm text-white outline-none transition placeholder:text-white/40 focus:border-white/30 focus:bg-white/10 shadow-[0_10px_40px_-20px_rgba(255,255,255,0.1)]"
        />
      </div>

      {/* Main Category Row */}
      <div className="flex flex-wrap justify-center gap-3 sm:gap-4">
        {CATEGORIES.map((item) => {
          const isTee = item === 'T-Shirts'
          const isSelected = isTee ? isTeeCategoryActive : activeCategory === item

          if (isTee) {
            return (
              <div
                key={item}
                className="relative"
                onMouseEnter={handleMouseEnterTee}
                onMouseLeave={handleMouseLeaveTee}
              >
                <button
                  onClick={handleTeeButtonClick}
                  className={`group relative flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold uppercase tracking-[0.2em] transition-all duration-300 ${
                    isSelected
                      ? 'bg-white text-black shadow-[0_12px_40px_-28px_rgba(255,255,255,0.6)]'
                      : 'bg-white/5 text-white/70 hover:bg-white/15'
                  }`}
                >
                  <span>{item}</span>
                  <svg
                    className={`w-3.5 h-3.5 transition-transform duration-300 opacity-60 group-hover:opacity-100 ${
                      showSubBar ? 'rotate-180' : ''
                    }`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 9l-7 7-7-7" />
                  </svg>
                </button>
              </div>
            )
          }

          return (
            <button
              key={item}
              onClick={() => onCategoryClick(item)}
              className={`rounded-full px-6 py-3 text-sm font-semibold uppercase tracking-[0.2em] transition duration-300 ${
                isSelected
                  ? 'bg-white text-black shadow-[0_12px_40px_-28px_rgba(255,255,255,0.6)]'
                  : 'bg-white/5 text-white/70 hover:bg-white/15'
              }`}
            >
              {item}
            </button>
          )
        })}
      </div>

      {/* Sub-Category Bar (Konsep 3 with Konsep 2 Frosted Glass Touch) */}
      <div
        className={`transition-all duration-300 ease-out overflow-hidden ${
          showSubBar
            ? 'max-h-24 opacity-100 mt-5 translate-y-0 visible'
            : 'max-h-0 opacity-0 mt-0 -translate-y-2 invisible pointer-events-none'
        }`}
        onMouseEnter={handleMouseEnterTee}
        onMouseLeave={handleMouseLeaveTee}
      >
        <div className="flex justify-center px-2">
          <div className="inline-flex flex-wrap items-center justify-center gap-2 p-1.5 rounded-full bg-black/80 backdrop-blur-2xl border border-white/15 shadow-[0_15px_35px_rgba(0,0,0,0.8),0_0_20px_rgba(255,255,255,0.05)]">
            {TSHIRT_SUBCATEGORIES.map((sub) => {
              const isSubSelected = activeCategory === sub.id

              return (
                <button
                  key={sub.id}
                  onClick={() => handleHomageClick(sub.id)}
                  className={`group relative flex items-center gap-2 rounded-full px-4 sm:px-5 py-2 text-xs font-semibold uppercase tracking-[0.16em] transition-all duration-300 ${
                    isSubSelected
                      ? 'bg-white text-black shadow-[0_4px_20px_rgba(255,255,255,0.35)] scale-[1.03]'
                      : 'text-white/75 hover:text-white hover:bg-white/10'
                  }`}
                >
                  <span>{sub.label}</span>
                  {sub.badge && (
                    <span
                      className={`text-[9px] px-1.5 py-0.5 rounded font-mono font-bold tracking-widest transition-colors ${
                        isSubSelected
                          ? 'bg-black text-white'
                          : 'bg-white/10 text-white/90 border border-white/20 group-hover:border-white/50 group-hover:text-white'
                      }`}
                    >
                      {sub.badge}
                    </span>
                  )}
                </button>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
