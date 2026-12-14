// Green price, with an optional crossed-out old price. big = product page size
export default function Price({ current, original, big = false }) {
  return (
    <div className={`font-bold text-[#9fe870] ${big ? 'text-[28px]' : 'mt-2'}`}>
      {current}
      {original && <s className="text-muted font-normal ml-2">{original}</s>}
    </div>
  )
}
