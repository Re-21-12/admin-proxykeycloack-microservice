import { Controller, Post, Body, Get, Put, Delete, Param } from '@nestjs/common';
import { CreateGroupDto } from 'src/models/groups/dto/create-group.dto';
import { UpdateGroupDto } from 'src/models/groups/dto/update-group.dto';
import { KeycloakService } from 'src/shared/keycloak/keycloak.service';

@Controller('keycloak/groups')
export class KeycloakGroupsController {
  constructor(private readonly keycloakService: KeycloakService) {}

  @Post()
  async createGroup(@Body() dto: CreateGroupDto) {
    return this.keycloakService.createGroup(dto);
  }

  @Get()
  async getGroups() {
    return this.keycloakService.getGroups();
  }

  @Put(':id')
  async updateGroup(@Param('id') id: string, @Body() dto: UpdateGroupDto) {
    return this.keycloakService.updateGroup(id, dto);
  }

  @Delete(':id')
  async deleteGroup(@Param('id') id: string) {
    return this.keycloakService.deleteGroup(id);
  }
}
