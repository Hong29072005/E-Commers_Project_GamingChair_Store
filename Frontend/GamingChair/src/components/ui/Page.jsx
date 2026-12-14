// The centered <main> wrapper every page uses. narrow = small page (login forms)
export default function Page({ narrow = false, className = '', children }) {
  return (
    <main className={`${narrow ? 'max-w-[440px]' : 'max-w-[1150px]'} mx-auto p-6 ${className}`}>
      {children}
    </main>
  )
}
