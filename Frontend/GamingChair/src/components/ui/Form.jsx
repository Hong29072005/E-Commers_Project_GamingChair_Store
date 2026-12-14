// A <form> that stacks its fields vertically
export default function Form({ className = '', ...props }) {
  return <form className={`flex flex-col gap-2.5 ${className}`} {...props} />
}
