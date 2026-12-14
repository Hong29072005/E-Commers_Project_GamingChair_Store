import { imageSrc } from '../../api/api'

export default function ImageGallery({ product, imgs, imgIdx, setImgIdx }) {
  return (
    <div>
      <div className="aspect-square bg-surface rounded-[14px] overflow-hidden grid place-items-center text-[100px]">
        {imgs[imgIdx]
          ? <img className="w-full h-full object-cover" src={imageSrc(imgs[imgIdx].image_url)} alt={imgs[imgIdx].alt_text || product.name} />
          : <span>🪑</span>}
      </div>
      <div className="flex gap-2 mt-2.5">
        {imgs.map((i, n) => (
          <img key={i.id} src={imageSrc(i.image_url)} alt="" onClick={() => setImgIdx(n)}
            className={`w-16 h-16 object-cover rounded-lg cursor-pointer ${n === imgIdx ? 'opacity-100 outline-2 outline-accent' : 'opacity-60'}`} />
        ))}
      </div>
    </div>
  )
}
