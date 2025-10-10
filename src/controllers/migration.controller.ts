import { Controller, Get, Post } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { InjectDataSource } from '@nestjs/typeorm';
import { KeycloakMigrationService } from 'src/shared/services/keycloack-migration.service';

@Controller('migrations')
export class MigrationController {
  constructor(
    @InjectDataSource() private dataSource: DataSource,
    private readonly keycloakMigrationService: KeycloakMigrationService,
  ) {}

  @Get('status')
  async getMigrationStatus() {
    const queryRunner = this.dataSource.createQueryRunner();

    try {
      // Verificar estado de la BD
      const tableExists = await queryRunner.hasTable('migrations');
      let dbStatus = { status: 'no_migrations_table', executed: [] };

      if (tableExists) {
        const executedMigrations = await queryRunner.query('SELECT * FROM migrations ORDER BY timestamp');
        dbStatus = { status: 'migrations_table_exists', executed: executedMigrations };
      }

      // Verificar estado de Keycloak
      const keycloakRoles = await this.keycloakMigrationService['keycloakService'].getRoles();
      const keycloakPermissions = await this.keycloakMigrationService['keycloakService'].getPermissionRoles('admin');

      return {
        database: dbStatus,
        keycloak: {
          roles: keycloakRoles.length,
          permissions: keycloakPermissions.length,
        },
      };
    } catch (error) {
      return {
        database: { status: 'error', error: error.message },
        keycloak: { status: 'error', error: error.message },
      };
    } finally {
      await queryRunner.release();
    }
  }

  @Post('run')
  async runMigrations() {
    try {
      // Ejecutar migraciones de BD
      const dbMigrations = await this.dataSource.runMigrations();

      // Ejecutar migraciones de Keycloak
      await this.keycloakMigrationService.runMigrations();

      return {
        success: true,
        database: {
          executed: dbMigrations.map(m => m.name),
        },
        keycloak: {
          message: 'Roles y permisos sincronizados',
        },
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
      };
    }
  }

  @Post('sync-to-keycloak')
  async syncToKeycloak() {
    try {
      const result = await this.keycloakMigrationService.syncDatabaseToKeycloak();
      return {
        success: true,
        synced: result,
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
      };
    }
  }
}
