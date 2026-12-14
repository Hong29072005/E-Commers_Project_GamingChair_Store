import { useEffect, useState } from 'react'

// ✏️ Edit your slides here.
// Poster slide → { poster: '/slides/poster1.jpg' }  (image fills the whole slide)
// Text slide   → { title, text, button, bg, emoji, image }
const slides = [
  { poster: '/slides/poster1.jpg' },
  { poster: '/slides/poster2.jpg' },
  { poster: '/slides/poster3.jpg' },
]

export default function HeroSlider() {
  const [i, setI] = useState(0)
  const next = () => setI((n) => (n + 1) % slides.length)
  const prev = () => setI((n) => (n - 1 + slides.length) % slides.length)

  useEffect(() => {
    const t = setInterval(next, 5000) // change slide every 5 seconds
    return () => clearInterval(t)
  }, [i])

  const goProducts = () => document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' })
  const arrow = 'absolute top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-black/45 hover:bg-black/70 text-2xl cursor-pointer z-10'

  return (
    // aspect-[5/2] = the slider height follows the poster shape, so posters are not cut
    <div className="relative overflow-hidden rounded-2xl aspect-[5/2] max-[760px]:aspect-[16/9] mb-6">
      {slides.map((s, n) => (
        <div key={n}
          className={`absolute inset-0 transition-opacity duration-700 ${n === i ? 'opacity-100' : 'opacity-0 pointer-events-none'}
            ${s.poster ? 'bg-black' : `${s.bg} flex items-center px-14 max-[760px]:px-6`}`}>
          {s.poster ? (
            <img src={s.poster} alt="Poster" onClick={goProducts} className="w-full h-full object-cover cursor-pointer" />
          ) : (
            <div className="grid grid-cols-2 max-[760px]:grid-cols-1 gap-6 items-center w-full">
              <div>
                <h1 className="text-5xl max-[760px]:text-3xl font-extrabold mt-0">{s.title}</h1>
                <p className="text-lg text-white/80">{s.text}</p>
                <button onClick={goProducts} className="bg-accent text-white rounded-[10px] px-7 py-3 text-base cursor-pointer">{s.button}</button>
              </div>
              <div className="grid place-items-center text-[150px] max-[760px]:hidden">
                {s.image ? <img src={s.image} alt="" className="max-h-[340px] object-contain rounded-xl" /> : s.emoji}
              </div>
            </div>
          )}
        </div>
      ))}

      <button className={`${arrow} left-3`} onClick={prev} aria-label="Previous">‹</button>
      <button className={`${arrow} right-3`} onClick={next} aria-label="Next">›</button>

      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2 z-10">
        {slides.map((_, n) => (
          <button key={n} onClick={() => setI(n)} aria-label={`Slide ${n + 1}`}
            className={`h-2.5 rounded-full cursor-pointer transition-all ${n === i ? 'w-7 bg-accent' : 'w-2.5 bg-white/40'}`} />
        ))}
      </div>
    </div>
  )
}
