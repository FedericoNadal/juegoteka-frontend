# Juegoteka · Frontend

Plataforma web para crear y fortalecer **comunidades de juegos de mesa** territorialmente situadas. Conecta **jugadores**, **juegotekas** (espacios físicos donde se juega) y **administradores**: descubrir juegos, organizar jornadas, desafiar a otros jugadores y mantener la comunicación entre miembros.

Proyecto final de **Programación III** (INSPT).

- **Aplicación desplegada:** https://juegotekas.web.app
- **Backend (API REST):** https://github.com/FedericoNadal/juegotekAPI

---

## Funcionalidades

| Rol | Qué puede hacer |
|---|---|
| **Jugador** | Registrarse e iniciar sesión, editar su perfil, explorar el catálogo y armar su mazo (`misJuegos`), ver juegotekas en el mapa, inscribirse a jornadas, desafiar a otros jugadores, anotarse a torneos, recibir y responder mensajes. |
| **Juegoteka** | Todo lo anterior más: cargar juegos al catálogo, publicar y cancelar jornadas, crear torneos y ver a los jugadores inscriptos. |
| **Administrador** | Consola `/admin` para gestionar juegos, usuarios y jornadas. |

La interfaz es **mobile first** y adopta una identidad visual inspirada en los juegos de mesa físicos (cartas, mazo, tablero). Ver [`docs/VISUAL_IDENTITY.md`](docs/VISUAL_IDENTITY.md).

## Stack tecnológico

- **React 19** + **TypeScript**
- **Vite** (servidor de desarrollo y build)
- **Tailwind CSS 4**
- **React Router 7** (`HashRouter`)
- **Context API** para la sesión, **Fetch API** para la comunicación HTTP
- **react-leaflet** (mapa de juegotekas), **date-fns** (fechas)
- **Firebase Hosting** (despliegue), **Cloudinary** (imágenes)

## Arquitectura

El frontend separa responsabilidades en capas. Cada capa solo conoce a la inmediata inferior:

```
Componentes → useAuth() → AuthContext → services → http.ts → API REST
```

- **Componentes:** muestran la interfaz y capturan eventos. Nunca llaman a `fetch` directamente.
- **Hooks / Context:** `AuthContext` guarda el estado global de la sesión; `useAuth()` lo expone y valida su uso.
- **Services:** una función por endpoint; no conocen React y devuelven datos tipados.
- **`http.ts`:** centraliza `API_URL` y el header `Authorization: Bearer <token>`.

### Estructura de carpetas

```
src/
├── components/   # Componentes por dominio (Admin, auth, Hero, Jornadas, Juegos, Mapa, Mazo, Perfil) y ui/ reutilizables
├── context/      # AuthContext (sesión)
├── hooks/        # useAuth
├── layouts/      # MainLayout (header, drawer de autenticación, Outlet)
├── pages/        # Home, Estudio, Juegos/DetalleJuego, Admin
├── routes/       # AppRouter, AdminRoute
├── services/     # Comunicación con la API (usuario, juego, jornada, encuentro, mensaje, auth, cloudinary)
└── types/        # Tipos TypeScript del dominio
```

### Árbol de componentes

```
main.tsx → AuthProvider → App → AppRouter (HashRouter) → MainLayout
├─ Header · AuthOffCanvas (login, registro, perfil)
└─ <Outlet/>
   ├─ "/"            Home         → Hero, GameCatalog (GameCard), GameUploader
   ├─ "/estudio"     Estudio      → MapPanel, MyJornadasPanel, MazoPanel, MessageEditor,
   │                                MyGamesPanel, JornadaOffCanvas, JornadaForm
   ├─ "/juegos/:id"  DetalleJuego
   └─ "/admin"       Admin        → JuegosAdmin, UsuariosAdmin, JornadasAdmin
```

`Estudio` es el componente contenedor de la zona privada: carga los datos, guarda el estado compartido y se lo reparte a los paneles por props; los hijos le avisan mediante callbacks.

### Autenticación

1. `LoginForm` ejecuta `onLogin(credentials)`.
2. `AuthContext.login()` llama a `authService.login()` → `POST /usuarios/login`.
3. La API responde `{ token, usuario }`; el JWT se guarda en `localStorage`.
4. Al recargar, `AuthContext` restaura la sesión con `GET /usuarios/getPerfil` (mientras tanto `cargandoSesion` evita redirecciones falsas).

El token JWT vence a la hora. Los permisos por rol se validan en el backend; en el front solo condicionan lo que se muestra.

## Instalación y uso

**Requisitos:** Node.js 20 o superior y npm.

```bash
git clone https://github.com/FedericoNadal/juegoteka-frontend.git
cd juegoteka-frontend
npm install
```

Crear un archivo `.env` en la raíz con la URL de la API:

```
VITE_API_URL=http://localhost:3000
```

> Las variables `VITE_*` se incorporan **en tiempo de build**. Para usar el backend desplegado, apuntá `VITE_API_URL` a su URL.

| Comando | Descripción |
|---|---|
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Chequeo de tipos (`tsc -b`) y build de producción en `dist/` |
| `npm run preview` | Sirve el build localmente |
| `npm run lint` | Análisis con ESLint |

### Despliegue

La aplicación se publica en **Firebase Hosting** (sitio `juegotekas`, carpeta `dist`, con reescritura de todas las rutas a `index.html`):

```bash
npm run build
firebase deploy --only hosting
```

## Gestión del código

Ramas `main` (estable) → `develop` (integración) → `feature/*`, con Pull Requests y *Conventional Commits* (`feat:`, `fix:`, `docs:`, `refactor:`, `chore:`).

## Documentación adicional

- [`docs/DEVELOPMENT.md`](docs/DEVELOPMENT.md): decisiones técnicas y estado del desarrollo
- [`docs/PRODUCT_BACKLOG.md`](docs/PRODUCT_BACKLOG.md): requerimientos e historias de usuario
- [`docs/ROADMAP.md`](docs/ROADMAP.md): avance y próximas etapas
- [`docs/VISUAL_IDENTITY.md`](docs/VISUAL_IDENTITY.md): identidad visual
