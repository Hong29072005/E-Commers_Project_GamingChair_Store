import { ImageBox, UploadBox } from './ImageBox'

// Photo chooser inside the product form. photos = [{ file, url }]
export default function PhotoPicker({ photos, onPick, onRemove, editing }) {
  return (
    <>
      <h3>Product photos</h3>
      <div className="flex gap-2.5 flex-wrap">
        {photos.map((p, i) => (
          <ImageBox key={p.url} src={p.url} cover={i === 0} onRemove={() => onRemove(i)} />
        ))}
        <UploadBox>＋ Add photos<input type="file" accept="image/*" multiple hidden onChange={onPick} /></UploadBox>
      </div>
      <p className="text-muted">JPG, PNG, WEBP or GIF. Big photos are resized automatically. The first photo is the cover shown in the shop.{editing ? ' Photos you add here are added to the existing ones.' : ''}</p>
    </>
  )
}
