-- =====================================================================
-- 0015 - Catalogo con la clasificacion de plasticos por resina
-- No depende de 0004-0014 y no rompe el frontend actual: ejecutala ya.
-- Vale antes o despues de seed.sql.
--
-- El catalogo solo tenia PET. Se agregan las demas familias de plastico
-- que reporta la misma fuente del seed (Plas-TIC / ACOPLASTICOS, "Encuesta
-- de precios de reciclaje en Colombia", mayo 2025, tabla 1: promedio,
-- minimo y maximo nacional en $/kg). Es el alcance de la sugerencia de
-- material con IA (src/features/material-suggestion): PET por presentacion,
-- PEAD, PVC, PEBD, PP y PS.
--
-- 1. resin_code: codigo de identificacion de resina (1 a 7), calculado de
--    la categoria. "Rigido mixto" (pasta o vasija) queda sin codigo porque
--    el informe no separa la resina (suele ser PP o PEAD).
-- 2. Filas nuevas con on conflict do nothing: se puede volver a ejecutar.
--
-- points_per_kg sigue la regla del seed: mas puntos para lo peor pagado.
--   >= 2.000 -> 10 | 1.000-1.999 -> 12 | 700-999 -> 15 | 500-699 -> 18 | < 500 -> 20
-- =====================================================================

alter table public.material_types
  add column if not exists resin_code smallint generated always as (
    case category
      when 'PET'  then 1
      when 'PEAD' then 2
      when 'PVC'  then 3
      when 'PEBD' then 4
      when 'PP'   then 5
      when 'PS'   then 6
      when 'Otros' then 7
    end
  ) stored;

comment on column public.material_types.resin_code is
  'Codigo de identificacion de resina (1 PET, 2 PEAD, 3 PVC, 4 PEBD, 5 PP, 6 PS, 7 otros). Null si la categoria mezcla resinas.';

insert into public.material_types
  (category, presentation, ref_price_cop_kg, ref_min_cop_kg, ref_max_cop_kg, points_per_kg)
values
  ('PEAD',         'Soplado blanco',                      1300, 700, 1800, 12),
  ('PEAD',         'Soplado colores',                     1252, 700, 1800, 12),
  ('PVC',          'Tuberia',                              701, 300, 1600, 15),
  ('PEBD',         'Plastico color (flexible)',            729, 300, 1200, 15),
  ('PEBD',         'Retal limpio transparente',           1165, 500, 2500, 12),
  ('PEBD',         'Retal sucio transparente',            1009, 300, 2000, 12),
  ('PP',           'Monomaterial',                         350, 100,  900, 20),
  ('PP',           'Laminado (chirrion)',                  279, 100,  500, 20),
  ('PS',           'Laminas, neveras y bloques (icopor)',  500, 300,  800, 18),
  ('PS',           'Envases y empaques',                   375, 300,  450, 20),
  ('Rigido mixto', 'Pasta o vasija',                      1273, 700, 1850, 12)
on conflict (category, presentation) do nothing;
