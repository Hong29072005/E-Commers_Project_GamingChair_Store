// Admin table. Styles for <th> and <td> are written once here.
export default function Table({ children }) {
  return (
    <table className="w-full border-collapse
      [&_th]:text-left [&_th]:text-muted [&_th]:font-medium [&_th]:text-[13px]
      [&_th]:px-2 [&_th]:py-2.5 [&_th]:border-b [&_th]:border-line [&_th]:align-middle
      [&_td]:px-2 [&_td]:py-2.5 [&_td]:border-b [&_td]:border-line [&_td]:align-middle">
      {children}
    </table>
  )
}
