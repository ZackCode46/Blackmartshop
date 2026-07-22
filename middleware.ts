import { withAuth } from "next-auth/middleware"
import { NextResponse } from "next/server"

export default withAuth(
  function middleware(req) {
    const token = req.nextauth.token
    const pathname = req.nextUrl.pathname

    const isAuthPage =
      pathname.startsWith("/login") ||
      pathname.startsWith("/register")

    const isApiAuth = pathname.startsWith("/api/auth")

    // Endpoint publik yang TIDAK butuh session:
    // - /api/register: bikin akun baru, wajar kalau belum ada token
    // - /api/payment/webhook: dipanggil server Xendit, bukan browser user,
    //   diverifikasi via callback token di dalam route-nya sendiri.
    const isPublicApi =
      pathname.startsWith("/api/register") ||
      pathname.startsWith("/api/payment/webhook")

    // 🚨 PENTING: skip semua proses NextAuth & endpoint publik
    if (isApiAuth || isPublicApi) {
      return NextResponse.next()
    }

    // Kalau sudah login dan buka login/register → redirect ke home
    if (token && isAuthPage) {
      return NextResponse.redirect(new URL("/", req.url))
    }

    const role = token?.role as string | undefined

    // /dashboard = admin panel, khusus ADMIN
    if (pathname.startsWith("/dashboard") && role !== "ADMIN") {
      return NextResponse.redirect(new URL("/", req.url))
    }

    // /cs-dashboard = khusus CS (admin juga boleh masuk untuk pantau)
    if (pathname.startsWith("/cs-dashboard") && role !== "CS" && role !== "ADMIN") {
      return NextResponse.redirect(new URL("/", req.url))
    }

    // /seller = area kelola toko, khusus yang rolenya sudah SELLER (admin juga boleh)
    if (pathname.startsWith("/seller") && role !== "SELLER" && role !== "ADMIN") {
      return NextResponse.redirect(new URL("/account?tab=seller", req.url))
    }

    return NextResponse.next()
  },
  {
    callbacks: {
      authorized: ({ token, req }) => {
        const pathname = req.nextUrl.pathname

        const isAuthPage =
          pathname.startsWith("/login") ||
          pathname.startsWith("/register")

        const isApiAuth = pathname.startsWith("/api/auth")
        const isPublicApi =
          pathname.startsWith("/api/register") ||
          pathname.startsWith("/api/payment/webhook")

        // 🚨 PENTING
        if (isApiAuth || isPublicApi) return true

        if (isAuthPage) return true

        return !!token
      },
    },
    pages: {
      signIn: "/login",
    },
  }
)

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
}