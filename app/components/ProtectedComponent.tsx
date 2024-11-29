import { useAuth } from "@/hooks/useAuth"

export default function AdminDashboard() {
  const { session, status } = useAuth(["ADMIN"])

  if (status === "loading") {
    return <div>Loading...</div>
  }

  return (
    <div>
      <h1>Admin Dashboard</h1>
      <p>Welcome {session?.user?.name}</p>
      {/* Rest of your component */}
    </div>
  )
} 