import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { KeycloakService } from '../keycloak/keycloak.service';

interface RoleData {
  id: number;
  name: string;
  keycloakName?: string;
}

interface PermissionData {
  id: number;
  name: string;
  roleId: number;
  keycloakName?: string;
}

@Injectable()
export class KeycloakMigrationService implements OnModuleInit {
  private readonly logger = new Logger(KeycloakMigrationService.name);

  constructor(
    private readonly keycloakService: KeycloakService,
    @InjectDataSource() private readonly dataSource: DataSource,
  ) {}

  async onModuleInit() {
    // Ejecutar migraciones automáticamente al iniciar
    await this.runMigrations();
  }

  async runMigrations(): Promise<void> {
    try {
      this.logger.log('🚀 Iniciando migraciones de Keycloak...');

      // 1. Migrar roles
      await this.migrateRoles();

      // 2. Migrar permisos
      await this.migratePermissions();

      // 3. Crear Usuario admin si no existe
      await this.createAdminUser();

      this.logger.log('✅ Migraciones de Keycloak completadas');
    } catch (error) {
      this.logger.error('❌ Error durante las migraciones:', error);
      throw error;
    }
  }

  private async migrateRoles(): Promise<void> {
    const roles: RoleData[] = [
      { id: 1, name: 'Admin', keycloakName: 'Admin' },
      { id: 2, name: 'Localidad', keycloakName: 'Localidad' },
      { id: 3, name: 'Equipo', keycloakName: 'Equipo' },
      { id: 4, name: 'Partido', keycloakName: 'Partido' },
      { id: 5, name: 'Jugador', keycloakName: 'Jugador' },
      { id: 6, name: 'Cuarto', keycloakName: 'Cuarto' },
      { id: 7, name: 'Imagen', keycloakName: 'Imagen' },
      { id: 8, name: 'Usuario', keycloakName: 'Usuario' },
      { id: 9, name: 'Rol', keycloakName: 'Rol' },
      { id: 10, name: 'Permiso', keycloakName: 'Permiso' },
      { id: 11, name: 'Cliente', keycloakName: 'Cliente' },
      { id: 12, name: 'Reporteria', keycloakName: 'Reporteria' },
    ];

    this.logger.log('📝 Migrando roles...');

    for (const role of roles) {
      try {
        // 1. Crear en la base de datos
        await this.createRoleInDatabase(role);

        // 2. Crear en Keycloak
        await this.createRoleInKeycloak(role);

        this.logger.log(`✅ Rol migrado: ${role.name}`);
      } catch (error) {
        this.logger.warn(`⚠️ Error migrando rol ${role.name}:`, error.message);
      }
    }
  }

  private async createRoleInDatabase(role: RoleData): Promise<void> {
    const queryRunner = this.dataSource.createQueryRunner();

    try {
      // Verificar si la tabla existe
      const tableExists = await queryRunner.hasTable('Roles');
      if (!tableExists) {
        await queryRunner.query(`
          CREATE TABLE "Roles" (
            "Id_Rol" SERIAL PRIMARY KEY,
            "Nombre" VARCHAR NOT NULL,
            "CreatedAt" TIMESTAMP DEFAULT NOW(),
            "CreatedBy" INTEGER DEFAULT 0,
            "UpdatedAt" TIMESTAMP NULL,
            "UpdatedBy" INTEGER DEFAULT 0
          )
        `);
      }

      // Verificar si el rol ya existe
      const existing = await queryRunner.query(
        `
        SELECT COUNT(*) as count FROM "Roles" WHERE "Id_Rol" = $1
      `,
        [role.id],
      );

      if (existing[0].count === '0') {
        await queryRunner.query(
          `
          INSERT INTO "Roles" ("Id_Rol", "Nombre", "CreatedAt", "CreatedBy", "UpdatedAt", "UpdatedBy")
          VALUES ($1, $2, NOW(), 0, NULL, 0)
        `,
          [role.id, role.name],
        );
      }
    } finally {
      await queryRunner.release();
    }
  }

  private async createRoleInKeycloak(role: RoleData): Promise<void> {
    try {
      const keycloakRoleName = role.keycloakName || role.name.toLowerCase();
      await this.keycloakService.createRole({
        name: keycloakRoleName,
        description: `Rol ${role.name} - Migrado desde BD`,
      });
    } catch (error) {
      // Si el rol ya existe, no es un error crítico
      if (!error.message?.includes('already exists')) {
        throw error;
      }
    }
  }

