## Manual Tecnico
## Descripción general del sistema
-Nombre: admin-proxykeycloack-microservice
-Tipo: Microservicio NestJS
-Lenguaje: TypeScript
-Framework: NestJS (Node.js)
-Función principal:
 # Actúa como proxy/backend administrativo conectado a Keycloak, encargado de:
   ● Autenticación administrativa
   ● Validación de tokens JWT emitidos por Keycloak
   ● Gestión de usuarios
   ● Gestión de roles y grupos
   ● Asignación de permisos por rol/grupo/usuario
   ● Migración automática de roles y permisos desde Keycloak
 # Componentes principales del microservicio:
   ● Controllers: exponen endpoints REST para usuarios, roles, permisos, grupos, migraciones y login
   ● Services: lógica de negocio (Keycloak Client + Migration Service)
   ● Entities: tablas de roles y permisos para sincronización local
   ● Guards: keycloak-jwt.guard.ts valida tokens recibidos
   ● Migrations: scripts para inicializar roles/permisos

## Diagrama de arquitectura
├── .github/
│   └── workflows/
│       └── docker-publish.yml          # CI/CD: publicación automática en Docker Hub
│
├── src/
│   ├── controllers/                    # Controladores REST
│   │   ├── auth.controller.ts
│   │   ├── client.controller.ts
│   │   ├── groups.controller.ts
│   │   ├── migration.controller.ts
│   │   ├── permission-groups.controller.ts
│   │   ├── permission-roles.controller.ts
│   │   ├── permission-users.controller.ts
│   │   ├── roles.controller.ts
│   │   └── users.controller.ts
│   │
│   ├── entities/                       # Entidades ORM
│   │   ├── permission.entity.ts
│   │   └── role.entity.ts
│   │
│   ├── guards/
│   │   └── keycloak-jwt.guard.ts       # Guard de autenticación con Keycloak
│   │
│   ├── migrations/
│   │   └── 1670000000000-CreateRolesTable.ts
│   │
│   ├── models/
│   │   ├── auth/
│   │   │   └── login.dto.ts
│   │   ├── client/
│   │   │   └── client-front.ts
│   │   ├── groups/
│   │   │   ├── create-group.dto.ts
│   │   │   └── update-group.dto.ts
│   │   ├── roles/
│   │   │   ├── assign-permissions.dto.ts
│   │   │   ├── create-permission.dto.ts
│   │   │   ├── create-role.dto.ts
│   │   │   ├── read-permission.dto.ts
│   │   │   ├── read-rol.dto.ts
│   │   │   └── update-role.dto.ts
│   │   └── users/
│   │       ├── create-user.dto.ts
│   │       └── update-user.dto.ts
│   │
│   ├── shared/
│   │   └── keycloak/
│   │       ├── keycloak.controller.ts
│   │       ├── keycloak.module.ts
│   │       └── keycloak.service.ts
│   │
│   ├── services/
│   │   ├── keycloack-client.service.ts
│   │   └── keycloack-migration.service.ts
│   │
│   ├── app.controller.spec.ts
│   ├── app.controller.ts
│   ├── app.module.ts
│   ├── app.service.ts
│   └── main.ts                         # Punto de entrada de NestJS
│
├── test/
│   ├── app.e2e-spec.ts
│   └── jest-e2e.json
│
├── .dockerignore
├── .gitignore
├── .prettierrc
├── Dockerfile                           # Imagen Docker del microservicio
├── README.md
├── eslint.config.mjs
├── nest-cli.json
├── package-lock.json
├── package.json                         # Dependencias del servicio
├── tsconfig.build.json
├── tsconfig.json
└── webpack-hmr.config.js

## Detalle de microservicios y lenguajes
## Cómo levantar el sistema localmente
 -Requisitos
   Node.js 18+
   npm
   Docker 
 -Levantar en modo desarrollo
  Instalar dependencias  
   npm install
  Iniciar servidor
   npm run start:dev 
  Servidor disponible en:
   http://localhost:3000 
-Levantar con Docker
  Construir imagen
   docker build -t admin-proxykeycloak .
  Ejecutar contenedor
   docker run -p 3000:3000 admin-proxykeycloak 

## Especificación de endpoints por microservicio
 # Auth
