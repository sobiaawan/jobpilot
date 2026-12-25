// The part of the page below the header
export function PageContent({ children }) {
  return (
    <main id="content" tabIndex={-1} className="page pt-12 pb-24 md:pt-15">
      {children}
    </main>
  )
}
