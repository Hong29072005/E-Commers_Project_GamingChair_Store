import { useEffect, useState } from 'react'

const slides = [
  {
    poster: '/slides/poster1.jpg',
    title: 'Christmas Sale',
    subtitle: 'UP TO 50% OFF | Give The Gift of Sitting Right',
    button: 'SHOP NOW',
  },
  {
    poster: '/slides/poster2.jpg',
    title: 'Ergo Pro Series',
    subtitle: 'UP TO 40% OFF | All-Day Comfort & Support',
    button: 'SHOP NOW',
  },
  { poster: '/slides/poster3.jpg' },
]

const FONT_STYLE = {
  fontFamily:
    "'Kantumruy Pro', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
  letterSpacing: '0px',
}

export default function HeroSlider() {
  const [i, setI] = useState(0)
  const next = () => setI((n) => (n + 1) % slides.length)
  const prev = () => setI((n) => (n - 1 + slides.length) % slides.length)

  useEffect(() => {
    const t = setInterval(next, 5000)
    return () => clearInterval(t)
  }, [i])

  const goProducts = () =>
    document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' })

  const arrow =
    'absolute top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-black/45 hover:bg-black/70 text-white text-2xl cursor-pointer z-20'

  return (
    <div
      style={FONT_STYLE}
      className="relative overflow-hidden rounded-2xl aspect-[5/2] max-[760px]:aspect-[16/9] mb-6 tracking-normal antialiased"
    >
      {slides.map((s, n) => {
        const hasOverlayContent = Boolean(s.title || s.subtitle || s.button)

        return (
          <div
            key={n}
            className={`absolute inset-0 transition-opacity duration-700 ${n === i ? 'opacity-100' : 'opacity-0 pointer-events-none'
              } ${s.poster
                ? 'bg-black'
                : `${s.bg} flex items-center px-14 max-[760px]:px-6`
              }`}
          >
            {s.poster ? (
              <div className="relative w-full h-full">
                <img
                  src={s.poster}
                  alt={s.title || `Poster ${n + 1}`}
                  onClick={goProducts}
                  className="absolute inset-0 w-full h-full object-cover cursor-pointer"
                />

                {hasOverlayContent && (
                  <>
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 z-0 bg-gradient-to-r from-black/75 via-black/35 to-transparent"
                    />
                    <div className="relative z-0 flex h-full flex-col justify-center px-14 max-[760px]:px-6 max-w-2xl text-white tracking-normal pointer-events-none">
                      {s.title && (
                        <h2 className="m-0  text-4xl sm:text-5xl max-[760px]:text-2xl font-bold leading-tight tracking-normal">
                          {s.title}
                        </h2>
                      )}
                      {s.subtitle && (
                        <p className="mt-2.5 mb-0 text-sm sm:text-base max-[760px]:text-xs font-normal text-white/90 leading-normal tracking-normal">
                          {s.subtitle}
                        </p>
                      )}
                      {s.button && (
                        <div className="mt-4 max-[760px]:mt-3 pointer-events-auto">
                          <button
                            type="button"
                            onClick={goProducts}
                            className="rounded-md border border-white/65 bg-black/35 hover:bg-white hover:text-black px-5 py-2 max-[760px]:px-3.5 max-[760px]:py-1.5 text-xs sm:text-sm font-semibold leading-none tracking-normal uppercase text-white transition cursor-pointer"
                          >
                            {s.button}
                          </button>
                        </div>
                      )}
                    </div>
                  </>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-2 max-[760px]:grid-cols-1 gap-6 items-center w-full tracking-normal">
                <div>
                  <h1 className="m-0 text-5xl max-[760px]:text-3xl font-bold leading-tight tracking-normal">
                    {s.title}
                  </h1>
                  <p className="mt-2.5 mb-0 text-lg text-white/80 leading-normal tracking-normal">
                    {s.text}
                  </p>
                  <button
                    onClick={goProducts}
                    className="mt-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-[10px] px-7 py-3 text-base font-semibold tracking-normal cursor-pointer"
                  >
                    {s.button}
                  </button>
                </div>
                <div className="grid place-items-center text-[150px] max-[760px]:hidden">
                  {s.image ? (
                    <img
                      src={s.image}
                      alt=""
                      className="max-h-[340px] object-contain rounded-xl"
                    />
                  ) : (
                    s.emoji
                  )}
                </div>
              </div>
            )}
          </div>
        )
      })}
      <div className="absolute inset-0 z-0 pointer-events-none">
      <button className={`${arrow} left-3`} onClick={prev} aria-label="Previous">
        ‹
      </button>
      <button className={`${arrow} right-3`} onClick={next} aria-label="Next">
        ›
      </button>
      </div>

      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2 z-20">
        {slides.map((_, n) => (
          <button
            key={n}
            onClick={() => setI(n)}
            aria-label={`Slide ${n + 1}`}
            className={`h-2.5 rounded-full cursor-pointer transition-all ${n === i ? 'w-7 bg-indigo-500' : 'w-2.5 bg-white/40'
              }`}
          />
        ))}
      </div>
    </div>
  )
}