  private async migratePermissions(): Promise<void> {
    const permissions: PermissionData[] = [
      // === PERMISOS PARA ROL ADMIN (ID: 1) ===
      // Localidad
      { id: 1, name: 'Localidad:Agregar', roleId: 1, keycloakName: 'Localidad:Agregar' },
      { id: 2, name: 'Localidad:Editar', roleId: 1, keycloakName: 'Localidad:Editar' },
      { id: 3, name: 'Localidad:Eliminar', roleId: 1, keycloakName: 'Localidad:Eliminar' },
      { id: 4, name: 'Localidad:Consultar', roleId: 1, keycloakName: 'Localidad:Consultar' },

      // Equipo
      { id: 5, name: 'Equipo:Agregar', roleId: 1, keycloakName: 'Equipo:Agregar' },
      { id: 6, name: 'Equipo:Editar', roleId: 1, keycloakName: 'Equipo:Editar' },
      { id: 7, name: 'Equipo:Eliminar', roleId: 1, keycloakName: 'Equipo:Eliminar' },
      { id: 8, name: 'Equipo:Consultar', roleId: 1, keycloakName: 'Equipo:Consultar' },

      // Partido
      { id: 9, name: 'Partido:Agregar', roleId: 1, keycloakName: 'Partido:Agregar' },
      { id: 10, name: 'Partido:Editar', roleId: 1, keycloakName: 'Partido:Editar' },
      { id: 11, name: 'Partido:Eliminar', roleId: 1, keycloakName: 'Partido:Eliminar' },
      { id: 12, name: 'Partido:Consultar', roleId: 1, keycloakName: 'Partido:Consultar' },

      // Jugador
      { id: 13, name: 'Jugador:Agregar', roleId: 1, keycloakName: 'Jugador:Agregar' },
      { id: 14, name: 'Jugador:Editar', roleId: 1, keycloakName: 'Jugador:Editar' },
      { id: 15, name: 'Jugador:Eliminar', roleId: 1, keycloakName: 'Jugador:Eliminar' },
      { id: 16, name: 'Jugador:Consultar', roleId: 1, keycloakName: 'Jugador:Consultar' },

      // Cuarto
      { id: 17, name: 'Cuarto:Agregar', roleId: 1, keycloakName: 'Cuarto:Agregar' },
      { id: 18, name: 'Cuarto:Editar', roleId: 1, keycloakName: 'Cuarto:Editar' },
      { id: 19, name: 'Cuarto:Eliminar', roleId: 1, keycloakName: 'Cuarto:Eliminar' },
      { id: 20, name: 'Cuarto:Consultar', roleId: 1, keycloakName: 'Cuarto:Consultar' },

      // Imagen
      { id: 21, name: 'Imagen:Agregar', roleId: 1, keycloakName: 'Imagen:Agregar' },
      { id: 22, name: 'Imagen:Editar', roleId: 1, keycloakName: 'Imagen:Editar' },
      { id: 23, name: 'Imagen:Eliminar', roleId: 1, keycloakName: 'Imagen:Eliminar' },
      { id: 24, name: 'Imagen:Consultar', roleId: 1, keycloakName: 'Imagen:Consultar' },

      // Usuario
      { id: 25, name: 'Usuario:Agregar', roleId: 1, keycloakName: 'Usuario:Agregar' },
      { id: 26, name: 'Usuario:Editar', roleId: 1, keycloakName: 'Usuario:Editar' },
      { id: 27, name: 'Usuario:Eliminar', roleId: 1, keycloakName: 'Usuario:Eliminar' },
      { id: 28, name: 'Usuario:Consultar', roleId: 1, keycloakName: 'Usuario:Consultar' },

      // Rol
      { id: 29, name: 'Rol:Agregar', roleId: 1, keycloakName: 'Rol:Agregar' },
      { id: 30, name: 'Rol:Editar', roleId: 1, keycloakName: 'Rol:Editar' },
      { id: 31, name: 'Rol:Eliminar', roleId: 1, keycloakName: 'Rol:Eliminar' },
      { id: 32, name: 'Rol:Consultar', roleId: 1, keycloakName: 'Rol:Consultar' },

      // Permiso
      { id: 33, name: 'Permiso:Agregar', roleId: 1, keycloakName: 'Permiso:Agregar' },
      { id: 34, name: 'Permiso:Editar', roleId: 1, keycloakName: 'Permiso:Editar' },
      { id: 35, name: 'Permiso:Eliminar', roleId: 1, keycloakName: 'Permiso:Eliminar' },
      { id: 36, name: 'Permiso:Consultar', roleId: 1, keycloakName: 'Permiso:Consultar' },

      // === PERMISOS PARA ROL Localidad (ID: 2) ===
      { id: 37, name: 'Localidad:Agregar', roleId: 2, keycloakName: 'Localidad:Agregar' },
      { id: 38, name: 'Localidad:Editar', roleId: 2, keycloakName: 'Localidad:Editar' },
      { id: 39, name: 'Localidad:Eliminar', roleId: 2, keycloakName: 'Localidad:Eliminar' },
      { id: 40, name: 'Localidad:Consultar', roleId: 2, keycloakName: 'Localidad:Consultar' },

      // === PERMISOS PARA ROL Equipo (ID: 3) ===
      { id: 41, name: 'Equipo:Agregar', roleId: 3, keycloakName: 'Equipo:Agregar' },
      { id: 42, name: 'Equipo:Editar', roleId: 3, keycloakName: 'Equipo:Editar' },
      { id: 43, name: 'Equipo:Eliminar', roleId: 3, keycloakName: 'Equipo:Eliminar' },
      { id: 44, name: 'Equipo:Consultar', roleId: 3, keycloakName: 'Equipo:Consultar' },

      // === PERMISOS PARA ROL Partido (ID: 4) ===
      { id: 45, name: 'Partido:Agregar', roleId: 4, keycloakName: 'Partido:Agregar' },
      { id: 46, name: 'Partido:Editar', roleId: 4, keycloakName: 'Partido:Editar' },
      { id: 47, name: 'Partido:Eliminar', roleId: 4, keycloakName: 'Partido:Eliminar' },
      { id: 48, name: 'Partido:Consultar', roleId: 4, keycloakName: 'Partido:Consultar' },

      // === PERMISOS PARA ROL Jugador (ID: 5) ===
      { id: 49, name: 'Jugador:Agregar', roleId: 5, keycloakName: 'Jugador:Agregar' },
      { id: 50, name: 'Jugador:Editar', roleId: 5, keycloakName: 'Jugador:Editar' },
      { id: 51, name: 'Jugador:Eliminar', roleId: 5, keycloakName: 'Jugador:Eliminar' },
      { id: 52, name: 'Jugador:Consultar', roleId: 5, keycloakName: 'Jugador:Consultar' },

      // === PERMISOS PARA ROL Cuarto (ID: 6) ===
      { id: 53, name: 'Cuarto:Agregar', roleId: 6, keycloakName: 'Cuarto:Agregar' },
      { id: 54, name: 'Cuarto:Editar', roleId: 6, keycloakName: 'Cuarto:Editar' },
      { id: 55, name: 'Cuarto:Eliminar', roleId: 6, keycloakName: 'Cuarto:Eliminar' },
      { id: 56, name: 'Cuarto:Consultar', roleId: 6, keycloakName: 'Cuarto:Consultar' },

      // === PERMISOS PARA ROL Imagen (ID: 7) ===
      { id: 57, name: 'Imagen:Agregar', roleId: 7, keycloakName: 'Imagen:Agregar' },
      { id: 58, name: 'Imagen:Editar', roleId: 7, keycloakName: 'Imagen:Editar' },
      { id: 59, name: 'Imagen:Eliminar', roleId: 7, keycloakName: 'Imagen:Eliminar' },
      { id: 60, name: 'Imagen:Consultar', roleId: 7, keycloakName: 'Imagen:Consultar' },

      // === PERMISOS PARA ROL Usuario (ID: 8) ===
      { id: 61, name: 'Usuario:Agregar', roleId: 8, keycloakName: 'Usuario:Agregar' },
      { id: 62, name: 'Usuario:Editar', roleId: 8, keycloakName: 'Usuario:Editar' },
      { id: 63, name: 'Usuario:Eliminar', roleId: 8, keycloakName: 'Usuario:Eliminar' },
      { id: 64, name: 'Usuario:Consultar', roleId: 8, keycloakName: 'Usuario:Consultar' },

      // === PERMISOS PARA ROL ROL (ID: 9) ===
      { id: 65, name: 'Rol:Agregar', roleId: 9, keycloakName: 'Rol:Agregar' },
      { id: 66, name: 'Rol:Editar', roleId: 9, keycloakName: 'Rol:Editar' },
      { id: 67, name: 'Rol:Eliminar', roleId: 9, keycloakName: 'Rol:Eliminar' },
      { id: 68, name: 'Rol:Consultar', roleId: 9, keycloakName: 'Rol:Consultar' },

      // === PERMISOS PARA ROL PERMISO (ID: 10) ===
      { id: 69, name: 'Permiso:Agregar', roleId: 10, keycloakName: 'Permiso:Agregar' },
      { id: 70, name: 'Permiso:Editar', roleId: 10, keycloakName: 'Permiso:Editar' },
      { id: 71, name: 'Permiso:Eliminar', roleId: 10, keycloakName: 'Permiso:Eliminar' },
      { id: 72, name: 'Permiso:Consultar', roleId: 10, keycloakName: 'Permiso:Consultar' },

      // === PERMISOS PARA ROL CLIENTE (ID: 11) - Solo Consultas ===
      { id: 73, name: 'Localidad:Consultar', roleId: 11, keycloakName: 'Localidad:Consultar' },
      { id: 74, name: 'Equipo:Consultar', roleId: 11, keycloakName: 'Equipo:Consultar' },
      { id: 75, name: 'Partido:Consultar', roleId: 11, keycloakName: 'Partido:Consultar' },
      { id: 76, name: 'Jugador:Consultar', roleId: 11, keycloakName: 'Jugador:Consultar' },
      { id: 77, name: 'Cuarto:Consultar', roleId: 11, keycloakName: 'Cuarto:Consultar' },
      { id: 78, name: 'Imagen:Consultar', roleId: 11, keycloakName: 'Imagen:Consultar' },

      // === PERMISOS PARA ROL Reporteria (ID: 12) - Solo Consultas ===
      { id: 79, name: 'Localidad:Consultar', roleId: 12, keycloakName: 'Localidad:Consultar' },
      { id: 80, name: 'Equipo:Consultar', roleId: 12, keycloakName: 'Equipo:Consultar' },
      { id: 81, name: 'Partido:Consultar', roleId: 12, keycloakName: 'Partido:Consultar' },
      { id: 82, name: 'Jugador:Consultar', roleId: 12, keycloakName: 'Jugador:Consultar' },
      { id: 83, name: 'Cuarto:Consultar', roleId: 12, keycloakName: 'Cuarto:Consultar' },
      { id: 84, name: 'Imagen:Consultar', roleId: 12, keycloakName: 'Imagen:Consultar' },

      { id: 85, name: 'Localidad:Reporteria', roleId: 12, keycloakName: 'Localidad:Reporteria' },
      { id: 86, name: 'Equipo:Reporteria', roleId: 12, keycloakName: 'Equipo:Reporteria' },
      { id: 87, name: 'Partido:Reporteria', roleId: 12, keycloakName: 'Partido:Reporteria' },
      { id: 88, name: 'Jugador:Reporteria', roleId: 12, keycloakName: 'Jugador:Reporteria' },
      { id: 89, name: 'Cuarto:Reporteria', roleId: 12, keycloakName: 'Cuarto:Reporteria' },
      { id: 90, name: 'Imagen:Reporteria', roleId: 12, keycloakName: 'Imagen:Reporteria' },

      { id: 91, name: 'Usuario:Reporteria', roleId: 1, keycloakName: 'Usuario:Reporteria' },
      { id: 92, name: 'Rol:Reporteria', roleId: 1, keycloakName: 'Rol:Reporteria' },
      { id: 93, name: 'Permiso:Reporteria', roleId: 1, keycloakName: 'Permiso:Reporteria' },
      { id: 94, name: 'Cliente:Reporteria', roleId: 1, keycloakName: 'Cliente:Reporteria' },
      { id: 95, name: 'Jugador:Reporteria', roleId: 1, keycloakName: 'Jugador:Reporteria' },
      { id: 96, name: 'Partido:Reporteria', roleId: 1, keycloakName: 'Partido:Reporteria' },
      { id: 97, name: 'Equipo:Reporteria', roleId: 1, keycloakName: 'Equipo:Reporteria' },
      { id: 98, name: 'Localidad:Reporteria', roleId: 1, keycloakName: 'Localidad:Reporteria' },
      { id: 99, name: 'Cuarto:Reporteria', roleId: 1, keycloakName: 'Cuarto:Reporteria' },
      { id: 100, name: 'Imagen:Reporteria', roleId: 1, keycloakName: 'Imagen:Reporteria' },
    ];

    this.logger.log('🔐 Migrando permisos...');

    for (const permission of permissions) {
      try {
        // 1. Crear en la base de datos
        await this.createPermissionInDatabase(permission);

        // 2. Crear permiso como rol composite en Keycloak
        await this.createPermissionInKeycloak(permission);

        this.logger.log(`✅ Permiso migrado: ${permission.name}`);
      } catch (error) {
        this.logger.warn(`⚠️ Error migrando permiso ${permission.name}:`, error.message);
      }
    }
  }

