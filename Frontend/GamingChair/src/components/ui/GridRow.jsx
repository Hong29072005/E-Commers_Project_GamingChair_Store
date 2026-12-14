// The 5-column row used for colors in the admin: name | swatch | stock | price | button
// as: 'div' or 'form'.  add = adds a top margin (the "new color" row)
export default function GridRow({ as: Tag = 'div', add = false, className = '', ...props }) {
  return <Tag className={`grid grid-cols-[1.4fr_50px_90px_110px_auto] gap-2 items-center mb-2 ${add ? 'mt-2.5' : ''} ${className}`} {...props} />
}
