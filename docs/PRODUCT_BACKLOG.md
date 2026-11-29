# Product Backlog

## Proyecto

**Juegoteka**: plataforma web destinada a facilitar la creación y el fortalecimiento de comunidades de juegos de mesa territorialmente situadas. Conecta jugadores, juegotekas y administradores mediante herramientas para descubrir juegos, organizar jornadas, coordinar encuentros y mantener la comunicación entre los miembros.

*Estados inferidos del código del frontend al 29/11/2026. Leyenda: ✅ implementado · 🟡 parcial o a verificar · ⬜ pendiente.*

---

## Actores

- **Jugador:** participa de la comunidad. Descubre juegos, recibe mensajes, envía desafíos y asiste a encuentros.
- **Juegoteka:** espacio físico donde se desarrollan actividades. Administra su catálogo de juegos y organiza jornadas abiertas.
- **Administrador:** gestiona el funcionamiento global: usuarios, juegos y contenido publicado.

---

## Requerimientos funcionales

| ID | Requerimiento | Estado |
|---|---|---|
| RF01 | **Gestión de usuarios:** registrarse, iniciar y cerrar sesión, editar el perfil | ✅ |
| RF02 | **Gestión de juegos:** consultar el catálogo, ver detalle, incorporar y modificar juegos | ✅ |
| RF03 | **Gestión de juegotekas:** consultarlas, verlas en el mapa, administrar los datos propios | ✅ |
| RF04 | **Gestión de jornadas:** crear, cancelar, consultar e inscribirse; modificar | 🟡 (la edición de datos de una jornada se verifica antes de la defensa) |
| RF05 | **Gestión de encuentros:** generar desafíos y torneos, aceptar o rechazar, registrar resultados | 🟡 (desafíos y torneos ✅; resultados a verificar) |
| RF06 | **Mensajería:** enviar y recibir mensajes, notificaciones de encuentros, historial | ✅ |
| RF07 | **Administración:** gestionar usuarios, juegos y jornadas; moderar; estadísticas | 🟡 (gestión ✅; moderación y estadísticas ⬜) |

---

## Historias de usuario

### Jugador

| ID | Historia | Estado |
|---|---|---|
| HU-J01 | Como jugador quiero registrarme para participar de la comunidad. | ✅ |
| HU-J02 | Como jugador quiero completar mi perfil para presentarme ante otros jugadores. | ✅ |
| HU-J03 | Como jugador quiero descubrir nuevos juegos para ampliar mi colección de intereses. | ✅ |
| HU-J04 | Como jugador quiero visualizar las juegotekas cercanas para conocer dónde puedo jugar. | (mapa de juegotekas ✅) |
| HU-J05 | Como jugador quiero inscribirme a una jornada para participar de una actividad. | ✅ |
| HU-J06 | Como jugador quiero enviar un desafío a otro jugador para organizar un encuentro. | ✅ |
| HU-J07 | Como jugador quiero aceptar o rechazar desafíos recibidos. | 🟡 |
| HU-J08 | Como jugador quiero consultar mi mazo de mensajes para mantenerme informado. | ✅ |
| HU-J09 | Como jugador quiero consultar mis próximos encuentros. | 🟡 |
| HU-J10 | Como jugador quiero modificar mi perfil cuando cambien mis datos. | ✅ |

### Juegoteka

| ID | Historia | Estado |
|---|---|---|
| HU-T01 | Como juegoteka quiero administrar la información de mi espacio. | ✅ |
| HU-T02 | Como juegoteka quiero publicar jornadas. | ✅ |
| HU-T03 | Como juegoteka quiero administrar los juegos disponibles. | ✅ |
| HU-T04 | Como juegoteka quiero consultar los jugadores inscriptos. | ✅ |
| HU-T05 | Como juegoteka quiero enviar anuncios a los jugadores. | 🟡 |
| HU-T06 | Como juegoteka quiero modificar o cancelar jornadas. | 🟡 (cancelar ✅) |


### Administrador

| ID | Historia | Estado |
|---|---|---|
| HU-A01 | Como administrador quiero gestionar usuarios. | ✅ |
| HU-A02 | Como administrador quiero gestionar juegotekas. | 🟡 (desde la gestión de usuarios) |
| HU-A03 | Como administrador quiero gestionar el catálogo global de juegos. | ✅ |
| HU-A04 | Como administrador quiero supervisar jornadas publicadas. | ✅ |
| HU-A05 | Como administrador quiero consultar estadísticas generales del sistema. | ⬜ |
| HU-A06 | Como administrador quiero moderar contenido reportado. | ⬜ |

---

## MVP

La primera versión funcional permite:

- [x] autenticación mediante JWT;
- [x] consulta del catálogo de juegos;
- [x] visualización del mapa de juegotekas;
- [x] gestión básica del perfil;
- [x] consulta del mazo de mensajes;
- [x] creación y consulta de jornadas;
- [x] envío de desafíos y generación de encuentros;
- [x] aceptación de desafíos

Las funcionalidades administrativas avanzadas y las estadísticas quedan para iteraciones posteriores.
