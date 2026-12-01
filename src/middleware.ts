import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isLoginPage = pathname === "/admin/login";

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  // Safe fallback if Supabase credentials are not configured in the environment
  const isConfigured = Boolean(
    supabaseUrl &&
    supabaseAnonKey &&
    !supabaseUrl.includes("your-supabase-url") &&
    !supabaseAnonKey.includes("your-anon-key")
  );

  if (!isConfigured) {
    console.warn("Middleware: Supabase is not configured in environment variables.");
    // Allow access to login page so visitors can see the interface; block protected admin dashboard
    if (isLoginPage) {
      return NextResponse.next({ request });
    }
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/admin/login";
    return NextResponse.redirect(loginUrl);
  }

  let supabaseResponse = NextResponse.next({ request });

  try {
    const supabase = createServerClient(supabaseUrl!, supabaseAnonKey!, {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    });

    // Validate the authenticated user via Supabase Auth
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    // 1. Unauthenticated or session fetch error handling
    if (userError || !user) {
      if (isLoginPage) {
        // Unauthenticated visitor is accessing /admin/login -> allow cleanly
        return supabaseResponse;
      }
      // Unauthenticated visitor trying to access protected /admin routes -> redirect to /admin/login
      const loginUrl = request.nextUrl.clone();
      loginUrl.pathname = "/admin/login";
      return NextResponse.redirect(loginUrl);
    }

    // 2. Authenticated user exists -> verify admin role in bitemo_admin_profiles
    const { data: adminProfile, error: profileError } = await supabase
      .from("bitemo_admin_profiles")
      .select("user_id")
      .eq("user_id", user.id)
      .maybeSingle();

    const isAuthorizedAdmin = !profileError && Boolean(adminProfile);

    // If an authorized admin visits /admin/login, redirect to /admin dashboard
    if (isLoginPage) {
      if (isAuthorizedAdmin) {
        const dashboardUrl = request.nextUrl.clone();
        dashboardUrl.pathname = "/admin";
        return NextResponse.redirect(dashboardUrl);
      }
      // If user is authenticated in Supabase but not an admin, allow staying on login (or login page can show unauthorized)
      return supabaseResponse;
    }

    // If accessing protected /admin/* routes but not an authorized admin
    if (!isAuthorizedAdmin) {
      const loginUrl = request.nextUrl.clone();
      loginUrl.pathname = "/admin/login";
      loginUrl.searchParams.set("error", "unauthorized");
      return NextResponse.redirect(loginUrl);
    }

    return supabaseResponse;
  } catch (err) {
    console.error("Middleware unhandled error:", err);
    if (isLoginPage) {
      return NextResponse.next({ request });
    }
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/admin/login";
    return NextResponse.redirect(loginUrl);
  }
}

export const config = {
  matcher: ["/admin/:path*"],
};
