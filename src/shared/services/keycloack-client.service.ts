import { HttpService } from '@nestjs/axios';
import { Injectable, NotFoundException, OnModuleInit } from '@nestjs/common';
import KeycloakAdminClient from 'keycloak-admin';

@Injectable()
export class KeycloackClientService implements OnModuleInit {
  private kcAdmin: KeycloakAdminClient;
  private realm: string;
  constructor(private readonly httpService: HttpService) {
    const baseUrl = process.env.KEYCLOAK_URL || 'http://localhost:8080';
    const realmName = process.env.KEYCLOAK_REALM || 'master';
    this.realm = realmName;
    console.log({ baseUrl, realmName });
    this.kcAdmin = new KeycloakAdminClient({ baseUrl, realmName });
  }
  async onModuleInit(): Promise<void> {
    // Autenticamos al iniciar el módulo
    await this.authAdmin();
  }

  private async authAdmin(): Promise<void> {
    try {
      await this.kcAdmin.auth({
        username: process.env.KEYCLOAK_ADMIN_USERNAME || 'admin',
        password: process.env.KEYCLOAK_ADMIN_PASSWORD || 'admin',
        grantType: 'password',
        clientId: process.env.KEYCLOAK_ADMIN_CLIENT_ID || 'admin-cli',
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      throw new Error(`❌ Keycloak authentication failed: ${message}`);
    }
  }
  async createFrontendClient(clientConfig: {
    clientId: string;
    name?: string;
    redirectUris: string[];
    webOrigins?: string[];
    description?: string;
  }): Promise<{ message: string; clientId: string; clientSecret?: string }> {
    await this.authAdmin();

    const clientData = {
      clientId: clientConfig.clientId,
      name: clientConfig.name || clientConfig.clientId,
      description: clientConfig.description || 'Frontend OAuth2 Client',
      enabled: true,
      // Configuración para SPA (Single Page Application)
      publicClient: true, // No requiere client secret
      standardFlowEnabled: true, // Authorization Code Flow
      implicitFlowEnabled: false, // No usar implicit flow (menos seguro)
      directAccessGrantsEnabled: true, // Password grant (opcional)
      serviceAccountsEnabled: false, // No es necesario para frontend
      // URLs
      redirectUris: clientConfig.redirectUris,
      webOrigins:
        clientConfig.webOrigins ||
        clientConfig.redirectUris.map(uri => {
          const url = new URL(uri);
          return `${url.protocol}//${url.host}`;
        }),
      // Configuraciones de seguridad
      protocol: 'openid-connect',
      bearerOnly: false,
      consentRequired: false,
      fullScopeAllowed: true,
      // Configuraciones adicionales para PKCE (recomendado para SPA)
      attributes: {
        'pkce.code.challenge.method': 'S256',
        'post.logout.redirect.uris': clientConfig.redirectUris.join('##'),
        'oauth2.device.authorization.grant.enabled': 'false',
        'oidc.ciba.grant.enabled': 'false',
      },
    };

    try {
      await this.kcAdmin.clients.create({
        realm: this.realm,
        ...clientData,
      });

      return {
        message: 'Frontend OAuth2 client created successfully',
        clientId: clientConfig.clientId,
        clientSecret: undefined, // Los clientes públicos no tienen secret
      };
    } catch (error: any) {
      throw new Error(`Failed to create frontend client: ${error.message}`);
    }
  }

  /**
   * Crea un cliente OAuth2 confidencial para aplicaciones backend
   */
  async createBackendClient(clientConfig: {
    clientId: string;
    name?: string;
    redirectUris?: string[];
    description?: string;
  }): Promise<{ message: string; clientId: string; clientSecret: string }> {
    await this.authAdmin();

    const clientData = {
      clientId: clientConfig.clientId,
      name: clientConfig.name || clientConfig.clientId,
      description: clientConfig.description || 'Backend OAuth2 Client',
      enabled: true,
      // Configuración para aplicaciones confidenciales
      publicClient: false, // Requiere client secret
      standardFlowEnabled: true,
      implicitFlowEnabled: false,
      directAccessGrantsEnabled: true,
      serviceAccountsEnabled: true, // Para client credentials flow
      // URLs (opcionales para backend)
      redirectUris: clientConfig.redirectUris || ['*'],
      webOrigins: ['*'],
      // Configuraciones de seguridad
      protocol: 'openid-connect',
      bearerOnly: false,
      consentRequired: false,
      fullScopeAllowed: true,
    };

    try {
      await this.kcAdmin.clients.create({
        realm: this.realm,
        ...clientData,
      });

      // Obtener el client secret generado
      const clients = await this.kcAdmin.clients.find({
        realm: this.realm,
        clientId: clientConfig.clientId,
      });

      const createdClient = clients.find(c => c.clientId === clientConfig.clientId);
      if (!createdClient?.id) {
        throw new Error('Client created but could not retrieve details');
      }

      const clientSecret = await this.kcAdmin.clients.generateNewClientSecret({
        realm: this.realm,
        id: createdClient.id,
      });

      return {
        message: 'Backend OAuth2 client created successfully',
        clientId: clientConfig.clientId,
        clientSecret: clientSecret.value || 'Secret generation failed',
      };
    } catch (error: any) {
      throw new Error(`Failed to create backend client: ${error.message}`);
    }
  }

  /**
   * Lista todos los clientes del realm
   */
  async getClients(): Promise<
    Array<{
      id: string;
      clientId: string;
      name?: string;
      enabled: boolean;
      publicClient: boolean;
      redirectUris: string[];
      webOrigins: string[];
    }>
  > {
    await this.authAdmin();

    const clients = await this.kcAdmin.clients.find({ realm: this.realm });

    return clients.map(client => ({
      id: client.id || '',
      clientId: client.clientId || '',
      name: client.name,
      enabled: client.enabled ?? false,
      publicClient: client.publicClient ?? false,
      redirectUris: client.redirectUris || [],
      webOrigins: client.webOrigins || [],
    }));
  }

  /**
   * Obtiene un cliente por su clientId
   */
  async getClientByClientId(clientId: string): Promise<{
    id: string;
    clientId: string;
    name?: string;
    enabled: boolean;
    publicClient: boolean;
    redirectUris: string[];
    webOrigins: string[];
    clientSecret?: string;
  }> {
    await this.authAdmin();

    const clients = await this.kcAdmin.clients.find({
      realm: this.realm,
      clientId: clientId,
    });

    const client = clients.find(c => c.clientId === clientId);
    if (!client) {
      throw new NotFoundException(`Client with clientId ${clientId} not found`);
    }

    let clientSecret: string | undefined;

    // Si es un cliente confidencial, obtener el secret
    if (!client.publicClient && client.id) {
      try {
        const secretResponse = await this.kcAdmin.clients.getClientSecret({
          realm: this.realm,
          id: client.id,
        });
        clientSecret = secretResponse.value;
      } catch (error) {
        console.error(`Failed to retrieve client secret for ${clientId}: ${error.message}`);
        // Si no se puede obtener el secret, continuar sin él
        clientSecret = undefined;
      }
    }

    return {
      id: client.id || '',
      clientId: client.clientId || '',
      name: client.name,
      enabled: client.enabled ?? false,
      publicClient: client.publicClient ?? false,
      redirectUris: client.redirectUris || [],
      webOrigins: client.webOrigins || [],
      clientSecret,
    };
  }

  /**
   * Actualiza un cliente OAuth2
   */
  async updateClient(
    clientId: string,
    updates: {
      name?: string;
      enabled?: boolean;
      redirectUris?: string[];
      webOrigins?: string[];
      description?: string;
    },
  ): Promise<{ message: string }> {
    await this.authAdmin();

    const clients = await this.kcAdmin.clients.find({
      realm: this.realm,
      clientId: clientId,
    });

    const client = clients.find(c => c.clientId === clientId);
    if (!client?.id) {
      throw new NotFoundException(`Client with clientId ${clientId} not found`);
    }

    await this.kcAdmin.clients.update(
      { realm: this.realm, id: client.id },
      {
        name: updates.name,
        enabled: updates.enabled,
        redirectUris: updates.redirectUris,
        webOrigins: updates.webOrigins,
        description: updates.description,
      },
    );

    return { message: 'Client updated successfully' };
  }

  /**
   * Elimina un cliente OAuth2
   */
  async deleteClient(clientId: string): Promise<{ message: string }> {
    await this.authAdmin();

    const clients = await this.kcAdmin.clients.find({
      realm: this.realm,
      clientId: clientId,
    });

    const client = clients.find(c => c.clientId === clientId);
    if (!client?.id) {
      throw new NotFoundException(`Client with clientId ${clientId} not found`);
    }

    await this.kcAdmin.clients.del({
      realm: this.realm,
      id: client.id,
    });

    return { message: 'Client deleted successfully' };
  }

  /**
   * Regenera el secret de un cliente confidencial
   */
  async regenerateClientSecret(clientId: string): Promise<{ message: string; clientSecret: string }> {
    await this.authAdmin();

    const clients = await this.kcAdmin.clients.find({
      realm: this.realm,
      clientId: clientId,
    });

    const client = clients.find(c => c.clientId === clientId);
    if (!client?.id) {
      throw new NotFoundException(`Client with clientId ${clientId} not found`);
    }

    if (client.publicClient) {
      throw new Error('Cannot regenerate secret for public clients');
    }

    const newSecret = await this.kcAdmin.clients.generateNewClientSecret({
      realm: this.realm,
      id: client.id,
    });

    return {
      message: 'Client secret regenerated successfully',
      clientSecret: newSecret.value || 'Secret generation failed',
    };
  }
}
