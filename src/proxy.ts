import { NextResponse, type NextRequest } from "next/server";

import { updateSession } from "@/lib/supabase/middleware";

const protectedPaths = [
  "/empresa",
  "/organizacion",
  "/reciclador",
  "/avistador",
];
// /impacto es publico: sin sesion muestra solo cifras agregadas (impact_stats).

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

  // OJO: no redirigir aqui a un usuario autenticado que visita /login o
  // /registro. El rebote del proxy (copiando cookies a la respuesta redirect)
  // dejaba la sesion refrescada solo en el proxy y el Server Component la
  // veia expirada/rotada: /login -> / -> panel -> /login en bucle, y el
  // boton de Iniciar sesion parecia muerto. En su lugar, las paginas de
  // login/registro deciden en el servidor (redirect si hay perfil) y el
  // proxy deja pasar siempre: en el peor caso se muestra el formulario y
  // el usuario re-entra, sin bucle posible.
  if (!user && isProtected) {
    const destination = new URL("/login", request.url);
    destination.searchParams.set("next", pathname + search);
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

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon\\.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|avif|ico|bmp|tiff?)$).*)",
  ],
};
