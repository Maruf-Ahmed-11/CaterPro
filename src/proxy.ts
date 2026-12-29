import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Check BetterAuth session cookies (supports plain, __Secure-, and chunked cookies)
  const hasSession = request.cookies.getAll().some(
    (cookie) =>
      (cookie.name.includes("better-auth.session_token") ||
        cookie.name.includes("better-auth.session_data") ||
        cookie.name.endsWith(".session_token")) &&
      Boolean(cookie.value && cookie.value.trim() !== "")
  );

  // Protect /dashboard and all nested routes
  const isProtectedRoute = pathname.startsWith("/dashboard");
  if (isProtectedRoute && !hasSession) {
    const signInUrl = new URL("/sign-in", request.url);
    signInUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(signInUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard", "/dashboard/:path*"],
};

export default proxy;
