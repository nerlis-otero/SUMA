import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

import type { Database } from "@/types/database";

/** Refresca la sesión y devuelve el usuario y la respuesta con las cookies actualizadas. */
export async function updateSession(request: NextRequest) {
  // Headers explicitos: al refrescar la sesion, las cookies mutadas deben
  // bajar tambien en el header `cookie` del request que sigue al Server
  // Component. Solo mutar request.cookies no se propaga en Next 16 y el RSC
  // veia el token viejo/rotado -> perfil null -> rebote a /login tras entrar.
  const requestHeaders = new Headers(request.headers);
  let supabaseResponse = NextResponse.next({ request: { headers: requestHeaders } });

  const supabase = createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet, headers) {
          cookiesToSet.forEach(({ name, value }) => {
            request.cookies.set(name, value);
          });
          const cookieHeader = request.cookies
            .getAll()
            .map(({ name, value }) => `${name}=${value}`)
            .join("; ");
          requestHeaders.set("cookie", cookieHeader);
          supabaseResponse = NextResponse.next({ request: { headers: requestHeaders } });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options),
          );
          // Cabeceras anticache que exige @supabase/ssr al escribir cookies de
          // sesion: evitan que un CDN sirva el token de un usuario a otro.
          Object.entries(headers ?? {}).forEach(([key, value]) =>
            supabaseResponse.headers.set(key, value),
          );
        },
      },
    },
  );

  // No ejecutar logica entre createServerClient y getUser(): refresca el token.
  const { data: { user } } = await supabase.auth.getUser();

  return { response: supabaseResponse, user, supabase };
}
