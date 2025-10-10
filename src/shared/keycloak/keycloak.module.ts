import { Module } from '@nestjs/common';
import { KeycloakService } from './keycloak.service';
import { KeycloakController } from './keycloak.controller';
import { HttpModule } from '@nestjs/axios';
import { KeycloakGroupsController } from 'src/controllers/groups/groups.controller';
import { KeycloakRolesController } from 'src/controllers/roles/roles.controller';
import { KeycloakUsersController } from 'src/controllers/users/users.controller';
import { KeycloakPermissionsGroupsController } from 'src/controllers/permissions/groups/permission-groups.controller';
import { KeycloakPermissionsRolesController } from 'src/controllers/permissions/roles/permission-roles.controller';
import { KeycloakPermissionsUsersController } from 'src/controllers/permissions/users/permission-users.controller';
import { MigrationController } from 'src/controllers/migration/migration.controller';
import { KeycloakMigrationService } from '../services/keycloack-migration.service';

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
