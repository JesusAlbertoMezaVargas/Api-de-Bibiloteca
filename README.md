# Biblioteca Pública Central Estatal Solón Argüello

Sitio web, API REST y guía interactiva para la Biblioteca Pública Central Estatal Solón Argüello, Nayarit.

Este proyecto forma parte de un trabajo académico del Taller Full Stack del Instituto Tecnológico de Tepic. Su propósito es facilitar el acceso a la información de las áreas, servicios y recorridos de la biblioteca mediante una interfaz adaptable para teléfono, tableta y computadora.

> **Titularidad:** el proyecto pertenece a sus autores. Su uso por la Biblioteca Pública Central Estatal Solón Argüello o por una institución receptora no implica cesión de derechos de autor ni transferencia de propiedad intelectual.

## Contenido

- [Descripción](#descripción)
- [Funcionalidades](#funcionalidades)
- [Tecnologías](#tecnologías)
- [Requisitos](#requisitos)
- [Inicio rápido](#inicio-rápido)
- [Configuración](#configuración)
- [Ejecución](#ejecución)
- [Pruebas](#pruebas)
- [Almacenamiento](#almacenamiento)
- [API](#api)
- [Panel de administración](#panel-de-administración)
- [Maqueta 3D](#maqueta-3d)
- [Despliegue](#despliegue)
- [Seguridad](#seguridad)
- [Estructura del proyecto](#estructura-del-proyecto)
- [Créditos y propiedad](#créditos-y-propiedad)
- [Licencia](#licencia)

## Descripción

La aplicación ofrece una guía pública de los servicios de la Biblioteca Pública Central Estatal Solón Argüello y permite a visitantes y usuarios registrados consultar:

- áreas y espacios de la biblioteca;
- información de recepción, préstamos, consulta, ludoteca y otros servicios;
- rutas y pasos para realizar trámites dentro de la biblioteca;
- una maqueta tridimensional navegable y su representación 2D;
- preferencias visuales y de accesibilidad;
- modos temáticos administrables;
- acceso por código QR;
- cuentas de usuario y ajustes personales.

El proyecto está diseñado para ejecutarse desde un servidor local de la biblioteca o desplegarse en una plataforma compatible con Node.js y Express.

## Funcionalidades

- Diseño adaptable y accesible para distintos dispositivos.
- Navegación por áreas y guías de servicios.
- Preferencias de tamaño de texto, contraste y modo visual.
- Maqueta 3D con vistas de planta, recorrido y marcadores.
- Códigos QR para localizar áreas y servicios.
- Registro e inicio de sesión con cookies `HttpOnly`.
- Panel secreto de administración con expiración de sesión.
- Configuración dinámica de portada, popup y textos de servicios.
- Modos visuales navideño, patrio, Día de Muertos, Día del Libro, Día de las Niñas y los Niños y Halloween.
- Persistencia en archivo JSON o PostgreSQL.
- Cabeceras de seguridad mediante Helmet y protección de solicitudes.
- HTTPS local opcional mediante certificados.

## Tecnologías

- **Node.js 20 o superior**
- **Express 4**
- **JavaScript ES Modules** en el frontend
- **HTML5 y CSS**
- **Three.js** para la maqueta 3D
- **jsQR** para lectura de códigos
- **Zod** para validación de datos
- **Helmet** para cabeceras de seguridad
- **PostgreSQL** opcional mediante `pg`
- **Node test runner** para pruebas
- **Esbuild** para generar los bundles de Three.js y jsQR

## Requisitos

- Node.js 20 o una versión posterior compatible.
- npm.
- PostgreSQL, opcional.
- Navegador moderno con soporte de JavaScript.
- Redis no es necesario en la versión actual.

## Inicio rápido

Desde macOS, Linux o Windows:

```bash
npm install
cp .env.example .env
npm run seed
npm run dev
```

En PowerShell, la copia del archivo de entorno se puede realizar con:

```powershell
Copy-Item .env.example .env
```

Después abre:

- Sitio: <http://localhost:3000/>
- Estado del servicio: <http://localhost:3000/api/health>

El script `npm run seed` carga o actualiza el conjunto de demostración sin duplicar los datos. El paquete incluye 5 áreas, 23 servicios y sus respectivos pasos e imágenes.

## Configuración

Copia `.env.example` a `.env` y configura únicamente los valores necesarios.

| Variable | Descripción | Valor predeterminado |
| --- | --- | --- |
| `NODE_ENV` | Entorno de ejecución | `development` |
| `HOST` | Dirección en la que escucha el servidor | `0.0.0.0` |
| `PORT` | Puerto HTTP o HTTPS | `3000` |
| `JWT_SECRET` | Secreto para operaciones criptográficas e indexación de correos | Desarrollo local automático; obligatorio en producción |
| `SESSION_TTL_SECONDS` | Vigencia de sesión por inactividad | `1800` |
| `QR_ACCESS_CODE` | Código privado usado por el acceso QR | Vacío |
| `QR_PASS_MIN` | Vigencia del pase QR en minutos | `240` |
| `ADMIN_PASSWORD` | Contraseña del panel de administración | Vacío |
| `ADMIN_SESSION_TTL_SECONDS` | Vigencia de la sesión administrativa | `14400` |
| `DATA_FILE` | Archivo JSON de persistencia local | `data/app-data.json` |
| `DATABASE_URL` | URI PostgreSQL opcional | Vacío |
| `TRUST_PROXY` | Confía en un único proxy inverso | `false` |
| `TLS_KEY_PATH` | Ruta a la clave privada HTTPS | Vacío |
| `TLS_CERT_PATH` | Ruta al certificado HTTPS | Vacío |
| `RATE_GLOBAL_MAX` | Máximo de solicitudes globales | `100` |
| `RATE_GLOBAL_WINDOW_MIN` | Ventana del límite global, en minutos | `15` |
| `RATE_AUTH_MAX` | Máximo de intentos de autenticación | `10` |
| `RATE_AUTH_WINDOW_MIN` | Ventana de autenticación, en minutos | `15` |

Nunca subas `.env`, certificados privados ni datos persistentes al repositorio.

Genera secretos aleatorios con:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

En producción `JWT_SECRET` debe tener al menos 32 caracteres. `ADMIN_PASSWORD` debe tener entre 16 y 200 caracteres. `QR_ACCESS_CODE` debe ser privado y aleatorio.

### Acceso desde la red local

El servidor escucha en todas las interfaces. Para abrir el proyecto desde otro equipo o teléfono conectado a la misma red:

1. Ejecuta `npm run dev`.
2. Identifica la dirección IPv4 del adaptador Wi-Fi o Ethernet de la computadora.
3. Abre `http://DIRECCION-IP:3000/` en el otro dispositivo.

No uses `localhost` desde otro equipo, porque en ese dispositivo `localhost` significaría el propio teléfono o computadora.

En redes de invitados puede ser necesario permitir el acceso TCP al puerto 3000. En Windows, como administrador, puedes usar:

```powershell
New-NetFirewallRule -DisplayName "Biblioteca Solón Argüello (TCP 3000)" `
  -Direction Inbound -Action Allow -Protocol TCP -LocalPort 3000 `
  -RemoteAddress LocalSubnet -Profile Private,Public
```

### HTTPS local

La aplicación puede usar HTTPS local con certificados generados por mkcert. Crea la clave y el certificado, no subas la clave privada y configura:

```dotenv
TLS_KEY_PATH=certs/lan-key.pem
TLS_CERT_PATH=certs/lan-cert.pem
```

Las rutas deben apuntar a archivos existentes y ambas variables deben configurarse juntas.

## Ejecución

```bash
npm run dev
```

Inicia el servidor con recarga automática para desarrollo.

```bash
npm start
```

Inicia el servidor en modo normal.

```bash
npm run seed
```

Carga los datos de demostración en el almacenamiento configurado.

## Pruebas

Ejecuta la suite completa con:

```bash
npm test
```

Las pruebas usan un puerto aleatorio y pueden usar almacenamiento en memoria o PostgreSQL simulado. No requieren servicios externos para la suite principal.

## Almacenamiento

### Archivo JSON local

Por defecto, el estado se guarda en `data/app-data.json`. El archivo contiene cuentas, sesiones, preferencias y configuración administrativa. El almacenamiento:

- crea respaldos temporales del estado;
- reemplaza el archivo mediante una escritura atómica;
- excluye los datos personales por medio de `.gitignore`;
- mantiene las sesiones inactivas durante el periodo configurado.

En Vercel o `/tmp`, el archivo local puede ser temporal y puede desaparecer al recrearse una función. Para persistencia durable debe configurarse PostgreSQL.

### PostgreSQL

Si `DATABASE_URL` está definida, la aplicación utiliza PostgreSQL. Puede usarse Supabase u otro proveedor compatible.

```dotenv
DATABASE_URL=postgresql://usuario:contraseña@host:5432/base
```

En Vercel, añade `DATABASE_URL` como variable de entorno secreta y vuelve a desplegar. Se recomienda utilizar el pooler/connection pool del proveedor para funciones serverless.

La tabla `public.biblioteca_app_state` se crea automáticamente al primer uso. No utilices claves API públicas o privadas de Supabase como reemplazo de `DATABASE_URL`.

## API

El estado de la API está disponible en:

```text
GET /api/health
```

Ejemplo de respuesta:

```json
{
  "estado": "ok",
  "servicio": "biblioteca-api",
  "version": "0.1.0",
  "almacenamiento": "archivos"
}
```

### Cuenta y sesión

- `POST /api/auth/registro`
- `POST /api/auth/login`
- `POST /api/auth/logout`
- `GET /api/auth/yo`
- `GET /api/preferencias`
- `PUT /api/preferencias`

Las rutas de preferencias requieren una sesión válida. Las cookies usan `HttpOnly`, `SameSite=Strict` y `Secure` en producción.

### Configuración pública

- `GET /api/site-config`
- `GET /api/areas`
- `GET /api/areas/:id`

`GET /api/areas` y `GET /api/areas/:id` son contratos de API que actualmente pueden responder pendiente hasta completarse sus controladores.

### Administración

- `POST /api/admin/login`
- `POST /api/admin/logout`
- `GET /api/admin/config`
- `PUT /api/admin/config`
- `DELETE /api/admin/config/services/:id`

La administración valida el origen de la solicitud y utiliza una cookie separada de la sesión del usuario.

### QR y uso

- `POST /api/qr/validar`
- `POST /api/uso/guias`

Estas rutas están sujetas a validación y límites de solicitudes. Las rutas marcadas como pendientes deben completarse antes de considerarse parte estable de la API.

### Formato de errores

Los errores utilizan un formato uniforme:

```json
{
  "error": {
    "code": "VALIDACION",
    "message": "Los datos enviados no son válidos.",
    "details": [
      {
        "campo": "body.email",
        "mensaje": "Escribe un correo completo."
      }
    ],
    "requestId": "3f1c..."
  }
}
```

Todas las respuestas incluyen un identificador de solicitud para diagnóstico.

## Panel de administración

El panel secreto se abre desde cualquier página con:

- `Ctrl+Alt+Shift+A` en Windows o Linux.
- `⌘+Option+Shift+A` en macOS.

Configura `ADMIN_PASSWORD` en `.env` antes de iniciar el servidor. Desde el panel puede cambiarse:

- el modo visual global;
- los modos navideño, patrio, Día de Muertos, Día del Libro, Día de las Niñas y los Niños y Halloween;
- el popup de bienvenida;
- el título y texto de portada;
- el contenido de las guías y servicios;
- las personalizaciones individuales de los servicios.

La contraseña del panel no se debe compartir ni guardar en el código fuente.

## Maqueta 3D

Las páginas de áreas incluyen una maqueta 3D basada en Three.js.

El código se encuentra en `public/js/mapa3d/`:

- `distribucion.js`: medidas y distribución de la maqueta;
- `construir.js`: construcción del edificio y mobiliario;
- `texturas.js`: acabados y materiales;
- `visor.js`: cámara, recorrido y marcadores.

Three.js y jsQR se distribuyen mediante bundles locales para que la política CSP no dependa de importmaps ni CDNs dinámicos.

Regenera los bundles solo al actualizar las bibliotecas o cambiar sus módulos:

```bash
npm run build:three
npm run build:jsqr
```

Si el navegador no tiene WebGL disponible, la interfaz debe mostrar el plano 2D como alternativa.

## Despliegue

La aplicación puede desplegarse en plataformas que ejecuten Node.js 20 o compatibles con Express.

Recomendaciones para producción:

- define `NODE_ENV=production`;
- configura un `JWT_SECRET` aleatorio de al menos 32 caracteres;
- configura `ADMIN_PASSWORD` y `QR_ACCESS_CODE`;
- utiliza PostgreSQL persistente;
- habilita HTTPS;
- configura `TRUST_PROXY=true` únicamente detrás de un proxy inverso confiable;
- añade respaldos y monitoreo de la base de datos;
- restringe el acceso administrativo;
- no despliegues archivos locales con datos personales.

Para Vercel, `src/app.js` exporta directamente la aplicación Express y `public/` contiene los archivos estáticos.

## Seguridad

- No subir `.env` al repositorio.
- No subir `data/app-data.json`, respaldos ni certificados privados.
- Usar secretos aleatorios distintos entre desarrollo y producción.
- Usar HTTPS en producción.
- Limitar y monitorizar los intentos de autenticación.
- Mantener Node.js y las dependencias actualizadas.
- Restringir el acceso a variables administrativas y a PostgreSQL.
- Cambiar contraseñas predeterminadas o locales antes de entregar el sistema.
- Revisar periódicamente el límite de solicitudes y los registros de diagnóstico.

## Estructura del proyecto

```text
src/
  app.js                 punto de entrada compatible con Vercel
  createApp.js           construcción de Express y configuración de rutas
  server.js              arranque local y cierre ordenado
  config.js              variables de entorno
  auth.js                contraseñas scrypt y tokens de sesión
  almacen.js             operaciones sobre cuentas y preferencias
  fileStore.js           persistencia JSON local
  postgresStore.js       persistencia PostgreSQL
  middleware/            seguridad, validación, límites y manejo de errores
  routes/                salud, autenticación, administración y API
  data/
    datosPrueba.js       áreas y servicios de demostración
    seed.js              carga inicial de datos

public/
  *.html                 páginas del sitio
  css/                   estilos
  js/                    módulos del frontend
  img/                   logos e imágenes
  vendor/                bundles locales de terceros

test/
  api.test.js            pruebas HTTP y de datos
  auth.test.js           pruebas de autenticación
  postgresStore.test.js  pruebas de persistencia PostgreSQL

scripts/
  three-entrada.js       entrada de esbuild para Three.js
  jsqr-entrada.js        entrada de esbuild para jsQR
```

## Créditos y propiedad

### Institución receptora

Biblioteca Pública Central Estatal Solón Argüello, Nayarit.

### Autores y desarrolladores

- **Rosas Flores César Elías**
- **Meza Vargas Jesús Alberto**
- **Inda García Iliana Margarita**

Proyecto desarrollado como parte del Taller Full Stack del Instituto Tecnológico de Tepic.

### Declaración de propiedad

Todos los derechos reservados. Los autores conservan la titularidad de los derechos de propiedad intelectual sobre este proyecto. Se concede a la institución receptora una licencia gratuita, no exclusiva e intransferible para utilizar el software, sin que la entrega, instalación o prestación del proyecto implique cesión de derechos de autor, licencias exclusivas o transferencia de propiedad intelectual.

La institución puede utilizar el software para fines internos, operativos y educativos asociados a la biblioteca, salvo disposición contractual escrita distinta. Las reutilizaciones, redistribuciones o modificaciones fuera de los términos de la licencia requieren autorización conforme a la licencia aplicable.

## Licencia

El proyecto se distribuye bajo **GNU Affero General Public License versión 3 (AGPL-3.0-only)**.

La licencia completa se encuentra en [LICENSE](LICENSE).
