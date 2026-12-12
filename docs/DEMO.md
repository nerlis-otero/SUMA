# Demo de SUMA

## Cargar los datos

Desde la raíz del repositorio, usa Node 20 o superior y las dependencias del proyecto instaladas. El proyecto Supabase de demo debe tener las migraciones de `supabase/migrations/` y el catálogo de `supabase/seed.sql`. Para registrar las cuentas automáticamente, habilita el registro por correo y desactiva **Confirm email** en Supabase Auth para este proyecto.

Define estas variables en `.env.local` o en el entorno. Las variables del entorno tienen prioridad.

| Variable | Valor |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | URL del proyecto Supabase de demo. |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Clave pública `anon` del proyecto. |
| `DEMO_EMAIL_BASE` | Opcional. Una dirección válida, por ejemplo `persona@gmail.com`. El script agrega `+empresa`, `+org`, etc. antes de `@`. Tiene prioridad sobre `DEMO_EMAIL_DOMAIN`. |
| `DEMO_EMAIL_DOMAIN` | Opcional. Un dominio válido para Supabase Auth. Al configurarlo, el script genera direcciones como `empresa.demo@<dominio>`. Si dejas ambas variables de correo sin definir, usa las direcciones de `reciclo.demo` de la tabla de cuentas. |
| `DEMO_PASSWORD` | Contraseña común. Por defecto, `Reciclo2026!`. Al repetir la carga, usa la contraseña actual de las cuentas. |
| `DEMO_FOTOS` | Opcional. Carpeta con las fotos de evidencia de focos y entregas. Por defecto, `scripts/demo-fotos` (nombres de archivo en su `README.md`). |

```sh
node scripts/demo-datos.mjs
```

Al terminar, el script imprime los correos, roles y contraseñas, el código de invitación de la organización y los códigos de lote con sus rutas `/lote/<code>`. Los miembros nuevos se registran con ese código (migración 0004). Si falta la URL o la clave pública, muestra la configuración necesaria y sale con código `2`. Puedes volver a ejecutarlo con los mismos correos después de un fallo. El script retoma los pasos pendientes de la carga y conserva el avance que ya hiciste en la app. Ejecuta una sola instancia a la vez para ese conjunto de cuentas.

**Fotos (opcional).** Decisión del equipo: la demo se presenta sin fotos precargadas. La trazabilidad de los lotes de demo muestra kg, material, origen y reciclador sin miniatura, y el aviso "Focos sin foto" del script es esperado. Para mostrar evidencia, registra una entrega en vivo con una foto tomada desde el celular. Si más adelante quieres precargarlas, pon fotos reales en `scripts/demo-fotos/` con los nombres de su `README.md` y vuelve a ejecutar el script: sube las fotos, completa los focos sin foto y, para las entregas que ya existían, imprime al final las sentencias `update ... photo_url` que se pegan en el SQL Editor (la app no permite editar una entrega).

## Cuentas

| Nombre | Rol | Correo predeterminado | Alias con `DEMO_EMAIL_BASE` | Correo con `DEMO_EMAIL_DOMAIN` |
| --- | --- | --- | --- | --- |
| Plásticos del Caribe S.A.S. | Empresa transformadora | `empresa@reciclo.demo` | `+empresa` | `empresa.demo@<dominio>` |
| Asociación Recicladores La Boquilla | Organización | `organizacion@reciclo.demo` | `+org` | `org.demo@<dominio>` |
| Lina Martínez | Recicladora miembro | `reciclador1@reciclo.demo` | `+reciclador-1` | `reciclador-1.demo@<dominio>` |
| Andrés Rojas | Reciclador miembro | `reciclador2@reciclo.demo` | `+reciclador-2` | `reciclador-2.demo@<dominio>` |
| Camila Torres | Recicladora individual (reporta focos; no gestiona ofertas) | `independiente@reciclo.demo` | `+individual` | `individual.demo@<dominio>` |
| María Pérez | Avistadora persona | `avistador@reciclo.demo` | `+persona` | `persona.demo@<dominio>` |
| Hotel Brisa de Bocagrande | Avistador comercio | `hotel@reciclo.demo` | `+comercio` | `comercio.demo@<dominio>` |

