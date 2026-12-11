# auth

**Responsabilidad:** inicio de sesion, registro por rol y lectura del perfil del usuario actual. Decide a que panel (`/empresa`, `/organizacion`, `/reciclador`, `/avistador`) se redirige cada rol.

**Tablas:** `profiles`, `organizations` (el registro de una organizacion o de un reciclador individual crea su fila).

**RPC y funciones:** ninguna RPC propia. El trigger `handle_new_user` crea el perfil a partir de `options.data` del `signUp` (`role`, `subrole`, `full_name`, `company_name`, `phone`, `org_id`). Usa `my_role()` y `my_org()` de forma indirecta via RLS.
