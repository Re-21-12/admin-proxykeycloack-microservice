import { Controller, Post, Body, Get, Param, Put, Delete } from '@nestjs/common';
import { ApiTags, ApiBody } from '@nestjs/swagger';
import { KeycloakService } from '../../../shared/keycloak/keycloak.service';
import { UpdateRoleDto } from '../../../models/roles/dto/update-role.dto';
import { CreatePermissionDto } from '../../../models/roles/dto/create-permission.dto';

@Controller('keycloak/permissions/roles')
@ApiTags('keycloak-permissions-roles')
export class KeycloakPermissionsRolesController {
  constructor(private readonly keycloakService: KeycloakService) {}

  /**
   * Crear un permiso bajo un rol padre
   * POST /keycloak/permissions/roles/:parentRoleName
   *
   * Ejemplo Postman:
   * POST http://localhost:3000/keycloak/permissions/roles/admin
   * Body (raw JSON):
   * { "name": "user:create" }
   */
  @Post(':parentRoleName')
  @ApiBody({
    type: CreatePermissionDto,
    schema: {
      example: {
        name: 'user:create',
      },
    },
  })
  async createPermission(@Param('parentRoleName') parentRoleName: string, @Body() dto: CreatePermissionDto) {
    return this.keycloakService.createPermissionRole(parentRoleName, dto.name);
  }

  // Listar permisos del rol padre
  // GET /keycloak/permissions/roles/:parentRoleName
  @Get(':parentRoleName')
  async getPermissions(@Param('parentRoleName') parentRoleName: string) {
    return this.keycloakService.getPermissionRoles(parentRoleName);
  }

  // Obtener un permiso por nombre dentro del rol padre
  // GET /keycloak/permissions/roles/:parentRoleName/:roleName
  @Get(':parentRoleName/:roleName')
  async getPermissionByName(@Param('parentRoleName') parentRoleName: string, @Param('roleName') roleName: string) {
    return this.keycloakService.getPermissionRoleByName(parentRoleName, roleName);
  }

  // Actualizar un permiso dentro del rol padre
  // PUT /keycloak/permissions/roles/:parentRoleName/:roleName
  @Put(':parentRoleName/:roleName')
  async updatePermission(@Param('parentRoleName') parentRoleName: string, @Param('roleName') roleName: string, @Body() dto: UpdateRoleDto) {
    return this.keycloakService.updatePermissionRole(parentRoleName, roleName, dto);
  }

  // Eliminar un permiso dentro del rol padre
  // DELETE /keycloak/permissions/roles/:parentRoleName/:roleName
  @Delete(':parentRoleName/:roleName')
  async deletePermission(@Param('parentRoleName') parentRoleName: string, @Param('roleName') roleName: string) {
    return this.keycloakService.deletePermissionRole(parentRoleName, roleName);
  }
}
