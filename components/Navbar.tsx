"use client"

import Link from "next/link"
import { useSession, signOut } from "next-auth/react"

export default function Navbar() {
  const { data: session } = useSession()

  return (
    <div className="navbar">

      <Link href="/">BlackMartShop</Link>

      <div>
        {session?.user?.role === "CS" && (
          <Link href="/cs-dashboard">🎧 CS Panel</Link>
        )}
        {!session ? (
          <Link href="/login">Login</Link>
        ) : (
          <div style={{ display: "flex", gap: 10 }}>

            <img
              src={session.user.image || "/placeholder.jpg"}
              style={{
                width: 40,
                height: 40,
                borderRadius: "50%"
              }}
            />

            <button onClick={() => signOut()}>
              Logout
            </button>

          </div>
        )}

      </div>

    </div>
  )
}