-- Catalogo inicial de materiales.
-- Precios: promedios nacionales ACOPLASTICOS / Plas-TIC, informe de mayo 2025
-- (referencia nacional, no cotizacion de Cartagena).
-- points_per_kg: regla propia del MVP; mas puntos por los materiales peor pagados
-- para incentivar su recoleccion. Ajustable.
insert into material_types (category, presentation, ref_price_cop_kg, ref_min_cop_kg, ref_max_cop_kg, points_per_kg) values
  ('PET', 'Cristal compactado',     2512, 1500, 3200, 10),
  ('PET', 'Cristal por beneficiar', 2250, 1000, 3300, 10),
  ('PET', 'Cristal suelto',         2132, 1000, 3000, 10),
  ('PET', 'Verde',                   843,  300, 1800, 15),
  ('PET', 'Ambar',                   708,  200, 1800, 15),
  ('PET', 'Lamina (bandejas)',       620,  500,  900, 18),
  ('PET', 'Aceite o aseo',           507,  200, 1100, 20);
