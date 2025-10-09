import { Controller, Post, Body, Get, Param, Delete } from '@nestjs/common';
import { ApiTags, ApiBody } from '@nestjs/swagger';
import { KeycloakService } from '../../../shared/keycloak/keycloak.service';
import { AssignPermissionsDto } from '../../../models/roles/dto/assign-permissions.dto';

@Controller('keycloak/permissions/groups')
@ApiTags('keycloak-permissions-groups')
export class KeycloakPermissionsGroupsController {
  constructor(private readonly keycloakService: KeycloakService) {}

  // Listar roles asignados a un grupo (groupId)
  // GET /keycloak/permissions/groups/:groupId
  @Get(':groupId')
  async listPermissionsForGroup(@Param('groupId') groupId: string) {
    return this.keycloakService.listPermissionRolesForGroup(groupId);
  }

  // Asignar roles a un grupo
  // POST /keycloak/permissions/groups/:groupId/roles
  // Postman: POST http://localhost:3000/keycloak/permissions/groups/<groupId>/roles
  // Body (raw JSON): { "roles": ["user:create","user:edit"] }
  @Post(':groupId/roles')
  @ApiBody({
    type: AssignPermissionsDto,
    schema: {
      example: { roles: ['user:create', 'user:edit'] },
    },
  })
  async assignPermissionsToGroup(@Param('groupId') groupId: string, @Body() dto: AssignPermissionsDto) {
    return this.keycloakService.assignPermissionRolesToGroup(groupId, dto.roles || []);
  }

  // Eliminar roles de un grupo
  // DELETE /keycloak/permissions/groups/:groupId/roles
  // Postman: DELETE http://localhost:3000/keycloak/permissions/groups/<groupId>/roles
  // Body (raw JSON): { "roles": ["user:create"] }
  @Delete(':groupId/roles')
  @ApiBody({
    type: AssignPermissionsDto,
    schema: {
      example: { roles: ['user:create'] },
    },
  })
  async removePermissionsFromGroup(@Param('groupId') groupId: string, @Body() dto: AssignPermissionsDto) {
    return this.keycloakService.removePermissionRolesFromGroup(groupId, dto.roles || []);
  }
}