  private async createPermissionInDatabase(permission: PermissionData): Promise<void> {
    const queryRunner = this.dataSource.createQueryRunner();

    try {
      // Verificar si la tabla existe
      const tableExists = await queryRunner.hasTable('Permisos');
      if (!tableExists) {
        await queryRunner.query(`
          CREATE TABLE "Permisos" (
            "Id_Permiso" SERIAL PRIMARY KEY,
            "Nombre" VARCHAR NOT NULL,
            "CreatedAt" TIMESTAMP DEFAULT NOW(),
            "Id_Rol" INTEGER NOT NULL DEFAULT 1,
            "CreatedBy" INTEGER DEFAULT 0,
            "UpdatedAt" TIMESTAMP NULL,
            "UpdatedBy" INTEGER DEFAULT 0
          )
        `);
      }

      // Verificar si el permiso ya existe
      const existing = await queryRunner.query(
        `
        SELECT COUNT(*) as count FROM "Permisos" WHERE "Id_Permiso" = $1
      `,
        [permission.id],
      );

      if (existing[0].count === '0') {
        await queryRunner.query(
          `
          INSERT INTO "Permisos" ("Id_Permiso", "Nombre", "CreatedAt", "Id_Rol", "CreatedBy", "UpdatedAt", "UpdatedBy")
          VALUES ($1, $2, NOW(), $3, 0, NULL, 0)
        `,
          [permission.id, permission.name, permission.roleId],
        );
      }
    } finally {
      await queryRunner.release();
    }
  }

