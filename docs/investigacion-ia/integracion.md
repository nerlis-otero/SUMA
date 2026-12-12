# Plan de integración: sugerencia de material por IA en el navegador

Fecha: 2026-12-11. Complementa `docs/investigacion-ia/modelos.md` (candidatos) y `datasets.md`.
Todo dato marcado **no verificado** no se confirmó en la fuente. No se midieron precisiones.

## 1. Recomendación

- **Modelo:** `sengtha/iany-waste-v1` (MobileNetV2, ONNX, CC-BY-4.0, 7 clases). Copiado a `public/models/` del repo.
- **Runtime:** `onnxruntime-web` (MIT según búsqueda). El modelo no está en `onnx/`, así que `@huggingface/transformers` no lo carga como pipeline sin configuración extra.
- **Alcance real:** el repo solo tiene tipos **PET** en la semilla. Solo `plastic_bottle` puede preseleccionar un material. Las resinas 2 a 7 **no** se sugieren (no hay modelo verificado).
- **Migración:** ninguna. La sugerencia no se guarda; el usuario confirma y el flujo sigue igual.
- **Bloqueos antes de empezar:** (a) `docs/ARCHITECTURE.md:47` y `AGENTS.md` dicen "IA fuera del MVP hasta que el plan lo indique"; hay que confirmar que este plan lo indica. (b) `onnxruntime-web` no está en la lista de dependencias de `AGENTS.md`; requiere aprobación humana.

## 2. Puntos de integración en el repo

| Qué | Dónde (ruta:línea) |
|---|---|
| Selector de material, entrega del reciclador | `src/features/collections/components/reciclador/collection-form.tsx:143-158`. Ya es controlado: `value` en :149, `onChange` en :150. Reinicia al cambiar de ruta en :113 |
| Input de foto, entrega | Mismo archivo, :189-226. La foto ya comprimida queda en `input.files` (:212-216). Ref en :46 (`photoInputRef`) |
| Selector de material, reporte de foco | `src/features/spots/components/report-spot-form.tsx:132-142`. **No es controlado**: `defaultValue=""` en :134. Hay que volverlo controlado para preseleccionar |
| Input de foto, reporte de foco | Mismo archivo, :149-186. Ref en :40 |
| Lista de materiales (ambos formularios) | `listMaterialTypes()` en `src/features/offers/queries.ts:17-19`; usada en `src/app/(app)/reciclador/entrega/page.tsx:25` y `:54`; `src/app/(app)/reciclador/reportar/page.tsx:5`; `src/app/(app)/avistador/reportar/page.tsx:9` |
| Tabla y semilla | `supabase/migrations/0001_schema.sql:49-58` (`material_types`: `category`, `presentation`, único por par). `supabase/seed.sql:7-13`: **7 filas, todas `PET`** (Cristal compactado, Cristal por beneficiar, Cristal suelto, Verde, Ambar, Lamina (bandejas), Aceite o aseo) |
| Compresión de foto (cliente) | `src/lib/compress-image.ts`: máx. 1600 px, JPEG 0,8. La IA debe correr sobre el archivo ya comprimido |
| Subida | Server Action `src/features/collections/actions.ts:27` y `src/features/spots/actions.ts:26` → `uploadEvidence` en `src/lib/storage.ts` (bucket `evidence`) |
| Patrón de carga solo cliente | `src/features/map/index.tsx`: `dynamic(..., { ssr: false, loading })` (`LocationPickerLazy`, `SpotsMapLazy`) |
| Config Next | `next.config.ts`: solo `serverActions.bodySizeLimit`. No hay CSP ni loaders WASM |

Nota de datos: si producción tiene más filas en `material_types` que la semilla, el mapeo de la sección 5 cambia. Verificar con un `select` en Supabase antes de la demo (no verificado en esta tarea).

## 3. Guía de Next.js consultada (`node_modules/next/dist/docs/`)

- `app/guides/lazy-loading.md`: un módulo que lee `window` se carga con `next/dynamic` y `ssr: false`. Un componente que abre pocos visitantes se carga "on interaction". Aplica a la librería de IA.
- `app/api-reference/config/next-config-js/serverExternalPackages.md`: `@huggingface/transformers` aparece en la lista de paquetes externos del servidor. Irrelevante si solo se importa desde cliente; no importar IA desde servidor.
- `messages/proxy-dynamic-wasm-compilation.md`: `WebAssembly.compile` e `instantiate` con buffer no van en `proxy.ts`. **No importar ONNX en `src/proxy.ts`.**
- `app/guides/content-security-policy.md:721`: si se añade CSP, hace falta `'wasm-unsafe-eval'`. Hoy el repo no define CSP; no tocar `next.config.ts`.
- `app/api-reference/turbopack.md:39`: Turbopack es el bundler por defecto y no requiere configuración. El modelo y el WASM se sirven como estáticos desde `public/`, sin loader.

