import { Controller, Post, Body, Get, Put, Delete, Param } from '@nestjs/common';
import { CreateRoleDto } from 'src/models/roles/create-role.dto';
import { KeycloakService } from 'src/shared/keycloak/keycloak.service';
import { ReadRolDto } from 'src/models/roles/read-rol.dto';

@Controller('keycloak/roles')
// @UseGuards(KeycloakJwtGuard)
// @ApiBearerAuth()
export class KeycloakRolesController {
  constructor(private readonly keycloakService: KeycloakService) {}

  @Post()
  async createRole(@Body() dto: CreateRoleDto): Promise<{ message: string }> {
    return this.keycloakService.createRole(dto);
  }

  @Get()
  async getRoles(): Promise<ReadRolDto[]> {
    return this.keycloakService.getRoles();
  }

  @Put(':id')
  async updateRole(@Param('id') id: string, @Body() nombre: string): Promise<{ message: string }> {
    return this.keycloakService.updateRole(id, nombre);
  }

  @Delete(':id')
  async deleteRole(@Param('id') id: string): Promise<{ message: string }> {
    return this.keycloakService.deleteRole(id);
  }
}
