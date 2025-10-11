import { Controller, Post, Body, Get, Param, Delete } from '@nestjs/common';
import { ApiTags, ApiBody } from '@nestjs/swagger';
import { AssignPermissionsDto } from 'src/models/roles/assign-permissions.dto';
import { KeycloakService } from 'src/shared/keycloak/keycloak.service';

@Controller('keycloak/permissions/users')
@ApiTags('keycloak-permissions-users')
// @UseGuards(KeycloakJwtGuard)
// @ApiBearerAuth()
export class KeycloakPermissionsUsersController {
  constructor(private readonly keycloakService: KeycloakService) {}

  // Listar roles asignados a un usuario (userId)
  // GET /keycloak/permissions/users/:userId
  @Get(':userId')
  async listPermissionsForUser(@Param('userId') userId: string) {
    return this.keycloakService.listPermissionRolesForUser(userId);
  }

  // Comprobar si un usuario tiene un role concreto
  // GET /keycloak/permissions/users/:userId/has/:roleName
  // Ejemplo: GET http://localhost:3000/keycloak/permissions/users/<userId>/has/user:create
  @Get(':userId/has/:roleName')
  async userHasPermission(@Param('userId') userId: string, @Param('roleName') roleName: string) {
    const has = await this.keycloakService.userHasPermission(userId, roleName);
    return { has };
  }

  // Asignar roles a un usuario
  // POST /keycloak/permissions/users/:userId/roles
  // Postman: POST http://localhost:3000/keycloak/permissions/users/<userId>/roles
  // Body (raw JSON): { "roles": ["user:create","user:edit"] }
  @Post(':userId/roles')
  @ApiBody({
    type: AssignPermissionsDto,
    schema: {
      example: { roles: ['user:create', 'user:edit'] },
    },
  })
  async assignPermissionsToUser(@Param('userId') userId: string, @Body() dto: AssignPermissionsDto) {
    return this.keycloakService.assignPermissionRolesToUser(userId, dto.roles || []);
  }

  // Eliminar roles de un usuario
  // DELETE /keycloak/permissions/users/:userId/roles
  // Postman: DELETE http://localhost:3000/keycloak/permissions/users/<userId>/roles
  // Body (raw JSON): { "roles": ["user:create"] }
  @Delete(':userId/roles')
  @ApiBody({
    type: AssignPermissionsDto,
    schema: {
      example: { roles: ['user:create'] },
    },
  })
  async removePermissionsFromUser(@Param('userId') userId: string, @Body() dto: AssignPermissionsDto) {
    return this.keycloakService.removePermissionRolesFromUser(userId, dto.roles || []);
  }
}
