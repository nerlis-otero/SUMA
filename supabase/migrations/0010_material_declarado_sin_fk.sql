-- =====================================================================
-- 0010 - declared_material_type_id sin FK (arregla 0007, como 0008)
-- Requiere 0007. No depende de 0004, 0006, 0008 ni 0009: ejecutala ya.
--
-- 0007 agrego collections.declared_material_type_id -> material_types(id).
-- Con material_type_id hay dos relaciones entre collections y
-- material_types, y PostgREST responde PGRST201 al embed
-- "material:material_types(...)" que usa la app: fallan /reciclador/rutas
-- y /organizacion/entregas.
--
-- Se quita la FK. La integridad se mantiene: el trigger
-- collections_keep_declared copia el valor de material_type_id (que si
-- tiene FK) al insertar, y nadie puede cambiarlo despues (sin permiso de
-- update sobre la columna). El catalogo no borra materiales.
-- =====================================================================

alter table public.collections drop constraint collections_declared_material_type_id_fkey;

-- Que PostgREST recargue el esquema sin esperar.
notify pgrst, 'reload schema';