  private async createPermissionInKeycloak(permission: PermissionData): Promise<void> {
    try {
      const keycloakPermissionName = permission.keycloakName || permission.name;

      // Mapear roleId a nombre de rol para Keycloak
      const roleMapping = {
        1: 'Admin',
        2: 'Localidad',
        3: 'Equipo',
        4: 'Partido',
        5: 'Jugador',
        6: 'Cuarto',
        7: 'Imagen',
        8: 'Usuario',
        9: 'Rol',
        10: 'Permiso',
        11: 'Cliente',
        12: 'Reporteria',
      };

      const parentRoleName = roleMapping[permission.roleId];

      if (!parentRoleName) {
        this.logger.warn(`⚠️ No se encontró mapeo de rol para ID ${permission.roleId}`);
        return;
      }

      // 1. Verificar que el rol padre existe usando el método público
      const parentRoleExists = await this.keycloakService.roleExists(parentRoleName);

      if (!parentRoleExists) {
        this.logger.warn(`⚠️ Rol padre ${parentRoleName} no existe, creándolo...`);
        await this.keycloakService.createRole({
          name: parentRoleName,
          description: `Rol ${parentRoleName} - Creado automáticamente`,
        });
      }

      // 2. Crear el permiso como rol composite
      await this.keycloakService.createPermissionRole(parentRoleName, keycloakPermissionName);

      this.logger.debug(`🔐 Permiso ${keycloakPermissionName} añadido como composite al rol ${parentRoleName}`);
    } catch (error) {
      // Si el permiso ya existe como composite, no es un error crítico
      if (error.message?.includes('already exists') || error.message?.includes('already assigned') || error.message?.includes('already composite')) {
        this.logger.debug(`ℹ️ Permiso ${permission.name} ya existe como composite`);
        return;
      }

      this.logger.error(`❌ Error creando permiso ${permission.name} como composite:`, error.message);
      throw error;
    }
  }

