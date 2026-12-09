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

`npm test` muestra un mensaje y termina sin ejecutar una suite. Compila y prueba manualmente con un tenant de prueba.

1. Abre `/login?tenant=<id>` y verifica el acceso como invitado y con Google.
2. Solicita una canción y comprueba que llegue a la cola del local correspondiente.
3. Comprueba **Anotarse** y **Favoritos** con la fila cerrada. Actualmente el flujo de favoritos consulta `queue_open` y el formulario directo carece de esa comprobación.
4. Envía una reacción y confirma que aparezca en la pantalla del local. Repite después de interrumpir y recuperar la conexión.
