// Two inputs side by side (First name | Last name)
export default function FieldRow({ children }) {
  return <div className="grid grid-cols-2 gap-2.5">{children}</div>
}
