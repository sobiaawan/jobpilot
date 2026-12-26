import { Button } from '../components/Button.jsx'
import { PageIntro } from '../components/PageIntro.jsx'

// Shows up in place of the whole app if our own code breaks
export function ErrorPage() {
  return (
    <main className="page py-15">
      <PageIntro title="Something went wrong">
        This page has a problem, but everything you saved is safe. Reload the page to continue.
      </PageIntro>
      <div className="mt-8">
        <Button onClick={() => window.location.reload()}>Reload the page</Button>
      </div>
      <a href="/dashboard" className="mt-3 inline-flex min-h-11 items-center text-link">
        Go to your dashboard
      </a>
    </main>
  )
}
