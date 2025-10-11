import { Controller, Post, Get, Put, Delete, Body, Param } from '@nestjs/common';
import { CreateFrontendClientDto, ClientResponseDto, CreateBackendClientDto, UpdateClientDto } from 'src/models/client/client-front';
import { KeycloackClientService } from 'src/shared/services/keycloack-client.service';

@Controller('keycloak/clients')
export class KeycloakClientController {
  constructor(private readonly keycloakClientService: KeycloackClientService) {}

  @Post('frontend')
  async createFrontendClient(@Body() createFrontendClientDto: CreateFrontendClientDto): Promise<{ message: string; clientId: string; clientSecret?: string }> {
    return this.keycloakClientService.createFrontendClient(createFrontendClientDto);
  }

  @Post('backend')
  async createBackendClient(@Body() createBackendClientDto: CreateBackendClientDto): Promise<{ message: string; clientId: string; clientSecret: string }> {
    return this.keycloakClientService.createBackendClient(createBackendClientDto);
  }

  @Get()
  async getClients(): Promise<ClientResponseDto[]> {
    return this.keycloakClientService.getClients();
  }

  @Get(':clientId')
  async getClientByClientId(@Param('clientId') clientId: string): Promise<ClientResponseDto> {
    return this.keycloakClientService.getClientByClientId(clientId);
  }

  @Put(':clientId')
  async updateClient(@Param('clientId') clientId: string, @Body() updateClientDto: UpdateClientDto): Promise<{ message: string }> {
    return this.keycloakClientService.updateClient(clientId, updateClientDto);
  }

  @Delete(':clientId')
  async deleteClient(@Param('clientId') clientId: string): Promise<{ message: string }> {
    return this.keycloakClientService.deleteClient(clientId);
  }

  @Post(':clientId/regenerate-secret')
  async regenerateClientSecret(@Param('clientId') clientId: string): Promise<{ message: string; clientSecret: string }> {
    return this.keycloakClientService.regenerateClientSecret(clientId);
  }
}