  private async createAdminUser(): Promise<void> {
    try {
      const queryRunner = this.dataSource.createQueryRunner();

      // Verificar si existe la tabla Usuarios y crear Usuario admin si no existe
      const UsuariosTableExists = await queryRunner.hasTable('Usuarios');
      if (UsuariosTableExists) {
        const existingAdmin = await queryRunner.query(`
          SELECT COUNT(*) as count FROM "Usuarios" WHERE "Id_Usuario" = 1
        `);

        if (existingAdmin[0].count === '0') {
          await queryRunner.query(`
            INSERT INTO "Usuarios" ("Id_Usuario", "Nombre", "Contrasena", "Id_Rol")
            VALUES (1, 'admin', '$2a$11$Q9Qw8Qw8Qw8Qw8Qw8Qw8QeQw8Qw8Qw8Qw8Qw8Qw8Qw8Qw8Qw8Qw8Q', 1)
          `);
          this.logger.log('✅ Usuario admin creado en base de datos');
        } else {
          this.logger.log('ℹ️ Usuario admin ya existe en base de datos');
        }
      }

      // Crear Usuario admin en Keycloak si no existe
      try {
        await this.keycloakService.createUser({
          username: 'admin-service',
          email: 'admin@service.local',
          password: 'AdminService123!',
          firstName: 'Admin',
          lastName: 'Service',
          enabled: true,
        });

        this.logger.log('✅ Usuario admin creado en Keycloak');

        // Asignar rol admin al Usuario
        const users = await this.keycloakService.getUsers();
        const adminUser = users.find(u => u.username === 'admin-service');

        if (adminUser?.id) {
          await this.keycloakService.assignPermissionRolesToUser(adminUser.id, ['Admin']);
          this.logger.log('✅ Rol Admin asignado al usuario admin-service');
        }
      } catch (keycloakError: any) {
        if (keycloakError.response?.status === 409 || keycloakError.message?.includes('already exists')) {
          this.logger.log('ℹ️ Usuario admin ya existe en Keycloak');

          // Verificar que tenga el rol asignado aunque ya exista
          try {
            const users = await this.keycloakService.getUsers();
            const adminUser = users.find(u => u.username === 'admin-service');

            if (adminUser?.id) {
              await this.keycloakService.assignPermissionRolesToUser(adminUser.id, ['Admin']);
              this.logger.log('✅ Rol Admin verificado/asignado al usuario existente');
            }
          } catch (assignError) {
            this.logger.warn('⚠️ Error verificando roles del usuario admin:', assignError.message);
          }
        } else {
          this.logger.error('❌ Error inesperado creando usuario admin en Keycloak:', keycloakError.message);
          throw keycloakError;
        }
      }

      await queryRunner.release();
    } catch (error) {
      this.logger.error('❌ Error general creando Usuario admin:', error.message);
      // No lanzamos el error para no interrumpir las migraciones
    }
  }

