import { NextResponse, type NextRequest } from "next/server";

import { updateSession } from "@/lib/supabase/middleware";

const protectedPaths = [
  "/empresa",
  "/organizacion",
  "/reciclador",
  "/avistador",
  "/impacto",
];

export async function proxy(request: NextRequest) {
  if (
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  ) {
    return NextResponse.next();
  }

  const { response, user } = await updateSession(request);
  const { pathname, search } = request.nextUrl;
  const isProtected = protectedPaths.some(
    (path) => pathname === path || pathname.startsWith(`${path}/`),
  );

  let destination: URL;
  if (!user && isProtected) {
    destination = new URL("/login", request.url);
    destination.searchParams.set("next", pathname + search);
  } else if (user && (pathname === "/login" || pathname === "/registro")) {
    destination = new URL("/", request.url);
  } else {
    return response;
  }

  const redirectResponse = NextResponse.redirect(destination);
  for (const cookie of response.cookies.getAll()) {
    redirectResponse.cookies.set(cookie);
  }
  for (const name of ["cache-control", "expires", "pragma"]) {
    const value = response.headers.get(name);
    if (value !== null) {
      redirectResponse.headers.set(name, value);
    }
  }

  return redirectResponse;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon\\.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|avif|ico|bmp|tiff?)$).*)",
  ],
};