| Método | Endpoint      | Descripción                                |
| ------ | ------------- | ------------------------------------------ |
| POST   | `/auth/login` | Autentica contra Keycloak y devuelve token |
 # Usuarios
| Método | Endpoint     | Descripción        |
| ------ | ------------ | ------------------ |
| GET    | `/users`     | Lista usuarios     |
| POST   | `/users`     | Crear usuario      |
| PATCH  | `/users/:id` | Actualizar usuario |
 # Roles
| Método | Endpoint                        | Descripción      |
| ------ | ------------------------------- | ---------------- |
| GET    | `/roles`                        | Lista roles      |
| POST   | `/roles`                        | Crear rol        |
| POST   | `/roles/:id/assign-permissions` | Asignar permisos |
 # Permisos
| Método | Endpoint       | Descripción    |
| ------ | -------------- | -------------- |
| GET    | `/permissions` | Lista permisos |
| POST   | `/permissions` | Crear permiso  |
 # Grupos
| Método | Endpoint      | Descripción     |
| ------ | ------------- | --------------- |
| GET    | `/groups`     | Lista grupos    |
| POST   | `/groups`     | Crear grupo     |
| PATCH  | `/groups/:id` | Modificar grupo |
 # Migraciones
| Método | Endpoint     | Descripción                     |
| ------ | ------------ | ------------------------------- |
| POST   | `/migration` | Ejecuta migración Keycloak → BD |
 
## Seguridad
 # Autenticación
El microservicio utiliza Keycloak como proveedor de identidad (OAuth2 + OpenID Connect).
-Flujo:
   ● El cliente administra inicia sesión → Keycloak
   ● Keycloak devuelve un Access Token JWT
   ● El cliente envía el JWT en cada petición
   ● El microservicio valida el token con:
    `keycloak-jwt.guard.ts`
-Validaciones implementadas:
   ● firma del token
   ● expiración
   ● issuer (iss)
   ● roles y permisos
-Roles y permisos
  Maneja un sistema de permisos propio sincronizado con Keycloak:
   ● Roles globales
   ● Permisos por usuario
   ● Permisos por grupo

## Bibliotecas/librerías utilizadas
-Dependencias principales
| Librería                     | Uso                              |
| ---------------------------- | -------------------------------- |
| **@nestjs/common**           | Base del framework NestJS        |
| **@nestjs/core**             | Motor del framework              |
| **@nestjs/platform-express** | Adaptador HTTP                   |
| **@nestjs/typeorm**          | ORM y conexión BD                |
| **typeorm**                  | ORM para entidades y migraciones |
| **class-validator**          | Validación de DTOs               |
| **class-transformer**        | Transformación de datos          |
| **keycloak-connect**         | Conexión directa a Keycloak      |
| **jsonwebtoken**             | Validación de tokens             |
| **rxjs**                     | Manejo de programación reactiva  |
| **dotenv**                   | Variables ambiente               |

-Dependencias de desarrollo
   ● jest / @nestjs/testing
   ● ts-node
   ● typescript
   ● eslint
   ● prettier

## Posibles errores y soluciones
-401 Unauthorized con token válido
   Causa: Config incorrecto en Keycloak realm o client.
   Solución: revisar KEYCLOAK_REALM, KEYCLOAK_CLIENT_ID.
-403 Forbidden” aunque el token sea válido
   Causa: El rol del usuario no tiene permisos sincronizados.
   Solución: revisar migración o asignación de roles.
-Error en migración
   Causa: Base de datos vacía o conexión fallida.
   Solución: revisar .env y permitir sincronización inicial.   
 -ECONNREFUSED: Keycloak”
  Causa: Keycloak no está arriba o URL incorrecta.
  Solución: validar variables
  `KEYCLOAK_URL=http://keycloak:8080`  
  -Docker no inicia
  Causa: Puerto ocupado.
  Solución:
  `docker run -p 3001:3000 admin-proxykeycloak`

## Estructura del repositorio
El repositorio está organizado siguiendo las buenas prácticas de NestJS, con una estructura modular que facilita la escalabilidad,
el mantenimiento y la separación de responsabilidades. A continuación, se describe cada directorio y archivo principal:
📁 .github/
Contiene flujos de trabajo (workflows) de GitHub Actions para CI/CD.
 - `docker-publish.yml` → Automatiza la construcción y publicación de la imagen Docker del microservicio.
