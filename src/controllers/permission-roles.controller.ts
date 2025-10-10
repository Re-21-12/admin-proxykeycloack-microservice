import { Controller, Post, Body, Get, Param, Put, Delete } from '@nestjs/common';
import { ApiTags, ApiBody } from '@nestjs/swagger';
import { CreatePermissionDto } from 'src/models/roles/dto/create-permission.dto';
import { UpdateRoleDto } from 'src/models/roles/dto/update-role.dto';
import { KeycloakService } from 'src/shared/keycloak/keycloak.service';

@Controller('keycloak/permissions/roles')
@ApiTags('keycloak-permissions-roles')
export class KeycloakPermissionsRolesController {
  constructor(private readonly keycloakService: KeycloakService) {}

  /**
   * Obtener todos los permisos (sin filtrar por rol padre)
   * GET /keycloak/permissions/roles/all
   */
  @Get('all')
  async getAllPermissions() {
    return this.keycloakService.getAllPermission();
  }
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
  // GET /keycloak/permissions/roles/:parentRoleName/:permissionName
  @Get(':parentRoleName/:permissionName')
  async getPermissionByName(@Param('parentRoleName') parentRoleName: string, @Param('permissionName') permissionName: string) {
    return this.keycloakService.getPermissionRoleByName(parentRoleName, permissionName);
  }

  // Actualizar un permiso dentro del rol padre
  // PUT /keycloak/permissions/roles/:parentRoleName/:permissionName
  @Put(':parentRoleName/:permissionName')
  async updatePermission(@Param('parentRoleName') parentRoleName: string, @Param('permissionName') permissionName: string, @Body() dto: UpdateRoleDto) {
    return this.keycloakService.updatePermissionRole(parentRoleName, permissionName, dto);
  }

  // Eliminar un permiso dentro del rol padre
  // DELETE /keycloak/permissions/roles/:parentRoleName/:permissionName
  @Delete(':parentRoleName/:permissionName')
  async deletePermission(@Param('parentRoleName') parentRoleName: string, @Param('permissionName') permissionName: string) {
    return this.keycloakService.deletePermissionRole(parentRoleName, permissionName);
  }
}
