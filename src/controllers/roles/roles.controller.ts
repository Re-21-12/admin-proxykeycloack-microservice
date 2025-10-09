import { Controller, Post, Body, Get, Put, Delete, Param } from '@nestjs/common';
import { CreateRoleDto } from '../../models/roles/dto/create-role.dto';
import { UpdateRoleDto } from '../../models/roles/dto/update-role.dto';
import { KeycloakService } from '../../shared/keycloak/keycloak.service';

@Controller('keycloak/roles')
export class KeycloakRolesController {
  constructor(private readonly keycloakService: KeycloakService) {}

  @Post()
  async createRole(@Body() dto: CreateRoleDto) {
    return this.keycloakService.createRole(dto);
  }

  @Get()
  async getRoles() {
    return this.keycloakService.getRoles();
  }

  @Put(':roleName')
  async updateRole(@Param('roleName') roleName: string, @Body() dto: UpdateRoleDto) {
    return this.keycloakService.updateRole(roleName, dto);
  }

  @Delete(':name')
  async deleteRole(@Param('name') name: string) {
    return this.keycloakService.deleteRole(name);
  }
}
