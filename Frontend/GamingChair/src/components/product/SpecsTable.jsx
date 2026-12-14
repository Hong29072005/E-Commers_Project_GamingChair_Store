export default function SpecsTable({ specs }) {
  return (
    <table className="w-full border-collapse mt-3">
      <tbody>{specs.map(([k, v]) => (
        <tr key={k}>
          <th className="text-left text-muted font-normal py-[7px] border-b border-line">{k}</th>
          <td className="py-[7px] border-b border-line">{v}</td>
        </tr>
      ))}</tbody>
    </table>
  )
}
