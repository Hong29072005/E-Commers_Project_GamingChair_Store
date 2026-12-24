// variant: 'primary' (purple) | 'ghost' (outline) | 'danger' (red)
// small: smaller button
// as: render another tag, e.g. <Button as="a" href="#/checkout">
const variants = {
  primary: 'bg-[#0741ab] text-white border-0',
  ghost: 'bg-transparent text-inherit border border-line',
  danger: 'bg-[#7a2530] text-white border-0',
}

export default function Button({ as: Tag = 'button', variant = 'primary', small = false, className = '', ...props }) {
  const size = small ? 'px-[18px] py-2 text-sm mt-1.5' : 'px-7 py-3 text-base my-3.5'
  return (
    <Tag
      className={`inline-block rounded-[10px] cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${variants[variant]} ${size} ${className}`}
      {...props}
    />
  )
}
