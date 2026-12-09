# KaraQR Singer

**Estado:** Vigente  
**Tecnología:** Vue 3, Quasar 2, Vite 5, Supabase JS

## Rutas

| Ruta | Propósito |
| --- | --- |
| `/login` | Acceso con Google o selección de invitado. |
| `/guest-login` | Nombre y avatar del invitado. |
| `/auth/callback` | Finalización del OAuth de Supabase. |
| `/` | Inicio. |
| `/anotarse` | Solicitud de canción. |
| `/reacciones` | Reacciones y comentarios al turno. |
| `/favoritos` | CRUD de canciones favoritas. |
| `/cupones` | Información/ejemplos de cupones. |
| `/settings` | Nombre artístico y avatar. |
| `/queue` | Redirección de compatibilidad hacia `/anotarse`. |

El router espera la inicialización de la sesión antes de abrir las rutas principales. Las rutas de login y callback son públicas.

## Sesión

- **Google:** Supabase Auth realiza OAuth y determina si la sesión sigue activa. Singer usa el perfil guardado en el navegador para recuperar el nombre artístico y el avatar.
- **Invitado:** se crea una identidad local con prefijo `guest_`; no se registra en Supabase Auth.
- El nombre artístico y avatar pueden personalizarse sin modificar los datos del proveedor.

## Tenant

Singer lee `?tenant=...`, guarda el valor como `karaqr_current_tenant` y lo añade a las navegaciones internas. Si la URL no trae tenant, intenta recuperar el último almacenado. Si tampoco existe, muestra el mensaje para escanear un QR.

## Cola

La aplicación inserta directamente en la tabla `queue`. El título se normaliza como `canción - artista`, se asocia al tenant y comienza en `waiting`. También puede consultar la cola, la posición del cantante y las entradas `called`/`performing`.

## Reacciones

Singer publica reacciones y comentarios por Supabase Realtime en un canal separado por tenant. El servicio incluye control de conexión, rate limiting y reintentos.

## Favoritos y cupones

Los favoritos se almacenan en `favorite_songs` y requieren un usuario de Supabase Auth. La sección de cupones es actualmente informativa; no se observó un servicio ni tabla de canje.

## PWA

El repositorio contiene manifest e iconos, pero el script de build activo usa Vite directamente. La configuración PWA de `quasar.config.js` no está enlazada al comando `npm run build`; el estado instalable/offline debe verificarse antes de publicitarlo como PWA completa.
