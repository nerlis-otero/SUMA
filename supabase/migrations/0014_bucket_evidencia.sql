-- =====================================================================
-- 0014 - Limites del bucket de evidencia
-- No depende de 0004-0013 y no cambia nada para el frontend: ejecutala ya.
--
-- 0001 creo el bucket publico "evidence" sin limite de tamano ni de tipo y
-- con subida para cualquier autenticado. Como el registro es abierto,
-- cualquiera podia alojar archivos de cualquier tipo y tamano en una URL
-- publica del proyecto (por ejemplo HTML o SVG con scripts).
--
-- 1. Tamano maximo 4 MB, el mismo limite de la app (src/lib/storage.ts).
-- 2. Solo fotos: JPEG, PNG, WebP, HEIC/HEIF y GIF. Sin SVG (puede llevar
--    scripts). La app comprime a JPEG en el navegador; HEIC queda por si
--    el navegador no puede convertirlo.
-- 3. Solo suben quienes pueden usar fotos: avistador (reporte de foco) y
--    reciclador (foco y entrega). Empresa y organizacion no suben fotos.
--
-- Lectura publica, sin update ni delete (nadie sobrescribe ni borra
-- evidencia): igual que antes.
-- =====================================================================

do $$
begin
  if not exists (select 1 from pg_namespace where nspname = 'storage') then
    return; -- fuera de Supabase (PGlite sin imitacion de Storage)
  end if;

  update storage.buckets
     set file_size_limit = 4 * 1024 * 1024,
         allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp',
                                    'image/heic', 'image/heif', 'image/gif']
   where id = 'evidence';

  execute 'drop policy if exists evidence_upload on storage.objects';
  execute $p$
    create policy evidence_upload on storage.objects for insert to authenticated
      with check (bucket_id = 'evidence' and public.my_role() in ('avistador', 'reciclador'))
  $p$;
end
$$;
