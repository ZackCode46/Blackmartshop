import "./globals.css"
import Link from "next/link"
import { Toaster } from "react-hot-toast"
import { CartProvider } from "@/context/CartContext"
import Providers from "./providers"
import { RoleAwareNavLinks, NavAuthActions } from "@/components/NavAuthActions"

export const metadata = {
  icons: {
    icon: "/favicon.ico",
    apple: "/apple-touch-icon.png",
  },
  manifest: "/site.webmanifest",
  title: "BlackMartShop",
  description: "Electronics marketplace",
}
export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {

  return (
    <html lang="en">

      <body>
        <Providers>

          <CartProvider>

            <header className="navbar">
              <div className="container nav-inner">

                <Link href="/" className="logo">
                  BlackMartShop
                </Link>

                <nav className="nav-links">
                  <Link href="/">Home</Link>
                  <Link href="/products">Products</Link>
                  <Link href="/consultation">Consultation</Link>
                  <Link href="/cart">Cart</Link>
                  <Link href="/account">Account </Link>
                  <RoleAwareNavLinks />
                  <NavAuthActions />

                </nav>

              </div>
            </header>

            <main className="main">
              {children}
            </main>

            {/* 🔔 Notification Toast */}
            <Toaster
              position="top-right"
              toastOptions={{
                style: {
                  background: "#111",
                  color: "#fff",
                  borderRadius: "8px",
                },
              }}
            />

            <footer className="footer">
              © 2026 BlackMartShop
            </footer>

          </CartProvider>
        </Providers>

      </body>

    </html>
  )
}