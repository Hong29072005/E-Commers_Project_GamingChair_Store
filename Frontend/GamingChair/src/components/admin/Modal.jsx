import Form from '../ui/Form'

// Dark overlay + centered white-ish box. Clicking outside calls onClose.
// The box is a <form>, so it gets onSubmit.
export default function Modal({ onClose, onSubmit, children }) {
  return (
    <div className="fixed inset-0 bg-black/65 grid items-start justify-items-center overflow-auto px-3 py-[30px] z-20" onClick={onClose}>
      <Form className="bg-surface border border-line rounded-2xl p-[22px] w-[min(680px,100%)]"
        onClick={(e) => e.stopPropagation()} onSubmit={onSubmit}>
        {children}
      </Form>
    </div>
  )
}
