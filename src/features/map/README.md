# Mapas

Importa los componentes desde `@/features/map`. Leaflet se carga solo en el navegador y ambos mapas ofrecen las capas Satélite (Esri) y Mapa (OpenStreetMap).

## Mapa de focos

Usa `SpotsMapLazy` desde una página. Pásale los focos que devuelve `listSpots()` con `id`, `title`, `lat`, `lng`, `status` y, opcionalmente, `subtitle` para el material u otro detalle.

```tsx
import { SpotsMapLazy } from "@/features/map";

<SpotsMapLazy spots={spots} />
```

## Selector de ubicación

Coloca `LocationPickerLazy` dentro del formulario para recibir `lat` y `lng` en `FormData`. El selector deja los campos vacíos hasta que se elige un punto. `defaultCenter` recibe una tupla `[lat, lng]` y cambia el centro inicial, que por defecto es Cartagena. Para usar la ubicación actual, el sitio requiere HTTPS o localhost y permiso del navegador.

```tsx
import { LocationPickerLazy } from "@/features/map";

<form action={formAction}>
  <LocationPickerLazy />
  <button type="submit">Reportar foco</button>
</form>
```