  // Método para sincronizar datos existentes de BD a Keycloak
  async syncDatabaseToKeycloak(): Promise<{ roles: number; permissions: number }> {
    const queryRunner = this.dataSource.createQueryRunner();
    let rolesCount = 0;
    let permissionsCount = 0;

    try {
      // Sincronizar roles
      const roles = await queryRunner.query('SELECT * FROM "Roles"');
      for (const role of roles) {
        try {
          await this.keycloakService.createRole({
            name: role.Nombre,
            description: `${role.Nombre} - Sincronizado desde BD`,
          });
          rolesCount++;
        } catch (error) {
          if (!error.message?.includes('already exists')) {
            this.logger.warn(`Error sincronizando rol ${role.Nombre}:`, error.message);
          }
        }
      }

      // Sincronizar permisos
      const permissions = await queryRunner.query('SELECT * FROM "Permisos"');
      for (const permission of permissions) {
        try {
          // Mapear Id_Rol a nombre de rol
          const roleMapping = {
            1: 'Admin',
            2: 'Localidad',
            3: 'Equipo',
            4: 'Partido',
            5: 'Jugador',
            6: 'Cuarto',
            7: 'Imagen',
            8: 'Usuario',
            9: 'Rol',
            10: 'Permiso',
            11: 'Cliente',
            12: 'Reporteria',
          };

          const parentRoleName = roleMapping[permission.Id_Rol] || 'Admin';
          const permissionName = permission.Nombre.toLowerCase().replace(':', '_');

          await this.keycloakService.createPermissionRole(parentRoleName, permissionName);
          permissionsCount++;
        } catch (error) {
          if (!error.message?.includes('already exists')) {
            this.logger.warn(`Error sincronizando permiso ${permission.Nombre}:`, error.message);
          }
        }
      }

      return { roles: rolesCount, permissions: permissionsCount };
    } finally {
      await queryRunner.release();
    }
  }
}
