# Roadmap

## Objetivo

Desarrollar un MVP funcional de Juegoteka que conecte jugadores, juegotekas y administradores para organizar comunidades y encuentros de juegos de mesa. El objetivo académico es llegar a la defensa con un sistema completo, estable y de arquitectura explicable.

*Última actualización: noviembre de 2026.*

---

## Finalizado

### Infraestructura y diseño
- [x] Proyecto con Vite + React + TypeScript y Tailwind CSS 4
- [x] Estructura por responsabilidad (pages, components, services, types…)
- [x] Layout principal responsive y componentes UI reutilizables
- [x] Identidad visual basada en juegos de mesa (mobile first)

### Autenticación y perfil
- [x] Registro, login con JWT y cierre de sesión
- [x] `AuthContext` y hook `useAuth`, con persistencia y restauración de sesión
- [x] Edición de perfil y cambio de contraseña
- [x] Selección de ubicación en mapa (`LocationPicker`)

### Juegos
- [x] Catálogo y detalle de juegos
- [x] Carga y edición de juegos con imagen (Cloudinary)
- [x] Mazo personal: agregar y quitar juegos de `misJuegos`

### Jornadas y encuentros
- [x] Mapa de juegotekas y calendario de jornadas
- [x] Crear, consultar, cancelar jornadas e inscribirse
- [x] Desafíos entre jugadores y torneos, con inscripción y cancelación

### Mensajería
- [x] Mazo de mensajes recibidos, editor de cartas y eliminación

### Administración
- [x] Consola `/admin` con gestión de juegos, usuarios y jornadas

### Despliegue
- [x] Frontend en Firebase Hosting y backend desplegado, con variables de entorno por ambiente

---

## En curso: preparación de la defensa

- [x] README y documentación actualizados
- [ ] Presentación con stack, diagramas UML y conceptos de React
- [ ] Ensayo de la demostración en vivo con dispositivos móviles

## Próximas etapas (post-MVP)

- [x] Proteger la ruta `/admin` también en el front
- [ ] Manejo de expiración del JWT (refresh token)
- [ ] Estadísticas reales del jugador y de participación
- [ ] Notificaciones y anuncios de las juegotekas
- [ ] Moderación de contenido
- [ ] Tests automatizados
- [ ] Refactor de componentes grandes (por ejemplo, extraer hooks propios para las acciones de `JornadaOffCanvas`)
