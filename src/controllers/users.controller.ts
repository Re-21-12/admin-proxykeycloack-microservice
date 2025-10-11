import { Controller, Post, Body, Get, Param, Put, Delete } from '@nestjs/common';
import { CreateUserDto } from 'src/models/users/create-user.dto';
import { UpdateUserDto } from 'src/models/users/update-user.dto';
import { KeycloakService } from 'src/shared/keycloak/keycloak.service';

@Controller('keycloak/users')
// @UseGuards(KeycloakJwtGuard)
// @ApiBearerAuth()
export class KeycloakUsersController {
  constructor(private readonly keycloakService: KeycloakService) {}

  @Post()
  async createUser(@Body() dto: CreateUserDto) {
    return this.keycloakService.createUser(dto);
  }

  @Get()
  async getUsers() {
    return this.keycloakService.getUsers();
  }

  @Get(':id')
  async getUserById(@Param('id') id: string) {
    return this.keycloakService.getUserById(id);
  }

  @Put(':id')
  async updateUser(@Param('id') id: string, @Body() dto: UpdateUserDto) {
    return this.keycloakService.updateUser(id, dto);
  }

  @Delete(':id')
  async deleteUser(@Param('id') id: string) {
    return this.keycloakService.deleteUser(id);
  }
}
