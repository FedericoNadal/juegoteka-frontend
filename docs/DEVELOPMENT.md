# Juegoteka Frontend · Guía de desarrollo

Proyecto final de Programación III. Cada decisión técnica debe poder explicarse en la defensa, por eso se prioriza código claro, componentes pequeños y herramientas incorporadas solo cuando resuelven un problema concreto.

*Última actualización: noviembre de 2026.*

## Stack

React 19 · TypeScript · Vite · Tailwind CSS 4 · React Router 7 · Context API · Fetch API · react-leaflet · date-fns. Herramientas: npm, Git y GitHub. Despliegue en Firebase Hosting; imágenes en Cloudinary.

## Gestión del código

- Ramas: `main` (estable) → `develop` (integración) → `feature/*`.
- Commits: variante de Conventional Commits (`feat`, `fix`, `docs`, `refactor`, `style`, `test`, `chore`).

## Arquitectura

### Capas

```
Componentes → Hooks → Context → Services → API REST
```

- Los componentes **nunca** hacen llamadas HTTP directamente.
- El Context no conoce detalles del transporte HTTP.
- Los services no conocen React: solo llaman a la API y devuelven objetos tipados.
- `services/http.ts` centraliza `API_URL` (variable `VITE_API_URL`) y el header `Bearer`.

### Organización del código

- `pages/`: orquestan cada pantalla (Home, Estudio, DetalleJuego, Admin).
- `components/`: componentes por dominio; `components/ui/` contiene los reutilizables en toda la app (Button, Card, Panel, FormField, GameCard, Spinner, etc.).
- `layouts/`, `routes/`, `context/`, `hooks/`, `services/`, `types/`.

### Patrones usados

- **Componente contenedor:** `Estudio` carga datos y los reparte por props; los hijos avisan por callbacks (*lifting state up*).
- **Hook propio:** `useAuth` encapsula `useContext(AuthContext)` y valida el Provider.
- **Rutas anidadas:** `MainLayout` es una ruta sin `path` que dibuja el `Outlet`.
- **`key` para reiniciar estado** (`MessageEditor`, `GameCatalog`) y **`useRef`** para desplazar la pantalla hasta un panel.

## Decisiones técnicas

| Tema | Decisión | Motivo |
|---|---|---|
| Estilos | Tailwind CSS 4 con el plugin oficial de Vite | Diseño responsive, estilos junto a los componentes |
| HTTP | Fetch API (sin Axios) | Menos dependencias y mejor comprensión del protocolo |
| Estado global | Context API solo para la sesión | Sin Redux ni Zustand hasta que haya necesidad real |
| Enrutado | `HashRouter` | Funciona en hosting estático sin configurar reescrituras (hoy Firebase las tiene configuradas) |
| Sesión | JWT en `localStorage` | Persiste al recargar; el token vence a la hora |
| Imágenes | Subida firmada a Cloudinary | El front pide una firma a `/cloudinary/signature` y sube directo |
| Configuración | Variables `VITE_*` | Desacopla el front del entorno (local o producción) |

## Autenticación

Flujo: `LoginForm → useAuth() → AuthContext.login() → authService.login() → POST /usuarios/login`. El `token` y el `usuario` quedan en el contexto; el token se persiste en `localStorage` y la sesión se restaura con `GET /usuarios/getPerfil` al montar la app (`cargandoSesion` evita redirecciones prematuras).

## Backend

API REST propia (Node.js, Express, MongoDB/Mongoose, JWT + bcrypt): https://github.com/FedericoNadal/juegotekAPI. En desarrollo local: `http://localhost:3000` con base `juegotekas_dev`. El backend controla los permisos por rol y ruta.

## Estado del desarrollo (noviembre de 2026)

Implementado: autenticación y perfil, catálogo y carga de juegos, mazo personal (`misJuegos`), mapa de juegotekas, jornadas (creación, inscripción, cancelación), encuentros (desafíos y torneos), mensajería (mazo de cartas y editor), consola de administración y subida de imágenes.

Pendientes técnicos conocidos:

- Manejo de expiración del JWT (no hay *refresh token*).
- Estadísticas del jugador (`StatsPanel` está comentado).
- Tests automatizados (no hay suite de pruebas).
- Revisar componentes sin uso (`AuthMenu`, `JornadasList`) y el script `deploy`, que quedó configurado para `gh-pages` mientras el despliegue real es Firebase.
