"use client"

import Link from "next/link"
import { useSession, signOut } from "next-auth/react"

export function RoleAwareNavLinks() {
  const { data: session } = useSession()
  const role = session?.user?.role

  return (
    <>
      {role === "CS" && (
        <Link href="/cs-dashboard">Customer Service</Link>
      )}
      {role === "ADMIN" && <Link href="/dashboard">Dashboard</Link>}
    </>
  )
}

export function NavAuthActions() {
  const { data: session, status } = useSession()

  if (status === "loading") return null

  if (!session) {
    return <Link href="/login">Login</Link>
  }

  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
      <img
        src={session.user.image || "/placeholder.jpg"}
        alt={session.user.name || "User"}
        referrerPolicy="no-referrer"
        style={{ width: 32, height: 32, borderRadius: "50%" }}
      />
      <button onClick={() => signOut()}>Logout</button>
    </div>
  )
}
