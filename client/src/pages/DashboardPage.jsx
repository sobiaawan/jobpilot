import { useAuth } from '../context/AuthContext.js'

export function DashboardPage() {
  const { user, logout } = useAuth()

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="flex items-center justify-between border-b border-slate-200 bg-white px-6 py-4">
        <span className="text-xl font-bold text-slate-900">JobPilot</span>
        <button
          type="button"
          onClick={logout}
          className="cursor-pointer rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
        >
          Log out
        </button>
      </header>
      <main className="mx-auto max-w-4xl px-6 py-10">
        <h1 className="text-3xl font-bold break-words text-slate-900">
          Welcome, {user.name}
        </h1>
        <p className="mt-2 text-slate-600">
          There is nothing here yet. Your job applications will show up here.
        </p>
      </main>
    </div>
  )
}
