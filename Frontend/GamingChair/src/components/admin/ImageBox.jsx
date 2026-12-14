import IconButton from '../ui/IconButton'

const box = 'w-[90px] h-[90px] rounded-[10px] overflow-hidden relative bg-surface'

// A photo thumbnail with a ✕ button (and an optional "Cover" badge)
export function ImageBox({ src, onRemove, cover = false }) {
  return (
    <div className={box}>
      <img className="w-full h-full object-cover" src={src} alt="" />
      <IconButton overlay type="button" onClick={onRemove}>✕</IconButton>
      {cover && <span className="absolute left-1 bottom-1 bg-accent text-[11px] px-[7px] py-0.5 rounded-full">Cover</span>}
    </div>
  )
}

// The dashed "＋ Add photos" box. Put the <input type="file" hidden /> as children.
export function UploadBox({ children }) {
  return <label className={`${box} grid place-items-center border border-dashed border-line cursor-pointer text-muted`}>{children}</label>
}
