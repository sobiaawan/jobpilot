import { useAuth } from '../context/AuthContext.js'

export function DashboardPage() {
  const { user } = useAuth()

  return (
    <>
      <h1 className="text-3xl font-bold break-words text-slate-900">
        Welcome, {user.name}
      </h1>
      <p className="mt-2 text-slate-600">
        There is nothing here yet. Your job applications will show up here.
      </p>
    </>
  )
}