📁 src/
Directorio principal del código fuente del microservicio.
-controllers/
Controladores REST que exponen los endpoints del microservicio:
  ● auth.controller.ts – Autenticación y login
  ● users.controller.ts – Gestión de usuarios
  ● roles.controller.ts – Gestión de roles
  ● permission-roles.controller.ts, permission-groups.controller.ts, etc.
  ● migration.controller.ts – Migración de permisos/roles
  ● groups.controller.ts – Administración de grupos
  ● client.controller.ts – Clientes del sistema
-entities/
Entidades TypeORM que representan tablas en la base de datos.
  ● permission.entity.ts
  ● role.entity.ts
-guards/
Contiene guardas de seguridad.
  ● keycloak-jwt.guard.ts — Verifica la validez del token JWT emitido por Keycloak.
-migrations/
Migraciones de base de datos.
  ● 1670000000000-CreateRolesTable.ts
-models/
DTOs utilizados para validación y transporte de datos en los endpoints.
Submódulos:
  ● auth/
  ● client/
  ● groups/
  ● roles/
  ● users/
-shared/keycloak/
Módulos compartidos relacionados con Keycloak.
  ● keycloak.controller.ts
  ● keycloak.module.ts
  ● keycloak.service.ts
-services/
Servicios que contienen la lógica de negocio del microservicio.
  ● keycloack-client.service.ts
  ● keycloack-migration.service.ts
-Archivos base del módulo NestJS:
  ● app.module.ts
  ● app.controller.ts
  ● app.service.ts
  ● main.ts
📁 test/
Pruebas end-to-end usando Jest y Supertest.
  ● app.e2e-spec.ts
  ● jest-e2e.json
-Archivos raíz
  ● Dockerfile — Configuración para crear la imagen Docker
  ● .dockerignore — Archivos ignorados por Docker
  ● .gitignore — Archivos ignorados por Git
  ● package.json — Dependencias del microservicio
  ● tsconfig.json — Configuración TypeScript
  ● .prettierrc — Reglas de formateo
  ● eslint.config.mjs — Reglas de lint
  ● nest-cli.json — Configuración del CLI de Nest

## Monitoreo y Logs
El microservicio implementa un sistema básico de monitoreo y registro (logging) para facilitar la detección de fallos, 
auditoría de eventos y seguimiento del comportamiento en producción.
-Logs del microservicio
  NestJS proporciona un sistema de logging integrado que permite registrar:
  ● Peticiones entrantes
  ● Respuestas
  ● Errores
  ● Excepciones del servidor
  ● Eventos de servicios
  ● Comunicación con Keycloak
Por defecto, NestJS utiliza el logger nativo:
import { Logger } from '@nestjs/common';
const logger = new Logger('ServiceName');
_________________________________________________________________
logger.log('Mensaje');          // Log informativo
logger.error('Error ocurrido'); // Error dentro del sistema
logger.warn('Advertencia');     // Advertencia o riesgo detectado

-Tipos de Logs
| Tipo de log | Uso                                                    |
| ----------- | ------------------------------------------------------ |
| `log`       | Información general del sistema                        |
| `error`     | Fallos internos, excepciones, errores de Keycloak o DB |
| `warn`      | Advertencias, intentos no autorizados                  |
| `debug`     | Depuración durante desarrollo                          |
| `verbose`   | Detalles adicionales en modo de diagnóstico            |

-Logs de seguridad
Al utilizar Keycloak, el guard keycloak-jwt.guard.ts registra:
  ● Tokens inválidos
  ● Tokens expirados
  ● Accesos no autorizados
  ● Roles insuficientes
Esto permite rastrear intentos fallidos de acceso.
-Logs en Docker
Cuando el microservicio se ejecuta en Docker:
   docker logs admin-proxykeycloak
Para verlos en tiempo real:
   docker logs -f admin-proxykeycloak   
-Logs estructurados (recomendación opcional)
El proyecto puede integrarse fácilmente con:
  ● Winston
  ● Pino
  ● Morgan (para logs HTTP)
Para mejorar:
  ● formato JSON
  ● timestamps
  ● integración con servicios de monitoreo   
-Monitoreo del sistema
El microservicio puede exponer endpoints o middlewares para monitoreo:
  ● health-check (puedes agregarlo si no existe)
  ● Métricas básicas (uptime, memoria, carga)  
