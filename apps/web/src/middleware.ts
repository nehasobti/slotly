import { NextResponse, type NextRequest } from "next/server";

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const isDashboardRoute = pathname.startsWith("/dashboard");
  const isAdminRoute = pathname.startsWith("/admin");

  if (!isDashboardRoute && !isAdminRoute) {
    return NextResponse.next();
  }

  // Fast check: Verify existence of session token cookie
  const sessionCookie =
    request.cookies.get("better-auth.session_token")?.value ||
    request.cookies.get("__Secure-better-auth.session_token")?.value;

  if (!sessionCookie) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(loginUrl);
  }

  try {
    // Validate session with Better Auth get-session endpoint
    const sessionResponse = await fetch(new URL("/api/auth/get-session", request.nextUrl.origin), {
      headers: {
        cookie: request.headers.get("cookie") || "",
      },
    });

    if (!sessionResponse.ok) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("callbackUrl", pathname);
      return NextResponse.redirect(loginUrl);
    }

    const sessionData = await sessionResponse.json();

    if (!sessionData?.user) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("callbackUrl", pathname);
      return NextResponse.redirect(loginUrl);
    }

    const { user, session } = sessionData;

    // Protection rule for /admin: User must have 'admin' role
    if (isAdminRoute) {
      if (user.role !== "admin") {
        return NextResponse.redirect(new URL("/unauthorized", request.url));
      }
    }

    // Protection rule for /dashboard: User must be vendor or admin or have active organization
    if (isDashboardRoute) {
      const isVendorOrAdmin = user.role === "vendor" || user.role === "admin";
      const hasActiveOrg = Boolean(session?.activeOrganizationId);

      // Allow onboarding wizard if vendor without organization yet
      const isOnboarding = pathname.startsWith("/dashboard/onboarding");

      if (!isVendorOrAdmin && !hasActiveOrg && !isOnboarding) {
        return NextResponse.redirect(new URL("/unauthorized", request.url));
      }
    }

    return NextResponse.next();
  } catch (error) {
    console.error("Middleware auth verification failed:", error);
    // In case of error reaching auth endpoint, redirect to login
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(loginUrl);
  }
}

export const config = {
  matcher: ["/dashboard/:path*", "/admin/:path*"],
};
