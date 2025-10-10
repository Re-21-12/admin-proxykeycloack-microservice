import { Module } from '@nestjs/common';
import { KeycloakService } from './keycloak.service';
import { KeycloakController } from './keycloak.controller';
import { HttpModule } from '@nestjs/axios';
import { KeycloakGroupsController } from 'src/controllers/groups.controller';
import { MigrationController } from 'src/controllers/migration.controller';
import { KeycloakMigrationService } from '../services/keycloack-migration.service';
import { KeycloakPermissionsGroupsController } from 'src/controllers/permission-groups.controller';
import { KeycloakPermissionsRolesController } from 'src/controllers/permission-roles.controller';
import { KeycloakPermissionsUsersController } from 'src/controllers/permission-users.controller';
import { KeycloakRolesController } from 'src/controllers/roles.controller';
import { KeycloakUsersController } from 'src/controllers/users.controller';

@Module({
  imports: [HttpModule],
  controllers: [
    KeycloakController,
    KeycloakUsersController,
    KeycloakGroupsController,
    KeycloakRolesController,
    KeycloakPermissionsGroupsController,
    KeycloakPermissionsRolesController,
    KeycloakPermissionsUsersController,
    MigrationController,
  ],
  providers: [KeycloakService, KeycloakMigrationService],
  exports: [KeycloakService, KeycloakMigrationService],
})
export class KeycloakModule {}