## 4. Candidatos verificados (resumen)

| Modelo | Verificado en esta tarea | Decisión |
|---|---|---|
| `sengtha/iany-waste-v1` | Licencia CC-BY-4.0; clases `can, glass, organic, other, paper, plastic_bottle, plastic_other`; ONNX; entrada 224×224, normalización a [-1,1]. Tamaño 8,96 MB según `modelos.md` (**no re-medido aquí**) | **Elegido** |
| `Jeremy341/MIRA-AI` | MIT; detector YOLO11n (no clasificador); ONNX 10,6 MB (según su README); mAP50 0,906 en validación propia del autor | Plan B si se quiere detección de objetos. Licencias de datasets mezcladas |
| `AmadFR/ecovision_mobilenetv3` | MIT; ~95% en test; **solo PyTorch**, requiere convertir a ONNX | Descartado por tiempo |
| `Xenova/clip-vit-base-patch32` | MIT; 154 MB cuantizado | Descartado: supera 50 MB |
| `ghifariaulia/mobilenetv2-trashnet`, `prithivMLmods/Trash-Net` | Sin licencia / sin ONNX / 92,9M parámetros F32 | Descartados |

Precisión de `iany-waste-v1` en fotos propias: **no verificada**. Hay que medirla (ver paso 7).

## 5. Diseño de UX y mapeo

**Flujo:**
1. El usuario elige foto (como hoy). Nada cambia de forma automática.
2. Aparece el botón **"Sugerir con IA"** junto al selector de material, habilitado solo con foto lista.
3. Al pulsarlo: primera vez, se descarga el modelo (con mensaje "Cargando modelo, ~9 MB"). Luego clasifica la foto.
4. Resultado: texto "Sugerencia: plástico de botella (confianza 0,84). Confirma o cambia el material." Si la etiqueta tiene material en catálogo, preselecciona. Si no, muestra "No hay material de catálogo para esta categoría" y no cambia nada.
5. El selector sigue editable. Cambiar el material manualmente gana siempre.

**Por qué botón y no automático:** correr al elegir foto descargaría ~9 MB sin que el usuario lo pida, con datos móviles. Es una desviación de lo pedido; si se quiere automático, es un cambio de una línea en el hook.

**Mapeo etiqueta → material (propuesta, decisión de producto):**

| Etiqueta del modelo | Material en catálogo actual | Acción |
|---|---|---|
| `plastic_bottle` | `PET · Cristal suelto` (propuesta; el nombre de presentación no está verificado como equivalente a botella) | Preselecciona si confianza ≥ umbral |
| `plastic_other` | Ninguno (solo hay PET) | No preselecciona; muestra aviso |
| `can`, `glass`, `paper`, `organic`, `other` | Ninguno | No preselecciona; muestra aviso |

Consecuencia para la demo: con la semilla actual, solo las botellas PET se preseleccionan. Si se quiere sugerir más, hace falta una migración nueva (ver sección 7).

**Si el modelo no carga o falla:** el botón muestra "No se pudo sugerir; elige el material a mano". No bloquea el envío ni cambia el formulario. Si `typeof WebAssembly === "undefined"`, el botón se oculta. Timeout de carga: propuesta de 15 s (no medido).

## 6. Archivos a crear o modificar

**Crear**
- `src/features/material-suggestion/classify.ts`: carga perezosa de `onnxruntime-web` (sesión única), preprocesado 224×224 con canvas, softmax, etiquetas.
- `src/features/material-suggestion/mapping.ts`: función pura etiqueta → `{ category, presentation } | null`, usando `material_types` ya cargados (sin consulta nueva).
- `src/features/material-suggestion/use-material-suggestion.ts`: hook con estados `idle | loading | ready | unavailable | error`; expone `suggest(file)`.
- `src/features/material-suggestion/components/suggest-material-button.tsx` (`"use client"`): botón shadcn `Button` + texto de confianza. Cargado con `next/dynamic` y `ssr: false`, como en `src/features/map/index.tsx`.
- `public/models/iany-waste-v1/model.onnx`, `labels.txt`, `ATTRIBUTION.md` (atribución CC-BY-4.0 y datasets de origen).

