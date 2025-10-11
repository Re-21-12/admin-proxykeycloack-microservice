import { Injectable, CanActivate, ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class KeycloakJwtGuard implements CanActivate {
  constructor(private httpService: HttpService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const token = this.extractTokenFromHeader(request);

    if (!token) {
      throw new UnauthorizedException('Token de autorización no encontrado');
    }

    try {
      // Validar JWT con Keycloak
      const userInfo = await this.validateTokenWithKeycloak(token);

      // Agregar información del usuario al request
      request.user = {
        ...userInfo,
        token: token, // Guardamos el token para uso posterior si es necesario
      };

      return true;
    } catch (error) {
      console.error('Error validando token:', error.message);
      throw new UnauthorizedException('Token inválido o expirado');
    }
  }

  private extractTokenFromHeader(request: any): string | undefined {
    const authHeader = request.headers.authorization;
    if (!authHeader) return undefined;

    const [type, token] = authHeader.split(' ');
    return type === 'Bearer' ? token : undefined;
  }

  private async validateTokenWithKeycloak(token: string) {
    const keycloakUrl = process.env.KEYCLOAK_URL || 'http://keycloak:8080';
    const realm = process.env.KEYCLOAK_REALM || 'master';

    try {
      // Validar token obteniendo info del usuario
      const response = await firstValueFrom(
        this.httpService.get(`${keycloakUrl}/realms/${realm}/protocol/openid-connect/userinfo`, {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          timeout: 5000, // 5 segundos timeout
        }),
      );

      return response.data;
    } catch (error) {
      if (error.response?.status === 401) {
        throw new Error('Token inválido o expirado');
      }
      throw new Error(`Error validando con Keycloak: ${error.message}`);
    }
  }
}