La carga inicial deja 90 kg pendientes de aceptación, 60 kg en proceso con dos rutas asignadas (Lina en Marbella y Andrés en Bocagrande) y la entrega de Lina pendiente de revisión, un lote de 42 kg enviado y otro de 75 kg recibido. Los ocho focos ilustran estados de reporte, asignación y recolección en Cartagena. Los reportes, pesos y perfiles son ficticios. Las ubicaciones son aproximadas. [Mapa de lugares de Cartagena](https://cartagena.info/cartagena-data/), [ubicación de Playa La Boquilla](https://commons.wikimedia.org/wiki/File:Playa_La_Boquilla,_Cartagena.jpg), [referencias del Observatorio Ambiental de Cartagena](https://observatorio.epacartagena.gov.co/wp-content/uploads/2018/02/INFORME-AVANCE-ESTADO-DE-LOS-RECURSOS-NATURALES-2017-8.pdf#page=59).

## Guion de tres minutos

Antes de empezar, abre sesiones separadas con el hotel, la empresa, la organización y Andrés. Ten a mano los dos códigos de lote de la salida del script y un móvil con acceso al despliegue para escanear el QR.

| Tiempo | Pantalla y acción |
| --- | --- |
| 0:00–0:25 | **Hotel** · `/avistador/mis-reportes` y `/avistador/mapa`. Muestra el reporte de Bocagrande, sus 25 kg estimados y su ubicación. Señala los focos de playa y de canal. |
| 0:25–0:55 | **Empresa** · `/empresa/ofertas`. Muestra la oferta de 90 kg con su material y precio. **Organización** · `/organizacion/ofertas` y `/organizacion/rutas`. Señala dónde se acepta una oferta y muestra la de 60 kg ya aceptada, con Andrés asignado a Bocagrande. |
| 0:55–1:20 | **Andrés** · `/reciclador/rutas`. Abre **Registrar entrega** desde la ruta de Bocagrande. Muestra los campos de peso, material, origen y foto. Guarda 25 kg de PET Cristal suelto, estado limpio, con origen `Playa de Bocagrande`. |
| 1:20–1:55 | **Organización** · `/organizacion/entregas`. Aprueba los 35 kg de Lina de `Playa de Marbella` y los 25 kg de Andrés. Abre `/organizacion/lotes` y envía la oferta de 60 kg. El lote de 42 kg que ya está enviado sirve para mostrar el QR si se acaba el tiempo. |
| 1:55–2:25 | **Visitante** · escanea el QR desde un móvil sin sesión. En `/lote/<code>`, muestra el material, los orígenes y el estado. **Empresa** · `/empresa/lotes`. Confirma la recepción del lote que acabas de escanear y vuelve a cargar su página pública para ver el cambio. El lote de 75 kg ya figura como recibido desde el inicio. |
| 2:25–3:00 | **Empresa** · `/impacto`. Muestra los kg recuperados, las ofertas completadas y los focos limpiados. **Andrés** · `/reciclador/progreso` muestra su progreso: kg aprobados, rutas, entregas y lotes. |

Para repetir el guion con las mismas cuentas después de completar el envío en vivo, muestra la entrega en el historial y usa el QR del lote de 60 kg ya recibido.

**Estado del despliegue al 12 de diciembre de 2026.** Los 35 kg de Lina de `Playa de Marbella` ya se aprobaron una vez, y la oferta de 60 kg tiene 35 kg aprobados. Volvimos a registrar una entrega de Lina de 35 kg con el mismo origen. Está pendiente en `/organizacion/entregas`. `ship_batch` solo exige el mínimo de kg. Si apruebas solo los 25 kg de Andrés, la oferta queda en 60/60 y el lote sale de 60 kg. Si también apruebas la de Lina, el lote sale de 95 kg. En `/organizacion/ofertas` hay además ofertas de prueba disponibles de "QA Empresa Dos SAS", "Empresa QA orgrec SAS" y "Diag SAS". La oferta de 90 kg del guion es "PET - Ámbar", que sigue pendiente. La de "PET - Verde" de 90 kg ya está en proceso.
