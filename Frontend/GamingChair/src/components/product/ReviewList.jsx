export default function ReviewList({ reviews }) {
  return (
    <>
      <h2>Reviews</h2>
      {reviews.length === 0 && <p className="text-muted">No reviews yet.</p>}
      {reviews.map((r) => (
        <div className="bg-surface rounded-[10px] px-4 py-3 mb-2.5" key={r.id}>
          <b>{'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)} {r.title}</b>
          <p>{r.comment}</p>
        </div>
      ))}
    </>
  )
}
