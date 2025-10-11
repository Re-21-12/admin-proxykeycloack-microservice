import { Controller, Post, Body, Get, Param, Put, Delete, Request } from '@nestjs/common';
import { ApiTags, ApiBody } from '@nestjs/swagger';
import { CreatePermissionDto } from 'src/models/roles/create-permission.dto';
import { UpdateRoleDto } from 'src/models/roles/update-role.dto';
import { KeycloakService } from 'src/shared/keycloak/keycloak.service';

@Controller('keycloak/permissions/roles')
@ApiTags('keycloak-permissions-roles')
export class KeycloakPermissionsRolesController {
  constructor(private readonly keycloakService: KeycloakService) {}
  async createPermission(@Param('parentRoleName') parentRoleName: string, @Body() dto: CreatePermissionDto, @Request() req) {
    console.log('Usuario autenticado:', req.user.preferred_username || req.user.sub);
    return this.keycloakService.createPermissionRole(parentRoleName, dto.name);
  }

  /**
   * Obtener todos los permisos (sin filtrar por rol padre)
   * GET /keycloak/permissions/roles/all
   * ✅ PÚBLICO - No requiere autenticación
   */
  @Get('all')
  async getAllPermissions() {
    return this.keycloakService.getAllPermission();
  }

  /**
   * Crear un permiso bajo un rol padre
   * POST /keycloak/permissions/roles/:parentRoleName
   * 🔒 PROTEGIDO - Requiere JWT válido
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

  /**
   * Listar permisos del rol padre
   * GET /keycloak/permissions/roles/:parentRoleName
   * 🔒 PROTEGIDO - Requiere JWT válido
   */
  @Get(':parentRoleName')
  async getPermissions(@Param('parentRoleName') parentRoleName: string, @Request() req) {
    console.log('Usuario autenticado:', req.user.preferred_username || req.user.sub);
    return this.keycloakService.getPermissionRoles(parentRoleName);
  }

  /**
   * Obtener un permiso por nombre dentro del rol padre
   * GET /keycloak/permissions/roles/:parentRoleName/:permissionName
   * 🔒 PROTEGIDO - Requiere JWT válido
   */
  @Get(':parentRoleName/:permissionName')
  async getPermissionByName(@Param('parentRoleName') parentRoleName: string, @Param('permissionName') permissionName: string, @Request() req) {
    console.log('Usuario autenticado:', req.user.preferred_username || req.user.sub);
    return this.keycloakService.getPermissionRoleByName(parentRoleName, permissionName);
  }

  /**
   * Actualizar un permiso dentro del rol padre
   * PUT /keycloak/permissions/roles/:parentRoleName/:permissionName
   * 🔒 PROTEGIDO - Requiere JWT válido
   */
  @Put(':parentRoleName/:permissionName')
  async updatePermission(@Param('parentRoleName') parentRoleName: string, @Param('permissionName') permissionName: string, @Body() dto: UpdateRoleDto, @Request() req) {
    console.log('Usuario autenticado:', req.user.preferred_username || req.user.sub);
    return this.keycloakService.updatePermissionRole(parentRoleName, permissionName, dto);
  }

  /**
   * Eliminar un permiso dentro del rol padre
   * DELETE /keycloak/permissions/roles/:parentRoleName/:permissionName
   * 🔒 PROTEGIDO - Requiere JWT válido
   */
  @Delete(':parentRoleName/:permissionName')
  async deletePermission(@Param('parentRoleName') parentRoleName: string, @Param('permissionName') permissionName: string, @Request() req) {
    console.log('Usuario autenticado:', req.user.preferred_username || req.user.sub);
    return this.keycloakService.deletePermissionRole(parentRoleName, permissionName);
  }
  @Post(':parentRoleName/:permissionNames')
  async assignPermissionsToRole(@Param('parentRoleName') parentRoleName: string, @Param('permissionNames') permissionNames: string[], @Request() req) {
    console.log('Usuario autenticado:', req.user.preferred_username || req.user.sub);
    return this.keycloakService.assignPermissionsToRoleByNames(parentRoleName, permissionNames);
  }
}