**Modificar**
- `src/features/collections/components/reciclador/collection-form.tsx`: añadir el botón junto al selector (:143-158). Leer el archivo con `photoInputRef.current?.files?.[0]`. Preseleccionar con `setMaterialOverride` (ya existe, :150).
- `src/features/spots/components/report-spot-form.tsx`: cambiar `defaultValue` (:134) por estado controlado y añadir el botón. Es el cambio más delicado.
- `package.json`: añadir `onnxruntime-web` **solo con aprobación humana**. Versión fijada y con al menos 2 semanas de antigüedad.

**No tocar:** `src/proxy.ts`, `next.config.ts`, `supabase/`, actions, schemas.

**Dependencias candidatas**

| Paquete | Uso | Tamaño | Licencia | Estado |
|---|---|---|---|---|
| `onnxruntime-web` | Ejecutar el ONNX | Paquete completo reportado 96 a 151 MB según Snyk y npm-compare (versiones distintas, no es la descarga real); tamaño del `.wasm` que se descarga **no verificado** | MIT (búsqueda) | Requiere aprobación |
| `@huggingface/transformers` | Solo para CLIP (plan B) | Tamaño **no verificado**; versión 4.x preview desde feb-2026 (búsqueda) | Apache-2.0 **no verificado** | No recomendado |

**Migración:** no hace falta. Si más adelante se quiere ampliar el catálogo (HDPE, PP, etc.), eso es una migración nueva que inserte filas en `material_types` con `on conflict do nothing`. Se anuncia antes y se prueba con `pnpm sql:test`. Guardar la sugerencia en BD sería una migración aparte y opcional; no se recomienda para la demo.

## 7. Riesgos para la demo y mitigaciones

| Riesgo | Mitigación |
|---|---|
| Descarga de ~9 MB en datos móviles | Carga solo al pulsar el botón; mensaje con tamaño; el navegador cachea el archivo de `public/` (comportamiento por defecto, no verificado en Vercel) |
| Primera carga lenta de WASM | Precargar el WASM con `requestIdleCallback` al elegir foto; sesión singleton; mostrar estado "Cargando modelo" |
| Precisión desconocida en fotos reales | Probar 20 a 30 fotos propias de botellas, latas, vasos y bolsas antes de la demo. Ajustar umbral con esos datos, no a ojo |
| Licencia de datos subyacentes | CC-BY-4.0 exige atribución (en `ATTRIBUTION.md` y en docs). Los datasets de origen (Kaggle) no declaran su licencia en la ficha: riesgo a mencionar en la presentación |
| Vercel: archivo de modelo en `public/` | ~9 MB, dentro de lo habitual; límite de Vercel para estáticos **no verificado** aquí. No se ejecuta inferencia en servidor |
| Compatibilidad iOS Safari y memoria | Usar el backend WASM (por defecto). WebGPU queda fuera del alcance. Probar en un móvil real |
| Fallo silencioso | Timeout y estado `error`; el formulario sigue funcionando sin IA |

**Atajo para la demo:** si la precisión en fotos propias es mala, desactivar el botón con una bandera y dejar el formulario tal como está. La función es opcional por diseño.

**Estimación (objetivo 6 h):**

| Paso | Horas |
|---|---|
| Aprobación de alcance y dependencia (humano) | 0,25 |
| Copiar modelo y labels a `public/models/`, atribución | 0,5 |
| `classify.ts` y `use-material-suggestion.ts` | 1,5 |
| `mapping.ts` y botón con carga dinámica | 1,0 |
| Integración en `collection-form.tsx` | 0,75 |
| Integración en `report-spot-form.tsx` (controlar select) | 0,75 |
| Pruebas en móvil real con 20 a 30 fotos; medir tiempos | 1,0 |
| `pnpm exec tsc --noEmit`, `pnpm exec eslint <rutas>`, docs | 0,25 |
| **Total** | **6,0** |

Sin el formulario de reportes de foco, el total baja a ~5 h. El caché propio (Cache Storage) no entra en 6 h; el caché del navegador basta.

## 8. Decisiones que necesita el humano

1. Confirmar que la IA entra en el MVP (`docs/ARCHITECTURE.md:47` y `AGENTS.md`).
2. Aprobar `onnxruntime-web`.
3. Aprobar el mapeo `plastic_bottle` → `PET · Cristal suelto` o indicar otro material.
4. Confirmar si el botón (y no el automático al elegir foto) es aceptable.
5. Confirmar si el formulario de reportes de foco entra en el alcance de la demo.
