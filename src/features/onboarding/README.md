# Guía de Onboarding

Feature para mostrar una guía interactiva de bienvenida a usuarios nuevos de cada rol.

## Componentes

- **OnboardingDialog**: Diálogo automático que aparece la primera vez que un usuario entra (controlado por localStorage)
- **OnboardingTrigger**: Botón "?" en el header que permite al usuario abrir la guía nuevamente
- **hooks.ts**: Hook `useOnboardingState` para manejar el estado de localStorage
- **content.ts**: Contenido específico por rol con pasos y descripciones

## Funcionalidad

1. **Primera visita**: Automáticamente aparece el diálogo de bienvenida
2. **localStorage**: Guarda que ya fue vista en `onboarding_completed:<id del usuario> = "true"` (una marca por persona)
3. **Botón de ayuda**: Presionando "?" en el header se abre la guía nuevamente
4. **Navegación**: 
   - Anterior/Siguiente para moverse entre pasos
   - Indicadores clicables para ir a un paso específico
   - ESC o botón Omitir para cerrar
5. **Rol específico**: Cada rol tiene contenido personalizado con emojis y descripciones

## Roles soportados

- **avistador**: Reporta focos de residuos
- **reciclador**: Recoge residuos de rutas asignadas
- **organizacion**: Gestiona recicladores y procesos
- **empresa**: Publica ofertas y recibe lotes

## Uso

Los componentes se integran automáticamente en `CompanyShell.tsx`:

```tsx
<OnboardingDialog role={profile.role} userId={profile.id} />  // Automático en la primera visita de cada usuario
<OnboardingTrigger role={profile.role} /> // Botón manual en header
```

No requiere configuración adicional.
