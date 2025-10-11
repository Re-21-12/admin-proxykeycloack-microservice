import { IsArray, IsOptional, IsString } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateFrontendClientDto {
  @ApiProperty({
    description: 'Identificador único del cliente',
    example: 'my-frontend-app',
  })
  @IsString()
  clientId: string;

  @ApiPropertyOptional({
    description: 'Nombre descriptivo del cliente',
    example: 'Mi Aplicación Frontend',
  })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiProperty({
    description: 'URIs de redirección válidas para el cliente',
    example: ['http://localhost:3000/callback', 'https://myapp.com/callback'],
    type: [String],
  })
  @IsArray()
  redirectUris: string[];

  @ApiPropertyOptional({
    description: 'Orígenes web permitidos para CORS',
    example: ['http://localhost:3000', 'https://myapp.com'],
    type: [String],
  })
  @IsOptional()
  @IsArray()
  webOrigins?: string[];

  @ApiPropertyOptional({
    description: 'Descripción del cliente',
    example: 'Cliente para la aplicación frontend de administración',
  })
  @IsOptional()
  @IsString()
  description?: string;
}

export class CreateBackendClientDto {
  @ApiProperty({
    description: 'Identificador único del cliente',
    example: 'my-backend-service',
  })
  clientId: string;

  @ApiPropertyOptional({
    description: 'Nombre descriptivo del cliente',
    example: 'Mi Servicio Backend',
  })
  name?: string;

  @ApiPropertyOptional({
    description: 'URIs de redirección válidas para el cliente',
    example: ['http://localhost:8080/auth/callback'],
    type: [String],
  })
  redirectUris?: string[];

  @ApiPropertyOptional({
    description: 'Descripción del cliente',
    example: 'Cliente para el servicio backend de la API',
  })
  description?: string;
}

export class UpdateClientDto {
  @ApiPropertyOptional({
    description: 'Nombre descriptivo del cliente',
    example: 'Mi Aplicación Actualizada',
  })
  name?: string;

  @ApiPropertyOptional({
    description: 'Estado de activación del cliente',
    example: true,
  })
  enabled?: boolean;

  @ApiPropertyOptional({
    description: 'URIs de redirección válidas para el cliente',
    example: ['http://localhost:3000/callback'],
    type: [String],
  })
  redirectUris?: string[];

  @ApiPropertyOptional({
    description: 'Orígenes web permitidos para CORS',
    example: ['http://localhost:3000'],
    type: [String],
  })
  webOrigins?: string[];

  @ApiPropertyOptional({
    description: 'Descripción del cliente',
    example: 'Descripción actualizada del cliente',
  })
  description?: string;
}

export class ClientResponseDto {
  @ApiProperty({
    description: 'ID interno del cliente',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  id: string;

  @ApiProperty({
    description: 'Identificador único del cliente',
    example: 'my-client-app',
  })
  clientId: string;

  @ApiPropertyOptional({
    description: 'Nombre descriptivo del cliente',
    example: 'Mi Aplicación Cliente',
  })
  name?: string;

  @ApiProperty({
    description: 'Estado de activación del cliente',
    example: true,
  })
  enabled: boolean;

  @ApiProperty({
    description: 'Indica si el cliente es público (frontend) o confidencial (backend)',
    example: true,
  })
  publicClient: boolean;

  @ApiProperty({
    description: 'URIs de redirección válidas para el cliente',
    example: ['http://localhost:3000/callback'],
    type: [String],
  })
  redirectUris: string[];

  @ApiProperty({
    description: 'Orígenes web permitidos para CORS',
    example: ['http://localhost:3000'],
    type: [String],
  })
  webOrigins: string[];

  @ApiPropertyOptional({
    description: 'Secreto del cliente (solo para clientes confidenciales)',
    example: 'abc123-secret-key',
  })
  clientSecret?: string;
}
