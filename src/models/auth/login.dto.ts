import { IsString, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class LoginDto {
  @ApiProperty({
    example: 'john_doe',
    description: 'Nombre de usuario para iniciar sesión',
  })
  @IsString()
  @IsNotEmpty()
  username: string;

  @ApiProperty({
    example: 'mySecurePassword123',
    description: 'Contraseña del usuario',
    format: 'password',
  })
  @IsString()
  @IsNotEmpty()
  password: string;
}

export class RefreshTokenDto {
  @ApiProperty({
    example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c',
    description: 'Token de actualización JWT',
  })
  @IsString()
  @IsNotEmpty()
  refresh_token: string;
}

export class ValidateTokenDto {
  @ApiProperty({
    example: 'eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ.POstGetfA',
    description: 'Token JWT a validar',
  })
  @IsString()
  @IsNotEmpty()
  token: string;
}

// DTOs para las respuestas de la API
export class LoginResponseDto {
  @ApiProperty({
    example: 'eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9...',
    description: 'Token de acceso JWT',
  })
  access_token: string;

  @ApiProperty({
    example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
    description: 'Token de actualización JWT',
  })
  refresh_token: string;

  @ApiProperty({
    example: 'Bearer',
    description: 'Tipo de token',
  })
  token_type: string;

  @ApiProperty({
    example: 3600,
    description: 'Tiempo de expiración en segundos',
  })
  expires_in: number;
}

export class ValidateTokenResponseDto {
  @ApiProperty({
    example: '123e4567-e89b-12d3-a456-426614174000',
    description: 'ID único del usuario',
  })
  userId: string;

  @ApiProperty({
    example: 'john_doe',
    description: 'Nombre de usuario',
  })
  username: string;

  @ApiProperty({
    example: 'john.doe@example.com',
    description: 'Correo electrónico del usuario',
    required: false,
  })
  email?: string;

  @ApiProperty({
    example: ['admin', 'user'],
    description: 'Roles asignados al usuario',
    type: [String],
  })
  roles: string[];

  @ApiProperty({
    example: { 'admin-service': { roles: ['admin'] } },
    description: 'Permisos específicos del usuario por servicio',
  })
  permissions: any;
}

export class AuthResponseDto<T = any> {
  @ApiProperty({
    example: true,
    description: 'Indica si la operación fue exitosa',
  })
  success: boolean;

  @ApiProperty({
    description: 'Datos de respuesta',
  })
  data: T;

  @ApiProperty({
    example: 'Operación completada exitosamente',
    description: 'Mensaje descriptivo de la respuesta',
  })
  message: string;
}
