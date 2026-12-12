# Mapas

Importa los componentes desde `@/features/map`. Leaflet se carga solo en el navegador y ambos mapas ofrecen las capas Satélite (Esri) y Mapa (OpenStreetMap).

## Pantallas de mapa (inmersivas)

Las rutas que terminan en `/mapa` son inmersivas: el satélite ocupa toda la ventana detrás del shell, que conserva sus colores (`ShellFrame` marca `data-immersive`). Tras el login nunca se aterriza en un mapa. Todas usan `MapStage`, que pone el título, un panel opcional, los controles (acercar, alejar, mi ubicación), las capas, la escala y el conteo de focos con su desglose por estado. Los puntos de `fitPoints` se encuadran en la zona que no tapan las tarjetas.

`SpotsMapLazy` es la pantalla de focos. Recibe los focos de `listSpots()` pasados por `toMapSpots()`, el título y, opcionalmente, un subtítulo y una acción:

```tsx
import { SpotsMapLazy } from "@/features/map";

<SpotsMapLazy spots={toMapSpots(spots)} title="Mapa de focos de residuos" />
```

`RecyclerRouteMapLazy` es la del reciclador: suma el panel "Mi ruta de hoy" con las paradas asignadas.

Una pantalla de mapa nueva debe vivir en una ruta `.../mapa` y tener su `loading.tsx` con `MapStageLoading`.

## Selector de ubicación

Coloca `LocationPickerLazy` dentro del formulario para recibir `lat` y `lng` en `FormData`. El selector deja los campos vacíos hasta que se elige un punto. `defaultCenter` recibe una tupla `[lat, lng]` y cambia el centro inicial, que por defecto es Cartagena. Para usar la ubicación actual, el sitio requiere HTTPS o localhost y permiso del navegador.

```tsx
import { LocationPickerLazy } from "@/features/map";

<form action={formAction}>
  <LocationPickerLazy />
  <button type="submit">Reportar foco</button>
</form>
```
