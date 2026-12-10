# Desarrollo y configuración de Singer

Ejecuta los comandos desde el repositorio de Singer. El servidor Vite está configurado en el puerto `9002`.

```bash
npm install
npm run dev
npm run build
npm run preview
```

El build ejecuta `vue-tsc` y Vite. Publica el contenido de `dist/` y configura el hosting para resolver rutas de Vue Router como `/login` y `/auth/callback`. El dominio de producción observado en la configuración es `karaqr-singer.pages.dev`. La compatibilidad offline y la instalación como PWA requieren comprobación aparte.

## Entornos

Singer toma los valores de `.env.development`, `.env.staging` o `.env.production` según el modo de Vite, con valores de respaldo en `src/config/index.ts`. Las variables son `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_BASE_URL`, `VITE_APP_NAME`, `VITE_APP_VERSION`, `VITE_DEBUG` y `VITE_LOG_LEVEL`. Usa la clave pública del cliente y registra la URL de retorno del entorno en Supabase Auth. El tenant llega en `?tenant=<id>`.

## Verificación

Ejecuta `npm test` con Node 22 para probar las redirecciones con tenant, el servicio compartido de cola y las respuestas de Realtime. La suite simula Supabase. Completa la evaluación con estas pruebas manuales en un tenant de prueba.

1. Abre `/login?tenant=<id>` y verifica el acceso como invitado y con Google.
2. Solicita una canción y comprueba que llegue a la cola del local correspondiente.
3. Comprueba **Anotarse** y **Favoritos** con la fila cerrada. Ambos usan el servicio que consulta `queue_open` antes de enviar.
4. Envía una reacción y confirma que aparezca en la pantalla del local. Repite después de interrumpir y recuperar la conexión.

## Estilos de interfaz

El arranque de Vite carga Quasar y luego [app.scss](../../src/css/app.scss). La [paleta y la tipografía](../../src/css/_tokens.scss) se definen como variables CSS. Las [clases compartidas](../../src/css/_components.scss) controlan el ancho de página, los encabezados, las superficies, las acciones, los diálogos y los estados.

Los componentes conservan estilos propios para distribuir sus elementos. El degradado identifica el encabezado de marca. Los estados de éxito y advertencia usan colores semánticos y los botones principales usan `primary`.

## Contrato de datos

El [tipo Database](../../src/types/database.ts) refleja las columnas, la nulabilidad y los valores por defecto informados por el esquema desplegado para `queue`, `tenants` y `favorite_songs`. `queue.id` se representa como cadena UUID y `tenants.queue_open` como booleano obligatorio. Los valores del enum `queue_status` se toman de la migración inicial.
