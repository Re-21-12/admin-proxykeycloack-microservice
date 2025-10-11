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
import { KeycloakJwtGuard } from 'src/guards/keycloak-jwt.guard';
import { AuthController } from 'src/controllers/auth.controller';
import { KeycloackClientService } from '../services/keycloack-client.service';
import { KeycloakClientController } from 'src/controllers/client.controller';

@Module({
  imports: [HttpModule],
  controllers: [
    AuthController,
    KeycloakController,
    KeycloakUsersController,
    KeycloakGroupsController,
    KeycloakRolesController,
    KeycloakPermissionsGroupsController,
    KeycloakPermissionsRolesController,
    KeycloakPermissionsUsersController,
    KeycloakClientController,
    MigrationController,
  ],
  providers: [KeycloakService, KeycloakMigrationService, KeycloackClientService, KeycloakJwtGuard],
  exports: [KeycloakService, KeycloakMigrationService, KeycloackClientService, KeycloakJwtGuard],
})
export class KeycloakModule {}
